// End-to-end test of the whole API: starts the real server on a throwaway
// in-memory MongoDB (your Atlas database is never touched) and checks every use case.
// Run it with: npm test
const { MongoMemoryServer } = require('mongodb-memory-server-core');
const { MongoClient, ObjectId } = require('mongoose').mongo;
const { spawn, execFileSync } = require('child_process');
const path = require('path');

const backend = path.join(__dirname, '..');
const PORT = 3100; // not 3000, so it can run next to npm start
const API = `http://localhost:${PORT}/api`;
let pass = 0, fail = 0;

const check = (name, cond, extra = '') => {
  if (cond) { pass++; console.log('PASS', name); }
  else { fail++; console.log('FAIL', name, extra); }
};

const call = async (p, method = 'GET', body, token) => {
  const res = await fetch(API + p, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

(async () => {
  const mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri('ll_test');
  const env = { ...process.env, MONGODB_URI: uri, JWT_SECRET: 'test-secret', PORT: String(PORT) };

  // seed script
  const out1 = execFileSync('node', ['seed.js'], { cwd: backend, env }).toString();
  const out2 = execFileSync('node', ['seed.js'], { cwd: backend, env }).toString();
  check('seed adds 3 trips', out1.includes('Added 3'), out1);
  check('seed is idempotent', out2.includes('already 3'), out2);

  const server = spawn('node', ['server.js'], { cwd: backend, env });
  server.stderr.on('data', (d) => process.stderr.write(d));
  await new Promise((r) => server.stdout.on('data', (d) => d.toString().includes('MongoDB connected') && r()));

  try {
    const db = new MongoClient(uri);
    await db.connect();
    const users = db.db().collection('users');
    const tripsCol = db.db().collection('trips');

    const reg = async (name) =>
      (await call('/auth/register', 'POST', { name, email: name + '@x.com', password: 'pw123456' })).data;
    const a = await reg('alice');
    const b = await reg('bob');
    const adm = await reg('admin');
    await users.updateOne({ _id: new ObjectId(adm.user._id) }, { $set: { role: 'admin' } });
    const admTok = (await call('/auth/login', 'POST', { email: 'admin@x.com', password: 'pw123456' })).data.token;

    const trips = (await call('/trips')).data;
    const t = trips.find((x) => x.title.startsWith('Pyramids'));
    const nile = trips.find((x) => x.title.startsWith('Nile'));

    // --- Hady (reviews) <-> Raouf (bookings) ---
    let r = await call('/reviews', 'POST', { trip: t._id, rating: 5, comment: 'great' }, a.token);
    check('review before booking is refused (403)', r.status === 403, JSON.stringify(r));

    r = await call('/bookings', 'POST', { trip: t._id, tier: 'deluxe', travelers: 2, departureRegion: 'Midwest', preferredMonth: 'March' }, a.token);
    check('book a trip (201, pending)', r.status === 201 && r.data.status === 'pending', JSON.stringify(r));
    const bookingId = r.data._id;

    r = await call('/reviews', 'POST', { trip: t._id, rating: 5, comment: 'great' }, a.token);
    check('review after booking is accepted (201)', r.status === 201, JSON.stringify(r));
    const reviewId = r.data._id;

    r = await call('/reviews', 'POST', { trip: t._id, rating: 4, comment: 'again' }, a.token);
    check('second review refused (400)', r.status === 400, JSON.stringify(r));

    r = await call('/reviews/trip/' + t._id);
    check('trip reviews list shows the review with author name',
      r.data.length === 1 && r.data[0].user.name === 'alice', JSON.stringify(r.data));

    r = await call('/reviews', 'POST', { trip: nile._id, rating: 5, comment: 'x' }, a.token);
    check('booking on another trip does not allow reviewing this one (403)', r.status === 403);

    r = await call('/reviews/' + reviewId, 'PUT', { rating: 3, comment: 'edited' }, b.token);
    check('another user cannot edit the review (403)', r.status === 403);
    r = await call('/reviews/' + reviewId, 'PUT', { rating: 3, comment: 'edited' }, a.token);
    check('author edits the review', r.status === 200 && r.data.rating === 3);

    // --- use case 4: my bookings ---
    r = await call('/bookings/mine', 'GET', null, a.token);
    check('my bookings lists the booking with trip tiers (what ReviewSection checks)',
      r.data.length === 1 && r.data[0].trip._id === t._id && Array.isArray(r.data[0].trip.tiers));
    r = await call('/bookings/mine', 'GET', null, b.token);
    check("bob does not see alice's bookings", r.data.length === 0);

    r = await call('/bookings/' + bookingId, 'PUT', { tier: 'luxury', travelers: 3, preferredMonth: 'May' }, a.token);
    check('change a booking', r.status === 200 && r.data.tier === 'luxury' && r.data.travelers === 3 && r.data.preferredMonth === 'May', JSON.stringify(r));
    r = await call('/bookings/' + bookingId, 'PUT', { travelers: 20 }, a.token);
    check('travelers over 12 refused (400)', r.status === 400);
    r = await call('/bookings/' + bookingId, 'PUT', { tier: 'luxury' }, b.token);
    check("bob cannot change alice's booking (403)", r.status === 403);

    // Nile only has deluxe/luxury
    r = await call('/bookings', 'POST', { trip: nile._id, tier: 'deluxe', departureRegion: 'Northeast', preferredMonth: 'June' }, b.token);
    const nileBooking = r.data._id;
    r = await call('/bookings/' + nileBooking, 'PUT', { tier: 'standard' }, b.token);
    check('change to a tier the trip does not offer refused (400)', r.status === 400);

    // --- admin confirm ---
    r = await call('/bookings', 'GET', null, a.token);
    check('traveler cannot list all bookings (403)', r.status === 403);
    r = await call('/bookings', 'GET', null, admTok);
    check('admin lists all bookings', r.status === 200 && r.data.length === 2);
    r = await call(`/bookings/${bookingId}/confirm`, 'PATCH', null, a.token);
    check('traveler cannot confirm (403)', r.status === 403);
    r = await call(`/bookings/${bookingId}/confirm`, 'PATCH', null, admTok);
    check('admin confirms', r.status === 200 && r.data.status === 'confirmed');
    r = await call(`/bookings/${bookingId}/confirm`, 'PATCH', null, admTok);
    check('confirming twice refused (400)', r.status === 400);
    r = await call('/bookings/' + bookingId, 'PUT', { preferredMonth: 'May' }, a.token);
    check('saving with no real change keeps confirmed', r.data.status === 'confirmed', r.data.status);
    r = await call('/bookings/' + bookingId, 'PUT', { preferredMonth: 'July' }, a.token);
    check('changing a confirmed booking sets it back to pending', r.data.status === 'pending', r.data.status);

    // --- cancel ---
    r = await call(`/bookings/${nileBooking}/cancel`, 'PATCH', null, a.token);
    check("alice cannot cancel bob's booking (403)", r.status === 403);
    r = await call(`/bookings/${nileBooking}/cancel`, 'PATCH', null, b.token);
    check('cancel a booking', r.status === 200 && r.data.status === 'cancelled');
    r = await call(`/bookings/${nileBooking}/cancel`, 'PATCH', null, b.token);
    check('cancel twice refused (400)', r.status === 400);
    r = await call('/bookings/' + nileBooking, 'PUT', { tier: 'luxury' }, b.token);
    check('change a cancelled booking refused (400)', r.status === 400);
    r = await call('/reviews', 'POST', { trip: nile._id, rating: 5, comment: 'x' }, b.token);
    check('cancelled booking does not allow a review (403)', r.status === 403);
    r = await call(`/bookings/${nileBooking}/confirm`, 'PATCH', null, admTok);
    check('admin cannot confirm a cancelled booking (400)', r.status === 400);

    // --- inactive trips ---
    await tripsCol.updateOne({ _id: new ObjectId(t._id) }, { $set: { active: false } });
    r = await call('/bookings', 'POST', { trip: t._id, tier: 'deluxe', departureRegion: 'Midwest', preferredMonth: 'March' }, b.token);
    check('booking an inactive trip refused (400)', r.status === 400, JSON.stringify(r));

    // --- admin deletes any review ---
    r = await call('/reviews/' + reviewId, 'DELETE', null, b.token);
    check('other traveler cannot delete the review (403)', r.status === 403);
    r = await call('/reviews/' + reviewId, 'DELETE', null, admTok);
    check('admin deletes any review', r.status === 200);

    // --- registration rules ---
    r = await call('/auth/register', 'POST', { name: 'x', email: 'not-an-email', password: 'pw123456' });
    check('register with a bad email refused (400)', r.status === 400);
    r = await call('/auth/register', 'POST', { name: 'x', email: 'short@x.com', password: '123' });
    check('register with a short password refused (400)', r.status === 400);
    r = await call('/auth/register', 'POST', { name: 'x', email: 'alice@x.com', password: 'pw123456' });
    check('register with a used email refused (400)', r.status === 400);
    r = await call('/auth/login', 'POST', { email: ' ALICE@x.com ', password: 'pw123456' });
    check('login ignores case and spaces in the email', r.status === 200);
    r = await call('/auth/login', 'POST', { email: 'alice@x.com', password: 'wrong' });
    check('login with a wrong password refused (401)', r.status === 401);

    // --- preferred month must be a real month ---
    r = await call('/bookings', 'POST', { trip: nile._id, tier: 'deluxe', departureRegion: 'Northeast', preferredMonth: 'Someday' }, a.token);
    check('booking with an invalid month refused (400)', r.status === 400);

    // --- trips need at least one tier and region ---
    r = await call('/trips', 'POST', { title: 'Empty', summary: 's', tiers: [], departureRegions: ['Midwest'] }, admTok);
    check('trip with no tiers refused (400)', r.status === 400);
    r = await call('/trips', 'POST', { title: 'Empty', summary: 's', tiers: ['standard'], departureRegions: [] }, admTok);
    check('trip with no regions refused (400)', r.status === 400);
    r = await call('/trips/' + nile._id, 'PUT', { tiers: [] }, admTok);
    check('editing a trip to have no tiers refused (400)', r.status === 400);
    r = await call('/trips', 'POST', { title: 'New', summary: 's', tiers: ['standard'], departureRegions: ['Midwest'] }, b.token);
    check('traveler cannot create a trip (403)', r.status === 403);

    // --- deleting a trip cleans up after it ---
    r = await call('/bookings', 'POST', { trip: nile._id, tier: 'luxury', departureRegion: 'Northeast', preferredMonth: 'June' }, a.token);
    const openNile = r.data._id;
    await call('/reviews', 'POST', { trip: nile._id, rating: 4, comment: 'lovely' }, a.token);
    await call('/wishlist/' + nile._id, 'POST', null, a.token);
    r = await call('/trips/' + nile._id, 'DELETE', null, admTok);
    check('admin deletes a trip', r.status === 200);
    r = await call('/reviews/trip/' + nile._id);
    check("the deleted trip's reviews are removed", r.data.length === 0);
    r = await call('/wishlist', 'GET', null, a.token);
    check('the deleted trip leaves the wishlist', r.data.every((x) => x && x._id !== nile._id));
    r = await call('/bookings/mine', 'GET', null, a.token);
    const after = r.data.find((x) => x._id === openNile);
    check("the deleted trip's open bookings are cancelled", after && after.status === 'cancelled');

    // --- deleted trip: my bookings still loads ---
    await tripsCol.deleteOne({ _id: new ObjectId(t._id) });
    r = await call('/bookings/mine', 'GET', null, a.token);
    check('my bookings still loads after a trip is deleted (trip is null)', r.status === 200 && r.data.some((x) => x.trip === null));

    // --- CORS: our front end on any local port is allowed, other websites are not ---
    const corsHeader = async (origin) =>
      (await fetch(API + '/health', { headers: { Origin: origin } })).headers.get('access-control-allow-origin');
    check('CORS allows the front end on 5173', (await corsHeader('http://localhost:5173')) === 'http://localhost:5173');
    check('CORS allows the front end on 5174 (5173 busy)', (await corsHeader('http://localhost:5174')) === 'http://localhost:5174');
    check('CORS allows 127.0.0.1', (await corsHeader('http://127.0.0.1:5173')) === 'http://127.0.0.1:5173');
    check('CORS blocks other websites', (await corsHeader('http://evil.example')) === null);

    // --- invalid token ---
    r = await call('/bookings/mine', 'GET', null, 'garbage');
    check('bad token gets 401 (front end then logs out)', r.status === 401);

    await db.close();
  } finally {
    server.kill();
    await mongo.stop();
  }
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });

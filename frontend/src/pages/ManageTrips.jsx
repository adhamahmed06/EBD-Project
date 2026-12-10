import { useEffect, useState } from 'react';
import { api, getUser } from '../api';
import { cap } from '../format';


const TIERS = ['standard', 'deluxe', 'luxury'];
const REGIONS = ['Northeast', 'Southeast', 'Midwest', 'Southwest', 'West Coast'];


function ManageTrips() {
  const user = getUser();
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);

  
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [durationDays, setDurationDays] = useState(10);
  const [itinerary, setItinerary] = useState([]);
  const [tiers, setTiers] = useState([]);
  const [departureRegions, setDepartureRegions] = useState([]);
  const [active, setActive] = useState(true);

  const loadTrips = () =>
    api('/trips').then(setTrips).catch((err) => setError(err.message));

  useEffect(() => {
    loadTrips();
  }, []);

  const clearForm = () => {
    setEditingId(null);
    setTitle('');
    setSummary('');
    setDurationDays(10);
    setItinerary([]);
    setTiers([]);
    setDepartureRegions([]);
    setActive(true);
  };

  
  const toggle = (list, setList, value) => {
    if (list.includes(value)) {
      setList(list.filter((v) => v !== value));
    } else {
      setList([...list, value]);
    }
  };

  
  const addDay = () => {
    setItinerary([...itinerary, { day: itinerary.length + 1, title: '', description: '' }]);
  };

  const changeDay = (index, field, value) => {
    const copy = [...itinerary];
    copy[index] = { ...copy[index], [field]: value };
    setItinerary(copy);
  };

  const removeDay = (index) => {
    setItinerary(itinerary.filter((d, i) => i !== index));
  };

  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (tiers.length === 0 || departureRegions.length === 0) {
      setError('Choose at least one tier and one departure region, or nobody can book this trip.');
      return;
    }
    const trip = { title, summary, durationDays, itinerary, tiers, departureRegions, active };
    try {
      if (editingId) {
        await api(`/trips/${editingId}`, 'PUT', trip);
      } else {
        await api('/trips', 'POST', trip);
      }
      clearForm();
      loadTrips();
    } catch (err) {
      setError(err.message);
    }
  };


  const startEdit = (trip) => {
    setEditingId(trip._id);
    setTitle(trip.title);
    setSummary(trip.summary);
    setDurationDays(trip.durationDays);
    setItinerary(trip.itinerary);
    setTiers(trip.tiers);
    setDepartureRegions(trip.departureRegions);
    setActive(trip.active);
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        'Delete this trip for good? Its reviews and wishlist entries are removed and its open ' +
          'bookings are cancelled. To only hide it, edit the trip and untick "Active" instead.'
      )
    ) return;
    setError('');
    try {
      await api(`/trips/${id}`, 'DELETE');
      loadTrips();
    } catch (err) {
      setError(err.message);
    }
  };

  if (!user || user.role !== 'admin') {
    return <p>Only admins can manage trips.</p>;
  }

  return (
    <div className="ll-page">
      <h2>Manage Trips</h2>

      <form onSubmit={handleSubmit} className="ll-card ll-card-nile">
        <h3>{editingId ? 'Edit Trip' : 'New Trip'}</h3>

        <label className="ll-label">Title</label>
        <input className="ll-field ll-field-full" placeholder="Title" value={title}
          onChange={(e) => setTitle(e.target.value)} />

        <label className="ll-label">Summary</label>
        <textarea className="ll-field ll-field-full" placeholder="Summary" value={summary}
          onChange={(e) => setSummary(e.target.value)} />

        <label className="ll-label">Duration (Days)</label>
        <input className="ll-field" style={{ maxWidth: 120 }} type="number" min="1" value={durationDays}
          onChange={(e) => setDurationDays(e.target.value)} />

        <label className="ll-label">Tiers Offered</label>
        <div className="ll-checks">
          {TIERS.map((t) => (
            <label key={t}>
              <input type="checkbox" checked={tiers.includes(t)}
                onChange={() => toggle(tiers, setTiers, t)} /> {cap(t)}
            </label>
          ))}
        </div>

        <label className="ll-label">Departure Regions</label>
        <div className="ll-checks">
          {REGIONS.map((r) => (
            <label key={r}>
              <input type="checkbox" checked={departureRegions.includes(r)}
                onChange={() => toggle(departureRegions, setDepartureRegions, r)} /> {r}
            </label>
          ))}
        </div>

        <label className="ll-label">Itinerary</label>
        {itinerary.map((d, i) => (
          <div key={i} className="ll-checks" style={{ marginBottom: 8, alignItems: 'center' }}>
            <input className="ll-field" type="number" style={{ width: 70 }} value={d.day}
              onChange={(e) => changeDay(i, 'day', e.target.value)} />
            <input className="ll-field" style={{ width: 180 }} placeholder="Day Title" value={d.title}
              onChange={(e) => changeDay(i, 'title', e.target.value)} />
            <input className="ll-field" style={{ flex: 1, minWidth: 200 }} placeholder="Description"
              value={d.description}
              onChange={(e) => changeDay(i, 'description', e.target.value)} />
            <button type="button" className="ll-btn ll-btn-danger" onClick={() => removeDay(i)}>
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="ll-btn" onClick={addDay}>+ Add Day</button>

        <p>
          <label>
            <input type="checkbox" checked={active}
              onChange={(e) => setActive(e.target.checked)} /> Active (travelers can see and book it)
          </label>
        </p>

        {error && <p className="ll-error">{error}</p>}

        <div className="ll-actions">
          <button type="submit" className="ll-btn ll-btn-primary">
            {editingId ? 'Save Changes' : 'Create Trip'}
          </button>
          {editingId && <button type="button" className="ll-btn" onClick={clearForm}>Cancel</button>}
        </div>
      </form>

      <h3 style={{ marginTop: 32 }}>All trips ({trips.length})</h3>
      {trips.map((trip) => (
        <div key={trip._id} className={`ll-card${trip.active ? '' : ' ll-faded'}`}>
          <h3>{trip.title} {!trip.active && <span className="ll-meta">(Inactive)</span>}</h3>
          <p>{trip.summary}</p>
          <div className="ll-tags">
            <span className="ll-tag ll-tag-gold">{trip.durationDays} Days</span>
            <span className="ll-tag ll-tag-gold">{trip.itinerary.length} Itinerary Days</span>
            {trip.tiers.map((t) => <span key={t} className="ll-tag">{cap(t)}</span>)}
            {trip.departureRegions.map((r) => <span key={r} className="ll-tag">From {r}</span>)}
          </div>
          <div className="ll-actions">
            <button className="ll-btn ll-btn-primary" onClick={() => startEdit(trip)}>Edit</button>
            <button className="ll-btn ll-btn-danger" onClick={() => handleDelete(trip._id)}>Delete</button>
          </div>
        </div>
      ))}
    </div>
  );
}

export default ManageTrips;

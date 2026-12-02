import { useEffect, useState } from 'react';
import { api, getUser } from '../api';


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
    if (!window.confirm('Delete this trip?')) return;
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

  const inputStyle = { display: 'block', width: '100%', padding: 8, marginBottom: 10 };

  return (
    <div style={{ maxWidth: 700, margin: '30px auto' }}>
      <h2>Manage trips</h2>

      <form onSubmit={handleSubmit} style={{ border: '1px solid #ccc', padding: 16, marginBottom: 24 }}>
        <h3>{editingId ? 'Edit trip' : 'New trip'}</h3>

        <input style={inputStyle} placeholder="Title" value={title}
          onChange={(e) => setTitle(e.target.value)} />

        <textarea style={inputStyle} placeholder="Summary" value={summary}
          onChange={(e) => setSummary(e.target.value)} />

        <label>
          Duration (days):{' '}
          <input type="number" min="1" value={durationDays}
            onChange={(e) => setDurationDays(e.target.value)} />
        </label>

        <p><b>Tiers offered</b></p>
        {TIERS.map((t) => (
          <label key={t} style={{ marginRight: 12 }}>
            <input type="checkbox" checked={tiers.includes(t)}
              onChange={() => toggle(tiers, setTiers, t)} /> {t}
          </label>
        ))}

        <p><b>Departure regions</b></p>
        {REGIONS.map((r) => (
          <label key={r} style={{ marginRight: 12 }}>
            <input type="checkbox" checked={departureRegions.includes(r)}
              onChange={() => toggle(departureRegions, setDepartureRegions, r)} /> {r}
          </label>
        ))}

        <p><b>Itinerary</b></p>
        {itinerary.map((d, i) => (
          <div key={i} style={{ marginBottom: 8 }}>
            <input type="number" style={{ width: 60 }} value={d.day}
              onChange={(e) => changeDay(i, 'day', e.target.value)} />{' '}
            <input placeholder="Day title" value={d.title}
              onChange={(e) => changeDay(i, 'title', e.target.value)} />{' '}
            <input placeholder="Description" style={{ width: 280 }} value={d.description}
              onChange={(e) => changeDay(i, 'description', e.target.value)} />{' '}
            <button type="button" onClick={() => removeDay(i)}>Remove</button>
          </div>
        ))}
        <button type="button" onClick={addDay}>+ Add day</button>

        <p>
          <label>
            <input type="checkbox" checked={active}
              onChange={(e) => setActive(e.target.checked)} /> Active
          </label>
        </p>

        <button type="submit">{editingId ? 'Save changes' : 'Create trip'}</button>{' '}
        {editingId && <button type="button" onClick={clearForm}>Cancel</button>}
      </form>

      {error && <p style={{ color: 'red' }}>{error}</p>}

      <h3>All trips ({trips.length})</h3>
      {trips.map((trip) => (
        <div key={trip._id} style={{ border: '1px solid #ddd', padding: 12, marginBottom: 10 }}>
          <b>{trip.title}</b> {!trip.active && <i>(inactive)</i>}
          <p>{trip.summary}</p>
          <p>
            {trip.durationDays} days · {trip.itinerary.length} itinerary days ·
            Tiers: {trip.tiers.join(', ')} · Regions: {trip.departureRegions.join(', ')}
          </p>
          <button onClick={() => startEdit(trip)}>Edit</button>{' '}
          <button onClick={() => handleDelete(trip._id)}>Delete</button>
        </div>
      ))}
    </div>
  );
}

export default ManageTrips;
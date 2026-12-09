import { useEffect, useState } from 'react';
import { api, getUser } from '../api';
import './ReviewSection.css';

// Shows a rating like 4 as ★★★★☆
const stars = (n) => '★'.repeat(n) + '☆'.repeat(5 - n);

// Use case 5: Write a review (also edit and delete; admins can delete any review)
function ReviewSection({ tripId }) {
  const user = getUser();
  const myId = user ? user._id || user.id : null;
  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');

  const loadReviews = () =>
    api(`/reviews/trip/${tripId}`).then(setReviews).catch((err) => setError(err.message));

  useEffect(() => {
    loadReviews();
  }, [tripId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await api(`/reviews/${editingId}`, 'PUT', { rating: Number(rating), comment });
      } else {
        await api('/reviews', 'POST', { trip: tripId, rating: Number(rating), comment });
      }
      setEditingId(null);
      setComment('');
      setRating(5);
      loadReviews();
    } catch (err) {
      setError(err.message);
    }
  };

  const startEdit = (r) => {
    setEditingId(r._id);
    setRating(r.rating);
    setComment(r.comment);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setRating(5);
    setComment('');
  };

  const handleDelete = async (id) => {
    setError('');
    try {
      await api(`/reviews/${id}`, 'DELETE');
      loadReviews();
    } catch (err) {
      setError(err.message);
    }
  };

  const average = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <div className="ll-reviews">
      <div className="ll-reviews-head">
        <h3>Reviews</h3>
        {average && (
          <span className="ll-summary">
            <span className="ll-stars">★</span> {average} ({reviews.length}{' '}
            {reviews.length === 1 ? 'review' : 'reviews'})
          </span>
        )}
      </div>

      {error && <p className="ll-error">{error}</p>}
      {reviews.length === 0 && <p className="ll-empty">No reviews yet. Be the first.</p>}

      {reviews.map((r) => {
        const isOwner = myId && r.user && r.user._id === myId;
        const isAdmin = user && user.role === 'admin';
        return (
          <div key={r._id} className="ll-review-card">
            <div className="ll-review-top">
              <span className="ll-review-author">{r.user ? r.user.name : 'Traveler'}</span>
              <span className="ll-review-date">{new Date(r.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="ll-stars">{stars(r.rating)}</div>
            <p className="ll-review-comment">{r.comment}</p>
            {(isOwner || isAdmin) && (
              <div className="ll-review-actions">
                {isOwner && (
                  <button className="ll-btn" onClick={() => startEdit(r)}>Edit</button>
                )}
                <button className="ll-btn ll-btn-danger" onClick={() => handleDelete(r._id)}>
                  Delete
                </button>
              </div>
            )}
          </div>
        );
      })}

      {user && (
        <form onSubmit={handleSubmit} className="ll-form">
          <h4>{editingId ? 'Edit your review' : 'Write a review'}</h4>
          <label htmlFor="ll-rating">Rating</label>
          <select id="ll-rating" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => (
              <option key={n} value={n}>{n} - {stars(n)}</option>
            ))}
          </select>
          <label htmlFor="ll-comment">Your comment</label>
          <textarea
            id="ll-comment"
            placeholder="Tell other travelers about the trip"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <div className="ll-review-actions">
            <button type="submit" className="ll-btn ll-btn-primary">
              {editingId ? 'Save review' : 'Post review'}
            </button>
            {editingId && (
              <button type="button" className="ll-btn" onClick={cancelEdit}>Cancel</button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}

export default ReviewSection;
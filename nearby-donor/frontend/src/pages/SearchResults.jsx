import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { donorAPI } from '../api/api';
import LoadingSpinner from '../components/LoadingSpinner';

export default function SearchResults() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [donors, setDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  const bloodType = searchParams.get('bloodType');
  const locationQuery = searchParams.get('location') || '';

  useEffect(() => {
    const fetchDonors = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (bloodType) params.append('bloodGroup', bloodType);
        if (locationQuery) params.append('location', locationQuery);
        
        const data = await donorAPI.getAll(`?${params.toString()}`);
        setDonors(data.donors || []);
      } catch (err) {
        console.error('Error fetching donors:', err);
        setDonors([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDonors();
  }, [bloodType, locationQuery]);

  const handleCall = (phone) => {
    if (phone) window.location.href = `tel:${phone}`;
  };

  const handleMessage = (email) => {
    if (email) window.location.href = `mailto:${email}?subject=Blood%20donation%20request`;
  };

  return (
    <div className="page-container">
      <div className="results-header">
        <div>
          <h2>Available Donors</h2>
          <p>{bloodType} donors near <strong>{locationQuery}</strong></p>
        </div>
        <button className="btn-secondary" onClick={() => navigate('/find-donor')}>
          ← New Search
        </button>
      </div>

      {loading ? (
        <LoadingSpinner fullPage />
      ) : donors.length === 0 ? (
        <div className="no-results">
          <h3>No donors found</h3>
          <p>Be the first <a href="/register" style={{ color: '#e60000' }}>to register as donor</a>.</p>
        </div>
      ) : (
        <div className="donors-grid">
          {donors.map((donor) => (
            <div key={donor.uid} className="donor-card">
              <h3>{donor.fullName}</h3>
              <div className="donor-info">
                <p><strong>Blood:</strong> <span className="blood-badge">{donor.bloodGroup}</span></p>
                <p><strong>Phone:</strong> {donor.phone || '—'}</p>
                <p><strong>Email:</strong> {donor.email || '—'}</p>
                <p><strong>Location:</strong> {donor.location || '—'}</p>
                <p><strong>Status:</strong> {donor.isAvailable ? '✅ Available' : '❌ Not Available'}</p>
              </div>
              <div className="action-buttons">
                <button className="call-btn" onClick={() => handleCall(donor.phone)}>📞 Call</button>
                <button className="msg-btn" onClick={() => handleMessage(donor.email)}>✉️ Message</button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
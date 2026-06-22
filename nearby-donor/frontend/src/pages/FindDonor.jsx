import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function FindDonor() {
  const navigate = useNavigate();
  const [bloodType, setBloodType] = useState('');
  const [location, setLocation] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!bloodType || !location.trim()) {
      alert('Select blood type and enter location');
      return;
    }
    navigate(`/search-results?bloodType=${encodeURIComponent(bloodType)}&location=${encodeURIComponent(location.trim())}`);
  };

  return (
    <div className="page-container">
      <div className="find-donors-section">
        <div className="find-card">
          <h2>Search Donors</h2>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Blood Type</label>
              <select value={bloodType} onChange={(e) => setBloodType(e.target.value)} required>
                <option value="">Select</option>
                <option value="A+">A+</option>
                <option value="A-">A-</option>
                <option value="B+">B+</option>
                <option value="B-">B-</option>
                <option value="AB+">AB+</option>
                <option value="AB-">AB-</option>
                <option value="O+">O+</option>
                <option value="O-">O-</option>
              </select>
            </div>
            <div className="input-group">
              <label>Location (City/Area)</label>
              <input type="text" placeholder="Dhaka, Khulna, etc" value={location} onChange={(e) => setLocation(e.target.value)} required />
            </div>
            <button type="submit" className="btn-primary">🔍 Search Donors</button>
          </form>
          <div className="divider"><span>or</span></div>
          <button className="btn-secondary" onClick={() => navigate('/register')}>➕ Register as Donor</button>
        </div>
      </div>
    </div>
  );
}
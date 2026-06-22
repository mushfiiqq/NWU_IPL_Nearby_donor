import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { donorAPI, userAPI } from '../api/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function RegisterDonor() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    age: '',
    phone: '',
    email: '',
    bloodGroup: '',
    location: ''
  });

  useEffect(() => {
    const loadUserData = async () => {
      if (!user) return;
      try {
        const data = await userAPI.getProfile();
        setFormData(prev => ({
          ...prev,
          fullName: data.user.fullName || '',
          phone: data.user.phone || '',
          email: data.user.email || '',
          location: data.user.address || ''
        }));
      } catch (err) {
        toast.error('Error loading user data');
      }
    };
    loadUserData();
  }, [user]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      toast.loading('Getting location...', { id: 'location' });
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          try {
            const res = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${pos.coords.latitude}&lon=${pos.coords.longitude}&zoom=14`
            );
            const data = await res.json();
            const displayName = data.display_name?.split(',').slice(0, 2).join(',') || 'Location detected';
            setFormData(prev => ({ ...prev, location: displayName }));
            toast.success('Location detected!', { id: 'location' });
          } catch {
            toast.error('Could not get location name', { id: 'location' });
          }
        },
        () => toast.error('Location access denied', { id: 'location' })
      );
    } else {
      toast.error('Geolocation not supported');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { fullName, age, phone, email, bloodGroup, location } = formData;
    if (!fullName || !age || !phone || !email || !bloodGroup || !location) {
      toast.error('All fields required');
      setLoading(false);
      return;
    }
    if (parseInt(age) < 18) {
      toast.error('Age must be 18+');
      setLoading(false);
      return;
    }

    try {
      await donorAPI.register({ fullName, age, phone, email, bloodGroup, location });
      toast.success('Donor registration successful!');
      setTimeout(() => navigate('/donor-profile'), 1500);
    } catch (err) {
      toast.error('Error: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="page-container">
      <div className="register-section">
        <div className="register-card">
          <h2>Become a Donor</h2>
          <p>Fill details to appear in donor searches</p>
          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Full Name</label>
              <input type="text" id="fullName" value={formData.fullName} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Age (18+)</label>
              <input type="number" id="age" min="18" max="65" value={formData.age} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Phone</label>
              <input type="tel" id="phone" value={formData.phone} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Email</label>
              <input type="email" id="email" value={formData.email} onChange={handleChange} required />
            </div>
            <div className="input-group">
              <label>Blood Group</label>
              <select id="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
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
              <div className="location-input-group">
                <input type="text" id="location" placeholder="Dhaka, Chittagong..." value={formData.location} onChange={handleChange} required />
                <button type="button" className="location-btn" onClick={getLocation}>
                  📍 Auto-detect
                </button>
              </div>
            </div>
            <button type="submit" className="register-btn" disabled={loading}>
              {loading ? <LoadingSpinner size="small" /> : 'Register as Donor'}
            </button>
          </form>
          <div className="disclaimer">Your contact will be visible to people in need.</div>
        </div>
      </div>
    </div>
  );
}
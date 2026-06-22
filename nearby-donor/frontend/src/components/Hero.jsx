import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Hero() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div className="hero">
      <h1>Save Lives, Donate Blood</h1>
      <p>Connect with real donors. Secure platform with Firebase.</p>
      <div className="hero-buttons">
        <button className="btn" onClick={() => navigate(user ? '/register' : '/login')}>
          Register as Donor
        </button>
        <button className="btn" onClick={() => navigate('/find-donor')}>
          Find Donors
        </button>
      </div>
    </div>
  );
}
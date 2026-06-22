import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { signInWithEmailAndPassword, auth } from '../firebase';
import { authAPI } from '../api/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Login() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Sign in with Firebase
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const idToken = await userCredential.user.getIdToken();
      
      // Store token
      localStorage.setItem('firebase_token', idToken);
      
      // Verify with backend
      const { user } = await authAPI.verify(idToken);
      setUser(user);
      
      toast.success('Login successful!');
      navigate('/profile');
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = (email, password) => {
    setEmail(email);
    setPassword(password);
    setTimeout(() => {
      const form = document.querySelector('form');
      if (form) form.dispatchEvent(new Event('submit', { cancelable: true }));
    }, 100);
  };

  return (
    <div className="page-container">
      <div className="login-section">
        <div className="login-card">
          <h2>Welcome Back</h2>

          <div className="demo-accounts">
            <h4>🔴 Demo Donor Accounts</h4>
            <div className="demo-grid">
              <button className="demo-btn" onClick={() => quickLogin('atiq@example.com', '123456')}>
                Atiq (A+)
              </button>
              <button className="demo-btn" onClick={() => quickLogin('fatema@example.com', '123456')}>
                Fatema (B+)
              </button>
              <button className="demo-btn" onClick={() => quickLogin('rafiq@example.com', '123456')}>
                Rafiq (O+)
              </button>
              <button className="demo-btn" onClick={() => quickLogin('sabina@example.com', '123456')}>
                Sabina (AB-)
              </button>
            </div>
          </div>

          <div className="divider"><span>OR</span></div>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <button type="submit" className="login-btn" disabled={loading}>
              {loading ? <LoadingSpinner size="small" /> : 'Login'}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account? <Link to="/signup">Sign Up</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
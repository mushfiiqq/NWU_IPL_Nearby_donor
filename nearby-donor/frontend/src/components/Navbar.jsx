import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { auth, signOut } from '../firebase';  // ← এখানে signOut যোগ করুন
import { toast } from 'react-hot-toast';

export default function Navbar() {
  const { user, setUser } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      console.log('🔄 Logging out...');
      await signOut(auth);  // ← signOut ব্যবহার করুন
      localStorage.removeItem('firebase_token');
      setUser(null);
      toast.success('Logged out successfully!');
      navigate('/');
    } catch (error) {
      console.error('❌ Logout error:', error);
      toast.error('Logout failed: ' + error.message);
    }
  };

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link to="/" className="logo">🩸 Nearby Donor</Link>
        <div className="nav-links">
          <Link to="/">Home</Link>
          <Link to="/about">About</Link>
          <Link to="/find-donor">Find Donor</Link>
          {user ? (
            <>
              <Link to="/profile">Profile</Link>
              <Link to="/donor-profile">My Donor Card</Link>
              <button className="nav-logout-btn" onClick={handleLogout}>
                Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/signup">Sign Up</Link>
              <Link to="/login">Login</Link>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
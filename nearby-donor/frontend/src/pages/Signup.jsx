import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { createUserWithEmailAndPassword, auth, db, doc, setDoc } from '../firebase';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Signup() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullname: '',
    phone: '',
    email: '',
    address: '',
    password: '',
    confirmPassword: '',
    bloodGroup: '',
    age: '',
    isDonor: false
  });

  const handleChange = (e) => {
    const { id, value, type, checked } = e.target;
    setFormData({ 
      ...formData, 
      [id]: type === 'checkbox' ? checked : value 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { fullname, phone, email, address, password, confirmPassword, bloodGroup, age, isDonor } = formData;

    if (!fullname || !phone || !email || !address || !password) {
      toast.error('All fields required');
      setLoading(false);
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      setLoading(false);
      return;
    }
    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      setLoading(false);
      return;
    }

    if (isDonor) {
      if (!bloodGroup) {
        toast.error('Please select your blood group');
        setLoading(false);
        return;
      }
      if (!age || parseInt(age) < 18) {
        toast.error('You must be 18 or older to be a donor');
        setLoading(false);
        return;
      }
    }

    try {
      // Create user in Firebase Auth
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const uid = userCredential.user.uid;
      
      // Save user data in Firestore
      const userData = {
        uid,
        fullName: fullname,
        email,
        phone,
        address,
        isDonor: isDonor || false,
        createdAt: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'users', uid), userData);
      
      // If donor, save donor data
      if (isDonor && bloodGroup && age) {
        const donorData = {
          uid,
          fullName: fullname,
          age: parseInt(age),
          phone,
          email,
          bloodGroup,
          location: address,
          isAvailable: true,
          createdAt: new Date().toISOString()
        };
        await setDoc(doc(db, 'donors', uid), donorData);
      }

      // Get ID token for backend
      const idToken = await userCredential.user.getIdToken();
      localStorage.setItem('firebase_token', idToken);
      
      // Set user in context
      setUser({ ...userCredential.user, ...userData });
      
      toast.success(`Welcome ${fullname}! Account created successfully.`);
      navigate(isDonor ? '/donor-profile' : '/profile');
    } catch (error) {
      console.error('❌ Signup error:', error);
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">
      <div className="signup-section">
        <div className="signup-card">
          <h2>Create Account</h2>
          <p style={{ textAlign: 'center', color: '#666', marginBottom: '20px' }}>
            Join the blood donation network
          </p>

          <form onSubmit={handleSubmit}>
            <div className="input-group">
              <label>Full Name *</label>
              <input type="text" id="fullname" value={formData.fullname} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Phone *</label>
              <input type="tel" id="phone" value={formData.phone} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Email *</label>
              <input type="email" id="email" value={formData.email} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Address / City *</label>
              <input type="text" id="address" value={formData.address} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Password *</label>
              <input type="password" id="password" value={formData.password} onChange={handleChange} required />
            </div>

            <div className="input-group">
              <label>Confirm Password *</label>
              <input type="password" id="confirmPassword" value={formData.confirmPassword} onChange={handleChange} required />
            </div>

            <div className="donor-toggle-section">
              <label className="donor-toggle">
                <input type="checkbox" id="isDonor" checked={formData.isDonor} onChange={handleChange} />
                <span className="toggle-slider"></span>
                <span className="toggle-label">🩸 Register as a Blood Donor</span>
              </label>
            </div>

            {formData.isDonor && (
              <div className="donor-fields">
                <div className="input-group">
                  <label>Blood Group *</label>
                  <select id="bloodGroup" value={formData.bloodGroup} onChange={handleChange} required>
                    <option value="">Select your blood group</option>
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
                  <label>Age *</label>
                  <input type="number" id="age" value={formData.age} onChange={handleChange} placeholder="18 or above" min="18" max="65" required />
                </div>
              </div>
            )}

            <button type="submit" className="submit-btn" disabled={loading}>
              {loading ? <LoadingSpinner size="small" /> : 'Create Account'}
            </button>
          </form>

          <p className="auth-switch">
            Already have an account? <Link to="/login">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
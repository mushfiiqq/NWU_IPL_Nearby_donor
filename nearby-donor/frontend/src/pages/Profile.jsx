import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { userAPI } from '../api/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [userData, setUserData] = useState({});
  const [donorData, setDonorData] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({});
  const [loading, setLoading] = useState(true);
  const [isDonor, setIsDonor] = useState(false);

  useEffect(() => {
    const loadProfile = async () => {
      if (!user) {
        setLoading(false);
        return;
      }
      
      try {
        console.log('🔄 Loading profile for user:', user.uid);
        console.log('📧 User email:', user.email);
        
        // Try to get user data from Firestore directly
        const userDocRef = doc(db, 'users', user.uid);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          const data = userDoc.data();
          console.log('✅ User data found:', data);
          setUserData(data);
          setEditData(data);
          
          // Check if donor exists
          const donorDocRef = doc(db, 'donors', user.uid);
          const donorDoc = await getDoc(donorDocRef);
          if (donorDoc.exists()) {
            setDonorData(donorDoc.data());
            setIsDonor(true);
          } else {
            setIsDonor(false);
          }
        } else {
          console.log('⚠️ No user data found in Firestore. Creating default...');
          
          // Create default user data if not exists
          const defaultData = {
            uid: user.uid,
            fullName: user.displayName || user.email?.split('@')[0] || 'User',
            email: user.email,
            phone: '',
            address: '',
            isDonor: false,
            createdAt: new Date().toISOString()
          };
          
          await setDoc(userDocRef, defaultData);
          setUserData(defaultData);
          setEditData(defaultData);
          setIsDonor(false);
          
          toast.success('Profile created successfully!');
        }
      } catch (error) {
        console.error('❌ Error loading profile:', error);
        toast.error('Error loading profile');
      } finally {
        setLoading(false);
      }
    };
    
    loadProfile();
  }, [user]);

  const handleEdit = () => {
    setEditing(true);
    setEditData(userData);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const userDocRef = doc(db, 'users', user.uid);
      const updateData = {
        fullName: editData.fullName,
        phone: editData.phone,
        address: editData.address
      };
      
      await setDoc(userDocRef, updateData, { merge: true });
      setUserData({ ...userData, ...updateData });
      setUser({ ...user, ...updateData });
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      console.error('❌ Update error:', error);
      toast.error('Error updating profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setEditData({ ...editData, [e.target.id]: e.target.value });
  };

  if (!user) return <LoadingSpinner fullPage />;
  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="page-container">
      <div className="profile-section">
        <div className="profile-card">
          <div className="profile-header">
            <h2>My Profile</h2>
            <div className="user-id-area">
              <span>🆔 USER ID :</span>
              <span className="user-id">ND-{user.uid?.slice(0, 6).toUpperCase()}</span>
            </div>
            <button className="edit-btn" onClick={handleEdit} disabled={editing}>
              ✏️ Edit Profile
            </button>
          </div>

          <div className="donor-status-banner">
            {isDonor ? (
              <div className="donor-status active">
                <span className="status-icon">🩸</span>
                <div>
                  <span className="status-label">Registered Donor</span>
                  <span className="status-detail">Blood Group: {donorData?.bloodGroup || 'N/A'}</span>
                </div>
                <Link to="/donor-profile" className="status-link">View Donor Card →</Link>
              </div>
            ) : (
              <div className="donor-status inactive">
                <span className="status-icon">💉</span>
                <div>
                  <span className="status-label">Not a Donor Yet</span>
                  <span className="status-detail">Register as a donor to save lives</span>
                </div>
                <Link to="/register" className="become-donor-btn">Become a Donor →</Link>
              </div>
            )}
          </div>

          <div className="profile-details">
            <div className="detail-row">
              <div className="detail-label">Full Name</div>
              <div className="detail-value">
                {editing ? (
                  <input type="text" id="fullName" value={editData.fullName || ''} onChange={handleChange} placeholder="Enter your full name" />
                ) : (
                  userData.fullName || '—'
                )}
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Phone</div>
              <div className="detail-value">
                {editing ? (
                  <input type="tel" id="phone" value={editData.phone || ''} onChange={handleChange} placeholder="Enter your phone number" />
                ) : (
                  userData.phone || '—'
                )}
              </div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Email</div>
              <div className="detail-value">{user.email || '—'}</div>
            </div>

            <div className="detail-row">
              <div className="detail-label">Address</div>
              <div className="detail-value">
                {editing ? (
                  <textarea id="address" rows="2" value={editData.address || ''} onChange={handleChange} placeholder="Enter your address" />
                ) : (
                  userData.address || '—'
                )}
              </div>
            </div>

            {isDonor && donorData && (
              <>
                <div className="detail-row donor-field">
                  <div className="detail-label">Blood Group</div>
                  <div className="detail-value">
                    <span className="blood-group-badge">{donorData.bloodGroup}</span>
                  </div>
                </div>
                <div className="detail-row donor-field">
                  <div className="detail-label">Age</div>
                  <div className="detail-value">{donorData.age} years</div>
                </div>
              </>
            )}
          </div>

          {editing && (
            <div className="edit-actions">
              <button className="save-btn" onClick={handleSave} disabled={loading}>
                {loading ? <LoadingSpinner size="small" /> : '💾 Save Changes'}
              </button>
              <button className="cancel-btn" onClick={() => { setEditing(false); setEditData(userData); }}>
                Cancel
              </button>
            </div>
          )}

          {!editing && (
            <div className="quick-actions">
              {isDonor ? (
                <Link to="/donor-profile" className="quick-action-btn primary">🩸 View Donor Card</Link>
              ) : (
                <Link to="/register" className="quick-action-btn success">💉 Register as Donor</Link>
              )}
              <Link to="/find-donor" className="quick-action-btn secondary">🔍 Find Donors</Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { donorAPI } from '../api/api';
import { toast } from 'react-hot-toast';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DonorProfile() {
  const { user } = useAuth();
  const [donorData, setDonorData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDonor = async () => {
      if (!user) return;
      try {
        const data = await donorAPI.getById(user.uid);
        setDonorData(data.donor);
      } catch (err) {
        setDonorData(null);
      } finally {
        setLoading(false);
      }
    };
    loadDonor();
  }, [user]);

  const handleCall = () => {
    if (donorData?.phone) {
      window.location.href = `tel:${donorData.phone}`;
    }
  };

  const handleMessage = () => {
    if (donorData?.email) {
      window.location.href = `mailto:${donorData.email}?subject=Blood%20donation%20request`;
    }
  };

  if (!user) return <LoadingSpinner fullPage />;
  if (loading) return <LoadingSpinner fullPage />;

  return (
    <div className="page-container">
      <div className="donor-profile-section">
        <div className="profile-card">
          <div className="donor-avatar">🩸</div>
          <h2>Donor Identity Card</h2>

          {donorData ? (
            <>
              <div className="button-group">
                <button className="call-btn" onClick={handleCall}>📞 Call Me</button>
                <button className="message-btn" onClick={handleMessage}>💬 Share via Email</button>
              </div>

              <div className="details-list">
                <div className="detail-item">
                  <div className="detail-label">Name:</div>
                  <div className="detail-value">{donorData.fullName || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Phone:</div>
                  <div className="detail-value">{donorData.phone || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Blood Group:</div>
                  <div className="detail-value"><span className="blood-group-badge">{donorData.bloodGroup || '—'}</span></div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Email:</div>
                  <div className="detail-value">{donorData.email || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Location:</div>
                  <div className="detail-value">{donorData.location || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Age:</div>
                  <div className="detail-value">{donorData.age || '—'}</div>
                </div>
                <div className="detail-item">
                  <div className="detail-label">Status:</div>
                  <div className="detail-value">
                    <span className={donorData.isAvailable ? 'status-active' : 'status-inactive'}>
                      {donorData.isAvailable ? '✅ Available' : '❌ Not Available'}
                    </span>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className="no-donor-data">
              <p>You are not registered as a donor yet.</p>
              <button className="btn" onClick={() => window.location.href = '/register'}>
                Register as Donor
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
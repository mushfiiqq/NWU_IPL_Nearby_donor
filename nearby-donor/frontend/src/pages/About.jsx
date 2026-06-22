export default function About() {
  return (
    <div className="page-container">
      <div className="about-section">
        <div className="about-card">
          <h2>Our Mission</h2>
          <ul className="about-list">
            <li><span className="list-number">1.</span><span className="list-text">Safe blood donation management with Firebase Authentication.</span></li>
            <li><span className="list-number">2.</span><span className="list-text">Reliable encrypted communication between donors & patients.</span></li>
            <li><span className="list-number">3.</span><span className="list-text">Direct contact with emergency admins (24/7 support).</span></li>
            <li><span className="list-number">4.</span><span className="list-text">Dynamic donor database powered by Firestore.</span></li>
            <li><span className="list-number">5.</span><span className="list-text">Email + password authentication — secure & fast.</span></li>
          </ul>
        </div>
      </div>
    </div>
  );
}
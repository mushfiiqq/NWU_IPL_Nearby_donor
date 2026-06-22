import Hero from '../components/Hero';

export default function Home() {
  return (
    <div className="page-container">
      <Hero />
      <div className="how">
        <h2>How it works?</h2>
        <div className="cards">
          <div className="card">
            <h3>Sign up / Login</h3>
            <p>Create an account with Firebase Authentication.</p>
          </div>
          <div className="card">
            <h3>Register as Donor</h3>
            <p>Add blood group, age, location. Appear in donor search results.</p>
          </div>
          <div className="card">
            <h3>Connect & Save</h3>
            <p>Search by blood type + location, call or message donors directly.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
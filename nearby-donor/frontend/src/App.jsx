import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import Home from './pages/Home';
import About from './pages/About';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Profile from './pages/Profile';
import RegisterDonor from './pages/RegisterDonor';
import DonorProfile from './pages/DonorProfile';
import FindDonor from './pages/FindDonor';
import SearchResults from './pages/SearchResults';
import './styles/style.css';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="app-container">
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: { background: '#363636', color: '#fff' },
              success: { duration: 3000 },
              error: { duration: 4000 }
            }}
          />
          <Navbar />
          <main>
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/home" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/login" element={<Login />} />
              <Route path="/signup" element={<Signup />} />
              <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
              <Route path="/register" element={<ProtectedRoute><RegisterDonor /></ProtectedRoute>} />
              <Route path="/donor-profile" element={<ProtectedRoute><DonorProfile /></ProtectedRoute>} />
              <Route path="/find-donor" element={<FindDonor />} />
              <Route path="/search-results" element={<SearchResults />} />
              <Route path="*" element={<Navigate to="/home" />} />
            </Routes>
          </main>
          <Footer />
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
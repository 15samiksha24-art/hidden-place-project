import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import ChatBot from './components/Chat/ChatBot';
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Home from './pages/Home';
import PlacesPage from './pages/PlacesPage';
import PlaceDetail from './pages/PlaceDetail';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import TripPlanner from './pages/TripPlanner';
import AddPlace from './pages/AddPlace';
import AdminDashboard from './pages/AdminDashboard';
import ContactPage from './pages/ContactPage';
import AboutPage from './pages/AboutPage';
import './App.css';
import StatePage from './pages/StatePage';       // ← NEW
import DistrictPage from './pages/DistrictPage';
import ConnectionTest from './pages/ConnectionTest';

function PrivateRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading"><div className="spinner"></div></div>;
  return user ? children : <Navigate to="/login" />;
}

function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="page-loading"><div className="spinner"></div></div>;
  return user && user.role === 'admin' ? children : <Navigate to="/" />;
}

function AppContent() {
  return (
    <div className="app">
    <Header/>
      <main className="main-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/places" element={<PlacesPage />} />
          <Route path="/places/:id" element={<PlaceDetail />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/test" element={<ConnectionTest />} />
          <Route path="/plan-trip" element={<PrivateRoute><TripPlanner /></PrivateRoute>} />
          <Route path="/add-place" element={<PrivateRoute><AddPlace /></PrivateRoute>} />
          <Route path="/admin" element={<AdminRoute><AdminDashboard /></AdminRoute>} />
          <Route path="/states/:stateName" element={<StatePage />} />
          <Route path="/districts/:stateName/:districtName" element={<DistrictPage />} />
        </Routes>
      </main>
      <Footer/>
      <ChatBot />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </AuthProvider>
  );
}

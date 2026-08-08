import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login';
import SignUp from './components/SignUp';
import ForgotPassword from './components/ForgotPassword';
import Dashboard from './components/Dashboard';
import Books from './components/Books';
import Borrower from './components/Borrower';
import OurTeam from './components/OurTeam';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Force empty path straight to login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Main Application Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/books" element={<Books />} />
        <Route path="/borrower" element={<Borrower />} />
        <Route path="/our-team" element={<OurTeam />} />
        
      </Routes>
    </Router>
  );
};

export default App;
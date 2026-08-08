import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/Login.jsx';
import SignUp from './components/SignUp.jsx'; // We will create this next
import ForgotPassword from './components/ForgotPassword.jsx';
import Dashboard from './components/Dashboard.jsx';

const App = () => {
  return (
    <Router>
      <Routes>
        {/* Redirect empty path straight to login */}
        <Route path="/" element={<Navigate to="/login" />} />
        
        {/* Define paths for our pages */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<SignUp />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
     {/* 2. Add the missing dashboard route here: */}
        <Route path="/dashboard" element={<Dashboard />} /> 
      </Routes>
    </Router>
  );
};

export default App;

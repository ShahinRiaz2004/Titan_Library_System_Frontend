import React, { useState } from 'react';
import './Login.css'; // Importing the styles
import SignUp from './SignUp';
import { Link } from "react-router-dom";

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    // Basic validation
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    // Process login logic here (e.g., API call)
    console.log('Logging in with:', { email, password });
    
    // Reset form fields on success
    setEmail('');
    setPassword('');
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <img src="/Libary.png" alt="" />
        <h2>TITAN LIBRARY</h2>
        

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="input-group">
            
            <input
              type="email"
              id="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="input-group">
            
            <input
              type="password"
              id="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          <div className="form-actions">
            
            <Link to="/forgot-password" className="forgot-password">Forgot password?</Link>
          </div>

          <button type="submit" className="login-btn">Log In</button>
        </form>

        <p className="signup-redirect">
  Don't have an account? <Link to="/signup">Sign up</Link>
</p>
      </div>
    </div>
  );
};

export default Login;
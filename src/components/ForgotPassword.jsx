import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css'; // Reusing your existing CSS

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (!email) {
      setError('Please enter your email address.');
      return;
    }

    // Process password reset backend logic here
    console.log('Sending password reset to:', email);
    
    // Show success screen
    setIsSubmitted(true);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <img src="/Libary.png" alt="" />
        <h2>TITAN LIBRARY</h2>
        
        {!isSubmitted ? (
          <>
            <p className="subtitle">
              Enter your email and we'll send you instructions to reset your password.
            </p>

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

              <button type="submit" className="login-btn">Send Reset Link</button>
            </form>
          </>
        ) : (
          <div className="success-state">
            <div className="success-icon">✉️</div>
            <p className="subtitle">
              We've sent a password reset link to <strong>{email}</strong> if it exists in our system.
            </p>
          </div>
        )}

        <p className="signup-redirect">
          Back to <Link to="/login">Sign In</Link>
        </p>
      </div>
    </div>
  );
};

export default ForgotPassword;
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './Login.css'; // Reusing the same CSS file for a consistent look

const SignUp = () => {
  const [name, setName] = useState('');
  const [lname,setlName] = useState("");
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSignUp = (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !lname) {
      setError('All fields are required.');
      return;
    }

    console.log('Registering user:', { name, lname, email, password });
    // Handle registration logic or API calls here
    setEmail('');
    setName("");
    setlName("");
    setPassword("");
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <img src="/Libary.png" alt="" />
        <h2>TITAN LIBRARY</h2>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSignUp} className="login-form">
          <div className="input-group">
            
            <input
              type="text"
              id="name"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
          <div className="input-group">
            <input
              type="text"
              id="lname"
              placeholder="Last Name"
              value={lname}
              onChange={(e) => setlName(e.target.value)}
            />
          </div>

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

          <button type="submit" className="login-btn">Sign Up</button>
        </form>

        <p className="signup-redirect">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
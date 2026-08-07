import React, { useState } from 'react';
import axios from "axios";
import { Link, useNavigate } from 'react-router-dom'; 
import './Login.css';

const SignUp = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSignUp = async (e) => {
    e.preventDefault();
    setError("");

    // Validate empty fields
    if (!name || !email || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    // Validate password confirmation match
    if (password !== confirmPassword) {
      setError("Password and confirmation password do not match!");
      return;
    }

    try {
      const generatedAdminId = `AD-${Math.floor(1000 + Math.random() * 9000)}`;

      const response = await axios.post(
        "https://titan-library-api.onrender.com/users",
        {
          full_name: name,
          email: email,
          password: password,
          student_id: generatedAdminId,
          role: "Admin"
        }
      );

      console.log(response.data);

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");

      alert("Account created successfully!");
      navigate("/login");

    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        
        <div className="login-header">
          <h2>TITAN LIBRARY</h2>
          <p>Create an Admin Account</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSignUp} className="login-form">
          
          {/* Full Name */}
          <div className="input-group">
            <label htmlFor="name">Full Name</label>
            <input
              type="text"
              id="name"
              placeholder="Adam Admin"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          {/* Email */}
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              placeholder="admin@test.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          {/* Password */}
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {/* Confirm Password */}
          <div className="input-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              type="password"
              id="confirmPassword"
              placeholder="••••••••"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button type="submit" className="login-btn">Sign Up as Admin</button>
        </form>

        <p className="signup-redirect">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
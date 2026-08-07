import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Login.css';
import axios from "axios";
const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const navigate = useNavigate();

  const handleLogin = async (e) => {
  e.preventDefault();
  setError("");

  if (!email || !password) {
    setError("Email and Password are required.");
    return;
  }

  try {
    const response = await axios.post(
  "https://titan-library-api.onrender.com/users/Post/login",
  {
    email,
    password,
  }
);

    console.log(response.data);

    localStorage.setItem("token", response.data.token);
localStorage.setItem("user", JSON.stringify(response.data.user));
localStorage.setItem("isLoggedIn", "true");

    alert("Login Successful!");

    navigate("/dashboard");
  } catch (err) {
    alert(JSON.stringify(err.response?.data));

    setError(
      err.response?.data?.message || "Invalid email or password."
    );
  }
};

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>TITan LIBRARY</h2>
          <h3>Welcome Back</h3>
          <p>Sign in to continue to your account</p>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleLogin} className="login-form">
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              type="email"
              id="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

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

          <div className="form-actions">
            <Link to="/forgot-password" className="forgot-password">
              Forgot password?
            </Link>
          </div>

          <button type="submit" className="login-btn">
            Log In
          </button>
        </form>

        <p className="signup-redirect">
          Don't have an account? <Link to="/signup">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
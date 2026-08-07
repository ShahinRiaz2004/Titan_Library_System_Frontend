import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { 
  LuLayoutDashboard, 
  LuBookOpen, 
  LuUsers, 
  LuUserCheck, 
  LuLogOut,
  LuX,
  LuUser,
  LuShieldCheck
} from 'react-icons/lu';
import './Sidebar.css';

const API_BASE_URL = "https://titan-library-api.onrender.com";

const Sidebar = () => {
  const navigate = useNavigate();

  // Retrieve user information from localStorage
  const getStoredUser = () => {
    const userString = localStorage.getItem('user');
    return userString ? JSON.parse(userString) : null;
  };

  const [user, setUser] = useState(getStoredUser());
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    full_name: '',
    role: ''
  });

  // Determine user name and initial character (for avatar)
  const userName = user?.full_name || localStorage.getItem('userName') || 'Admin User';
  const firstLetter = userName.charAt(0).toUpperCase();
  const userRole = user?.role || 'Admin';

  const getAuthConfig = () => {
    const token = localStorage.getItem('token');
    return token ? { headers: { Authorization: `Bearer ${token}` } } : {};
  };

  const handleOpenEditModal = () => {
    setFormData({
      full_name: userName,
      role: userRole
    });
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
  };

  const handleSaveUser = async (e) => {
    e.preventDefault();
    setSaving(true);

    const updatedUserData = {
      ...user,
      full_name: formData.full_name,
      role: formData.role
    };

    try {
      // If user ID exists, attempt API update
      if (user?.id) {
        await axios.patch(`${API_BASE_URL}/users/${user.id}`, formData, getAuthConfig())
          .catch(() => axios.patch(`${API_BASE_URL}/users/${user.id}`, formData, getAuthConfig()));
      }

      // Sync state and localStorage
      setUser(updatedUserData);
      localStorage.setItem('user', JSON.stringify(updatedUserData));
      localStorage.setItem('userName', formData.full_name);

      alert('Profile updated successfully!');
      handleCloseEditModal();
    } catch (err) {
      console.error('Error updating user info:', err);
      // Fallback local update if backend endpoint fails
      setUser(updatedUserData);
      localStorage.setItem('user', JSON.stringify(updatedUserData));
      localStorage.setItem('userName', formData.full_name);
      alert('Profile updated locally.');
      handleCloseEditModal();
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.clear();
    navigate('/login');
  };

  return (
    <>
      <aside className="app-sidebar-container">
        {/* Brand Header */}
        <div className="sidebar-brand-header">
          <div className="brand-logo-icon">
            {/* App logo or icon */}
          </div>
          <span className="brand-title">Titan Library</span>
        </div>

        {/* Main Navigation Links */}
        <nav className="sidebar-navigation-links">
          <NavLink 
            to="/dashboard" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            <LuLayoutDashboard className="nav-icon" />
            <span>Dashboard</span>
          </NavLink>

          <NavLink 
            to="/books" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            <LuBookOpen className="nav-icon" />
            <span>Books</span>
          </NavLink>

          <NavLink 
            to="/borrower" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            <LuUsers className="nav-icon" />
            <span>Borrower</span>
          </NavLink>

          <NavLink 
            to="/our-team" 
            className={({ isActive }) => isActive ? 'nav-item active' : 'nav-item'}
          >
            <LuUserCheck className="nav-icon" />
            <span>Our Team</span>
          </NavLink>
        </nav>

        {/* Bottom Side Panel: User Info & Logout Action */}
        <div className="sidebar-footer-section">
          
          {/* User Profile Info - Clickable to edit */}
          <div 
            className="sidebar-user-card" 
            onClick={handleOpenEditModal}
            style={{ cursor: 'pointer' }}
            title="Click to edit profile"
          >
            <div className="sidebar-avatar">{firstLetter}</div>
            <div className="sidebar-user-details">
              <span className="sidebar-user-name">{userName}</span>
              <span className="sidebar-user-role" style={{ fontSize: '0.8rem', opacity: 0.7 }}>{userRole}</span>
            </div>
          </div>

          {/* Logout Action Button */}
          <button onClick={handleLogout} className="sidebar-logout-btn">
            <LuLogOut className="nav-icon" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Edit User Modal */}
      {isEditModalOpen && (
        <div className="modal-backdrop" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
          <div className="borrow-style-modal" style={{ minHeight: 'auto', paddingBottom: '2rem' }}>
            <button className="modal-close-icon" onClick={handleCloseEditModal}>
              <LuX size={18} />
            </button>

            <h2 className="modal-title">Edit User Profile</h2>

            <form onSubmit={handleSaveUser} className="borrow-modal-form">
              <div className="underline-input-group">
                <LuUser className="input-left-icon" />
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                />
              </div>

              <div className="underline-input-group">
                <LuShieldCheck className="input-left-icon" />
                <input
                  type="text"
                  required
                  placeholder="Role (e.g. Admin, Librarian)"
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                />
              </div>

              <button type="submit" className="borrow-submit-btn" disabled={saving}>
                {saving ? 'Saving...' : 'Save Profile'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;
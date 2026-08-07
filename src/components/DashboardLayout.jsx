import React from 'react';
import Sidebar from './Sidebar';
import './Dashboard.css';

const DashboardLayout = ({ children }) => {
  return (
    <div className="app-viewport-wrapper">
      <div className="cream-window-container">
        
        {/* Sidebar Component */}
        <Sidebar />

        {/* Main Content Canvas */}
        <div className="main-content-panel">
          <main className="page-body-container">
            {children}
          </main>
        </div>

      </div>
    </div>
  );
};

export default DashboardLayout;
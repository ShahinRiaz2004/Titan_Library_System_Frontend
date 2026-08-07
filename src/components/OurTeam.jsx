import React, { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import { 
  LuShieldCheck, 
  LuMail, 
  LuGithub, 
  LuLinkedin, 
  LuGlobe,
  LuSparkles
} from 'react-icons/lu';
import './OurTeam.css';

const OurTeam = () => {
  // Initial Team Members Data
  const [teamMembers] = useState([
    {
      id: 1,
      name: 'Shahin Riaz',
      role: 'Team Leader',
      email: 'shahinriaz2023@gmail.com',
      badge: 'Admin',
      image: '/Shahin-Riaz.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 2,
      name: 'Matin Rahmani',
      role: 'Frontend Developer',
      email: 'sayed.matin.af@gmail.com',
      badge: 'Developer',
      image: '/Matin.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 3,
      name: 'Yasir Rahmani',
      role: 'UI/UX Designer',
      email: 'yasir.rahmani@gmail.com',
      badge: 'UI/UX',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 4,
      name: 'Sayed Abdul Baset Rahmani',
      role: 'Library Systems Manager',
      email: 'b.rahmani@gmail.com',
      badge: 'Manager',
      image: '/Baset-Rahmani.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 5,
      name: 'Omar Rahmani',
      role: 'Mobile Developer',
      email: 's.omar.rahmani@gmail.com',
      badge: 'Developer',
      image: '/Omar.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 6,
      name: 'Tareq Rahamni',
      role: 'Bakend Developer',
      email: 'b.rahmani@gmail.com',
      badge: 'Developer',
      image: '/Tareq.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 7,
      name: 'Amin Timoory',
      role: 'Devops Developer',
      email: 'amintimoore@gmial.com',
      badge: 'Dev-Ops',
      image: '/Amin.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    },
    {
      id: 8,
      name: 'Nafisa Rahmani',
      role: 'UI/UX Designer',
      email: 'nafisa.rahmani@gmail.com',
      badge: 'UI/UX',
      image: '/Nafisa.jpg',
      github: '#',
      linkedin: '#',
      website: '#'
    }
  ]);

  return (
    <DashboardLayout>
      <div className="team-page-container non-scrollable">
        
        {/* Header Section */}
        <div className="team-action-row">
          <div className="team-title-group">
            <h1 className="team-title-text">Our Team</h1>
            <span className="team-subtitle">Meet the minds behind Golden Library</span>
          </div>
          <div className="team-count-badge">
            <LuSparkles size={16} />
            <span>{teamMembers.length} Members</span>
          </div>
        </div>

        {/* Team Grid Layout */}
        <div className="team-grid-container">
          {teamMembers.map((member) => (
            <div key={member.id} className="team-card">
              
              {/* Profile Image & Badge */}
              <div className="team-card-header">
                <div className="team-avatar-wrapper">
                  <img src={member.image} alt={member.name} className="team-avatar" />
                </div>
                <span className={`role-badge ${member.badge.toLowerCase()}`}>
                  <LuShieldCheck size={12} />
                  {member.badge}
                </span>
              </div>

              {/* Member Info */}
              <div className="team-card-body">
                <h3 className="member-name">{member.name}</h3>
                <span className="member-role">{member.role}</span>
                
                <div className="member-email-box">
                  <LuMail className="email-icon" />
                  <span>{member.email}</span>
                </div>
              </div>

              {/* Social Links Footer */}
              <div className="team-card-footer">
                <a href={member.github} className="social-link" title="GitHub" target="_blank" rel="noreferrer">
                  <LuGithub size={15} />
                </a>
                <a href={member.linkedin} className="social-link" title="LinkedIn" target="_blank" rel="noreferrer">
                  <LuLinkedin size={15} />
                </a>
                <a href={member.website} className="social-link" title="Portfolio" target="_blank" rel="noreferrer">
                  <LuGlobe size={15} />
                </a>
              </div>

            </div>
          ))}
        </div>

      </div>
    </DashboardLayout>
  );
};

export default OurTeam;
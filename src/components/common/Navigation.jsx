import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  Container, 
  Calendar, 
  Clock, 
  UserCircle,
  Menu,
  X,
  Anchor,
  LogOut,
  Settings,
  Bell,
  ChevronDown,
  Ban
} from 'lucide-react';
import '../../styles/Navigation.css';

const Navigation = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navItems = [
    { path: '/', label: 'Dashboard', icon: LayoutDashboard, color: '#1881BC' },
    { path: '/clients', label: 'Clients', icon: Users, color: '#27ae60' },
    { path: '/containers', label: 'Containers', icon: Container, color: '#f39c12' },
    { path: '/rdvs', label: 'RDVs', icon: Calendar, color: '#9b59b6' },
    { path: '/tranches', label: 'Tranches', icon: Clock, color: '#e74c3c' },
    { path: '/users', label: 'Users', icon: UserCircle, color: '#3498db' },
    { path: '/blockages', label: 'Blockages', icon: Ban, color: '#e67e22' }
  ];

  return (
    <>
      <nav className={`navbar ${scrolled ? 'scrolled' : ''}`}>
        <div className="nav-container">
          <Link to="/" className="nav-logo">
            <div className="logo-icon-wrapper">
              <Anchor className="logo-icon" size={32} />
            </div>
            <span className="logo-text">RDV Management</span>
          </Link>

          <div className="nav-right">
            <button className="notification-btn">
              <Bell size={20} />
              <span className="notification-badge">3</span>
            </button>
            
            <div className="profile-dropdown">
              <button 
                className="profile-btn"
                onClick={() => setIsProfileOpen(!isProfileOpen)}
              >
                <div className="profile-avatar">
                  <UserCircle size={24} />
                </div>
                <ChevronDown size={16} className={`dropdown-arrow ${isProfileOpen ? 'open' : ''}`} />
              </button>
              
              {isProfileOpen && (
                <div className="profile-menu">
                  <div className="profile-header">
                    <UserCircle size={40} />
                    <div>
                      <h4>Admin User</h4>
                      <p>admin@rdv.com</p>
                    </div>
                  </div>
                  <div className="profile-items">
                    <button>
                      <Settings size={16} />
                      Settings
                    </button>
                    <button className="logout">
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>

            <button 
              className={`menu-toggle ${isMenuOpen ? 'active' : ''}`} 
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>

          <ul className={`nav-menu ${isMenuOpen ? 'active' : ''}`}>
            {navItems.map((item, index) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;
              
              return (
                <li key={index} className="nav-item">
                  <Link 
                    to={item.path} 
                    className={`nav-link ${isActive ? 'active' : ''}`}
                    onClick={() => setIsMenuOpen(false)}
                    style={{ '--hover-color': item.color }}
                  >
                    <div className="nav-icon-wrapper">
                      <Icon size={20} className="nav-icon" />
                      {isActive && <span className="icon-glow"></span>}
                    </div>
                    <span className="nav-label">{item.label}</span>
                    {isActive && <span className="active-indicator"></span>}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </nav>

      {isMenuOpen && <div className="menu-overlay" onClick={() => setIsMenuOpen(false)}></div>}
    </>
  );
};

export default Navigation;
import React, { useState, useEffect, useRef } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import Login from './Login';
import Fleet from './Fleet';
import Register from './Register';
import Profile from './Profile';
import Booking from './Booking';
import Payment from './Payment';
import PaymentSuccess from './PaymentSuccess';
import ExtendBooking from './ExtendBooking';
import AdminDashboard from './AdminDashboard';
import ForgotPassword from './ForgotPassword';
import ResetPassword from './ResetPassword';
import ExtensionPayment from './ExtensionPayment';
import ExtensionSuccess from './ExtensionSuccess';
import RiderDetails from './RiderDetails';
import logo from './assets/logo_back.png';
import HelpChatbot from './HelpChatbot';
import ChatWidget from './ChatWidget';

function NavigationBar({ isDarkMode, toggleTheme }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);
  const dropdownRef = useRef(null);
  
  const navigate = useNavigate();
  const location = useLocation();

  const currentUser = localStorage.getItem('username') || 'Rider';

  useEffect(() => {
    const loggedInStatus = localStorage.getItem('isLoggedIn') === 'true';
    const username = localStorage.getItem('username');
    setIsLoggedIn(loggedInStatus);
    setIsAdmin(username?.toLowerCase() === 'admin');
    setShowProfileDropdown(false);
  }, [location]);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowProfileDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    setIsLoggedIn(false);
    setIsAdmin(false);
    setShowProfileDropdown(false);
    navigate('/login');
  };

  const getInitials = (name) => {
    return name ? name.substring(0, 2).toUpperCase() : 'RI';
  };

  return (
    <nav style={{ 
      width: '100%',
      boxSizing: 'border-box',
      padding: '8px 30px', 
      backgroundColor: isDarkMode ? '#0f172a' : '#ffffff', 
      borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e0e0e0'}`,
      display: 'flex', 
      justifyContent: 'space-between', 
      alignItems: 'center',
      fontFamily: 'Arial, sans-serif',
      position: 'relative'
    }}>
      {/* Stylish Logo Badge */}
      <Link 
        to={isAdmin ? "/admin-dashboard" : "/"} 
        style={{ 
          display: 'flex', 
          alignItems: 'center', 
          textDecoration: 'none',
          transition: 'transform 0.2s ease',
        }}
        onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
        onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
      >
        <div style={{
          backgroundColor: '#ffffff',
          padding: '2px 12px',
          borderRadius: '20px',
          boxShadow: isDarkMode ? '0 0 12px rgba(56, 189, 248, 0.15)' : '0 2px 8px rgba(0, 0, 0, 0.06)',
          border: isDarkMode ? '1px solid #1e293b' : '1px solid #f1f5f9',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center'
        }}>
          <img 
            src={logo} 
            alt="Ride-It Logo" 
            style={{ 
              height: '32px', 
              width: 'auto', 
              objectFit: 'contain',
              mixBlendMode: 'darken',
              filter: 'contrast(1.1)'
            }} 
          />
        </div>
      </Link>

      <div style={{ display: 'flex', gap: '22px', alignItems: 'center' }}>
        {isAdmin ? (
          <>
            <Link to="/admin-dashboard" style={{ textDecoration: 'none', color: isDarkMode ? '#f8fafc' : '#555', fontWeight: '600', fontSize: '14px' }}>Home</Link>
            <Link to="/fleet" style={{ textDecoration: 'none', color: isDarkMode ? '#f8fafc' : '#555', fontWeight: '600', fontSize: '14px' }}>Fleet Dashboard</Link>
          </>
        ) : (
          <>
            <Link to="/" style={{ textDecoration: 'none', color: isDarkMode ? '#f8fafc' : '#555', fontWeight: '600', fontSize: '14px' }}>Home</Link>
            <Link to="/fleet" style={{ textDecoration: 'none', color: isDarkMode ? '#f8fafc' : '#555', fontWeight: '600', fontSize: '14px' }}>Fleet Dashboard</Link>
          </>
        )}

        <button 
          onClick={toggleTheme}
          style={{ 
            backgroundColor: isDarkMode ? '#334155' : '#e2e8f0', 
            color: isDarkMode ? '#fbbf24' : '#1e293b', 
            border: 'none', 
            padding: '6px 12px', 
            borderRadius: '16px', 
            fontWeight: 'bold', 
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '5px',
            fontSize: '13px'
          }}
        >
          {isDarkMode ? '☀️ Light' : '🌙 Dark'}
        </button>

        {isLoggedIn ? (
          <div style={{ position: 'relative' }} ref={dropdownRef}>
            <div 
              onClick={() => setShowProfileDropdown(!showProfileDropdown)}
              style={{
                width: '36px',
                height: '36px',
                borderRadius: '50%',
                backgroundColor: '#0284c7',
                color: 'white',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontWeight: 'bold',
                fontSize: '14px',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(2, 132, 199, 0.4)',
                userSelect: 'none'
              }}
              title="Account Menu"
            >
              {getInitials(currentUser)}
            </div>

            {/* Dropdown Menu Modal Box */}
            {showProfileDropdown && (
              <div style={{
                position: 'absolute',
                top: '48px',
                right: '0',
                width: '270px',
                backgroundColor: isDarkMode ? '#1e293b' : '#ffffff',
                border: `1px solid ${isDarkMode ? '#334155' : '#e2e8f0'}`,
                borderRadius: '12px',
                boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
                zIndex: 99999,
                overflow: 'hidden',
                fontFamily: 'Arial, sans-serif'
              }}>
                {/* User Header Info */}
                <div style={{
                  padding: '14px 16px',
                  borderBottom: `1px solid ${isDarkMode ? '#334155' : '#f1f3f5'}`,
                  backgroundColor: isDarkMode ? '#0f172a' : '#f8f9fa',
                  textAlign: 'center'
                }}>
                  <div style={{ fontSize: '14px', fontWeight: 'bold', color: isDarkMode ? '#f8fafc' : '#1e293b', wordBreak: 'break-all' }}>
                    {currentUser}@rideit.com
                  </div>
                  <div style={{ fontSize: '11px', color: isDarkMode ? '#94a3b8' : '#64748b', marginTop: '2px' }}>
                    {isAdmin ? 'Administrator Account' : 'Active Rider Account'}
                  </div>
                </div>

                {/* Menu Items */}
                <div style={{ padding: '6px 0' }}>
                  
                  {/* Conditionally hide Account & Profile links for Admin */}
                  {!isAdmin && (
                    <>
                      <div 
                        onClick={() => {
                          setShowProfileDropdown(false);
                          navigate(`/rider-details/${currentUser}`, { state: { username: currentUser } });
                        }}
                        style={{
                          ...menuItemStyle(isDarkMode),
                          borderBottom: `1px solid ${isDarkMode ? '#334155' : '#f1f3f5'}`,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '10px',
                          padding: '12px 16px',
                          fontWeight: 'bold',
                          color: '#0284c7',
                          cursor: 'pointer'
                        }}
                      >
                        <span>👤</span> Account
                      </div>

                      <Link 
                        to="/profile" 
                        onClick={() => setShowProfileDropdown(false)}
                        style={menuItemStyle(isDarkMode)}
                      >
                        <span>⚙️</span> My Trips
                      </Link>

                      <div style={{ height: '1px', backgroundColor: isDarkMode ? '#334155' : '#f1f3f5', margin: '6px 0' }} />
                    </>
                  )}

                  <div 
                    onClick={handleLogout}
                    style={{ 
                      ...menuItemStyle(isDarkMode), 
                      color: '#ef4444', 
                      cursor: 'pointer',
                      fontWeight: 'bold' 
                    }}
                  >
                    <span>🚪</span> Log out
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : (
          <Link to="/login" style={{ textDecoration: 'none', backgroundColor: '#007BFF', color: 'white', padding: '6px 14px', borderRadius: '4px', fontWeight: '600', fontSize: '13px' }}>Login</Link>
        )}
      </div>
    </nav>
  );
}

const menuItemStyle = (isDarkMode) => ({
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  padding: '10px 16px',
  color: isDarkMode ? '#cbd5e1' : '#333333',
  textDecoration: 'none',
  fontSize: '13.5px',
  transition: 'background 0.2s',
  cursor: 'pointer'
});

export default function App() {
  const [isDarkMode, setIsDarkMode] = useState(() => {
    return localStorage.getItem('theme') === 'dark';
  });

  const toggleTheme = () => {
    const newMode = !isDarkMode;
    setIsDarkMode(newMode);
    localStorage.setItem('theme', newMode ? 'dark' : 'light');
  };

  const themeStyles = {
    width: '100%',
    minHeight: '100vh',
    margin: 0,
    padding: 0,
    backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
    color: isDarkMode ? '#f1f5f9' : '#333333',
    boxSizing: 'border-box',
    transition: 'background-color 0.3s ease, color 0.3s ease'
  };

  return (
    <Router>
      <div style={themeStyles}>
        <NavigationBar isDarkMode={isDarkMode} toggleTheme={toggleTheme} />
        <Routes>
          <Route path="/" element={
              <div style={{ width: '100%', fontFamily: 'Arial, sans-serif', lineHeight: '1.6', margin: 0, padding: 0, boxSizing: 'border-box' }}>
                
                {/* Full-Screen Edge-to-Edge Hero Section */}
                <div style={{ 
                    position: 'relative',
                    width: '100%',
                    height: 'calc(100vh - 55px)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden',
                    textAlign: 'center',
                    margin: 0,
                    padding: 0,
                    boxSizing: 'border-box'
                }}>
                    {/* Moving Background Video */}
                    <video
                        autoPlay
                        loop
                        muted
                        playsInline
                        style={{
                            position: 'absolute',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            zIndex: 1
                        }}
                    >
                        <source src="/hero-background.mp4" type="video/mp4" />
                        Your browser does not support the video tag.
                    </video>

                    {/* Dark Overlay for Text Readability */}
                    <div style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.6)',
                        zIndex: 2
                    }} />

                    {/* Hero Content */}
                    <div style={{
                        position: 'relative',
                        zIndex: 3,
                        color: '#ffffff',
                        maxWidth: '800px',
                        padding: '0 20px',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        gap: '16px',
                        flex: 1,
                        justifyContent: 'center'
                    }}>
                        <h1 style={{ fontSize: '3.5rem', fontWeight: '800', margin: 0, letterSpacing: '-0.5px' }}>
                            Ride Your Freedom with <span style={{ color: '#38bdf8' }}>Ride-It</span>
                        </h1>

                        <p style={{ fontSize: '1.2rem', maxWidth: '650px', margin: '0 auto', color: '#cbd5e1', lineHeight: '1.5' }}>
                            Explore premium motorcycles at unbeatable daily rates. Book in seconds, ride anywhere, and extend your trips seamlessly.
                        </p>

                        <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '15px', flexWrap: 'wrap' }}>
                            <Link to="/fleet" style={{ backgroundColor: '#0284c7', color: 'white', padding: '14px 30px', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold', boxShadow: '0 4px 12px rgba(2, 132, 199, 0.4)' }}>
                                Explore Fleet
                            </Link>
                            <Link to="/login" style={{ backgroundColor: 'transparent', color: '#ffffff', padding: '14px 30px', border: '2px solid #38bdf8', borderRadius: '8px', textDecoration: 'none', fontWeight: 'bold' }}>
                                Sign In
                            </Link>
                        </div>
                    </div>

                    {/* Centered Bouncing Scroll Down Indicator */}
                    <div style={{
                        position: 'relative',
                        zIndex: 3,
                        width: '100%',
                        display: 'flex',
                        justifyContent: 'center',
                        marginBottom: '20px'
                    }}>
                        <div 
                            onClick={() => window.scrollTo({ top: window.innerHeight, behavior: 'smooth' })}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                cursor: 'pointer'
                            }}
                            className="animate-bounce"
                        >
                            <div style={{ color: '#ffffff', fontSize: '14px', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: '500', letterSpacing: '0.5px' }}>
                                Scroll down
                                <span style={{ fontSize: '12px' }}>▼</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features Section */}
                <div style={{ padding: '70px 20px', maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
                    <h2 style={{ fontSize: '30px', fontWeight: '800', marginBottom: '45px', color: isDarkMode ? '#ffffff' : '#1e293b' }}>
                        Why Choose Ride-It?
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px' }}>
                        <div style={{ padding: '25px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}` }}>
                            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🏍️</div>
                            <h3 style={{ marginBottom: '10px', fontSize: '18px', color: isDarkMode ? '#38bdf8' : '#0284c7' }}>Top-Tier Fleet</h3>
                            <p style={{ fontSize: '14px', color: isDarkMode ? '#94a3b8' : '#666666', lineHeight: '1.5' }}>
                                Choose from Royal Enfields, Activas, and more, all well-maintained and ready for your next adventure.
                            </p>
                        </div>
                        
                        <div style={{ padding: '25px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}` }}>
                            <div style={{ fontSize: '36px', marginBottom: '15px' }}>⚡</div>
                            <h3 style={{ marginBottom: '10px', fontSize: '18px', color: isDarkMode ? '#38bdf8' : '#0284c7' }}>Instant Booking</h3>
                            <p style={{ fontSize: '14px', color: isDarkMode ? '#94a3b8' : '#666666', lineHeight: '1.5' }}>
                                Select your pickup and drop-off dates, make a secure payment, and hit the road effortlessly.
                            </p>
                        </div>
                        
                        <div style={{ padding: '25px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}` }}>
                            <div style={{ fontSize: '36px', marginBottom: '15px' }}>🔄</div>
                            <h3 style={{ marginBottom: '10px', fontSize: '18px', color: isDarkMode ? '#38bdf8' : '#0284c7' }}>Seamless Extensions</h3>
                            <p style={{ fontSize: '14px', color: isDarkMode ? '#94a3b8' : '#666666', lineHeight: '1.5' }}>
                                Need extra days on your trip? Request extensions directly from your user dashboard anytime.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Workflow Section */}
                <div style={{ backgroundColor: isDarkMode ? '#111827' : '#f1f3f5', padding: '70px 20px', borderTop: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}`, borderBottom: `1px solid ${isDarkMode ? '#1e293b' : '#e2e8f0'}` }}>
                    <div style={{ maxWidth: '1000px', margin: '0 auto', textAlign: 'center' }}>
                        <span style={{ backgroundColor: isDarkMode ? '#1e293b' : '#e0f2fe', color: '#0284c7', padding: '6px 14px', borderRadius: '20px', fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: '1px' }}>
                            How It Works
                        </span>
                        <h2 style={{ fontSize: '32px', fontWeight: '800', marginTop: '15px', marginBottom: '12px', color: isDarkMode ? '#ffffff' : '#1e293b' }}>
                            Get on the Road in 3 Simple Steps
                        </h2>
                        <p style={{ fontSize: '16px', color: isDarkMode ? '#94a3b8' : '#666666', marginBottom: '50px', maxWidth: '600px', margin: '0 auto 50px auto' }}>
                            Whether you need a heavy cruiser for a road trip or a light scooter for city errands, renting with Ride-It is fast and transparent.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '30px', textAlign: 'left' }}>
                            <div style={{ padding: '30px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, position: 'relative' }}>
                                <div style={{ fontSize: '24px', fontWeight: '900', color: '#0284c7', marginBottom: '15px' }}>01</div>
                                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: isDarkMode ? '#ffffff' : '#1e293b', marginBottom: '10px' }}>Explore & Choose</h4>
                                <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#555555', lineHeight: '1.6' }}>
                                    Browse our live <strong>Fleet Dashboard</strong> to view available models, daily rates, and live stock counts.
                                </p>
                            </div>

                            <div style={{ padding: '30px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, position: 'relative' }}>
                                <div style={{ fontSize: '24px', fontWeight: '900', color: '#0284c7', marginBottom: '15px' }}>02</div>
                                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: isDarkMode ? '#ffffff' : '#1e293b', marginBottom: '10px' }}>Book & Pay Securely</h4>
                                <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#555555', lineHeight: '1.6' }}>
                                    Select your pick-up and drop-off dates, review calculated totals, and complete your reservation instantly.
                                </p>
                            </div>

                            <div style={{ padding: '30px', backgroundColor: isDarkMode ? '#1e293b' : '#ffffff', borderRadius: '12px', border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, position: 'relative' }}>
                                <div style={{ fontSize: '24px', fontWeight: '900', color: '#0284c7', marginBottom: '15px' }}>03</div>
                                <h4 style={{ fontSize: '18px', fontWeight: 'bold', color: isDarkMode ? '#ffffff' : '#1e293b', marginBottom: '10px' }}>Manage & Extend</h4>
                                <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#555555', lineHeight: '1.6' }}>
                                    Track your active trips in <strong>My Profile</strong>, request date extensions, and get admin approvals on the fly.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer Elements */}
                <div style={{ textAlign: 'center', padding: '40px 20px', fontSize: '14px', color: isDarkMode ? '#64748b' : '#888888' }}>
                    <p style={{ marginBottom: '8px', fontWeight: 'bold', color: isDarkMode ? '#94a3b8' : '#555555' }}>Ride-It Rentals & Fleet Services</p>
                    <p>© 2026 All rights reserved. Built for smooth journeys and secure rentals.</p>
                </div>
            </div>
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/fleet" element={<Fleet />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/payment" element={<Payment />} />
          <Route path="/payment-success" element={<PaymentSuccess />} />
          <Route path="/extend-booking" element={<ExtendBooking />} />
          <Route path="/admin-dashboard" element={<AdminDashboard />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/extension-payment" element={<ExtensionPayment />} />
          <Route path="/extension-success" element={<ExtensionSuccess />} />
          <Route path="/rider-details/:username" element={<RiderDetails />} />
          <Route path="/rider-details/:username" element={<ChatWidget />} />
        </Routes>
        <HelpChatbot />
      </div>
    </Router>
  );
}
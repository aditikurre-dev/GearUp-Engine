import React, { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import API from '../api';

export default function RiderDetails() {
    const { username } = useParams();
    const navigate = useNavigate();
    const fileInputRef = useRef(null);

    const [rider, setRider] = useState(null);
    const [isEditing, setIsEditing] = useState(false);
    const [editForm, setEditForm] = useState({ email: '', phone: '', drivingLicense: '' });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    
    // Avatar and Zoom states
    const [selectedAvatar, setSelectedAvatar] = useState(() => localStorage.getItem('userAvatar') || '👤');
    const [isZoomed, setIsZoomed] = useState(false);

    const isDarkMode = localStorage.getItem('theme') === 'dark';
    const currentUser = localStorage.getItem('username');
    const isLoggedIn = localStorage.getItem('isLoggedIn') === 'true';
    const isAdmin = currentUser?.toLowerCase() === 'admin';

    // Preset avatar choices
    const presetAvatars = ['👤', '🏍️', '⚡', '🦊', '🚀', '⭐', '🛡️', '🎯'];

    useEffect(() => {
        if (!isLoggedIn) {
            navigate('/login');
            return;
        }

        const targetUser = username || currentUser;

        // Fetch user details from the backend profile endpoint
        API.get(`/rentals/user/profile`, { params: { username: targetUser } })
            .then(response => {
                const userData = response.data;
                const riderData = {
                    username: userData.username || targetUser,
                    email: userData.email || `${targetUser}@rideit.com`,
                    phone: userData.phone || 'Not provided',
                    aadhaar: userData.aadhaar ? `XXXXXXXX${userData.aadhaar.slice(-4)}` : 'Not provided',
                    drivingLicense: userData.drivingLicense || 'Not provided'
                };
                setRider(riderData);
                setEditForm({
                    email: userData.email || '',
                    phone: userData.phone || '',
                    drivingLicense: userData.drivingLicense || ''
                });
                setLoading(false);
            })
            .catch(err => {
                console.warn("API profile fetch failed, using session fallback:", err);
                setRider({
                    username: targetUser,
                    email: `${targetUser}@rideit.com`,
                    phone: 'Not provided',
                    aadhaar: 'Not provided',
                    drivingLicense: 'Not provided'
                });
                setLoading(false);
            });
    }, [username, isLoggedIn, currentUser]);

    // Listen for avatar updates across the app
    useEffect(() => {
        const handleStorageUpdate = () => {
            const currentAvatar = localStorage.getItem('userAvatar');
            if (currentAvatar) {
                setSelectedAvatar(currentAvatar);
            }
        };
        window.addEventListener('storage', handleStorageUpdate);
        return () => window.removeEventListener('storage', handleStorageUpdate);
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setEditForm({ ...editForm, [name]: value });
    };

    const handleAvatarSelect = (avatar) => {
        setSelectedAvatar(avatar);
        localStorage.setItem('userAvatar', avatar);
        window.dispatchEvent(new Event('storage'));
    };

    const handleImageUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                const base64String = reader.result;
                setSelectedAvatar(base64String);
                localStorage.setItem('userAvatar', base64String);
                window.dispatchEvent(new Event('storage'));
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const targetUser = username || currentUser;
            await API.put('/rentals/user/update', {
                username: targetUser,
                email: editForm.email,
                phone: editForm.phone,
                drivingLicense: editForm.drivingLicense
            });

            setRider(prev => ({
                ...prev,
                email: editForm.email,
                phone: editForm.phone,
                drivingLicense: editForm.drivingLicense
            }));

            setIsEditing(false);
        } catch (err) {
            console.error("Failed to update profile:", err);
            setError(err.response?.data || 'Failed to update profile.');
        }
    };

    if (!isLoggedIn) return null;

    if (loading) {
        return (
            <div style={{ padding: '40px', textAlign: 'center', backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', minHeight: '85vh', color: isDarkMode ? '#f8fafc' : '#333333' }}>
                <h3>Loading account details...</h3>
            </div>
        );
    }

    const inputStyle = {
        width: '100%',
        padding: '8px',
        borderRadius: '4px',
        border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        color: isDarkMode ? '#f8fafc' : '#333333',
        fontSize: '14px',
        marginTop: '4px'
    };

    const isImage = selectedAvatar && (selectedAvatar.startsWith('data:image') || selectedAvatar.startsWith('http'));

    return (
        <div style={{ 
            padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '650px', margin: '0 auto', 
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa', minHeight: '85vh',
            color: isDarkMode ? '#f8fafc' : '#333333'
        }}>
            <button 
                onClick={() => navigate(-1)}
                style={{ 
                    padding: '8px 16px', marginBottom: '20px', backgroundColor: isDarkMode ? '#334155' : '#cbd5e1', 
                    color: isDarkMode ? '#ffffff' : '#1e293b', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' 
                }}
            >
                ← Back
            </button>

            <div style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', padding: '35px', borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                position: 'relative'
            }}>
                {/* Header Container */}
                <div style={{ 
                    display: 'flex', 
                    flexDirection: isAdmin ? 'column' : 'row', 
                    justifyContent: isAdmin ? 'center' : 'space-between',
                    alignItems: 'center', 
                    borderBottom: `2px solid ${isDarkMode ? '#334155' : '#dee2e6'}`, 
                    paddingBottom: '15px', 
                    marginBottom: '20px',
                    position: 'relative',
                    textAlign: isAdmin ? 'center' : 'left'
                }}>
                    <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', margin: 0 }}>
                        {isAdmin ? '📋 Rider Profile Details' : '👤 My Account Profile Details'}
                    </h2>
                    
                    {!isAdmin && !isEditing && (
                        <button 
                            onClick={() => setIsEditing(true)}
                            style={{ 
                                padding: '6px 14px', backgroundColor: '#0284c7', color: 'white', 
                                border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', fontSize: '13px' 
                            }}
                        >
                            ✏️ Edit Profile
                        </button>
                    )}
                </div>

                {error && <p style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '15px', textAlign: isAdmin ? 'center' : 'left' }}>{error}</p>}

                {/* Avatar Display & Customization Section */}
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', marginBottom: '25px', gap: '12px' }}>
                    <div 
                        onClick={() => isImage && setIsZoomed(true)}
                        style={{
                            width: '80px',
                            height: '80px',
                            borderRadius: '50%',
                            backgroundColor: '#0284c7',
                            color: 'white',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: isImage ? '0px' : '32px',
                            overflow: 'hidden',
                            border: `3px solid ${isDarkMode ? '#38bdf8' : '#0284c7'}`,
                            boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
                            cursor: isImage ? 'pointer' : 'default',
                            transition: 'transform 0.2s'
                        }}
                        title={isImage ? "Click to zoom profile picture" : ""}
                    >
                        {isImage ? (
                            <img src={selectedAvatar} alt="Profile Avatar" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        ) : (
                            selectedAvatar
                        )}
                    </div>

                    {/* Fullscreen Zoom Modal Lightbox */}
                    {isZoomed && isImage && (
                        <div 
                            onClick={() => setIsZoomed(false)}
                            style={{
                                position: 'fixed',
                                top: 0,
                                left: 0,
                                width: '100vw',
                                height: '100vh',
                                backgroundColor: 'rgba(0, 0, 0, 0.85)',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                zIndex: 99999,
                                cursor: 'zoom-out'
                            }}
                        >
                            <div style={{ position: 'relative', maxWidth: '90vw', maxHeight: '90vh' }}>
                                <img 
                                    src={selectedAvatar} 
                                    alt="Zoomed Profile" 
                                    style={{ 
                                        maxWidth: '100%', 
                                        maxHeight: '85vh', 
                                        borderRadius: '12px', 
                                        boxShadow: '0 10px 30px rgba(0,0,0,0.5)',
                                        objectFit: 'contain'
                                    }} 
                                />
                                <div style={{ textAlign: 'center', color: 'white', marginTop: '10px', fontSize: '14px', fontWeight: 'bold' }}>
                                    Click anywhere to close
                                </div>
                            </div>
                        </div>
                    )}

                    {!isAdmin && isEditing && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', width: '100%' }}>
                            <span style={{ fontSize: '13px', fontWeight: 'bold', color: isDarkMode ? '#94a3b8' : '#555' }}>Choose an Avatar or Upload Photo:</span>
                            
                            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center' }}>
                                {presetAvatars.map((avatar, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => handleAvatarSelect(avatar)}
                                        style={{
                                            fontSize: '18px',
                                            padding: '6px 10px',
                                            borderRadius: '8px',
                                            border: selectedAvatar === avatar ? '2px solid #38bdf8' : `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
                                            backgroundColor: isDarkMode ? '#1e293b' : '#f1f5f9',
                                            cursor: 'pointer'
                                        }}
                                    >
                                        {avatar}
                                    </button>
                                ))}
                            </div>

                            <input 
                                type="file" 
                                accept="image/*" 
                                ref={fileInputRef} 
                                onChange={handleImageUpload} 
                                style={{ display: 'none' }} 
                            />
                            <button 
                                type="button" 
                                onClick={() => fileInputRef.current.click()}
                                style={{ 
                                    padding: '6px 14px', backgroundColor: '#334155', color: 'white', 
                                    border: 'none', borderRadius: '6px', cursor: 'pointer', fontSize: '12px', fontWeight: 'bold' 
                                }}
                            >
                                📁 Browse from Computer
                            </button>
                        </div>
                    )}
                </div>

                {rider ? (
                    isEditing && !isAdmin ? (
                        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '15px' }}>
                            <div>
                                <strong>Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0284c7', fontWeight: 'bold' }}>{rider.username} (Cannot be changed)</span>
                            </div>
                            <div>
                                <label><strong>Email ID:</strong></label>
                                <input 
                                    type="email" 
                                    name="email" 
                                    value={editForm.email} 
                                    onChange={handleInputChange} 
                                    style={inputStyle} 
                                    required 
                                />
                            </div>
                            <div>
                                <label><strong>Phone Number:</strong></label>
                                <input 
                                    type="text" 
                                    name="phone" 
                                    value={editForm.phone} 
                                    onChange={handleInputChange} 
                                    maxLength="10"
                                    style={inputStyle} 
                                    required 
                                />
                            </div>
                            <div>
                                <strong>Aadhaar Card Number:</strong> {rider.aadhaar} <span style={{ fontSize: '12px', color: '#888' }}>(Locked)</span>
                            </div>
                            <div>
                                <label><strong>Driving License Number:</strong></label>
                                <input 
                                    type="text" 
                                    name="drivingLicense" 
                                    value={editForm.drivingLicense} 
                                    onChange={handleInputChange} 
                                    style={inputStyle} 
                                    required 
                                />
                            </div>

                            <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                <button type="submit" style={{ padding: '10px 18px', backgroundColor: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Save Changes
                                </button>
                                <button type="button" onClick={() => setIsEditing(false)} style={{ padding: '10px 18px', backgroundColor: '#64748b', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold' }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    ) : (
                        <div style={{ 
                            display: 'flex', 
                            flexDirection: 'column', 
                            alignItems: 'center', 
                            lineHeight: '2.4', 
                            fontSize: '15px', 
                            textAlign: 'center' 
                        }}>
                            <p><strong>Username:</strong> <span style={{ color: isDarkMode ? '#38bdf8' : '#0284c7', fontWeight: 'bold' }}>{rider.username}</span></p>
                            <p><strong>Email ID:</strong> {rider.email}</p>
                            <p><strong>Phone Number:</strong> {rider.phone}</p>
                            <p><strong>Aadhaar Card Number:</strong> {rider.aadhaar}</p>
                            <p><strong>Driving License Number:</strong> {rider.drivingLicense}</p>
                        </div>
                    )
                ) : (
                    <p style={{ color: '#ef4444', textAlign: 'center' }}>No registration record found.</p>
                )}
            </div>
        </div>
    );
}
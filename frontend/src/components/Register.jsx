import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import API from '../api';

const d = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
    [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
    [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
    [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
    [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
    [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
    [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
    [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
    [9, 8, 7, 6, 5, 4, 3, 2, 1, 0]
];

const p = [
    [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
    [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
    [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
    [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
    [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
    [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
    [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
    [7, 0, 4, 6, 9, 1, 3, 2, 5, 8]
];

function validateVerhoeff(numStr) {
    let c = 0;
    let myArray = numStr.split('').map(Number);
    myArray.reverse();
    
    for (let i = 0; i < myArray.length; i++) {
        c = d[c][p[i % 8][myArray[i]]];
    }
    return c === 0;
}

export default function Register() {
    const [formData, setFormData] = useState({
        username: '',
        email: '',
        phone: '',
        aadhaar: '',
        drivingLicense: '',
        password: '',
        confirmPassword: ''
    });

    const [otp, setOtp] = useState('');
    const [isOtpSent, setIsOtpSent] = useState(false);
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [timer, setTimer] = useState(0);

    const [emailOtp, setEmailOtp] = useState('');
    const [isEmailOtpSent, setIsEmailOtpSent] = useState(false);
    const [isEmailVerified, setIsEmailVerified] = useState(false);
    const [emailTimer, setEmailTimer] = useState(0);

    const [message, setMessage] = useState('');
    const [toastMessage, setToastMessage] = useState('');
    const [usernameError, setUsernameError] = useState('');
    const [emailError, setEmailError] = useState('');
    const [phoneError, setPhoneError] = useState('');
    const [passwordErrors, setPasswordErrors] = useState([]);
    const [strengthMessage, setStrengthMessage] = useState('');
    const [aadhaarError, setAadhaarError] = useState('');
    const [aadhaarValid, setAadhaarValid] = useState(false);
    const [licenseState, setLicenseState] = useState('');
    const [licenseError, setLicenseError] = useState('');

    const navigate = useNavigate();

    const isDarkMode = localStorage.getItem('theme') === 'dark';

    // Auto-disappearing toast popup timer
    useEffect(() => {
        if (toastMessage) {
            const timeout = setTimeout(() => {
                setToastMessage('');
            }, 3000);
            return () => clearTimeout(timeout);
        }
    }, [toastMessage]);

    // Phone time loop
    useEffect(() => {
        let interval = null;
        if (timer > 0) {
            interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [timer]);

    // Email timer loop
    useEffect(() => {
        let interval = null;
        if (emailTimer > 0) {
            interval = setInterval(() => {
                setEmailTimer((prev) => prev - 1);
            }, 1000);
        }
        return () => clearInterval(interval);
    }, [emailTimer]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleUsernameChange = (e) => {
        const val = e.target.value;
        setFormData({ ...formData, username: val });

        if (val && !/^[a-zA-Z]+$/.test(val)) {
            setUsernameError('Username must contain only letters (no numbers or symbols).');
        } else {
            setUsernameError('');
        }
    };

    const handleEmailChange = (e) => {
        const val = e.target.value;
        setFormData({ ...formData, email: val });
        setIsEmailVerified(false);

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!val) {
            setEmailError('');
            setIsEmailOtpSent(false);
            setEmailTimer(0);
        } else if (!emailRegex.test(val)) {
            setEmailError('Please enter a valid email Address (e.g. name@example.com). ❌');
            setIsEmailOtpSent(false);
            setEmailTimer(0);
        } else {
            setEmailError('');
        }
    };

    const handlePhoneChange = (e) => {
        const val = e.target.value.replace(/\D/g, '').slice(0, 10);
        setFormData({ ...formData, phone: val });
        setIsPhoneVerified(false);

        if (!val) {
            setPhoneError('');
            setIsOtpSent(false);
            setTimer(0);
        } else if (val.length !== 10) {
            setPhoneError('Phone number must be exactly 10 digits.');
            setIsOtpSent(false);
            setTimer(0);
        } else {
            setPhoneError('');
        }
    };

    // Trigger OTP Request or Resend to Backend
    const handleSendOtp = async () => {
        if (formData.phone.length !== 10 || phoneError) {
            return;
        }

        try {
            await API.post('/auth/send-otp', { phone: formData.phone });
            setIsOtpSent(true);
            setTimer(60); // Start 60-second countdown timer
            setToastMessage('OTP sent successfully to console!');
        } catch (err) {
            setIsOtpSent(true);
            setTimer(60); // Start 60-second countdown timer even on fallback catch
            setToastMessage(err.response?.data || 'Failed to send OTP.');
        }
    };

    const handleVerifyOtp = async () => {
        if (otp.length !== 6) {
            setToastMessage('Please enter a valid 6-digit OTP code.');
            return;
    }
    try {
            await API.post('/auth/verify-otp', { phone: formData.phone, otp: otp });
            
            setIsPhoneVerified(true);
            setTimer(0);
            setToastMessage('Phone Number verified successfully! ✅');
        } catch (err) {
            setIsPhoneVerified(false);
            setToastMessage(err.response?.data || 'Invalid or expired OTP ❌');
        }
    };

    const handleSendEmailOtp = async () => {
        if (!formData.email || emailError) return;

        try {
            await API.post('/auth/send-email-otp', { email: formData.email });
            setIsEmailOtpSent(true);
            setEmailTimer(60);
            setToastMessage('Email OTP sent successfully to your inbox!');
        } catch (err) {
            console.error("Email OTP error:", err);
            setToastMessage(err.response?.data || 'Failed to send email OTP.');
        }
    };

    const handleVerifyEmailOtp = async () => {
        try {
            await API.post('/auth/verify-email-otp', { email: formData.email, otp: emailOtp });
            setIsEmailVerified(true);
            setToastMessage('Email verified successfully! ✅');
        } catch (err) {
            setToastMessage(err.response?.data || 'Invalid or expired email OTP.');
        }
    };

    const handleAadhaarChange = (e) => {
        const val = e.target.value.replace(/\D/g, '').slice(0, 12);
        setFormData({ ...formData, aadhaar: val });

        if (!val) {
            setAadhaarError('');
            setAadhaarValid(false);
            return;
        }

        if (val.length !== 12) {
            setAadhaarError('Aadhaar number must be exactly 12 digits.');
            setAadhaarValid(false);
        } else if (!validateVerhoeff(val)) {
            setAadhaarError('Invalid Aadhaar number (checksum verification failed).');
            setAadhaarValid(false);
        } else {
            setAadhaarError('');
            setAadhaarValid(true);
        }
    };

    const handleLicenseChange = (e) => {
        const val = e.target.value.toUpperCase();
        setFormData({ ...formData, drivingLicense: val });

        if (!val) {
            setLicenseState('');
            setLicenseError('');
            return;
        }

        const dlRegex = /^[A-Z]{2}[0-9]{2}[0-9A-Z]{4}[0-9]{7}$/;

        if (!dlRegex.test(val)) {
            setLicenseError('Invalid format. Must follow standard format (e.g., KA0120211234567)');
            setLicenseState('');
        } else {
            setLicenseError('');
            
            const stateCode = val.substring(0, 2);
            const stateMap = {
                'AP': 'Andhra Pradesh', 'AR': 'Arunachal Pradesh', 'AS': 'Assam',
                'BR': 'Bihar', 'CG': 'Chhattisgarh', 'DL': 'Delhi', 'GA': 'Goa',
                'GJ': 'Gujarat', 'HR': 'Haryana', 'HP': 'Himachal Pradesh',
                'JK': 'Jammu and Kashmir', 'JH': 'Jharkhand', 'KA': 'Karnataka',
                'KL': 'Kerala', 'MP': 'Madhya Pradesh', 'MH': 'Maharashtra',
                'MN': 'Manipur', 'ML': 'Meghalaya', 'MZ': 'Mizoram', 'NL': 'Nagaland',
                'OD': 'Odisha', 'PB': 'Punjab', 'RJ': 'Rajasthan', 'SK': 'Sikkim',
                'TN': 'Tamil Nadu', 'TS': 'Telangana', 'TR': 'Tripura',
                'UP': 'Uttar Pradesh', 'UK': 'Uttarakhand', 'WB': 'West Bengal'
            };

            if (stateMap[stateCode]) {
                setLicenseState(`Detected State: ${stateMap[stateCode]} ✅`);
            } else {
                setLicenseState('Unknown State Code ⚠️');
            }
        }
    };

    const handlePasswordChange = (e) => {
        const val = e.target.value;
        setFormData({ ...formData, password: val });

        if (!val) {
            setPasswordErrors([]);
            setStrengthMessage('');
            return;
        }

        let errors = [];
        if (val.length < 8) errors.push('At least 8 characters long');
        if (!/(?=.*[A-Z])/.test(val)) errors.push('At least 1 uppercase letter (A-Z)');
        if (!/(?=.*[a-z])/.test(val)) errors.push('At least 1 lowercase letter (a-z)');
        if (!/(?=.*[@#$%^&+=!])/.test(val)) errors.push('At least 1 special character (@#$%^&+=!)');
 
        setPasswordErrors(errors);

        if (errors.length === 0) {
            setStrengthMessage('Strong Password ✅');
        } else if (errors.length <= 2) {
            setStrengthMessage('Good Password ⚠️');
        } else {
            setStrengthMessage('Weak Password ❌');
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage('');

        if (!isEmailVerified) {
            setMessage('Please verify your email address via OTP before registering.');
            return;
        }

        if (!isPhoneVerified) {
            setMessage('Please verify your phone number via OTP before registering.');
            return;
        }
        
        if (usernameError || passwordErrors.length > 0 || licenseError) {
            setMessage('Please fix validation errors before submitting.');
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setMessage('Passwords do not match.');
            return;
        }
        
        try {
            await API.post('/auth/register', {
                username: formData.username,
                email: formData.email,
                phone: formData.phone,
                aadhaar: formData.aadhaar,
                drivingLicense: formData.drivingLicense,
                password: formData.password
            });

            setMessage('Registration successful! You can now login.');
            
            setFormData({
                username: '',
                email: '',
                phone: '',
                aadhaar: '',
                drivingLicense: '',
                password: '',
                confirmPassword: ''
            });
            setOtp('');
            setIsOtpSent(false);
            setIsPhoneVerified(false);
            setTimer(0);
            setUsernameError('');
            setEmailError('');
            setPasswordErrors([]);
            setStrengthMessage('');
            setAadhaarError('');
            setAadhaarValid(false);
            setLicenseState('');
            setLicenseError('');

            setTimeout(() => {
                navigate('/login');
            }, 2000);

        } catch (err) {
            setMessage(err.response?.data || 'Registration failed. User may already exist.');
        }
    };

    const inputStyles = {
        width: '100%',
        padding: '11px',
        boxSizing: 'border-box',
        borderRadius: '6px',
        border: `1px solid ${isDarkMode ? '#475569' : '#cbd5e1'}`,
        backgroundColor: isDarkMode ? '#0f172a' : '#ffffff',
        color: isDarkMode ? '#f8fafc' : '#333333',
        fontSize: '14px'
    };

    return (
        <div style={{ 
            padding: '50px 20px', 
            fontFamily: 'Arial, sans-serif', 
            maxWidth: '480px', 
            margin: '0 auto', 
            position: 'relative',
            backgroundColor: isDarkMode ? '#090d16' : '#f8f9fa',
            minHeight: '100vh',
            color: isDarkMode ? '#f8fafc' : '#333333',
            transition: 'background-color 0.3s ease, color 0.3s ease'
        }}>
            {toastMessage && (
                <div style={{
                    position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
                    backgroundColor: '#10b981', color: 'white', padding: '12px 24px', 
                    borderRadius: '6px', boxShadow: '0 4px 12px rgba(0,0,0,0.15)', 
                    fontWeight: 'bold', zIndex: 9999, fontSize: '14px', textAlign: 'center'
                }}>
                    {toastMessage}
                </div>
            )}

            <h2 style={{ color: isDarkMode ? '#ffffff' : '#1e293b', fontWeight: '800', marginBottom: '8px', fontSize: '28px', textAlign: 'center' }}>
                Create an Account
            </h2>
            <p style={{ fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', marginBottom: '25px', textAlign: 'center' }}>
                All details below are required to verify your profile for bike bookings.
            </p>

            <form onSubmit={handleRegister} style={{ 
                background: isDarkMode ? '#1e293b' : '#ffffff', 
                padding: '30px', 
                borderRadius: '12px', 
                border: `1px solid ${isDarkMode ? '#334155' : '#dee2e6'}`,
                boxShadow: '0 4px 12px rgba(0,0,0,0.05)',
                display: 'flex', 
                flexDirection: 'column', 
                gap: '16px' 
            }}>
                
                {/* Username Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Username:</label>
                    <input 
                        type="text" 
                        name="username"
                        placeholder="Enter username (letters only)" 
                        value={formData.username} 
                        onChange={handleUsernameChange} 
                        required 
                        style={inputStyles}
                    />
                    {usernameError && <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>{usernameError}</p>}
                </div>

                {/* Email ID Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Email ID:</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input 
                            type="email" 
                            name="email"
                            placeholder="Enter your email address" 
                            value={formData.email} 
                            onChange={handleEmailChange} 
                            required 
                            disabled={isEmailVerified}
                            style={inputStyles}
                        />
                        {formData.email && !emailError && !isEmailVerified && (
                            <button 
                                type="button" onClick={handleSendEmailOtp} disabled={emailTimer > 0}
                                style={{ 
                                    padding: '10px 14px', backgroundColor: emailTimer > 0 ? '#475569' : '#0284c7', 
                                    color: 'white', border: 'none', borderRadius: '6px', cursor: emailTimer > 0 ? 'not-allowed' : 'pointer', 
                                    fontWeight: 'bold', whiteSpace: 'nowrap' 
                                }}
                            >
                                {emailTimer > 0 ? `Resend ${emailTimer}s` : (isEmailOtpSent ? 'Resend OTP' : 'Send OTP')}
                            </button>
                        )}
                    </div>
                    {emailError && <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>{emailError}</p>}

                    {isEmailOtpSent && !isEmailVerified && (
                        <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" placeholder="Enter 6-digit Email OTP" value={emailOtp} 
                                onChange={(e) => setEmailOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength="6"
                                style={inputStyles}
                            />
                            <button 
                                type="button" onClick={handleVerifyEmailOtp}
                                style={{ padding: '10px 14px', backgroundColor: '#0d9488', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}
                            >
                                Verify OTP
                            </button>
                        </div>
                    )}
                    {isEmailVerified && <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0', fontWeight: 'bold' }}>Email verified successfully! ✅</p>}
                </div>

                {/* Phone Number Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Phone Number:</label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                        <input 
                            type="tel" 
                            name="phone"
                            placeholder="10-digit mobile number" 
                            value={formData.phone} 
                            onChange={handlePhoneChange} 
                            maxLength="10"
                            required 
                            disabled={isPhoneVerified}
                            style={inputStyles}
                        />
                        {formData.phone.length === 10 && !isPhoneVerified && (
                            <button 
                                type="button" 
                                onClick={handleSendOtp}
                                disabled={timer > 0}
                                style={{ 
                                    padding: '10px 14px', 
                                    backgroundColor: timer > 0 ? '#475569' : '#10b981', 
                                    color: 'white', border: 'none', borderRadius: '6px', 
                                    cursor: timer > 0 ? 'not-allowed' : 'pointer', 
                                    fontWeight: 'bold', whiteSpace: 'nowrap'
                                }}
                            >
                                {timer > 0 ? `Resend ${timer}s` : (isOtpSent ? 'Resend OTP' : 'Send OTP')}
                            </button>
                        )}
                    </div>
                    {phoneError && <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>{phoneError}</p>}

                    {isOtpSent && !isPhoneVerified && (
                        <div style={{ marginTop: '10px', display: 'flex', gap: '10px' }}>
                            <input 
                                type="text" placeholder="Enter 6-digit OTP" value={otp} 
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))} maxLength="6"
                                style={inputStyles}
                            />
                            <button 
                                type="button" onClick={handleVerifyOtp}
                                style={{ padding: '10px 14px', backgroundColor: '#0d9488', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 'bold', whiteSpace: 'nowrap' }}
                            >
                                Verify OTP
                            </button>
                        </div>
                    )}
                    {isPhoneVerified && <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0', fontWeight: 'bold' }}>Phone number verified successfully! ✅</p>}
                </div>

                {/* Aadhaar Card Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Aadhaar Card Number:</label>
                    <input 
                        type="text" 
                        name="aadhaar"
                        placeholder="Enter 12-digit Aadhaar number" 
                        value={formData.aadhaar} 
                        onChange={handleAadhaarChange} 
                        maxLength="12"
                        required 
                        style={inputStyles}
                    />
                    {aadhaarValid && <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0', fontWeight: 'bold' }}>Aadhaar format valid ✅</p>}
                    {aadhaarError && <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>{aadhaarError}</p>}
                </div>

                {/* Driving License Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Driving License Number:</label>
                    <input 
                        type="text" 
                        name="drivingLicense"
                        placeholder="e.g. KA0120211234567" 
                        value={formData.drivingLicense} 
                        onChange={handleLicenseChange} 
                        required 
                        style={{ ...inputStyles, textTransform: 'uppercase' }}
                    />
                    {licenseState && <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0', fontWeight: 'bold' }}>{licenseState}</p>}
                    {licenseError && <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>{licenseError}</p>}
                </div>

                {/* Password Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Password:</label>
                    <input 
                        type="password" 
                        name="password"
                        placeholder="Enter password" 
                        value={formData.password} 
                        onChange={handlePasswordChange} 
                        required 
                        style={inputStyles}
                    />
                    {formData.password && (
                        <div style={{ marginTop: '6px' }}>
                            <p style={{ fontSize: '12px', fontWeight: 'bold', margin: '0 0 4px 0', color: passwordErrors.length === 0 ? '#34d399' : '#ef4444' }}>
                                {strengthMessage}
                            </p>
                            {passwordErrors.length > 0 && (
                                <ul style={{ color: '#ef4444', fontSize: '11px', margin: '0', paddingLeft: '16px' }}>
                                    {passwordErrors.map((err, index) => <li key={index}>{err}</li>)}
                                </ul>
                            )}
                        </div>
                    )}
                </div>

                {/* Confirm Password Field */}
                <div>
                    <label style={{ display: 'block', fontSize: '13px', marginBottom: '6px', fontWeight: 'bold', color: isDarkMode ? '#f1f5f9' : '#333333' }}>Confirm Password:</label>
                    <input 
                        type="password" 
                        name="confirmPassword"
                        placeholder="Re-enter password" 
                        value={formData.confirmPassword} 
                        onChange={handleChange} 
                        required 
                        style={inputStyles}
                    />
                    {formData.confirmPassword && formData.password !== formData.confirmPassword && (
                        <p style={{ color: '#ef4444', fontSize: '12px', margin: '4px 0 0 0' }}>Passwords do not match ❌</p>
                    )}
                    {formData.confirmPassword && formData.password === formData.confirmPassword && (
                        <p style={{ color: '#34d399', fontSize: '12px', margin: '4px 0 0 0' }}>Passwords match ✅</p>
                    )}
                </div>

                <button 
                    type="submit" 
                    style={{ 
                        width: '100%',
                        padding: '12px', 
                        backgroundColor: '#0284c7', 
                        color: 'white', 
                        border: 'none', 
                        borderRadius: '6px', 
                        cursor: 'pointer', 
                        fontWeight: 'bold',
                        fontSize: '15px',
                        marginTop: '10px',
                        boxShadow: '0 4px 10px rgba(2,132,199,0.3)'
                    }}
                >
                    Sign Up
                </button>
            </form>
            
            {message && (
                <p style={{ marginTop: '15px', fontWeight: 'bold', fontSize: '14px', textAlign: 'center', color: message.includes('successful') ? '#34d399' : '#ef4444' }}>
                    {message}
                </p>
            )}

            <p style={{ marginTop: '20px', fontSize: '14px', color: isDarkMode ? '#cbd5e1' : '#666666', textAlign: 'center' }}>
                Already have an account? <Link to="/login" style={{ color: '#38bdf8', textDecoration: 'none', fontWeight: 'bold' }}>Sign in</Link>
            </p>
        </div>
    );
}
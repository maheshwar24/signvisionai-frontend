import React, { useState } from 'react';
import { makeAPIRequest } from '../App';

export default function AuthView({ currentLanguage, onChangeLanguage, getTranslation, onLoginSuccess, onNavigate }) {
  const [panel, setPanel] = useState('login'); // 'login' or 'register'
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  // Register state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regUserType, setRegUserType] = useState('public_user');
  const [regPassword, setRegPassword] = useState('');

  const validatePassword = (pwd) => {
    if (pwd.length < 8) return "Password must be at least 8 characters long";
    if (!/[A-Z]/.test(pwd)) return "Password must contain at least one uppercase letter";
    if (!/[a-z]/.test(pwd)) return "Password must contain at least one lowercase letter";
    if (!/[0-9]/.test(pwd)) return "Password must contain at least one number";
    return null;
  };

  const handleLoginSubmit = async () => {
    if (!loginEmail || !loginPassword) {
      alert("Email and password fields are required");
      return;
    }
    try {
      const data = await makeAPIRequest('/api/auth/login', 'POST', { email: loginEmail, password: loginPassword });
      localStorage.setItem('authToken', data.token);
      onLoginSuccess(data.user, `Welcome back, ${data.user.name}!`);
    } catch (e) {
      alert(e.message || "Invalid email or password credentials");
    }
  };

  const handleRegisterSubmit = async () => {
    if (!regName || !regEmail || !regPassword) {
      alert("Name, email, and password fields are required");
      return;
    }
    const pwdErr = validatePassword(regPassword);
    if (pwdErr) {
      alert(pwdErr);
      return;
    }
    try {
      const data = await makeAPIRequest('/api/auth/register', 'POST', {
        name: regName,
        email: regEmail,
        password: regPassword,
        user_type: regUserType
      });
      localStorage.setItem('authToken', data.token);
      onLoginSuccess(data.user, `Registration Completed. Welcome ${regName}!`);
    } catch (e) {
      alert(e.message || "Registration failed. Please try again.");
    }
  };

  return (
    <div id="auth-view" className="view-section active">
      <div className="auth-container">
        <div className="floating-orbs">
          <div className="orb orb-1" style={{ width: '200px', height: '200px', left: '30%' }}></div>
        </div>
        <div className="glass-card auth-card" style={{ maxWidth: '420px', width: '100%' }}>
          
          {/* Language Selector inside Auth Card */}
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '15px' }}>
            <select
              className="topbar-selector"
              value={currentLanguage}
              onChange={(e) => onChangeLanguage(e.target.value)}
              style={{
                background: 'rgba(255,255,255,0.05)',
                color: '#fff',
                border: '1px solid rgba(255,255,255,0.1)',
                padding: '5px 10px',
                borderRadius: '5px',
                cursor: 'pointer',
                fontSize: '12px',
                outline: 'none'
              }}
            >
              <option value="en">English (US)</option>
              <option value="te">Telugu (తెలుగు)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="ml">Malayalam (മലയാളം)</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
            </select>
          </div>

          <div className="logo-container" style={{ justifyContent: 'center', marginBottom: '25px', cursor: 'pointer' }} onClick={() => onNavigate('landing')}>
            <div className="logo-icon"><i className="fa-solid fa-eye-low-vision" style={{ color: '#fff' }}></i></div>
            <span>SignVision <span className="gradient-text">AI</span></span>
          </div>

          {/* PANEL 1: LOGIN */}
          {panel === 'login' && (
            <div id="login-form-panel">
              <h2 className="auth-title">{getTranslation(currentLanguage, 'auth_welcome_back')}</h2>
              <p className="auth-subtitle">{getTranslation(currentLanguage, 'auth_login_subtitle')}</p>
              
              <div className="form-group">
                <label>{getTranslation(currentLanguage, 'auth_email')}</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@email.com"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLoginSubmit()}
                />
              </div>
              <div className="form-group">
                <label>{getTranslation(currentLanguage, 'auth_password')}</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Enter password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleLoginSubmit()}
                />
              </div>
              
              <button className="btn-primary" onClick={handleLoginSubmit} style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                {getTranslation(currentLanguage, 'auth_login_btn')}
              </button>
              
              <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px', fontSize: '12px' }}>
                <span>
                  {getTranslation(currentLanguage, 'auth_no_account')}{' '}
                  <a href="#" onClick={(e) => { e.preventDefault(); setPanel('register'); }} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
                    {getTranslation(currentLanguage, 'auth_signup_link')}
                  </a>
                </span>
              </div>
            </div>
          )}

          {/* PANEL 2: REGISTER */}
          {panel === 'register' && (
            <div id="register-form-panel">
              <h2 className="auth-title">{getTranslation(currentLanguage, 'auth_create_account')}</h2>
              <p className="auth-subtitle">{getTranslation(currentLanguage, 'auth_register_subtitle')}</p>
              
              <div className="form-group">
                <label>{getTranslation(currentLanguage, 'auth_full_name')}</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="e.g. Ramesh Babu"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>{getTranslation(currentLanguage, 'auth_email')}</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="name@email.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>User Category</label>
                <select
                  className="form-input"
                  style={{ background: '#0a0a14' }}
                  value={regUserType}
                  onChange={(e) => setRegUserType(e.target.value)}
                >
                  <option value="public_user">Public / Hearing User</option>
                  <option value="deaf_user">Deaf / Hard of Hearing User</option>
                  <option value="student">Student / Language Learner</option>
                  <option value="teacher">Teacher / Special Educator</option>
                </select>
              </div>
              <div className="form-group">
                <label>{getTranslation(currentLanguage, 'auth_password')}</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Min 8 chars, 1 Upper, 1 Lower, 1 Num"
                  value={regPassword}
                  onChange={(e) => setRegPassword(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRegisterSubmit()}
                />
              </div>
              
              <button className="btn-primary" onClick={handleRegisterSubmit} style={{ width: '100%', justifyContent: 'center', marginTop: '10px' }}>
                {getTranslation(currentLanguage, 'auth_signup_link')}
              </button>
              
              <p className="auth-footer" style={{ marginTop: '20px', textAlign: 'center', fontSize: '12px' }}>
                {getTranslation(currentLanguage, 'auth_already_account')}{' '}
                <a href="#" onClick={(e) => { e.preventDefault(); setPanel('login'); }} style={{ color: 'var(--primary-color)', textDecoration: 'none' }}>
                  {getTranslation(currentLanguage, 'auth_signin_link')}
                </a>
              </p>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}

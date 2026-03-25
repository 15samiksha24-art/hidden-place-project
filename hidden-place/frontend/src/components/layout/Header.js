import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const LANGUAGES = [
  { code: 'en', label: 'EN', name: 'English',  flag: '🇬🇧' },
  { code: 'kn', label: 'ಕ',  name: 'ಕನ್ನಡ',    flag: '🇮🇳' },
  { code: 'hi', label: 'हि', name: 'हिंदी',     flag: '🇮🇳' },
  { code: 'te', label: 'తె', name: 'తెలుగు',    flag: '🇮🇳' },
  { code: 'ta', label: 'த',  name: 'தமிழ்',     flag: '🇮🇳' },
];

const NAV_LABELS = {
  en: { home:'Home', places:'Explore', trip:'Trip Planner', about:'About', contact:'Contact' },
  kn: { home:'ಮುಖಪುಟ', places:'ಅನ್ವೇಷಿಸಿ', trip:'ಪ್ರವಾಸ ಯೋಜನೆ', about:'ನಮ್ಮ ಬಗ್ಗೆ', contact:'ಸಂಪರ್ಕ' },
  hi: { home:'होम', places:'खोजें', trip:'यात्रा योजना', about:'हमारे बारे में', contact:'संपर्क' },
  te: { home:'హోమ్', places:'అన్వేషించు', trip:'ట్రిప్ ప్లానర్', about:'మా గురించి', contact:'సంప్రదించు' },
  ta: { home:'முகப்பு', places:'ஆராயுங்கள்', trip:'பயண திட்டம்', about:'எங்களை பற்றி', contact:'தொடர்பு' },
};

const css = `
  @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;500;600;700;800&family=Playfair+Display:wght@700;900&display=swap');

  .hp-header {
    position: fixed; top: 0; left: 0; right: 0; z-index: 1000;
    background: rgba(255,253,249,0.88);
    backdrop-filter: blur(24px); -webkit-backdrop-filter: blur(24px);
    border-bottom: 1px solid rgba(26,71,42,0.08);
    transition: all 0.3s ease;
    font-family: 'Poppins', sans-serif;
  }
  .hp-header.scrolled {
    background: rgba(255,253,249,0.98);
    box-shadow: 0 4px 32px rgba(0,0,0,0.08);
  }
  .hp-inner {
    max-width: 1280px; margin: 0 auto;
    padding: 0 28px; height: 68px;
    display: flex; align-items: center; gap: 32px;
  }
  /* LOGO */
  .hp-logo {
    display: flex; align-items: center; gap: 10px;
    text-decoration: none; flex-shrink: 0;
  }
  .hp-logo-icon {
    width: 38px; height: 38px;
    background: linear-gradient(135deg, #1a472a, #2d7a4f);
    border-radius: 10px;
    display: flex; align-items: center; justify-content: center;
    font-size: 20px;
    box-shadow: 0 4px 12px rgba(26,71,42,0.25);
    transition: transform 0.25s cubic-bezier(0.34,1.56,0.64,1);
  }
  .hp-logo:hover .hp-logo-icon { transform: rotate(-12deg) scale(1.08); }
  .hp-logo-text { display: flex; flex-direction: column; line-height: 1; }
  .hp-logo-main { font-size: 17px; font-weight: 800; color: #1a0a00; letter-spacing: -0.5px; }
  .hp-logo-sub  { font-size: 11px; font-weight: 600; color: #2d7a4f; letter-spacing: 1px; text-transform: uppercase; }
  .hp-logo-badge {
    font-size: 10px; font-weight: 700; color: white;
    background: linear-gradient(135deg, #f4a261, #e76f51);
    padding: 2px 8px; border-radius: 100px;
    letter-spacing: 1.5px; text-transform: uppercase;
  }
  /* NAV */
  .hp-nav { display: flex; align-items: center; gap: 4px; flex: 1; }
  .hp-nav-link {
    position: relative; padding: 8px 14px; border-radius: 10px;
    font-size: 14px; font-weight: 600; color: #5c3d2e;
    text-decoration: none; transition: all 0.2s; white-space: nowrap;
  }
  .hp-nav-link:hover { color: #1a472a; background: rgba(26,71,42,0.06); }
  .hp-nav-link.active { color: #1a472a; background: rgba(26,71,42,0.09); }
  .hp-nav-dot {
    position: absolute; bottom: 5px; left: 50%;
    transform: translateX(-50%);
    width: 4px; height: 4px; border-radius: 50%;
    background: #2d7a4f;
  }
  .hp-admin-link { color: #e76f51 !important; }
  .hp-admin-link:hover { background: rgba(231,111,81,0.08) !important; }
  /* RIGHT */
  .hp-right { display: flex; align-items: center; gap: 10px; flex-shrink: 0; }
  /* LANG BTN */
  .hp-lang-btn {
    display: flex; align-items: center; gap: 6px;
    padding: 8px 12px;
    background: rgba(26,71,42,0.06);
    border: 1.5px solid rgba(26,71,42,0.12);
    border-radius: 10px; cursor: pointer;
    font-family: inherit; font-size: 13px; font-weight: 700; color: #1a472a;
    transition: all 0.2s;
  }
  .hp-lang-btn:hover, .hp-lang-btn.open {
    background: rgba(26,71,42,0.12); border-color: rgba(26,71,42,0.25);
  }
  .hp-chevron { transition: transform 0.2s; flex-shrink: 0; }
  .hp-lang-btn.open .hp-chevron { transform: rotate(180deg); }
  /* DROPDOWN */
  .hp-drop-wrap { position: relative; }
  .hp-dropdown {
    position: absolute; top: calc(100% + 10px); left: 0;
    background: white; border-radius: 16px;
    border: 1.5px solid rgba(0,0,0,0.07);
    box-shadow: 0 16px 56px rgba(0,0,0,0.14);
    padding: 8px; min-width: 180px; z-index: 100;
    animation: hpDropIn 0.18s cubic-bezier(0.34,1.56,0.64,1);
  }
  @keyframes hpDropIn {
    from { opacity:0; transform: translateY(-8px) scale(0.97); }
    to   { opacity:1; transform: translateY(0) scale(1); }
  }
  .hp-dropdown.right { left: auto; right: 0; }
  .hp-drop-label {
    font-size: 10px; font-weight: 800; color: #a08070;
    text-transform: uppercase; letter-spacing: 1px; padding: 4px 10px 8px;
  }
  .hp-drop-item {
    display: flex; align-items: center; gap: 10px;
    width: 100%; padding: 10px 12px;
    background: none; border: none; border-radius: 10px;
    cursor: pointer; font-family: inherit;
    font-size: 14px; font-weight: 600; color: #1a0a00;
    text-decoration: none; transition: all 0.15s; text-align: left;
  }
  .hp-drop-item:hover { background: rgba(26,71,42,0.07); color: #1a472a; }
  .hp-drop-item.active { background: rgba(26,71,42,0.1); color: #1a472a; }
  .hp-divider { height: 1px; background: rgba(0,0,0,0.06); margin: 6px 0; }
  .hp-check { color: #2d7a4f; font-weight: 800; font-size: 13px; }
  .hp-logout { color: #e74c3c !important; }
  .hp-logout:hover { background: rgba(231,76,60,0.08) !important; }
  /* USER MENU HEADER */
  .hp-user-hdr {
    display: flex; align-items: center; gap: 12px; padding: 12px 12px 10px;
  }
  .hp-user-av-lg {
    width: 38px; height: 38px; border-radius: 50%;
    background: linear-gradient(135deg, #1a472a, #2d7a4f);
    color: white; font-size: 16px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .hp-user-hdr strong { display: block; font-size: 14px; color: #1a0a00; }
  .hp-user-hdr span   { font-size: 12px; color: #a08070; }
  /* AVATAR BTN */
  .hp-avatar-btn {
    width: 40px; height: 40px; border-radius: 50%;
    background: linear-gradient(135deg, #1a472a, #2d7a4f);
    color: white; font-size: 16px; font-weight: 800;
    border: 2.5px solid transparent; cursor: pointer;
    transition: all 0.2s;
    display: flex; align-items: center; justify-content: center;
  }
  .hp-avatar-btn:hover, .hp-avatar-btn.open {
    border-color: #2d7a4f; box-shadow: 0 0 0 3px rgba(45,122,79,0.2);
  }
  /* AUTH BTNS */
  .hp-auth { display: flex; align-items: center; gap: 8px; }
  .hp-login {
    padding: 8px 18px; border-radius: 10px;
    font-size: 14px; font-weight: 700; color: #1a472a;
    text-decoration: none; transition: all 0.2s;
  }
  .hp-login:hover { background: rgba(26,71,42,0.08); }
  .hp-register {
    padding: 8px 18px; border-radius: 10px;
    font-size: 14px; font-weight: 700; color: white;
    background: linear-gradient(135deg, #1a472a, #2d7a4f);
    text-decoration: none;
    box-shadow: 0 4px 14px rgba(26,71,42,0.3);
    transition: all 0.2s;
  }
  .hp-register:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(26,71,42,0.4); }
  /* HAMBURGER */
  .hp-burger {
    display: none; flex-direction: column;
    justify-content: center; align-items: center;
    width: 40px; height: 40px;
    background: none; border: none; cursor: pointer;
    gap: 5px; padding: 0;
  }
  .hp-burger span {
    display: block; width: 22px; height: 2px;
    background: #1a472a; border-radius: 2px;
    transition: all 0.3s; transform-origin: center;
  }
  .hp-burger.open span:nth-child(1) { transform: translateY(7px) rotate(45deg); }
  .hp-burger.open span:nth-child(2) { opacity:0; transform: scaleX(0); }
  .hp-burger.open span:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }
  /* MOBILE MENU */
  .hp-mobile {
    display: none; flex-direction: column;
    background: white;
    border-top: 1px solid rgba(0,0,0,0.06);
    padding: 16px 20px 24px; gap: 4px;
    max-height: 0; overflow: hidden;
    transition: max-height 0.35s ease;
  }
  .hp-mobile.open { max-height: 620px; display: flex; }
  .hp-mob-nav { display: flex; flex-direction: column; gap: 2px; }
  .hp-mob-link {
    display: block; padding: 12px 16px; border-radius: 12px;
    font-size: 15px; font-weight: 600; color: #1a0a00;
    text-decoration: none; border: none; background: none;
    cursor: pointer; font-family: inherit; text-align: left;
    transition: all 0.15s;
  }
  .hp-mob-link:hover { background: rgba(26,71,42,0.07); color: #1a472a; }
  .hp-mob-link.active { background: rgba(26,71,42,0.1); color: #1a472a; font-weight: 700; }
  .hp-mob-logout { color: #e74c3c !important; width: 100%; }
  .hp-mob-divider { height: 1px; background: rgba(0,0,0,0.07); margin: 10px 0; }
  .hp-mob-user-info {
    display: flex; align-items: center; gap: 12px; padding: 8px 16px 14px;
  }
  .hp-mob-av {
    width: 42px; height: 42px; border-radius: 50%;
    background: linear-gradient(135deg, #1a472a, #2d7a4f);
    color: white; font-size: 18px; font-weight: 800;
    display: flex; align-items: center; justify-content: center; flex-shrink: 0;
  }
  .hp-mob-user-info strong { display: block; font-size: 15px; color: #1a0a00; }
  .hp-mob-user-info span { font-size: 12px; color: #a08070; }
  .hp-mob-auth { display: flex; gap: 10px; padding: 8px 0; }
  .hp-mob-auth-btn {
    flex: 1; padding: 12px; border-radius: 12px;
    font-size: 14px; font-weight: 700; font-family: inherit;
    text-align: center; text-decoration: none; cursor: pointer; border: none; display: block;
  }
  .hp-mob-auth-btn.ghost { background: rgba(26,71,42,0.08); color: #1a472a; }
  .hp-mob-auth-btn.primary { background: linear-gradient(135deg, #1a472a, #2d7a4f); color: white; }
  .hp-mob-lang-label {
    font-size: 12px; font-weight: 700; color: #a08070;
    margin-bottom: 10px; text-transform: uppercase; letter-spacing: 1px;
  }
  .hp-mob-langs { display: flex; flex-direction: column; gap: 4px; }
  .hp-mob-lang-btn {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 14px; border-radius: 10px;
    background: none; border: 1.5px solid rgba(0,0,0,0.07);
    font-size: 14px; font-weight: 600; color: #1a0a00;
    cursor: pointer; font-family: inherit; transition: all 0.15s;
  }
  .hp-mob-lang-btn:hover { background: rgba(26,71,42,0.06); border-color: rgba(26,71,42,0.2); }
  .hp-mob-lang-btn.active { background: rgba(26,71,42,0.1); border-color: #2d7a4f; color: #1a472a; }
  /* RESPONSIVE */
  @media (max-width: 900px) {
    .hp-nav  { display: none; }
    .hp-burger { display: flex; }
    .hp-auth { display: none; }
    .hp-mobile { display: flex; }
    .hp-inner { padding: 0 16px; gap: 12px; }
    .hp-logo-badge { display: none; }
  }
  @media (max-width: 480px) {
    .hp-lang-btn span:nth-child(2) { display: none; }
  }
`;

export default function Header() {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled,  setScrolled]  = useState(false);
  const [menuOpen,  setMenuOpen]  = useState(false);
  const [langOpen,  setLangOpen]  = useState(false);
  const [userOpen,  setUserOpen]  = useState(false);
  const [currentLang, setCurrentLang] = useState(localStorage.getItem('hp_lang') || 'en');
  const langRef = useRef(null);
  const userRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false); setLangOpen(false); setUserOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
      if (userRef.current && !userRef.current.contains(e.target)) setUserOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const changeLang = (code) => {
    setCurrentLang(code);
    localStorage.setItem('hp_lang', code);
    window.dispatchEvent(new CustomEvent('languageChanged', { detail: { lang: code } }));
    setLangOpen(false);
  };

  const labels  = NAV_LABELS[currentLang] || NAV_LABELS.en;
  const navLinks = [
    { to:'/',          label: labels.home },
    { to:'/places',    label: labels.places },
    { to:'/plan-trip', label: labels.trip },
    { to:'/about',     label: labels.about },
    { to:'/contact',   label: labels.contact },
  ];
  const curLang = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

  return (
    <>
      <style>{css}</style>
      <header className={`hp-header ${scrolled ? 'scrolled' : ''}`}>
        <div className="hp-inner">

          {/* LOGO */}
          <Link to="/" className="hp-logo">
            <div className="hp-logo-icon">🧭</div>
            <div className="hp-logo-text">
              <span className="hp-logo-main">Hidden</span>
              <span className="hp-logo-sub">Place</span>
            </div>
            <span className="hp-logo-badge">India</span>
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hp-nav">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`hp-nav-link ${location.pathname === link.to ? 'active' : ''}`}>
                {link.label}
                {location.pathname === link.to && <span className="hp-nav-dot" />}
              </Link>
            ))}
            {isAdmin && <Link to="/admin" className="hp-nav-link hp-admin-link">⚡ Admin</Link>}
          </nav>

          {/* RIGHT */}
          <div className="hp-right">

            {/* LANGUAGE */}
            <div className="hp-drop-wrap" ref={langRef}>
              <button className={`hp-lang-btn ${langOpen ? 'open' : ''}`}
                onClick={() => { setLangOpen(!langOpen); setUserOpen(false); }}>
                <span>{curLang.flag}</span>
                <span>{curLang.label}</span>
                <svg className="hp-chevron" width="10" height="6" viewBox="0 0 10 6">
                  <path d="M1 1l4 4 4-4" stroke="currentColor" strokeWidth="1.5" fill="none" strokeLinecap="round"/>
                </svg>
              </button>
              {langOpen && (
                <div className="hp-dropdown">
                  <div className="hp-drop-label">🌐 Select Language</div>
                  {LANGUAGES.map(lang => (
                    <button key={lang.code}
                      className={`hp-drop-item ${currentLang === lang.code ? 'active' : ''}`}
                      onClick={() => changeLang(lang.code)}>
                      <span>{lang.flag}</span>
                      <span style={{flex:1}}>{lang.name}</span>
                      {currentLang === lang.code && <span className="hp-check">✓</span>}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* USER / AUTH */}
            {user ? (
              <div className="hp-drop-wrap" ref={userRef}>
                <button className={`hp-avatar-btn ${userOpen ? 'open' : ''}`}
                  onClick={() => { setUserOpen(!userOpen); setLangOpen(false); }}>
                  {user.name.charAt(0).toUpperCase()}
                </button>
                {userOpen && (
                  <div className="hp-dropdown right" style={{minWidth:220}}>
                    <div className="hp-user-hdr">
                      <div className="hp-user-av-lg">{user.name.charAt(0).toUpperCase()}</div>
                      <div><strong>{user.name}</strong><span>{user.email}</span></div>
                    </div>
                    <div className="hp-divider" />
                    <Link to="/add-place" className="hp-drop-item"><span>➕</span> Add a Place</Link>
                    {isAdmin && <Link to="/admin" className="hp-drop-item"><span>⚡</span> Admin Dashboard</Link>}
                    <div className="hp-divider" />
                    <button className="hp-drop-item hp-logout" onClick={handleLogout}><span>🚪</span> Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <div className="hp-auth">
                <Link to="/login"    className="hp-login">Login</Link>
                <Link to="/register" className="hp-register">Register</Link>
              </div>
            )}

            {/* HAMBURGER */}
            <button className={`hp-burger ${menuOpen ? 'open' : ''}`}
              onClick={() => setMenuOpen(!menuOpen)}>
              <span /><span /><span />
            </button>
          </div>
        </div>

        {/* MOBILE MENU */}
        <div className={`hp-mobile ${menuOpen ? 'open' : ''}`}>
          <div className="hp-mob-nav">
            {navLinks.map(link => (
              <Link key={link.to} to={link.to}
                className={`hp-mob-link ${location.pathname === link.to ? 'active' : ''}`}>
                {link.label}
              </Link>
            ))}
            {isAdmin && <Link to="/admin" className="hp-mob-link">⚡ Admin</Link>}
          </div>
          <div className="hp-mob-divider" />
          {user ? (
            <div>
              <div className="hp-mob-user-info">
                <div className="hp-mob-av">{user.name.charAt(0).toUpperCase()}</div>
                <div><strong>{user.name}</strong><span>{user.email}</span></div>
              </div>
              <Link to="/add-place" className="hp-mob-link">➕ Add a Place</Link>
              <button className="hp-mob-link hp-mob-logout" onClick={handleLogout}>🚪 Logout</button>
            </div>
          ) : (
            <div className="hp-mob-auth">
              <Link to="/login"    className="hp-mob-auth-btn ghost">Login</Link>
              <Link to="/register" className="hp-mob-auth-btn primary">Register Free</Link>
            </div>
          )}
          <div className="hp-mob-divider" />
          <div>
            <p className="hp-mob-lang-label">🌐 Language</p>
            <div className="hp-mob-langs">
              {LANGUAGES.map(lang => (
                <button key={lang.code}
                  className={`hp-mob-lang-btn ${currentLang === lang.code ? 'active' : ''}`}
                  onClick={() => changeLang(lang.code)}>
                  <span>{lang.flag}</span><span>{lang.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
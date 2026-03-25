import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const CSS = `
  @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,600;0,700;1,600&family=DM+Sans:wght@400;500;600;700&display=swap');

  @keyframes footerPulse {
    0%,100% { opacity: 0.6; transform: scale(1); }
    50%      { opacity: 1;   transform: scale(1.12); }
  }
  @keyframes shimmerText {
    0%,100% { background-position: 0% 50%; }
    50%      { background-position: 100% 50%; }
  }
  @keyframes float {
    0%,100% { transform: translateY(0); }
    50%      { transform: translateY(-8px); }
  }

  .hp-footer {
    font-family: 'DM Sans', sans-serif;
    background: linear-gradient(160deg, #150700 0%, #1A0A00 50%, #260D00 100%);
    position: relative;
    overflow: hidden;
  }

  /* Decorative bg orb */
  .hp-footer::before {
    content: '';
    position: absolute;
    top: -200px; right: -200px;
    width: 600px; height: 600px;
    background: radial-gradient(rgba(232,85,10,0.07), transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }
  .hp-footer::after {
    content: '';
    position: absolute;
    bottom: -150px; left: -100px;
    width: 400px; height: 400px;
    background: radial-gradient(rgba(247,147,30,0.05), transparent 70%);
    border-radius: 50%;
    pointer-events: none;
  }

  /* ── TOP ACCENT BAR ── */
  .hp-footer__accent {
    height: 3px;
    background: linear-gradient(90deg, #E8550A, #F7931E, #E91E8C, #7B1FA2, #3949AB, #E8550A);
    background-size: 300% 100%;
    animation: shimmerText 6s ease infinite;
  }

  /* ── NEWSLETTER BANNER ── */
  .hp-footer__newsletter {
    border-bottom: 1px solid rgba(255,255,255,0.06);
    padding: 40px 0;
  }
  .hp-footer__newsletter-inner {
    max-width: 1240px; margin: 0 auto; padding: 0 40px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 32px; flex-wrap: wrap;
  }
  .hp-footer__nl-text h3 {
    font-family: 'Cormorant Garamond', serif;
    font-size: 26px; font-weight: 700;
    color: white; margin-bottom: 4px;
  }
  .hp-footer__nl-text p {
    font-size: 14px; color: rgba(255,255,255,0.5);
  }
  .hp-footer__nl-form {
    display: flex; gap: 8px; flex-wrap: wrap;
  }
  .hp-footer__nl-input {
    background: rgba(255,255,255,0.07);
    border: 1px solid rgba(255,255,255,0.12);
    border-radius: 100px; padding: 11px 20px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; color: white;
    outline: none; width: 260px; max-width: 100%;
    transition: border-color 0.2s, background 0.2s;
  }
  .hp-footer__nl-input::placeholder { color: rgba(255,255,255,0.3); }
  .hp-footer__nl-input:focus {
    border-color: rgba(232,85,10,0.5);
    background: rgba(255,255,255,0.1);
  }
  .hp-footer__nl-btn {
    background: linear-gradient(135deg, #E8550A, #F7931E);
    border: none; border-radius: 100px; padding: 11px 24px;
    font-family: 'DM Sans', sans-serif;
    font-size: 14px; font-weight: 700; color: white;
    cursor: pointer; white-space: nowrap;
    box-shadow: 0 4px 16px rgba(232,85,10,0.35);
    transition: all 0.2s;
  }
  .hp-footer__nl-btn:hover {
    transform: translateY(-1px);
    box-shadow: 0 8px 24px rgba(232,85,10,0.5);
  }

  /* ── MAIN GRID ── */
  .hp-footer__main {
    max-width: 1240px; margin: 0 auto; padding: 60px 40px 48px;
    display: grid;
    grid-template-columns: 2.2fr 1fr 1fr 1fr;
    gap: 48px;
    border-bottom: 1px solid rgba(255,255,255,0.06);
    position: relative; z-index: 1;
  }

  /* Brand col */
  .hp-footer__brand {}

  .hp-footer__logo {
    display: inline-flex; align-items: center; gap: 10px;
    text-decoration: none; margin-bottom: 18px;
  }
  .hp-footer__logo-mark {
    width: 42px; height: 42px; border-radius: 13px;
    background: linear-gradient(135deg, #E8550A, #F7931E);
    display: flex; align-items: center; justify-content: center;
    font-size: 22px;
    box-shadow: 0 6px 20px rgba(232,85,10,0.35);
    animation: float 5s ease-in-out infinite;
    flex-shrink: 0;
  }
  .hp-footer__logo-text { line-height: 1; }
  .hp-footer__logo-main {
    display: block;
    font-family: 'Cormorant Garamond', serif;
    font-size: 22px; font-weight: 700; color: white;
  }
  .hp-footer__logo-sub {
    display: block;
    font-size: 9px; font-weight: 700;
    letter-spacing: 2.5px; text-transform: uppercase;
    color: #F7931E; margin-top: 2px;
  }

  .hp-footer__desc {
    font-size: 14px; color: rgba(255,255,255,0.45);
    line-height: 1.8; margin-bottom: 24px;
    max-width: 280px;
  }

  /* Stats row */
  .hp-footer__stats {
    display: flex; gap: 0;
    background: rgba(255,255,255,0.04);
    border: 1px solid rgba(255,255,255,0.07);
    border-radius: 14px; overflow: hidden;
    margin-bottom: 24px;
  }
  .hp-footer__stat {
    flex: 1; padding: 14px 12px; text-align: center;
    border-right: 1px solid rgba(255,255,255,0.06);
  }
  .hp-footer__stat:last-child { border-right: none; }
  .hp-footer__stat strong {
    display: block;
    font-family: 'Cormorant Garamond', serif;
    font-size: 22px; font-weight: 700;
    background: linear-gradient(135deg, #E8550A, #F7931E);
    -webkit-background-clip: text; background-clip: text;
    -webkit-text-fill-color: transparent;
  }
  .hp-footer__stat span {
    font-size: 9px; color: rgba(255,255,255,0.3);
    font-weight: 700; letter-spacing: 1.2px; text-transform: uppercase;
  }

  /* Socials */
  .hp-footer__socials {
    display: flex; gap: 10px;
  }
  .hp-footer__social {
    width: 38px; height: 38px; border-radius: 11px;
    background: rgba(255,255,255,0.06);
    border: 1px solid rgba(255,255,255,0.1);
    display: flex; align-items: center; justify-content: center;
    font-size: 17px; text-decoration: none;
    transition: all 0.25s;
  }
  .hp-footer__social:hover {
    background: #E8550A;
    border-color: #E8550A;
    transform: translateY(-3px);
    box-shadow: 0 6px 20px rgba(232,85,10,0.35);
  }

  /* Column links */
  .hp-footer__col h4 {
    font-size: 11px; font-weight: 800;
    color: rgba(255,255,255,0.9);
    letter-spacing: 2px; text-transform: uppercase;
    margin-bottom: 20px;
    display: flex; align-items: center; gap: 8px;
  }
  .hp-footer__col h4::after {
    content: '';
    flex: 1; height: 1px;
    background: linear-gradient(90deg, rgba(232,85,10,0.4), transparent);
  }

  .hp-footer__link {
    display: flex; align-items: center; gap: 8px;
    font-size: 14px; color: rgba(255,255,255,0.45);
    text-decoration: none; margin-bottom: 12px;
    transition: color 0.2s, gap 0.2s;
    position: relative;
  }
  .hp-footer__link:hover {
    color: #F7931E;
    gap: 12px;
  }
  .hp-footer__link::before {
    content: '→';
    font-size: 12px; color: #E8550A;
    opacity: 0;
    transition: opacity 0.2s;
    position: absolute; left: -16px;
  }
  .hp-footer__link:hover::before { opacity: 1; }

  .hp-footer__lang-item {
    display: flex; align-items: center; gap: 8px;
    font-size: 14px; color: rgba(255,255,255,0.45);
    margin-bottom: 12px; cursor: pointer;
    transition: color 0.2s;
    background: none; border: none;
    font-family: 'DM Sans', sans-serif;
    padding: 0;
  }
  .hp-footer__lang-item:hover { color: #F7931E; }
  .hp-footer__lang-item--active { color: #F7931E; }
  .hp-footer__lang-dot {
    width: 6px; height: 6px; border-radius: 50%;
    background: rgba(255,255,255,0.15);
    flex-shrink: 0;
    transition: background 0.2s;
  }
  .hp-footer__lang-item--active .hp-footer__lang-dot,
  .hp-footer__lang-item:hover .hp-footer__lang-dot {
    background: #E8550A;
    animation: footerPulse 2s ease-in-out infinite;
  }

  /* ── BOTTOM BAR ── */
  .hp-footer__bottom {
    max-width: 1240px; margin: 0 auto; padding: 20px 40px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 16px; flex-wrap: wrap;
    position: relative; z-index: 1;
  }
  .hp-footer__copy {
    font-size: 13px; color: rgba(255,255,255,0.25);
  }
  .hp-footer__copy span {
    color: #E8550A;
    animation: footerPulse 2.5s ease-in-out infinite;
    display: inline-block;
  }
  .hp-footer__bottom-links {
    display: flex; gap: 20px;
  }
  .hp-footer__bottom-link {
    font-size: 12px; color: rgba(255,255,255,0.2);
    text-decoration: none; transition: color 0.2s;
  }
  .hp-footer__bottom-link:hover { color: rgba(232,85,10,0.8); }

  /* ── MOBILE ── */
  @media (max-width: 900px) {
    .hp-footer__main {
      grid-template-columns: 1fr 1fr;
      gap: 36px;
      padding: 48px 24px 36px;
    }
    .hp-footer__brand { grid-column: 1 / -1; }
    .hp-footer__desc { max-width: 100%; }
    .hp-footer__newsletter-inner { flex-direction: column; align-items: flex-start; }
    .hp-footer__nl-input { width: 100%; }
    .hp-footer__nl-form { width: 100%; }
  }

  @media (max-width: 600px) {
    .hp-footer__newsletter-inner { padding: 0 20px; }
    .hp-footer__main { grid-template-columns: 1fr 1fr; padding: 36px 20px 28px; gap: 28px; }
    .hp-footer__bottom { padding: 16px 20px; flex-direction: column; align-items: flex-start; gap: 10px; }
    .hp-footer__stats { display: none; }
    .hp-footer__bottom-links { flex-wrap: wrap; gap: 14px; }
  }
`;

const LANGUAGES = [
  { code: 'en', nativeLabel: 'English', flag: '🇬🇧' },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', flag: '🇮🇳' },
  { code: 'hi', nativeLabel: 'हिंदी', flag: '🇮🇳' },
  { code: 'te', nativeLabel: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', nativeLabel: 'தமிழ்', flag: '🇮🇳' },
];

export default function Footer() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [currentLang, setCurrentLang] = useState(() => {
    try { return localStorage.getItem('hp_lang') || 'en'; } catch { return 'en'; }
  });

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (email.trim()) { setSubscribed(true); setEmail(''); }
  };

  const changeLang = (code) => {
    setCurrentLang(code);
    try { localStorage.setItem('hp_lang', code); } catch {}
  };

  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: CSS }} />

      <footer className="hp-footer">
        <div className="hp-footer__accent" />

        {/* NEWSLETTER */}
        <div className="hp-footer__newsletter">
          <div className="hp-footer__newsletter-inner">
            <div className="hp-footer__nl-text">
              <h3>🌍 Travel Inspiration, Delivered</h3>
              <p>Hidden gems, trip ideas & AI travel tips — straight to your inbox.</p>
            </div>
            {subscribed ? (
              <div style={{ color:'#F7931E', fontWeight:700, fontSize:'15px' }}>
                ✓ You're in! Watch for India's secrets in your inbox.
              </div>
            ) : (
              <form className="hp-footer__nl-form" onSubmit={handleSubscribe}>
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="hp-footer__nl-input"
                  required
                />
                <button type="submit" className="hp-footer__nl-btn">Subscribe →</button>
              </form>
            )}
          </div>
        </div>

        {/* MAIN GRID */}
        <div className="hp-footer__main">

          {/* Brand */}
          <div className="hp-footer__brand">
            <Link to="/" className="hp-footer__logo">
              <div className="hp-footer__logo-mark">🗺️</div>
              <div className="hp-footer__logo-text">
                <span className="hp-footer__logo-main">Hidden Place</span>
                <span className="hp-footer__logo-sub">Discover India</span>
              </div>
            </Link>
            <p className="hp-footer__desc">
              Your AI-powered guide to India's secret wonders — 500+ destinations, rich histories, and personalized itineraries across all 28 states.
            </p>
            <div className="hp-footer__stats">
              <div className="hp-footer__stat">
                <strong>500+</strong>
                <span>Places</span>
              </div>
              <div className="hp-footer__stat">
                <strong>28</strong>
                <span>States</span>
              </div>
              <div className="hp-footer__stat">
                <strong>10K+</strong>
                <span>Travelers</span>
              </div>
            </div>
            <div className="hp-footer__socials">
              <a href="#" className="hp-footer__social" title="Instagram">📸</a>
              <a href="#" className="hp-footer__social" title="YouTube">▶️</a>
              <a href="#" className="hp-footer__social" title="Twitter">🐦</a>
              <a href="#" className="hp-footer__social" title="Pinterest">📌</a>
            </div>
          </div>

          {/* Explore */}
          <div className="hp-footer__col">
            <h4>Explore</h4>
            <Link to="/places" className="hp-footer__link">All Places</Link>
            <Link to="/places?category=hidden" className="hp-footer__link">Hidden Gems</Link>
            <Link to="/places?category=famous" className="hp-footer__link">Famous Places</Link>
            <Link to="/places?category=historical" className="hp-footer__link">Historical Sites</Link>
            <Link to="/places?category=nature" className="hp-footer__link">Nature Spots</Link>
            <Link to="/places?category=adventure" className="hp-footer__link">Adventures</Link>
            <Link to="/plan-trip" className="hp-footer__link">AI Trip Planner</Link>
          </div>

          {/* Company */}
          <div className="hp-footer__col">
            <h4>Company</h4>
            <Link to="/about" className="hp-footer__link">About Us</Link>
            <Link to="/contact" className="hp-footer__link">Contact</Link>
            <Link to="/add-place" className="hp-footer__link">Add a Place</Link>
            <Link to="/register" className="hp-footer__link">Join Free</Link>
            <Link to="/login" className="hp-footer__link">Login</Link>
          </div>

          {/* Languages */}
          <div className="hp-footer__col">
            <h4>Languages</h4>
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                className={`hp-footer__lang-item ${currentLang === lang.code ? 'hp-footer__lang-item--active' : ''}`}
                onClick={() => changeLang(lang.code)}
              >
                <span className="hp-footer__lang-dot" />
                <span>{lang.flag}</span>
                <span>{lang.nativeLabel}</span>
              </button>
            ))}
          </div>

        </div>

        {/* BOTTOM BAR */}
        <div className="hp-footer__bottom">
          <p className="hp-footer__copy">
            © {new Date().getFullYear()} Hidden Place. Made with <span>❤️</span> for India's explorers.
          </p>
          <div className="hp-footer__bottom-links">
            <Link to="/privacy" className="hp-footer__bottom-link">Privacy Policy</Link>
            <Link to="/terms" className="hp-footer__bottom-link">Terms of Use</Link>
            <Link to="/sitemap" className="hp-footer__bottom-link">Sitemap</Link>
          </div>
        </div>

      </footer>
    </>
  );
}
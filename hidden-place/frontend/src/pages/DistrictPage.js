import React, { useState, useEffect, useRef } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { INDIA_STATES } from '../data/indiaData';

export default function StatePage() {
  const { stateName } = useParams();
  const navigate = useNavigate();
  const [visible, setVisible] = useState({});
  const [distSearch, setDistSearch] = useState('');
  const refs = useRef({});
  const state = INDIA_STATES.find(s => s.name === decodeURIComponent(stateName));

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setVisible(v => ({ ...v, [e.target.dataset.id]: true })); });
    }, { threshold: 0.08 });
    Object.values(refs.current).forEach(el => el && obs.observe(el));
    return () => obs.disconnect();
  }, [state]);

  const setRef = id => el => { if (el) { el.dataset.id = id; refs.current[id] = el; } };

  if (!state) return (
    <div style={{ textAlign: 'center', padding: '100px 40px' }}>
      <div style={{ fontSize: '60px', marginBottom: '20px' }}>🗺️</div>
      <h2 style={{ fontFamily: 'Georgia, serif', fontSize: '32px', marginBottom: '12px' }}>State not found</h2>
      <Link to="/places" style={{ color: '#FF6B35', fontWeight: 700 }}>← Back to All Places</Link>
    </div>
  );

  const filteredDistricts = state.districts.filter(d =>
    d.name.toLowerCase().includes(distSearch.toLowerCase()) ||
    d.known_for.toLowerCase().includes(distSearch.toLowerCase()) ||
    d.places.some(p => p.toLowerCase().includes(distSearch.toLowerCase()))
  );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Nunito:wght@300;400;600;700;800&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
        :root{--sunrise:#FF6B35;--marigold:#F7931E;--warm:#FFFDF9;--sand:#FFF3E0;--dark:#2D1B00;--mid:#6B4226;--light:#A0826D;}
        body{font-family:'Nunito',sans-serif;background:var(--warm);color:var(--dark)}
        @keyframes fadeUp{from{opacity:0;transform:translateY(24px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:scale(1)}}
        @keyframes shimmerTxt{0%{background-position:0% 50%}100%{background-position:300% 50%}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes floatSlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-14px)}}
        @keyframes cardIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
        @keyframes streakIn{from{width:0}to{width:28px}}
        .reveal{opacity:0}.reveal.vis{animation:fadeUp .6s ease forwards}
        .reveal-s{opacity:0}.reveal-s.vis{animation:scaleIn .6s cubic-bezier(.34,1.56,.64,1) forwards}

        /* HERO */
        .sp-hero{min-height:70vh;position:relative;overflow:hidden;display:flex;align-items:flex-end;justify-content:flex-start}
        .sp-hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
        .sp-hero-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,rgba(0,0,0,.15) 0%,rgba(0,0,0,.7) 70%,rgba(0,0,0,.9) 100%)}
        .sp-hero-content{position:relative;z-index:2;padding:60px;max-width:800px}
        .sp-breadcrumb{display:flex;align-items:center;gap:8px;font-size:13px;color:rgba(255,255,255,.7);font-weight:700;margin-bottom:22px;flex-wrap:wrap}
        .sp-breadcrumb a{color:rgba(255,255,255,.7);text-decoration:none;transition:color .2s}
        .sp-breadcrumb a:hover{color:white}
        .sp-breadcrumb span{color:rgba(255,255,255,.45)}
        .sp-state-emoji{font-size:64px;display:block;margin-bottom:14px;animation:bounce 3s ease-in-out infinite}
        .sp-hero-title{font-family:'Playfair Display',serif;font-size:clamp(48px,8vw,90px);font-weight:900;color:white;line-height:.96;margin-bottom:12px}
        .sp-hero-tagline{font-size:20px;color:rgba(255,255,255,.8);font-weight:600;margin-bottom:24px}
        .sp-meta-row{display:flex;gap:12px;flex-wrap:wrap}
        .sp-meta-chip{background:rgba(255,255,255,.18);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.3);border-radius:100px;padding:8px 18px;font-size:13px;font-weight:700;color:white}

        /* STATS BAR */
        .sp-stats{background:linear-gradient(135deg,var(--sunrise),var(--marigold));padding:20px 60px;display:flex;gap:0;overflow-x:auto}
        .sp-stat{padding:10px 28px;border-right:1px solid rgba(255,255,255,.25);flex-shrink:0}
        .sp-stat:last-child{border-right:none}
        .sp-stat strong{display:block;font-family:'Playfair Display',serif;font-size:28px;font-weight:900;color:white}
        .sp-stat span{font-size:12px;color:rgba(255,255,255,.8);font-weight:700;text-transform:uppercase;letter-spacing:1px}

        /* MAIN */
        .sp-main{max-width:1300px;margin:0 auto;padding:60px 40px 100px}
        .sp-section-hdr{display:flex;justify-content:space-between;align-items:flex-end;margin-bottom:36px;flex-wrap:wrap;gap:16px}
        .sec-eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:var(--sunrise);margin-bottom:12px}
        .eyebrow-bar{width:28px;height:2.5px;background:linear-gradient(90deg,var(--sunrise),var(--marigold));border-radius:2px;animation:streakIn .8s ease}
        .sp-section-title{font-family:'Playfair Display',serif;font-size:clamp(28px,4vw,42px);font-weight:900;color:var(--dark);line-height:1.08}
        .dist-search-bar{display:flex;align-items:center;background:white;border:2px solid rgba(255,107,53,.18);border-radius:100px;padding:8px 8px 8px 18px;box-shadow:0 4px 16px rgba(0,0,0,.07);gap:8px;transition:border-color .3s}
        .dist-search-bar:focus-within{border-color:var(--sunrise)}
        .dist-search-bar input{border:none;outline:none;font-family:'Nunito',sans-serif;font-size:14px;color:var(--dark);width:200px}
        .dist-search-bar input::placeholder{color:var(--light)}
        .clear-x{background:rgba(0,0,0,.07);border:none;border-radius:100px;width:26px;height:26px;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center;color:var(--mid);transition:all .2s}
        .clear-x:hover{background:var(--sunrise);color:white}

        /* DISTRICTS GRID */
        .districts-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:24px}
        .dist-card{background:white;border-radius:24px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.08);border:2px solid rgba(0,0,0,.04);opacity:0;animation:cardIn .5s ease forwards;text-decoration:none;color:inherit;display:block;transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,border-color .3s}
        .dist-card:hover{transform:translateY(-8px);box-shadow:0 20px 56px rgba(0,0,0,.13);border-color:var(--d-color,var(--sunrise))}
        .dist-card-header{padding:24px 24px 0;display:flex;align-items:flex-start;justify-content:space-between;gap:12px}
        .dist-emoji-big{font-size:44px;animation:bounce 3s ease-in-out infinite}
        .dist-index{font-family:'Playfair Display',serif;font-size:48px;font-weight:900;color:rgba(0,0,0,.05);line-height:1}
        .dist-card-body{padding:14px 24px 24px}
        .dist-name{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:var(--dark);margin-bottom:4px}
        .dist-tagline{font-size:13px;font-weight:700;margin-bottom:12px}
        .dist-meta-row{display:flex;gap:10px;margin-bottom:14px;flex-wrap:wrap}
        .dist-chip{font-size:12px;font-weight:700;padding:4px 12px;border-radius:100px;background:var(--sand);color:var(--mid)}
        .dist-known{font-size:13px;color:var(--mid);line-height:1.6;margin-bottom:16px}
        .dist-places-preview{margin-bottom:18px}
        .dist-places-label{font-size:11px;font-weight:800;color:var(--light);text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;display:block}
        .dist-places-list-mini{display:flex;flex-wrap:wrap;gap:6px}
        .dist-place-tag{background:rgba(0,0,0,.04);border-radius:100px;padding:4px 12px;font-size:12px;font-weight:700;color:var(--mid)}
        .dist-place-tag.more{background:rgba(255,107,53,.08);color:var(--sunrise)}
        .dist-card-footer{padding:16px 24px;border-top:1px solid rgba(0,0,0,.05);display:flex;align-items:center;justify-content:space-between}
        .dist-explore-btn{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border:none;border-radius:12px;padding:10px 20px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;cursor:pointer;transition:transform .2s,box-shadow .2s;text-decoration:none;box-shadow:0 4px 16px rgba(255,107,53,.3)}
        .dist-explore-btn:hover{transform:scale(1.04);box-shadow:0 8px 24px rgba(255,107,53,.5)}
        .dist-search-btn{background:none;border:1.5px solid rgba(255,107,53,.3);border-radius:12px;padding:10px 16px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;color:var(--sunrise);cursor:pointer;transition:all .2s}
        .dist-search-btn:hover{background:rgba(255,107,53,.06)}

        /* EMPTY */
        .empty-state{text-align:center;padding:72px;background:white;border-radius:24px;border:2px dashed rgba(255,107,53,.2)}
        .empty-state span{font-size:52px;display:block;margin-bottom:16px}
        .empty-state h3{font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:var(--dark);margin-bottom:8px}
        .empty-state p{font-size:15px;color:var(--light);margin-bottom:24px}
        .btn-primary{display:inline-flex;align-items:center;background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border:none;border-radius:100px;padding:12px 28px;font-family:'Nunito',sans-serif;font-size:14px;font-weight:800;cursor:pointer}

        @media(max-width:768px){
          .sp-hero-content{padding:40px 20px}
          .sp-stats{padding:16px 20px}
          .sp-main{padding:40px 20px 80px}
          .sp-hero-title{font-size:clamp(38px,10vw,60px)}
        }
      `}</style>

      <div>
        {/* HERO */}
        <div className="sp-hero">
          <img src={state.photo} alt={state.name} className="sp-hero-img" />
          <div className="sp-hero-overlay" />
          <div className="sp-hero-content">
            <div className="sp-breadcrumb">
              <a href="/places">🏠 All Places</a>
              <span>/</span>
              <span style={{ color: 'rgba(255,255,255,.9)' }}>{state.name}</span>
            </div>
            <span className="sp-state-emoji">{state.emoji}</span>
            <h1 className="sp-hero-title">{state.name}</h1>
            <p className="sp-hero-tagline">"{state.tagline}"</p>
            <div className="sp-meta-row">
              <span className="sp-meta-chip">🏛️ Capital: {state.capital}</span>
              <span className="sp-meta-chip">🕐 Best: {state.best_time}</span>
              <span className="sp-meta-chip">📍 {state.total_districts} Districts</span>
            </div>
          </div>
        </div>

        {/* STATS BAR */}
        <div className="sp-stats">
          <div className="sp-stat"><strong>{state.districts.length}</strong><span>Highlighted Districts</span></div>
          <div className="sp-stat"><strong>{state.districts.reduce((a, d) => a + d.places.length, 0)}</strong><span>Must-Visit Places</span></div>
          <div className="sp-stat"><strong>{state.total_districts}</strong><span>Total Districts</span></div>
          <div className="sp-stat"><strong>{state.best_time}</strong><span>Best Season</span></div>
        </div>

        {/* DISTRICTS */}
        <div className="sp-main">
          <div className="sp-section-hdr">
            <div ref={setRef('hdr')} className={`reveal ${visible['hdr'] ? 'vis' : ''}`}>
              <div className="sec-eyebrow"><span className="eyebrow-bar" />Explore</div>
              <h2 className="sp-section-title">Districts of {state.name}</h2>
              <p style={{ fontSize: '15px', color: 'var(--light)', marginTop: '6px' }}>
                {state.known_for}
              </p>
            </div>
            <div className="dist-search-bar">
              <span style={{ fontSize: '16px' }}>🔍</span>
              <input type="text" placeholder="Search districts, places..."
                value={distSearch} onChange={e => setDistSearch(e.target.value)} />
              {distSearch && <button className="clear-x" onClick={() => setDistSearch('')}>✕</button>}
            </div>
          </div>

          {filteredDistricts.length === 0 ? (
            <div className="empty-state">
              <span>🔍</span>
              <h3>No districts found</h3>
              <p>Try searching with different keywords</p>
              <button className="btn-primary" onClick={() => setDistSearch('')}>Show All Districts</button>
            </div>
          ) : (
            <div className="districts-grid">
              {filteredDistricts.map((d, i) => (
                <div key={d.name} className="dist-card"
                  style={{ '--d-color': state.color, animationDelay: `${(i % 6) * .08}s` }}
                  onClick={() => navigate(`/districts/${encodeURIComponent(state.name)}/${encodeURIComponent(d.name)}`)}>
                  <div className="dist-card-header">
                    <span className="dist-emoji-big" style={{ animationDelay: `${i * .2}s` }}>{d.emoji}</span>
                    <span className="dist-index">0{i + 1}</span>
                  </div>
                  <div className="dist-card-body">
                    <h3 className="dist-name">{d.name}</h3>
                    <p className="dist-tagline" style={{ color: state.color }}>{d.tagline}</p>
                    <div className="dist-meta-row">
                      <span className="dist-chip">🕐 {d.best_time}</span>
                      <span className="dist-chip">📍 {d.places.length} places</span>
                    </div>
                    <p className="dist-known">{d.known_for}</p>
                    <div className="dist-places-preview">
                      <span className="dist-places-label">Must-Visit Places</span>
                      <div className="dist-places-list-mini">
                        {d.places.slice(0, 4).map((p, pi) => (
                          <span key={pi} className="dist-place-tag">{p}</span>
                        ))}
                        {d.places.length > 4 && (
                          <span className="dist-place-tag more">+{d.places.length - 4} more</span>
                        )}
                      </div>
                    </div>
                  </div>
                  <div className="dist-card-footer">
                    <Link
                      to={`/districts/${encodeURIComponent(state.name)}/${encodeURIComponent(d.name)}`}
                      className="dist-explore-btn"
                      onClick={e => e.stopPropagation()}>
                      Explore District →
                    </Link>
                    <button className="dist-search-btn"
                      onClick={e => { e.stopPropagation(); navigate(`/places?search=${encodeURIComponent(d.name)}`); }}>
                      🔍 Search Places
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { INDIA_STATES, ALL_SUGGESTIONS } from '../data/indiaData';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BASE = 'http://localhost:5000';

const CAT_ICONS = {
  hidden: '🔮', famous: '⭐', historical: '🏛️',
  nature: '🌿', religious: '🛕', adventure: '⛰️'
};
const CAT_COLORS = {
  hidden: '#9b59b6', famous: '#f39c12', historical: '#e67e22',
  nature: '#27ae60', religious: '#e74c3c', adventure: '#2980b9'
};
const CAT_GRADS = {
  hidden: 'linear-gradient(135deg,#9b59b6,#c39bd3)',
  famous: 'linear-gradient(135deg,#f39c12,#fad390)',
  historical: 'linear-gradient(135deg,#e67e22,#f0a500)',
  nature: 'linear-gradient(135deg,#27ae60,#55efc4)',
  religious: 'linear-gradient(135deg,#e74c3c,#ff7675)',
  adventure: 'linear-gradient(135deg,#2980b9,#74b9ff)',
};

export default function PlacesPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [viewMode, setViewMode] = useState('grid');
  const [mapPlace, setMapPlace] = useState(null);
  const [activeState, setActiveState] = useState(null);
  const [stateSearch, setStateSearch] = useState('');
  const [heroPhase, setHeroPhase] = useState(0);
  const [visible, setVisible] = useState({});
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const refs = useRef({});
  const searchRef = useRef(null);

  const HERO_THEMES = [
    { bg: 'linear-gradient(160deg,#FFF8F0 0%,#FFE8CC 35%,#FFD4E8 70%,#E8D4FF 100%)', accent: '#FF6B35' },
    { bg: 'linear-gradient(160deg,#E8F5E9 0%,#C8E6C9 35%,#FFF9C4 70%,#E8F5E9 100%)', accent: '#27AE60' },
    { bg: 'linear-gradient(160deg,#E3F2FD 0%,#BBDEFB 35%,#E8EAF6 70%,#FFF3E0 100%)', accent: '#2980B9' },
    { bg: 'linear-gradient(160deg,#FCE4EC 0%,#FFD4E8 35%,#FFF9C4 70%,#FFF8F0 100%)', accent: '#E91E8C' },
  ];

  useEffect(() => {
    const t = setInterval(() => setHeroPhase(p => (p + 1) % HERO_THEMES.length), 4500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setVisible(v => ({ ...v, [e.target.dataset.id]: true })); });
    }, { threshold: 0.1 });
    Object.values(refs.current).forEach(el => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const setRef = id => el => { if (el) { el.dataset.id = id; refs.current[id] = el; } };

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (category) params.set('category', category);
    axios.get(`${API}/places?${params}`)
      .then(r => { setPlaces(r.data); if (r.data.length > 0) setMapPlace(r.data[0]); })
      .catch(() => setPlaces([]))
      .finally(() => setLoading(false));
  }, [search, category]);

  // Dynamic suggestions from search input
  useEffect(() => {
    if (!searchInput.trim()) { setSuggestions([]); return; }
    const q = searchInput.toLowerCase();
    const matched = [];
    // Match from ALL_SUGGESTIONS
    ALL_SUGGESTIONS.forEach(s => {
      if (s.name.toLowerCase().includes(q) || s.state.toLowerCase().includes(q) || s.desc.toLowerCase().includes(q)) {
        matched.push({ ...s, type: 'place' });
      }
    });
    // Match state names
    INDIA_STATES.forEach(st => {
      if (st.name.toLowerCase().includes(q) || st.known_for.toLowerCase().includes(q)) {
        matched.push({ name: st.name, state: 'State', emoji: st.emoji, desc: st.known_for, type: 'state' });
      }
      // Match district names within states
      st.districts.forEach(d => {
        if (d.name.toLowerCase().includes(q) || d.known_for.toLowerCase().includes(q)) {
          matched.push({ name: d.name, state: st.name, emoji: d.emoji, desc: d.known_for, type: 'district' });
        }
      });
    });
    // Deduplicate
    const unique = matched.filter((v, i, a) => a.findIndex(t => t.name === v.name) === i);
    setSuggestions(unique.slice(0, 8));
  }, [searchInput]);

  const handleSearch = e => { e.preventDefault(); setSearch(searchInput); setShowSuggestions(false); };
  const clearFilters = () => { setSearch(''); setSearchInput(''); setCategory(''); };
  const imgUrl = img => img?.startsWith('/uploads') ? `${BASE}${img}` : img;
  const isFiltered = search || category;

  const filteredStates = INDIA_STATES.filter(s =>
    s.name.toLowerCase().includes(stateSearch.toLowerCase()) ||
    s.known_for.toLowerCase().includes(stateSearch.toLowerCase()) ||
    s.districts.some(d => d.name.toLowerCase().includes(stateSearch.toLowerCase()) ||
      d.places.some(p => p.toLowerCase().includes(stateSearch.toLowerCase())))
  );

  const theme = HERO_THEMES[heroPhase];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Nunito:wght@300;400;600;700;800&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
        :root{
          --sunrise:#FF6B35;--marigold:#F7931E;--rose:#E91E8C;
          --teal:#009688;--indigo:#3F51B5;
          --cream:#FFF8F0;--sand:#FFF3E0;--warm:#FFFDF9;
          --dark:#2D1B00;--mid:#6B4226;--light:#A0826D;
        }
        body{font-family:'Nunito',sans-serif;background:var(--warm);color:var(--dark);overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--sand)}
        ::-webkit-scrollbar-thumb{background:linear-gradient(var(--sunrise),var(--rose));border-radius:3px}
        @keyframes float{0%,100%{transform:translateY(0) rotate(0)}50%{transform:translateY(-20px) rotate(5deg)}}
        @keyframes floatSlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
        @keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}66%{border-radius:50% 30% 60% 40%/40% 70% 30% 60%}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes spinR{from{transform:rotate(360deg)}to{transform:rotate(0)}}
        @keyframes shimmerTxt{0%{background-position:0% 50%}100%{background-position:300% 50%}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}
        @keyframes cardIn{from{opacity:0;transform:perspective(600px) rotateY(-10deg) translateY(20px)}to{opacity:1;transform:perspective(600px) rotateY(0) translateY(0)}}
        @keyframes pulseGlow{0%,100%{box-shadow:0 0 16px rgba(255,107,53,.28)}50%{box-shadow:0 0 40px rgba(255,107,53,.62)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes shimmer{0%{background-position:-200% center}100%{background-position:200% center}}
        @keyframes dotPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.8);opacity:.5}}
        @keyframes streakIn{from{width:0}to{width:28px}}
        @keyframes distIn{from{opacity:0;transform:translateY(16px) scale(.97)}to{opacity:1;transform:translateY(0) scale(1)}}
        @keyframes slideDown{from{opacity:0;transform:translateY(-10px)}to{opacity:1;transform:translateY(0)}}
        @keyframes sugIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:translateY(0)}}

        .reveal{opacity:0}.reveal.vis{animation:fadeUp .7s ease forwards}
        .reveal-s{opacity:0}.reveal-s.vis{animation:scaleIn .65s cubic-bezier(.34,1.56,.64,1) forwards}
        .pp-page{min-height:100vh;background:var(--warm)}

        /* HERO */
        .pp-hero{min-height:88vh;display:flex;align-items:center;justify-content:center;position:relative;overflow:hidden;padding:80px 40px;transition:background 1.2s ease}
        .pp-blob{position:absolute;filter:blur(52px);opacity:.38;animation:blob 12s ease-in-out infinite,floatSlow 8s ease-in-out infinite}
        .pb1{width:500px;height:500px;top:-130px;left:-90px}
        .pb2{width:380px;height:380px;bottom:0;right:-80px;animation-delay:-4s}
        .pb3{width:260px;height:260px;top:35%;left:48%;animation-delay:-7s}
        .pp-ring{position:absolute;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%)}
        .pr1{width:620px;height:620px;border:2px solid rgba(255,107,53,.12);animation:spin 22s linear infinite}
        .pr2{width:440px;height:440px;border:2px solid rgba(233,30,140,.09);animation:spinR 16s linear infinite}
        .pr3{width:280px;height:280px;border:2px solid rgba(247,147,30,.15);animation:spin 10s linear infinite}
        .pp-particle{position:absolute;border-radius:50%;animation:float 5s ease-in-out infinite}
        .hero-inner{position:relative;z-index:2;text-align:center;max-width:860px;margin:0 auto}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.78);backdrop-filter:blur(14px);border:1.5px solid rgba(255,107,53,.3);border-radius:100px;padding:8px 22px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:var(--sunrise);margin-bottom:22px;animation:fadeUp .5s ease .1s both,pulseGlow 3s ease-in-out infinite}
        .badge-pulse{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--sunrise);animation:dotPulse 1.5s ease-in-out infinite}
        .hero-h1{font-family:'Playfair Display',serif;font-size:clamp(52px,9.5vw,112px);font-weight:900;line-height:.92;color:var(--dark);margin-bottom:14px;animation:fadeUp .6s ease .3s both}
        .hero-h1 .shimmer{background:linear-gradient(90deg,var(--sunrise),var(--marigold),var(--rose),var(--indigo),var(--teal),var(--sunrise));background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmerTxt 4s linear infinite}
        .hero-sub{font-size:18px;color:var(--mid);line-height:1.8;max-width:560px;margin:0 auto 36px;font-weight:400;animation:fadeUp .6s ease .5s both}

        /* SEARCH WITH SUGGESTIONS */
        .search-wrapper{position:relative;max-width:600px;margin:0 auto 28px;animation:fadeUp .6s ease .7s both}
        .pp-search{display:flex;align-items:center;background:rgba(255,255,255,.9);backdrop-filter:blur(20px);border:2px solid rgba(255,107,53,.2);border-radius:100px;padding:6px 6px 6px 24px;box-shadow:0 8px 36px rgba(255,107,53,.14);transition:border-color .3s,box-shadow .3s,transform .2s}
        .pp-search:focus-within{border-color:var(--sunrise);box-shadow:0 8px 48px rgba(255,107,53,.3);transform:scale(1.01);border-radius:24px 24px 0 0}
        .pp-search input{flex:1;background:none;border:none;outline:none;font-family:'Nunito',sans-serif;font-size:16px;color:var(--dark);padding:12px 14px}
        .pp-search input::placeholder{color:var(--light)}
        .pp-search-btn{background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border:none;border-radius:100px;padding:13px 28px;font-family:'Nunito',sans-serif;font-size:15px;font-weight:800;cursor:pointer;box-shadow:0 4px 18px rgba(255,107,53,.4);transition:transform .2s,box-shadow .2s}
        .pp-search-btn:hover{transform:scale(1.05);box-shadow:0 8px 28px rgba(255,107,53,.58)}
        .sug-dropdown{position:absolute;top:100%;left:0;right:0;background:white;border:2px solid rgba(255,107,53,.25);border-top:none;border-radius:0 0 20px 20px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,.12);z-index:999;animation:sugIn .2s ease}
        .sug-item{display:flex;align-items:center;gap:12px;padding:12px 20px;cursor:pointer;transition:background .15s;border-bottom:1px solid rgba(0,0,0,.04)}
        .sug-item:last-child{border-bottom:none}
        .sug-item:hover{background:linear-gradient(135deg,rgba(255,107,53,.06),rgba(247,147,30,.04))}
        .sug-emoji{font-size:20px;flex-shrink:0;width:32px;text-align:center}
        .sug-text{flex:1;min-width:0}
        .sug-name{font-size:14px;font-weight:700;color:var(--dark);display:block}
        .sug-meta{font-size:12px;color:var(--light);font-weight:600}
        .sug-type-badge{font-size:11px;font-weight:800;padding:2px 10px;border-radius:100px;flex-shrink:0}
        .type-place{background:rgba(255,107,53,.1);color:var(--sunrise)}
        .type-state{background:rgba(39,174,96,.12);color:#27ae60}
        .type-district{background:rgba(41,128,185,.12);color:#2980b9}

        .hero-stats-row{display:inline-flex;gap:0;background:rgba(255,255,255,.78);backdrop-filter:blur(16px);border:1.5px solid rgba(255,107,53,.18);border-radius:18px;overflow:hidden;box-shadow:0 6px 28px rgba(255,107,53,.1);animation:fadeUp .6s ease .9s both}
        .hs-chip{padding:14px 22px;font-size:13px;font-weight:700;color:var(--mid);border-right:1px solid rgba(255,107,53,.12)}
        .hs-chip:last-child{border-right:none}
        .scroll-ind{position:absolute;bottom:28px;left:50%;transform:translateX(-50%);z-index:2;display:flex;flex-direction:column;align-items:center;gap:5px;font-size:11px;color:var(--light);letter-spacing:2px;text-transform:uppercase;animation:bounce 2.5s ease-in-out infinite}
        .pp-wave{display:block;width:100%;margin-bottom:-2px}

        /* STATES SECTION */
        .states-section-bg{background:linear-gradient(180deg,var(--warm),var(--sand));padding:72px 0 80px}
        .states-section-inner{max-width:1300px;margin:0 auto;padding:0 40px}
        .states-header{display:flex;justify-content:space-between;align-items:flex-end;flex-wrap:wrap;gap:16px;margin-bottom:36px}
        .state-search-bar{display:flex;align-items:center;background:white;border:2px solid rgba(255,107,53,.18);border-radius:100px;padding:8px 8px 8px 18px;box-shadow:0 4px 18px rgba(0,0,0,.07);transition:border-color .3s,box-shadow .3s;gap:8px}
        .state-search-bar:focus-within{border-color:var(--sunrise);box-shadow:0 4px 24px rgba(255,107,53,.2)}
        .state-search-bar input{border:none;outline:none;font-family:'Nunito',sans-serif;font-size:14px;color:var(--dark);width:200px}
        .state-search-bar input::placeholder{color:var(--light)}
        .state-search-clear{background:rgba(0,0,0,.07);border:none;border-radius:100px;width:26px;height:26px;cursor:pointer;font-size:12px;display:flex;align-items:center;justify-content:center;transition:background .2s;color:var(--mid)}
        .state-search-clear:hover{background:var(--sunrise);color:white}

        .states-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px}
        .state-card{background:white;border-radius:24px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,.08);cursor:pointer;border:2px solid transparent;transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,border-color .3s;opacity:0;animation:distIn .5s ease forwards}
        .state-card.active{border-color:var(--sunrise);box-shadow:0 16px 56px rgba(255,107,53,.22)}
        .state-card:hover:not(.active){transform:translateY(-6px);box-shadow:0 16px 48px rgba(0,0,0,.13)}
        .state-img-wrap{height:170px;position:relative;overflow:hidden}
        .state-img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
        .state-card:hover .state-img,.state-card.active .state-img{transform:scale(1.06)}
        .state-overlay{position:absolute;inset:0;background:linear-gradient(to bottom,transparent 30%,rgba(0,0,0,.58))}
        .state-emoji-badge{position:absolute;top:12px;left:12px;background:rgba(255,255,255,.9);backdrop-filter:blur(8px);border-radius:10px;padding:5px 10px;font-size:20px}
        .state-title-overlay{position:absolute;bottom:12px;left:14px;right:14px}
        .state-title-overlay h3{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:white;margin-bottom:2px}
        .state-title-overlay p{font-size:12px;color:rgba(255,255,255,.82);font-weight:600}
        .state-body{padding:14px 16px 16px}
        .state-meta{display:flex;justify-content:space-between;align-items:center;margin-bottom:8px}
        .state-time{font-size:12px;font-weight:700;color:var(--light);background:var(--sand);border-radius:100px;padding:3px 10px}
        .state-dist-count{font-size:12px;font-weight:800;color:var(--sunrise)}
        .state-known{font-size:13px;color:var(--mid);line-height:1.5}

        /* EXPANDED STATE — DISTRICTS */
        .state-expanded{background:linear-gradient(135deg,#FFF8F0,#FFE8CC);border-top:2px solid rgba(255,107,53,.15);padding:20px;animation:slideDown .3s ease}
        .state-exp-hdr{display:flex;align-items:center;justify-content:space-between;margin-bottom:16px}
        .exp-hdr-left{display:flex;align-items:center;gap:10px}
        .exp-emoji{font-size:28px;animation:bounce 3s ease-in-out infinite}
        .exp-hdr-left h4{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--dark)}
        .exp-hdr-left p{font-size:12px;color:var(--light);font-weight:600}
        .state-close{background:rgba(0,0,0,.08);border:none;border-radius:50%;width:30px;height:30px;cursor:pointer;font-size:14px;color:var(--mid);transition:all .2s;display:flex;align-items:center;justify-content:center}
        .state-close:hover{background:var(--sunrise);color:white;transform:rotate(90deg)}
        .exp-districts-label{font-size:11px;font-weight:800;color:var(--light);text-transform:uppercase;letter-spacing:1px;margin-bottom:12px;display:block}
        .districts-mini-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px}
        .dist-mini-card{background:white;border-radius:12px;padding:10px 12px;border:1.5px solid rgba(0,0,0,.06);cursor:pointer;transition:all .2s;display:flex;align-items:center;gap:8px}
        .dist-mini-card:hover{border-color:var(--s-color,var(--sunrise));transform:translateX(2px);box-shadow:0 4px 16px rgba(0,0,0,.08)}
        .dist-mini-emoji{font-size:18px;flex-shrink:0}
        .dist-mini-info{flex:1;min-width:0}
        .dist-mini-name{font-size:13px;font-weight:700;color:var(--dark);display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .dist-mini-tagline{font-size:11px;color:var(--light);font-weight:600}
        .dist-mini-arrow{font-size:12px;color:var(--light);flex-shrink:0}
        .dist-mini-card:hover .dist-mini-arrow{color:var(--s-color,var(--sunrise))}
        .view-all-districts-btn{display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border:none;border-radius:12px;padding:12px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;cursor:pointer;margin-top:12px;width:100%;transition:opacity .2s}
        .view-all-districts-btn:hover{opacity:.9}

        /* SEC EYEBROW */
        .sec-eyebrow{display:inline-flex;align-items:center;gap:10px;font-size:12px;font-weight:800;letter-spacing:3px;text-transform:uppercase;color:var(--sunrise);margin-bottom:14px}
        .eyebrow-bar{width:28px;height:2.5px;background:linear-gradient(90deg,var(--sunrise),var(--marigold));border-radius:2px;animation:streakIn .8s ease}
        .sec-title{font-family:'Playfair Display',serif;font-size:clamp(32px,5vw,52px);font-weight:900;color:var(--dark);line-height:1.06;margin-bottom:14px}
        .sec-sub{font-size:16px;color:var(--light);line-height:1.7}

        /* TRENDING */
        .trending-wrap{padding:72px 40px;max-width:1200px;margin:0 auto}
        .trending-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-top:36px}
        .trending-card{background:white;border-radius:18px;padding:18px;border:2px solid rgba(0,0,0,.05);display:flex;align-items:center;gap:14px;cursor:pointer;box-shadow:0 3px 16px rgba(0,0,0,.07);transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,border-color .3s;opacity:0;animation:cardIn .5s ease forwards}
        .trending-card:hover{transform:translateY(-5px) scale(1.01);border-color:var(--sunrise);box-shadow:0 14px 40px rgba(255,107,53,.18)}
        .trending-emoji-wrap{width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:24px;background:linear-gradient(135deg,var(--sand),var(--cream));flex-shrink:0;animation:bounce 3s ease-in-out infinite}
        .trending-text strong{display:block;font-family:'Playfair Display',serif;font-size:15px;font-weight:700;color:var(--dark);margin-bottom:2px}
        .trending-text span{display:block;font-size:12px;color:var(--light);font-weight:600;margin-bottom:2px}
        .trending-text em{display:block;font-size:12px;color:var(--sunrise);font-style:normal;font-weight:700}

        /* FILTERS */
        .filters-bar{position:sticky;top:0;z-index:100;background:rgba(255,253,249,.94);backdrop-filter:blur(18px);border-bottom:1.5px solid rgba(255,107,53,.12);padding:14px 40px;box-shadow:0 4px 20px rgba(0,0,0,.07)}
        .filters-inner{max-width:1200px;margin:0 auto;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}
        .cat-row{display:flex;gap:8px;flex-wrap:wrap}
        .cat-btn{display:flex;align-items:center;gap:6px;padding:8px 16px;border-radius:100px;border:2px solid rgba(0,0,0,.08);background:white;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;color:var(--mid);cursor:pointer;transition:all .22s}
        .cat-btn:hover{border-color:var(--sunrise);color:var(--sunrise)}
        .cat-btn.all-active{background:linear-gradient(135deg,var(--sunrise),var(--marigold));border-color:transparent;color:white;box-shadow:0 4px 18px rgba(255,107,53,.4)}
        .cat-btn.cat-active{color:white;border-color:transparent;box-shadow:0 4px 16px rgba(0,0,0,.2)}
        .view-switch{display:flex;gap:6px;background:rgba(0,0,0,.05);border-radius:12px;padding:4px}
        .vsw{background:none;border:none;border-radius:9px;padding:7px 14px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;color:var(--mid);cursor:pointer;transition:all .2s}
        .vsw.on{background:white;color:var(--sunrise);box-shadow:0 2px 10px rgba(0,0,0,.1)}

        /* RESULTS */
        .pp-body{padding:32px 40px 72px;max-width:1200px;margin:0 auto}
        .results-bar{display:flex;justify-content:space-between;align-items:center;margin-bottom:28px;background:white;border-radius:14px;padding:14px 20px;box-shadow:0 2px 12px rgba(0,0,0,.06)}
        .results-bar p{font-size:14px;color:var(--mid);font-weight:600}
        .results-bar em{color:var(--sunrise);font-style:normal}
        .clear-btn{background:rgba(255,107,53,.1);border:1.5px solid rgba(255,107,53,.25);border-radius:100px;padding:6px 16px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;color:var(--sunrise);cursor:pointer;transition:all .2s}
        .clear-btn:hover{background:var(--sunrise);color:white}
        .places-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(300px,1fr));gap:22px}
        .pcard{background:white;border-radius:22px;overflow:hidden;text-decoration:none;color:inherit;box-shadow:0 4px 20px rgba(0,0,0,.08);border:2px solid rgba(0,0,0,.04);transition:transform .35s cubic-bezier(.34,1.56,.64,1),box-shadow .35s;display:block;opacity:0;animation:cardIn .5s ease forwards}
        .pcard:hover{transform:translateY(-9px) scale(1.01);box-shadow:0 22px 56px rgba(0,0,0,.14)}
        .pcard-img-wrap{height:188px;position:relative;overflow:hidden}
        .pcard-img{width:100%;height:100%;object-fit:cover;transition:transform .4s ease}
        .pcard:hover .pcard-img{transform:scale(1.07)}
        .pcard-no-img{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:60px}
        .pcard-badges{position:absolute;top:12px;left:12px;right:12px;display:flex;justify-content:space-between;z-index:1}
        .pcard-cat-badge{color:white;font-size:11px;font-weight:800;border-radius:100px;padding:4px 12px;text-transform:uppercase;letter-spacing:.5px}
        .pcard-fee-badge{background:rgba(255,255,255,.92);backdrop-filter:blur(8px);font-size:11px;font-weight:800;border-radius:100px;padding:4px 12px;color:var(--dark)}
        .pcard-fee-badge.free{color:var(--teal)}
        .pcard-body{padding:18px 20px 20px}
        .pcard-name{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--dark);margin-bottom:4px}
        .pcard-loc{font-size:12px;color:var(--light);font-weight:700;margin-bottom:10px}
        .pcard-desc{font-size:13px;color:var(--mid);line-height:1.6;margin-bottom:8px}
        .pcard-hist-snip{display:flex;gap:6px;background:linear-gradient(135deg,#FFF8F0,#FFE8CC);border-radius:10px;padding:8px 10px;margin-bottom:10px;border:1px solid rgba(255,107,53,.12)}
        .pcard-hist-snip p{font-size:12px;color:var(--mid);line-height:1.5;font-style:italic}
        .act-tags{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}
        .act-tag{background:rgba(0,0,0,.04);border-radius:100px;padding:3px 10px;font-size:11px;font-weight:700;color:var(--mid)}
        .act-tag.more{background:rgba(255,107,53,.08);color:var(--sunrise)}
        .pcard-footer{display:flex;justify-content:space-between;align-items:center;padding-top:12px;border-top:1px solid rgba(0,0,0,.05)}
        .pcard-stars{color:var(--marigold);font-size:13px;letter-spacing:1px}
        .pcard-rating{font-size:13px;font-weight:800;color:var(--dark);margin-left:4px}
        .pcard-revs{font-size:12px;color:var(--light);font-weight:600}

        /* MAP */
        .map-layout{display:grid;grid-template-columns:320px 1fr;gap:20px;height:580px}
        .map-sidebar{background:white;border-radius:20px;overflow:hidden;border:1.5px solid rgba(255,107,53,.12);box-shadow:0 4px 20px rgba(0,0,0,.08);display:flex;flex-direction:column}
        .map-sidebar h3{padding:16px 18px;font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--dark);border-bottom:1px solid rgba(0,0,0,.06);background:linear-gradient(135deg,#FFF8F0,#FFE8CC)}
        .map-list{overflow-y:auto;flex:1}
        .map-list::-webkit-scrollbar{width:3px}.map-list::-webkit-scrollbar-thumb{background:var(--sunrise);border-radius:2px}
        .mli{display:flex;gap:12px;padding:13px 16px;border-bottom:1px solid rgba(0,0,0,.05);cursor:pointer;transition:background .2s}
        .mli:hover{background:rgba(255,107,53,.05)}
        .mli.sel{background:linear-gradient(135deg,rgba(255,107,53,.08),rgba(247,147,30,.05))}
        .mli-thumb{width:52px;height:52px;border-radius:10px;overflow:hidden;flex-shrink:0}
        .mli-thumb img{width:100%;height:100%;object-fit:cover}
        .mli-no-img{width:100%;height:100%;display:flex;align-items:center;justify-content:center;font-size:22px}
        .mli-info{flex:1;min-width:0}
        .mli-info strong{display:block;font-size:14px;font-weight:700;color:var(--dark);margin-bottom:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .mli-info span{display:block;font-size:12px;color:var(--light);font-weight:600}
        .mli-cat{font-size:11px;font-weight:700;margin-top:2px}
        .map-panel{background:white;border-radius:20px;overflow:hidden;border:1.5px solid rgba(255,107,53,.12);box-shadow:0 4px 20px rgba(0,0,0,.08);display:flex;flex-direction:column}
        .mph{padding:16px 20px;border-bottom:1px solid rgba(0,0,0,.06);display:flex;align-items:center;justify-content:space-between;background:linear-gradient(135deg,#FFF8F0,#FFE8CC);gap:16px}
        .mph-info{display:flex;gap:14px;align-items:center}
        .mph-thumb{width:60px;height:60px;border-radius:14px;object-fit:cover;box-shadow:0 3px 12px rgba(0,0,0,.15)}
        .mph-info h3{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--dark)}
        .mph-info p{font-size:13px;color:var(--light);font-weight:600;margin-bottom:6px}
        .mph-tags{display:flex;gap:8px;flex-wrap:wrap}
        .mph-tag{font-size:11px;font-weight:800;padding:3px 11px;border-radius:100px;background:rgba(0,0,0,.06)}
        .mph-btn{display:inline-flex;align-items:center;background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;text-decoration:none;border-radius:12px;padding:10px 20px;font-size:13px;font-weight:800;white-space:nowrap;transition:transform .2s;box-shadow:0 4px 16px rgba(255,107,53,.38)}
        .mph-btn:hover{transform:scale(1.04)}
        .map-frame{flex:1;overflow:hidden}
        .map-frame iframe{width:100%;height:100%;border:none}
        .map-no-coords{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;background:linear-gradient(135deg,var(--sand),var(--cream))}
        .map-no-coords span{font-size:52px;animation:bounce 3s ease-in-out infinite}
        .map-no-coords h3{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:var(--dark)}
        .map-no-coords p{font-size:15px;color:var(--light);font-weight:600}

        /* EMPTY / LOADING */
        .pp-loading{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px;gap:18px}
        .load-spin{width:48px;height:48px;border:4px solid rgba(255,107,53,.15);border-top-color:var(--sunrise);border-radius:50%;animation:spin .8s linear infinite}
        .load-txt{font-size:15px;color:var(--light);font-weight:700;background:linear-gradient(90deg,var(--sunrise),var(--rose),var(--sunrise));background-size:300%;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:shimmerTxt 2s linear infinite}
        .pp-empty{text-align:center;padding:72px 20px;background:white;border-radius:24px;border:2px dashed rgba(255,107,53,.2)}
        .pp-empty span{font-size:52px;display:block;margin-bottom:14px;animation:bounce 2.5s ease-in-out infinite}
        .pp-empty h3{font-family:'Playfair Display',serif;font-size:26px;font-weight:700;color:var(--dark);margin-bottom:8px}
        .pp-empty p{font-size:15px;color:var(--light);margin-bottom:24px}
        .no-state{text-align:center;padding:48px;background:white;border-radius:20px;border:2px dashed rgba(255,107,53,.2)}
        .btn-primary{display:inline-flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border:none;border-radius:100px;padding:12px 28px;font-family:'Nunito',sans-serif;font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 5px 20px rgba(255,107,53,.38);transition:transform .2s,box-shadow .2s}
        .btn-primary:hover{transform:scale(1.04);box-shadow:0 9px 28px rgba(255,107,53,.54)}

        @media(max-width:900px){
          .pp-body,.trending-wrap{padding-left:20px;padding-right:20px}
          .states-section-inner{padding:0 20px}
          .filters-bar{padding:12px 20px}
          .trending-grid{grid-template-columns:repeat(2,1fr)}
          .map-layout{grid-template-columns:1fr;height:auto}
          .map-sidebar{height:280px}
          .map-panel{height:440px}
          .districts-mini-grid{grid-template-columns:1fr}
          .hero-h1{font-size:clamp(44px,10vw,80px)}
        }
      `}</style>

      <div className="pp-page">

        {/* HERO */}
        <div className="pp-hero" style={{ background: theme.bg }}>
          <div className="pp-blob pb1" style={{ background: `radial-gradient(${theme.accent},#F7931E)` }} />
          <div className="pp-blob pb2" style={{ background: 'radial-gradient(#E91E8C,#FF6B35)' }} />
          <div className="pp-blob pb3" style={{ background: 'radial-gradient(#9C27B0,#3F51B5)' }} />
          <div className="pp-ring pr1" /><div className="pp-ring pr2" /><div className="pp-ring pr3" />
          {[...Array(12)].map((_, i) => (
            <div key={i} className="pp-particle" style={{
              width: `${6 + (i % 3) * 5}px`, height: `${6 + (i % 3) * 5}px`,
              left: `${(i * 8 + 5) % 90}%`, top: `${(i * 12 + 8) % 80}%`,
              background: ['#FF6B35','#F7931E','#F5C518','#E91E8C','#3F51B5','#009688'][i % 6],
              opacity: .2, animationDelay: `${i * .45}s`, animationDuration: `${5 + i % 3}s`,
            }} />
          ))}
          <div className="hero-inner">
            <div className="hero-eyebrow">
              <span className="badge-pulse" />
              🗺️ Explore Incredible India — All 28 States + UTs
            </div>
            <h1 className="hero-h1">
              Discover<br /><span className="shimmer">Incredible India</span>
            </h1>
            <p className="hero-sub">
              From misty Himalayan peaks to tropical beaches — every state holds a universe of wonders.<br />
              Explore 500+ places across all of India's extraordinary states and districts.
            </p>

            <div className="search-wrapper" ref={searchRef}>
              <form className="pp-search" onSubmit={handleSearch}>
                <span style={{ fontSize: '18px', flexShrink: 0 }}>🔍</span>
                <input
                  type="text"
                  placeholder="Search Kerala, Jaipur, Hampi, temples, beaches, forts..."
                  value={searchInput}
                  onChange={e => { setSearchInput(e.target.value); setShowSuggestions(true); }}
                  onFocus={() => setShowSuggestions(true)}
                  onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                />
                <button type="submit" className="pp-search-btn">Search →</button>
              </form>
              {showSuggestions && suggestions.length > 0 && (
                <div className="sug-dropdown">
                  {suggestions.map((s, i) => (
                    <div key={i} className="sug-item" onMouseDown={() => {
                      setSearchInput(s.name);
                      if (s.type === 'state') {
                        const found = INDIA_STATES.find(st => st.name === s.name);
                        if (found) setActiveState(found);
                        setTimeout(() => document.querySelector('.states-section-bg')?.scrollIntoView({ behavior: 'smooth' }), 100);
                      } else if (s.type === 'district') {
                        navigate(`/districts/${encodeURIComponent(s.state)}/${encodeURIComponent(s.name)}`);
                      } else {
                        setSearch(s.name); setShowSuggestions(false);
                      }
                    }}>
                      <span className="sug-emoji">{s.emoji}</span>
                      <div className="sug-text">
                        <span className="sug-name">{s.name}</span>
                        <span className="sug-meta">{s.state} · {s.desc}</span>
                      </div>
                      <span className={`sug-type-badge type-${s.type}`}>{s.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="hero-stats-row">
              {['🏛️ 28+ States','📍 700+ Places','🏆 40 UNESCO Sites','🌿 6 Categories'].map(s => (
                <span key={s} className="hs-chip">{s}</span>
              ))}
            </div>
          </div>
          <div className="scroll-ind"><span style={{ fontSize: '10px' }}>scroll</span><span>↓</span></div>
        </div>

        <svg className="pp-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" style={{ background: 'var(--warm)' }}>
          <path fill="var(--warm)" d="M0,0 C360,60 1080,0 1440,40 L1440,0 Z" />
        </svg>

        {/* ALL INDIA STATES */}
        <div className="states-section-bg">
          <div className="states-section-inner">
            <div className="states-header">
              <div ref={setRef('sh')} className={`reveal ${visible['sh'] ? 'vis' : ''}`}>
                <div className="sec-eyebrow"><span className="eyebrow-bar" />All of India</div>
                <h2 className="sec-title">Explore All States</h2>
                <p className="sec-sub">Click any state to see its districts and must-visit places</p>
              </div>
              <div className="state-search-bar">
                <span style={{ fontSize: '16px' }}>🔍</span>
                <input type="text" placeholder="Filter states, districts..."
                  value={stateSearch} onChange={e => setStateSearch(e.target.value)} />
                {stateSearch && <button className="state-search-clear" onClick={() => setStateSearch('')}>✕</button>}
              </div>
            </div>

            <div className="states-grid">
              {filteredStates.map((state, i) => (
                <div key={state.name}
                  className={`state-card ${activeState?.name === state.name ? 'active' : ''}`}
                  style={{ '--s-color': state.color, animationDelay: `${(i % 8) * .06}s` }}
                  onClick={() => setActiveState(activeState?.name === state.name ? null : state)}>
                  <div className="state-img-wrap">
                    <img src={state.photo} alt={state.name} className="state-img" loading="lazy" />
                    <div className="state-overlay" />
                    <div className="state-emoji-badge">{state.emoji}</div>
                    <div className="state-title-overlay">
                      <h3>{state.name}</h3>
                      <p>{state.tagline}</p>
                    </div>
                  </div>
                  <div className="state-body">
                    <div className="state-meta">
                      <span className="state-time">🕐 {state.best_time}</span>
                      <span className="state-dist-count">{state.total_districts} districts</span>
                    </div>
                    <p className="state-known">{state.known_for}</p>
                  </div>

                  {activeState?.name === state.name && (
                    <div className="state-expanded" onClick={e => e.stopPropagation()}>
                      <div className="state-exp-hdr">
                        <div className="exp-hdr-left">
                          <span className="exp-emoji">{state.emoji}</span>
                          <div><h4>{state.name}</h4><p>{state.tagline} · Capital: {state.capital}</p></div>
                        </div>
                        <button className="state-close" onClick={() => setActiveState(null)}>✕</button>
                      </div>
                      <span className="exp-districts-label">📍 Districts — Click to Explore</span>
                      <div className="districts-mini-grid">
                        {state.districts.map((d, di) => (
                          <div key={di} className="dist-mini-card"
                            style={{ '--s-color': state.color }}
                            onClick={() => navigate(`/districts/${encodeURIComponent(state.name)}/${encodeURIComponent(d.name)}`)}>
                            <span className="dist-mini-emoji">{d.emoji}</span>
                            <div className="dist-mini-info">
                              <span className="dist-mini-name">{d.name}</span>
                              <span className="dist-mini-tagline">{d.tagline}</span>
                            </div>
                            <span className="dist-mini-arrow">→</span>
                          </div>
                        ))}
                      </div>
                      <button className="view-all-districts-btn"
                        onClick={() => navigate(`/states/${encodeURIComponent(state.name)}`)}>
                        View All {state.total_districts} Districts of {state.name} →
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {filteredStates.length === 0 && (
              <div className="no-state">
                <span style={{ fontSize: '40px', display: 'block', marginBottom: '12px' }}>🔍</span>
                <p style={{ fontSize: '15px', color: 'var(--mid)', marginBottom: '18px', fontWeight: 600 }}>
                  No states found for "<strong>{stateSearch}</strong>"
                </p>
                <button className="btn-primary" onClick={() => setStateSearch('')}>Clear Filter</button>
              </div>
            )}
          </div>
        </div>

        {/* TRENDING */}
        {!isFiltered && (
          <div className="trending-wrap">
            <div ref={setRef('tr')} className={`reveal ${visible['tr'] ? 'vis' : ''}`}>
              <div className="sec-eyebrow"><span className="eyebrow-bar" />Trending</div>
              <h2 className="sec-title">🔥 Right Now Across India</h2>
              <p className="sec-sub">Most explored destinations this season</p>
            </div>
            <div className="trending-grid">
              {ALL_SUGGESTIONS.slice(0, 8).map((s, i) => (
                <button key={s.name} className="trending-card" style={{ animationDelay: `${i * .07}s` }}
                  onClick={() => { setSearchInput(s.name); setSearch(s.name); }}>
                  <div className="trending-emoji-wrap" style={{ animationDelay: `${i * .3}s` }}>{s.emoji}</div>
                  <div className="trending-text">
                    <strong>{s.name}</strong>
                    <span>{s.state}</span>
                    <em>{s.desc}</em>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* STICKY FILTERS */}
        <div className="filters-bar">
          <div className="filters-inner">
            <div className="cat-row">
              <button className={`cat-btn ${category === '' ? 'all-active' : ''}`} onClick={() => setCategory('')}>🌍 All</button>
              {Object.entries(CAT_ICONS).map(([cat, icon]) => (
                <button key={cat}
                  className={`cat-btn ${category === cat ? 'cat-active' : ''}`}
                  style={category === cat ? { background: CAT_GRADS[cat], borderColor: 'transparent' } : {}}
                  onClick={() => setCategory(category === cat ? '' : cat)}>
                  {icon} {cat}
                </button>
              ))}
            </div>
            <div className="view-switch">
              <button className={`vsw ${viewMode === 'grid' ? 'on' : ''}`} onClick={() => setViewMode('grid')}>⊞ Grid</button>
              <button className={`vsw ${viewMode === 'map' ? 'on' : ''}`} onClick={() => setViewMode('map')}>🗺️ Map</button>
            </div>
          </div>
        </div>

        {/* RESULTS */}
        <div className="pp-body">
          {loading ? (
            <div className="pp-loading">
              <div className="load-spin" />
              <div className="load-txt">Finding amazing places...</div>
            </div>
          ) : places.length === 0 ? (
            <div className="pp-empty">
              <span>🔍</span>
              <h3>No places found</h3>
              <p>Try a different search, or explore a state above</p>
              <button className="btn-primary" onClick={clearFilters}>Clear Filters</button>
            </div>
          ) : (
            <>
              <div className="results-bar">
                <p>Found <strong>{places.length}</strong> places
                  {search && <> for "<em>{search}</em>"</>}
                  {category && <> · <em>{CAT_ICONS[category]} {category}</em></>}
                </p>
                {isFiltered && <button className="clear-btn" onClick={clearFilters}>✕ Clear</button>}
              </div>

              {viewMode === 'grid' && (
                <div className="places-grid">
                  {places.map((p, i) => (
                    <Link key={p._id} to={`/places/${p._id}`} className="pcard" style={{ animationDelay: `${i * .06}s` }}>
                      <div className="pcard-img-wrap">
                        {p.images?.[0]
                          ? <img src={imgUrl(p.images[0])} alt={p.name} className="pcard-img" />
                          : <div className="pcard-no-img" style={{ background: `${CAT_COLORS[p.category]}15` }}>
                            <span style={{ color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category] || '🏞️'}</span>
                          </div>}
                        <div className="pcard-badges">
                          <span className="pcard-cat-badge" style={{ background: CAT_GRADS[p.category] || CAT_COLORS[p.category] }}>
                            {CAT_ICONS[p.category]} {p.category}
                          </span>
                          <span className={`pcard-fee-badge ${p.entryFee === 0 ? 'free' : ''}`}>
                            {p.entryFee === 0 ? '🎫 Free' : `₹${p.entryFee}`}
                          </span>
                        </div>
                      </div>
                      <div className="pcard-body">
                        <h3 className="pcard-name">{p.name}</h3>
                        <p className="pcard-loc">📍 {p.location?.city}{p.location?.state ? `, ${p.location.state}` : ''}</p>
                        {p.description && <p className="pcard-desc">{p.description.substring(0, 90)}...</p>}
                        {p.history && (
                          <div className="pcard-hist-snip">
                            <span>📜</span>
                            <p>{p.history.substring(0, 65)}...</p>
                          </div>
                        )}
                        {p.activities?.length > 0 && (
                          <div className="act-tags">
                            {p.activities.slice(0, 3).map((a, idx) => <span key={idx} className="act-tag">✓ {a}</span>)}
                            {p.activities.length > 3 && <span className="act-tag more">+{p.activities.length - 3}</span>}
                          </div>
                        )}
                        <div className="pcard-footer">
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <span className="pcard-stars">{'★'.repeat(Math.round(p.rating || 4))}{'☆'.repeat(5 - Math.round(p.rating || 4))}</span>
                            <span className="pcard-rating">{p.rating || '4.0'}</span>
                          </div>
                          <span className="pcard-revs">{p.reviews?.length || 0} reviews</span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}

              {viewMode === 'map' && (
                <div className="map-layout">
                  <div className="map-sidebar">
                    <h3>📍 {places.length} Places</h3>
                    <div className="map-list">
                      {places.map(p => (
                        <div key={p._id} className={`mli ${mapPlace?._id === p._id ? 'sel' : ''}`} onClick={() => setMapPlace(p)}>
                          <div className="mli-thumb">
                            {p.images?.[0]
                              ? <img src={imgUrl(p.images[0])} alt={p.name} />
                              : <div className="mli-no-img" style={{ background: `${CAT_COLORS[p.category]}20`, color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category]}</div>}
                          </div>
                          <div className="mli-info">
                            <strong>{p.name}</strong>
                            <span>📍 {p.location?.city}</span>
                            <span className="mli-cat" style={{ color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category]} {p.category}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <div className="map-panel">
                    {mapPlace ? (
                      <>
                        <div className="mph">
                          <div className="mph-info">
                            {mapPlace.images?.[0] && <img src={imgUrl(mapPlace.images[0])} alt={mapPlace.name} className="mph-thumb" />}
                            <div>
                              <h3>{mapPlace.name}</h3>
                              <p>📍 {mapPlace.location?.city}, {mapPlace.location?.state}</p>
                              <div className="mph-tags">
                                <span className="mph-tag" style={{ background: CAT_GRADS[mapPlace.category], color: 'white' }}>{CAT_ICONS[mapPlace.category]} {mapPlace.category}</span>
                                <span className="mph-tag">{mapPlace.entryFee === 0 ? '🎫 Free' : `₹${mapPlace.entryFee}`}</span>
                              </div>
                            </div>
                          </div>
                          <Link to={`/places/${mapPlace._id}`} className="mph-btn">View Details →</Link>
                        </div>
                        {mapPlace.location?.lat && mapPlace.location?.lng ? (
                          <div className="map-frame">
                            <iframe key={mapPlace._id} title={mapPlace.name}
                              src={`https://maps.google.com/maps?q=${mapPlace.location.lat},${mapPlace.location.lng}&output=embed&z=13`}
                              width="100%" height="100%" loading="lazy" />
                          </div>
                        ) : (
                          <div className="map-no-coords">
                            <span>🗺️</span>
                            <h3>Map not available</h3>
                            <p>No coordinates for <strong>{mapPlace.name}</strong></p>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="map-no-coords"><span>🗺️</span><p>Select a place from the list</p></div>
                    )}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}

import React, { useEffect, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const CAT_ICONS = {
  hidden:     { icon: '🔮', label: 'Hidden Gems',    color: '#7C3AED' },
  famous:     { icon: '⭐', label: 'Famous Spots',   color: '#D97706' },
  historical: { icon: '🏛️', label: 'Historical',     color: '#92400E' },
  nature:     { icon: '🌿', label: 'Nature & Hills', color: '#065F46' },
  religious:  { icon: '🛕', label: 'Spiritual',      color: '#B45309' },
  adventure:  { icon: '⛰️', label: 'Adventure',      color: '#1E40AF' },
};

/* ── REAL INDIAN PLACES with accurate data ─────────────────────────── */
const SAMPLE = [
  {
    _id: '1',
    name: 'Hampi',
    location: { city: 'Vijayanagara, Karnataka' },
    category: 'historical',
    rating: 4.8,
    entryFee: 40,
    desc: 'UNESCO World Heritage ruins of the Vijayanagara Empire — boulders, temples & surreal landscapes.',
    bestTime: 'Oct – Feb',
    emoji: '🏛️',
    gradient: 'linear-gradient(135deg,#92400E,#B45309)',
  },
  {
    _id: '2',
    name: 'Coorg',
    location: { city: 'Kodagu, Karnataka' },
    category: 'nature',
    rating: 4.7,
    entryFee: 0,
    desc: 'Scotland of India — misty coffee estates, Abbey Falls & Kaveri\'s pristine headwaters.',
    bestTime: 'Oct – Mar',
    emoji: '☕',
    gradient: 'linear-gradient(135deg,#064E3B,#065F46)',
  },
  {
    _id: '3',
    name: 'Gokarna',
    location: { city: 'Uttara Kannada, Karnataka' },
    category: 'hidden',
    rating: 4.6,
    entryFee: 0,
    desc: 'Sacred temple town with paradise beaches — Om Beach, Half Moon & the bliss of Kudle.',
    bestTime: 'Oct – Mar',
    emoji: '🏖️',
    gradient: 'linear-gradient(135deg,#1E40AF,#1D4ED8)',
  },
  {
    _id: '4',
    name: 'Nubra Valley',
    location: { city: 'Leh, Ladakh' },
    category: 'adventure',
    rating: 4.9,
    entryFee: 0,
    desc: 'High-altitude cold desert, Bactrian camels at Hunder, Diskit Monastery & the world\'s highest dunes.',
    bestTime: 'Jun – Sep',
    emoji: '🐪',
    gradient: 'linear-gradient(135deg,#1E3A5F,#1E40AF)',
  },
  {
    _id: '5',
    name: 'Dzükou Valley',
    location: { city: 'Kohima, Nagaland' },
    category: 'hidden',
    rating: 4.7,
    entryFee: 100,
    desc: 'Valley of flowers at 2,452 m — Dzükou lily blooms in July, bamboo forests & the surreal silence of the Northeast.',
    bestTime: 'Jun – Sep',
    emoji: '🌸',
    gradient: 'linear-gradient(135deg,#4C1D95,#6D28D9)',
  },
  {
    _id: '6',
    name: 'Champaner-Pavagadh',
    location: { city: 'Panchmahal, Gujarat' },
    category: 'historical',
    rating: 4.5,
    entryFee: 35,
    desc: 'UNESCO site with 16th-century mosques, stepwells, fortifications & the Kalika Mata Temple on Pavagadh hill.',
    bestTime: 'Nov – Feb',
    emoji: '🕌',
    gradient: 'linear-gradient(135deg,#78350F,#92400E)',
  },
];

const STATE_TABS = [
  { slug: 'karnataka',  label: 'Karnataka',  emoji: '🌿', fact: '521 places', color: '#064E3B', light: '#D1FAE5' },
  { slug: 'kerala',     label: 'Kerala',     emoji: '🌴', fact: '389 places', color: '#065F46', light: '#ECFDF5' },
  { slug: 'rajasthan',  label: 'Rajasthan',  emoji: '🏰', fact: '612 places', color: '#78350F', light: '#FEF3C7' },
  { slug: 'himachal',   label: 'Himachal',   emoji: '🏔️', fact: '434 places', color: '#1E3A5F', light: '#DBEAFE' },
  { slug: 'goa',        label: 'Goa',        emoji: '🏄', fact: '218 places', color: '#0C4A6E', light: '#E0F2FE' },
  { slug: 'tamil-nadu', label: 'Tamil Nadu', emoji: '🛕', fact: '573 places', color: '#7C2D12', light: '#FEF2F2' },
];

const HOW_STEPS = [
  { num: '01', icon: '🔍', title: 'Discover', desc: 'Search 500+ verified destinations across all 28 states — from iconic landmarks to spots locals guard jealously.' },
  { num: '02', icon: '🤖', title: 'AI Plans',  desc: 'Enter your destination, budget & days. Get a day-by-day itinerary with real hotel names, costs & local food tips.' },
  { num: '03', icon: '🗺️', title: 'Explore',  desc: 'Follow the plan, customise freely, export as PDF, or share your unique trip link with friends.' },
];

const LANGUAGES = ['🇬🇧 English', '🇮🇳 ಕನ್ನಡ', '🇮🇳 हिंदी', '🇮🇳 తెలుగు', '🇮🇳 தமிழ்'];

/* ── star renderer ─── */
function Stars({ rating }) {
  const full  = Math.floor(rating);
  const half  = rating % 1 >= 0.5;
  return (
    <span className="hp-stars-row">
      {'★'.repeat(full)}{half ? '½' : ''}
      <span className="hp-rating-num">{rating}</span>
    </span>
  );
}

/* ── scroll-reveal hook ─── */
function useReveal(threshold = 0.15) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setVisible(true); obs.disconnect(); } }, { threshold });
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return [ref, visible];
}

/* ══════════════════════════════════════════════════════════════════════
   MAIN COMPONENT
══════════════════════════════════════════════════════════════════════ */
export default function Home() {
  const navigate   = useNavigate();
  const [places, setPlaces]   = useState(SAMPLE);
  const [search, setSearch]   = useState('');
  const [catHover, setCatHover] = useState(null);

  const [featRef, featVis]   = useReveal();
  const [stateRef, stateVis] = useReveal();
  const [howRef, howVis]     = useReveal();

  useEffect(() => {
    axios.get(`${API}/places`).then(r => {
      if (r.data?.length > 0) setPlaces(r.data.slice(0, 6));
    }).catch(() => {});
  }, []);

  const handleSearch = e => {
    e.preventDefault();
    navigate(`/places?search=${encodeURIComponent(search)}`);
  };

  /* ── inline CSS ── */
  const css = `
    @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400;1,600&family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;1,9..40,300&display=swap');

    :root {
      --forest:   #0F2417;
      --green:    #1A472A;
      --mid:      #2D7A4F;
      --sage:     #4A9E72;
      --saffron:  #E8831A;
      --gold:     #F4A261;
      --cream:    #FFFDF7;
      --paper:    #FBF7EE;
      --ink:      #1A0D00;
      --muted:    #7A5C40;
      --border:   rgba(26,13,0,0.09);
      --shadow:   0 2px 12px rgba(15,36,23,0.08);
      --shadow-lg:0 12px 48px rgba(15,36,23,0.14);
    }

    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

    .hp { min-height: 100vh; background: var(--cream); font-family: 'DM Sans', sans-serif; color: var(--ink); overflow-x: hidden; }

    /* ── HERO ── */
    .hp-hero {
      position: relative; min-height: 100vh;
      display: grid; place-items: center;
      padding: 120px 24px 80px;
      background: var(--forest);
      overflow: hidden;
    }
    /* animated grain overlay */
    .hp-hero::before {
      content: ''; position: absolute; inset: 0; z-index: 1;
      background-image: url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.04'/%3E%3C/svg%3E");
      opacity: 0.5; pointer-events: none;
    }
    /* radial green glow */
    .hp-hero::after {
      content: ''; position: absolute;
      width: 900px; height: 900px;
      background: radial-gradient(circle, rgba(45,122,79,0.35) 0%, transparent 70%);
      top: 50%; left: 50%; transform: translate(-50%,-60%);
      pointer-events: none; z-index: 0;
    }
    .hp-hero-bg-text {
      position: absolute; bottom: -40px; left: 50%; transform: translateX(-50%);
      font-family: 'Cormorant Garamond', serif; font-size: clamp(120px,20vw,260px);
      font-weight: 700; letter-spacing: -4px;
      color: rgba(255,255,255,0.03); white-space: nowrap;
      pointer-events: none; z-index: 0; user-select: none;
    }
    .hp-hero-content {
      position: relative; z-index: 2;
      max-width: 800px; width: 100%; text-align: center; color: white;
    }
    .hp-hero-eyebrow {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(232,131,26,0.18); border: 1px solid rgba(232,131,26,0.4);
      color: var(--gold); border-radius: 100px;
      padding: 7px 18px; font-size: 12px; font-weight: 600; letter-spacing: 1.5px;
      text-transform: uppercase; margin-bottom: 24px;
      animation: fadeUp .8s ease both;
    }
    .hp-hero-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(52px, 9vw, 100px); font-weight: 700;
      line-height: 0.92; letter-spacing: -3px;
      margin-bottom: 24px;
      animation: fadeUp .8s .1s ease both;
    }
    .hp-hero-title em {
      font-style: italic;
      background: linear-gradient(135deg,#F4A261,#E8831A,#E76F51);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .hp-hero-sub {
      font-size: 17px; line-height: 1.7; opacity: 0.72;
      max-width: 500px; margin: 0 auto 40px;
      animation: fadeUp .8s .18s ease both;
    }
    /* search bar */
    .hp-search {
      display: flex; align-items: center;
      background: rgba(255,255,255,0.96);
      border-radius: 18px; padding: 7px 7px 7px 22px;
      max-width: 560px; margin: 0 auto 28px;
      box-shadow: 0 24px 64px rgba(0,0,0,0.35);
      animation: fadeUp .8s .24s ease both;
    }
    .hp-search-icon { font-size: 18px; flex-shrink: 0; }
    .hp-search input {
      flex: 1; border: none; outline: none; padding: 10px 14px;
      font-family: 'DM Sans', sans-serif; font-size: 15px; color: var(--ink);
      background: transparent;
    }
    .hp-search input::placeholder { color: #b89a80; }
    .hp-search-btn {
      padding: 13px 26px; border: none; border-radius: 12px;
      background: linear-gradient(135deg, var(--green), var(--mid));
      color: white; font-size: 14px; font-weight: 600;
      font-family: 'DM Sans', sans-serif; cursor: pointer;
      transition: all .2s; white-space: nowrap;
    }
    .hp-search-btn:hover { transform: translateY(-1px); box-shadow: 0 6px 20px rgba(26,71,42,.5); }
    /* state chips */
    .hp-hero-chips {
      display: flex; flex-wrap: wrap; justify-content: center; gap: 8px;
      margin-bottom: 44px; animation: fadeUp .8s .3s ease both;
    }
    .hp-chip {
      padding: 8px 16px; border-radius: 100px;
      border: 1px solid rgba(255,255,255,.2);
      background: rgba(255,255,255,.08);
      color: rgba(255,255,255,.88); font-size: 13px; font-weight: 500;
      cursor: pointer; font-family: inherit; transition: all .2s;
    }
    .hp-chip:hover { background: rgba(255,255,255,.18); transform: translateY(-2px); }
    /* hero stats */
    .hp-hero-stats {
      display: flex; align-items: center; justify-content: center;
      animation: fadeUp .8s .36s ease both;
    }
    .hp-stat { text-align: center; padding: 0 32px; }
    .hp-stat-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 36px; font-weight: 700; line-height: 1;
      background: linear-gradient(135deg,#F4A261,#E8831A);
      -webkit-background-clip: text; -webkit-text-fill-color: transparent;
      background-clip: text;
    }
    .hp-stat-lbl { font-size: 11px; opacity: .6; text-transform: uppercase; letter-spacing: 1.5px; margin-top: 4px; }
    .hp-stat-sep { width: 1px; height: 40px; background: rgba(255,255,255,.15); flex-shrink: 0; }

    /* scroll cue */
    .hp-scroll-cue {
      position: absolute; bottom: 32px; left: 50%; transform: translateX(-50%);
      display: flex; flex-direction: column; align-items: center; gap: 8px;
      color: rgba(255,255,255,.4); font-size: 11px; letter-spacing: 2px;
      text-transform: uppercase; z-index: 2; animation: fadeUp .8s .6s ease both;
    }
    .hp-scroll-line {
      width: 1px; height: 48px;
      background: linear-gradient(180deg,rgba(255,255,255,.4),transparent);
      animation: scrollPulse 2s ease-in-out infinite;
    }
    @keyframes scrollPulse { 0%,100%{opacity:.4;transform:scaleY(1)} 50%{opacity:1;transform:scaleY(1.15)} }

    /* ── CATEGORY BAR ── */
    .hp-cats { background: white; border-bottom: 1px solid var(--border); }
    .hp-cats-inner {
      max-width: 1200px; margin: 0 auto; padding: 24px 28px;
      display: flex; justify-content: center; flex-wrap: wrap; gap: 10px;
    }
    .hp-cat {
      display: flex; align-items: center; gap: 9px;
      padding: 11px 20px; border-radius: 14px;
      border: 1.5px solid var(--border);
      background: var(--cream); text-decoration: none;
      transition: all .25s; position: relative; overflow: hidden;
    }
    .hp-cat::before {
      content: ''; position: absolute; inset: 0;
      background: var(--cat-color, var(--mid));
      opacity: 0; transition: opacity .25s;
    }
    .hp-cat:hover { transform: translateY(-3px); border-color: transparent; }
    .hp-cat:hover::before { opacity: 0.08; }
    .hp-cat:hover .hp-cat-name { color: var(--cat-color, var(--green)); }
    .hp-cat-icon { font-size: 20px; position: relative; z-index: 1; }
    .hp-cat-name {
      font-size: 13px; font-weight: 600; color: var(--ink);
      position: relative; z-index: 1; transition: color .2s;
    }

    /* ── SECTION SHELL ── */
    .hp-section { max-width: 1200px; margin: 0 auto; padding: 80px 28px; }
    .hp-section-hdr {
      display: flex; align-items: flex-end; justify-content: space-between;
      margin-bottom: 44px; gap: 16px; flex-wrap: wrap;
    }
    .hp-section-label {
      font-size: 11px; font-weight: 600; letter-spacing: 2px;
      text-transform: uppercase; color: var(--saffron); margin-bottom: 8px;
    }
    .hp-section-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(32px,4vw,46px); font-weight: 700;
      color: var(--ink); line-height: 1; letter-spacing: -1px;
    }
    .hp-section-sub { font-size: 15px; color: var(--muted); margin-top: 8px; }
    .hp-view-all {
      display: inline-flex; align-items: center; gap: 6px;
      padding: 10px 20px; border-radius: 10px;
      border: 1.5px solid rgba(26,71,42,.2); color: var(--green);
      font-size: 14px; font-weight: 600; text-decoration: none;
      transition: all .2s; white-space: nowrap; flex-shrink: 0;
    }
    .hp-view-all:hover { background: rgba(26,71,42,.06); border-color: var(--green); letter-spacing: .3px; }

    /* ── PLACES GRID ── */
    .hp-places-grid {
      display: grid;
      grid-template-columns: repeat(3,1fr);
      grid-template-rows: auto auto;
      gap: 20px;
    }
    /* first card spans 2 cols for editorial drama */
    .hp-place-card-wrap:first-child { grid-column: span 2; }
    .hp-place-card-wrap:first-child .hp-place-img-wrap { height: 280px; }

    .hp-place-card {
      display: flex; flex-direction: column;
      background: white; border-radius: 20px; overflow: hidden;
      border: 1.5px solid var(--border);
      box-shadow: var(--shadow);
      text-decoration: none; color: inherit;
      transition: all .3s cubic-bezier(.22,1,.36,1);
      height: 100%;
    }
    .hp-place-card:hover { transform: translateY(-7px); box-shadow: var(--shadow-lg); border-color: rgba(45,122,79,.2); }
    .hp-place-img-wrap {
      position: relative; height: 200px; overflow: hidden;
      background: var(--paper);
      display: flex; align-items: center; justify-content: center;
    }
    .hp-place-img { width: 100%; height: 100%; object-fit: cover; transition: transform .4s ease; }
    .hp-place-card:hover .hp-place-img { transform: scale(1.04); }
    .hp-place-placeholder {
      font-size: 72px; opacity: .5;
      position: relative; z-index: 1;
    }
    .hp-place-img-bg {
      position: absolute; inset: 0;
      opacity: .18;
    }
    .hp-place-cat-badge {
      position: absolute; top: 14px; left: 14px; z-index: 2;
      display: flex; align-items: center; gap: 5px;
      background: rgba(15,36,23,.82); backdrop-filter: blur(8px);
      color: white; font-size: 11px; font-weight: 700;
      padding: 5px 12px; border-radius: 100px;
      text-transform: capitalize; letter-spacing: .3px;
    }
    .hp-place-fee-badge {
      position: absolute; top: 14px; right: 14px; z-index: 2;
      background: rgba(255,255,255,.92); backdrop-filter: blur(8px);
      color: var(--green); font-size: 11px; font-weight: 700;
      padding: 5px 10px; border-radius: 100px;
    }
    .hp-place-body { padding: 20px 22px 22px; flex: 1; display: flex; flex-direction: column; }
    .hp-place-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 22px; font-weight: 700; color: var(--ink);
      margin-bottom: 4px; letter-spacing: -.3px;
    }
    .hp-place-city { font-size: 12.5px; color: var(--muted); margin-bottom: 10px; }
    .hp-place-desc { font-size: 13.5px; color: #5c3d2e; line-height: 1.6; margin-bottom: 14px; flex: 1; }
    .hp-place-foot { display: flex; align-items: center; justify-content: space-between; }
    .hp-stars-row { color: #E8831A; font-size: 13px; letter-spacing: 1px; }
    .hp-rating-num { font-size: 12px; font-weight: 700; color: var(--muted); margin-left: 5px; }
    .hp-best-time {
      font-size: 11px; color: var(--muted);
      background: var(--paper); padding: 3px 9px; border-radius: 100px;
      border: 1px solid var(--border);
    }

    /* ── STATES SECTION ── */
    .hp-states-bg { background: var(--paper); }
    .hp-states-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 16px; }
    .hp-state-card {
      border-radius: 22px; overflow: hidden;
      text-decoration: none; color: white;
      position: relative; padding: 36px 26px 28px;
      min-height: 180px;
      display: flex; flex-direction: column; justify-content: flex-end;
      transition: all .3s cubic-bezier(.22,1,.36,1);
    }
    .hp-state-card::after {
      content: ''; position: absolute; inset: 0;
      background: linear-gradient(180deg,transparent 20%,rgba(0,0,0,.55) 100%);
    }
    .hp-state-card:hover { transform: translateY(-6px) scale(1.01); }
    .hp-state-emoji {
      position: absolute; top: 22px; right: 22px; font-size: 42px;
      transition: all .3s; opacity: .65; z-index: 1;
    }
    .hp-state-card:hover .hp-state-emoji { opacity: 1; transform: rotate(-8deg) scale(1.2); }
    .hp-state-name {
      font-family: 'Cormorant Garamond', serif;
      font-size: 26px; font-weight: 700;
      position: relative; z-index: 1; margin-bottom: 4px;
    }
    .hp-state-fact { font-size: 12px; opacity: .75; position: relative; z-index: 1; }
    .hp-state-arrow {
      display: inline-flex; align-items: center; gap: 4px;
      font-size: 12px; font-weight: 600; margin-top: 10px;
      position: relative; z-index: 1; opacity: .85; transition: gap .2s;
    }
    .hp-state-card:hover .hp-state-arrow { gap: 8px; }

    /* ── AI STRIP ── */
    .hp-ai {
      background: var(--forest); color: white;
      position: relative; overflow: hidden;
    }
    .hp-ai::before {
      content: ''; position: absolute;
      width: 700px; height: 700px; border-radius: 50%;
      background: radial-gradient(circle, rgba(45,122,79,.3) 0%,transparent 70%);
      top: -200px; right: -100px; pointer-events: none;
    }
    .hp-ai-inner {
      max-width: 1200px; margin: 0 auto; padding: 90px 28px;
      display: grid; grid-template-columns: 1fr 1.1fr; gap: 72px; align-items: center;
      position: relative; z-index: 1;
    }
    .hp-ai-tag {
      display: inline-flex; align-items: center; gap: 8px;
      background: rgba(232,131,26,.18); border: 1px solid rgba(232,131,26,.35);
      color: var(--gold); border-radius: 100px; padding: 6px 16px;
      font-size: 11px; font-weight: 700; letter-spacing: 1.5px;
      text-transform: uppercase; margin-bottom: 20px;
    }
    .hp-ai-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: clamp(36px,4vw,54px); font-weight: 700;
      line-height: 1.05; letter-spacing: -1.5px; margin-bottom: 18px;
    }
    .hp-ai-desc { font-size: 16px; opacity: .75; line-height: 1.75; margin-bottom: 28px; }
    .hp-ai-pills { display: flex; flex-wrap: wrap; gap: 9px; margin-bottom: 36px; }
    .hp-ai-pill {
      padding: 7px 14px; border-radius: 100px;
      background: rgba(255,255,255,.09); border: 1px solid rgba(255,255,255,.14);
      font-size: 13px; font-weight: 500;
    }
    .hp-ai-cta {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 16px 34px; border-radius: 14px; border: none;
      background: linear-gradient(135deg,#F4A261,#E76F51);
      color: white; font-size: 15px; font-weight: 700;
      text-decoration: none; cursor: pointer; font-family: inherit;
      box-shadow: 0 10px 36px rgba(244,162,97,.4); transition: all .2s;
    }
    .hp-ai-cta:hover { transform: translateY(-2px); box-shadow: 0 14px 48px rgba(244,162,97,.5); }
    /* itinerary preview card */
    .hp-itinerary {
      background: rgba(255,255,255,.07);
      border: 1px solid rgba(255,255,255,.12);
      border-radius: 22px; padding: 30px; overflow: hidden;
    }
    .hp-it-header {
      display: flex; align-items: center; justify-content: space-between;
      margin-bottom: 20px; padding-bottom: 16px;
      border-bottom: 1px solid rgba(255,255,255,.12);
    }
    .hp-it-title {
      font-family: 'Cormorant Garamond', serif;
      font-size: 20px; font-weight: 700;
    }
    .hp-it-badge {
      background: rgba(232,131,26,.2); border: 1px solid rgba(232,131,26,.3);
      color: var(--gold); font-size: 11px; font-weight: 700;
      padding: 4px 10px; border-radius: 100px;
    }
    .hp-it-row {
      display: flex; align-items: flex-start; gap: 12px;
      padding: 10px 0; border-bottom: 1px solid rgba(255,255,255,.06);
      font-size: 13.5px; line-height: 1.5;
    }
    .hp-it-row:last-of-type { border-bottom: none; }
    .hp-it-time { font-size: 11px; font-weight: 700; color: var(--gold); min-width: 44px; margin-top: 2px; }
    .hp-it-total {
      margin-top: 18px; padding: 14px 16px; border-radius: 12px;
      background: rgba(232,131,26,.15); border: 1px solid rgba(232,131,26,.25);
      display: flex; justify-content: space-between; align-items: center;
      font-size: 14px;
    }
    .hp-it-total strong { color: var(--gold); font-size: 18px; }

    /* ── HOW IT WORKS ── */
    .hp-how-grid { display: grid; grid-template-columns: repeat(3,1fr); gap: 24px; }
    .hp-how-card {
      background: white; border-radius: 22px; padding: 38px 30px;
      border: 1.5px solid var(--border);
      box-shadow: var(--shadow);
      position: relative; overflow: hidden;
      transition: all .3s cubic-bezier(.22,1,.36,1);
    }
    .hp-how-card:hover { transform: translateY(-5px); box-shadow: var(--shadow-lg); border-color: rgba(45,122,79,.2); }
    .hp-how-num {
      font-family: 'Cormorant Garamond', serif;
      font-size: 88px; font-weight: 700; line-height: 1;
      color: rgba(26,71,42,.06); position: absolute; top: -14px; right: 18px;
    }
    .hp-how-icon { font-size: 38px; margin-bottom: 18px; }
    .hp-how-card h3 {
      font-family: 'Cormorant Garamond', serif;
      font-size: 22px; font-weight: 700; color: var(--ink); margin-bottom: 10px;
    }
    .hp-how-card p { font-size: 14px; color: #5c3d2e; line-height: 1.72; }
    .hp-how-connector {
      display: flex; align-items: center; justify-content: center;
      color: var(--border); font-size: 24px; padding: 0 4px; flex-shrink: 0;
    }

    /* ── LANGUAGE BANNER ── */
    .hp-lang {
      background: linear-gradient(135deg,#1A0D00,#2D1A00);
      color: white; text-align: center; padding: 48px 28px;
      position: relative; overflow: hidden;
    }
    .hp-lang h3 {
      font-family: 'Cormorant Garamond', serif;
      font-size: 28px; font-weight: 700; margin-bottom: 22px;
    }
    .hp-lang-chips { display: flex; justify-content: center; flex-wrap: wrap; gap: 10px; }
    .hp-lang-chip {
      padding: 9px 22px; border-radius: 100px;
      background: rgba(255,255,255,.1); border: 1px solid rgba(255,255,255,.18);
      font-size: 14px; font-weight: 500; transition: all .2s;
    }
    .hp-lang-chip:hover { background: rgba(255,255,255,.2); transform: translateY(-2px); }

    /* ── CTA BOTTOM ── */
    .hp-cta-wrap { padding: 80px 28px; }
    .hp-cta-inner {
      max-width: 700px; margin: 0 auto; text-align: center;
      background: white; border-radius: 28px; padding: 64px 52px;
      border: 1.5px solid var(--border); box-shadow: var(--shadow-lg);
      position: relative; overflow: hidden;
    }
    .hp-cta-inner::before {
      content: ''; position: absolute; top: -60px; left: 50%; transform: translateX(-50%);
      width: 300px; height: 300px; border-radius: 50%;
      background: radial-gradient(circle, rgba(45,122,79,.07) 0%, transparent 70%);
      pointer-events: none;
    }
    .hp-cta-inner h2 {
      font-family: 'Cormorant Garamond', serif;
      font-size: 40px; font-weight: 700; color: var(--ink);
      letter-spacing: -1px; margin-bottom: 14px;
      position: relative; z-index: 1;
    }
    .hp-cta-inner p { font-size: 16px; color: var(--muted); line-height: 1.7; margin-bottom: 32px; position: relative; z-index: 1; }
    .hp-btn-primary {
      display: inline-flex; align-items: center; gap: 10px;
      padding: 16px 38px; border-radius: 14px; border: none;
      background: linear-gradient(135deg,var(--green),var(--mid));
      color: white; font-size: 15px; font-weight: 700;
      text-decoration: none; cursor: pointer; font-family: inherit;
      box-shadow: 0 8px 32px rgba(26,71,42,.3); transition: all .2s;
      position: relative; z-index: 1;
    }
    .hp-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 12px 44px rgba(26,71,42,.4); }

    /* ── ANIMATIONS ── */
    @keyframes fadeUp {
      from { opacity: 0; transform: translateY(28px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    .reveal { opacity: 0; transform: translateY(24px); transition: opacity .6s ease, transform .6s ease; }
    .reveal.visible { opacity: 1; transform: translateY(0); }
    .reveal-delay-1 { transition-delay: .08s; }
    .reveal-delay-2 { transition-delay: .16s; }
    .reveal-delay-3 { transition-delay: .24s; }
    .reveal-delay-4 { transition-delay: .32s; }
    .reveal-delay-5 { transition-delay: .40s; }
    .reveal-delay-6 { transition-delay: .48s; }

    /* ── RESPONSIVE ── */
    @media (max-width: 1024px) {
      .hp-places-grid { grid-template-columns: 1fr 1fr; }
      .hp-place-card-wrap:first-child { grid-column: span 2; }
      .hp-states-grid { grid-template-columns: 1fr 1fr; }
      .hp-ai-inner { grid-template-columns: 1fr; gap: 44px; }
    }
    @media (max-width: 768px) {
      .hp-hero { padding: 100px 20px 72px; }
      .hp-places-grid { grid-template-columns: 1fr; }
      .hp-place-card-wrap:first-child { grid-column: span 1; }
      .hp-states-grid { grid-template-columns: 1fr 1fr; }
      .hp-how-grid { grid-template-columns: 1fr; }
      .hp-section-hdr { flex-direction: column; align-items: flex-start; }
      .hp-cta-inner { padding: 48px 28px; }
      .hp-hero-title { letter-spacing: -2px; }
    }
    @media (max-width: 480px) {
      .hp-states-grid { grid-template-columns: 1fr; }
      .hp-stat { padding: 0 18px; }
      .hp-hero-title { letter-spacing: -1px; }
    }
  `;

  return (
    <>
      <style>{css}</style>
      <div className="hp">

        {/* ═══════════ HERO ═══════════ */}
        <section className="hp-hero">
          <div className="hp-hero-bg-text">INCREDIBLE INDIA</div>
          <div className="hp-hero-content">
            <div className="hp-hero-eyebrow">✨ AI-Powered Travel Discovery</div>
            <h1 className="hp-hero-title">
              Discover<br/>
              India's<br/>
              <em>Hidden Gems</em>
            </h1>
            <p className="hp-hero-sub">
              From secret valleys in Nagaland to ancient ruins in Karnataka — find, plan, and explore India like never before.
            </p>

            <form className="hp-search" onSubmit={handleSearch}>
              <span className="hp-search-icon">🔍</span>
              <input
                type="text"
                placeholder="Search places, cities, states…"
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <button type="submit" className="hp-search-btn">Explore →</button>
            </form>

            <div className="hp-hero-chips">
              {STATE_TABS.map(s => (
                <button key={s.slug} className="hp-chip" onClick={() => navigate(`/state/${s.slug}`)}>
                  {s.emoji} {s.label}
                </button>
              ))}
            </div>

            <div className="hp-hero-stats">
              <div className="hp-stat">
                <div className="hp-stat-num">500+</div>
                <div className="hp-stat-lbl">Places</div>
              </div>
              <div className="hp-stat-sep" />
              <div className="hp-stat">
                <div className="hp-stat-num">200+</div>
                <div className="hp-stat-lbl">Cities</div>
              </div>
              <div className="hp-stat-sep" />
              <div className="hp-stat">
                <div className="hp-stat-num">28</div>
                <div className="hp-stat-lbl">States</div>
              </div>
              <div className="hp-stat-sep" />
              <div className="hp-stat">
                <div className="hp-stat-num">10K+</div>
                <div className="hp-stat-lbl">Travelers</div>
              </div>
            </div>
          </div>
          <div className="hp-scroll-cue">
            <span>Scroll</span>
            <div className="hp-scroll-line" />
          </div>
        </section>

        {/* ═══════════ CATEGORIES ═══════════ */}
        <div className="hp-cats">
          <div className="hp-cats-inner">
            {Object.entries(CAT_ICONS).map(([cat, meta]) => (
              <Link
                key={cat} to={`/places?category=${cat}`}
                className="hp-cat"
                style={{ '--cat-color': meta.color }}
                onMouseEnter={() => setCatHover(cat)}
                onMouseLeave={() => setCatHover(null)}
              >
                <span className="hp-cat-icon">{meta.icon}</span>
                <span className="hp-cat-name">{meta.label}</span>
              </Link>
            ))}
          </div>
        </div>

        {/* ═══════════ FEATURED PLACES ═══════════ */}
        <section className="hp-section">
          <div className="hp-section-hdr" ref={featRef}>
            <div>
              <div className="hp-section-label">Curated Collection</div>
              <h2 className="hp-section-title">Featured Destinations</h2>
              <p className="hp-section-sub">Handpicked gems waiting to be explored across India</p>
            </div>
            <Link to="/places" className="hp-view-all">View All →</Link>
          </div>

          <div className="hp-places-grid">
            {places.map((p, i) => (
              <div
                key={p._id}
                className={`hp-place-card-wrap reveal${featVis ? ' visible' : ''} reveal-delay-${i + 1}`}
              >
                <Link to={`/places/${p._id}`} className="hp-place-card">
                  <div className="hp-place-img-wrap">
                    {/* gradient bg always */}
                    <div
                      className="hp-place-img-bg"
                      style={{ background: p.gradient || 'linear-gradient(135deg,#1a472a,#2d7a4f)' }}
                    />
                    {/* emoji placeholder centred */}
                    {p.images?.[0] ? (
                      <img
                        className="hp-place-img"
                        src={p.images[0].startsWith('/uploads') ? `http://localhost:5000${p.images[0]}` : p.images[0]}
                        alt={p.name}
                      />
                    ) : (
                      <span className="hp-place-placeholder">{p.emoji || CAT_ICONS[p.category]?.icon || '🏞️'}</span>
                    )}
                    <span className="hp-place-cat-badge">
                      {CAT_ICONS[p.category]?.icon} {p.category}
                    </span>
                    <span className="hp-place-fee-badge">
                      {p.entryFee === 0 ? '✓ Free Entry' : `₹${p.entryFee} entry`}
                    </span>
                  </div>
                  <div className="hp-place-body">
                    <h3 className="hp-place-name">{p.name}</h3>
                    <p className="hp-place-city">📍 {p.location?.city}, India</p>
                    <p className="hp-place-desc">{p.desc || 'A magnificent destination waiting to be discovered.'}</p>
                    <div className="hp-place-foot">
                      <Stars rating={p.rating || 4.5} />
                      {p.bestTime && <span className="hp-best-time">🗓 {p.bestTime}</span>}
                    </div>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ EXPLORE BY STATE ═══════════ */}
        <div className="hp-states-bg">
          <section className="hp-section">
            <div className="hp-section-hdr" ref={stateRef}>
              <div>
                <div className="hp-section-label">By Region</div>
                <h2 className="hp-section-title">Explore by State</h2>
                <p className="hp-section-sub">Dive deep into each region's culture, food, and hidden places</p>
              </div>
            </div>
            <div className="hp-states-grid">
              {STATE_TABS.map((s, i) => (
                <Link
                  key={s.slug} to={`/state/${s.slug}`}
                  className={`hp-state-card reveal${stateVis ? ' visible' : ''} reveal-delay-${i + 1}`}
                  style={{ background: `linear-gradient(160deg,${s.color} 0%,${s.color}aa 100%)` }}
                >
                  <span className="hp-state-emoji">{s.emoji}</span>
                  <div className="hp-state-name">{s.label}</div>
                  <div className="hp-state-fact">{s.fact}</div>
                  <div className="hp-state-arrow">Explore → </div>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* ═══════════ AI TRIP PLANNER ═══════════ */}
        <div className="hp-ai">
          <div className="hp-ai-inner">
            <div>
              <div className="hp-ai-tag">🤖 AI-Powered</div>
              <h2 className="hp-ai-title">Plan Your Perfect Trip<br/>in Seconds</h2>
              <p className="hp-ai-desc">
                Tell us your destination, budget, and number of days — get a complete day-by-day itinerary with real hotel names, actual costs, activities, and insider tips. Instantly.
              </p>
              <div className="hp-ai-pills">
                {['📅 Day-by-day plan', '💰 Real cost breakdown', '🏨 Hotel suggestions', '🗺️ Route guide', '🎯 Local activities', '💡 Insider tips'].map(f => (
                  <span key={f} className="hp-ai-pill">{f}</span>
                ))}
              </div>
              <Link to="/plan-trip" className="hp-ai-cta">🚀 Plan My Trip — Free</Link>
            </div>

            {/* Itinerary preview */}
            <div className="hp-itinerary">
              <div className="hp-it-header">
                <div className="hp-it-title">🗺️ Hampi, Karnataka — 2 Days</div>
                <div className="hp-it-badge">AI Generated</div>
              </div>
              {[
                { time: '7:00', icon: '🌅', text: 'Virupaksha Temple morning aarti & sunrise blessing' },
                { time: '9:30', icon: '🚲', text: 'Cycle the Vittala Temple complex — Stone Chariot & musical pillars' },
                { time: '13:00', icon: '🍛', text: 'Mango Tree Restaurant riverside — South Indian thali ₹220' },
                { time: '15:30', icon: '🏛️', text: 'Lotus Mahal, Elephant Stables & Zenana Enclosure' },
                { time: '17:30', icon: '🌄', text: 'Matanga Hill sunset — 360° views over the Tungabhadra' },
                { time: '20:00', icon: '🏨', text: 'Pushpa Guest House, Hampi Bazaar — ₹800/night' },
              ].map((r, i) => (
                <div key={i} className="hp-it-row">
                  <span className="hp-it-time">{r.time}</span>
                  <span>{r.icon}</span>
                  <span>{r.text}</span>
                </div>
              ))}
              <div className="hp-it-total">
                <span>Day 1 Total</span>
                <strong>₹2,600/person</strong>
              </div>
            </div>
          </div>
        </div>

        {/* ═══════════ HOW IT WORKS ═══════════ */}
        <section className="hp-section">
          <div className="hp-section-hdr" ref={howRef} style={{ justifyContent: 'center', textAlign: 'center', flexDirection: 'column', alignItems: 'center' }}>
            <div className="hp-section-label">Simple Process</div>
            <h2 className="hp-section-title">How It Works</h2>
            <p className="hp-section-sub">3 steps to your dream Indian adventure</p>
          </div>
          <div className="hp-how-grid">
            {HOW_STEPS.map((step, i) => (
              <div
                key={step.num}
                className={`hp-how-card reveal${howVis ? ' visible' : ''} reveal-delay-${i + 1}`}
              >
                <div className="hp-how-num">{step.num}</div>
                <div className="hp-how-icon">{step.icon}</div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ═══════════ LANGUAGE BANNER ═══════════ */}
        <div className="hp-lang">
          <h3>Available in 5 Indian Languages 🌐</h3>
          <div className="hp-lang-chips">
            {LANGUAGES.map(l => <span key={l} className="hp-lang-chip">{l}</span>)}
          </div>
        </div>

        {/* ═══════════ USER CTA ═══════════ */}
        <div className="hp-cta-wrap">
          <div className="hp-cta-inner">
            <h2>Know a Hidden Gem? 💎</h2>
            <p>
              Share your secret spots with thousands of explorers. Add photos, local routes, entry costs, best season, and history — help India's travelers discover more.
            </p>
            <Link to="/add-place" className="hp-btn-primary">
              + Share a Place
            </Link>
          </div>
        </div>

      </div>
    </>
  );
}

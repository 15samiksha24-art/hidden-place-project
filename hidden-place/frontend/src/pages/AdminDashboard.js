import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BASE = 'http://localhost:5000';
function CountUp({ target }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    if (!target) return;
    let start = 0;
    const step = Math.ceil(target / 40);
    const t = setInterval(() => {
      start += step;
      if (start >= target) { setVal(target); clearInterval(t); }
      else setVal(start);
    }, 30);
    return () => clearInterval(t);
  }, [target]);
  return <>{val}</>;
}

export default function AdminDashboard() {
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState({ totalPlaces: 0, totalUsers: 0, pendingApprovals: 0 });
  const [users, setUsers] = useState([]);
  const [pending, setPending] = useState([]);
  const [allPlaces, setAllPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [search, setSearch] = useState('');

  const token = localStorage.getItem('hp_token');
  const H = { Authorization: `Bearer ${token}` };

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const load = async () => {
    setLoading(true);
    try {
      const [s, u, p, pl] = await Promise.all([
        axios.get(`${API}/admin/stats`, { headers: H }),
        axios.get(`${API}/admin/users`, { headers: H }),
        axios.get(`${API}/admin/pending`, { headers: H }),
        axios.get(`${API}/admin/places`, { headers: H }),
      ]);
      setStats(s.data);
      setUsers(u.data);
      setPending(p.data);
      setAllPlaces(pl.data);
    } catch (err) {
      showToast('Failed to load data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const approve = async (id) => {
    await axios.patch(`${API}/places/${id}/approve`, {}, { headers: H });
    setPending(prev => prev.filter(p => p._id !== id));
    setStats(s => ({ ...s, pendingApprovals: s.pendingApprovals - 1, totalPlaces: s.totalPlaces + 1 }));
    showToast('✓ Place approved successfully!');
  };

  const deletePlace = async (id) => {
    if (!window.confirm('Delete this place permanently?')) return;
    await axios.delete(`${API}/places/${id}`, { headers: H });
    setPending(prev => prev.filter(p => p._id !== id));
    setAllPlaces(prev => prev.filter(p => p._id !== id));
    showToast('Place deleted', 'error');
  };

  const deleteUser = async (id) => {
    if (!window.confirm('Delete this user permanently?')) return;
    await axios.delete(`${API}/admin/users/${id}`, { headers: H });
    setUsers(prev => prev.filter(u => u._id !== id));
    setStats(s => ({ ...s, totalUsers: s.totalUsers - 1 }));
    showToast('User removed', 'error');
  };

  const changeRole = async (id, role) => {
    await axios.patch(`${API}/admin/users/${id}/role`, { role }, { headers: H });
    setUsers(prev => prev.map(u => u._id === id ? { ...u, role } : u));
    showToast(`Role updated to ${role}`);
  };

  const imgUrl = (img) => img?.startsWith('/uploads') ? `${BASE}${img}` : img;

  const filteredPlaces = allPlaces.filter(p =>
    p.name?.toLowerCase().includes(search.toLowerCase()) ||
    p.location?.city?.toLowerCase().includes(search.toLowerCase())
  );
  const filteredUsers = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  const TABS = [
    { id: 'overview', label: 'Overview', icon: '🏠' },
    { id: 'pending', label: pending.length > 0 ? `Pending (${pending.length})` : 'Pending', icon: '⏳' },
    { id: 'places', label: 'Places', icon: '📍' },
    { id: 'users', label: 'Users', icon: '👥' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Nunito:wght@400;600;700;800&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
        :root{
          --sunrise:#FF6B35;--marigold:#F7931E;--rose:#E91E8C;
          --teal:#009688;--indigo:#3F51B5;--turmeric:#F5C518;
          --cream:#FFF8F0;--sand:#FFF3E0;--warm:#FFFDF9;
          --dark:#2D1B00;--mid:#6B4226;--light:#A0826D;
          --success:#22C55E;--danger:#EF4444;
        }
        body{font-family:'Nunito',sans-serif;background:var(--warm);color:var(--dark);overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}
        ::-webkit-scrollbar-track{background:var(--sand)}
        ::-webkit-scrollbar-thumb{background:linear-gradient(var(--sunrise),var(--rose));border-radius:3px}

        @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-22px) rotate(5deg)}}
        @keyframes floatSlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
        @keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}66%{border-radius:50% 30% 60% 40%/40% 70% 30% 60%}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes spinR{from{transform:rotate(360deg)}to{transform:rotate(0)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}
        @keyframes slideRight{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
        @keyframes shimmerText{0%{background-position:0% 50%}100%{background-position:300% 50%}}
        @keyframes pulseGlow{0%,100%{box-shadow:0 0 18px rgba(255,107,53,.3)}50%{box-shadow:0 0 44px rgba(255,107,53,.65)}}
        @keyframes toastIn{from{opacity:0;transform:translateX(60px)}to{opacity:1;transform:translateX(0)}}
        @keyframes toastOut{from{opacity:1}to{opacity:0;transform:translateX(60px)}}
        @keyframes rowIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes countUp{from{transform:scale(0.7)}to{transform:scale(1)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-6px)}}
        @keyframes streakIn{from{width:0}to{width:100%}}
        @keyframes tabSlide{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}

        /* PAGE */
        .admin-page{min-height:100vh;background:var(--warm);position:relative;overflow-x:hidden}

        /* HERO HEADER */
        .admin-hero{
          position:relative;overflow:hidden;padding:56px 40px 64px;
          background:linear-gradient(135deg,#FFF8F0 0%,#FFE8CC 35%,#FFD4E8 70%,#E0D4FF 100%);
        }
        .hero-blob{position:absolute;filter:blur(50px);opacity:.4;animation:blob 10s ease-in-out infinite,floatSlow 7s ease-in-out infinite}
        .hb1{width:420px;height:420px;background:radial-gradient(#FF6B35,#F7931E);top:-140px;left:-80px;animation-delay:0s}
        .hb2{width:320px;height:320px;background:radial-gradient(#E91E8C,#FF6B35);top:60%;right:-60px;animation-delay:-3s}
        .hb3{width:220px;height:220px;background:radial-gradient(#9C27B0,#3F51B5);bottom:-60px;left:45%;animation-delay:-5s}
        .hero-ring{position:absolute;border-radius:50%;top:50%;left:50%;transform:translate(-50%,-50%)}
        .hr1{width:500px;height:500px;border:2px solid rgba(255,107,53,.12);animation:spin 25s linear infinite}
        .hr2{width:360px;height:360px;border:2px solid rgba(233,30,140,.09);animation:spinR 18s linear infinite}
        .particle{position:absolute;border-radius:50%;animation:float 5s ease-in-out infinite}

        .hero-inner{position:relative;z-index:2;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:24px;max-width:1200px;margin:0 auto}
        .hero-left{animation:fadeUp .6s ease .1s both}
        .hero-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.75);backdrop-filter:blur(12px);
          border:1.5px solid rgba(255,107,53,.3);border-radius:100px;padding:6px 18px;
          font-size:11px;font-weight:800;letter-spacing:2px;text-transform:uppercase;color:var(--sunrise);margin-bottom:14px;
          animation:pulseGlow 3s ease-in-out infinite}
        .hero-title{font-family:'Playfair Display',serif;font-size:clamp(36px,6vw,64px);font-weight:900;line-height:.95;color:var(--dark);margin-bottom:10px}
        .hero-title .shimmer{background:linear-gradient(90deg,var(--sunrise),var(--marigold),var(--rose),var(--indigo),var(--sunrise));
          background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
          animation:shimmerText 4s linear infinite}
        .hero-sub{font-size:16px;color:var(--mid);font-weight:600}

        .hero-actions{display:flex;gap:12px;animation:fadeUp .6s ease .3s both}
        .btn-hero-reload{display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,var(--sunrise),var(--marigold));
          color:white;border:none;border-radius:100px;padding:12px 24px;font-family:'Nunito',sans-serif;
          font-size:14px;font-weight:800;cursor:pointer;box-shadow:0 6px 24px rgba(255,107,53,.4);
          transition:transform .2s,box-shadow .2s}
        .btn-hero-reload:hover{transform:scale(1.05);box-shadow:0 10px 32px rgba(255,107,53,.55)}
        .btn-hero-reload:active{transform:scale(.97)}

        /* STATS */
        .stats-wrap{padding:0 40px;max-width:1200px;margin:-36px auto 0;position:relative;z-index:10;display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
        .stat-card{
          background:white;border-radius:24px;padding:28px 24px;
          box-shadow:0 8px 40px rgba(0,0,0,.1);
          display:flex;flex-direction:column;align-items:flex-start;gap:8px;
          border:2px solid transparent;
          transition:transform .3s,box-shadow .3s;
          animation:scaleIn .6s cubic-bezier(.34,1.56,.64,1) forwards;
          opacity:0;position:relative;overflow:hidden;
        }
        .stat-card::before{content:'';position:absolute;top:0;left:0;right:0;height:4px;border-radius:24px 24px 0 0}
        .stat-card.places::before{background:linear-gradient(90deg,var(--teal),#38ef7d)}
        .stat-card.users::before{background:linear-gradient(90deg,var(--indigo),#64b5f6)}
        .stat-card.pending::before{background:linear-gradient(90deg,var(--sunrise),var(--marigold))}
        .stat-card:hover{transform:translateY(-6px);box-shadow:0 20px 60px rgba(0,0,0,.14)}
        .stat-card.places{animation-delay:.05s}
        .stat-card.users{animation-delay:.15s}
        .stat-card.pending{animation-delay:.25s}
        .stat-icon{font-size:32px;animation:bounce 3s ease-in-out infinite}
        .stat-num{font-family:'Playfair Display',serif;font-size:48px;font-weight:900;line-height:1;animation:countUp .5s ease}
        .stat-card.places .stat-num{background:linear-gradient(135deg,var(--teal),#38ef7d);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
        .stat-card.users .stat-num{background:linear-gradient(135deg,var(--indigo),#64b5f6);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
        .stat-card.pending .stat-num{background:linear-gradient(135deg,var(--sunrise),var(--marigold));-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent}
        .stat-label{font-size:13px;font-weight:700;color:var(--light);text-transform:uppercase;letter-spacing:1px}
        .stat-badge{position:absolute;top:20px;right:20px;font-size:10px;font-weight:800;letter-spacing:1px;text-transform:uppercase;
          padding:4px 12px;border-radius:100px}
        .stat-badge.hot{background:rgba(255,107,53,.12);color:var(--sunrise)}
        .stat-badge.ok{background:rgba(0,150,136,.1);color:var(--teal)}

        /* BODY */
        .admin-body{padding:40px 40px 60px;max-width:1200px;margin:0 auto}

        /* TABS */
        .tabs-bar{display:flex;gap:6px;background:rgba(255,255,255,.8);backdrop-filter:blur(16px);
          border:1.5px solid rgba(255,107,53,.15);border-radius:20px;padding:6px;
          margin-bottom:32px;box-shadow:0 4px 24px rgba(0,0,0,.07)}
        .tab-btn{flex:1;display:flex;align-items:center;justify-content:center;gap:8px;
          padding:11px 16px;border-radius:14px;border:none;background:transparent;
          font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;color:var(--mid);
          cursor:pointer;transition:all .25s;position:relative}
        .tab-btn:hover{background:rgba(255,107,53,.08);color:var(--sunrise)}
        .tab-btn.active{background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;
          box-shadow:0 6px 20px rgba(255,107,53,.4)}
        .tab-icon{font-size:16px}
        .tab-dot{position:absolute;top:8px;right:8px;width:8px;height:8px;border-radius:50%;
          background:var(--rose);animation:pulseGlow 2s ease-in-out infinite}

        /* SEARCH BAR */
        .search-wrap{display:flex;align-items:center;background:white;border:2px solid rgba(255,107,53,.2);
          border-radius:100px;padding:6px 6px 6px 20px;margin-bottom:28px;
          box-shadow:0 4px 20px rgba(0,0,0,.06);transition:border-color .3s,box-shadow .3s}
        .search-wrap:focus-within{border-color:var(--sunrise);box-shadow:0 4px 28px rgba(255,107,53,.25)}
        .search-wrap input{flex:1;border:none;outline:none;font-family:'Nunito',sans-serif;font-size:15px;color:var(--dark);padding:8px 12px}
        .search-wrap input::placeholder{color:var(--light)}
        .search-btn-inner{background:linear-gradient(135deg,var(--sunrise),var(--marigold));border:none;border-radius:100px;
          padding:10px 20px;color:white;font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;cursor:pointer}

        /* CONTENT PANEL */
        .content-panel{animation:tabSlide .35s ease forwards}

        /* SECTION TITLE */
        .sec-title{display:flex;align-items:center;gap:12px;margin-bottom:24px}
        .sec-title h2{font-family:'Playfair Display',serif;font-size:28px;font-weight:900;color:var(--dark)}
        .sec-count{background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;
          font-size:13px;font-weight:800;padding:4px 14px;border-radius:100px}

        /* OVERVIEW CARDS */
        .overview-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px}
        .ov-card{background:white;border-radius:24px;padding:36px 28px;
          box-shadow:0 4px 24px rgba(0,0,0,.07);cursor:pointer;
          transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s;
          border:2px solid rgba(0,0,0,.05);position:relative;overflow:hidden;
          animation:fadeUp .5s ease forwards;opacity:0}
        .ov-card:nth-child(1){animation-delay:.05s}.ov-card:nth-child(2){animation-delay:.15s}.ov-card:nth-child(3){animation-delay:.25s}
        .ov-card::after{content:'';position:absolute;inset:0;opacity:0;transition:opacity .3s;
          background:linear-gradient(135deg,rgba(255,107,53,.06),rgba(247,147,30,.04))}
        .ov-card:hover{transform:translateY(-8px) scale(1.01);box-shadow:0 24px 60px rgba(0,0,0,.13)}
        .ov-card:hover::after{opacity:1}
        .ov-card-top{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:20px}
        .ov-icon-wrap{width:64px;height:64px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:28px;animation:bounce 3s ease-in-out infinite}
        .ov-icon-wrap.orange{background:linear-gradient(135deg,rgba(255,107,53,.15),rgba(247,147,30,.1))}
        .ov-icon-wrap.green{background:linear-gradient(135deg,rgba(0,150,136,.12),rgba(56,239,125,.08))}
        .ov-icon-wrap.blue{background:linear-gradient(135deg,rgba(63,81,181,.12),rgba(100,181,246,.08))}
        .ov-arrow{font-size:20px;color:var(--light);transition:transform .2s}
        .ov-card:hover .ov-arrow{transform:translate(4px,-4px);color:var(--sunrise)}
        .ov-card h3{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--dark);margin-bottom:6px}
        .ov-card p{font-size:14px;color:var(--light);font-weight:600}
        .ov-bar{height:4px;border-radius:4px;margin-top:20px}
        .ov-bar.orange{background:linear-gradient(90deg,var(--sunrise),var(--marigold))}
        .ov-bar.green{background:linear-gradient(90deg,var(--teal),#38ef7d)}
        .ov-bar.blue{background:linear-gradient(90deg,var(--indigo),#64b5f6)}

        /* ADMIN ROWS */
        .admin-row{
          background:white;border-radius:20px;padding:20px 24px;
          display:flex;align-items:center;gap:18px;
          box-shadow:0 2px 16px rgba(0,0,0,.06);
          border:1.5px solid rgba(0,0,0,.04);
          margin-bottom:14px;
          transition:transform .25s,box-shadow .25s,border-color .25s;
          animation:rowIn .4s ease forwards;opacity:0;
        }
        .admin-row:hover{transform:translateY(-3px);box-shadow:0 10px 36px rgba(0,0,0,.11);border-color:rgba(255,107,53,.15)}
        .row-img{width:72px;height:72px;border-radius:14px;object-fit:cover;flex-shrink:0;
          box-shadow:0 4px 14px rgba(0,0,0,.12)}
        .row-emoji{width:72px;height:72px;border-radius:14px;display:flex;align-items:center;justify-content:center;
          font-size:28px;flex-shrink:0;background:linear-gradient(135deg,var(--sand),var(--cream))}
        .row-info{flex:1;min-width:0}
        .row-info h3{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--dark);margin-bottom:4px;
          white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .row-info p{font-size:13px;color:var(--light);font-weight:600;margin-bottom:4px}
        .row-meta{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:4px}
        .badge{display:inline-flex;align-items:center;gap:4px;font-size:11px;font-weight:800;
          letter-spacing:.5px;text-transform:uppercase;padding:3px 10px;border-radius:100px}
        .badge-green{background:rgba(34,197,94,.12);color:#16a34a}
        .badge-orange{background:rgba(255,107,53,.12);color:var(--sunrise)}
        .badge-gold{background:rgba(245,197,24,.15);color:#b45309}
        .badge-blue{background:rgba(63,81,181,.1);color:var(--indigo)}
        .row-actions{display:flex;gap:10px;align-items:center;flex-shrink:0}

        /* BUTTONS */
        .btn-approve{display:flex;align-items:center;gap:6px;background:linear-gradient(135deg,var(--teal),#38ef7d);
          color:white;border:none;border-radius:12px;padding:10px 18px;
          font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;cursor:pointer;
          box-shadow:0 4px 16px rgba(0,150,136,.35);transition:transform .2s,box-shadow .2s}
        .btn-approve:hover{transform:scale(1.05);box-shadow:0 8px 24px rgba(0,150,136,.5)}
        .btn-delete{display:flex;align-items:center;gap:6px;background:rgba(239,68,68,.1);
          color:var(--danger);border:1.5px solid rgba(239,68,68,.2);border-radius:12px;padding:10px 18px;
          font-family:'Nunito',sans-serif;font-size:13px;font-weight:800;cursor:pointer;
          transition:all .2s}
        .btn-delete:hover{background:var(--danger);color:white;border-color:var(--danger);box-shadow:0 6px 20px rgba(239,68,68,.4)}
        .btn-icon{width:40px;height:40px;border-radius:12px;border:none;cursor:pointer;font-size:16px;
          display:flex;align-items:center;justify-content:center;transition:all .2s}
        .btn-icon.del{background:rgba(239,68,68,.1);color:var(--danger)}
        .btn-icon.del:hover{background:var(--danger);color:white;transform:scale(1.08)}

        /* ROLE SELECT */
        .role-select{background:white;border:2px solid rgba(255,107,53,.2);border-radius:12px;
          padding:8px 14px;font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;
          color:var(--dark);cursor:pointer;outline:none;transition:border-color .2s}
        .role-select:focus{border-color:var(--sunrise)}

        /* USER AVATAR */
        .user-avatar{width:52px;height:52px;border-radius:14px;flex-shrink:0;
          display:flex;align-items:center;justify-content:center;
          font-family:'Playfair Display',serif;font-size:22px;font-weight:900;color:white;
          background:linear-gradient(135deg,var(--sunrise),var(--rose));
          box-shadow:0 4px 16px rgba(255,107,53,.35)}

        /* EMPTY */
        .admin-empty{text-align:center;padding:60px 20px;
          background:white;border-radius:24px;border:2px dashed rgba(255,107,53,.2);
          font-size:18px;color:var(--light);font-weight:700}
        .admin-empty span{display:block;font-size:48px;margin-bottom:12px;animation:bounce 2s ease-in-out infinite}

        /* LOADING */
        .loading-wrap{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:80px;gap:20px}
        .spinner{width:48px;height:48px;border:4px solid rgba(255,107,53,.15);border-top-color:var(--sunrise);
          border-radius:50%;animation:spin .8s linear infinite}
        .loading-text{font-size:15px;color:var(--light);font-weight:700;
          background:linear-gradient(90deg,var(--sunrise),var(--rose),var(--sunrise));background-size:300%;
          -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
          animation:shimmerText 2s linear infinite}

        /* TOAST */
        .toast{position:fixed;bottom:32px;right:32px;z-index:9999;
          display:flex;align-items:center;gap:12px;
          padding:16px 24px;border-radius:16px;
          font-family:'Nunito',sans-serif;font-size:14px;font-weight:700;
          box-shadow:0 12px 40px rgba(0,0,0,.15);
          animation:toastIn .35s cubic-bezier(.34,1.56,.64,1) forwards}
        .toast.success{background:linear-gradient(135deg,var(--teal),#38ef7d);color:white}
        .toast.error{background:linear-gradient(135deg,var(--danger),#f97316);color:white}

        /* RESPONSIVE */
        @media(max-width:900px){
          .stats-wrap{grid-template-columns:1fr;padding:0 20px}
          .overview-grid{grid-template-columns:1fr}
          .admin-hero{padding:40px 20px 56px}
          .admin-body{padding:28px 20px 40px}
          .admin-row{flex-wrap:wrap}
          .row-actions{width:100%;justify-content:flex-end}
        }
      `}</style>

      {/* TOAST */}
      {toast && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      )}

      <div className="admin-page">

        {/* HERO */}
        <div className="admin-hero">
          <div className="hero-blob hb1"/><div className="hero-blob hb2"/><div className="hero-blob hb3"/>
          <div className="hero-ring hr1"/><div className="hero-ring hr2"/>
          {[...Array(10)].map((_,i)=>(
            <div key={i} className="particle" style={{
              width:`${6+(i%3)*5}px`,height:`${6+(i%3)*5}px`,
              left:`${(i*9+5)%90}%`,top:`${(i*13+8)%80}%`,
              background:['#FF6B35','#F7931E','#F5C518','#E91E8C','#3F51B5'][i%5],
              opacity:.2,animationDelay:`${i*.45}s`,animationDuration:`${5+i%3}s`,borderRadius:'50%',
            }}/>
          ))}
          <div className="hero-inner">
            <div className="hero-left">
              <div className="hero-eyebrow">⚡ Admin Command Center</div>
              <h1 className="hero-title">
                Dashboard<br/>
                <span className="shimmer">Control Panel</span>
              </h1>
              <p className="hero-sub">Manage Hidden India — places, users & approvals</p>
            </div>
            <div className="hero-actions">
              <button className="btn-hero-reload" onClick={load}>
                🔄 Refresh Data
              </button>
            </div>
          </div>
        </div>

        {/* STATS */}
        <div className="stats-wrap">
          <div className="stat-card places">
            <span className="stat-icon">📍</span>
            <div className="stat-num"><CountUp target={stats.totalPlaces}/></div>
            <div className="stat-label">Approved Places</div>
            <div className="stat-badge ok">Live</div>
          </div>
          <div className="stat-card users">
            <span className="stat-icon">👥</span>
            <div className="stat-num"><CountUp target={stats.totalUsers}/></div>
            <div className="stat-label">Registered Users</div>
            <div className="stat-badge ok">Active</div>
          </div>
          <div className="stat-card pending">
            <span className="stat-icon">⏳</span>
            <div className="stat-num"><CountUp target={stats.pendingApprovals}/></div>
            <div className="stat-label">Pending Review</div>
            {stats.pendingApprovals > 0 && <div className="stat-badge hot">Action needed</div>}
          </div>
        </div>

        {/* MAIN BODY */}
        <div className="admin-body">

          {/* TABS */}
          <div className="tabs-bar">
            {TABS.map(t => (
              <button key={t.id} className={`tab-btn ${tab===t.id?'active':''}`} onClick={()=>{setTab(t.id);setSearch('')}}>
                <span className="tab-icon">{t.icon}</span>
                {t.label}
                {t.id==='pending' && pending.length>0 && tab!=='pending' && <span className="tab-dot"/>}
              </button>
            ))}
          </div>

          {/* SEARCH (for places/users tabs) */}
          {(tab==='places'||tab==='users') && (
            <div className="search-wrap">
              <span style={{fontSize:'18px',flexShrink:0}}>🔍</span>
              <input
                type="text"
                placeholder={tab==='places'?'Search places, cities...':'Search users, emails...'}
                value={search}
                onChange={e=>setSearch(e.target.value)}
              />
              {search && <button className="search-btn-inner" onClick={()=>setSearch('')}>✕ Clear</button>}
            </div>
          )}

          {loading ? (
            <div className="loading-wrap">
              <div className="spinner"/>
              <div className="loading-text">Loading dashboard data...</div>
            </div>
          ) : (
            <div className="content-panel" key={tab}>

              {/* OVERVIEW */}
              {tab==='overview' && (
                <div className="overview-grid">
                  {[
                    {icon:'⏳',title:'Review Pending Places',desc:`${stats.pendingApprovals} places waiting for approval`,action:()=>setTab('pending'),color:'orange'},
                    {icon:'📍',title:'Manage All Places',desc:`${stats.totalPlaces} approved destinations`,action:()=>setTab('places'),color:'green'},
                    {icon:'👥',title:'Manage Users',desc:`${stats.totalUsers} registered travellers`,action:()=>setTab('users'),color:'blue'},
                  ].map(card=>(
                    <div key={card.title} className="ov-card" onClick={card.action}>
                      <div className="ov-card-top">
                        <div className={`ov-icon-wrap ${card.color}`}>{card.icon}</div>
                        <span className="ov-arrow">↗</span>
                      </div>
                      <h3>{card.title}</h3>
                      <p>{card.desc}</p>
                      <div className={`ov-bar ${card.color}`}/>
                    </div>
                  ))}
                </div>
              )}

              {/* PENDING */}
              {tab==='pending' && (
                <div>
                  <div className="sec-title">
                    <h2>Pending Approvals</h2>
                    <span className="sec-count">{pending.length}</span>
                  </div>
                  {pending.length===0 ? (
                    <div className="admin-empty"><span>🎉</span>All caught up! No pending approvals.</div>
                  ) : pending.map((place,i)=>(
                    <div key={place._id} className="admin-row" style={{animationDelay:`${i*.07}s`}}>
                      {place.images?.[0]
                        ? <img src={imgUrl(place.images[0])} alt={place.name} className="row-img"/>
                        : <div className="row-emoji">🏞️</div>}
                      <div className="row-info">
                        <h3>{place.name}</h3>
                        <p>📍 {place.location?.city}, {place.location?.state}</p>
                        <div className="row-meta">
                          <span className="badge badge-orange">{place.category}</span>
                          <span style={{fontSize:'12px',color:'var(--light)',fontWeight:600}}>
                            Added by {place.addedBy?.name||'Unknown'}
                          </span>
                        </div>
                      </div>
                      <div className="row-actions">
                        <button className="btn-approve" onClick={()=>approve(place._id)}>✓ Approve</button>
                        <button className="btn-delete" onClick={()=>deletePlace(place._id)}>✕ Reject</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* ALL PLACES */}
              {tab==='places' && (
                <div>
                  <div className="sec-title">
                    <h2>All Places</h2>
                    <span className="sec-count">{filteredPlaces.length}</span>
                  </div>
                  {filteredPlaces.length===0 ? (
                    <div className="admin-empty"><span>🔍</span>No places match your search.</div>
                  ) : filteredPlaces.map((place,i)=>(
                    <div key={place._id} className="admin-row" style={{animationDelay:`${i*.05}s`}}>
                      {place.images?.[0]
                        ? <img src={imgUrl(place.images[0])} alt={place.name} className="row-img"/>
                        : <div className="row-emoji">🏞️</div>}
                      <div className="row-info">
                        <h3>{place.name}</h3>
                        <p>📍 {place.location?.city}, {place.location?.state}</p>
                        <div className="row-meta">
                          <span className={`badge ${place.approved?'badge-green':'badge-orange'}`}>
                            {place.approved?'✓ Approved':'Pending'}
                          </span>
                          <span className="badge badge-blue">{place.category}</span>
                          {place.rating && <span style={{fontSize:'12px',color:'var(--light)',fontWeight:700}}>⭐ {place.rating}</span>}
                        </div>
                      </div>
                      <div className="row-actions">
                        {!place.approved && (
                          <button className="btn-approve" onClick={()=>approve(place._id)}>✓ Approve</button>
                        )}
                        <button className="btn-icon del" onClick={()=>deletePlace(place._id)} title="Delete">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* USERS */}
              {tab==='users' && (
                <div>
                  <div className="sec-title">
                    <h2>All Users</h2>
                    <span className="sec-count">{filteredUsers.length}</span>
                  </div>
                  {filteredUsers.map((user,i)=>(
                    <div key={user._id} className="admin-row" style={{animationDelay:`${i*.05}s`}}>
                      <div className="user-avatar">{user.name?.charAt(0).toUpperCase()}</div>
                      <div className="row-info">
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>
                        <div className="row-meta">
                          <span className={`badge ${user.role==='admin'?'badge-gold':'badge-green'}`}>
                            {user.role==='admin'?'👑 Admin':'🧭 Traveller'}
                          </span>
                        </div>
                      </div>
                      <div className="row-actions">
                        <select className="role-select" value={user.role} onChange={e=>changeRole(user._id,e.target.value)}>
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                        <button className="btn-icon del" onClick={()=>deleteUser(user._id)} title="Delete user">🗑️</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

            </div>
          )}
        </div>
      </div>
    </>
  );
}

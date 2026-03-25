import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

export default function AboutPage() {
  const [visible, setVisible] = useState({});
  const refs = useRef({});

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) setVisible(v => ({ ...v, [e.target.dataset.id]: true }));
      });
    }, { threshold: 0.12 });
    Object.values(refs.current).forEach(el => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);

  const setRef = (id) => el => { if (el) { el.dataset.id = id; refs.current[id] = el; } };

  const FEATURES = [
    { icon:'🤖', title:'AI Trip Planner', desc:'Get a complete day-by-day itinerary with hotels, costs, and activities — generated in seconds.', color:'#FF6B35' },
    { icon:'🌐', title:'5 Languages', desc:'Fully available in English, ಕನ್ನಡ, हिंदी, తెలుగు, and தமிழ் — for every Indian traveler.', color:'#E91E8C' },
    { icon:'🤝', title:'Community Driven', desc:'Real travelers share real places. Users can add their own hidden gems for others to discover.', color:'#009688' },
    { icon:'🗺️', title:'Maps & Routes', desc:'See exactly where places are on an interactive map and how to reach them from anywhere.', color:'#3F51B5' },
    { icon:'🏨', title:'Hotel Suggestions', desc:'Get nearby hotel recommendations with prices for every destination you explore.', color:'#F7931E' },
    { icon:'⚡', title:'Admin Verified', desc:'All user-submitted places are reviewed and verified by our team before going live.', color:'#9C27B0' },
  ];

  const STATS = [
    { num:'500+', label:'Hidden Places', icon:'📍' },
    { num:'28', label:'States Covered', icon:'🗺️' },
    { num:'10K+', label:'Happy Travelers', icon:'😊' },
    { num:'5', label:'Languages', icon:'🌐' },
  ];

  const TEAM_VALUES = [
    { icon:'🌿', title:'Authenticity', desc:'We celebrate real, undiscovered places — not just tourist traps.' },
    { icon:'🤲', title:'Community First', desc:'Every feature we build puts local travelers and contributors at the center.' },
    { icon:'🔍', title:'Curiosity', desc:'We believe the best trips start with a single question: "What\'s over there?"' },
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Nunito:wght@300;400;600;700;800&display=swap');
        *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
        :root{--sunrise:#FF6B35;--marigold:#F7931E;--rose:#E91E8C;--teal:#009688;--indigo:#3F51B5;
          --cream:#FFF8F0;--sand:#FFF3E0;--warm:#FFFDF9;--dark:#2D1B00;--mid:#6B4226;--light:#A0826D;}
        body{font-family:'Nunito',sans-serif;background:var(--warm);color:var(--dark);overflow-x:hidden}
        ::-webkit-scrollbar{width:5px}::-webkit-scrollbar-track{background:var(--sand)}
        ::-webkit-scrollbar-thumb{background:linear-gradient(var(--sunrise),var(--rose));border-radius:3px}

        @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-22px) rotate(5deg)}}
        @keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}66%{border-radius:50% 30% 60% 40%/40% 70% 30% 60%}}
        @keyframes floatSlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-18px)}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes spinR{from{transform:rotate(360deg)}to{transform:rotate(0)}}
        @keyframes shimmerTxt{0%{background-position:0% 50%}100%{background-position:300% 50%}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(32px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeLeft{from{opacity:0;transform:translateX(-28px)}to{opacity:1;transform:translateX(0)}}
        @keyframes fadeRight{from{opacity:0;transform:translateX(28px)}to{opacity:1;transform:translateX(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.85)}to{opacity:1;transform:scale(1)}}
        @keyframes pulseGlow{0%,100%{box-shadow:0 0 18px rgba(255,107,53,.3)}50%{box-shadow:0 0 44px rgba(255,107,53,.65)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes countUp{from{opacity:0;transform:scale(.7)}to{opacity:1;transform:scale(1)}}
        @keyframes streakIn{from{width:0}to{width:28px}}

        .reveal{opacity:0}.reveal.vis{animation:fadeUp .7s ease forwards}
        .reveal-l{opacity:0}.reveal-l.vis{animation:fadeLeft .7s ease forwards}
        .reveal-r{opacity:0}.reveal-r.vis{animation:fadeRight .7s ease forwards}
        .reveal-s{opacity:0}.reveal-s.vis{animation:scaleIn .65s cubic-bezier(.34,1.56,.64,1) forwards}

        /* PAGE */
        .about-page{min-height:100vh;background:var(--warm);overflow-x:hidden;position:relative}
        .ab-blob{position:absolute;filter:blur(55px);opacity:.38;animation:blob 12s ease-in-out infinite,floatSlow 8s ease-in-out infinite}
        .ab1{width:500px;height:500px;background:radial-gradient(#FF6B35,#F7931E);top:-120px;left:-90px;animation-delay:0s}
        .ab2{width:360px;height:360px;background:radial-gradient(#E91E8C,#9C27B0);top:30%;right:-80px;animation-delay:-4s}
        .ab3{width:280px;height:280px;background:radial-gradient(#009688,#3F51B5);bottom:20%;left:20%;animation-delay:-7s}
        .ab-ring{position:absolute;border-radius:50%;top:50vh;left:50%;transform:translate(-50%,-50%)}
        .abr1{width:580px;height:580px;border:2px solid rgba(255,107,53,.1);animation:spin 24s linear infinite}
        .abr2{width:400px;height:400px;border:2px solid rgba(233,30,140,.08);animation:spinR 18s linear infinite}
        .ab-particle{position:absolute;border-radius:50%;animation:float 5s ease-in-out infinite}

        /* HERO */
        .ab-hero{min-height:88vh;display:flex;align-items:center;justify-content:center;
          position:relative;padding:80px 40px;
          background:linear-gradient(160deg,#FFF8F0 0%,#FFE8CC 30%,#FFD4E8 65%,#E0D4FF 100%)}
        .ab-hero-content{max-width:820px;margin:0 auto;text-align:center;position:relative;z-index:2}
        .ab-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.78);
          backdrop-filter:blur(12px);border:1.5px solid rgba(255,107,53,.3);border-radius:100px;
          padding:7px 20px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;
          color:var(--sunrise);margin-bottom:22px;animation:fadeUp .5s ease .1s both,pulseGlow 3s ease-in-out infinite}
        .ab-title{font-family:'Playfair Display',serif;font-size:clamp(52px,9vw,106px);font-weight:900;
          line-height:.92;color:var(--dark);margin-bottom:12px;animation:fadeUp .6s ease .3s both}
        .ab-title .shimmer{background:linear-gradient(90deg,var(--sunrise),var(--marigold),var(--rose),var(--indigo),var(--sunrise));
          background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
          animation:shimmerTxt 4s linear infinite}
        .ab-hero-sub{font-size:20px;color:var(--mid);line-height:1.75;max-width:580px;margin:20px auto 0;
          font-weight:400;animation:fadeUp .6s ease .5s both}

        /* STATS STRIP */
        .stats-strip{padding:0 40px;position:relative;z-index:10;margin-top:-44px}
        .stats-inner{max-width:1000px;margin:0 auto;
          background:white;border-radius:28px;padding:8px;
          box-shadow:0 12px 56px rgba(0,0,0,.1);border:1.5px solid rgba(255,107,53,.1);
          display:grid;grid-template-columns:repeat(4,1fr);overflow:hidden}
        .stat-item{padding:28px 20px;text-align:center;border-right:1px solid rgba(0,0,0,.06);position:relative}
        .stat-item:last-child{border-right:none}
        .stat-icon-sm{font-size:28px;margin-bottom:8px;display:block;animation:bounce 3s ease-in-out infinite}
        .stat-num-lg{font-family:'Playfair Display',serif;font-size:40px;font-weight:900;line-height:1;
          background:linear-gradient(135deg,var(--sunrise),var(--marigold));
          -webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;animation:countUp .6s ease}
        .stat-label-sm{font-size:13px;color:var(--light);font-weight:700;margin-top:4px;text-transform:uppercase;letter-spacing:.5px}

        /* SECTION */
        .ab-section{padding:88px 40px;max-width:1100px;margin:0 auto}
        .eyebrow-row{display:inline-flex;align-items:center;gap:10px;font-size:12px;font-weight:800;
          letter-spacing:3px;text-transform:uppercase;color:var(--sunrise);margin-bottom:14px}
        .eyebrow-line{width:28px;height:2.5px;background:linear-gradient(90deg,var(--sunrise),var(--marigold));
          border-radius:2px;animation:streakIn .8s ease}
        .sec-title{font-family:'Playfair Display',serif;font-size:clamp(34px,5vw,54px);font-weight:900;
          color:var(--dark);line-height:1.05;margin-bottom:16px}
        .sec-sub{font-size:17px;color:var(--light);line-height:1.75;max-width:520px}

        /* MISSION */
        .mission-grid{display:grid;grid-template-columns:1fr 1fr;gap:60px;align-items:center}
        .mission-text p{font-size:16px;color:var(--mid);line-height:1.9;margin-bottom:18px}
        .mission-visual{background:linear-gradient(135deg,#FFF8F0,#FFE0B2,#FCE4EC);
          border-radius:32px;padding:48px 36px;text-align:center;
          border:2px solid rgba(255,107,53,.1);box-shadow:0 8px 48px rgba(255,107,53,.1);
          position:relative;overflow:hidden;animation:floatSlow 6s ease-in-out infinite}
        .mission-visual::before{content:'';position:absolute;top:-60px;right:-60px;width:200px;height:200px;
          background:radial-gradient(rgba(255,107,53,.15),transparent 70%);border-radius:50%;
          animation:floatSlow 5s ease-in-out infinite}
        .mv-emoji{font-size:72px;display:block;margin-bottom:20px;animation:bounce 3s ease-in-out infinite}
        .mv-title{font-family:'Playfair Display',serif;font-size:26px;font-weight:900;color:var(--dark);margin-bottom:8px}
        .mv-sub{font-size:14px;color:var(--light);font-weight:700;line-height:1.6}
        .mv-tags{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:20px}
        .mv-tag{background:rgba(255,107,53,.1);border:1px solid rgba(255,107,53,.2);
          border-radius:100px;padding:6px 16px;font-size:13px;font-weight:700;color:var(--sunrise)}

        /* FEATURES */
        .ab-features-bg{background:linear-gradient(180deg,var(--warm),var(--sand));padding:80px 0}
        .features-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;margin-top:48px}
        .feat-card{background:white;border-radius:24px;padding:32px 26px;
          border:2px solid rgba(0,0,0,.05);box-shadow:0 4px 24px rgba(0,0,0,.07);
          transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s;
          position:relative;overflow:hidden;opacity:0}
        .feat-card.vis{animation:scaleIn .6s ease forwards}
        .feat-card::before{content:'';position:absolute;top:0;left:0;right:0;height:3px;border-radius:24px 24px 0 0}
        .feat-card:hover{transform:translateY(-8px);box-shadow:0 20px 56px rgba(0,0,0,.13)}
        .feat-icon{font-size:40px;margin-bottom:18px;display:block;animation:bounce 3s ease-in-out infinite}
        .feat-card h3{font-family:'Playfair Display',serif;font-size:20px;font-weight:700;color:var(--dark);margin-bottom:10px}
        .feat-card p{font-size:14px;color:var(--mid);line-height:1.75}

        /* VALUES */
        .values-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-top:48px}
        .val-card{background:linear-gradient(135deg,#FFF8F0,#FFE8CC);border-radius:24px;padding:36px 28px;
          border:2px solid rgba(255,107,53,.1);text-align:center;
          transition:transform .3s,box-shadow .3s;opacity:0}
        .val-card.vis{animation:fadeUp .6s ease forwards}
        .val-card:hover{transform:translateY(-6px);box-shadow:0 16px 48px rgba(255,107,53,.15)}
        .val-icon{font-size:44px;margin-bottom:16px;display:block;animation:bounce 3s ease-in-out infinite}
        .val-card h3{font-family:'Playfair Display',serif;font-size:22px;font-weight:700;color:var(--dark);margin-bottom:10px}
        .val-card p{font-size:14px;color:var(--mid);line-height:1.75}

        /* STORY TIMELINE */
        .story-grid{display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:start;margin-top:48px}
        .story-item{display:flex;gap:20px;padding:24px;background:white;border-radius:20px;
          border:1.5px solid rgba(0,0,0,.05);box-shadow:0 4px 20px rgba(0,0,0,.06);
          transition:transform .25s,box-shadow .25s;opacity:0}
        .story-item.vis{animation:fadeLeft .6s ease forwards}
        .story-item:hover{transform:translateY(-4px);box-shadow:0 12px 36px rgba(0,0,0,.1)}
        .story-icon-wrap{width:52px;height:52px;border-radius:14px;display:flex;align-items:center;justify-content:center;
          font-size:24px;flex-shrink:0;background:linear-gradient(135deg,#FFF8F0,#FFE8CC)}
        .story-item h3{font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--dark);margin-bottom:6px}
        .story-item p{font-size:14px;color:var(--mid);line-height:1.7}

        /* CTA */
        .ab-cta-wrap{padding:88px 40px;background:linear-gradient(135deg,#FFF8F0,#FFE8D6,#FFD4E8)}
        .ab-cta-inner{max-width:720px;margin:0 auto;text-align:center}
        .cta-title{font-family:'Playfair Display',serif;font-size:clamp(38px,6vw,60px);font-weight:900;
          color:var(--dark);margin-bottom:16px}
        .cta-sub{font-size:18px;color:var(--mid);line-height:1.75;max-width:480px;margin:0 auto 40px}
        .cta-btns{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
        .btn-big-grad{display:inline-flex;align-items:center;gap:8px;
          background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;
          text-decoration:none;border-radius:100px;padding:18px 44px;
          font-size:16px;font-weight:800;box-shadow:0 8px 32px rgba(255,107,53,.4);
          transition:transform .2s,box-shadow .2s;animation:pulseGlow 3s ease-in-out infinite}
        .btn-big-grad:hover{transform:scale(1.04);box-shadow:0 14px 48px rgba(255,107,53,.55)}
        .btn-big-outl{display:inline-flex;align-items:center;gap:8px;
          background:white;color:var(--mid);border:2px solid rgba(0,0,0,.1);
          text-decoration:none;border-radius:100px;padding:18px 36px;
          font-size:16px;font-weight:800;transition:all .2s}
        .btn-big-outl:hover{border-color:var(--sunrise);color:var(--sunrise)}

        /* WAVE */
        .wave-div{display:block;width:100%;margin-bottom:-2px}

        @media(max-width:900px){
          .mission-grid{grid-template-columns:1fr}.stats-inner{grid-template-columns:repeat(2,1fr)}
          .features-grid{grid-template-columns:1fr}.values-grid{grid-template-columns:1fr}
          .story-grid{grid-template-columns:1fr}.ab-section{padding:56px 20px}
        }
      `}</style>

      <div className="about-page">
        <div className="ab-blob ab1"/><div className="ab-blob ab2"/><div className="ab-blob ab3"/>
        <div className="ab-ring abr1"/><div className="ab-ring abr2"/>
        {[...Array(10)].map((_,i)=>(
          <div key={i} className="ab-particle" style={{
            width:`${6+(i%3)*5}px`,height:`${6+(i%3)*5}px`,
            left:`${(i*9+5)%90}%`,top:`${(i*13+8)%80}%`,
            background:['#FF6B35','#F7931E','#F5C518','#E91E8C','#3F51B5'][i%5],
            opacity:.18,animationDelay:`${i*.45}s`,animationDuration:`${5+i%3}s`,
          }}/>
        ))}

        {/* HERO */}
        <div className="ab-hero">
          <div className="ab-hero-content">
            <div className="ab-eyebrow">🗺️ Our Story</div>
            <h1 className="ab-title">About<br/><span className="shimmer">Hidden India</span></h1>
            <p className="ab-hero-sub">
              Discover the story behind India's most loved travel discovery platform — built by travelers, for travelers.
            </p>
          </div>
        </div>

        <svg className="wave-div" viewBox="0 0 1440 60" preserveAspectRatio="none" style={{background:'var(--warm)'}}>
          <path fill="var(--warm)" d="M0,0 C360,60 1080,0 1440,40 L1440,0 Z"/>
        </svg>

        {/* STATS */}
        <div className="stats-strip">
          <div className="stats-inner">
            {STATS.map((s,i)=>(
              <div key={s.label} className={`stat-item reveal-s ${visible[`st-${i}`]?'vis':''}`}
                ref={setRef(`st-${i}`)} style={{animationDelay:`${i*.1}s`}}>
                <span className="stat-icon-sm" style={{animationDelay:`${i*.3}s`}}>{s.icon}</span>
                <div className="stat-num-lg">{s.num}</div>
                <div className="stat-label-sm">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* MISSION */}
        <div className="ab-section">
          <div className={`reveal-l ${visible['mission']?'vis':''}`} ref={setRef('mission')}>
            <div className="eyebrow-row"><span className="eyebrow-line"/>Our Mission</div>
            <h2 className="sec-title">We Believe Every<br/>Corner of India Has<br/>a Story to Tell</h2>
          </div>
          <div className="mission-grid" style={{marginTop:48}}>
            <div className={`mission-text reveal-l ${visible['mt']?'vis':''}`} ref={setRef('mt')}>
              <p>Hidden India was born from a simple belief — India has thousands of breathtaking destinations that most people never discover. From secret waterfalls deep in Karnataka forests to forgotten temples in Rajasthan deserts, incredible places are waiting just off the beaten path.</p>
              <p>We combine the power of AI with a passionate community of travelers to help you find, plan, and experience India's most incredible places — whether they're hidden gems whispered about by locals or iconic landmarks that deserve a second look.</p>
              <p>Our platform is built by travelers, for travelers. Every place listed has been explored, loved, and shared by real people who believe India deserves to be fully discovered — one hidden gem at a time.</p>
            </div>
            <div className={`reveal-r ${visible['mv']?'vis':''}`} ref={setRef('mv')}>
              <div className="mission-visual">
                <span className="mv-emoji">🗺️</span>
                <div className="mv-title">Exploring India Together</div>
                <div className="mv-sub">A community platform built on the love of discovery, culture, and authentic travel experiences.</div>
                <div className="mv-tags">
                  <span className="mv-tag">500+ Places</span>
                  <span className="mv-tag">5 Languages</span>
                  <span className="mv-tag">AI Planning</span>
                  <span className="mv-tag">Community Verified</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FEATURES */}
        <div className="ab-features-bg">
          <div className="ab-section" style={{paddingTop:0,paddingBottom:0}}>
            <div className={`reveal ${visible['feat-hdr']?'vis':''}`} ref={setRef('feat-hdr')}>
              <div className="eyebrow-row"><span className="eyebrow-line"/>What We Offer</div>
              <h2 className="sec-title">What Makes Us<br/>Different</h2>
              <p className="sec-sub">Built for Indian travelers with features that make discovery seamless and planning effortless.</p>
            </div>
            <div className="features-grid">
              {FEATURES.map((f,i)=>(
                <div key={f.title} className={`feat-card ${visible[`fc-${i}`]?'vis':''}`}
                  ref={setRef(`fc-${i}`)} style={{animationDelay:`${i*.09}s`,['--c']:f.color}}>
                  <div style={{position:'absolute',top:0,left:0,right:0,height:'3px',borderRadius:'24px 24px 0 0',background:`linear-gradient(90deg,${f.color},${f.color}88)`}}/>
                  <span className="feat-icon" style={{animationDelay:`${i*.3}s`}}>{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* VALUES */}
        <div className="ab-section">
          <div className={`reveal ${visible['val-hdr']?'vis':''}`} ref={setRef('val-hdr')} style={{textAlign:'center'}}>
            <div className="eyebrow-row" style={{justifyContent:'center'}}><span className="eyebrow-line"/>What Drives Us</div>
            <h2 className="sec-title" style={{textAlign:'center'}}>Our Core Values</h2>
          </div>
          <div className="values-grid">
            {TEAM_VALUES.map((v,i)=>(
              <div key={v.title} className={`val-card ${visible[`vc-${i}`]?'vis':''}`}
                ref={setRef(`vc-${i}`)} style={{animationDelay:`${i*.12}s`}}>
                <span className="val-icon" style={{animationDelay:`${i*.3}s`}}>{v.icon}</span>
                <h3>{v.title}</h3>
                <p>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* HOW IT STARTED */}
        <div style={{background:'linear-gradient(135deg,#FFF8F0,#FFE8CC)',padding:'80px 0'}}>
          <div className="ab-section" style={{paddingTop:0,paddingBottom:0}}>
            <div className={`reveal ${visible['story-hdr']?'vis':''}`} ref={setRef('story-hdr')}>
              <div className="eyebrow-row"><span className="eyebrow-line"/>How It Works</div>
              <h2 className="sec-title">Built for Every<br/>Kind of Traveller</h2>
            </div>
            <div className="story-grid">
              {[
                {icon:'🔍', title:'Discover Hidden Places', desc:'Search from 500+ hidden and famous destinations across all 28 Indian states with rich history and local insights.'},
                {icon:'🤖', title:'AI Plans Your Trip', desc:'Tell our AI your destination, budget, and days — it builds a complete itinerary with hotels, routes, and costs instantly.'},
                {icon:'📸', title:'Share Your Discoveries', desc:'Found a secret spot? Add it to the platform with photos, history, and tips. Help others discover what you\'ve found.'},
                {icon:'🗺️', title:'Navigate With Confidence', desc:'Every place includes a map pin, directions, best time to visit, entry fees, and activities — all in one place.'},
              ].map((s,i)=>(
                <div key={s.title} className={`story-item ${visible[`si-${i}`]?'vis':''}`}
                  ref={setRef(`si-${i}`)} style={{animationDelay:`${i*.1}s`}}>
                  <div className="story-icon-wrap">{s.icon}</div>
                  <div><h3>{s.title}</h3><p>{s.desc}</p></div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA */}
        <div className="ab-cta-wrap">
          <div className={`ab-cta-inner reveal-s ${visible['cta']?'vis':''}`} ref={setRef('cta')}>
            <h2 className="cta-title">Ready to Explore India? 🌏</h2>
            <p className="cta-sub">Join thousands of travelers discovering India's hidden wonders every day. It's free.</p>
            <div className="cta-btns">
              <Link to="/places" className="btn-big-grad">Explore Places →</Link>
              <Link to="/register" className="btn-big-outl">Create Free Account</Link>
            </div>
          </div>
        </div>

      </div>
    </>
  );
}

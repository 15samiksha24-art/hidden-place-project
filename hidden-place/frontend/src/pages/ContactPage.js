import React, { useState, useEffect, useRef } from 'react';

const SUBJECTS = [
  { icon: '🐛', label: 'Report a Bug' },
  { icon: '💡', label: 'Suggest a Feature' },
  { icon: '📍', label: 'Report a Place' },
  { icon: '🤝', label: 'Partnership' },
  { icon: '❓', label: 'General Question' },
  { icon: '💬', label: 'Other' },
];

const INFO_ITEMS = [
  { icon: '📧', label: 'Email Us', value: 'hello@hiddenplace.in', sub: 'Replies within 24 hours' },
  { icon: '📍', label: 'Based In', value: 'Bengaluru, Karnataka', sub: 'India 🇮🇳' },
  { icon: '⏱️', label: 'Response Time', value: 'Within 24 Hours', sub: 'Mon–Sat, 9am–6pm IST' },
  { icon: '🌐', label: 'Languages', value: 'English · ಕನ್ನಡ · हिंदी', sub: 'తెలుగు · தமிழ்' },
];

const FAQS = [
  { q: 'How do I add a place?', a: 'Create a free account, then use the "Add Place" button. Submissions are reviewed within 24 hours.' },
  { q: 'Is Hidden Place free?', a: 'Yes, completely free for travelers. Browse, save, and plan trips at no cost.' },
  { q: 'How does the AI trip planner work?', a: 'Enter your destination, budget, and interests — our AI builds a full day-by-day itinerary with hotels and cost estimates.' },
  { q: 'Can I suggest places outside Karnataka?', a: 'Currently we focus on Karnataka, but India-wide expansion is coming soon!' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [activeSubject, setActiveSubject] = useState(null);
  const [openFaq, setOpenFaq] = useState(null);
  const [focused, setFocused] = useState(null);
  const [charCount, setCharCount] = useState(0);
  const [visible, setVisible] = useState({});
  const refs = useRef({});

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setVisible(v => ({ ...v, [e.target.dataset.id]: true })); });
    }, { threshold: 0.12 });
    Object.values(refs.current).forEach(el => el && obs.observe(el));
    return () => obs.disconnect();
  }, []);
  const setRef = id => el => { if (el) { el.dataset.id = id; refs.current[id] = el; } };

  const handleSubmit = e => {
    e.preventDefault();
    setSent(true);
  };

  const reset = () => {
    setSent(false);
    setForm({ name: '', email: '', subject: '', message: '' });
    setActiveSubject(null);
    setCharCount(0);
  };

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

        @keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-20px) rotate(5deg)}}
        @keyframes blob{0%,100%{border-radius:60% 40% 30% 70%/60% 30% 70% 40%}33%{border-radius:30% 60% 70% 40%/50% 60% 30% 60%}66%{border-radius:50% 30% 60% 40%/40% 70% 30% 60%}}
        @keyframes floatSlow{0%,100%{transform:translateY(0)}50%{transform:translateY(-16px)}}
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes spinR{from{transform:rotate(360deg)}to{transform:rotate(0)}}
        @keyframes shimmerTxt{0%{background-position:0% 50%}100%{background-position:300% 50%}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeLeft{from{opacity:0;transform:translateX(-24px)}to{opacity:1;transform:translateX(0)}}
        @keyframes fadeRight{from{opacity:0;transform:translateX(24px)}to{opacity:1;transform:translateX(0)}}
        @keyframes scaleIn{from{opacity:0;transform:scale(0.88)}to{opacity:1;transform:scale(1)}}
        @keyframes pulseGlow{0%,100%{box-shadow:0 0 16px rgba(255,107,53,.28)}50%{box-shadow:0 0 42px rgba(255,107,53,.62)}}
        @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
        @keyframes successPop{from{opacity:0;transform:scale(.7) rotate(-10deg)}to{opacity:1;transform:scale(1) rotate(0)}}
        @keyframes ringExp{from{transform:translate(-50%,-50%) scale(.6);opacity:.8}to{transform:translate(-50%,-50%) scale(2.4);opacity:0}}
        @keyframes streakIn{from{width:0}to{width:28px}}
        @keyframes infoIn{from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)}}
        @keyframes faqSlide{from{opacity:0;max-height:0;transform:translateY(-6px)}to{opacity:1;max-height:300px;transform:translateY(0)}}
        @keyframes sparkle{0%,100%{opacity:0;transform:scale(0)}50%{opacity:1;transform:scale(1)}}
        @keyframes dotPulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.9);opacity:.4}}

        .reveal{opacity:0}.reveal.vis{animation:fadeUp .7s ease forwards}
        .reveal-l{opacity:0}.reveal-l.vis{animation:fadeLeft .7s ease forwards}
        .reveal-r{opacity:0}.reveal-r.vis{animation:fadeRight .7s ease forwards}
        .reveal-s{opacity:0}.reveal-s.vis{animation:scaleIn .65s cubic-bezier(.34,1.56,.64,1) forwards}

        /* PAGE */
        .cp-page{min-height:100vh;background:var(--warm);overflow-x:hidden;position:relative}
        .cp-blob{position:absolute;filter:blur(55px);opacity:.36;animation:blob 12s ease-in-out infinite,floatSlow 8s ease-in-out infinite}
        .cb1{width:480px;height:480px;background:radial-gradient(#FF6B35,#F7931E);top:-120px;left:-80px;animation-delay:0s}
        .cb2{width:360px;height:360px;background:radial-gradient(#E91E8C,#9C27B0);top:45%;right:-70px;animation-delay:-4s}
        .cb3{width:240px;height:240px;background:radial-gradient(#009688,#3F51B5);bottom:15%;left:25%;animation-delay:-7s}
        .cp-ring{position:absolute;border-radius:50%;top:50vh;left:50%;transform:translate(-50%,-50%)}
        .cr1{width:580px;height:580px;border:2px solid rgba(255,107,53,.1);animation:spin 22s linear infinite}
        .cr2{width:400px;height:400px;border:2px solid rgba(233,30,140,.08);animation:spinR 16s linear infinite}
        .cp-particle{position:absolute;border-radius:50%;animation:float 5s ease-in-out infinite}

        /* HERO */
        .cp-hero{position:relative;overflow:hidden;padding:68px 40px 80px;text-align:center;
          background:linear-gradient(160deg,#FFF8F0 0%,#FFE8CC 35%,#FFD4E8 70%,#E8D4FF 100%)}
        .cp-hero-inner{position:relative;z-index:2;max-width:680px;margin:0 auto}
        .cp-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.78);
          backdrop-filter:blur(14px);border:1.5px solid rgba(255,107,53,.3);border-radius:100px;
          padding:7px 20px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;
          color:var(--sunrise);margin-bottom:20px;animation:fadeUp .5s ease .1s both,pulseGlow 3s ease-in-out infinite}
        .dot-pulse{display:inline-block;width:7px;height:7px;border-radius:50%;background:var(--sunrise);animation:dotPulse 1.5s ease-in-out infinite}
        .cp-title{font-family:'Playfair Display',serif;font-size:clamp(52px,9vw,96px);font-weight:900;
          line-height:.92;color:var(--dark);margin-bottom:14px;animation:fadeUp .6s ease .3s both}
        .cp-shimmer{background:linear-gradient(90deg,var(--sunrise),var(--marigold),var(--rose),var(--indigo),var(--sunrise));
          background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
          animation:shimmerTxt 4s linear infinite}
        .cp-sub{font-size:18px;color:var(--mid);line-height:1.8;animation:fadeUp .6s ease .5s both}

        /* BODY */
        .cp-body{max-width:1200px;margin:0 auto;padding:48px 40px 88px;position:relative;z-index:2}

        /* MAIN GRID */
        .cp-grid{display:grid;grid-template-columns:420px 1fr;gap:32px;align-items:start;margin-bottom:56px}

        /* INFO PANEL */
        .cp-info{display:flex;flex-direction:column;gap:16px}
        .info-hdr{margin-bottom:8px}
        .info-eyebrow{display:inline-flex;align-items:center;gap:8px;font-size:12px;font-weight:800;
          letter-spacing:3px;text-transform:uppercase;color:var(--sunrise);margin-bottom:10px}
        .eyebrow-bar{width:28px;height:2.5px;background:linear-gradient(90deg,var(--sunrise),var(--marigold));
          border-radius:2px;animation:streakIn .8s ease}
        .info-title{font-family:'Playfair Display',serif;font-size:36px;font-weight:900;color:var(--dark);line-height:1.05;margin-bottom:10px}
        .info-sub{font-size:15px;color:var(--light);line-height:1.7}

        .info-card{background:white;border-radius:20px;padding:20px 20px;display:flex;align-items:flex-start;gap:16px;
          border:1.5px solid rgba(0,0,0,.05);box-shadow:0 4px 18px rgba(0,0,0,.07);
          transition:transform .3s cubic-bezier(.34,1.56,.64,1),box-shadow .3s,border-color .3s;
          opacity:0;position:relative;overflow:hidden}
        .info-card.vis{animation:infoIn .5s ease forwards}
        .info-card:hover{transform:translateY(-4px) scale(1.01);box-shadow:0 12px 40px rgba(255,107,53,.15);border-color:rgba(255,107,53,.2)}
        .info-card::before{content:'';position:absolute;top:0;left:0;width:4px;height:100%;
          background:linear-gradient(180deg,var(--sunrise),var(--marigold))}
        .info-icon-wrap{width:48px;height:48px;border-radius:14px;display:flex;align-items:center;justify-content:center;
          font-size:22px;flex-shrink:0;background:linear-gradient(135deg,var(--sand),var(--cream));animation:bounce 3s ease-in-out infinite}
        .info-text strong{display:block;font-size:15px;font-weight:800;color:var(--dark);margin-bottom:3px}
        .info-text p{font-size:14px;color:var(--mid);font-weight:700;margin-bottom:2px}
        .info-text span{font-size:12px;color:var(--light);font-weight:600}

        /* FORM CARD */
        .cp-form-card{background:rgba(255,255,255,.93);backdrop-filter:blur(20px);border-radius:28px;
          padding:36px 36px 32px;border:1.5px solid rgba(255,107,53,.12);box-shadow:0 8px 48px rgba(0,0,0,.09)}

        .form-card-hdr{margin-bottom:28px}
        .form-card-title{font-family:'Playfair Display',serif;font-size:28px;font-weight:900;color:var(--dark);margin-bottom:6px}
        .form-card-sub{font-size:14px;color:var(--light);font-weight:600}

        /* SUBJECT PICKER */
        .subject-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:24px}
        .subj-btn{display:flex;flex-direction:column;align-items:center;gap:5px;padding:12px 8px;
          border-radius:14px;border:2px solid rgba(0,0,0,.07);background:white;cursor:pointer;
          font-family:'Nunito',sans-serif;font-size:12px;font-weight:700;color:var(--mid);
          transition:all .22s}
        .subj-btn-icon{font-size:22px;animation:bounce 3s ease-in-out infinite}
        .subj-btn:hover{border-color:var(--sunrise);color:var(--sunrise);transform:translateY(-2px)}
        .subj-btn.on{background:linear-gradient(135deg,rgba(255,107,53,.1),rgba(247,147,30,.07));
          border-color:var(--sunrise);color:var(--sunrise);box-shadow:0 4px 16px rgba(255,107,53,.2)}

        /* FIELDS */
        .frow{display:grid;grid-template-columns:1fr 1fr;gap:14px}
        .fgroup{margin-bottom:20px}
        .flabel{display:block;font-size:13px;font-weight:800;color:var(--dark);margin-bottom:7px;letter-spacing:.3px}
        .req{color:var(--sunrise)}
        .finput,.ftextarea{width:100%;background:white;border:2px solid rgba(0,0,0,.07);
          border-radius:14px;padding:13px 16px;font-family:'Nunito',sans-serif;font-size:15px;color:var(--dark);
          outline:none;transition:border-color .25s,box-shadow .25s,transform .2s}
        .finput:focus,.ftextarea:focus{border-color:var(--sunrise);box-shadow:0 0 0 4px rgba(255,107,53,.1);transform:scale(1.005)}
        .ftextarea{resize:vertical;line-height:1.65}
        .char-hint{display:flex;justify-content:space-between;margin-top:5px}
        .char-hint span{font-size:12px;color:var(--light);font-weight:600}

        /* SUBMIT */
        .submit-btn{width:100%;background:linear-gradient(135deg,var(--sunrise),var(--rose));color:white;
          border:none;border-radius:16px;padding:18px;font-family:'Nunito',sans-serif;
          font-size:16px;font-weight:800;cursor:pointer;
          box-shadow:0 8px 28px rgba(255,107,53,.42);
          transition:transform .2s,box-shadow .2s;animation:pulseGlow 3s ease-in-out infinite;margin-top:4px}
        .submit-btn:hover{transform:scale(1.02);box-shadow:0 14px 40px rgba(255,107,53,.58)}
        .submit-note{text-align:center;font-size:12px;color:var(--light);font-weight:600;margin-top:12px}

        /* SUCCESS */
        .cp-success{position:relative;text-align:center;padding:60px 36px;
          background:rgba(255,255,255,.93);backdrop-filter:blur(20px);border-radius:28px;
          border:1.5px solid rgba(255,107,53,.12);box-shadow:0 8px 48px rgba(0,0,0,.09);overflow:hidden}
        .succ-ring{position:absolute;border-radius:50%;top:50%;left:50%;border:3px solid rgba(255,107,53,.2)}
        .sr1{width:280px;height:280px;animation:ringExp 2s ease-out infinite}
        .sr2{width:280px;height:280px;animation:ringExp 2s ease-out infinite;animation-delay:-.8s}
        .succ-icon{font-size:72px;display:block;margin-bottom:20px;animation:successPop .6s cubic-bezier(.34,1.56,.64,1) both}
        .succ-sparkles{position:absolute;top:0;left:0;right:0;bottom:0;pointer-events:none}
        .sparkle{position:absolute;font-size:20px;animation:sparkle 2s ease-in-out infinite}
        .cp-success h2{font-family:'Playfair Display',serif;font-size:36px;font-weight:900;color:var(--dark);margin-bottom:12px}
        .cp-success p{font-size:16px;color:var(--mid);line-height:1.75;max-width:360px;margin:0 auto 28px}
        .succ-again-btn{display:inline-flex;align-items:center;gap:8px;background:white;
          color:var(--sunrise);border:2px solid rgba(255,107,53,.25);border-radius:100px;
          padding:12px 28px;font-family:'Nunito',sans-serif;font-size:15px;font-weight:800;
          cursor:pointer;transition:all .2s}
        .succ-again-btn:hover{background:var(--sunrise);color:white;border-color:var(--sunrise);
          box-shadow:0 6px 22px rgba(255,107,53,.4)}

        /* FAQ */
        .faq-section{max-width:720px;margin:0 auto}
        .faq-hdr{text-align:center;margin-bottom:32px}
        .faq-item{background:white;border-radius:18px;overflow:hidden;margin-bottom:12px;
          border:1.5px solid rgba(0,0,0,.05);box-shadow:0 3px 14px rgba(0,0,0,.06);
          transition:border-color .25s,box-shadow .25s}
        .faq-item:hover{border-color:rgba(255,107,53,.18);box-shadow:0 6px 24px rgba(255,107,53,.1)}
        .faq-q{width:100%;display:flex;align-items:center;justify-content:space-between;
          padding:18px 22px;background:none;border:none;cursor:pointer;
          font-family:'Nunito',sans-serif;font-size:15px;font-weight:800;color:var(--dark);text-align:left;gap:12px}
        .faq-q:hover{color:var(--sunrise)}
        .faq-arrow{font-size:18px;color:var(--light);flex-shrink:0;transition:transform .3s}
        .faq-arrow.open{transform:rotate(180deg);color:var(--sunrise)}
        .faq-a{padding:0 22px 18px;font-size:14px;color:var(--mid);line-height:1.8;
          font-weight:600;border-top:1px solid rgba(0,0,0,.05);padding-top:14px;
          animation:faqSlide .3s ease}

        /* WAVE */
        .cp-wave{display:block;width:100%;margin-bottom:-2px}

        @media(max-width:900px){
          .cp-grid{grid-template-columns:1fr;gap:24px}
          .cp-body{padding:32px 20px 60px}
          .cp-hero{padding:48px 20px 60px}
          .frow{grid-template-columns:1fr}
          .subject-grid{grid-template-columns:repeat(2,1fr)}
          .cp-form-card{padding:24px 22px}
        }
      `}</style>

      <div className="cp-page">
        <div className="cp-blob cb1"/><div className="cp-blob cb2"/><div className="cp-blob cb3"/>
        <div className="cp-ring cr1"/><div className="cp-ring cr2"/>
        {[...Array(10)].map((_,i)=>(
          <div key={i} className="cp-particle" style={{
            width:`${6+(i%3)*5}px`,height:`${6+(i%3)*5}px`,
            left:`${(i*9+5)%90}%`,top:`${(i*13+10)%80}%`,
            background:['#FF6B35','#F7931E','#F5C518','#E91E8C','#009688'][i%5],
            opacity:.18,animationDelay:`${i*.5}s`,animationDuration:`${5+i%3}s`,
          }}/>
        ))}

        {/* HERO */}
        <div className="cp-hero">
          <div className="cp-hero-inner">
            <div className="cp-eyebrow"><span className="dot-pulse"/>💬 We're Here to Help</div>
            <h1 className="cp-title">Say<br/><span className="cp-shimmer">Hello!</span></h1>
            <p className="cp-sub">Questions, suggestions, bug reports, or just want to say hi — we'd love to hear from you.</p>
          </div>
        </div>

        <svg className="cp-wave" viewBox="0 0 1440 60" preserveAspectRatio="none" style={{background:'var(--warm)'}}>
          <path fill="var(--warm)" d="M0,0 C360,60 1080,0 1440,40 L1440,0 Z"/>
        </svg>

        <div className="cp-body">

          {/* MAIN GRID */}
          <div className="cp-grid">

            {/* INFO SIDE */}
            <div className="cp-info">
              <div className="info-hdr" ref={setRef('ih')} style={{opacity: visible['ih'] ? 1 : 0, animation: visible['ih'] ? 'fadeLeft .6s ease forwards' : 'none'}}>
                <div className="info-eyebrow"><span className="eyebrow-bar"/>Reach Out</div>
                <h2 className="info-title">Get in Touch</h2>
                <p className="info-sub">We're a small team of travel enthusiasts based in Bengaluru. Every message is read personally.</p>
              </div>

              {INFO_ITEMS.map((item, i) => (
                <div key={item.label} ref={setRef(`ic-${i}`)}
                  className={`info-card ${visible[`ic-${i}`] ? 'vis' : ''}`}
                  style={{animationDelay:`${i*.1}s`}}>
                  <div className="info-icon-wrap" style={{animationDelay:`${i*.3}s`}}>{item.icon}</div>
                  <div className="info-text">
                    <strong>{item.label}</strong>
                    <p>{item.value}</p>
                    <span>{item.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* FORM SIDE */}
            <div ref={setRef('form')} className={`cp-form-card reveal-r ${visible['form'] ? 'vis' : ''}`}>

              {sent ? (
                <div className="cp-success">
                  <div className="succ-ring sr1"/><div className="succ-ring sr2"/>
                  <div className="succ-sparkles">
                    {[['⭐','15%','20%','0s'],['✨','80%','15%','0.5s'],['🌟','20%','75%','1s'],['💫','75%','70%','1.5s']].map(([e,l,t,d],i)=>(
                      <span key={i} className="sparkle" style={{left:l,top:t,animationDelay:d}}>{e}</span>
                    ))}
                  </div>
                  <span className="succ-icon">🎉</span>
                  <h2>Message Sent!</h2>
                  <p>Thank you for reaching out. We read every message personally and will reply within 24 hours.</p>
                  <button className="succ-again-btn" onClick={reset}>+ Send Another Message</button>
                </div>
              ) : (
                <>
                  <div className="form-card-hdr">
                    <div className="form-card-title">Send a Message</div>
                    <p className="form-card-sub">Fill in the form below and we'll get back to you shortly.</p>
                  </div>

                  {/* SUBJECT PICKER */}
                  <div style={{marginBottom:24}}>
                    <div className="flabel">What's this about?</div>
                    <div className="subject-grid">
                      {SUBJECTS.map((s,i)=>(
                        <button key={s.label} type="button"
                          className={`subj-btn ${activeSubject===s.label?'on':''}`}
                          style={{animationDelay:`${i*.06}s`}}
                          onClick={()=>{setActiveSubject(s.label);set('subject',s.label);}}>
                          <span className="subj-btn-icon" style={{animationDelay:`${i*.3}s`}}>{s.icon}</span>
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <form onSubmit={handleSubmit}>
                    <div className="frow">
                      <div className="fgroup">
                        <label className="flabel">Your Name <span className="req">*</span></label>
                        <input className="finput" value={form.name} onChange={e=>set('name',e.target.value)}
                          placeholder="Full name" required
                          onFocus={()=>setFocused('name')} onBlur={()=>setFocused(null)}/>
                      </div>
                      <div className="fgroup">
                        <label className="flabel">Email <span className="req">*</span></label>
                        <input className="finput" type="email" value={form.email} onChange={e=>set('email',e.target.value)}
                          placeholder="you@example.com" required
                          onFocus={()=>setFocused('email')} onBlur={()=>setFocused(null)}/>
                      </div>
                    </div>

                    <div className="fgroup">
                      <label className="flabel">Message <span className="req">*</span></label>
                      <textarea className="ftextarea" value={form.message}
                        onChange={e=>{set('message',e.target.value);setCharCount(e.target.value.length);}}
                        placeholder="Tell us what's on your mind — the more detail, the better we can help..."
                        rows={5} required
                        onFocus={()=>setFocused('message')} onBlur={()=>setFocused(null)}/>
                      <div className="char-hint">
                        <span>{charCount > 0 ? '✓ Looking good!' : 'Be as detailed as possible'}</span>
                        <span style={{color: charCount > 400 ? 'var(--rose)' : 'var(--light)'}}>{charCount} chars</span>
                      </div>
                    </div>

                    <button type="submit" className="submit-btn">
                      📨 Send Message
                    </button>
                    <p className="submit-note">🔒 Your message is private. We never share your details.</p>
                  </form>
                </>
              )}
            </div>
          </div>

          {/* FAQ */}
          <div className="faq-section">
            <div className="faq-hdr" ref={setRef('faq-h')} style={{opacity: visible['faq-h'] ? 1 : 0, animation: visible['faq-h'] ? 'fadeUp .6s ease forwards' : 'none'}}>
              <div className="info-eyebrow" style={{justifyContent:'center'}}><span className="eyebrow-bar"/>Quick Answers</div>
              <h2 className="info-title" style={{textAlign:'center'}}>Frequently Asked</h2>
            </div>
            {FAQS.map((faq,i)=>(
              <div key={i} className="faq-item" ref={setRef(`faq-${i}`)}
                style={{opacity: visible[`faq-${i}`] ? 1 : 0, animation: visible[`faq-${i}`] ? `fadeUp .5s ease ${i*.1}s forwards` : 'none'}}>
                <button className="faq-q" onClick={()=>setOpenFaq(openFaq===i?null:i)}>
                  {faq.q}
                  <span className={`faq-arrow ${openFaq===i?'open':''}`}>⌄</span>
                </button>
                {openFaq===i && <div className="faq-a">{faq.a}</div>}
              </div>
            ))}
          </div>

        </div>
      </div>
    </>
  );
}
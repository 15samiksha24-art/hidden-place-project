import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const CATS = [
  { value: 'hidden', label: 'Hidden Gem', icon: '🔮' },
  { value: 'famous', label: 'Famous Place', icon: '⭐' },
  { value: 'historical', label: 'Historical', icon: '🏛️' },
  { value: 'nature', label: 'Nature', icon: '🌿' },
  { value: 'religious', label: 'Religious', icon: '🛕' },
  { value: 'adventure', label: 'Adventure', icon: '⛰️' },
];

const STEPS = ['Photos', 'Basic Info', 'Location', 'Details'];

export default function AddPlace() {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name: '', description: '', history: '',
    city: '', state: '', address: '', lat: '', lng: '',
    category: 'hidden', entryFee: '0', bestTime: '', activities: ''
  });
  const [photos, setPhotos] = useState([]);
  const [previews, setPreviews] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef();

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  const handlePhotos = (files) => {
    const arr = Array.from(files).slice(0, 5);
    if (arr.length > 5) return setError('Maximum 5 photos allowed');
    setPhotos(arr);
    setPreviews(arr.map(f => URL.createObjectURL(f)));
    setError('');
  };

  const removePhoto = (i) => {
    setPhotos(p => p.filter((_, idx) => idx !== i));
    setPreviews(p => p.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.description || !form.city)
      return setError('Please fill all required fields (Name, Description, City)');
    setSubmitting(true);
    setError('');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      photos.forEach(p => data.append('images', p));
      await axios.post(`${API}/places`, data, {
        headers: { 'Content-Type': 'multipart/form-data', Authorization: `Bearer ${localStorage.getItem('hp_token')}` }
      });
      setSuccess(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const resetForm = () => {
    setSuccess(false);
    setForm({ name:'',description:'',history:'',city:'',state:'',address:'',lat:'',lng:'',category:'hidden',entryFee:'0',bestTime:'',activities:'' });
    setPhotos([]); setPreviews([]); setStep(0);
  };

  if (success) return (
    <>
      <style>{baseStyles}</style>
      <div className="ap-page">
        <div className="ap-blob b1"/><div className="ap-blob b2"/><div className="ap-blob b3"/>
        <div className="ap-success">
          <div className="succ-burst">🎉</div>
          <div className="succ-ring r1"/><div className="succ-ring r2"/>
          <div className="succ-card">
            <span className="succ-icon">✓</span>
            <h2>Place Submitted!</h2>
            <p>Your hidden gem has been submitted for review. It'll be live within <strong>24 hours</strong> once our team approves it.</p>
            <div className="succ-btns">
              <button className="btn-grad" onClick={() => navigate('/places')}>Browse Places →</button>
              <button className="btn-outl" onClick={resetForm}>Add Another +</button>
            </div>
          </div>
        </div>
      </div>
    </>
  );

  return (
    <>
      <style>{baseStyles}</style>
      <div className="ap-page">
        <div className="ap-blob b1"/><div className="ap-blob b2"/><div className="ap-blob b3"/>
        {[...Array(8)].map((_,i)=>(
          <div key={i} className="ap-particle" style={{
            width:`${6+(i%3)*5}px`,height:`${6+(i%3)*5}px`,
            left:`${(i*11+5)%90}%`,top:`${(i*13+10)%80}%`,
            background:['#FF6B35','#F7931E','#F5C518','#E91E8C','#009688'][i%5],
            opacity:.18,animationDelay:`${i*.5}s`,animationDuration:`${5+i%3}s`,
          }}/>
        ))}

        {/* HEADER */}
        <div className="ap-hero">
          <div className="ap-hero-inner">
            <div className="ap-eyebrow">💎 Community Contribution</div>
            <h1 className="ap-title">Share a<br/><span className="ap-shimmer">Hidden Place</span></h1>
            <p className="ap-sub">Help thousands of travellers discover India's best-kept secrets.</p>
          </div>
        </div>

        {/* STEPPER */}
        <div className="ap-stepper-wrap">
          <div className="ap-stepper">
            {STEPS.map((s,i) => (
              <React.Fragment key={s}>
                <div className={`step-node ${i < step ? 'done' : i === step ? 'active' : ''}`} onClick={() => i < step && setStep(i)}>
                  <div className="step-circle">{i < step ? '✓' : i+1}</div>
                  <span className="step-label">{s}</span>
                </div>
                {i < STEPS.length-1 && <div className={`step-line ${i < step ? 'done' : ''}`}/>}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* FORM */}
        <div className="ap-body">
          <form onSubmit={handleSubmit} className="ap-form">

            {error && <div className="ap-error">⚠️ {error}</div>}

            {/* STEP 0 — PHOTOS */}
            {step === 0 && (
              <div className="form-panel" key="s0">
                <div className="panel-title"><span>📸</span> Upload Photos</div>
                <p className="panel-sub">Add up to 5 photos to help travellers visualise this place. JPG, PNG, max 10MB each.</p>

                <div
                  className={`drop-zone ${dragOver ? 'over' : ''} ${previews.length > 0 ? 'has-photos' : ''}`}
                  onClick={() => fileRef.current.click()}
                  onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                  onDragLeave={() => setDragOver(false)}
                  onDrop={e => { e.preventDefault(); setDragOver(false); handlePhotos(e.dataTransfer.files); }}
                >
                  <input type="file" ref={fileRef} accept="image/*" multiple style={{display:'none'}} onChange={e => handlePhotos(e.target.files)} />
                  {previews.length === 0 ? (
                    <>
                      <div className="dz-icon">📷</div>
                      <div className="dz-text">Drag & drop photos here or <span className="dz-link">click to browse</span></div>
                      <div className="dz-hint">Up to 5 photos • JPG, PNG, WebP</div>
                    </>
                  ) : (
                    <div className="photo-grid">
                      {previews.map((url,i) => (
                        <div key={i} className="photo-thumb">
                          <img src={url} alt={`p${i+1}`}/>
                          <button type="button" className="photo-rm" onClick={e => { e.stopPropagation(); removePhoto(i); }}>✕</button>
                          {i === 0 && <span className="photo-main-badge">Main</span>}
                        </div>
                      ))}
                      {previews.length < 5 && (
                        <div className="photo-add-more">
                          <span>+</span><span style={{fontSize:12}}>Add more</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                <div className="panel-nav">
                  <div/>
                  <button type="button" className="btn-grad" onClick={() => setStep(1)}>Next: Basic Info →</button>
                </div>
              </div>
            )}

            {/* STEP 1 — BASIC INFO */}
            {step === 1 && (
              <div className="form-panel" key="s1">
                <div className="panel-title"><span>📝</span> Basic Information</div>

                <div className="fgroup">
                  <label className="flabel">Place Name <span className="req">*</span></label>
                  <input className="finput" value={form.name} onChange={e=>set('name',e.target.value)} placeholder="e.g. Agumbe Rainforest, Secret Beach..." required/>
                </div>

                <div className="fgroup">
                  <label className="flabel">Category <span className="req">*</span></label>
                  <div className="cat-grid">
                    {CATS.map(c => (
                      <button key={c.value} type="button"
                        className={`cat-btn ${form.category === c.value ? 'active' : ''}`}
                        onClick={() => set('category', c.value)}>
                        <span className="cat-btn-icon">{c.icon}</span>
                        <span>{c.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="fgroup">
                  <label className="flabel">Description <span className="req">*</span></label>
                  <textarea className="ftextarea" value={form.description} onChange={e=>set('description',e.target.value)}
                    placeholder="Describe this place — what makes it special, what to expect, what you loved about it..."
                    rows={4} required/>
                  <div className="char-count">{form.description.length} characters</div>
                </div>

                <div className="fgroup">
                  <label className="flabel">History <span className="fopt">(optional)</span></label>
                  <textarea className="ftextarea" value={form.history} onChange={e=>set('history',e.target.value)}
                    placeholder="Share the history or story behind this place — legends, founding dates, cultural significance..."
                    rows={3}/>
                </div>

                <div className="panel-nav">
                  <button type="button" className="btn-outl" onClick={() => setStep(0)}>← Photos</button>
                  <button type="button" className="btn-grad" onClick={() => {
                    if (!form.name || !form.description) return setError('Name and Description are required');
                    setError(''); setStep(2);
                  }}>Next: Location →</button>
                </div>
              </div>
            )}

            {/* STEP 2 — LOCATION */}
            {step === 2 && (
              <div className="form-panel" key="s2">
                <div className="panel-title"><span>📍</span> Location Details</div>

                <div className="frow">
                  <div className="fgroup">
                    <label className="flabel">City <span className="req">*</span></label>
                    <input className="finput" value={form.city} onChange={e=>set('city',e.target.value)} placeholder="City name" required/>
                  </div>
                  <div className="fgroup">
                    <label className="flabel">State</label>
                    <input className="finput" value={form.state} onChange={e=>set('state',e.target.value)} placeholder="State"/>
                  </div>
                </div>

                <div className="fgroup">
                  <label className="flabel">Full Address</label>
                  <input className="finput" value={form.address} onChange={e=>set('address',e.target.value)} placeholder="Village / street / landmark address"/>
                </div>

                <div className="map-hint">
                  <span>🗺️</span>
                  <span>Add GPS coordinates to show this place on the interactive map</span>
                </div>

                <div className="frow">
                  <div className="fgroup">
                    <label className="flabel">Latitude</label>
                    <input className="finput" type="number" step="any" value={form.lat} onChange={e=>set('lat',e.target.value)} placeholder="e.g. 13.0827"/>
                  </div>
                  <div className="fgroup">
                    <label className="flabel">Longitude</label>
                    <input className="finput" type="number" step="any" value={form.lng} onChange={e=>set('lng',e.target.value)} placeholder="e.g. 77.5877"/>
                  </div>
                </div>

                <div className="panel-nav">
                  <button type="button" className="btn-outl" onClick={() => setStep(1)}>← Basic Info</button>
                  <button type="button" className="btn-grad" onClick={() => {
                    if (!form.city) return setError('City is required');
                    setError(''); setStep(3);
                  }}>Next: Details →</button>
                </div>
              </div>
            )}

            {/* STEP 3 — DETAILS */}
            {step === 3 && (
              <div className="form-panel" key="s3">
                <div className="panel-title"><span>ℹ️</span> Trip Details</div>

                <div className="frow">
                  <div className="fgroup">
                    <label className="flabel">Entry Fee (₹)</label>
                    <input className="finput" type="number" min="0" value={form.entryFee} onChange={e=>set('entryFee',e.target.value)}/>
                    <span className="finput-hint">Enter 0 if free</span>
                  </div>
                  <div className="fgroup">
                    <label className="flabel">Best Time to Visit</label>
                    <input className="finput" value={form.bestTime} onChange={e=>set('bestTime',e.target.value)} placeholder="e.g. October to March"/>
                  </div>
                </div>

                <div className="fgroup">
                  <label className="flabel">Activities <span className="fopt">(comma separated)</span></label>
                  <input className="finput" value={form.activities} onChange={e=>set('activities',e.target.value)}
                    placeholder="e.g. Trekking, Photography, Swimming, Camping"/>
                </div>

                {/* REVIEW SUMMARY */}
                <div className="review-card">
                  <div className="review-title">📋 Your Submission Summary</div>
                  <div className="review-row"><span>Name</span><strong>{form.name || '—'}</strong></div>
                  <div className="review-row"><span>Category</span><strong>{CATS.find(c=>c.value===form.category)?.icon} {form.category}</strong></div>
                  <div className="review-row"><span>Location</span><strong>{[form.city, form.state].filter(Boolean).join(', ') || '—'}</strong></div>
                  <div className="review-row"><span>Photos</span><strong>{photos.length} uploaded</strong></div>
                  <div className="review-row"><span>Entry Fee</span><strong>{form.entryFee === '0' ? 'Free' : `₹${form.entryFee}`}</strong></div>
                </div>

                <div className="panel-nav">
                  <button type="button" className="btn-outl" onClick={() => setStep(2)}>← Location</button>
                  <button type="submit" className="btn-submit" disabled={submitting}>
                    {submitting ? (
                      <><span className="spin-small">⟳</span> Submitting...</>
                    ) : '🚀 Submit for Review'}
                  </button>
                </div>

                <p className="submit-note">
                  ℹ️ Your place will be reviewed by our team before it goes live — usually within 24 hours.
                </p>
              </div>
            )}

          </form>
        </div>
      </div>
    </>
  );
}

const baseStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Nunito:wght@400;600;700;800&display=swap');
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
  @keyframes fadeUp{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:translateY(0)}}
  @keyframes scaleIn{from{opacity:0;transform:scale(0.85)}to{opacity:1;transform:scale(1)}}
  @keyframes pulseGlow{0%,100%{box-shadow:0 0 18px rgba(255,107,53,.3)}50%{box-shadow:0 0 44px rgba(255,107,53,.65)}}
  @keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
  @keyframes panelIn{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
  @keyframes successBurst{0%{transform:scale(0) rotate(-20deg)}60%{transform:scale(1.2) rotate(10deg)}100%{transform:scale(1) rotate(0deg)}}
  @keyframes ringExpand{from{transform:scale(.5);opacity:.8}to{transform:scale(2.5);opacity:0}}
  @keyframes spinSmall{from{transform:rotate(0)}to{transform:rotate(360deg)}}

  /* PAGE */
  .ap-page{min-height:100vh;background:var(--warm);position:relative;overflow-x:hidden}
  .ap-blob{position:absolute;filter:blur(55px);opacity:.38;animation:blob 12s ease-in-out infinite,floatSlow 8s ease-in-out infinite}
  .b1{width:500px;height:500px;background:radial-gradient(#FF6B35,#F7931E);top:-130px;left:-90px;animation-delay:0s}
  .b2{width:360px;height:360px;background:radial-gradient(#E91E8C,#FF6B35);bottom:10%;right:-80px;animation-delay:-4s}
  .b3{width:260px;height:260px;background:radial-gradient(#9C27B0,#3F51B5);top:40%;left:50%;animation-delay:-7s}
  .ap-particle{position:absolute;border-radius:50%;animation:float 5s ease-in-out infinite}

  /* HERO */
  .ap-hero{padding:60px 40px 48px;position:relative;z-index:2;text-align:center}
  .ap-hero-inner{max-width:680px;margin:0 auto;animation:fadeUp .7s ease .1s both}
  .ap-eyebrow{display:inline-flex;align-items:center;gap:8px;background:rgba(255,255,255,.78);
    backdrop-filter:blur(12px);border:1.5px solid rgba(255,107,53,.3);border-radius:100px;
    padding:7px 20px;font-size:12px;font-weight:800;letter-spacing:2px;text-transform:uppercase;
    color:var(--sunrise);margin-bottom:18px;animation:pulseGlow 3s ease-in-out infinite}
  .ap-title{font-family:'Playfair Display',serif;font-size:clamp(44px,8vw,88px);font-weight:900;
    line-height:.92;color:var(--dark);margin-bottom:14px}
  .ap-shimmer{background:linear-gradient(90deg,var(--sunrise),var(--marigold),var(--rose),var(--indigo),var(--sunrise));
    background-size:400% auto;-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent;
    animation:shimmerTxt 4s linear infinite}
  .ap-sub{font-size:17px;color:var(--mid);font-weight:600;line-height:1.7}

  /* STEPPER */
  .ap-stepper-wrap{padding:0 40px 0;position:relative;z-index:2}
  .ap-stepper{max-width:640px;margin:0 auto;display:flex;align-items:center;justify-content:center;animation:fadeUp .6s ease .3s both}
  .step-node{display:flex;flex-direction:column;align-items:center;gap:6px;cursor:default;transition:opacity .2s}
  .step-node.done{cursor:pointer}
  .step-circle{width:40px;height:40px;border-radius:50%;display:flex;align-items:center;justify-content:center;
    font-size:15px;font-weight:800;border:2.5px solid rgba(0,0,0,.1);background:white;color:var(--light);
    transition:all .3s}
  .step-node.done .step-circle{background:linear-gradient(135deg,var(--teal),#38ef7d);color:white;border-color:transparent;box-shadow:0 4px 16px rgba(0,150,136,.35)}
  .step-node.active .step-circle{background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;border-color:transparent;
    box-shadow:0 4px 20px rgba(255,107,53,.45);animation:pulseGlow 2.5s ease-in-out infinite}
  .step-label{font-size:12px;font-weight:700;color:var(--light);letter-spacing:.5px;white-space:nowrap}
  .step-node.active .step-label{color:var(--sunrise)}
  .step-node.done .step-label{color:var(--teal)}
  .step-line{flex:1;height:2px;background:rgba(0,0,0,.08);margin:0 8px;margin-bottom:22px;border-radius:2px;transition:background .4s}
  .step-line.done{background:linear-gradient(90deg,var(--teal),#38ef7d)}

  /* BODY */
  .ap-body{padding:28px 40px 80px;max-width:720px;margin:0 auto;position:relative;z-index:2}
  .ap-form{}
  .ap-error{background:rgba(239,68,68,.08);border:1.5px solid rgba(239,68,68,.25);border-radius:14px;
    padding:14px 18px;color:#dc2626;font-weight:700;font-size:14px;margin-bottom:20px;animation:fadeUp .3s ease}

  /* FORM PANEL */
  .form-panel{background:rgba(255,255,255,.9);backdrop-filter:blur(20px);border-radius:28px;padding:36px 36px 32px;
    border:1.5px solid rgba(255,107,53,.12);box-shadow:0 8px 48px rgba(0,0,0,.08);
    animation:panelIn .4s cubic-bezier(.34,1.56,.64,1) forwards}
  .panel-title{display:flex;align-items:center;gap:12px;font-family:'Playfair Display',serif;
    font-size:26px;font-weight:900;color:var(--dark);margin-bottom:8px}
  .panel-title span{font-size:28px;animation:bounce 3s ease-in-out infinite}
  .panel-sub{font-size:14px;color:var(--light);font-weight:600;margin-bottom:24px;line-height:1.6}

  /* DRAG ZONE */
  .drop-zone{border:2px dashed rgba(255,107,53,.3);border-radius:20px;padding:40px 24px;text-align:center;
    cursor:pointer;transition:all .25s;background:rgba(255,248,240,.5);margin-bottom:24px}
  .drop-zone:hover,.drop-zone.over{border-color:var(--sunrise);background:rgba(255,107,53,.05);transform:scale(1.01)}
  .drop-zone.has-photos{border-style:solid;border-color:rgba(255,107,53,.2);padding:20px}
  .dz-icon{font-size:52px;margin-bottom:12px;animation:bounce 3s ease-in-out infinite}
  .dz-text{font-size:16px;font-weight:700;color:var(--mid);margin-bottom:6px}
  .dz-link{color:var(--sunrise);text-decoration:underline}
  .dz-hint{font-size:13px;color:var(--light)}
  .photo-grid{display:flex;flex-wrap:wrap;gap:12px;justify-content:flex-start}
  .photo-thumb{position:relative;width:100px;height:100px;border-radius:14px;overflow:hidden;
    box-shadow:0 4px 16px rgba(0,0,0,.12);animation:scaleIn .3s ease}
  .photo-thumb img{width:100%;height:100%;object-fit:cover}
  .photo-rm{position:absolute;top:5px;right:5px;width:22px;height:22px;border-radius:50%;
    background:rgba(0,0,0,.65);color:white;border:none;cursor:pointer;font-size:11px;
    display:flex;align-items:center;justify-content:center;transition:background .2s}
  .photo-rm:hover{background:var(--sunrise)}
  .photo-main-badge{position:absolute;bottom:5px;left:5px;background:rgba(255,107,53,.9);
    color:white;font-size:9px;font-weight:800;padding:2px 7px;border-radius:100px;text-transform:uppercase}
  .photo-add-more{width:100px;height:100px;border-radius:14px;border:2px dashed rgba(255,107,53,.3);
    display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;
    cursor:pointer;color:var(--sunrise);font-size:24px;transition:all .2s}
  .photo-add-more:hover{background:rgba(255,107,53,.06);border-color:var(--sunrise)}

  /* FORM FIELDS */
  .fgroup{margin-bottom:20px}
  .flabel{display:block;font-size:13px;font-weight:800;color:var(--dark);margin-bottom:7px;letter-spacing:.3px}
  .req{color:var(--sunrise)}
  .fopt{font-weight:600;color:var(--light);font-size:12px}
  .finput,.ftextarea,.fselect{width:100%;background:rgba(255,255,255,.9);border:2px solid rgba(0,0,0,.07);
    border-radius:14px;padding:13px 16px;font-family:'Nunito',sans-serif;font-size:15px;color:var(--dark);
    outline:none;transition:border-color .25s,box-shadow .25s}
  .finput:focus,.ftextarea:focus{border-color:var(--sunrise);box-shadow:0 0 0 4px rgba(255,107,53,.1)}
  .ftextarea{resize:vertical;line-height:1.6}
  .char-count{font-size:12px;color:var(--light);text-align:right;margin-top:4px;font-weight:600}
  .finput-hint{font-size:12px;color:var(--light);margin-top:4px;display:block;font-weight:600}
  .frow{display:grid;grid-template-columns:1fr 1fr;gap:16px}

  /* CATEGORY GRID */
  .cat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
  .cat-btn{display:flex;flex-direction:column;align-items:center;gap:6px;padding:14px 10px;
    border-radius:16px;border:2px solid rgba(0,0,0,.07);background:white;cursor:pointer;
    font-family:'Nunito',sans-serif;font-size:13px;font-weight:700;color:var(--mid);
    transition:all .25s}
  .cat-btn-icon{font-size:24px;animation:bounce 3s ease-in-out infinite}
  .cat-btn:hover{border-color:var(--sunrise);color:var(--sunrise);transform:translateY(-2px)}
  .cat-btn.active{background:linear-gradient(135deg,rgba(255,107,53,.1),rgba(247,147,30,.07));
    border-color:var(--sunrise);color:var(--sunrise);box-shadow:0 4px 16px rgba(255,107,53,.2)}

  /* MAP HINT */
  .map-hint{display:flex;align-items:center;gap:10px;background:linear-gradient(135deg,rgba(0,150,136,.08),rgba(56,239,125,.05));
    border:1.5px solid rgba(0,150,136,.15);border-radius:14px;padding:14px 18px;
    font-size:14px;color:var(--teal);font-weight:700;margin-bottom:20px}

  /* REVIEW CARD */
  .review-card{background:linear-gradient(135deg,#FFF8F0,#FFE8CC);border-radius:20px;
    padding:24px;border:1.5px solid rgba(255,107,53,.15);margin-bottom:24px}
  .review-title{font-family:'Playfair Display',serif;font-size:17px;font-weight:700;
    color:var(--dark);margin-bottom:16px;padding-bottom:12px;border-bottom:1.5px solid rgba(255,107,53,.15)}
  .review-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;
    border-bottom:1px solid rgba(0,0,0,.04);font-size:14px}
  .review-row span{color:var(--light);font-weight:600}
  .review-row strong{color:var(--dark);font-weight:800}

  /* NAV BTNS */
  .panel-nav{display:flex;justify-content:space-between;align-items:center;margin-top:28px;gap:12px}
  .btn-grad{display:inline-flex;align-items:center;gap:8px;
    background:linear-gradient(135deg,var(--sunrise),var(--marigold));color:white;
    border:none;border-radius:14px;padding:14px 28px;
    font-family:'Nunito',sans-serif;font-size:15px;font-weight:800;cursor:pointer;
    box-shadow:0 6px 24px rgba(255,107,53,.38);transition:transform .2s,box-shadow .2s}
  .btn-grad:hover{transform:scale(1.03);box-shadow:0 10px 32px rgba(255,107,53,.52)}
  .btn-outl{display:inline-flex;align-items:center;gap:8px;
    background:white;color:var(--mid);border:2px solid rgba(0,0,0,.1);
    border-radius:14px;padding:14px 24px;font-family:'Nunito',sans-serif;
    font-size:15px;font-weight:800;cursor:pointer;transition:all .2s}
  .btn-outl:hover{border-color:var(--sunrise);color:var(--sunrise)}
  .btn-submit{display:inline-flex;align-items:center;gap:10px;
    background:linear-gradient(135deg,var(--sunrise),var(--rose));color:white;
    border:none;border-radius:14px;padding:16px 36px;
    font-family:'Nunito',sans-serif;font-size:16px;font-weight:800;cursor:pointer;
    box-shadow:0 8px 28px rgba(255,107,53,.42);transition:transform .2s,box-shadow .2s;
    animation:pulseGlow 3s ease-in-out infinite}
  .btn-submit:hover:not(:disabled){transform:scale(1.03);box-shadow:0 14px 40px rgba(255,107,53,.55)}
  .btn-submit:disabled{opacity:.7;cursor:not-allowed}
  .spin-small{display:inline-block;animation:spinSmall .8s linear infinite}
  .submit-note{font-size:13px;color:var(--light);text-align:center;margin-top:16px;font-weight:600;line-height:1.6}

  /* SUCCESS */
  .ap-success{min-height:80vh;display:flex;align-items:center;justify-content:center;position:relative;z-index:2;padding:40px}
  .succ-burst{position:absolute;font-size:80px;top:50%;left:50%;transform:translate(-50%,-80%);
    animation:successBurst .7s cubic-bezier(.34,1.56,.64,1) forwards;z-index:10}
  .succ-ring{position:absolute;border-radius:50%;border:3px solid rgba(255,107,53,.25);
    top:50%;left:50%;transform:translate(-50%,-50%);animation:ringExpand 2s ease-out infinite}
  .r1{width:300px;height:300px;animation-delay:0s}
  .r2{width:300px;height:300px;animation-delay:-.9s}
  .succ-card{background:white;border-radius:32px;padding:56px 48px;text-align:center;
    box-shadow:0 24px 80px rgba(255,107,53,.18);border:2px solid rgba(255,107,53,.12);
    max-width:520px;width:100%;position:relative;z-index:5;animation:scaleIn .5s cubic-bezier(.34,1.56,.64,1) forwards}
  .succ-icon{display:flex;align-items:center;justify-content:center;width:72px;height:72px;border-radius:50%;
    background:linear-gradient(135deg,var(--teal),#38ef7d);color:white;font-size:28px;font-weight:900;
    margin:0 auto 20px;box-shadow:0 8px 28px rgba(0,150,136,.4)}
  .succ-card h2{font-family:'Playfair Display',serif;font-size:36px;font-weight:900;color:var(--dark);margin-bottom:14px}
  .succ-card p{font-size:16px;color:var(--mid);line-height:1.75;margin-bottom:32px}
  .succ-btns{display:flex;gap:14px;justify-content:center}

  @media(max-width:640px){
    .ap-hero{padding:44px 20px 36px}.ap-body{padding:20px 20px 60px}
    .form-panel{padding:24px 20px}.frow{grid-template-columns:1fr}.cat-grid{grid-template-columns:repeat(2,1fr)}
    .panel-nav{flex-direction:column}.panel-nav .btn-grad,.panel-nav .btn-outl{width:100%;justify-content:center}
  }
`;

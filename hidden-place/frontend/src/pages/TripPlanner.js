import React, { useState, useEffect, useRef, useCallback } from 'react';
import './TripPlanner.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// ─── DATA ─────────────────────────────────────────────────────────
const DESTINATIONS = [
  { name:'Hampi',        state:'Karnataka',   emoji:'🏛️', tag:'UNESCO Heritage',  color:'#C84B31' },
  { name:'Coorg',        state:'Karnataka',   emoji:'☕',  tag:'Coffee Hills',      color:'#2D6A4F' },
  { name:'Gokarna',      state:'Karnataka',   emoji:'🏖️', tag:'Hidden Beaches',   color:'#1D6FA4' },
  { name:'Mysore',       state:'Karnataka',   emoji:'👑',  tag:'Palace City',       color:'#8B5E3C' },
  { name:'Munnar',       state:'Kerala',      emoji:'🌿',  tag:'Tea Gardens',       color:'#1B4332' },
  { name:'Alleppey',     state:'Kerala',      emoji:'🛶',  tag:'Backwaters',        color:'#023E8A' },
  { name:'Wayanad',      state:'Kerala',      emoji:'🌲',  tag:'Wild Forests',      color:'#2D6A4F' },
  { name:'Jaipur',       state:'Rajasthan',   emoji:'🏰',  tag:'Pink City',         color:'#D4380D' },
  { name:'Udaipur',      state:'Rajasthan',   emoji:'🌅',  tag:'Lake City',         color:'#1D6FA4' },
  { name:'Jodhpur',      state:'Rajasthan',   emoji:'🔵',  tag:'Blue City',         color:'#264653' },
  { name:'Spiti Valley', state:'Himachal',    emoji:'🏔️', tag:'High Altitude',    color:'#264653' },
  { name:'Manali',       state:'Himachal',    emoji:'❄️',  tag:'Snow Peaks',        color:'#023E8A' },
  { name:'Pondicherry',  state:'Tamil Nadu',  emoji:'⚓',  tag:'French Quarter',    color:'#1D6FA4' },
  { name:'Ooty',         state:'Tamil Nadu',  emoji:'🚂',  tag:'Nilgiri Hills',     color:'#2D6A4F' },
  { name:'Goa',          state:'Goa',         emoji:'🌴',  tag:'Beach Paradise',    color:'#F4A261' },
  { name:'Rishikesh',    state:'Uttarakhand', emoji:'🧘',  tag:'Yoga Capital',      color:'#8B5E3C' },
  { name:'Varanasi',     state:'UP',          emoji:'🪔',  tag:'Spiritual City',    color:'#D4380D' },
  { name:'Ladakh',       state:'J&K',         emoji:'🏔️', tag:'Roof of India',    color:'#264653' },
  { name:'Darjeeling',   state:'W. Bengal',   emoji:'☕',  tag:'Tea & Mountains',   color:'#2D6A4F' },
  { name:'Pushkar',      state:'Rajasthan',   emoji:'🐪',  tag:'Desert Oasis',      color:'#C84B31' },
  { name:'Kasol',        state:'Himachal',    emoji:'🌄',  tag:'Parvati Valley',    color:'#2D6A4F' },
  { name:'Varkala',      state:'Kerala',      emoji:'🌊',  tag:'Cliffside Beach',   color:'#1D6FA4' },
  { name:'Madurai',      state:'Tamil Nadu',  emoji:'🛕',  tag:'Temple City',       color:'#D4380D' },
  { name:'Dharamshala',  state:'Himachal',    emoji:'🙏',  tag:'Tibetan Culture',   color:'#8B5E3C' },
];

const INTERESTS = [
  {id:'Nature',icon:'🌿'},{id:'History',icon:'🏛️'},{id:'Food',icon:'🍛'},
  {id:'Adventure',icon:'⛰️'},{id:'Photography',icon:'📸'},{id:'Temples',icon:'🛕'},
  {id:'Beaches',icon:'🏖️'},{id:'Wildlife',icon:'🦁'},{id:'Trekking',icon:'🥾'},
  {id:'Yoga & Wellness',icon:'🧘'},{id:'Shopping',icon:'🛍️'},
];

const BUDGET_LEVELS = [
  {max:2000, label:'Backpacker', icon:'🎒', color:'#27ae60', desc:'Hostels & local dhabas'},
  {max:6000, label:'Budget',     icon:'🏠', color:'#2980b9', desc:'Budget hotels, local food'},
  {max:15000,label:'Comfort',    icon:'🏨', color:'#8e44ad', desc:'3-star stays & restaurants'},
  {max:35000,label:'Premium',    icon:'⭐', color:'#e67e22', desc:'4-star hotels, fine dining'},
  {max:1e9,  label:'Luxury',     icon:'👑', color:'#c0392b', desc:'5-star resorts, premium exp'},
];

const LOAD_MSGS = [
  '🗺️ Analysing your destination...','🏨 Searching best hotels...',
  '🎯 Crafting day-by-day plan...','🍽️ Discovering local food spots...',
  '💰 Calculating smart budget...','💡 Adding insider tips...',
  '🎒 Building your packing list...','✨ Polishing your perfect trip...',
];

// ─── MAIN COMPONENT ───────────────────────────────────────────────
export default function TripPlannerPage() {
  const [form, setForm] = useState({destination:'', days:3, budget:5000, travelers:2, interests:[]});
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadMsg, setLoadMsg] = useState(0);
  const [loadPct, setLoadPct] = useState(0);
  const [error, setError] = useState('');
  const [activeDay, setActiveDay] = useState(0);
  const [activeTab, setActiveTab] = useState('itinerary');
  const [destSearch, setDestSearch] = useState('');
  const [showMore, setShowMore] = useState(false);
  const [recentDests, setRecentDests] = useState([]);
  const [checkedItems, setCheckedItems] = useState({});
  const resultRef = useRef();

  const budgetLevel = BUDGET_LEVELS.find(l => form.budget <= l.max) || BUDGET_LEVELS[4];
  const set = (k,v) => setForm(f => ({...f,[k]:v}));
  const toggleInterest = i => setForm(f => ({
    ...f, interests: f.interests.includes(i) ? f.interests.filter(x=>x!==i) : [...f.interests,i]
  }));

  const filteredDests = DESTINATIONS.filter(d =>
    d.name.toLowerCase().includes(destSearch.toLowerCase()) ||
    d.state.toLowerCase().includes(destSearch.toLowerCase()) ||
    d.tag.toLowerCase().includes(destSearch.toLowerCase())
  );
  const displayDests = showMore ? filteredDests : filteredDests.slice(0,12);

  useEffect(() => {
    if (!loading) { setLoadPct(0); return; }
    let pct = 0;
    const mt = setInterval(() => setLoadMsg(m => (m+1) % LOAD_MSGS.length), 2000);
    const pt = setInterval(() => { pct = Math.min(pct+0.7, 93); setLoadPct(pct); }, 90);
    return () => { clearInterval(mt); clearInterval(pt); };
  }, [loading]);

  // ── GENERATE — calls YOUR backend ─────────────────────────────
  const generate = useCallback(async () => {
    if (!form.destination.trim()) { setError('Please pick or enter a destination'); return; }
    setLoading(true); setError(''); setPlan(null); setLoadMsg(0); setActiveDay(0); setActiveTab('itinerary');

    try {
      const lang = localStorage.getItem('hp_lang') || 'en';
      const token = localStorage.getItem('hp_token');
      const headers = { 'Content-Type': 'application/json' };
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await fetch(`${API}/ai/plan-trip`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ ...form, language: lang }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || `Server error: ${res.status}`);
      }

      const data = await res.json();

      if (!data || !data.days) {
        throw new Error('Received unexpected response from server. Please try again.');
      }

      setLoadPct(100);
      setPlan(data);
      setRecentDests(prev => [form.destination, ...prev.filter(d=>d!==form.destination)].slice(0,5));
      setTimeout(() => resultRef.current?.scrollIntoView({behavior:'smooth', block:'start'}), 200);

    } catch(err) {
      console.error('Trip planner error:', err);
      if (!err.message || err.message.includes('fetch')) {
        setError('Cannot connect to backend. Make sure it is running: cd backend → npm run dev');
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }, [form]);

  // ── DESTINATION PICKER ────────────────────────────────────────
  const DestPicker = () => (
    <div>
      <div style={{position:'relative',marginBottom:10}}>
        <input style={{width:'100%',padding:'10px 14px 10px 36px',borderRadius:12,border:'2px solid rgba(0,0,0,.08)',fontFamily:'inherit',fontSize:14,outline:'none',boxSizing:'border-box',background:'white'}}
          placeholder="Search destinations..."
          value={destSearch} onChange={e=>setDestSearch(e.target.value)}
          onFocus={e=>e.target.style.borderColor='#FF6B35'}
          onBlur={e=>e.target.style.borderColor='rgba(0,0,0,.08)'}
        />
        <span style={{position:'absolute',left:12,top:'50%',transform:'translateY(-50%)',fontSize:14}}>🔍</span>
      </div>

      {recentDests.length > 0 && (
        <div style={{display:'flex',alignItems:'center',gap:6,flexWrap:'wrap',marginBottom:10}}>
          <span style={{fontSize:11,fontWeight:700,color:'#A08070'}}>🕐 Recent:</span>
          {recentDests.map(d=>(
            <button key={d} onClick={()=>set('destination',d)} style={{padding:'3px 10px',borderRadius:100,fontSize:12,fontWeight:600,background:'rgba(255,107,53,.08)',border:'1px solid rgba(255,107,53,.2)',color:'#FF6B35',cursor:'pointer',fontFamily:'inherit'}}>{d}</button>
          ))}
        </div>
      )}

      <div style={{display:'grid',gridTemplateColumns:'repeat(3,1fr)',gap:7,marginBottom:8}}>
        {displayDests.map(dest=>(
          <button key={dest.name} onClick={()=>set('destination',dest.name)} style={{borderRadius:10,cursor:'pointer',border:`2.5px solid ${form.destination===dest.name?dest.color:'rgba(0,0,0,.07)'}`,background:form.destination===dest.name?dest.color+'12':'white',padding:'8px 6px',transition:'all .15s',textAlign:'center',fontFamily:'inherit',boxShadow:form.destination===dest.name?`0 0 0 3px ${dest.color}22`:'none'}}>
            <div style={{fontSize:18,marginBottom:2}}>{dest.emoji}</div>
            <div style={{fontSize:11,fontWeight:800,color:'#1A0A00',lineHeight:1.2}}>{dest.name}</div>
            <div style={{fontSize:9,color:dest.color,fontWeight:700,marginTop:1}}>{dest.tag}</div>
          </button>
        ))}
      </div>

      {!showMore && filteredDests.length>12 && (
        <button onClick={()=>setShowMore(true)} style={{width:'100%',padding:'8px',background:'none',border:'1.5px dashed rgba(255,107,53,.3)',borderRadius:10,color:'#FF6B35',fontSize:12,fontWeight:700,cursor:'pointer',marginBottom:8,fontFamily:'inherit'}}>
          + {filteredDests.length-12} more destinations
        </button>
      )}

      <div style={{display:'flex',alignItems:'center',gap:8,padding:'8px 12px',background:'rgba(0,0,0,.03)',borderRadius:10}}>
        <span style={{fontSize:11,color:'#A08070',whiteSpace:'nowrap'}}>Other:</span>
        <input style={{flex:1,border:'none',background:'transparent',fontFamily:'inherit',fontSize:13,color:'#1A0A00',outline:'none',fontWeight:500}}
          placeholder="Type any Indian destination..."
          value={form.destination} onChange={e=>set('destination',e.target.value)}
        />
      </div>
    </div>
  );

  // ── LOADING PANEL ─────────────────────────────────────────────
  const LoadingPanel = () => (
    <div style={{background:'rgba(255,255,255,.97)',borderRadius:24,padding:'60px 32px',textAlign:'center',border:'1.5px solid rgba(255,107,53,.12)',boxShadow:'0 8px 40px rgba(0,0,0,.09)'}}>
      <div style={{position:'relative',width:90,height:90,margin:'0 auto 24px'}}>
        <div style={{width:90,height:90,borderRadius:'50%',background:'linear-gradient(135deg,#FFF8F0,#FFE8CC)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:42,animation:'tpFloat 2.5s ease-in-out infinite'}}>🗺️</div>
        <div style={{position:'absolute',inset:-8,borderRadius:'50%',border:'3px solid transparent',borderTopColor:'#FF6B35',borderRightColor:'#F7931E',animation:'tpSpin 1.1s linear infinite'}}/>
        <div style={{position:'absolute',inset:-18,borderRadius:'50%',border:'3px solid rgba(255,107,53,.15)',borderTopColor:'rgba(255,107,53,.3)',animation:'tpSpin 2s linear infinite reverse'}}/>
      </div>
      <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:'#1A0A00',marginBottom:8}}>Building Your Perfect Trip</h3>
      <p style={{fontSize:14,color:'#FF6B35',fontWeight:700,marginBottom:16,minHeight:22}}>{LOAD_MSGS[loadMsg]}</p>
      <div style={{height:5,background:'rgba(0,0,0,.07)',borderRadius:5,overflow:'hidden',maxWidth:320,margin:'0 auto 8px'}}>
        <div style={{height:'100%',background:'linear-gradient(90deg,#FF6B35,#F7931E,#E91E8C)',borderRadius:5,transition:'width .5s ease',width:`${loadPct}%`}}/>
      </div>
      <p style={{fontSize:12,color:'#A08070'}}>{Math.round(loadPct)}% complete</p>
    </div>
  );

  // ── EMPTY PANEL ───────────────────────────────────────────────
  const EmptyPanel = () => (
    <div style={{background:'rgba(255,255,255,.9)',borderRadius:24,padding:'52px 36px',textAlign:'center',border:'2px dashed rgba(255,107,53,.2)'}}>
      <div style={{fontSize:72,marginBottom:20,animation:'tpFloat 5s ease-in-out infinite'}}>🗺️</div>
      <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:26,fontWeight:700,color:'#1A0A00',marginBottom:10}}>Your AI Trip Plan Appears Here</h3>
      <p style={{fontSize:15,color:'#A08070',lineHeight:1.75,marginBottom:28}}>Pick a destination, set your budget & hit Generate to get a complete itinerary with hotels, food guides, packing list and insider tips.</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
        {['📅 Day-by-day schedule','🏨 Hotel recommendations','🍽️ Restaurant & food guide','💰 Full cost breakdown','💡 Insider tips','🎒 Interactive packing list','📍 Nearby day trips','🌤️ Weather & best time'].map(f=>(
          <div key={f} style={{background:'linear-gradient(135deg,#FFF8F0,#FFE8CC)',borderRadius:10,padding:'11px 14px',fontSize:13,fontWeight:600,color:'#6B4226',border:'1px solid rgba(255,107,53,.1)',textAlign:'left'}}>{f}</div>
        ))}
      </div>
    </div>
  );

  // ── PLAN PANEL ────────────────────────────────────────────────
  const PlanPanel = () => {
    if (!plan) return null;
    const day = plan.days?.[activeDay];
    const destColor = DESTINATIONS.find(d=>plan.destination?.includes(d.name))?.color || '#FF6B35';
    const TABS = [
      {id:'itinerary',label:'🗓️ Itinerary'},{id:'overview',label:'📊 Overview'},
      {id:'food',label:'🍽️ Food'},{id:'tips',label:'💡 Tips'},{id:'packing',label:'🎒 Packing'},
    ];

    return (
      <div ref={resultRef} style={{borderRadius:24,overflow:'hidden',boxShadow:'0 12px 56px rgba(0,0,0,.14)',animation:'tpFadeUp .4s ease'}}>

        {/* Plan Hero */}
        <div style={{background:`linear-gradient(135deg,${destColor},${destColor}99,#E91E8C)`,padding:'28px 28px 24px',color:'white'}}>
          <button onClick={()=>{setPlan(null);setCheckedItems({});}} style={{background:'rgba(255,255,255,.18)',border:'1px solid rgba(255,255,255,.3)',borderRadius:100,padding:'5px 14px',color:'white',fontSize:12,fontWeight:700,cursor:'pointer',marginBottom:16,fontFamily:'inherit'}}>← New Trip</button>
          <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:32,fontWeight:700,marginBottom:4,lineHeight:1}}>{plan.destination}</h2>
          {plan.tagline && <p style={{fontSize:14,opacity:.85,marginBottom:16}}>{plan.tagline}</p>}
          <div style={{display:'flex',gap:8,flexWrap:'wrap'}}>
            {[`📅 ${form.days} Days`,`👥 ${form.travelers} Travelers`,`💰 ₹${plan.totalCost?.toLocaleString()} total`,plan.weather&&`🌤️ ${plan.weather}`].filter(Boolean).map(chip=>(
              <span key={chip} style={{background:'rgba(255,255,255,.2)',border:'1px solid rgba(255,255,255,.3)',borderRadius:100,padding:'5px 12px',fontSize:12,fontWeight:700}}>{chip}</span>
            ))}
          </div>
        </div>

        {/* Tabs */}
        <div style={{background:'white',borderBottom:'1px solid rgba(0,0,0,.08)',overflowX:'auto',display:'flex'}}>
          {TABS.map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id)} style={{padding:'13px 16px',background:'none',border:'none',borderBottom:`2.5px solid ${activeTab===t.id?'#FF6B35':'transparent'}`,color:activeTab===t.id?'#FF6B35':'#A08070',fontFamily:'inherit',fontSize:13,fontWeight:700,cursor:'pointer',whiteSpace:'nowrap',transition:'all .2s'}}>
              {t.label}
            </button>
          ))}
        </div>

        <div style={{background:'#FFFDF9',padding:20,display:'flex',flexDirection:'column',gap:14}}>

          {/* ITINERARY */}
          {activeTab==='itinerary' && (
            <div style={{animation:'tpFadeUp .3s ease'}}>
              {/* Day selector */}
              <div style={{display:'flex',gap:8,overflowX:'auto',paddingBottom:8,marginBottom:14}}>
                {plan.days?.map((d,i)=>(
                  <button key={i} onClick={()=>setActiveDay(i)} style={{flexShrink:0,display:'flex',flexDirection:'column',alignItems:'center',gap:2,padding:'10px 14px',background:activeDay===i?`linear-gradient(135deg,${destColor},${destColor}bb)`:'white',border:`2px solid ${activeDay===i?'transparent':'rgba(0,0,0,.08)'}`,borderRadius:14,cursor:'pointer',minWidth:80,textAlign:'center',boxShadow:activeDay===i?`0 4px 16px ${destColor}44`:'none',transition:'all .2s',fontFamily:'inherit'}}>
                    <span style={{fontSize:10,fontWeight:800,color:activeDay===i?'rgba(255,255,255,.75)':'#A08070',textTransform:'uppercase',letterSpacing:1}}>Day {d.day}</span>
                    <span style={{fontSize:11,fontWeight:700,color:activeDay===i?'white':'#1A0A00',lineHeight:1.3,maxWidth:70}}>{d.title?.split(' ').slice(0,3).join(' ')}</span>
                    <span style={{fontSize:11,fontWeight:800,color:activeDay===i?'rgba(255,255,255,.9)':destColor}}>₹{d.dayTotal?.toLocaleString()}</span>
                  </button>
                ))}
              </div>

              {day && (
                <>
                  {/* Day header */}
                  <div style={{background:`linear-gradient(135deg,${destColor},${destColor}cc)`,borderRadius:18,padding:'20px 22px',color:'white',marginBottom:14}}>
                    <div style={{display:'inline-block',background:'rgba(255,255,255,.2)',border:'1px solid rgba(255,255,255,.3)',borderRadius:100,padding:'2px 12px',fontSize:10,fontWeight:800,textTransform:'uppercase',letterSpacing:1,marginBottom:8}}>Day {day.day}</div>
                    <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,marginBottom:4}}>{day.title}</h3>
                    {day.theme && <p style={{fontSize:13,opacity:.85,marginBottom:12}}>{day.theme}</p>}
                    <div style={{display:'flex',gap:10,flexWrap:'wrap'}}>
                      <span style={{background:'rgba(255,255,255,.2)',borderRadius:100,padding:'4px 12px',fontSize:12,fontWeight:700}}>💰 ₹{day.dayTotal?.toLocaleString()}</span>
                      {day.transport && <span style={{background:'rgba(255,255,255,.15)',borderRadius:100,padding:'4px 12px',fontSize:12}}>🚗 {day.transport.mode||day.transport}</span>}
                    </div>
                  </div>

                  {/* Time slots */}
                  {['morning','afternoon','evening'].map((slot,si)=>{
                    const s = day[slot]; if(!s) return null;
                    const colors = ['#F7931E','#FF6B35','#3F51B5'];
                    const icons = ['🌅','☀️','🌙'];
                    return (
                      <div key={slot} style={{background:'white',borderRadius:16,overflow:'hidden',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)',marginBottom:10,animation:`tpSlide .35s ease ${si*.1}s both`}}>
                        <div style={{display:'flex',alignItems:'flex-start',padding:'16px 18px',gap:14}}>
                          <div style={{width:44,height:44,borderRadius:12,background:colors[si]+'18',display:'flex',alignItems:'center',justifyContent:'center',fontSize:22,flexShrink:0}}>{icons[si]}</div>
                          <div style={{flex:1,minWidth:0}}>
                            <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:8,marginBottom:6}}>
                              <div>
                                <div style={{fontSize:10,fontWeight:800,color:colors[si],textTransform:'uppercase',letterSpacing:1,marginBottom:3}}>{slot}{s.time&&` · ${s.time}`}</div>
                                <div style={{fontSize:15,fontWeight:800,color:'#1A0A00',marginBottom:2}}>{s.activity}</div>
                                <div style={{fontSize:12,color:'#A08070'}}>📍 {s.place}{s.duration&&` · ⏱ ${s.duration}`}</div>
                              </div>
                              <div style={{background:'linear-gradient(135deg,#FFF8F0,#FFE8CC)',borderRadius:100,padding:'4px 12px',fontSize:13,fontWeight:800,color:'#FF6B35',whiteSpace:'nowrap',flexShrink:0}}>
                                {s.cost===0?'Free':`₹${s.cost?.toLocaleString()}`}
                              </div>
                            </div>
                            {s.description && <p style={{fontSize:13,color:'#5C3D2E',lineHeight:1.7,marginBottom:6}}>{s.description}</p>}
                            {s.tip && (
                              <div style={{display:'flex',gap:8,background:'rgba(0,150,136,.07)',borderRadius:10,padding:'8px 12px',fontSize:12,color:'#00695C',fontWeight:600}}>
                                <span style={{flexShrink:0}}>💡</span><span>{s.tip}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Hotel */}
                  {day.hotel && (
                    <div style={{background:'white',borderRadius:16,padding:'16px 18px',border:'1.5px solid rgba(0,0,0,.05)',display:'flex',alignItems:'center',gap:14,marginBottom:10}}>
                      <span style={{fontSize:32,flexShrink:0}}>🏨</span>
                      <div style={{flex:1}}>
                        <div style={{fontSize:15,fontWeight:800,color:'#1A0A00',marginBottom:2}}>{day.hotel.name}</div>
                        <div style={{fontSize:12,color:'#A08070',marginBottom:3}}>{day.hotel.type}{day.hotel.area&&` · ${day.hotel.area}`}</div>
                        {day.hotel.highlights && <div style={{fontSize:12,color:'#009688',fontWeight:600}}>{day.hotel.highlights}</div>}
                      </div>
                      <div style={{textAlign:'right',flexShrink:0}}>
                        <div style={{fontFamily:"'Playfair Display',serif",fontSize:22,fontWeight:700,color:'#FF6B35'}}>₹{day.hotel.costPerNight?.toLocaleString()}</div>
                        <div style={{fontSize:11,color:'#A08070'}}>/night</div>
                      </div>
                    </div>
                  )}

                  {/* Meals & Transport */}
                  <div style={{display:'flex',gap:10,flexWrap:'wrap',marginBottom:10}}>
                    {day.meals && <span style={{background:'#FFF8F0',border:'1px solid rgba(255,107,53,.15)',borderRadius:50,padding:'6px 14px',fontSize:13,fontWeight:700,color:'#FF6B35'}}>🍽️ Meals: ₹{day.meals?.toLocaleString()}</span>}
                    {day.transport && typeof day.transport === 'object' && <span style={{background:'#F0F4FF',border:'1px solid rgba(63,81,181,.15)',borderRadius:50,padding:'6px 14px',fontSize:13,fontWeight:700,color:'#3F51B5'}}>🚗 Transport: ₹{day.transport.cost?.toLocaleString()}</span>}
                  </div>

                  {/* Day nav */}
                  <div style={{display:'flex',gap:10}}>
                    {activeDay>0 && <button onClick={()=>setActiveDay(activeDay-1)} style={{padding:'10px 20px',background:'white',border:'2px solid rgba(0,0,0,.1)',borderRadius:100,fontSize:13,fontWeight:700,color:'#5C3D2E',cursor:'pointer',fontFamily:'inherit'}}>← Day {activeDay}</button>}
                    {activeDay<(plan.days?.length-1) && <button onClick={()=>setActiveDay(activeDay+1)} style={{marginLeft:'auto',padding:'10px 20px',background:`linear-gradient(135deg,${destColor},${destColor}bb)`,border:'none',borderRadius:100,fontSize:13,fontWeight:700,color:'white',cursor:'pointer',fontFamily:'inherit'}}>Day {activeDay+2} →</button>}
                  </div>
                </>
              )}
            </div>
          )}

          {/* OVERVIEW */}
          {activeTab==='overview' && (
            <div style={{animation:'tpFadeUp .3s ease',display:'flex',flexDirection:'column',gap:14}}>
              {plan.costBreakdown && (
                <div style={{background:'white',borderRadius:18,padding:'20px 22px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)'}}>
                  <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#1A0A00',marginBottom:14}}>💰 Budget Breakdown</h3>
                  {Object.entries(plan.costBreakdown).map(([key,val])=>{
                    const icons={accommodation:'🏨',food:'🍽️',transport:'🚗',activities:'🎯',misc:'🛍️'};
                    const pct=Math.round((val/plan.totalCost)*100);
                    return (
                      <div key={key} style={{display:'flex',alignItems:'center',gap:12,marginBottom:10}}>
                        <span style={{fontSize:16,width:24}}>{icons[key]||'💰'}</span>
                        <span style={{fontSize:13,fontWeight:600,color:'#5C3D2E',width:120,flexShrink:0,textTransform:'capitalize'}}>{key}</span>
                        <div style={{flex:1,height:7,background:'rgba(0,0,0,.07)',borderRadius:4,overflow:'hidden'}}><div style={{height:'100%',width:`${pct}%`,background:`linear-gradient(90deg,${destColor},#F7931E)`,borderRadius:4}}/></div>
                        <span style={{fontSize:13,fontWeight:800,color:'#1A0A00',minWidth:70,textAlign:'right'}}>₹{val?.toLocaleString()}</span>
                      </div>
                    );
                  })}
                  <div style={{borderTop:'1px solid rgba(0,0,0,.07)',paddingTop:12,display:'flex',justifyContent:'space-between',alignItems:'center',marginTop:4}}>
                    <span style={{fontSize:14,fontWeight:700,color:'#5C3D2E'}}>Total per person</span>
                    <span style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:destColor}}>₹{plan.totalCost?.toLocaleString()}</span>
                  </div>
                </div>
              )}
              {plan.highlights?.length>0 && (
                <div style={{background:'white',borderRadius:18,padding:'20px 22px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)'}}>
                  <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#1A0A00',marginBottom:12}}>✨ Trip Highlights</h3>
                  {plan.highlights.map((h,i)=>(
                    <div key={i} style={{display:'flex',alignItems:'center',gap:12,padding:'10px 14px',background:'linear-gradient(135deg,#FFF8F0,#FFE8CC)',borderRadius:10,borderLeft:`3px solid ${destColor}`,marginBottom:8}}>
                      <span style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:destColor+'44',width:32,flexShrink:0}}>{String(i+1).padStart(2,'0')}</span>
                      <span style={{fontSize:14,fontWeight:600,color:'#5C3D2E'}}>{h}</span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                {[{icon:'📅',title:'Best Time',text:plan.bestTime},{icon:'🌤️',title:'Weather',text:plan.weather}].filter(c=>c.text).map(card=>(
                  <div key={card.title} style={{background:'white',borderRadius:16,padding:'16px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 10px rgba(0,0,0,.05)'}}>
                    <div style={{fontSize:26,marginBottom:8}}>{card.icon}</div>
                    <div style={{fontSize:11,fontWeight:800,color:'#1A0A00',textTransform:'uppercase',letterSpacing:.5,marginBottom:5}}>{card.title}</div>
                    <div style={{fontSize:13,color:'#5C3D2E',lineHeight:1.6}}>{card.text}</div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FOOD */}
          {activeTab==='food' && plan.mustEat?.length>0 && (
            <div style={{animation:'tpFadeUp .3s ease'}}>
              <div style={{background:'white',borderRadius:18,padding:'20px 22px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)'}}>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#1A0A00',marginBottom:14}}>🍛 Must-Eat Dishes</h3>
                {plan.mustEat.map((item,i)=>(
                  <div key={i} style={{display:'flex',gap:14,padding:'14px',background:'#FFFDF9',borderRadius:12,border:'1.5px solid rgba(0,0,0,.05)',marginBottom:10,alignItems:'flex-start'}}>
                    <span style={{fontFamily:"'Playfair Display',serif",fontSize:28,fontWeight:700,color:destColor+'33',flexShrink:0,lineHeight:1}}>#{i+1}</span>
                    <div style={{flex:1}}>
                      <div style={{fontSize:15,fontWeight:800,color:'#1A0A00',marginBottom:2}}>{item.dish}</div>
                      <div style={{fontSize:12,color:destColor,fontWeight:700,marginBottom:5}}>📍 {item.where}</div>
                      <p style={{fontSize:13,color:'#5C3D2E',lineHeight:1.6}}>{item.description}</p>
                    </div>
                    <span style={{fontSize:14,fontWeight:800,color:destColor,whiteSpace:'nowrap'}}>₹{item.cost}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TIPS */}
          {activeTab==='tips' && (
            <div style={{animation:'tpFadeUp .3s ease'}}>
              <div style={{background:'white',borderRadius:18,padding:'20px 22px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)'}}>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#1A0A00',marginBottom:14}}>💡 Insider Travel Tips</h3>
                {plan.tips?.map((tip,i)=>(
                  <div key={i} style={{display:'flex',gap:14,alignItems:'flex-start',padding:'14px',background:'#FFFDF9',borderRadius:12,borderLeft:`3px solid ${destColor}`,marginBottom:10}}>
                    <span style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:destColor+'33',flexShrink:0,lineHeight:1}}>{String(i+1).padStart(2,'0')}</span>
                    <p style={{fontSize:14,color:'#5C3D2E',lineHeight:1.75,fontWeight:500}}>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PACKING */}
          {activeTab==='packing' && (
            <div style={{animation:'tpFadeUp .3s ease'}}>
              <div style={{background:'white',borderRadius:18,padding:'20px 22px',border:'1.5px solid rgba(0,0,0,.05)',boxShadow:'0 3px 14px rgba(0,0,0,.06)'}}>
                <h3 style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#1A0A00',marginBottom:4}}>🎒 Packing Checklist</h3>
                <p style={{fontSize:13,color:'#A08070',marginBottom:16}}>Curated for {form.days} days in {plan.destination} · click to check off</p>
                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
                  {plan.packingList?.map((item,i)=>(
                    <div key={i} onClick={()=>setCheckedItems(prev=>({...prev,[i]:!prev[i]}))} style={{display:'flex',alignItems:'center',gap:8,padding:'10px 12px',background:checkedItems[i]?'rgba(0,150,136,.06)':'#FFFDF9',border:`1.5px solid ${checkedItems[i]?'rgba(0,150,136,.2)':'rgba(0,0,0,.05)'}`,borderRadius:10,cursor:'pointer',transition:'all .2s',fontSize:13,fontWeight:600,color:checkedItems[i]?'#00695C':'#5C3D2E'}}>
                      <span style={{fontSize:16}}>{checkedItems[i]?'✅':'⬜'}</span>
                      <span style={{textDecoration:checkedItems[i]?'line-through':'none'}}>{item}</span>
                    </div>
                  ))}
                </div>
                <p style={{fontSize:12,color:'#A08070',marginTop:14,textAlign:'center'}}>{Object.values(checkedItems).filter(Boolean).length} / {plan.packingList?.length} items packed</p>
              </div>
            </div>
          )}

        </div>
      </div>
    );
  };

  // ── RENDER ────────────────────────────────────────────────────
  return (
    <div style={{minHeight:'100vh',background:'#FFFDF9',overflowX:'hidden'}}>

      {/* Hero */}
      <div style={{position:'relative',overflow:'hidden',padding:'60px 40px 72px',textAlign:'center',background:'linear-gradient(160deg,#FFF8F0 0%,#FFE0CC 40%,#FFD4E8 75%,#E0D4FF 100%)'}}>
        {[{w:500,h:500,bg:'radial-gradient(#FF6B35,#F7931E)',top:'-150px',left:'-100px'},{w:350,h:350,bg:'radial-gradient(#E91E8C,#9C27B0)',top:'30%',right:'-80px'},{w:280,h:280,bg:'radial-gradient(#009688,#3F51B5)',bottom:0,left:'30%'}].map((b,i)=>(
          <div key={i} style={{position:'absolute',width:b.w,height:b.h,background:b.bg,opacity:.2,filter:'blur(50px)',animation:'tpBlob 14s ease-in-out infinite',top:b.top,left:b.left,right:b.right,bottom:b.bottom,pointerEvents:'none'}}/>
        ))}
        <div style={{position:'relative',zIndex:2,maxWidth:800,margin:'0 auto',animation:'tpFadeUp .5s ease'}}>
          <div style={{display:'inline-flex',alignItems:'center',gap:8,background:'rgba(255,255,255,.8)',backdropFilter:'blur(16px)',border:'1.5px solid rgba(255,107,53,.3)',borderRadius:100,padding:'6px 20px',fontSize:12,fontWeight:700,color:'#FF6B35',letterSpacing:'1.5px',textTransform:'uppercase',marginBottom:20}}>
            <span style={{width:7,height:7,borderRadius:'50%',background:'#FF6B35',animation:'tpPulse 2s ease-in-out infinite',display:'inline-block'}}/>
            🤖 AI-Powered · Free · Instant Plans
          </div>
          <h1 style={{fontFamily:"'Playfair Display',serif",fontSize:'clamp(40px,7vw,80px)',fontWeight:900,lineHeight:.95,color:'#1A0A00',marginBottom:16}}>
            Plan Your<br/>
            <span style={{background:'linear-gradient(90deg,#FF6B35,#F7931E,#E91E8C,#3F51B5,#009688,#FF6B35)',backgroundSize:'400% auto',WebkitBackgroundClip:'text',backgroundClip:'text',WebkitTextFillColor:'transparent',animation:'tpShimmer 5s linear infinite'}}>Perfect Trip</span>
          </h1>
          <p style={{fontSize:17,color:'#5C3D2E',lineHeight:1.75,marginBottom:24}}>24 destinations across India. Full day-by-day itinerary, hotels, restaurants, packing list & insider tips — generated by AI in seconds.</p>
          <div style={{display:'flex',gap:10,justifyContent:'center',flexWrap:'wrap'}}>
            {['✅ 24 Destinations','⚡ Instant generation','🆓 Completely free','🤖 Gemini AI powered'].map(b=>(
              <span key={b} style={{background:'rgba(255,255,255,.75)',backdropFilter:'blur(12px)',border:'1px solid rgba(255,107,53,.2)',borderRadius:100,padding:'7px 16px',fontSize:13,fontWeight:600,color:'#5C3D2E'}}>{b}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Main grid */}
      <div style={{maxWidth:1280,margin:'0 auto',padding:'36px 28px 80px'}}>
        <div style={{display:'grid',gridTemplateColumns:'420px 1fr',gap:28,alignItems:'start'}}>

          {/* FORM */}
          <div style={{position:'sticky',top:20,animation:'tpScaleIn .5s cubic-bezier(.34,1.4,.64,1)'}}>
            <div style={{background:'rgba(255,255,255,.96)',backdropFilter:'blur(20px)',borderRadius:28,border:'1.5px solid rgba(255,107,53,.12)',boxShadow:'0 8px 48px rgba(0,0,0,.1)',overflow:'hidden'}}>
              <div style={{display:'flex',alignItems:'center',gap:14,padding:'24px 24px 0'}}>
                <span style={{fontSize:32,animation:'tpFloat 4s ease-in-out infinite'}}>✈️</span>
                <div>
                  <h2 style={{fontFamily:"'Playfair Display',serif",fontSize:24,fontWeight:700,color:'#1A0A00'}}>Plan Your Trip</h2>
                  <p style={{fontSize:12,color:'#A08070',fontWeight:500}}>AI-powered · Free · Instant</p>
                </div>
              </div>

              <div style={{padding:'16px 24px 24px',display:'flex',flexDirection:'column',gap:16}}>
                <div>
                  <label style={{display:'block',fontSize:11,fontWeight:800,color:'#1A0A00',marginBottom:8,textTransform:'uppercase',letterSpacing:.5}}>📍 Choose Destination <span style={{color:'#FF6B35'}}>*</span></label>
                  <DestPicker/>
                </div>

                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:12}}>
                  {[{label:'📅 Days',key:'days',min:1,max:30},{label:'👥 Travelers',key:'travelers',min:1,max:50}].map(({label,key,min,max})=>(
                    <div key={key}>
                      <label style={{display:'block',fontSize:11,fontWeight:800,color:'#1A0A00',marginBottom:6,textTransform:'uppercase',letterSpacing:.5}}>{label}</label>
                      <div style={{display:'flex',alignItems:'center',background:'white',border:'2px solid rgba(0,0,0,.07)',borderRadius:11,overflow:'hidden'}}>
                        <button onClick={()=>set(key,Math.max(min,form[key]-1))} style={{width:40,height:42,background:'none',border:'none',cursor:'pointer',fontSize:19,color:'#5C3D2E',fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'inherit'}}>−</button>
                        <span style={{flex:1,textAlign:'center',fontSize:17,fontWeight:800,color:'#1A0A00'}}>{form[key]}</span>
                        <button onClick={()=>set(key,Math.min(max,form[key]+1))} style={{width:40,height:42,background:'none',border:'none',cursor:'pointer',fontSize:19,color:'#5C3D2E',fontWeight:700,display:'flex',alignItems:'center',justifyContent:'center',fontFamily:'inherit'}}>+</button>
                      </div>
                    </div>
                  ))}
                </div>

                <div>
                  <div style={{display:'flex',justifyContent:'space-between',alignItems:'center',marginBottom:8}}>
                    <label style={{fontSize:11,fontWeight:800,color:'#1A0A00',textTransform:'uppercase',letterSpacing:.5}}>💰 Budget / Person / Day</label>
                    <div style={{display:'flex',alignItems:'center',gap:8}}>
                      <span style={{borderRadius:100,padding:'3px 10px',fontSize:11,fontWeight:800,background:budgetLevel.color+'22',color:budgetLevel.color}}>{budgetLevel.icon} {budgetLevel.label}</span>
                      <span style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:'#FF6B35'}}>₹{form.budget.toLocaleString()}</span>
                    </div>
                  </div>
                  <input type="range" min="500" max="50000" step="500" value={form.budget} onChange={e=>set('budget',Number(e.target.value))}
                    style={{width:'100%',height:5,borderRadius:5,background:`linear-gradient(90deg,#FF6B35 ${(form.budget/50000)*100}%,rgba(0,0,0,.1) 0%)`}}/>
                  <p style={{fontSize:11,color:'#A08070',marginTop:4}}>{budgetLevel.desc}</p>
                </div>

                <div>
                  <label style={{display:'block',fontSize:11,fontWeight:800,color:'#1A0A00',marginBottom:8,textTransform:'uppercase',letterSpacing:.5}}>🎯 Interests <span style={{fontWeight:600,color:'#A08070',textTransform:'none',letterSpacing:0}}>optional</span></label>
                  <div style={{display:'flex',flexWrap:'wrap',gap:6}}>
                    {INTERESTS.map(({id,icon})=>(
                      <button key={id} onClick={()=>toggleInterest(id)} style={{display:'flex',alignItems:'center',gap:4,padding:'5px 11px',borderRadius:100,border:`1.5px solid ${form.interests.includes(id)?'transparent':'rgba(0,0,0,.08)'}`,background:form.interests.includes(id)?'linear-gradient(135deg,#FF6B35,#F7931E)':'white',color:form.interests.includes(id)?'white':'#5C3D2E',fontFamily:'inherit',fontSize:12,fontWeight:700,cursor:'pointer',transition:'all .15s',boxShadow:form.interests.includes(id)?'0 3px 12px rgba(255,107,53,.3)':'none'}}>
                        <span>{icon}</span><span>{id}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {error && (
                  <div style={{background:'rgba(239,68,68,.06)',border:'1.5px solid rgba(239,68,68,.2)',borderRadius:12,padding:'12px 14px'}}>
                    <strong style={{display:'block',fontSize:13,fontWeight:700,color:'#dc2626',marginBottom:4}}>⚠️ {error}</strong>
                    <p style={{fontSize:11,color:'#dc2626',opacity:.75}}>Make sure backend is running: cd backend → npm run dev</p>
                  </div>
                )}

                <button onClick={generate} disabled={loading||!form.destination} style={{display:'flex',alignItems:'center',justifyContent:'center',gap:8,width:'100%',background:loading||!form.destination?'rgba(0,0,0,.15)':'linear-gradient(135deg,#FF6B35,#E91E8C)',color:'white',border:'none',borderRadius:14,padding:'16px',fontFamily:'inherit',fontSize:15,fontWeight:800,cursor:loading||!form.destination?'not-allowed':'pointer',boxShadow:loading||!form.destination?'none':'0 8px 24px rgba(255,107,53,.4)',transition:'all .2s'}}>
                  {loading
                    ? <><div style={{width:14,height:14,border:'2px solid rgba(255,255,255,.3)',borderTopColor:'white',borderRadius:'50%',animation:'tpSpin .7s linear infinite'}}/> Generating...</>
                    : '🚀 Generate AI Trip Plan'
                  }
                </button>
                <p style={{textAlign:'center',fontSize:11,color:'#A08070'}}>Powered by Gemini AI · Free · ~15 seconds</p>
              </div>
            </div>
          </div>

          {/* RESULT */}
          <div style={{minHeight:500}}>
            {loading ? <LoadingPanel/> : plan ? <PlanPanel/> : <EmptyPanel/>}
          </div>

        </div>
      </div>
    </div>
  );
}

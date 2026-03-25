import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { INDIA_STATES } from '../data/indiaData';

/* ─── find state from URL slug ─────────────────────────────── */
function findState(slug) {
  if (!slug) return null;
  const clean = slug.toLowerCase().replace(/-/g, ' ');
  return INDIA_STATES.find(st =>
    st.name.toLowerCase() === clean ||
    st.name.toLowerCase().replace(/\s+/g, '-') === slug.toLowerCase() ||
    st.name.toLowerCase().replace(/[\s&]/g, '') === clean.replace(/[\s&]/g, '')
  ) || null;
}

/* ─── per-state food & tips data ───────────────────────────── */
const STATE_EXTRAS = {
  Karnataka: {
    food: [
      { emoji:'🫓', dish:'Masala Dosa',       where:'MTR, Bengaluru / any local darshini',    cost:'₹50–120'  },
      { emoji:'🍲', dish:'Bisi Bele Bath',     where:'Mavalli Tiffin Room, Bengaluru',          cost:'₹80–150'  },
      { emoji:'🍛', dish:'Kodava Pandi Curry', where:'Coorg homestays',                          cost:'₹200–350' },
      { emoji:'🍯', dish:'Mysore Pak',         where:'Guru Sweet Mart, Mysore',                 cost:'₹40–80/100g'},
      { emoji:'🥘', dish:'Neer Dosa + Chicken',where:'Coastal Karnataka restaurants',            cost:'₹150–250' },
      { emoji:'🫓', dish:'Jolada Rotti',        where:'North Karnataka dhabas',                  cost:'₹60–100'  },
    ],
    tips:[
      'October–March is ideal — comfortable weather across all regions',
      'Book Coorg homestays 2–3 weeks in advance for peak season (Dec–Jan)',
      'Hampi is best explored by bicycle — rent one for ₹100–150/day',
      'KSRTC buses are reliable and cheap for inter-city travel',
      'Carry cash to smaller towns — ATMs are scarce in Badami and Agumbe',
      'Mysore Palace night illumination (Sun & holidays, 7–7:45 PM) is unmissable',
    ],
    transport:{ how:'6–8 hrs by road from Bengaluru; Kempegowda Airport for flights', within:'KSRTC buses + taxis; rent scooters in Gokarna & Hampi', tip:'The Mysore–Hassan–Belur heritage circuit by KSRTC is excellent value' },
  },
  Kerala: {
    food:[
      { emoji:'🐟', dish:'Kerala Fish Curry',      where:'Seafood shacks in Kochi & Alleppey',  cost:'₹200–400' },
      { emoji:'🫓', dish:'Appam with Stew',         where:'Local Christian homes & restaurants', cost:'₹80–160'  },
      { emoji:'🍽️', dish:'Puttu & Kadala Curry',   where:'Any local Kerala restaurant',         cost:'₹60–120'  },
      { emoji:'🐠', dish:'Karimeen Pollichathu',    where:'Kuttanad backwater restaurants',      cost:'₹300–500' },
      { emoji:'🍛', dish:'Thalassery Biryani',      where:'Thalassery town restaurants',         cost:'₹150–300' },
      { emoji:'🍌', dish:'Kerala Banana Chips',     where:'Kozhikode sweet shops',               cost:'₹80–200/kg'},
    ],
    tips:[
      'Book houseboats directly from Alleppey — better rates than third-party apps',
      'Monsoon (Jun–Aug) is magical for lush greenery but some activities close',
      'Kathakali dance shows every evening in Kochi — book a day ahead',
      'Ayurveda packages: choose only certified government-approved centres',
      'Wear light cotton — humidity is high year-round across the coast',
      'The coastal train between Varkala and Alappuzha is cheap and scenic',
    ],
    transport:{ how:'Kochi International Airport; 6–7 hr drive from Bengaluru', within:'KSRTC buses + autos; hire houseboats for backwater travel', tip:'Kochi Metro is clean, affordable and covers the entire city' },
  },
  Rajasthan: {
    food:[
      { emoji:'🫙', dish:'Dal Baati Churma',    where:'Local Rajasthani restaurants',      cost:'₹150–250' },
      { emoji:'🍖', dish:'Laal Maas',           where:'Jaipur & Jodhpur non-veg spots',    cost:'₹300–450' },
      { emoji:'🌶️', dish:'Mirchi Bada',         where:'Jodhpur street stalls near clock tower', cost:'₹20–40' },
      { emoji:'🥐', dish:'Pyaaz Kachori',       where:'Jaipur morning stalls (Rawat)',     cost:'₹30–50'   },
      { emoji:'🍯', dish:'Ghevar',               where:'Rajasthani sweet shops',            cost:'₹80–200'  },
      { emoji:'🥗', dish:'Ker Sangri',           where:'Local home-style restaurants',      cost:'₹100–180' },
    ],
    tips:[
      'October–February is perfect — avoid May/June when temperatures hit 48°C',
      'Bargain at markets — initial prices are typically 3× the real value',
      'Camel safari in Jaisalmer: a 2-night desert camp is worth every rupee',
      'Book heritage havelis directly for better rates and authentic experience',
      'Carry a scarf for temple visits and to cover up during dust storms',
      'The Palace on Wheels luxury train is an experience of a lifetime',
    ],
    transport:{ how:'Fly to Jaipur (2–3 hrs from major cities); trains from Delhi', within:'Trains between cities are excellent; taxis within each city', tip:'Jaipur–Ajmer–Jodhpur–Jaisalmer rail route is scenic and iconic' },
  },
  Goa: {
    food:[
      { emoji:'🦐', dish:'Prawn Balchão',       where:'Ritz Classic, Panaji',           cost:'₹300–500' },
      { emoji:'🐟', dish:'Fish Curry Rice',      where:'Any local Goan joint',           cost:'₹100–250' },
      { emoji:'🍹', dish:'Feni (cashew/coconut)',where:'Local taverns (tasca)',           cost:'₹50–100'  },
      { emoji:'🥐', dish:'Bebinca',              where:'Confeitaria 31 de Janeiro',      cost:'₹80–200'  },
      { emoji:'🦑', dish:'Calamari Recheado',    where:'Seafood shacks, Calangute',      cost:'₹250–450' },
      { emoji:'🍞', dish:'Goan Pão',             where:'Local bakeries every morning',   cost:'₹10–20'   },
    ],
    tips:[
      'November–February is peak season — book accommodation 2 months ahead',
      'South Goa beaches (Palolem, Agonda) are far quieter than North Goa',
      'Rent a scooter for ₹400–600/day — best way to explore the coast',
      'Dudhsagar Falls jeep safaris: only open Oct–June; book early',
      'Old Goa churches are UNESCO listed — visit on weekday mornings',
      'Spice plantation tours in Ponda are half-day experiences with lunch',
    ],
    transport:{ how:'Goa Airport (Dabolim / Mopa); Konkan Railway from Mumbai/Bangalore', within:'Rent scooters or hire taxis; Kadamba buses are very cheap', tip:'Bike rental is the most fun way — roads are smooth and scenic' },
  },
  'Tamil Nadu': {
    food:[
      { emoji:'🍛', dish:'Chettinad Chicken',     where:'Chettinad restaurants, Karaikudi',     cost:'₹200–400' },
      { emoji:'🫓', dish:'Kal Dosa + Sambar',     where:'Murugan Idli Shop (multiple cities)',   cost:'₹80–150'  },
      { emoji:'🍚', dish:'Pongal + Coconut Chutney',where:'Any local hotel (restaurant)',       cost:'₹50–100'  },
      { emoji:'🌴', dish:'Filter Coffee',          where:'Saravana Bhavan (pan-Tamil Nadu)',     cost:'₹30–60'   },
      { emoji:'🍬', dish:'Tirunelveli Halwa',      where:'Iruttu Kadai, Tirunelveli',           cost:'₹80–200'  },
      { emoji:'🐟', dish:'Tanjore Fish Fry',       where:'Thanjavur coastal restaurants',       cost:'₹150–300' },
    ],
    tips:[
      'November–February is perfect — Pongal in Jan is a great cultural time to visit',
      'Remove footwear before entering temples — carry a bag for shoes',
      'Meenakshi Temple Madurai: night puja at 9 PM is the most spectacular',
      'Book Nilgiri Mountain Railway (Toy Train to Ooty) at least 2 weeks ahead',
      "Chennai's Marina Beach is best at dawn — avoid hot afternoons",
      'Temple dress code: men need to remove shirts inside most major temples',
    ],
    transport:{ how:'Chennai, Coimbatore, Madurai airports; extensive rail network', within:'MTC buses in Chennai; taxis and autos elsewhere', tip:'Chennai Suburban Rail is cheap and efficient for city travel' },
  },
  'Himachal Pradesh': {
    food:[
      { emoji:'🥣', dish:'Siddu',               where:'Manali & Kullu local restaurants',    cost:'₹80–150'  },
      { emoji:'🍜', dish:'Thukpa',              where:'Dharamshala Tibetan restaurants',     cost:'₹100–200' },
      { emoji:'🥟', dish:'Momos',               where:'Any stall in McLeod Ganj',            cost:'₹60–120'  },
      { emoji:'🍺', dish:'Chhaang (local beer)',where:'Spiti Valley villages',               cost:'₹50–100'  },
      { emoji:'🍎', dish:'Himachali Apple',     where:'Kinnaur & Kullu orchards (Aug–Oct)',  cost:'₹50–100/kg'},
      { emoji:'🍛', dish:'Dham (festive meal)', where:'Local festivals & dharamshalas',      cost:'Free–₹150'},
    ],
    tips:[
      'Rohtang Pass requires an e-permit — book 2 days in advance online',
      'Spiti is accessible only May–October; road closes in winter',
      'Dharamshala: 10-day Vipassana courses are free but require booking months ahead',
      'Carry warm layers even in summer — temperatures drop sharply at night',
      'Chitkul is the last inhabited village near the Indo-Tibet border — magical',
      'Paragliding in Bir Billing is Asia\'s best spot — book with certified instructors',
    ],
    transport:{ how:'Fly to Chandigarh or Kullu-Manali Airport; HRTC buses from Delhi', within:'HRTC buses cover most routes; hire taxis for remote valleys', tip:'The Kalka–Shimla Toy Train (UNESCO) is a must-do' },
  },
  default: {
    food:[],
    tips:[
      'Visit major sites early morning to beat the crowds',
      'Carry cash in small denominations for local vendors and transport',
      'Ask your hotel staff for restaurant recommendations — they know best',
      'Use IRCTC trains for long distances — most economical and reliable',
      'Dress modestly when visiting religious sites',
      'Buy local handicrafts directly from artisans for fair prices',
    ],
    transport:{ how:'Check flights and trains for best routes to this destination', within:'Local buses are most economical; taxis for flexibility', tip:'Hire a local guide for hidden gems that no guidebook mentions' },
  },
};

function getExtras(name) {
  return STATE_EXTRAS[name] || STATE_EXTRAS.default;
}

/* ─── inline CSS ──────────────────────────────────────────── */
const css = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
.sp{min-height:100vh;background:#FFFDF9;font-family:'Segoe UI',system-ui,sans-serif;color:#1a1a1a;}

/* HERO */
.sp-hero{
  position:relative;overflow:hidden;
  min-height:480px;display:flex;align-items:flex-end;
  padding:100px 32px 52px;color:white;
}
.sp-hero-bg{position:absolute;inset:0;}
.sp-orb{
  position:absolute;border-radius:50%;
  opacity:.15;filter:blur(80px);
  animation:orb 14s ease-in-out infinite;
}
@keyframes orb{0%,100%{transform:scale(1)}50%{transform:scale(1.2) translate(15px,-10px)}}
.sp-hero-inner{position:relative;z-index:2;max-width:1100px;margin:0 auto;width:100%;}
.sp-back{
  display:inline-flex;align-items:center;gap:8px;
  background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.35);
  backdrop-filter:blur(10px);border-radius:100px;
  padding:8px 18px;color:white;font-size:13px;font-weight:700;
  cursor:pointer;border:none;font-family:inherit;margin-bottom:24px;
  transition:background .2s;
}
.sp-back:hover{background:rgba(255,255,255,.28);}
.sp-hero-emoji{font-size:72px;display:block;margin-bottom:10px;animation:float 5s ease-in-out infinite;}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
.sp-hero-title{font-size:clamp(52px,9vw,90px);font-weight:900;line-height:.9;letter-spacing:-3px;margin-bottom:10px;}
.sp-hero-sub{font-size:17px;opacity:.8;font-style:italic;margin-bottom:22px;}
.sp-hero-pills{display:flex;flex-wrap:wrap;gap:8px;}
.sp-pill{background:rgba(255,255,255,.2);border:1px solid rgba(255,255,255,.3);border-radius:100px;padding:6px 14px;font-size:13px;font-weight:600;backdrop-filter:blur(6px);}

/* TABS */
.sp-tabs{
  background:white;border-bottom:1px solid #eee;
  position:sticky;top:64px;z-index:100;
  box-shadow:0 2px 12px rgba(0,0,0,.06);
}
.sp-tabs-inner{max-width:1100px;margin:0 auto;padding:0 24px;display:flex;overflow-x:auto;scrollbar-width:none;}
.sp-tabs-inner::-webkit-scrollbar{display:none;}
.sp-tab{
  padding:16px 18px;background:none;border:none;border-bottom:3px solid transparent;
  font-family:inherit;font-size:14px;font-weight:700;color:#888;cursor:pointer;
  white-space:nowrap;transition:all .2s;display:flex;align-items:center;gap:7px;
}
.sp-tab:hover{color:#333;}
.sp-tab.active{color:var(--c);border-bottom-color:var(--c);}
.sp-badge{background:#f0f0f0;border-radius:100px;padding:2px 8px;font-size:11px;font-weight:800;}
.sp-plan-link{
  margin-left:auto;flex-shrink:0;align-self:center;
  padding:9px 20px;border-radius:100px;color:white;
  font-size:13px;font-weight:700;text-decoration:none;
  box-shadow:0 4px 14px rgba(0,0,0,.2);transition:opacity .2s;
}
.sp-plan-link:hover{opacity:.85;}

/* BODY */
.sp-body{max-width:1100px;margin:0 auto;padding:36px 24px 80px;}

/* STATS ROW */
.sp-stats{display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:36px;}
.sp-stat{background:white;border-radius:14px;padding:18px 20px;border:1.5px solid #eee;border-left:4px solid var(--c);box-shadow:0 3px 14px rgba(0,0,0,.05);}
.sp-stat-num{font-size:28px;font-weight:900;opacity:.5;color:var(--c);line-height:1;margin-bottom:6px;}
.sp-stat p{font-size:13px;font-weight:600;color:#555;line-height:1.5;}

/* SECTION */
.sp-section{margin-bottom:48px;}
.sp-sh{margin-bottom:22px;}
.sp-sh h2{font-size:28px;font-weight:800;color:#1a1a1a;margin-bottom:6px;}
.sp-sh p{font-size:14px;color:#888;}

/* OVERVIEW QUICK CARDS */
.sp-overview-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-bottom:40px;}
.sp-ov-card{background:white;border-radius:16px;padding:22px 20px;border:1.5px solid #eee;border-top:4px solid var(--c);box-shadow:0 4px 18px rgba(0,0,0,.06);}
.sp-ov-icon{font-size:28px;margin-bottom:10px;}
.sp-ov-label{font-size:11px;font-weight:800;color:#bbb;text-transform:uppercase;letter-spacing:1px;margin-bottom:6px;}
.sp-ov-val{font-size:15px;font-weight:700;color:#1a1a1a;line-height:1.4;}

/* DISTRICT OVERVIEW MINI GRID */
.sp-dov-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;}
.sp-dov-item{
  background:white;border-radius:12px;padding:14px;border:1.5px solid #eee;
  display:flex;align-items:center;gap:10px;cursor:pointer;transition:all .2s;
}
.sp-dov-item:hover{border-color:var(--c);transform:translateY(-2px);box-shadow:0 6px 20px rgba(0,0,0,.08);}
.sp-dov-emoji{font-size:22px;flex-shrink:0;}
.sp-dov-name{font-size:12px;font-weight:700;color:#1a1a1a;}
.sp-dov-cnt{font-size:11px;color:#aaa;}

/* SEARCH BAR */
.sp-search{display:flex;align-items:center;gap:10px;background:white;border:1.5px solid #eee;border-radius:14px;padding:12px 16px;margin-bottom:22px;box-shadow:0 2px 10px rgba(0,0,0,.05);}
.sp-search input{flex:1;border:none;outline:none;font-family:inherit;font-size:15px;background:transparent;}
.sp-search input::placeholder{color:#bbb;}
.sp-search-cnt{font-size:13px;font-weight:700;color:#bbb;white-space:nowrap;}

/* DISTRICTS GRID */
.sp-dgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
.sp-dc{background:white;border-radius:18px;overflow:hidden;border:1.5px solid #eee;box-shadow:0 4px 18px rgba(0,0,0,.06);transition:all .25s;animation:fadeup .35s ease backwards;}
.sp-dc:hover{transform:translateY(-4px);box-shadow:0 12px 36px rgba(0,0,0,.11);}
@keyframes fadeup{from{opacity:0;transform:translateY(18px)}to{opacity:1;transform:translateY(0)}}
.sp-dc-header{display:flex;align-items:center;justify-content:space-between;padding:18px 20px;cursor:pointer;user-select:none;}
.sp-dc-left{display:flex;align-items:center;gap:12px;}
.sp-dc-emo{width:50px;height:50px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0;}
.sp-dc-name{font-size:16px;font-weight:800;color:#1a1a1a;margin-bottom:3px;}
.sp-dc-tag{font-size:12px;color:#aaa;font-weight:500;}
.sp-dc-arrow{font-size:16px;color:#bbb;transition:transform .25s;}
.sp-dc.open .sp-dc-arrow{transform:rotate(180deg);}
.sp-dc-body{max-height:0;overflow:hidden;transition:max-height .4s cubic-bezier(.4,0,.2,1);}
.sp-dc.open .sp-dc-body{max-height:500px;}
.sp-dc-inner{padding:0 20px 20px;border-top:1px solid #f0f0f0;}
.sp-dc-known{font-size:12px;color:#555;font-weight:600;padding:12px 0;display:flex;gap:8px;}
.sp-places-lbl{font-size:11px;font-weight:800;color:#bbb;text-transform:uppercase;letter-spacing:1px;margin-bottom:10px;}
.sp-places-list{display:flex;flex-direction:column;gap:6px;}
.sp-pl{display:flex;align-items:center;gap:10px;padding:8px 12px;border-radius:10px;background:#f8f8f8;font-size:13px;font-weight:600;color:#333;transition:background .15s;}
.sp-pl:hover{background:#f0f7f3;color:#1a472a;}
.sp-pl-dot{width:6px;height:6px;border-radius:50%;flex-shrink:0;}
.sp-dc-btn{display:block;text-align:center;margin-top:14px;padding:10px 16px;border-radius:10px;color:white;font-size:13px;font-weight:700;text-decoration:none;transition:opacity .2s;}
.sp-dc-btn:hover{opacity:.85;}

/* ALL PLACES GRID */
.sp-pgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;}
.sp-pc{background:white;border-radius:18px;overflow:hidden;border:1.5px solid #eee;box-shadow:0 4px 18px rgba(0,0,0,.06);transition:all .25s;animation:fadeup .4s ease backwards;}
.sp-pc:hover{transform:translateY(-4px);box-shadow:0 14px 40px rgba(0,0,0,.12);}
.sp-pc-top{padding:24px 20px 16px;display:flex;align-items:center;justify-content:space-between;position:relative;}
.sp-pc-emo{font-size:44px;}
.sp-pc-dist{color:white;font-size:11px;font-weight:800;padding:4px 10px;border-radius:100px;}
.sp-pc-body{padding:0 20px 20px;}
.sp-pc-body h3{font-size:18px;font-weight:800;color:#1a1a1a;margin-bottom:6px;}
.sp-pc-body p{font-size:13px;color:#888;margin-bottom:14px;}
.sp-pc-link{display:block;text-align:center;padding:10px;border-radius:10px;color:white;font-size:13px;font-weight:700;text-decoration:none;transition:opacity .2s;}
.sp-pc-link:hover{opacity:.85;}

/* FOOD */
.sp-fgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:14px;}
.sp-fc{background:white;border-radius:16px;padding:20px;border:1.5px solid #eee;box-shadow:0 3px 14px rgba(0,0,0,.05);display:flex;align-items:center;gap:14px;transition:all .2s;}
.sp-fc:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,.09);}
.sp-fc-emo{font-size:40px;flex-shrink:0;}
.sp-fc h3{font-size:15px;font-weight:700;color:#1a1a1a;margin-bottom:4px;}
.sp-fc .where{font-size:12px;color:#aaa;margin-bottom:6px;}
.sp-fc .cost{font-size:14px;font-weight:800;}

/* TIPS */
.sp-tips{display:flex;flex-direction:column;gap:12px;}
.sp-tip{display:flex;align-items:flex-start;gap:16px;background:white;border-radius:14px;padding:18px 20px;border:1.5px solid #eee;border-left:4px solid var(--c);box-shadow:0 3px 14px rgba(0,0,0,.05);animation:fadeup .3s ease backwards;transition:transform .2s;}
.sp-tip:hover{transform:translateX(4px);}
.sp-tip-n{color:white;font-size:12px;font-weight:800;width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0;}
.sp-tip p{font-size:15px;color:#444;line-height:1.7;font-weight:500;margin:0;padding-top:6px;}

/* TRAVEL */
.sp-tgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:20px;}
.sp-tc{background:white;border-radius:18px;padding:28px 24px;border:1.5px solid #eee;border-top:4px solid var(--c);box-shadow:0 4px 20px rgba(0,0,0,.06);transition:all .2s;}
.sp-tc:hover{transform:translateY(-3px);box-shadow:0 12px 36px rgba(0,0,0,.1);}
.sp-tc-ico{font-size:36px;margin-bottom:14px;}
.sp-tc h3{font-size:18px;font-weight:800;color:#1a1a1a;margin-bottom:8px;}
.sp-tc p{font-size:14px;color:#555;line-height:1.7;margin:0;}

/* CTA */
.sp-cta{border-radius:28px;overflow:hidden;margin-top:12px;}
.sp-cta-inner{padding:52px 44px;text-align:center;color:white;}
.sp-cta-inner h2{font-size:34px;font-weight:900;margin-bottom:10px;}
.sp-cta-inner p{font-size:16px;opacity:.85;margin-bottom:26px;max-width:480px;margin-left:auto;margin-right:auto;}
.sp-cta-btn{display:inline-block;background:white;color:#1a1a1a;padding:15px 36px;border-radius:100px;font-size:15px;font-weight:800;text-decoration:none;box-shadow:0 8px 28px rgba(0,0,0,.2);transition:all .2s;}
.sp-cta-btn:hover{transform:translateY(-2px);box-shadow:0 14px 40px rgba(0,0,0,.3);}

/* 404 */
.sp-404{min-height:60vh;display:flex;align-items:center;justify-content:center;padding:40px;}
.sp-404 .box{text-align:center;background:white;border-radius:24px;padding:60px 48px;box-shadow:0 8px 40px rgba(0,0,0,.08);max-width:460px;}
.sp-404 h2{font-size:26px;font-weight:800;margin-bottom:10px;}
.sp-404 p{color:#aaa;margin-bottom:28px;}
.sp-404 button{padding:12px 28px;background:#1a472a;color:white;border:none;border-radius:12px;font-size:15px;font-weight:700;cursor:pointer;font-family:inherit;}

/* RESPONSIVE */
@media(max-width:900px){
  .sp-dgrid,.sp-pgrid,.sp-fgrid,.sp-tgrid,.sp-overview-grid{grid-template-columns:1fr 1fr;}
  .sp-stats{grid-template-columns:1fr 1fr;}
  .sp-dov-grid{grid-template-columns:repeat(3,1fr);}
  .sp-hero{padding:90px 20px 40px;}
  .sp-body{padding:24px 16px 60px;}
}
@media(max-width:600px){
  .sp-dgrid,.sp-pgrid,.sp-fgrid,.sp-tgrid,.sp-overview-grid{grid-template-columns:1fr;}
  .sp-stats{grid-template-columns:1fr 1fr;}
  .sp-dov-grid{grid-template-columns:1fr 1fr;}
  .sp-hero-title{letter-spacing:-1px;}
  .sp-plan-link{display:none;}
  .sp-cta-inner{padding:36px 20px;}
}
`;

/* ─── District Card (accordion) ──────────────────────────── */
function DistrictCard({ d, color, gradient, idx }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`sp-dc ${open ? 'open' : ''}`}
      style={{ animationDelay: `${idx * 0.04}s` }}>
      <div className="sp-dc-header" onClick={() => setOpen(o => !o)}>
        <div className="sp-dc-left">
          <div className="sp-dc-emo" style={{ background: color + '20' }}>{d.emoji}</div>
          <div>
            <div className="sp-dc-name">{d.name}</div>
            <div className="sp-dc-tag">{d.tagline}</div>
          </div>
        </div>
        <span className="sp-dc-arrow">▾</span>
      </div>
      <div className="sp-dc-body">
        <div className="sp-dc-inner">
          <div className="sp-dc-known">
            <span>📍</span><span>Known for: <strong>{d.known_for}</strong></span>
          </div>
          {(d.places || []).length > 0 && <>
            <div className="sp-places-lbl">🗺️ Top Places</div>
            <div className="sp-places-list">
              {d.places.map((p, i) => (
                <div key={i} className="sp-pl">
                  <span className="sp-pl-dot" style={{ background: color }} />
                  {p}
                </div>
              ))}
            </div>
          </>}
          <Link to={`/plan-trip?destination=${encodeURIComponent(d.name)}`}
            className="sp-dc-btn" style={{ background: gradient }}>
            Plan a trip to {d.name} →
          </Link>
        </div>
      </div>
    </div>
  );
}

/* ─── MAIN COMPONENT ─────────────────────────────────────── */
export default function StatePage() {
  const { state: slug } = useParams();
  const navigate = useNavigate();
  const [tab, setTab] = useState('overview');
  const [q, setQ] = useState('');

  const data    = findState(slug);
  const extras  = data ? getExtras(data.name) : STATE_EXTRAS.default;
  const color   = data?.color || '#1a472a';
  const gradient = `linear-gradient(135deg, ${color} 0%, ${color}bb 100%)`;

  useEffect(() => { window.scrollTo(0, 0); setTab('overview'); setQ(''); }, [slug]);

  /* all unique places from districts */
  const allPlaces = useMemo(() => {
    if (!data) return [];
    const seen = new Set();
    return (data.districts || []).flatMap(d =>
      (d.places || []).filter(p => !seen.has(p) && seen.add(p))
        .map(p => ({ name: p, district: d.name, emoji: d.emoji }))
    );
  }, [data]);

  /* filtered districts */
  const filteredDists = useMemo(() => {
    if (!data) return [];
    if (!q.trim()) return data.districts || [];
    const s = q.toLowerCase();
    return (data.districts || []).filter(d =>
      d.name.toLowerCase().includes(s) ||
      d.tagline?.toLowerCase().includes(s) ||
      d.known_for?.toLowerCase().includes(s) ||
      (d.places || []).some(p => p.toLowerCase().includes(s))
    );
  }, [data, q]);

  /* 404 */
  if (!data) return (
    <>
      <style>{css}</style>
      <div className="sp"><div className="sp-404">
        <div className="box">
          <div style={{ fontSize:60, marginBottom:16 }}>🗺️</div>
          <h2>State not found</h2>
          <p>We couldn't find "{slug}". Check spelling or explore all states from home.</p>
          <button onClick={() => navigate('/')}>← Back to Home</button>
        </div>
      </div></div>
    </>
  );

  const districts = data.districts || [];
  const knownFor  = (data.known_for || '').split(',').map(s => s.trim()).filter(Boolean);

  const TABS = [
    { id:'overview',  label:'🏠 Overview' },
    { id:'districts', label:'🗺️ Districts',  count: districts.length },
    { id:'places',    label:'🏛️ All Places', count: allPlaces.length },
    { id:'food',      label:'🍛 Food',        count: (extras.food || []).length },
    { id:'tips',      label:'💡 Tips',        count: (extras.tips || []).length },
    { id:'travel',    label:'🚗 Travel' },
  ];

  return (
    <>
      <style>{css}</style>
      <div className="sp" style={{ '--c': color }}>

        {/* ── HERO ── */}
        <div className="sp-hero" style={{ background: gradient }}>
          <div className="sp-hero-bg">
            <div className="sp-orb" style={{ width:500,height:500,top:-150,right:-100,background:'#fff' }} />
            <div className="sp-orb" style={{ width:300,height:300,bottom:-80,left:'5%',background:color,animationDelay:'-5s' }} />
            <div className="sp-orb" style={{ width:220,height:220,top:'30%',left:'45%',background:'#fff',animationDelay:'-9s',opacity:.1 }} />
          </div>
          <div className="sp-hero-inner">
            <button className="sp-back" onClick={() => navigate(-1)}>← All States</button>
            <span className="sp-hero-emoji">{data.emoji}</span>
            <h1 className="sp-hero-title">{data.name}</h1>
            <p className="sp-hero-sub">"{data.tagline}"</p>
            <div className="sp-hero-pills">
              <span className="sp-pill">🏛️ {data.capital}</span>
              <span className="sp-pill">📅 {data.best_time}</span>
              <span className="sp-pill">🗺️ {districts.length} Districts</span>
              <span className="sp-pill">📍 {allPlaces.length}+ Places</span>
              {knownFor[0] && <span className="sp-pill">⭐ {knownFor[0]}</span>}
            </div>
          </div>
        </div>

        {/* ── TABS ── */}
        <div className="sp-tabs">
          <div className="sp-tabs-inner">
            {TABS.map(t => (
              <button key={t.id} className={`sp-tab ${tab === t.id ? 'active' : ''}`}
                onClick={() => setTab(t.id)}
                style={{ '--c': color }}>
                {t.label}
                {t.count !== undefined && <span className="sp-badge">{t.count}</span>}
              </button>
            ))}
            <Link to="/plan-trip" className="sp-plan-link" style={{ background: color }}>
              🤖 Plan Trip
            </Link>
          </div>
        </div>

        <div className="sp-body">

          {/* ── FACTS ── */}
          <div className="sp-stats">
            {knownFor.slice(0, 4).map((k, i) => (
              <div key={i} className="sp-stat" style={{ '--c': color }}>
                <div className="sp-stat-num">0{i+1}</div>
                <p>{k}</p>
              </div>
            ))}
          </div>

          {/* ════════════════════════════
              OVERVIEW
          ════════════════════════════ */}
          {tab === 'overview' && (
            <div className="sp-section">
              <div className="sp-sh"><h2>About {data.name}</h2><p>Key info before you visit</p></div>

              <div className="sp-overview-grid" style={{ '--c': color }}>
                {[
                  { icon:'🏛️', label:'Capital',         val: data.capital },
                  { icon:'📅', label:'Best Time',        val: data.best_time },
                  { icon:'🗺️', label:'Total Districts',  val: `${districts.length} districts` },
                  { icon:'📍', label:'Famous For',       val: knownFor.slice(0,2).join(', ') || '—' },
                  { icon:'✈️', label:'How to Reach',     val: extras.transport?.how || 'Multiple routes' },
                  { icon:'🚌', label:'Getting Around',   val: extras.transport?.within || 'Buses & taxis available' },
                ].map((c, i) => (
                  <div key={i} className="sp-ov-card" style={{ '--c': i%2===0 ? color : color+'99' }}>
                    <div className="sp-ov-icon">{c.icon}</div>
                    <div className="sp-ov-label">{c.label}</div>
                    <div className="sp-ov-val">{c.val}</div>
                  </div>
                ))}
              </div>

              <div className="sp-sh">
                <h2>All Districts</h2>
                <p>Click any district to explore it in detail</p>
              </div>
              <div className="sp-dov-grid">
                {districts.map((d, i) => (
                  <div key={i} className="sp-dov-item" style={{ '--c': color }}
                    onClick={() => setTab('districts')}>
                    <span className="sp-dov-emoji">{d.emoji}</span>
                    <div>
                      <div className="sp-dov-name">{d.name}</div>
                      <div className="sp-dov-cnt">{(d.places||[]).length} places</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════════════════
              DISTRICTS
          ════════════════════════════ */}
          {tab === 'districts' && (
            <div className="sp-section">
              <div className="sp-sh">
                <h2>All {districts.length} Districts of {data.name}</h2>
                <p>Click any district to expand and see top places inside</p>
              </div>

              <div className="sp-search">
                <span style={{ fontSize:18 }}>🔍</span>
                <input
                  type="text"
                  placeholder="Search districts, places, or known-for…"
                  value={q}
                  onChange={e => setQ(e.target.value)}
                />
                <span className="sp-search-cnt">{filteredDists.length}/{districts.length}</span>
              </div>

              {filteredDists.length === 0 ? (
                <div style={{ textAlign:'center', padding:'60px 20px', color:'#bbb' }}>
                  <div style={{ fontSize:48, marginBottom:12 }}>🔍</div>
                  <p>No districts match "{q}"</p>
                </div>
              ) : (
                <div className="sp-dgrid">
                  {filteredDists.map((d, i) => (
                    <DistrictCard key={d.name} d={d} color={color} gradient={gradient} idx={i} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════
              ALL PLACES
          ════════════════════════════ */}
          {tab === 'places' && (
            <div className="sp-section">
              <div className="sp-sh">
                <h2>All Places in {data.name}</h2>
                <p>{allPlaces.length} places across {districts.length} districts</p>
              </div>
              <div className="sp-pgrid">
                {allPlaces.map((p, i) => (
                  <div key={i} className="sp-pc" style={{ animationDelay:`${i*.04}s` }}>
                    <div className="sp-pc-top" style={{ background: color + '15' }}>
                      <span className="sp-pc-emo">{p.emoji}</span>
                      <span className="sp-pc-dist" style={{ background: color }}>{p.district}</span>
                    </div>
                    <div className="sp-pc-body">
                      <h3>{p.name}</h3>
                      <p>{p.district} District · {data.name}</p>
                      <Link to={`/plan-trip?destination=${encodeURIComponent(p.name)}`}
                        className="sp-pc-link" style={{ background: gradient }}>
                        Plan Trip Here →
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════════════════
              FOOD
          ════════════════════════════ */}
          {tab === 'food' && (
            <div className="sp-section">
              <div className="sp-sh">
                <h2>Must-Try Food in {data.name}</h2>
                <p>Authentic dishes you can't leave without tasting</p>
              </div>
              {(extras.food || []).length > 0 ? (
                <div className="sp-fgrid">
                  {extras.food.map((f, i) => (
                    <div key={i} className="sp-fc">
                      <div className="sp-fc-emo">{f.emoji}</div>
                      <div>
                        <h3>{f.dish}</h3>
                        <p className="where">📍 {f.where}</p>
                        <span className="cost" style={{ color }}>{f.cost}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div style={{ textAlign:'center', padding:'60px 20px', color:'#bbb' }}>
                  <div style={{ fontSize:52, marginBottom:12 }}>🍛</div>
                  <p>Food guide for {data.name} coming soon!</p>
                </div>
              )}
            </div>
          )}

          {/* ════════════════════════════
              TIPS
          ════════════════════════════ */}
          {tab === 'tips' && (
            <div className="sp-section">
              <div className="sp-sh">
                <h2>Insider Tips for {data.name}</h2>
                <p>Things only seasoned travellers know</p>
              </div>
              <div className="sp-tips">
                {(extras.tips || []).map((tip, i) => (
                  <div key={i} className="sp-tip" style={{ '--c': color, animationDelay:`${i*.06}s` }}>
                    <div className="sp-tip-n" style={{ background: color }}>{String(i+1).padStart(2,'0')}</div>
                    <p>{tip}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ════════════════════════════
              TRAVEL
          ════════════════════════════ */}
          {tab === 'travel' && (
            <div className="sp-section">
              <div className="sp-sh">
                <h2>Getting To & Around {data.name}</h2>
                <p>Practical transport guide for every budget</p>
              </div>
              <div className="sp-tgrid" style={{ '--c': color }}>
                <div className="sp-tc" style={{ '--c': color }}>
                  <div className="sp-tc-ico">✈️</div>
                  <h3>How to Reach</h3>
                  <p>{extras.transport?.how || 'Check flights and trains for best routes'}</p>
                </div>
                <div className="sp-tc" style={{ '--c': color }}>
                  <div className="sp-tc-ico">🚌</div>
                  <h3>Getting Around</h3>
                  <p>{extras.transport?.within || 'Buses, autos, and taxis available throughout the state'}</p>
                </div>
                <div className="sp-tc" style={{ '--c': color }}>
                  <div className="sp-tc-ico">💡</div>
                  <h3>Pro Tip</h3>
                  <p>{extras.transport?.tip || 'Hire a local guide for hidden gems no guidebook mentions'}</p>
                </div>
              </div>
            </div>
          )}

          {/* ── CTA ── */}
          <div className="sp-cta" style={{ background: gradient }}>
            <div className="sp-cta-inner">
              <h2>Ready to Explore {data.name}?</h2>
              <p>Let our AI build you a complete day-by-day itinerary — hotels, food, costs — in seconds.</p>
              <Link to="/plan-trip" className="sp-cta-btn">🤖 Generate Free Trip Plan →</Link>
            </div>
          </div>

        </div>
      </div>
    </>
  );
}
import React, { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axios from 'axios';
import './PlacesPage.css';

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

const KARNATAKA_DISTRICTS = [
  { name: 'Bengaluru Urban', emoji: '🏙️', color: '#3498db', photo: 'https://images.unsplash.com/photo-1596176530529-78163a4f7af2?w=400&q=80', tagline: 'Silicon Valley of India', places: ['Lalbagh Botanical Garden', 'Bangalore Palace', 'Cubbon Park', 'ISKCON Temple', 'UB City Mall', 'Vidhana Soudha'], best_time: 'Oct–Feb', known_for: 'IT Hub, Craft Beer, Gardens, Startups, Nightlife' },
  { name: 'Mysuru', emoji: '👑', color: '#f39c12', photo: 'https://images.unsplash.com/photo-1600100078337-a22d7d0e0bd6?w=400&q=80', tagline: 'City of Palaces', places: ['Mysore Palace', 'Chamundeshwari Temple', 'Brindavan Gardens', 'Mysore Zoo', "St. Philomena's Church", 'Srirangapatna'], best_time: 'Oct (Dasara)', known_for: 'Palaces, Silk Sarees, Sandalwood, Dasara Festival' },
  { name: 'Kodagu (Coorg)', emoji: '☕', color: '#27ae60', photo: 'https://images.unsplash.com/photo-1582553963272-5f2e10a98607?w=400&q=80', tagline: 'Scotland of India', places: ['Abbey Falls', "Raja's Seat", 'Talacauvery', 'Nagarhole National Park', 'Madikeri Fort', 'Iruppu Falls'], best_time: 'Oct–Mar', known_for: 'Coffee Plantations, Waterfalls, Trekking, Misty Hills' },
  { name: 'Dakshina Kannada', emoji: '🌊', color: '#2980b9', photo: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=400&q=80', tagline: 'Land of Temples & Beaches', places: ['Mangalore Beach', 'Kadri Manjunath Temple', 'Pilikula Nisarga Dhama', 'Panambur Beach', 'Kudroli Temple', 'St Aloysius Chapel'], best_time: 'Nov–Feb', known_for: 'Seafood, Coastal Temples, Tulu Culture, Beaches' },
  { name: 'Udupi', emoji: '🛕', color: '#e74c3c', photo: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', tagline: 'Temple Town of the Coast', places: ['Sri Krishna Temple', "St Mary's Island", 'Malpe Beach', 'Manipal Lakes', 'Kudlu Falls', 'Karkala Statue'], best_time: 'Nov–Mar', known_for: 'Udupi Cuisine, Krishna Temple, Beaches, Yakshagana' },
  { name: 'Uttara Kannada', emoji: '🏖️', color: '#16a085', photo: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&q=80', tagline: 'Gateway to Hidden Beaches', places: ['Gokarna Beach', 'Om Beach', 'Murudeshwar Temple', 'Karwar Beach', 'Vibhuti Falls', 'Dandeli Wildlife Sanctuary'], best_time: 'Oct–Mar', known_for: 'Hidden Beaches, Murudeshwar, River Rafting, Dense Forests' },
  { name: 'Shivamogga', emoji: '💧', color: '#8e44ad', photo: 'https://images.unsplash.com/photo-1470071459604-3b5ec3a7fe05?w=400&q=80', tagline: 'Gateway to Malnad', places: ['Jog Falls', 'Kodachadri Peak', 'Tyavarekoppa Tiger Reserve', 'Shivappa Nayaka Palace', 'Agumbe Rainforest', 'Keladi Temple'], best_time: 'Oct–Feb', known_for: "Jog Falls (India's highest), Dense Rainforests, Trekking" },
  { name: 'Chikkamagaluru', emoji: '🌄', color: '#d35400', photo: 'https://images.unsplash.com/photo-1516912481808-3406841bd33c?w=400&q=80', tagline: 'Land of Coffee', places: ['Mullayanagiri Peak', 'Bhadra Wildlife Sanctuary', 'Hebbe Falls', 'Kemmanagundi', 'Baba Budangiri', 'Kudremukh National Park'], best_time: 'Sep–Mar', known_for: 'Highest Peak in Karnataka, Coffee, Trekking, Wildlife' },
  { name: 'Hassan', emoji: '🏛️', color: '#c0392b', photo: 'https://images.unsplash.com/photo-1564507592333-c60657eea523?w=400&q=80', tagline: 'Land of Hoysala Temples', places: ['Belur Chennakeshava Temple', 'Halebidu Hoysaleshwara Temple', 'Shravanabelagola', 'Gorur Dam', 'Hemavathi Dam', 'Sakleshpur Hills'], best_time: 'Oct–Mar', known_for: 'UNESCO Hoysala Temples, Jain Pilgrimage, Scenic Hills' },
  { name: 'Ballari', emoji: '🏚️', color: '#7f8c8d', photo: 'https://images.unsplash.com/photo-1551632436-cbf8dd35adfa?w=400&q=80', tagline: 'Cradle of Vijayanagara', places: ['Hampi Ruins', 'Virupaksha Temple', 'Lotus Mahal', 'Tungabhadra Dam', 'Daroji Sloth Bear Sanctuary', 'Hampi Bazaar'], best_time: 'Nov–Feb', known_for: 'Hampi UNESCO Heritage, Ancient Ruins, Bouldering' },
  { name: 'Vijayapura', emoji: '🕌', color: '#2c3e50', photo: 'https://images.unsplash.com/photo-1545126003-7af9cfcd9b46?w=400&q=80', tagline: 'Agra of South India', places: ['Gol Gumbaz', 'Ibrahim Rouza', 'Jama Masjid', 'Malik-e-Maidan Cannon', 'Bara Kaman', 'Archaeological Museum'], best_time: 'Oct–Feb', known_for: "Adil Shahi Architecture, Gol Gumbaz (world's 2nd largest dome)" },
  { name: 'Belagavi', emoji: '🏰', color: '#1abc9c', photo: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=400&q=80', tagline: 'Cultural Crossroads', places: ['Belagavi Fort', 'Kittur Fort', 'Gokak Falls', 'Badami Caves', 'Kamal Basti', 'Bhimgad Wildlife Sanctuary'], best_time: 'Oct–Mar', known_for: 'Historical Fort, Kunda Sweet, North Karnataka Cuisine' },
  { name: 'Dharwad', emoji: '🎵', color: '#e67e22', photo: 'https://images.unsplash.com/photo-1492571350019-22de08371fd3?w=400&q=80', tagline: 'Cultural Capital of North Karnataka', places: ['Siddharoodha Math', 'Nrupatunga Betta', 'Karnataka College Gardens', 'Unkal Lake', 'Keshwapur Temple'], best_time: 'Oct–Mar', known_for: 'Dharwad Pedha Sweet, Classical Music, Hindustani Music Hub' },
  { name: 'Gadag', emoji: '🏛️', color: '#9b59b6', photo: 'https://images.unsplash.com/photo-1555400038-63f5ba517a47?w=400&q=80', tagline: 'Twin Temple Town', places: ['Trikuteshwara Temple', 'Veerabhadra Temple', 'Kappatgudda Hills', 'Gadag Museum', 'Lakkundi Temples'], best_time: 'Oct–Feb', known_for: 'Chalukya Temples, Stone Carvings, Handloom Textiles' },
  { name: 'Haveri', emoji: '🌾', color: '#f1c40f', photo: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80', tagline: 'Land of Sugarcane', places: ['Savanur Fort', 'Rattihalli Ruins', 'Devagiri Fort', 'Byadagi Chilli Market'], best_time: 'Oct–Feb', known_for: 'Byadagi Chilli, Ancient Forts, Silk Weaving' },
  { name: 'Koppal', emoji: '🦁', color: '#e74c3c', photo: 'https://images.unsplash.com/photo-1546182990-dffeafbe841d?w=400&q=80', tagline: "Land near Hampi's Outskirts", places: ['Kuknur Temples', 'Koppal Fort', 'Kushtagi Hanuman Temple', 'Gangavathi Rice Fields', 'Anegundi Village'], best_time: 'Nov–Feb', known_for: 'Historical Sites, Rice Cultivation, Proximity to Hampi' },
  { name: 'Raichur', emoji: '🌉', color: '#95a5a6', photo: 'https://images.unsplash.com/photo-1559827291-72ee739d0d9a?w=400&q=80', tagline: 'Historic Crossroads', places: ['Raichur Fort', 'Aam Talab', 'Maski Ruins', 'Mudgal Fort', 'Onake Kindi'], best_time: 'Oct–Feb', known_for: 'Ancient Fort, Cotton Cultivation, Bahmani History' },
  { name: 'Kalaburagi', emoji: '🕌', color: '#8e44ad', photo: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=400&q=80', tagline: 'City of Dargahs', places: ['Khwaja Banda Nawaz Dargah', 'Kalaburagi Fort', 'Buddha Vihar', 'Sharana Basaveshwara Temple', 'Haft Gumbaz'], best_time: 'Oct–Mar', known_for: 'Sufi Dargah, Hyderabadi Cuisine, Tur Dal Production' },
  { name: 'Bidar', emoji: '⚔️', color: '#2c3e50', photo: 'https://images.unsplash.com/photo-1501854140801-50d01698950b?w=400&q=80', tagline: 'City of Bidriware', places: ['Bidar Fort', 'Bahmani Tombs', 'Guru Nanak Jhira Sahib', 'Chaukhandi', 'Bidriware Craft Center'], best_time: 'Oct–Mar', known_for: 'Bidriware Silver Craft, Bahmani Architecture, Sikh Pilgrimage' },
  { name: 'Yadgir', emoji: '🏔️', color: '#27ae60', photo: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?w=400&q=80', tagline: 'Emerging Destination', places: ['Yadgir Fort', 'Sharana Basaveshwara', 'Gurumitkal Temple', 'Krishna River Banks'], best_time: 'Oct–Feb', known_for: 'Fort, River Tourism, Ancient Temples' },
  { name: 'Bagalkot', emoji: '🗿', color: '#3498db', photo: 'https://images.unsplash.com/photo-1518791841217-8f162f1912da?w=400&q=80', tagline: 'Land of Cave Temples', places: ['Badami Cave Temples', 'Pattadakal Temples', 'Aihole Temples', 'Malaprabha Dam', 'Almatti Dam'], best_time: 'Oct–Feb', known_for: 'Chalukya Cave Temples, UNESCO Sites, Ancient Architecture' },
  { name: 'Tumkur', emoji: '🌴', color: '#16a085', photo: 'https://images.unsplash.com/photo-1554931670-4ebfabf6e7a9?w=400&q=80', tagline: 'Coconut Land', places: ['Devarayanadurga', 'Siddaganga Mutt', 'Madhugiri Fort', 'Shivagange Hill', 'Goravanahalli Temple'], best_time: 'Oct–Mar', known_for: 'Coconut Cultivation, Silk, Fort Hikes, Spiritual Centers' },
  { name: 'Chitradurga', emoji: '🏯', color: '#d35400', photo: 'https://images.unsplash.com/photo-1505118380757-91f5f5632de0?w=400&q=80', tagline: 'Fort of Seven Rounds', places: ['Chitradurga Fort', 'Murugharajendra Mutt', 'Chandravalli', 'Hidimbeshwara Temple', 'Vedavati River'], best_time: 'Oct–Mar', known_for: "Impregnable Fort, Obavva's Bravery Legend, Groundnuts" },
  { name: 'Davanagere', emoji: '🧶', color: '#c0392b', photo: 'https://images.unsplash.com/photo-1484327973588-c31f829103fe?w=400&q=80', tagline: 'Manchester of Karnataka', places: ['Anjanadri Hill', 'Kondajji Basavanna Temple', 'Mayakonda', 'Jagalur Waterfalls'], best_time: 'Oct–Feb', known_for: 'Cotton & Textile Industry, Benne Dosa, Steel Industry' },
  { name: 'Mandya', emoji: '🎋', color: '#27ae60', photo: 'https://images.unsplash.com/photo-1518002054494-3a6f94352e9d?w=400&q=80', tagline: 'Sugar Bowl of Karnataka', places: ['Ranganathittu Bird Sanctuary', 'Melukote Temple', 'KRS Dam & Brindavan Gardens', 'Shivanasamudra Falls', 'Sivasamudram'], best_time: 'Oct–Mar', known_for: 'Brindavan Gardens, KRS Dam, Bird Sanctuary, Sugarcane' },
  { name: 'Ramanagara', emoji: '🦅', color: '#8e44ad', photo: 'https://images.unsplash.com/photo-1472396961693-142e6e269027?w=400&q=80', tagline: 'Silk City & Sholay Location', places: ['Chunchi Falls', 'Ramanagara Rock Climbing', 'Kanva Reservoir', 'Savandurga', 'Biligiriranga Hills'], best_time: 'Oct–Mar', known_for: 'Silk Production, Rock Climbing, Sholay Film Location' },
  { name: 'Chamarajanagar', emoji: '🐘', color: '#e67e22', photo: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', tagline: 'Gateway to Wilderness', places: ['Bandipur National Park', 'Nagarhole Tiger Reserve', 'Biligiriranga Temple', 'Himavad Gopalaswamy Betta', 'MM Hills'], best_time: 'Oct–May', known_for: 'Tiger Reserve, Elephant Corridors, Eco Tourism' },
  { name: 'Kolar', emoji: '⛏️', color: '#f39c12', photo: 'https://images.unsplash.com/photo-1504893524553-b855bce32c67?w=400&q=80', tagline: 'Land of Gold', places: ['Kolar Gold Fields', 'Antargange Caves', 'Kolaramma Temple', 'Avani Village', 'Someshwara Temple'], best_time: 'Oct–Feb', known_for: 'Gold Mining History, Antargange Caves, Kolaramma Temple' },
  { name: 'Chikkaballapur', emoji: '🪂', color: '#1abc9c', photo: 'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?w=400&q=80', tagline: 'Paragliding Capital of India', places: ['Nandi Hills', 'Paragliding at Nandi', 'Bhoga Nandeeshwara Temple', 'Skandagiri Night Trek', 'Muddenahalli'], best_time: 'Sep–Feb', known_for: 'Nandi Hills, Paragliding, Cool Weather, Trekking' },
  { name: 'Bengaluru Rural', emoji: '🌳', color: '#7f8c8d', photo: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=400&q=80', tagline: 'Countryside Serenity', places: ['Manchanabele Dam', 'Bannerghatta National Park', 'Hesaraghatta Lake', 'Dodda Alada Mara (Big Banyan Tree)', 'Thottikallu Falls'], best_time: 'Oct–Feb', known_for: 'Big Banyan Tree, Safari Park, Lakes, Countryside Drives' },
  { name: 'Vijayanagara', emoji: '⛩️', color: '#e74c3c', photo: 'https://images.unsplash.com/photo-1575999502951-4ab25b5ca889?w=400&q=80', tagline: 'New District — Ancient Heritage', places: ['Hampi Heritage Zone', 'Tungabhadra Coracle Ride', 'Virupaksha Temple', 'Lotus Mahal', 'Stone Chariot'], best_time: 'Nov–Feb', known_for: 'Hampi Ruins, Coracle Rides, Bouldering, UNESCO Heritage' },
];

const SUGGESTIONS = [
  { name: 'Hampi', city: 'Ballari, Karnataka', emoji: '🏛️', desc: 'Ancient Vijayanagara ruins', search: 'Hampi' },
  { name: 'Coorg', city: 'Kodagu, Karnataka', emoji: '☕', desc: 'Coffee hills & waterfalls', search: 'Coorg' },
  { name: 'Gokarna', city: 'Uttara Kannada', emoji: '🏖️', desc: 'Hidden beaches & temples', search: 'Gokarna' },
  { name: 'Nandi Hills', city: 'Chikkaballapur', emoji: '🌄', desc: 'Paragliding & misty peaks', search: 'Nandi' },
  { name: 'Mysore', city: 'Mysuru', emoji: '👑', desc: 'Palace city & Dasara', search: 'Mysore' },
  { name: 'Jog Falls', city: 'Shivamogga', emoji: '🌊', desc: "India's highest waterfall", search: 'Jog Falls' },
  { name: 'Badami', city: 'Bagalkot', emoji: '🕌', desc: 'Chalukya cave temples', search: 'Badami' },
  { name: 'Chikmagalur', city: 'Chikkamagaluru', emoji: '🌿', desc: 'Coffee & highest peaks', search: 'Chikmagalur' },
];

const HISTORY_FACTS = [
  { place: 'Hampi, Ballari', fact: 'Once the second largest city in the world with 500,000 people in the 14th century. UNESCO World Heritage Site destroyed in 1565.', emoji: '🏛️', color: '#e67e22' },
  { place: 'Mysore Palace', fact: 'One of the most visited monuments in India — receives 6 million visitors annually, second only to the Taj Mahal. Lit by 97,000 bulbs every Sunday.', emoji: '👑', color: '#f39c12' },
  { place: 'Badami Caves, Bagalkot', fact: 'Rock-cut cave temples from 6th century AD. The Chalukyas carved these into a sandstone cliff above a sacred lake — a feat of extraordinary ancient engineering.', emoji: '🕌', color: '#9b59b6' },
  { place: 'Gol Gumbaz, Vijayapura', fact: "Built in 1656, it houses the world's second largest dome. The whispering gallery inside carries a whisper across 37 meters with perfect clarity.", emoji: '🕌', color: '#2c3e50' },
];

const BG_GRADIENTS = [
  'linear-gradient(135deg, #0d1b2a 0%, #1b4332 50%, #2d1b69 100%)',
  'linear-gradient(135deg, #1a0533 0%, #0d3b2e 50%, #1a2744 100%)',
  'linear-gradient(135deg, #1c0a00 0%, #0f2027 50%, #2c5364 100%)',
  'linear-gradient(135deg, #0f2027 0%, #203a43 50%, #2c5364 100%)',
  'linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%)',
];

export default function PlacesPage() {
  const [searchParams] = useSearchParams();
  const [places, setPlaces] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [searchInput, setSearchInput] = useState(searchParams.get('search') || '');
  const [view, setView] = useState('grid');
  const [mapPlace, setMapPlace] = useState(null);
  const [activeDistrict, setActiveDistrict] = useState(null);
  const [districtSearch, setDistrictSearch] = useState('');
  const [bgIndex, setBgIndex] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => setBgIndex(i => (i + 1) % BG_GRADIENTS.length), 4000);
    return () => clearInterval(interval);
  }, []);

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

  const handleSearch = (e) => { e.preventDefault(); setSearch(searchInput); };
  const clearFilters = () => { setSearch(''); setSearchInput(''); setCategory(''); };
  const imgUrl = (img) => img?.startsWith('/uploads') ? `${BASE}${img}` : img;
  const isFiltered = search || category;

  const filteredDistricts = KARNATAKA_DISTRICTS.filter(d =>
    d.name.toLowerCase().includes(districtSearch.toLowerCase()) ||
    d.places.some(p => p.toLowerCase().includes(districtSearch.toLowerCase())) ||
    d.known_for.toLowerCase().includes(districtSearch.toLowerCase())
  );

  return (
    <div className="places-page">

      {/* ═══ ANIMATED HERO ═══ */}
      <div className="places-hero" style={{ background: BG_GRADIENTS[bgIndex] }}>
        <div className="hero-particles">
          {[...Array(20)].map((_, i) => (
            <div key={i} className="hero-particle" style={{ '--i': i }} />
          ))}
        </div>
        <div className="places-hero-inner">
          <span className="places-hero-badge">
            <span className="badge-dot" /> 🗺️ Explore Karnataka — All 31 Districts
          </span>
          <h1 className="hero-title">
            Discover <span className="hero-accent">Incredible</span><br />Karnataka
          </h1>
          <p className="hero-subtitle">
            From misty coffee hills to ancient ruins — every district tells a story.<br />
            Explore 500+ places across Karnataka's 31 districts.
          </p>
          <form onSubmit={handleSearch} className="places-search-bar">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search Hampi, Coorg, Gokarna, forts, beaches..."
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
            />
            <button type="submit">Search</button>
          </form>
          <div className="places-hero-stats">
            <span>🏛️ 31 Districts</span>
            <span>📍 500+ Places</span>
            <span>🏆 3 UNESCO Sites</span>
            <span>🌿 6 Categories</span>
          </div>
        </div>
      </div>

      {/* ═══ ALL 31 DISTRICTS ═══ */}
      <div className="district-section">
        <div className="district-section-header">
          <div>
            <h2>🏙️ All 31 Districts of Karnataka</h2>
            <p>Click any district card to see places, details & photos — then search them directly</p>
          </div>
          <div className="district-search-wrap">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Filter district or place..."
              value={districtSearch}
              onChange={e => setDistrictSearch(e.target.value)}
              className="district-search-input"
            />
            {districtSearch && (
              <button onClick={() => setDistrictSearch('')} className="district-search-clear">✕</button>
            )}
          </div>
        </div>

        <div className="districts-grid">
          {filteredDistricts.map((d, i) => (
            <div
              key={d.name}
              className={`district-card ${activeDistrict?.name === d.name ? 'district-card-active' : ''}`}
              style={{ '--d-color': d.color, animationDelay: `${(i % 10) * 0.05}s` }}
              onClick={() => setActiveDistrict(activeDistrict?.name === d.name ? null : d)}
            >
              <div className="district-card-img-wrap">
                <img src={d.photo} alt={d.name} className="district-card-img" loading="lazy" />
                <div className="district-card-overlay" />
                <div className="district-card-emoji-badge">{d.emoji}</div>
                <div className="district-card-title-overlay">
                  <h3>{d.name}</h3>
                  <p>{d.tagline}</p>
                </div>
              </div>
              <div className="district-card-body">
                <div className="district-meta">
                  <span className="district-meta-chip">🕐 {d.best_time}</span>
                  <span className="district-meta-count">{d.places.length} places</span>
                </div>
                <p className="district-known-for">{d.known_for}</p>
              </div>

              {activeDistrict?.name === d.name && (
                <div className="district-expanded" onClick={e => e.stopPropagation()}>
                  <div className="district-exp-header">
                    <div className="exp-header-info">
                      <span className="exp-emoji">{d.emoji}</span>
                      <div>
                        <h4>{d.name}</h4>
                        <p>{d.tagline}</p>
                      </div>
                    </div>
                    <button onClick={() => setActiveDistrict(null)} className="district-close">✕</button>
                  </div>
                  <div className="district-exp-row">
                    <div className="exp-info-block">
                      <span className="exp-label">🌟 Known For</span>
                      <p>{d.known_for}</p>
                    </div>
                    <div className="exp-info-block">
                      <span className="exp-label">🕐 Best Time to Visit</span>
                      <p>{d.best_time}</p>
                    </div>
                  </div>
                  <div className="district-exp-places">
                    <span className="exp-label">📍 Must-Visit Places — Click to Search</span>
                    <ul className="exp-places-list">
                      {d.places.map((place, pi) => (
                        <li key={pi}>
                          <button
                            className="district-place-btn"
                            style={{ '--d-color': d.color }}
                            onClick={() => { setSearchInput(place); setSearch(place); setActiveDistrict(null); window.scrollTo({ top: 0, behavior: 'smooth' }); }}
                          >
                            <span className="place-dot" style={{ background: d.color }} />
                            {place}
                            <span className="place-arrow">→ Search</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {filteredDistricts.length === 0 && (
          <div className="district-no-results">
            <span>🔍</span>
            <p>No districts found for "<strong>{districtSearch}</strong>"</p>
            <button onClick={() => setDistrictSearch('')} className="btn-primary">Clear</button>
          </div>
        )}
      </div>

      {/* ═══ SUGGESTIONS ═══ */}
      {!isFiltered && (
        <div className="suggestions-wrap">
          <div className="suggestions-header">
            <h2>🔥 Trending Right Now</h2>
            <p>Most explored destinations across Karnataka</p>
          </div>
          <div className="suggestions-row">
            {SUGGESTIONS.map((s, i) => (
              <button key={s.name} className="sug-card" style={{ animationDelay: `${i * 0.08}s` }}
                onClick={() => { setSearchInput(s.search); setSearch(s.search); }}>
                <span className="sug-emoji">{s.emoji}</span>
                <div className="sug-text">
                  <strong>{s.name}</strong>
                  <span>{s.city}</span>
                  <em>{s.desc}</em>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ═══ HISTORY FACTS ═══ */}
      {!isFiltered && (
        <div className="history-wrap">
          <div className="history-header">
            <h2>📜 Karnataka's Incredible History</h2>
            <p>Fascinating facts about legendary places</p>
          </div>
          <div className="history-grid">
            {HISTORY_FACTS.map((h, i) => (
              <div key={i} className="history-card" style={{ borderLeftColor: h.color }}>
                <div className="history-card-top">
                  <span className="history-card-emoji" style={{ background: `${h.color}22` }}>{h.emoji}</span>
                  <strong style={{ color: h.color }}>{h.place}</strong>
                </div>
                <p>{h.fact}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ═══ FILTERS BAR ═══ */}
      <div className="filters-bar">
        <div className="cat-filter-row">
          <button className={`cat-filter-btn ${category === '' ? 'active-all' : ''}`} onClick={() => setCategory('')}>🌍 All</button>
          {Object.entries(CAT_ICONS).map(([cat, icon]) => (
            <button key={cat}
              className={`cat-filter-btn ${category === cat ? 'active-cat' : ''}`}
              style={category === cat ? { background: CAT_COLORS[cat], borderColor: CAT_COLORS[cat], color: '#fff' } : { '--cat-color': CAT_COLORS[cat] }}
              onClick={() => setCategory(category === cat ? '' : cat)}>
              {icon} {cat}
            </button>
          ))}
        </div>
        <div className="view-switch">
          <button className={`vsw-btn ${view === 'grid' ? 'on' : ''}`} onClick={() => setView('grid')}>⊞ Grid</button>
          <button className={`vsw-btn ${view === 'map' ? 'on' : ''}`} onClick={() => setView('map')}>🗺️ Map</button>
        </div>
      </div>

      {/* ═══ RESULTS ═══ */}
      <div className="places-body">
        {loading ? (
          <div className="places-loading"><div className="spin-ring" /><p>Finding amazing places...</p></div>
        ) : places.length === 0 ? (
          <div className="places-empty">
            <span>🔍</span>
            <h3>No places found</h3>
            <p>Try searching a district name above, or clear filters</p>
            <button onClick={clearFilters} className="btn-primary">Clear Filters</button>
          </div>
        ) : (
          <>
            <div className="results-topbar">
              <p>Found <strong>{places.length}</strong> places{search && <span> for "<em>{search}</em>"</span>}{category && <span> · <em>{CAT_ICONS[category]} {category}</em></span>}</p>
              {isFiltered && <button onClick={clearFilters} className="clear-filter-btn">✕ Clear</button>}
            </div>

            {view === 'grid' && (
              <div className="places-grid">
                {places.map((p, i) => (
                  <Link key={p._id} to={`/places/${p._id}`} className="pcard" style={{ animationDelay: `${i * 0.06}s` }}>
                    <div className="pcard-img-wrap">
                      {p.images?.[0]
                        ? <img src={imgUrl(p.images[0])} alt={p.name} className="pcard-img" />
                        : <div className="pcard-no-img" style={{ background: `${CAT_COLORS[p.category]}18` }}><span style={{ color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category] || '🏞️'}</span></div>
                      }
                      <div className="pcard-badges">
                        <span className="pcard-cat-badge" style={{ background: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category]} {p.category}</span>
                        <span className={`pcard-fee-badge ${p.entryFee === 0 ? 'free' : 'paid'}`}>{p.entryFee === 0 ? '🎫 Free' : `₹${p.entryFee}`}</span>
                      </div>
                    </div>
                    <div className="pcard-body">
                      <h3 className="pcard-name">{p.name}</h3>
                      <p className="pcard-loc">📍 {p.location?.city}{p.location?.state ? `, ${p.location.state}` : ''}</p>
                      {p.description && <p className="pcard-desc">{p.description.substring(0, 90)}...</p>}
                      {p.history && <div className="pcard-history-snip"><span>📜</span><p>{p.history.substring(0, 65)}...</p></div>}
                      {p.activities?.length > 0 && (
                        <div className="pcard-activities">
                          {p.activities.slice(0, 3).map((a, idx) => <span key={idx} className="activity-tag">✓ {a}</span>)}
                          {p.activities.length > 3 && <span className="activity-tag more">+{p.activities.length - 3}</span>}
                        </div>
                      )}
                      <div className="pcard-footer">
                        <div className="pcard-stars-wrap">
                          <span className="pcard-stars" style={{ color: '#f39c12' }}>{'★'.repeat(Math.round(p.rating || 4))}{'☆'.repeat(5 - Math.round(p.rating || 4))}</span>
                          <span className="pcard-rating-val">{p.rating || '4.0'}</span>
                        </div>
                        <span className="pcard-rev-count">{p.reviews?.length || 0} reviews</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}

            {view === 'map' && (
              <div className="map-layout">
                <div className="map-sidebar">
                  <h3>📍 {places.length} Places</h3>
                  <div className="map-list">
                    {places.map(p => (
                      <div key={p._id} className={`map-list-item ${mapPlace?._id === p._id ? 'map-selected' : ''}`} onClick={() => setMapPlace(p)}>
                        <div className="mli-thumb">
                          {p.images?.[0] ? <img src={imgUrl(p.images[0])} alt={p.name} /> : <div className="mli-no-img" style={{ background: `${CAT_COLORS[p.category]}22`, color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category]}</div>}
                        </div>
                        <div className="mli-info">
                          <strong>{p.name}</strong>
                          <span>📍 {p.location?.city}</span>
                          <span className="mli-cat" style={{ color: CAT_COLORS[p.category] }}>{CAT_ICONS[p.category]} {p.category}</span>
                        </div>
                        {mapPlace?._id === p._id && <span className="mli-dot">●</span>}
                      </div>
                    ))}
                  </div>
                </div>
                <div className="map-panel">
                  {mapPlace ? (
                    <>
                      <div className="map-panel-header">
                        <div className="mph-info">
                          {mapPlace.images?.[0] && <img src={imgUrl(mapPlace.images[0])} alt={mapPlace.name} className="mph-thumb" />}
                          <div>
                            <h3>{mapPlace.name}</h3>
                            <p>📍 {mapPlace.location?.city}, {mapPlace.location?.state}</p>
                            <div className="mph-tags">
                              <span style={{ background: CAT_COLORS[mapPlace.category], color: '#fff' }}>{CAT_ICONS[mapPlace.category]} {mapPlace.category}</span>
                              <span>{mapPlace.entryFee === 0 ? '🎫 Free' : `₹${mapPlace.entryFee}`}</span>
                              {mapPlace.rating > 0 && <span>⭐ {mapPlace.rating}</span>}
                            </div>
                          </div>
                        </div>
                        <Link to={`/places/${mapPlace._id}`} className="btn-accent mph-btn">View Details →</Link>
                      </div>
                      {mapPlace.location?.lat && mapPlace.location?.lng ? (
                        <div className="map-frame-wrap">
                          <iframe key={mapPlace._id} title={mapPlace.name}
                            src={`https://maps.google.com/maps?q=${mapPlace.location.lat},${mapPlace.location.lng}&output=embed&z=13`}
                            width="100%" height="100%" style={{ border: 'none' }} loading="lazy" />
                        </div>
                      ) : (
                        <div className="map-no-coords">
                          <span>🗺️</span><h3>Map not available</h3>
                          <p>Coordinates not added for <strong>{mapPlace.name}</strong></p>
                          <Link to={`/places/${mapPlace._id}`} className="btn-primary">View Details</Link>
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

      {/* ═══ EXPLORE BY CATEGORY ═══ */}
      {!isFiltered && !loading && (
        <div className="explore-cats-wrap">
          <h2>Explore by Category</h2>
          <p>Find places that match your travel style</p>
          <div className="explore-cats-grid">
            {Object.entries(CAT_ICONS).map(([cat, icon]) => (
              <button key={cat} className="explore-cat-btn" onClick={() => setCategory(cat)} style={{ '--cat-clr': CAT_COLORS[cat] }}>
                <span className="ecb-icon" style={{ background: `${CAT_COLORS[cat]}22`, color: CAT_COLORS[cat] }}>{icon}</span>
                <span className="ecb-name">{cat}</span>
                <span className="ecb-arrow" style={{ color: CAT_COLORS[cat] }}>→</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

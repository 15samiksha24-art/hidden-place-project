// routes/ai.js — FREE local trip planner + chatbot (no API keys needed)
const express = require('express');
const router = express.Router();

// ─── DESTINATION DATABASE ─────────────────────────────────────────
const DEST_DATA = {
  'hampi': {
    fullName: 'Hampi, Karnataka',
    tagline: 'The boulder-strewn ruins of a lost empire, frozen in golden stone',
    weather: '22–35°C, sunny and dry',
    bestTime: 'October to February',
    highlights: ['Virupaksha Temple complex','Hampi Bazaar ruins','Matanga Hill sunrise','Vittala Temple & Stone Chariot','Lotus Mahal & Royal Enclosure','Tungabhadra River coracle ride'],
    hotels: {
      backpacker: { name:'Shanthi Guest House', area:'Hampi Bazaar', cost:400, type:'Guesthouse', highlights:'River views, rooftop seating, basic rooms' },
      budget:     { name:'Pushpa Guest House', area:'Virupapur Gadde', cost:800, type:'Budget Hotel', highlights:'Quiet island location, hammocks, free breakfast' },
      comfort:    { name:'Clarks Inn Hampi', area:'Kamalapuram', cost:2200, type:'3-Star Hotel', highlights:'Pool, AC rooms, garden restaurant' },
      premium:    { name:'Kishkinda Heritage Resort', area:'Kamalapuram', cost:4500, type:'Heritage Resort', highlights:'Boulder views, rooftop dining, cultural shows' },
      luxury:     { name:'Orange County Hampi', area:'Sloth Bear Resort', cost:12000, type:'Luxury Resort', highlights:'Infinity pool, spa, heritage cottages' },
    },
    restaurants: [
      { name:'Mango Tree', dish:'Thali + fresh lime soda', cost:220, address:'Riverside near Virupaksha' },
      { name:'Laughing Buddha', dish:'Israeli salad + banana pancakes', cost:180, address:'Virupapur Gadde island' },
      { name:'Ravi Rose Restaurant', dish:'Masala dosa + filter coffee', cost:120, address:'Hampi Bazaar main road' },
      { name:'Kamalapuram Canteen', dish:'Bisi Bele Bath + curd rice', cost:80, address:'Kamalapuram bus stand' },
      { name:'Hema Guest House Rooftop', dish:'North Indian thali', cost:200, address:'Hampi Bazaar' },
      { name:'Waves', dish:'Pasta + fresh juice', cost:250, address:'Virupapur Gadde' },
    ],
    activities: [
      { time:'7:00 AM', name:'Virupaksha Temple Morning Aarti', place:'Virupaksha Temple', desc:'Witness the 7th-century temple come alive with morning rituals. The 50m gopuram casts long shadows over pilgrims bathing in the Tungabhadra below. Resident elephant Lakshmi blesses devotees each morning.', cost:0, duration:'1.5 hrs', tip:'Enter before 8 AM — priests give free prasad during aarti.' },
      { time:'9:00 AM', name:'Hampi Bazaar Heritage Walk', place:'Hampi Bazaar ruins', desc:'Walk the ancient colonnaded marketplace where merchants once sold silk, spices, and jewels to the richest court in medieval India. Each column tells a story of the Vijayanagara dynasty\'s immense wealth.', cost:0, duration:'1.5 hrs', tip:'Hire a local guide for ₹300 — they know stories no guidebook mentions.' },
      { time:'2:00 PM', name:'Vittala Temple & Stone Chariot', place:'Vittala Temple complex', desc:'The 15th-century Vittala Temple houses the iconic Stone Chariot and musical pillars that produce musical notes when tapped. A UNESCO-protected masterpiece of Dravidian architecture that took 100 years to build.', cost:600, duration:'2 hrs', tip:'The musical pillars are roped off now — ask the guard to tap gently for a demo.' },
      { time:'5:00 PM', name:'Matanga Hill Sunset', place:'Matanga Hill', desc:'Climb this sacred hill (20 min) for the most spectacular 360° view of Hampi — boulder-strewn landscape, temple towers, and the Tungabhadra river painted in gold at sunset. Monkeys are your only company.', cost:0, duration:'2 hrs', tip:'Start climbing by 5 PM. Carry water. The path is rocky but manageable.' },
      { time:'9:00 AM', name:'Royal Enclosure & Lotus Mahal', place:'Royal Enclosure', desc:'Explore the queen\'s bathing tank, royal stables, and the exquisite Lotus Mahal — a 2-storey pavilion blending Hindu and Islamic architecture where the queen spent summers in the breeze.', cost:600, duration:'2.5 hrs', tip:'Same ticket covers Lotus Mahal, elephant stables, and zenana enclosure.' },
      { time:'8:00 AM', name:'Tungabhadra Coracle Ride', place:'Tungabhadra River ghat', desc:'Cross the sacred river in a traditional coracle — a circular basket boat used since Vijayanagara times. Local boatmen navigate the fast current with bamboo poles. The short crossing feels timeless.', cost:30, duration:'30 mins', tip:'Coracles run from 6 AM to 6 PM. Bargain if they quote more than ₹30 per person.' },
    ],
    mustEat: [
      { dish:'Bisi Bele Bath', where:'Kamalapuram Govt Canteen', cost:60, desc:'Karnataka\'s iconic rice-lentil-vegetable dish, impossibly cheap and authentic here. Locals eat it for breakfast.' },
      { dish:'Jolada Rotti with Ennegai', where:'Local dhabas near Virupaksha', cost:80, desc:'Local millet flatbread with stuffed brinjal curry — a Hampi specialty you won\'t find elsewhere.' },
      { dish:'Coconut water + banana', where:'Street vendors near ruins', cost:40, desc:'Fresh coconut from the vendors outside every major ruin — essential in the dry heat.' },
    ],
    tips: [
      'Book accommodation in advance Oct–Feb — prices triple on weekends and peak season',
      'The Tungabhadra coracle ride (₹30) is unmissable — flat-bottomed basket boats used since Vijayanagara times',
      'Many ruins are free — only main monuments charge entry (₹40 Indian, ₹600 foreign)',
      'Virupapur Gadde across the river has cheaper guesthouses and a quieter vibe',
      'Rent a bicycle (₹100/day) — most ruins cluster within 5 km and are best on two wheels',
      'Carry cash — most small eateries and boat rides don\'t accept cards',
    ],
    packingList: ['Comfortable walking shoes','Sunscreen SPF 50+','Reusable water bottle (fill at hotels)','Modest clothing for temple visits','Small backpack','Bicycle lock if renting','Hat or cap','Power bank','Cash in small denominations'],
    nearbyPlaces: [
      { name:'Tungabhadra Dam', distance:'13 km', type:'Half-day trip', desc:'Beautiful gardens and illuminated fountain show in the evenings. Free entry.' },
      { name:'Anegundi Village', distance:'4 km (river crossing)', type:'Cultural half-day', desc:'Ancient village predating Hampi with organic farms and the Kishkinda monkey temple.' },
    ],
    transport: [
      { mode:'Bicycle', desc:'Best way to explore — rental shops near Hampi Bazaar', cost:100 },
      { mode:'Auto-rickshaw', desc:'For longer distances like Vittala Temple (3 km)', cost:150 },
      { mode:'Walking', desc:'Hampi Bazaar area easily walkable', cost:0 },
    ],
    emergency: { police:'08394-241110', ambulance:'108', hospital:'Vijayanagara Institute of Medical Sciences: 08394-255454', tourist_helpline:'1800-425-4747' },
  },

  'coorg': {
    fullName: 'Coorg (Kodagu), Karnataka',
    tagline: 'Mist-wrapped coffee hills, warrior tribes, and India\'s own Scotland',
    weather: '15–28°C, misty mornings',
    bestTime: 'October to March',
    highlights: ['Abbey Falls','Raja\'s Seat viewpoint','Dubare Elephant Camp','Namdroling Monastery','Coffee plantation tour','Iruppu Falls & Brahmagiri trek'],
    hotels: {
      backpacker: { name:'Coffee Bloom Hostel', area:'Madikeri town', cost:500, type:'Hostel', highlights:'Dorm beds, common kitchen, coffee estate nearby' },
      budget:     { name:'Coorg Cliffs Resort', area:'Virajpet', cost:1200, type:'Budget Resort', highlights:'Valley views, garden, basic cottages' },
      comfort:    { name:'Honey Valley Estate', area:'Kakkabe', cost:3500, type:'Homestay', highlights:'Working coffee estate, homemade meals, trekking' },
      premium:    { name:'The Tamara Coorg', area:'Yavakapadi', cost:8000, type:'Luxury Estate', highlights:'Infinity pool, coffee plantation, spa' },
      luxury:     { name:'Orange County Coorg', area:'Siddapur', cost:18000, type:'Luxury Resort', highlights:'Private plunge pools, coffee spa, nature walks' },
    },
    restaurants: [
      { name:'Coorg Cuisine', dish:'Pandi curry + kadambuttu', cost:280, address:'Main road, Madikeri' },
      { name:'East End Hotel', dish:'Akki rotti + chicken curry', cost:180, address:'Madikeri bus stand area' },
      { name:'Capitol Village Resort', dish:'Bamboo shoot curry', cost:350, address:'Near Abbey Falls' },
      { name:'Hotel Cauvery', dish:'Noolputtu (rice noodles) breakfast', cost:120, address:'Madikeri town' },
      { name:'Raintree Restaurant', dish:'Grilled fish + coconut rice', cost:400, address:'Kushalnagar' },
    ],
    activities: [
      { time:'7:30 AM', name:'Abbey Falls Morning Walk', place:'Abbey Falls, Madikeri', desc:'A stunning 70-foot waterfall surrounded by coffee and spice plantations. The morning mist gives it an ethereal quality. The 10-minute walk through coffee estates is half the experience.', cost:20, duration:'1.5 hrs', tip:'Visit on weekdays — weekends get very crowded. Best after monsoon (Oct–Nov).' },
      { time:'10:00 AM', name:'Coffee Plantation Tour', place:'Kodegehalli Estate or similar', desc:'Walk through rows of coffee, pepper, cardamom, and vanilla with a knowledgeable guide. Learn how coffee goes from cherry to cup. Many estates offer free tastings of fresh-brewed estate coffee.', cost:200, duration:'2 hrs', tip:'Ask your resort to arrange a plantation tour — most do it free for guests.' },
      { time:'3:00 PM', name:'Raja\'s Seat Sunset', place:'Raja\'s Seat, Madikeri', desc:'The "seat of kings" — a grassy hilltop garden where Kodava kings watched sunsets over the western ghats. The view stretches over mist-filled valleys on clear evenings.', cost:10, duration:'1.5 hrs', tip:'Toy train ride available for kids (₹20). Get there 30 mins before sunset for the best light.' },
      { time:'8:00 AM', name:'Dubare Elephant Camp', place:'Dubare, on Cauvery River', desc:'Cross the Cauvery River by coracle to reach this forest department camp where wild elephants are bathed each morning. You can feed them bananas and watch the mahouts\' morning routine.', cost:300, duration:'3 hrs', tip:'Reach by 8 AM for elephant bathing — it ends by 10 AM sharp.' },
      { time:'9:00 AM', name:'Namdroling Monastery (Golden Temple)', place:'Bylakuppe, 35 km', desc:'The largest Tibetan settlement in India. The Golden Temple complex houses stunning 20-foot golden Buddha statues and intricate Tibetan murals. The monastery town feels like a piece of Tibet.', cost:0, duration:'3 hrs', tip:'Remove shoes at the temple entrance. Photography allowed inside — the golden light is magical.' },
    ],
    mustEat: [
      { dish:'Pandi Curry (Pork curry)', where:'Coorg Cuisine, Madikeri', cost:280, desc:'The defining dish of Kodava culture — slow-cooked pork in Kachampuli (Coorg vinegar) and spices. Served with akki rotti.' },
      { dish:'Kadambuttu', where:'Any local restaurant', cost:80, desc:'Steamed rice dumplings eaten with chicken or vegetable curry — simple, filling, and uniquely Coorgian.' },
      { dish:'Filter coffee from estate', where:'Your homestay or plantation', cost:30, desc:'Coffee grown, processed, and brewed on the same estate. Nothing compares to this.' },
    ],
    tips: [
      'Hire a local driver for the day (₹1,500) — Coorg\'s winding roads are tricky and distances between sights are large',
      'Carry a light rain jacket even in dry season — mist and drizzle can appear suddenly in the hills',
      'Buy spices and coffee directly from estate shops — far cheaper than Madikeri market',
      'Homestays offer far better food and experience than hotels — book one in Kakkabe or Siddapur',
      'The Brahmagiri trek (12 km) from Iruppu Falls offers stunning views — hire a local guide (₹500)',
    ],
    packingList: ['Light rain jacket','Trekking shoes','Insect repellent','Warm layer for evenings','Reusable bag for spice shopping','Camera (misty landscapes are gorgeous)','Cash (ATMs scarce in villages)'],
    nearbyPlaces: [
      { name:'Iruppu Falls', distance:'55 km', type:'Full day trip', desc:'Sacred waterfall in Brahmagiri Wildlife Sanctuary with good birdwatching.' },
      { name:'Nagarhole National Park', distance:'95 km', type:'Full day safari', desc:'Tiger reserve with excellent safari chances for elephants, leopards, and deer.' },
    ],
    transport: [
      { mode:'Taxi/Driver', desc:'Best way — hire a local driver for the full day', cost:1500 },
      { mode:'Scooter rental', desc:'Available in Madikeri for self-drive', cost:400 },
      { mode:'KSRTC bus', desc:'Connects major towns but slow', cost:50 },
    ],
    emergency: { police:'08272-225033', ambulance:'108', hospital:'Madikeri District Hospital: 08272-228526', tourist_helpline:'1800-425-4747' },
  },

  'goa': {
    fullName: 'Goa',
    tagline: 'Sun-soaked beaches, Portuguese churches, and the best seafood in India',
    weather: '25–33°C, sunny beach weather',
    bestTime: 'November to February',
    highlights: ['Baga & Calangute beaches','Old Goa churches','Dudhsagar Falls','Anjuna flea market','Panjim heritage walk','Spice plantation tour'],
    hotels: {
      backpacker: { name:'Zostel Goa', area:'Anjuna', cost:600, type:'Hostel', highlights:'Beachside pool, social vibe, great location' },
      budget:     { name:'Hotel Golden Eye', area:'Calangute', cost:1500, type:'Budget Hotel', highlights:'5 min walk to beach, AC rooms, good value' },
      comfort:    { name:'Lemon Tree Amarante', area:'Candolim', cost:4500, type:'3-Star Hotel', highlights:'Pool, beach access, breakfast included' },
      premium:    { name:'Alila Diwa Goa', area:'Majorda', cost:9000, type:'4-Star Resort', highlights:'South Goa peace, infinity pool, excellent restaurant' },
      luxury:     { name:'The Leela Goa', area:'Mobor', cost:22000, type:'5-Star Resort', highlights:'Private beach, multiple pools, championship golf' },
    },
    restaurants: [
      { name:'Britto\'s', dish:'Prawn masala + kingfish fry', cost:600, address:'Baga Beach, North Goa' },
      { name:'Vinayak Family Restaurant', dish:'Chicken xacuti + Goan fish curry rice', cost:350, address:'Porvorim' },
      { name:'Gunpowder', dish:'Appam + stew + fish molee', cost:450, address:'Assagao, North Goa' },
      { name:'Ritz Classic', dish:'Beef chilli fry + poi bread', cost:300, address:'Panjim market' },
      { name:'Fish Thali anywhere', dish:'Full Goan fish thali', cost:150, address:'Any local restaurant' },
    ],
    activities: [
      { time:'8:00 AM', name:'Morning Beach Walk — Anjuna or Morjim', place:'Anjuna / Morjim beach', desc:'Early morning Goa beaches are magical — fishermen pulling in their catch, clean sands, and gentle waves before the tourist crowds arrive. Morjim is turtle nesting ground (Nov–Feb).', cost:0, duration:'1.5 hrs', tip:'South Goa beaches (Palolem, Agonda) are quieter and cleaner than North Goa.' },
      { time:'10:00 AM', name:'Old Goa UNESCO Churches', place:'Basilica of Bom Jesus, Old Goa', desc:'The Basilica houses the preserved body of St. Francis Xavier in a silver casket — it\'s been here since 1622. The 16th-century church complex is the finest Portuguese colonial architecture in Asia.', cost:0, duration:'2 hrs', tip:'Dress modestly (cover knees and shoulders). Se Cathedral next door is largest in Asia.' },
      { time:'3:00 PM', name:'Dudhsagar Falls day trip', place:'Dudhsagar, Bhagwan Mahaveer Sanctuary', desc:'One of India\'s highest waterfalls (310m) — "Sea of Milk." A jeep safari through the forest followed by a swim in the natural pool at the base. The train track crossing nearby is iconic.', cost:2200, duration:'Full day', tip:'Book through any travel agent (₹1,200–1,500 per person including jeep + entry). Only Nov–May.' },
      { time:'4:00 PM', name:'Panjim Heritage Walk', place:'Fontainhas Latin Quarter', desc:'Walk through Goa\'s old Latin Quarter — bright Portuguese houses painted in yellow, green, and blue with terracotta roofs. The Chapel of St. Sebastian and tiny cafés make this a photographic goldmine.', cost:0, duration:'1.5 hrs', tip:'Download the Panjim heritage walk map free from Goa Tourism website.' },
    ],
    mustEat: [
      { dish:'Goan Fish Curry Rice', where:'Any local joint (not touristy)', cost:150, desc:'The soul of Goa. Kokum and coconut curry with fresh catch of the day — eat it like a Goan, with your hands.' },
      { dish:'Prawn Balchão', where:'Ritz Classic, Panjim', cost:400, desc:'Fiery pickled prawn preparation unique to Goa — Portuguese-Goan fusion at its best.' },
      { dish:'Bebinca', where:'Any bakery', cost:120, desc:'Goa\'s famous layered coconut cake — each layer cooked separately with coconut milk and eggs. Buy from local bakeries, not hotels.' },
    ],
    tips: [
      'Rent a scooter (₹350/day) — it\'s the only way to explore Goa freely and cheaply',
      'North Goa is for parties and water sports; South Goa is for peace and pristine beaches — choose wisely',
      'Feni (local cashew spirit) is Goa\'s official drink — try it at a local bar, not a hotel',
      'Anjuna Flea Market (Wednesday) is great for handicrafts but bargain hard — start at 40% of asking price',
      'Book Dudhsagar trip in advance — local jeeps fill up fast in peak season',
    ],
    packingList: ['Swimwear (2 sets)','Reef-safe sunscreen','Light cotton clothes','Waterproof sandals','Mosquito repellent (evenings)','Reusable bag','Helmet for scooter','Small dry bag for beach'],
    nearbyPlaces: [
      { name:'Spice Plantation (Savoi/Tropical)', distance:'40 km', type:'Half-day trip', desc:'Guided walk through nutmeg, vanilla, cardamom, and cocoa with a delicious Goan lunch included.' },
      { name:'Chapora Fort', distance:'22 km', type:'Quick visit', desc:'Sunset point made famous by Dil Chahta Hai. Spectacular views of Vagator beach below.' },
    ],
    transport: [
      { mode:'Scooter rental', desc:'Best way to explore — available everywhere', cost:350 },
      { mode:'Auto-rickshaw', desc:'Good for short distances', cost:100 },
      { mode:'Taxi (app-based)', desc:'GoaMiles app for AC taxis', cost:300 },
    ],
    emergency: { police:'0832-2224488', ambulance:'108', hospital:'Goa Medical College: 0832-2458727', tourist_helpline:'1800-233-0101' },
  },

  'jaipur': {
    fullName: 'Jaipur, Rajasthan',
    tagline: 'The Pink City — royal palaces, bazaars ablaze with colour, and desert royalty',
    weather: '15–30°C (winter), very hot in summer',
    bestTime: 'October to March',
    highlights: ['Amber Fort & Sheesh Mahal','City Palace complex','Hawa Mahal at sunrise','Jantar Mantar observatory','Johari Bazaar shopping','Nahargarh Fort sunset'],
    hotels: {
      backpacker: { name:'Zostel Jaipur', area:'Old City', cost:450, type:'Hostel', highlights:'Rooftop hangout, heritage location, walking distance to sights' },
      budget:     { name:'Hotel Pearl Palace', area:'Hathroi', cost:1200, type:'Budget Hotel', highlights:'Rooftop restaurant, helpful staff, great value for money' },
      comfort:    { name:'Alsisar Haveli', area:'Sansar Chandra Road', cost:4500, type:'Heritage Hotel', highlights:'250-year-old haveli, courtyard pool, Rajasthani architecture' },
      premium:    { name:'Samode Haveli', area:'Old City', cost:9000, type:'Heritage Haveli', highlights:'Frescoed rooms, rooftop restaurant, royal ambiance' },
      luxury:     { name:'Rambagh Palace', area:'Bhawani Singh Road', cost:35000, type:'5-Star Palace', highlights:'Former royal palace, gorgeous gardens, butler service' },
    },
    restaurants: [
      { name:'Laxmi Mishtan Bhandar (LMB)', dish:'Dal baati churma + ghewar', cost:350, address:'Johari Bazaar' },
      { name:'Suvarna Mahal', dish:'Lal maas + bajre ki roti', cost:1500, address:'Rambagh Palace' },
      { name:'Peacock Rooftop', dish:'Rajasthani thali', cost:450, address:'Hotel Pearl Palace' },
      { name:'Rawat Mishtan Bhandar', dish:'Pyaaz kachori + chai', cost:80, address:'Station Road (original)' },
      { name:'Tapri Central', dish:'Masala chai + snacks', cost:100, address:'Multiple locations' },
    ],
    activities: [
      { time:'8:00 AM', name:'Amber Fort Morning Visit', place:'Amber Fort, Amer', desc:'The majestic hilltop fort overlooking Maota Lake. The Sheesh Mahal (Hall of Mirrors) is breathtaking — thousands of tiny mirrors create the illusion of stars even in daylight. Elephant ride optional.', cost:550, duration:'3 hrs', tip:'Book tickets online to skip queues. Visit before 10 AM before it gets crowded and hot.' },
      { time:'6:30 AM', name:'Hawa Mahal Sunrise', place:'Hawa Mahal, Old City', desc:'The 953-windowed "Palace of Winds" was built in 1799 for royal women to observe street life unseen. At sunrise, the pink sandstone glows amber. The best view is from the tea shop across the road.', cost:50, duration:'1 hr', tip:'Photograph from the tea shop rooftop across the street — not from inside. Street gets busy after 9 AM.' },
      { time:'11:00 AM', name:'City Palace & Museum', place:'City Palace, Old City', desc:'Still home to the Jaipur royal family (they live in a section). The museum has an extraordinary collection of royal weapons, costumes, and miniature paintings. The Diwan-i-Khas has two silver urns — world\'s largest silver objects.', cost:700, duration:'2.5 hrs', tip:'The combo ticket covers City Palace, Jantar Mantar, and other monuments — much better value.' },
      { time:'5:00 PM', name:'Nahargarh Fort Sunset', place:'Nahargarh Fort', desc:'The "Tiger Fort" overlooks all of Jaipur from 700m above. At sunset, the entire Pink City turns golden below you. The walk up (1 km) or jeep ride is equally rewarding. Street food stalls at the top.', cost:50, duration:'2 hrs', tip:'The walk up is steep but beautiful through rocky hills. Evening jeeps cost ₹200 round trip.' },
      { time:'3:00 PM', name:'Johari Bazaar Shopping', place:'Johari Bazaar & surroundings', desc:'The jewellery bazaar of India — Jaipur is famous for gemstones, kundan jewellery, and blue pottery. Also explore Bapu Bazaar for textiles, Tripolia Bazaar for bangles, and Nehru Bazaar for jootis.', cost:0, duration:'2 hrs', tip:'Bargain for everything — start at 40% of quoted price. Government emporiums (Rajasthali) have fixed fair prices.' },
    ],
    mustEat: [
      { dish:'Dal Baati Churma', where:'LMB or Chokhi Dhani', cost:350, desc:'Rajasthan\'s iconic dish — hard wheat balls baked in cow dung fire, dipped in ghee, eaten with five types of dal. A complete meal.' },
      { dish:'Pyaaz Kachori', where:'Rawat Mishtan Bhandar, Station Road', cost:25, desc:'Deep-fried pastry stuffed with spiced onion filling — Jaipur\'s famous breakfast snack since 1935.' },
      { dish:'Ghewar', where:'LMB or any sweet shop', cost:80, desc:'Honeycomb-textured dessert made with flour, ghee, and sugar syrup — a Rajasthani specialty available everywhere.' },
    ],
    tips: [
      'Buy the "Jaipur Composite Ticket" (₹1,000) — covers Amber, City Palace, Jantar Mantar, and 7 other monuments',
      'Autorickshaws will try to take you to commission shops — agree on destination clearly and say "no shopping stops"',
      'Chokhi Dhani (30 km out) is touristy but worth one evening — authentic Rajasthani village experience with food',
      'Early morning in the old city (6–8 AM) is magical — vegetable sellers, flower markets, empty lanes',
      'Stay in the old city or a heritage haveli — modern hotels near train station lack the Jaipur atmosphere',
    ],
    packingList: ['Comfortable walking shoes','Sunscreen & sunhat','Scarf for dusty winds','Loose cotton clothes','Bargaining cash (small notes)','Water bottle','Modest clothing for palace visits'],
    nearbyPlaces: [
      { name:'Pushkar', distance:'150 km', type:'Overnight trip', desc:'Sacred lake town with the only Brahma temple in the world. Camel rides and desert sunsets.' },
      { name:'Ranthambore', distance:'180 km', type:'2-day safari', desc:'Best tiger reserve in India with high sighting probability. Book safaris in advance.' },
    ],
    transport: [
      { mode:'Auto-rickshaw (metered)', desc:'Insist on meter — standard rate ₹15/km', cost:120 },
      { mode:'Cycle-rickshaw', desc:'For old city exploration', cost:60 },
      { mode:'Rental car+driver', desc:'Best for Amber, Jal Mahal, and outskirts', cost:1200 },
    ],
    emergency: { police:'0141-2744000', ambulance:'108', hospital:'SMS Hospital: 0141-2518531', tourist_helpline:'1800-180-6236' },
  },

  'varanasi': {
    fullName: 'Varanasi, Uttar Pradesh',
    tagline: 'The oldest living city on Earth — where life, death, and the Ganges meet',
    weather: '10–28°C (winter), 35°C+ in summer',
    bestTime: 'October to March',
    highlights: ['Dashashwamedh Ghat Ganga Aarti','Boat ride at sunrise','Kashi Vishwanath Temple','Sarnath Buddhist site','Manikarnika burning ghat','Varanasi silk weaving lanes'],
    hotels: {
      backpacker: { name:'Stops Hostel', area:'Assi Ghat', cost:400, type:'Hostel', highlights:'Ghat views, yoga classes, social backpacker vibe' },
      budget:     { name:'Hotel Alka', area:'Meer Ghat', cost:1000, type:'Budget Hotel', highlights:'Directly on ghat, Ganges views from rooms' },
      comfort:    { name:'Brijrama Palace', area:'Darbhanga Ghat', cost:5000, type:'Heritage Hotel', highlights:'250-year-old palace on Ganges, stunning river views' },
      premium:    { name:'Taj Ganges', area:'Nadesar', cost:8000, type:'4-Star Hotel', highlights:'Heritage property, pool, excellent restaurant, peaceful' },
      luxury:     { name:'Brijrama Palace (suite)', area:'Darbhanga Ghat', cost:18000, type:'Heritage Palace', highlights:'Royal suites, rooftop Ganges view, private ceremonies' },
    },
    restaurants: [
      { name:'Kashi Chat Bhandar', dish:'Tamatar chaat + banarasi lassi', cost:80, address:'Godowlia Chowk' },
      { name:'Pizzeria Vaatika', dish:'Breakfast + best lassi in Varanasi', cost:150, address:'Assi Ghat' },
      { name:'Dosa Cafe', dish:'South Indian breakfast, surprising quality', cost:120, address:'Near Assi Ghat' },
      { name:'Blue Lassi Shop', dish:'Legendary thick lassi in clay cups', cost:60, address:'Kachori Gali, near Vishwanath' },
      { name:'Aadha-Aadha', dish:'Thali + thandai', cost:200, address:'Near Assi Ghat' },
    ],
    activities: [
      { time:'5:00 AM', name:'Ganges Sunrise Boat Ride', place:'Dashashwamedh Ghat', desc:'The most profound experience in India. As dawn breaks, the Ganges turns from black to gold — funeral pyres still burning, priests preparing the ghats, yogis meditating on the steps, flower offerings floating past your boat.', cost:300, duration:'2 hrs', tip:'Agree price before boarding — ₹300 per boat (not per person) is fair for a 2-hour ride.' },
      { time:'7:00 PM', name:'Dashashwamedh Ghat Ganga Aarti', place:'Dashashwamedh Ghat', desc:'The grandest religious ceremony in India. Seven priests simultaneously perform a choreographed ritual with fire, flowers, and conch shells, as thousands watch from boats and steps. The smoke, bells, and chanting create an unforgettable atmosphere.', cost:0, duration:'1.5 hrs', tip:'Arrive 45 minutes early for a good spot. Pay ₹200 for a boat seat with an unobstructed view.' },
      { time:'10:00 AM', name:'Kashi Vishwanath Temple', place:'Vishwanath Gali', desc:'One of the 12 Jyotirlingas, this Shiva temple has existed in some form for 3,000+ years, destroyed and rebuilt multiple times. The current gold-plated temple was built in 1780. It draws 50,000+ pilgrims daily.', cost:0, duration:'2 hrs', tip:'Leave valuables and phone at the locker outside. Queues are long — visit at opening (3 AM or after noon).' },
      { time:'9:00 AM', name:'Sarnath — Where Buddha First Preached', place:'Sarnath, 10 km', desc:'The Deer Park where the Buddha gave his first sermon 2,500 years ago. The Dhamek Stupa (3rd century BCE) and Ashoka Pillar are here. The Buddhist museum has the original Ashoka Lion Capital — India\'s national emblem.', cost:250, duration:'3 hrs', tip:'Hire a cycle-rickshaw from Varanasi for ₹150 round trip. Go in the morning before it gets hot.' },
    ],
    mustEat: [
      { dish:'Banarasi Lassi', where:'Blue Lassi Shop, Kachori Gali', cost:60, desc:'Thick, creamy lassi served in clay cups with a layer of malai on top. This 70-year-old shop has one recipe and does it perfectly.' },
      { dish:'Tamatar Chaat', where:'Kashi Chat Bhandar, Godowlia', cost:50, desc:'Uniquely Banarasi — spiced tomato base with crispy puris, chutneys, and sev. Sweet, tangy, and spicy at once.' },
      { dish:'Baati Chokha (evening snack)', where:'Street stalls near ghats', cost:40, desc:'Roasted wheat ball with mashed spiced vegetables — simple and filling evening street food.' },
    ],
    tips: [
      'Manikarnika Ghat (cremation ghat) — you may watch respectfully from a distance, never photograph',
      'The narrow lanes (galis) behind the ghats are the real Varanasi — get lost on foot for an hour',
      'Thandai (spiced milk drink) is the classic Varanasi drink — available everywhere, utterly refreshing',
      'Banarasi silk saris are made in Varanasi — buy from the weavers in Peeli Kothi area, not tourist shops',
      'Cycle-rickshaws are the best way to navigate the old city — autorickshaws can\'t enter narrow lanes',
    ],
    packingList: ['Comfortable walking shoes','Modest clothing for temples','Small cash for ghats and boats','Hand sanitizer','Ear plugs (ghats are noisy at dawn)','Light layers for cool mornings','Camera with good low-light capability'],
    nearbyPlaces: [
      { name:'Sarnath', distance:'10 km', type:'Half-day trip', desc:'Buddhist pilgrimage site where Buddha gave his first sermon.' },
      { name:'Allahabad (Prayagraj)', distance:'120 km', type:'Day trip', desc:'Triveni Sangam — confluence of three rivers, sacred Hindu site.' },
    ],
    transport: [
      { mode:'Walking', desc:'Old city and ghats are best explored on foot', cost:0 },
      { mode:'Cycle-rickshaw', desc:'Navigate the narrow lanes', cost:80 },
      { mode:'Auto-rickshaw', desc:'For Sarnath and wider city', cost:150 },
    ],
    emergency: { police:'0542-2503020', ambulance:'108', hospital:'BHU Trauma Centre: 0542-2368108', tourist_helpline:'1800-180-6177' },
  },
};

// ─── GENERIC DATA FOR UNKNOWN DESTINATIONS ────────────────────────
function getGenericPlan(destination, days, budget, travelers) {
  const budgetLabel = budget < 2000 ? 'backpacker' : budget < 6000 ? 'budget' : budget < 15000 ? 'comfort' : budget < 35000 ? 'premium' : 'luxury';
  return {
    destination,
    tagline: `Discover the hidden wonders and local culture of ${destination}`,
    totalCost: Math.round(budget * days * 0.85),
    costBreakdown: {
      accommodation: Math.round(budget * days * 0.35),
      food: Math.round(budget * days * 0.20),
      transport: Math.round(budget * days * 0.15),
      activities: Math.round(budget * days * 0.20),
      misc: Math.round(budget * days * 0.10),
    },
    bestTime: 'October to March',
    weather: 'Check local forecast before travel',
    highlights: [`Explore local markets and bazaars`, `Visit main temples and heritage sites`, `Try authentic regional cuisine`, `Meet locals and learn about the culture`, `Day trip to nearby villages or natural areas`],
    days: generateGenericDays(destination, days, budget),
    mustEat: [
      { dish:'Local thali', where:'Any popular local restaurant', cost:150, desc:'The best way to sample everything the region has to offer in one meal.' },
      { dish:'Street snacks', where:'Main bazaar area', cost:50, desc:'Follow locals to find the best chaat, snacks, and sweets unique to this area.' },
    ],
    tips: [
      'Ask your hotel/guesthouse owner for local recommendations — they know hidden gems no website does',
      'Visit the local morning market (6–9 AM) for the most authentic slice of daily life',
      'Always carry a printed copy of your hotel address in the local language',
      'Negotiate auto-rickshaw fares before getting in — always agree on a price first',
      'Carry small denomination notes (₹10, ₹20, ₹50) for street food and tips',
    ],
    packingList: ['Comfortable walking shoes','Sunscreen','Water bottle','Modest clothing for religious sites','Small first aid kit','Cash in small notes','Phone charger & power bank','Light rain jacket'],
    nearbyPlaces: [],
    emergencyContacts: { police:'100', ambulance:'108', tourist_helpline:'1800-111-363' },
  };
}

function generateGenericDays(destination, days, budget) {
  const result = [];
  for (let i = 1; i <= days; i++) {
    result.push({
      day: i,
      title: i === 1 ? 'Arrival & First Impressions' : i === days ? 'Final Day & Departure' : `Day ${i} — Deep Exploration`,
      theme: i === 1 ? 'Settle in, explore the heart of the destination' : 'Go deeper into local culture and hidden spots',
      dayTotal: Math.round(budget * 0.85),
      morning: {
        time: '8:00 AM',
        activity: i === 1 ? 'Orientation walk' : 'Heritage site visit',
        place: `${destination} main area`,
        description: i === 1 ? `Start your day with a slow walk through the main area of ${destination}. Get your bearings, chat with locals, have a chai, and soak in the atmosphere before the day gets busy.` : `Explore the historical and cultural sites that make ${destination} unique. Take your time — rushing through ruins or temples misses the point entirely.`,
        duration: '2 hours',
        cost: i === 1 ? 0 : 300,
        tip: 'Start early to beat the crowds and the heat.',
      },
      afternoon: {
        time: '1:00 PM',
        activity: 'Local market and lunch',
        place: 'Main bazaar area',
        description: `Spend the afternoon exploring the local market — the heartbeat of any Indian town. Watch craftspeople at work, taste local snacks, and soak up the chaotic, colorful energy of commerce.`,
        duration: '3 hours',
        cost: 200,
        tip: 'Eat where locals eat — if a restaurant is full of locals, the food is good.',
      },
      evening: {
        time: '5:30 PM',
        activity: 'Sunset at a viewpoint',
        place: 'Local viewpoint or riverfront',
        description: `End the day at the best sunset spot in ${destination}. Whether it\'s a hilltop, rooftop, or riverbank, the golden hour light transforms any landscape into something magical.`,
        duration: '1.5 hours',
        cost: 0,
        tip: 'Ask locals for their favourite sunset spot — it\'s rarely the official tourist viewpoint.',
      },
      lunch: { restaurant:`Local thali house`, dish:'Seasonal thali with regional specialties', cost:150, address:'Main bazaar area' },
      dinner: { restaurant:`Evening restaurant`, dish:'Regional cuisine dinner', cost:250, address:'Near your hotel' },
      hotel: { name:`Local heritage property`, type:'Guesthouse', area:`${destination} center`, costPerNight:Math.round(budget * 0.35), highlights:'Central location, local hospitality' },
      transport: { mode:'Auto + walking', description:'Walk wherever possible, use autos for distances', cost:200 },
    });
  }
  return result;
}

// ─── MAIN PLAN GENERATOR ─────────────────────────────────────────
function generatePlan(destination, days, budget, travelers, interests) {
  const key = destination.toLowerCase().replace(/[^a-z]/g, '');
  const data = Object.keys(DEST_DATA).find(k => key.includes(k) || k.includes(key));
  const dest = data ? DEST_DATA[data] : null;

  if (!dest) return getGenericPlan(destination, days, budget, travelers);

  const budgetKey = budget < 2000 ? 'backpacker' : budget < 6000 ? 'budget' : budget < 15000 ? 'comfort' : budget < 35000 ? 'premium' : 'luxury';
  const hotel = dest.hotels[budgetKey] || dest.hotels.budget;

  // Build day-by-day plan
  const dayPlans = [];
  for (let d = 1; d <= days; d++) {
    const acts = dest.activities;
    const morning = acts[((d - 1) * 3) % acts.length];
    const afternoon = acts[((d - 1) * 3 + 1) % acts.length];
    const evening = acts[((d - 1) * 3 + 2) % acts.length];
    const lunch = dest.restaurants[(d * 2 - 1) % dest.restaurants.length];
    const dinner = dest.restaurants[(d * 2) % dest.restaurants.length];
    const trans = dest.transport[(d - 1) % dest.transport.length];
    const dayTotal = (hotel.cost) + (lunch.cost) + (dinner.cost) + (morning.cost || 0) + (afternoon.cost || 0) + (evening.cost || 0) + trans.cost;

    dayPlans.push({
      day: d,
      title: d === 1 ? 'Arrival & First Immersion' : d === days ? 'Final Day & Farewell' : `Day ${d} — ${['Deeper Discovery','Hidden Gems','Local Life'][d % 3]}`,
      theme: [
        'Settle in and discover what makes this place magical',
        'Go beyond the postcard — find the real soul',
        'Local rhythms, food, and stories',
        'The landscapes and nature that surround the history',
        'A day to wander, rest, and reflect',
      ][(d - 1) % 5],
      dayTotal: Math.round(dayTotal),
      morning, afternoon, evening,
      lunch: { ...lunch },
      dinner: { ...dinner },
      hotel: { ...hotel },
      transport: { ...trans },
    });
  }

  const totalCost = dayPlans.reduce((s, d) => s + d.dayTotal, 0);

  return {
    destination: dest.fullName,
    tagline: dest.tagline,
    totalCost,
    costBreakdown: {
      accommodation: hotel.cost * days,
      food: Math.round(totalCost * 0.22),
      transport: Math.round(totalCost * 0.1),
      activities: Math.round(totalCost * 0.18),
      misc: Math.round(totalCost * 0.05),
    },
    bestTime: dest.bestTime,
    weather: dest.weather,
    highlights: dest.highlights,
    days: dayPlans,
    mustEat: dest.mustEat,
    tips: dest.tips,
    packingList: dest.packingList,
    nearbyPlaces: dest.nearbyPlaces,
    emergencyContacts: dest.emergency,
  };
}

// ─── CHATBOT RESPONSES ───────────────────────────────────────────
const CHAT_KNOWLEDGE = {
  greetings: ['hi','hello','namaste','hey','hola','good morning','good evening'],
  answers: {
    budget: `💰 **Budget Travel Tips for India:**\n\n• Sleep in hostels or dorms: ₹300–600/night\n• Eat at local dhabas: ₹80–150 per meal\n• Use trains (sleeper class): ₹200–500 for long distances\n• Skip air-conditioned vehicles — ceiling fans cool you just as well!\n\n**Cheapest states:** Rajasthan, Madhya Pradesh, Karnataka (outside cities)\n**Costliest:** Goa, Mumbai, Delhi`,

    hidden: `🔮 **India's Best Hidden Gems:**\n\n• **Hampi, Karnataka** — Medieval ruins in surreal boulder landscape\n• **Mawlynnong, Meghalaya** — Asia's cleanest village, living root bridges\n• **Gokarna, Karnataka** — Quieter alternative to Goa with sacred temples\n• **Ziro Valley, Arunachal** — Apatani tribe culture, UNESCO nominee\n• **Majuli Island, Assam** — World's largest river island\n• **Chettinad, Tamil Nadu** — Palatial 19th-century merchant mansions\n• **Champaner, Gujarat** — UNESCO site combining Hindu + Islamic architecture\n\nAll much less crowded than "famous" spots!`,

    karnataka: `🏛️ **Best of Karnataka:**\n\n• **Hampi** — UNESCO ruins, 3 days minimum\n• **Coorg** — Coffee hills, waterfalls, elephant camp\n• **Gokarna** — Beach + ancient temple combination\n• **Badami** — 6th-century cave temples cut into red sandstone\n• **Belur & Halebidu** — Hoysala temple masterpieces (12th century)\n• **Chikmagalur** — Coffee plantations, misty forests\n\n🌤️ Best time: October to March for all these`,

    kerala: `🌴 **Kerala Highlights:**\n\n• **Alleppey (Alappuzha)** — Houseboat backwaters, ₹3,500–8,000/night for a boat\n• **Munnar** — Tea gardens at 1,600m, cool weather year round\n• **Wayanad** — Wildlife, tribal culture, ancient caves\n• **Varkala** — Cliffside beach + Vishnu temple, less commercial than Goa\n• **Fort Kochi** — Dutch + Portuguese heritage, Chinese fishing nets\n\n🌮 Must try: Fish molee, appam, prawn curry, Kerala sadya (feast)`,

    rajasthan: `🏰 **Rajasthan Essentials:**\n\n• **Jaipur** — Pink City, Amber Fort, Hawa Mahal (3 days)\n• **Jodhpur** — Blue City, Mehrangarh Fort (2 days)\n• **Udaipur** — City of Lakes, romantic palaces (3 days)\n• **Jaisalmer** — Desert, golden fort, camel safari (2 days)\n• **Pushkar** — Sacred lake, only Brahma temple, camel fair in Nov\n\n🎭 Best experience: Chokhi Dhani — authentic Rajasthani village dinner\n🛍️ Shopping: Jodhpur for antiques, Jaipur for gemstones, Jaisalmer for leather`,

    food: `🍛 **India's Must-Try Regional Foods:**\n\n• **North India:** Dal makhani, chole bhature, tandoori chicken, biryani\n• **South India:** Masala dosa, idli-sambar, fish curry, Kerala sadya\n• **West India:** Dhokla, pani puri, thepla (Gujarat), pav bhaji (Mumbai)\n• **East India:** Macher jhol (Bengal), momos (Sikkim), litti-chokha (Bihar)\n• **Goa:** Fish curry rice, pork vindaloo, prawn balchão, bebinca\n\n💡 Best cheap eats: Government canteens, dharamshalas, railway pantries`,

    ladakh: `🏔️ **Ladakh Travel Guide:**\n\n• **Best time:** June to September (roads open)\n• **Must-see:** Pangong Lake, Nubra Valley, Hemis Monastery, Khardung La\n• **Altitude:** 3,500m+ — spend 2 days in Leh acclimatising before any travel\n• **Permits needed:** Inner Line Permit for Pangong, Nubra (₹500, easy to get)\n• **Budget:** ₹3,000–5,000/day including homestay + jeep\n\n⚠️ Do NOT rush altitude acclimatisation — altitude sickness is real and dangerous`,

    default: `🗺️ I can help you with:\n\n• **Destinations** — Karnataka, Kerala, Rajasthan, Goa, Ladakh, UP, and more\n• **Budget tips** — How to travel India cheap\n• **Hidden gems** — Undiscovered places away from crowds\n• **Food guide** — Regional specialties across India\n• **Specific places** — Ask me about Hampi, Coorg, Varanasi, Jaipur, etc.\n\nTry: "Best hidden places in South India" or "How to plan a Rajasthan trip"`
  }
};

function getChatResponse(message) {
  const msg = message.toLowerCase().trim();

  // Greetings
  if (CHAT_KNOWLEDGE.greetings.some(g => msg.includes(g))) {
    return `🙏 Namaste! I'm your Hidden Place travel guide for India.\n\nI can help you discover:\n• Hidden gems across all 28 states\n• Budget travel tips\n• Regional food guides\n• Detailed destination info\n\nWhat would you like to explore today?`;
  }

  // Specific destination lookups
  for (const [key, data] of Object.entries(DEST_DATA)) {
    if (msg.includes(key)) {
      return `✨ **${data.fullName}**\n\n"${data.tagline}"\n\n📅 Best time: ${data.bestTime}\n🌤️ Weather: ${data.weather}\n\n🌟 Top highlights:\n${data.highlights.slice(0,4).map(h => `• ${h}`).join('\n')}\n\n🍛 Must try: ${data.mustEat[0]?.dish} at ${data.mustEat[0]?.where} (₹${data.mustEat[0]?.cost})\n\n💡 Top tip: ${data.tips[0]}\n\nAsk me to plan a full trip here or ask about anything specific!`;
    }
  }

  // Topic matching
  if (msg.includes('budget') || msg.includes('cheap') || msg.includes('money') || msg.includes('cost')) return CHAT_KNOWLEDGE.answers.budget;
  if (msg.includes('hidden') || msg.includes('secret') || msg.includes('unknown') || msg.includes('offbeat')) return CHAT_KNOWLEDGE.answers.hidden;
  if (msg.includes('karnataka') || msg.includes('south india') || msg.includes('bangalore')) return CHAT_KNOWLEDGE.answers.karnataka;
  if (msg.includes('kerala') || msg.includes('backwater') || msg.includes('munnar') || msg.includes('alleppey')) return CHAT_KNOWLEDGE.answers.kerala;
  if (msg.includes('rajasthan') || msg.includes('jaipur') || msg.includes('jodhpur') || msg.includes('udaipur')) return CHAT_KNOWLEDGE.answers.rajasthan;
  if (msg.includes('food') || msg.includes('eat') || msg.includes('cuisine') || msg.includes('dish')) return CHAT_KNOWLEDGE.answers.food;
  if (msg.includes('ladakh') || msg.includes('leh') || msg.includes('spiti') || msg.includes('himachal')) return CHAT_KNOWLEDGE.answers.ladakh;

  // Plan trip request
  if (msg.includes('plan') || msg.includes('itinerary') || msg.includes('trip') || msg.includes('travel')) {
    return `🗺️ **Planning a trip?**\n\nUse our **AI Trip Planner** above! Just:\n1. Pick your destination\n2. Set your days and budget\n3. Hit Generate\n\nYou'll get a complete day-by-day plan with:\n• Morning / afternoon / evening schedule\n• Real hotel recommendations\n• Restaurant names with prices\n• Packing list and insider tips\n\nOr tell me where you want to go and I'll give you a quick overview! 🚀`;
  }

  return CHAT_KNOWLEDGE.answers.default;
}

// ─── ROUTES ──────────────────────────────────────────────────────

// Trip Planner
router.post('/plan-trip', (req, res) => {
  const { destination, days = 3, budget = 5000, travelers = 2, interests = [] } = req.body;

  if (!destination) {
    return res.status(400).json({ error: 'Destination is required' });
  }

  console.log(`🗺️ Trip plan: ${destination}, ${days} days, ₹${budget}/person`);

  const plan = generatePlan(
    destination,
    Math.min(Math.max(parseInt(days) || 3, 1), 30),
    parseInt(budget) || 5000,
    parseInt(travelers) || 2,
    interests
  );

  res.json(plan);
});

// Chatbot
router.post('/chat', (req, res) => {
  const { message, messages } = req.body;
  const text = message || (messages && messages[messages.length - 1]?.content) || '';

  if (!text.trim()) {
    return res.status(400).json({ error: 'Message is required' });
  }

  console.log(`💬 Chat: "${text.slice(0, 60)}..."`);

  const reply = getChatResponse(text);
  res.json({ reply, content: [{ type: 'text', text: reply }] });
});

// Compatibility route
router.post('/gemini-chat', (req, res) => {
  const { message } = req.body;
  const reply = getChatResponse(message || '');
  res.json({ reply });
});

module.exports = router;
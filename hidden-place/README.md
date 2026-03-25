# 🗺️ Hidden Place — Full Setup Guide

## What This App Does
- Discover hidden/famous travel places
- AI trip planner (day-by-day itinerary with cost, hotels, activities)
- AI chatbot assistant
- Interactive maps & routes
- Works in 5 languages: English, Kannada, Hindi, Telugu, Tamil
- User can add their own places
- Admin dashboard to manage everything
- Register/Login system

---

## ⚙️ STEP 1 — Install Required Software

Install these on your PC before starting:

1. **Node.js** → https://nodejs.org (download LTS version)
2. **VS Code** → https://code.visualstudio.com
3. **MongoDB** → https://www.mongodb.com/try/download/community
4. **Git** → https://git-scm.com

Verify installs by opening terminal and typing:
```
node -v
npm -v
```

---

## 📁 STEP 2 — Open Project in VS Code

1. Open VS Code
2. Go to **File → Open Folder**
3. Select the `hidden-place` folder
4. Open the integrated terminal: **View → Terminal** (or Ctrl + `)

---

## 🔧 STEP 3 — Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside `/backend/`:
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/hiddenplace
JWT_SECRET=your_super_secret_key_here
OPENAI_API_KEY=your_openai_api_key_here
GOOGLE_MAPS_API_KEY=your_google_maps_key_here
```

### Get API Keys:
- **OpenAI API** → https://platform.openai.com/api-keys (for AI chatbot & trip planner)
- **Google Maps API** → https://console.cloud.google.com (enable Maps JavaScript API)

Start backend:
```bash
npm run dev
```
✅ You should see: `Server running on port 5000`

---

## 🎨 STEP 4 — Setup Frontend

Open a NEW terminal tab:
```bash
cd frontend
npm install
npm start
```
✅ App opens at http://localhost:3000

---

## 👤 STEP 5 — Create Admin Account

1. Register normally at http://localhost:3000/register
2. Open MongoDB Compass or terminal:
```bash
mongosh
use hiddenplace
db.users.updateOne({email: "youremail@gmail.com"}, {$set: {role: "admin"}})
```
Now login — you'll see the Admin Dashboard!

---

## 🌐 STEP 6 — Publish Your App (FREE)

### Frontend → Deploy to Vercel (Free)
1. Go to https://vercel.com → Sign up with GitHub
2. Push your `frontend` folder to GitHub
3. Import project on Vercel → Deploy
4. Your app will be live at: `https://hidden-place.vercel.app`

### Backend → Deploy to Railway (Free)
1. Go to https://railway.app → Sign up with GitHub
2. Push `backend` folder to GitHub
3. New Project → Deploy from GitHub repo
4. Add your `.env` variables in Railway settings
5. Copy the Railway URL → update frontend `.env`:
```
REACT_APP_API_URL=https://your-railway-app.up.railway.app
```

### Database → MongoDB Atlas (Free)
1. Go to https://mongodb.com/atlas
2. Create free cluster
3. Get connection string → paste in Railway env as `MONGO_URI`

---

## 🗂️ Project Structure
```
hidden-place/
├── frontend/          ← React app (what users see)
│   └── src/
│       ├── components/
│       │   ├── Header/     ← Logo, Menu, Login icon
│       │   ├── Footer/
│       │   ├── Home/       ← Landing page
│       │   ├── Auth/       ← Login & Register
│       │   ├── Places/     ← Place cards & details
│       │   ├── Admin/      ← Admin dashboard
│       │   ├── Chat/       ← AI Chatbot
│       │   └── Trip/       ← AI Trip Planner
│       ├── pages/          ← Full page views
│       ├── context/        ← Auth, Language state
│       ├── i18n/           ← 5 language translations
│       └── utils/          ← API helpers
├── backend/           ← Node.js + Express server
│   ├── routes/        ← API endpoints
│   ├── controllers/   ← Business logic
│   ├── models/        ← Database schemas
│   └── middleware/    ← Auth, Admin checks
└── README.md
```

import React, { useState, useEffect } from 'react';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';
const BASE = 'http://localhost:5000';

export default function ConnectionTest() {
  const [tests, setTests] = useState({
    envVar: null,
    serverPing: null,
    placesApi: null,
    authApi: null,
    mongoDb: null,
  });

  const updateTest = (key, status, msg) => {
    setTests(prev => ({ ...prev, [key]: { status, msg } }));
  };

  useEffect(() => {
    runTests();
  }, []);

  const runTests = async () => {
    // Test 1: Check env variable
    const envUrl = process.env.REACT_APP_API_URL;
    if (envUrl) {
      updateTest('envVar', 'ok', `API URL = ${envUrl}`);
    } else {
      updateTest('envVar', 'warn', `No .env set — using default: ${API}`);
    }

    // Test 2: Ping server root
    try {
      const res = await fetch(BASE, { method: 'GET' });
      const data = await res.json();
      updateTest('serverPing', 'ok', `Server responded: ${data.message}`);
    } catch (e) {
      updateTest('serverPing', 'fail', `Cannot reach ${BASE} — Is backend running? Run: cd backend && npm run dev`);
    }

    // Test 3: Places API
    try {
      const res = await fetch(`${API}/places`);
      const data = await res.json();
      if (Array.isArray(data)) {
        updateTest('placesApi', 'ok', `Places API works — ${data.length} places found`);
        updateTest('mongoDb', 'ok', `MongoDB connected — data is flowing`);
      } else {
        updateTest('placesApi', 'warn', `API responded but returned unexpected data`);
        updateTest('mongoDb', 'warn', `MongoDB may have an issue`);
      }
    } catch (e) {
      updateTest('placesApi', 'fail', `Places API failed: ${e.message}`);
      updateTest('mongoDb', 'fail', `MongoDB may not be running. Open Services → Start MongoDB`);
    }

    // Test 4: Auth endpoint
    try {
      const res = await fetch(`${API}/auth/me`);
      // 401 is actually fine — it means the route exists
      if (res.status === 401 || res.status === 200) {
        updateTest('authApi', 'ok', `Auth API is working (status: ${res.status})`);
      } else {
        updateTest('authApi', 'warn', `Auth API returned status ${res.status}`);
      }
    } catch (e) {
      updateTest('authApi', 'fail', `Auth API failed: ${e.message}`);
    }
  };

  const getIcon = (status) => {
    if (!status) return '⏳';
    if (status === 'ok') return '✅';
    if (status === 'warn') return '⚠️';
    if (status === 'fail') return '❌';
  };

  const getColor = (status) => {
    if (!status) return '#555';
    if (status === 'ok') return '#2ecc71';
    if (status === 'warn') return '#f39c12';
    if (status === 'fail') return '#e74c3c';
  };

  const TEST_LABELS = {
    envVar: '.env Configuration',
    serverPing: 'Backend Server (port 5000)',
    placesApi: 'Places API (/api/places)',
    authApi: 'Auth API (/api/auth)',
    mongoDb: 'MongoDB Database',
  };

  const allOk = Object.values(tests).every(t => t?.status === 'ok');
  const anyFail = Object.values(tests).some(t => t?.status === 'fail');

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0a0a',
      padding: '60px 5%',
      fontFamily: 'Poppins, sans-serif',
      color: '#f0ede8',
    }}>
      <div style={{ maxWidth: 700, margin: '0 auto' }}>

        <div style={{ marginBottom: 40 }}>
          <h1 style={{ fontSize: '2rem', marginBottom: 8 }}>🔌 Connection Diagnostics</h1>
          <p style={{ color: '#666' }}>Testing if your backend and frontend are properly connected</p>
        </div>

        {/* Test Results */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 40 }}>
          {Object.entries(tests).map(([key, test]) => (
            <div key={key} style={{
              background: '#111',
              border: `1px solid ${test ? getColor(test.status) + '44' : '#1e1e1e'}`,
              borderRadius: 14,
              padding: '16px 20px',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 14,
            }}>
              <span style={{ fontSize: '1.4rem', flexShrink: 0 }}>{getIcon(test?.status)}</span>
              <div style={{ flex: 1 }}>
                <strong style={{ display: 'block', fontSize: '0.9rem', marginBottom: 4, color: getColor(test?.status) }}>
                  {TEST_LABELS[key]}
                </strong>
                <span style={{ fontSize: '0.82rem', color: '#777' }}>
                  {test ? test.msg : 'Testing...'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        {allOk && (
          <div style={{ background: 'rgba(46,204,113,0.1)', border: '1px solid rgba(46,204,113,0.3)', borderRadius: 16, padding: '24px', marginBottom: 32 }}>
            <h2 style={{ color: '#2ecc71', marginBottom: 8 }}>🎉 Everything is connected!</h2>
            <p style={{ color: '#888', fontSize: '0.9rem' }}>Your backend and frontend are working perfectly. You can remove this test page now.</p>
          </div>
        )}

        {anyFail && (
          <div style={{ background: 'rgba(231,76,60,0.1)', border: '1px solid rgba(231,76,60,0.3)', borderRadius: 16, padding: '24px', marginBottom: 32 }}>
            <h2 style={{ color: '#e74c3c', marginBottom: 16 }}>🔧 Fix Required</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>

              {tests.serverPing?.status === 'fail' && (
                <div>
                  <strong style={{ color: '#f0ede8', display: 'block', marginBottom: 6 }}>❌ Backend not running — Fix:</strong>
                  <div style={{ background: '#0f0f0f', borderRadius: 10, padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.85rem', color: '#4caf82' }}>
                    <div>1. Open VS Code terminal</div>
                    <div>2. cd backend</div>
                    <div>3. npm install</div>
                    <div>4. node server.js</div>
                    <div>5. Wait for: ✅ MongoDB connected</div>
                  </div>
                </div>
              )}

              {tests.mongoDb?.status === 'fail' && (
                <div>
                  <strong style={{ color: '#f0ede8', display: 'block', marginBottom: 6 }}>❌ MongoDB not running — Fix:</strong>
                  <div style={{ background: '#0f0f0f', borderRadius: 10, padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.85rem', color: '#4caf82' }}>
                    <div>Windows: Search "Services" → Find "MongoDB" → Click Start</div>
                    <div style={{ marginTop: 8 }}>OR open CMD as Admin and run:</div>
                    <div>net start MongoDB</div>
                  </div>
                </div>
              )}

              {tests.envVar?.status !== 'ok' && (
                <div>
                  <strong style={{ color: '#f0ede8', display: 'block', marginBottom: 6 }}>⚠️ Check frontend .env file:</strong>
                  <div style={{ background: '#0f0f0f', borderRadius: 10, padding: '12px 16px', fontFamily: 'monospace', fontSize: '0.85rem', color: '#4caf82' }}>
                    <div>File: frontend/.env</div>
                    <div>Content: REACT_APP_API_URL=http://localhost:5000/api</div>
                    <div style={{ marginTop: 8, color: '#888' }}>After editing .env, restart frontend: npm start</div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Checklist */}
        <div style={{ background: '#111', border: '1px solid #1a1a1a', borderRadius: 16, padding: 24 }}>
          <h3 style={{ marginBottom: 16, fontSize: '1rem' }}>📋 Quick Checklist</h3>
          {[
            'VS Code is open with the hidden-place folder',
            'Terminal 1: cd backend → node server.js → Shows ✅ MongoDB connected',
            'Terminal 2: cd frontend → npm start → Browser opens on localhost:3000',
            'frontend/.env has: REACT_APP_API_URL=http://localhost:5000/api',
            'backend/.env has your MONGO_URI and OPENAI_API_KEY',
            'MongoDB service is running in Windows Services',
          ].map((item, i) => (
            <div key={i} style={{
              display: 'flex', gap: 12, padding: '10px 0',
              borderBottom: i < 5 ? '1px solid #161616' : 'none',
              fontSize: '0.86rem', color: '#777',
            }}>
              <span style={{ color: '#2d7a4f', flexShrink: 0 }}>☐</span>
              <span>{item}</span>
            </div>
          ))}
        </div>

        <button
          onClick={runTests}
          style={{
            marginTop: 24, width: '100%', padding: '14px',
            background: 'linear-gradient(135deg, #2d7a4f, #1a472a)',
            border: 'none', borderRadius: 12, color: 'white',
            fontFamily: 'Poppins, sans-serif', fontSize: '0.95rem',
            fontWeight: 700, cursor: 'pointer',
          }}
        >
          🔄 Run Tests Again
        </button>

      </div>
    </div>
  );
}
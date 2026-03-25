import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import './ChatBot.css';

const API = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const QUICK = [
  'Best hidden places in Karnataka?',
  'Plan a 3-day trip to Coorg',
  'Top places in Kerala to visit',
  'Famous temples in South India',
];

export default function ChatBot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([{
    role: 'assistant',
    content: '👋 Namaste! I\'m your AI travel guide for India. Ask me about hidden gems, trip planning, hotels, food, or anything about Indian travel! 🗺️'
  }]);
  const [input, setInput] = useState('');
  const [typing, setTyping] = useState(false);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 100);
  }, [open]);

  const sendMessage = async (text) => {
    const msg = (text || input).trim();
    if (!msg || typing) return;
    setInput('');

    const newMessages = [...messages, { role: 'user', content: msg }];
    setMessages(newMessages);
    setTyping(true);

    try {
      const lang = localStorage.getItem('hp_lang') || 'en';

      // Add auth header if logged in, but don't require it
      const headers = { 'Content-Type': 'application/json' };
      const token = localStorage.getItem('hp_token');
      if (token) headers['Authorization'] = `Bearer ${token}`;

      const res = await axios.post(
        `${API}/ai/chat`,
        {
          message: msg,
          language: lang,
          history: newMessages.slice(-6).map(m => ({ role: m.role, content: m.content }))
        },
        { headers, timeout: 15000 }
      );

      setMessages(prev => [...prev, {
        role: 'assistant',
        content: res.data.reply || 'Sorry, I got an empty response. Please try again!'
      }]);

    } catch (err) {
      console.error('Chat error:', err);
      let errMsg = '❌ Could not connect to the AI assistant.';
      if (err.code === 'ECONNABORTED') {
        errMsg = '⏱️ Request timed out. Please try again.';
      } else if (err.response?.status === 500) {
        errMsg = '🔧 Server error. Check your backend terminal for details.';
      } else if (!err.response) {
        errMsg = '🔌 Cannot reach backend. Make sure it\'s running on port 5000.';
      }
      setMessages(prev => [...prev, { role: 'assistant', content: errMsg }]);
    } finally {
      setTyping(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      <button
        className={`chat-fab ${open ? 'open' : ''}`}
        onClick={() => setOpen(o => !o)}
        title="AI Travel Assistant"
      >
        {open ? '✕' : '🤖'}
        {!open && <span className="fab-pulse"></span>}
      </button>

      {open && (
        <div className="chat-window">
          <div className="chat-header">
            <div className="chat-icon">🤖</div>
            <div className="chat-header-text">
              <h4>AI Travel Assistant</h4>
              <span className="online-dot">● Online</span>
            </div>
            <button className="chat-close-btn" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="chat-messages">
            {messages.map((msg, i) => (
              <div key={i} className={`msg ${msg.role}`}>
                {msg.role === 'assistant' && <div className="msg-avatar">🤖</div>}
                <div className="msg-bubble" dangerouslySetInnerHTML={{__html: msg.content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>')}} />
              </div>
            ))}

            {typing && (
              <div className="msg assistant">
                <div className="msg-avatar">🤖</div>
                <div className="msg-bubble typing-bubble">
                  <span></span><span></span><span></span>
                </div>
              </div>
            )}

            {messages.length === 1 && (
              <div className="quick-prompts">
                <p className="quick-label">Try asking:</p>
                {QUICK.map(q => (
                  <button key={q} className="quick-btn" onClick={() => sendMessage(q)}>{q}</button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </div>

          <div className="chat-input-row">
            <textarea
              ref={inputRef}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKey}
              placeholder="Ask about travel in India..."
              rows={1}
              className="chat-input"
            />
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || typing}
              className="chat-send-btn"
            >➤</button>
          </div>
        </div>
      )}
    </>
  );
}

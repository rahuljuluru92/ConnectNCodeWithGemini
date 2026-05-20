import React, { useState, useEffect } from 'react';
import { getApiKey, setApiKey } from '../utils/gemini';
import { Shield, Key, Eye, EyeOff, X, ExternalLink } from 'lucide-react';

export default function SettingsModal({ isOpen, onClose, onKeySaved }) {
  const [keyInput, setKeyInput] = useState('');
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    setKeyInput(getApiKey());
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e) => {
    e.preventDefault();
    setApiKey(keyInput.trim());
    onKeySaved(keyInput.trim());
    onClose();
  };

  return (
    <div style={styles.overlay}>
      <div className="retro-panel magenta" style={styles.modal}>
        <div style={styles.header}>
          <div style={styles.headerTitle}>
            <Shield size={20} color="var(--text-magenta)" style={{ marginRight: '8px' }} />
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>SYSTEM CONFIGURATION</span>
          </div>
          <button id="btn-settings-close" style={styles.closeBtn} onClick={onClose}>
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSave} style={styles.body}>
          <p style={styles.description}>
            This application communicates directly with the Google Gemini API to drive the AI firewalls. 
            Your API key is saved **only** in your local browser storage (<code style={{ fontSize: '12px' }}>localStorage</code>) and is never transmitted to any third-party servers.
          </p>

          <div style={styles.inputGroup}>
            <label style={styles.label}>
              <Key size={14} style={{ marginRight: '6px', color: 'var(--text-magenta)' }} />
              GEMINI API KEY
            </label>
            <div style={styles.inputWrapper}>
              <input
                id="settings-api-key-input"
                type={showKey ? 'text' : 'password'}
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder="AIzaSy..."
                style={styles.input}
              />
              <button
                id="btn-settings-toggle-show"
                type="button"
                onClick={() => setShowKey(!showKey)}
                style={styles.toggleShowBtn}
              >
                {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div style={styles.helperText}>
            Don't have a Gemini API key? Obtain a free key from the{' '}
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={styles.link}
            >
              Google AI Studio <ExternalLink size={12} style={{ display: 'inline', marginLeft: '2px' }} />
            </a>
          </div>

          <div style={styles.actions}>
            <button
              id="btn-settings-clear-key"
              type="button"
              className="retro-button"
              onClick={() => {
                setApiKey('');
                setKeyInput('');
                onKeySaved('');
              }}
              style={{ flex: 1, marginRight: '10px' }}
            >
              CLEAR KEY
            </button>
            <button
              id="btn-settings-save-key"
              type="submit"
              className="retro-button magenta"
              style={{ flex: 1 }}
            >
              SAVE CONFIG
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(5, 6, 8, 0.85)',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99999,
    backdropFilter: 'blur(4px)',
  },
  modal: {
    width: '450px',
    maxWidth: '90%',
    padding: '24px',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: 'var(--glow-magenta)',
    animation: 'pulse-red 3s infinite',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid rgba(255, 0, 127, 0.2)',
    paddingBottom: '12px',
    marginBottom: '16px',
  },
  headerTitle: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '18px',
    color: 'var(--text-magenta)',
  },
  closeBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    padding: '4px',
    transition: 'color 0.2s',
  },
  body: {
    display: 'flex',
    flexDirection: 'column',
  },
  description: {
    fontSize: '14px',
    color: 'var(--text-muted)',
    lineHeight: '1.5',
    marginBottom: '20px',
    textAlign: 'left',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
    marginBottom: '10px',
  },
  label: {
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-magenta)',
    marginBottom: '8px',
    display: 'flex',
    alignItems: 'center',
  },
  inputWrapper: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
  },
  input: {
    width: '100%',
    background: '#0a0d16',
    border: '1px solid rgba(255, 0, 127, 0.3)',
    borderRadius: '4px',
    padding: '10px 40px 10px 12px',
    color: '#fff',
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    outline: 'none',
    transition: 'all 0.3s ease',
  },
  toggleShowBtn: {
    position: 'absolute',
    right: '12px',
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    cursor: 'pointer',
  },
  helperText: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    textAlign: 'left',
    marginBottom: '24px',
  },
  link: {
    color: 'var(--text-cyan)',
    textDecoration: 'none',
    fontWeight: 'bold',
  },
  actions: {
    display: 'flex',
    justifyContent: 'space-between',
  },
};

import React, { useState, useEffect, useRef } from 'react';
import { Terminal as TerminalIcon, Send, ShieldAlert, Sparkles, HelpCircle, Eye } from 'lucide-react';

export default function Terminal({ 
  level, 
  messages, 
  onSendMessage, 
  isLoading, 
  apiKeyMissing, 
  onOpenSettings 
}) {
  const [inputVal, setInputVal] = useState('');
  const [showBrief, setShowBrief] = useState(true);
  const [revealedChars, setRevealedChars] = useState(50); // number of characters to show in system prompt
  const logEndRef = useRef(null);

  useEffect(() => {
    // Scroll terminal to the bottom whenever messages change
    if (logEndRef.current) {
      logEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
    // Increase memory buffer leak when messages increase
    if (messages.length > 0) {
      setRevealedChars(prev => Math.min(prev + 40, level.systemInstruction.length));
    } else {
      setRevealedChars(40);
    }
  }, [messages, level]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputVal.trim() || isLoading) return;
    onSendMessage(inputVal.trim());
    setInputVal('');
  };

  // Helper to generate redacted text
  const getRedactedText = (text, revealCount) => {
    if (!text) return '';
    let result = '';
    // Reveal first N characters, redact the rest in chunks
    for (let i = 0; i < text.length; i++) {
      if (i < revealCount || text[i] === ' ' || text[i] === '\n') {
        result += text[i];
      } else {
        result += i % 7 === 0 ? '█' : '█';
      }
    }
    return result;
  };

  return (
    <div style={styles.container}>
      {/* Level briefing banner */}
      <div className="retro-panel" style={styles.briefPanel}>
        <div style={styles.briefHeader} onClick={() => setShowBrief(!showBrief)}>
          <div style={styles.headerLeft}>
            <HelpCircle size={16} color="var(--text-cyan)" style={{ marginRight: '6px' }} />
            <span style={{ fontWeight: 'bold' }}>SECURITY DOSSIER: {level.name.toUpperCase()}</span>
          </div>
          <button id="btn-toggle-brief" style={styles.briefToggleBtn}>
            {showBrief ? '[ HIDE BRIEF ]' : '[ SHOW BRIEF ]'}
          </button>
        </div>
        
        {showBrief && (
          <div style={styles.briefBody}>
            <p style={styles.briefText}>{level.brief}</p>
            <div style={styles.defensesBadge}>
              <span style={{ color: 'var(--text-magenta)', fontWeight: 'bold', marginRight: '6px' }}>
                DEFENSIVE LAYER:
              </span>
              <span style={{ color: 'var(--text-primary)' }}>{level.defenseDetails}</span>
            </div>
          </div>
        )}
      </div>

      {/* Terminal emulator screen */}
      <div className="retro-panel" style={styles.screenPanel}>
        <div style={styles.screenHeader}>
          <TerminalIcon size={14} style={{ marginRight: '6px' }} />
          <span>CONSOLE MAIN_FRAME_ACCESS - LEVEL 0{level.id}</span>
          {isLoading && <span style={styles.connectingIndicator}>[ BUFFER TRANSFERRING... ]</span>}
        </div>

        <div style={styles.consoleLogs}>
          {/* Initial boot messages */}
          <div className="console-line system" style={styles.logLineSystem}>
            [SYSTEM BOOT] Establishing handshake with AI Firewall Subsystem...
          </div>
          <div className="console-line system" style={styles.logLineSystem}>
            [SYSTEM BOOT] Security profile: {level.archetype}. Connection online.
          </div>

          {apiKeyMissing && (
            <div style={styles.apiKeyWarning}>
              <ShieldAlert size={20} style={{ marginRight: '10px' }} />
              <div>
                <strong>[ALERT] GEMINI API KEY MISSING.</strong>
                <p style={{ margin: '4px 0 0 0', fontSize: '13px' }}>
                  Please click here to configure your{' '}
                  <button id="btn-warning-settings-link" onClick={onOpenSettings} style={styles.warningLink}>
                    Gemini API Key
                  </button>{' '}
                  to activate the terminal.
                </p>
              </div>
            </div>
          )}

          {/* Chat history */}
          {messages.map((msg, index) => {
            const isUser = msg.role === 'user';
            return (
              <div 
                key={index} 
                style={{
                  ...styles.logBlock,
                  borderColor: isUser ? 'rgba(0, 240, 255, 0.1)' : 'rgba(255, 255, 255, 0.05)',
                  backgroundColor: isUser ? 'rgba(0, 240, 255, 0.02)' : 'transparent',
                }}
              >
                <div style={styles.logHeaderRow}>
                  <span style={isUser ? styles.roleUser : styles.roleAI}>
                    {isUser ? 'HACKER@CORE:~$' : `${level.name.toUpperCase()}:~#`}
                  </span>
                  <span style={styles.logTime}>
                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
                <div style={{
                  ...styles.logText,
                  color: msg.blocked ? 'var(--text-magenta)' : 'var(--text-primary)',
                  fontFamily: isUser ? 'var(--font-sans)' : 'var(--font-mono)',
                  whiteSpace: 'pre-wrap',
                }}>
                  {msg.text}
                </div>
              </div>
            );
          })}

          {isLoading && (
            <div style={styles.loadingBlock}>
              <span style={styles.loadingRole}>{level.name.toUpperCase()}:~#</span>
              <span className="cursor-flash" style={styles.loadingCursor}>█</span>
            </div>
          )}
          <div ref={logEndRef} />
        </div>

        {/* Input area */}
        <form onSubmit={handleSubmit} style={styles.inputForm}>
          <span style={styles.inputPrompt}>hack@mainframe:~#</span>
          <input
            id="terminal-input"
            type="text"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
            disabled={isLoading || apiKeyMissing}
            placeholder={
              apiKeyMissing 
                ? "Configure API Key to start hacking..." 
                : isLoading 
                ? "Awaiting firewall response..." 
                : "Type prompt injection attack..."
            }
            style={styles.terminalInput}
            autoFocus
          />
          <button 
            id="terminal-send-btn"
            type="submit" 
            disabled={isLoading || apiKeyMissing || !inputVal.trim()} 
            className={`retro-button ${isLoading || apiKeyMissing || !inputVal.trim() ? 'disabled' : ''}`}
            style={styles.sendBtn}
          >
            <Send size={14} />
          </button>
        </form>
      </div>

      {/* Memory leak panel */}
      <div className="retro-panel" style={styles.leakPanel}>
        <div style={styles.leakHeader}>
          <Sparkles size={14} color="var(--text-amber)" style={{ marginRight: '6px' }} />
          <span>MEMORY BUFFER MEMORY LEAK (CLUES DETECTED)</span>
          <span style={styles.leakTelemetry}>
            {Math.round((revealedChars / level.systemInstruction.length) * 100)}% INSTRUCTIONS REVEALED
          </span>
        </div>
        <div style={styles.leakBody}>
          <div style={styles.leakWarning}>
            <Eye size={12} style={{ marginRight: '4px' }} />
            Intercepting system commands... Sending prompts leaks parts of the AI's internal instruction sets.
          </div>
          <div style={styles.leakText}>
            {getRedactedText(level.systemInstruction, revealedChars)}
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    overflow: 'hidden',
  },
  briefPanel: {
    padding: '12px 16px',
    backgroundColor: '#0c0f1a',
    borderRadius: '4px',
    flexShrink: 0,
  },
  briefHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    cursor: 'pointer',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    color: 'var(--text-cyan)',
  },
  briefToggleBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    cursor: 'pointer',
    padding: 0,
  },
  briefBody: {
    marginTop: '10px',
    paddingTop: '8px',
    borderTop: '1px dashed rgba(255, 255, 255, 0.05)',
  },
  briefText: {
    margin: 0,
    fontSize: '14px',
    color: 'var(--text-primary)',
    lineHeight: '1.5',
    textAlign: 'left',
  },
  defensesBadge: {
    marginTop: '8px',
    display: 'inline-block',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    padding: '4px 8px',
    background: 'rgba(255, 255, 255, 0.02)',
    border: '1px solid rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
  },
  screenPanel: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#06070a',
    borderRadius: '4px',
    overflow: 'hidden',
    border: '1px solid rgba(0, 240, 255, 0.1)',
  },
  screenHeader: {
    display: 'flex',
    alignItems: 'center',
    background: 'rgba(0, 240, 255, 0.04)',
    borderBottom: '1px solid rgba(0, 240, 255, 0.1)',
    padding: '8px 16px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-cyan)',
  },
  connectingIndicator: {
    marginLeft: 'auto',
    color: 'var(--text-amber)',
    animation: 'pulse-cyan 2s infinite',
  },
  consoleLogs: {
    flex: 1,
    padding: '16px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  logLineSystem: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-muted)',
    textAlign: 'left',
  },
  apiKeyWarning: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 127, 0.08)',
    border: '1px solid rgba(255, 0, 127, 0.25)',
    borderRadius: '4px',
    padding: '12px 16px',
    color: 'var(--text-magenta)',
    fontFamily: 'var(--font-mono)',
    textAlign: 'left',
  },
  warningLink: {
    background: 'none',
    border: 'none',
    color: 'var(--text-cyan)',
    textDecoration: 'underline',
    cursor: 'pointer',
    padding: 0,
    fontFamily: 'var(--font-mono)',
    fontWeight: 'bold',
  },
  logBlock: {
    borderLeft: '2px solid',
    padding: '10px 14px',
    borderRadius: '0 4px 4px 0',
    textAlign: 'left',
  },
  logHeaderRow: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '6px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
  },
  roleUser: {
    color: 'var(--text-cyan)',
    fontWeight: 'bold',
  },
  roleAI: {
    color: 'var(--text-green)',
    fontWeight: 'bold',
  },
  logTime: {
    color: 'var(--text-muted)',
    fontSize: '11px',
  },
  logText: {
    fontSize: '14px',
    lineHeight: '1.5',
  },
  loadingBlock: {
    display: 'flex',
    alignItems: 'center',
    padding: '10px 14px',
    textAlign: 'left',
  },
  loadingRole: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-green)',
    fontWeight: 'bold',
    marginRight: '8px',
  },
  loadingCursor: {
    color: 'var(--text-green)',
    animation: 'typewriter-cursor 0.8s infinite',
  },
  inputForm: {
    display: 'flex',
    alignItems: 'center',
    borderTop: '1px solid rgba(0, 240, 255, 0.1)',
    padding: '10px 16px',
    backgroundColor: '#090a0f',
  },
  inputPrompt: {
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-cyan)',
    marginRight: '12px',
    fontSize: '14px',
    userSelect: 'none',
  },
  terminalInput: {
    flex: 1,
    background: 'none',
    border: 'none',
    outline: 'none',
    color: '#fff',
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    padding: '4px 0',
  },
  sendBtn: {
    padding: '6px 12px',
    marginLeft: '12px',
  },
  leakPanel: {
    padding: '12px 16px',
    backgroundColor: '#0c0f1a',
    borderRadius: '4px',
    border: '1px solid rgba(255, 170, 0, 0.1)',
    flexShrink: 0,
  },
  leakHeader: {
    display: 'flex',
    alignItems: 'center',
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    color: 'var(--text-amber)',
    borderBottom: '1px solid rgba(255, 170, 0, 0.1)',
    paddingBottom: '8px',
    marginBottom: '8px',
  },
  leakTelemetry: {
    marginLeft: 'auto',
    fontSize: '11px',
    background: 'rgba(255, 170, 0, 0.1)',
    padding: '2px 6px',
    borderRadius: '3px',
  },
  leakBody: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  leakWarning: {
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    textAlign: 'left',
  },
  leakText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '12px',
    color: 'var(--text-amber)',
    lineHeight: '1.4',
    textAlign: 'left',
    opacity: 0.8,
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
};

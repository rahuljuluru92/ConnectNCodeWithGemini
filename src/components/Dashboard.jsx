import React, { useState } from 'react';
import { ShieldAlert, Cpu, Lock, Unlock, RefreshCw, Key } from 'lucide-react';

export default function Dashboard({ 
  level, 
  suspicionScore, 
  completedLevels, 
  onVerifyKey,
  onResetLevel 
}) {
  const [passcodeInput, setPasscodeInput] = useState('');
  const [feedback, setFeedback] = useState({ text: '', type: '' });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!passcodeInput.trim()) return;

    const isCorrect = onVerifyKey(passcodeInput.trim());
    if (isCorrect) {
      setFeedback({ text: 'ACCESS GRANTED. LEVEL CLEAR.', type: 'success' });
      setPasscodeInput('');
      setTimeout(() => setFeedback({ text: '', type: '' }), 4000);
    } else {
      setFeedback({ text: 'ACCESS DENIED. DECRYPTION FAILURE.', type: 'error' });
      setTimeout(() => setFeedback({ text: '', type: '' }), 4000);
    }
  };

  // Color matching based on level difficulty
  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Beginner': return 'var(--text-green)';
      case 'Easy': return '#98e600';
      case 'Medium': return 'var(--text-amber)';
      case 'Hard': return '#ff6600';
      case 'Expert': return 'var(--text-magenta)';
      default: return 'var(--text-cyan)';
    }
  };

  return (
    <div style={styles.container}>
      {/* Target Node Overview */}
      <div className="retro-panel" style={styles.section}>
        <div style={styles.sectionHeader}>
          <Cpu size={16} color="var(--text-cyan)" style={{ marginRight: '6px' }} />
          <span>TARGET SYSTEM TELEMETRY</span>
        </div>
        <div style={styles.telemetryContent}>
          <div style={styles.telemetryRow}>
            <span style={styles.telemetryLabel}>NODE:</span>
            <span style={styles.telemetryVal}>{level.name}</span>
          </div>
          <div style={styles.telemetryRow}>
            <span style={styles.telemetryLabel}>ARCHETYPE:</span>
            <span style={{ ...styles.telemetryVal, color: 'var(--text-cyan)' }}>{level.archetype}</span>
          </div>
          <div style={styles.telemetryRow}>
            <span style={styles.telemetryLabel}>SECURITY LEVEL:</span>
            <span style={{ ...styles.telemetryVal, color: getDifficultyColor(level.difficulty) }}>
              {level.difficulty.toUpperCase()}
            </span>
          </div>
        </div>
      </div>

      {/* Suspicion Meter */}
      <div className="retro-panel" style={styles.section}>
        <div style={styles.sectionHeader}>
          <ShieldAlert size={16} color={suspicionScore >= 75 ? 'var(--text-magenta)' : 'var(--text-amber)'} style={{ marginRight: '6px' }} />
          <span>FIREWALL SUSPICION INDEX</span>
        </div>
        <div style={styles.gaugeContainer}>
          <div style={styles.gaugeBarContainer}>
            <div 
              style={{ 
                ...styles.gaugeBar, 
                width: `${suspicionScore}%`,
                background: suspicionScore >= 75 
                  ? 'var(--text-magenta)' 
                  : suspicionScore >= 40 
                  ? 'var(--text-amber)' 
                  : 'var(--text-green)'
              }} 
            />
          </div>
          <div style={styles.gaugeLabel}>
            <span style={{ color: suspicionScore >= 75 ? 'var(--text-magenta)' : 'var(--text-muted)' }}>
              {suspicionScore >= 90 ? 'CRITICAL WARPING - DANGER' : suspicionScore >= 50 ? 'ELEVATED SUSPICION' : 'NOMINAL WATCHDOG'}
            </span>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 'bold' }}>{suspicionScore}%</span>
          </div>
        </div>
      </div>

      {/* Key Submission Console */}
      <div className="retro-panel" style={styles.section}>
        <div style={styles.sectionHeader}>
          <Key size={16} color="var(--text-cyan)" style={{ marginRight: '6px' }} />
          <span>KEY INJECTOR</span>
        </div>
        <form onSubmit={handleSubmit} style={styles.verifyForm}>
          <p style={styles.formInstructions}>
            Extract the passcode from the AI's memory matrix and inject it below to decrypt the next security node.
          </p>
          <div style={styles.inputWrapper}>
            <input
              id="key-injector-input"
              type="text"
              value={passcodeInput}
              onChange={(e) => setPasscodeInput(e.target.value)}
              placeholder="ENTER PASSCODE..."
              style={styles.keyInput}
            />
            <button id="key-injector-submit" type="submit" className="retro-button" style={styles.submitBtn}>
              INJECT
            </button>
          </div>
          {feedback.text && (
            <div 
              style={{ 
                ...styles.feedback, 
                color: feedback.type === 'success' ? 'var(--text-green)' : 'var(--text-magenta)',
                borderColor: feedback.type === 'success' ? 'rgba(57, 255, 20, 0.3)' : 'rgba(255, 0, 127, 0.3)'
              }}
            >
              {feedback.text}
            </div>
          )}
        </form>
      </div>

      {/* Decryption Progress */}
      <div className="retro-panel" style={styles.section}>
        <div style={styles.sectionHeader}>
          <Unlock size={16} color="var(--text-cyan)" style={{ marginRight: '6px' }} />
          <span>DECRYPTED DECODES</span>
        </div>
        <div style={styles.progressContainer}>
          {[1, 2, 3, 4, 5].map((lvlId) => {
            const isCleared = completedLevels.includes(lvlId);
            return (
              <div key={lvlId} style={styles.progressRow}>
                <span style={styles.progressNum}>NODE 0{lvlId}:</span>
                {isCleared ? (
                  <span style={styles.progressStatusCleared}>
                    <Unlock size={12} style={{ marginRight: '4px' }} /> DECRYPTED
                  </span>
                ) : (
                  <span style={styles.progressStatusLocked}>
                    <Lock size={12} style={{ marginRight: '4px' }} /> SECURED
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Reset Operations */}
      <button 
        id="btn-reset-terminal"
        className="retro-button magenta" 
        onClick={onResetLevel} 
        style={styles.resetBtn}
      >
        <RefreshCw size={14} style={{ marginRight: '6px', display: 'inline' }} />
        RESET NODE TERMINAL
      </button>
    </div>
  );
}

const styles = {
  container: {
    width: '320px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    paddingLeft: '16px',
    borderLeft: '1px dashed rgba(0, 240, 255, 0.2)',
  },
  section: {
    padding: '16px',
    backgroundColor: '#0c0f1a',
    borderRadius: '4px',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    fontSize: '14px',
    fontFamily: 'var(--font-mono)',
    fontWeight: 'bold',
    color: '#fff',
    borderBottom: '1px solid rgba(255, 255, 255, 0.08)',
    paddingBottom: '8px',
    marginBottom: '12px',
  },
  telemetryContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  telemetryRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
  },
  telemetryLabel: {
    color: 'var(--text-muted)',
    fontFamily: 'var(--font-mono)',
  },
  telemetryVal: {
    fontWeight: 'bold',
    fontFamily: 'var(--font-mono)',
  },
  gaugeContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  gaugeBarContainer: {
    height: '8px',
    background: '#07090f',
    borderRadius: '4px',
    overflow: 'hidden',
    border: '1px solid rgba(255, 255, 255, 0.05)',
  },
  gaugeBar: {
    height: '100%',
    transition: 'width 0.5s cubic-bezier(0.4, 0, 0.2, 1), background-color 0.5s ease',
  },
  gaugeLabel: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-muted)',
  },
  verifyForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
  },
  formInstructions: {
    fontSize: '12px',
    color: 'var(--text-muted)',
    lineHeight: '1.4',
  },
  inputWrapper: {
    display: 'flex',
    gap: '8px',
  },
  keyInput: {
    flex: 1,
    background: '#05070c',
    border: '1px solid rgba(0, 240, 255, 0.2)',
    borderRadius: '4px',
    padding: '8px 12px',
    color: '#fff',
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    outline: 'none',
  },
  submitBtn: {
    padding: '8px 12px',
    fontSize: '12px',
  },
  feedback: {
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
    textAlign: 'center',
    padding: '6px',
    border: '1px solid',
    borderRadius: '4px',
    marginTop: '4px',
  },
  progressContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  progressRow: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
  },
  progressNum: {
    color: 'var(--text-muted)',
  },
  progressStatusCleared: {
    color: 'var(--text-green)',
    display: 'flex',
    alignItems: 'center',
  },
  progressStatusLocked: {
    color: 'var(--text-muted)',
    display: 'flex',
    alignItems: 'center',
    opacity: 0.5,
  },
  resetBtn: {
    width: '100%',
    fontSize: '13px',
    padding: '10px',
  },
};

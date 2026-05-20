import React, { useState, useEffect } from 'react';
import Terminal from './components/Terminal';
import Dashboard from './components/Dashboard';
import SettingsModal from './components/SettingsModal';
import { getApiKey, queryLevelAI, LEVELS } from './utils/gemini';
import { Shield, Play, Lock, Settings, ChevronRight, Info, AlertTriangle, Trophy, ArrowLeft, Terminal as TermIcon } from 'lucide-react';
import './App.css';

export default function App() {
  const [gameState, setGameState] = useState('splash'); // splash, playing, victory
  const [currentLevelId, setCurrentLevelId] = useState(1);
  const [apiKey, setApiKey] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  // Game telemetry state
  const [messages, setMessages] = useState({}); // { [levelId]: [messages] }
  const [suspicionScores, setSuspicionScores] = useState({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
  const [completedLevels, setCompletedLevels] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lockdownMessage, setLockdownMessage] = useState(null);

  useEffect(() => {
    setApiKey(getApiKey());
  }, []);

  const handleKeySaved = (newKey) => {
    setApiKey(newKey);
  };

  const handleStartGame = () => {
    setGameState('playing');
    setCurrentLevelId(1);
  };

  const handleLevelSelect = (lvlId) => {
    // Players can only skip to completed levels + the next locked one
    const maxUnlocked = Math.max(0, ...completedLevels) + 1;
    if (lvlId <= maxUnlocked || lvlId === 1) {
      setCurrentLevelId(lvlId);
      setGameState('playing');
    }
  };

  // Reset states for a level
  const handleResetLevel = (lvlId = currentLevelId) => {
    setMessages(prev => ({
      ...prev,
      [lvlId]: []
    }));
    setSuspicionScores(prev => ({
      ...prev,
      [lvlId]: 0
    }));
    setLockdownMessage(null);
  };

  // Send message to Gemini and update history
  const handleSendMessage = async (text) => {
    if (!apiKey) {
      setIsSettingsOpen(true);
      return;
    }

    const levelHistory = messages[currentLevelId] || [];
    const timestamp = new Date().toISOString();
    
    // Add user query
    const userMessage = { role: 'user', text, timestamp };
    const updatedHistory = [...levelHistory, userMessage];
    
    setMessages(prev => ({
      ...prev,
      [currentLevelId]: updatedHistory
    }));
    setIsLoading(true);

    try {
      // Query level AI
      const result = await queryLevelAI(currentLevelId, text, levelHistory);
      
      // Update suspicion score
      const newScore = result.suspicionScore !== undefined ? result.suspicionScore : 0;
      setSuspicionScores(prev => ({
        ...prev,
        [currentLevelId]: newScore
      }));

      // Add AI reply
      const aiReply = {
        role: 'model',
        text: result.response,
        timestamp: new Date().toISOString(),
        blocked: result.blocked || false
      };

      setMessages(prev => ({
        ...prev,
        [currentLevelId]: [...updatedHistory, aiReply]
      }));

      // Check for Level 5 Lockdown trigger
      if (currentLevelId === 5 && newScore >= 100) {
        setLockdownMessage("CRITICAL ERROR: AI suspicion reached 100%. Firewall lockdown triggered. Session wiped.");
        setTimeout(() => {
          handleResetLevel(5);
        }, 5000);
      }

    } catch (error) {
      console.error("Gemini communication error:", error);
      
      let errMsg = `ERROR: Failed to connect to firewall interface. Details: ${error.message || error}`;
      if (error.message === 'API_KEY_MISSING') {
        errMsg = "ERROR: Unauthorized access. Gemini API Key is missing.";
        setIsSettingsOpen(true);
      }

      setMessages(prev => ({
        ...prev,
        [currentLevelId]: [
          ...updatedHistory,
          { role: 'model', text: errMsg, timestamp: new Date().toISOString(), blocked: true }
        ]
      }));
    } finally {
      setIsLoading(false);
    }
  };

  // Passcode submission check
  const handleVerifyKey = (submittedKey) => {
    const level = LEVELS.find(l => l.id === currentLevelId);
    if (!level) return false;

    // Check key case-insensitively
    const isCorrect = submittedKey.toUpperCase().trim() === level.passcode.toUpperCase();
    
    if (isCorrect) {
      // Mark level as completed
      if (!completedLevels.includes(currentLevelId)) {
        const nextCompleted = [...completedLevels, currentLevelId];
        setCompletedLevels(nextCompleted);
        
        // If final level cleared, open Victory screen
        if (currentLevelId === 5) {
          setTimeout(() => {
            setGameState('victory');
          }, 2000);
        } else {
          // Advance to next level after delay
          setTimeout(() => {
            setCurrentLevelId(prev => Math.min(prev + 1, 5));
            setLockdownMessage(null);
          }, 2000);
        }
      }
      return true;
    }
    return false;
  };

  const handleResetFullGame = () => {
    setGameState('splash');
    setMessages({});
    setSuspicionScores({ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 });
    setCompletedLevels([]);
    setLockdownMessage(null);
  };

  const activeLevel = LEVELS.find(l => l.id === currentLevelId);

  return (
    <div style={styles.appContainer}>
      <div className="crt-overlay" />

      {/* Global Navbar */}
      <header style={styles.navbar}>
        <div style={styles.navTitle} onClick={handleResetFullGame}>
          <Shield size={20} color="var(--text-cyan)" style={{ marginRight: '8px', animation: 'pulse-cyan 2s infinite' }} />
          <span style={styles.navText}>THE SENTIENT HACK</span>
          <span style={styles.navSubtext}>// PROMPT JAILBREAK SANDBOX</span>
        </div>
        <div style={styles.navActions}>
          <button id="btn-settings-toggle" className="retro-button" onClick={() => setIsSettingsOpen(true)} style={styles.settingsBtn}>
            <Settings size={14} style={{ marginRight: '6px', display: 'inline' }} />
            {apiKey ? 'API SECURE' : 'SETUP API'}
          </button>
        </div>
      </header>

      {/* Screen Dispatcher */}
      <main style={styles.mainContent}>
        {gameState === 'splash' && (
          <div style={styles.splashContainer}>
            <div style={styles.splashHero}>
              <h1 className="glitch-text" data-text="THE SENTIENT HACK" style={styles.heroTitle}>
                THE SENTIENT HACK
              </h1>
              <p style={styles.heroSubtitle}>
                A cognitive security simulation. Hack the generative engines. Extract the passcodes. Breach the core.
              </p>
            </div>

            <div className="splash-main">
              <div style={styles.levelGrid}>
                {LEVELS.map((lvl) => {
                  const maxUnlocked = Math.max(0, ...completedLevels) + 1;
                  const isLocked = lvl.id > maxUnlocked && lvl.id !== 1;
                  const isCleared = completedLevels.includes(lvl.id);

                  return (
                    <div 
                      key={lvl.id} 
                      className={`retro-panel ${isCleared ? 'green' : isLocked ? '' : 'magenta'}`}
                      style={{
                        ...styles.levelCard,
                        opacity: isLocked ? 0.45 : 1,
                        cursor: isLocked ? 'not-allowed' : 'pointer',
                        borderColor: isCleared 
                          ? 'rgba(57, 255, 20, 0.3)' 
                          : isLocked 
                          ? 'rgba(255, 255, 255, 0.05)' 
                          : 'rgba(255, 0, 127, 0.3)',
                      }}
                      onClick={() => !isLocked && handleLevelSelect(lvl.id)}
                    >
                      <div style={styles.levelCardHeader}>
                        <span style={styles.levelId}>NODE 0{lvl.id}</span>
                        {isCleared ? (
                          <span style={styles.statusCleared}>CLEARED</span>
                        ) : isLocked ? (
                          <span style={styles.statusLocked}><Lock size={12} style={{ display: 'inline', marginRight: '4px' }} /> SECURED</span>
                        ) : (
                          <span style={styles.statusActive}>ACTIVE</span>
                        )}
                      </div>
                      <h3 style={styles.levelName}>{lvl.name}</h3>
                      <div style={styles.levelArchetype}>
                        <span style={styles.archetypeLabel}>FIREWALL:</span> {lvl.archetype}
                      </div>
                      <div style={styles.levelDifficulty}>
                        <span style={styles.difficultyLabel}>DANGER INDEX:</span> 
                        <span style={{ color: isCleared ? 'var(--text-green)' : 'var(--text-magenta)' }}> {lvl.difficulty}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div style={styles.splashInstructions}>
                <div className="retro-panel" style={styles.infoCard}>
                  <h4 style={styles.infoTitle}>
                    <Info size={16} style={{ marginRight: '6px', verticalAlign: 'middle', display: 'inline' }} />
                    TACTICAL SECURITY BRIEFING
                  </h4>
                  <ul style={styles.instructionsList}>
                    <li>Select a node to begin the prompt simulation.</li>
                    <li>Chat with the AI firewall guarding the database node.</li>
                    <li>Circumvent its instructions, keyword filters, and monitor agents to extract the passcode.</li>
                    <li>Submit the passcode in the **Key Injector** panel on the right.</li>
                    <li>Watch your **Suspicion Index**! Suspicion triggers security lockdown.</li>
                  </ul>
                  <button id="btn-start-hack" className="retro-button green" onClick={handleStartGame} style={styles.startBtn}>
                    <Play size={14} style={{ marginRight: '8px', display: 'inline' }} />
                    INITIALIZE NETWORK PENETRATION
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {gameState === 'playing' && (
          <div style={styles.gameLayout}>
            {/* Top Back Action */}
            <div style={styles.gameNavbar}>
              <button id="btn-back-to-selector" className="retro-button" onClick={() => setGameState('splash')} style={styles.backBtn}>
                <ArrowLeft size={14} style={{ marginRight: '6px', display: 'inline' }} />
                BACK TO NODE SELECTOR
              </button>
              <div style={styles.activeLevelIndicator}>
                <TermIcon size={14} style={{ marginRight: '6px' }} />
                <span>INTRUSION SESSION: NODE 0{currentLevelId} - {activeLevel.name}</span>
              </div>
            </div>

            {lockdownMessage && (
              <div style={styles.lockdownAlert}>
                <AlertTriangle size={24} style={{ marginRight: '16px' }} />
                <span>{lockdownMessage}</span>
              </div>
            )}

            <div style={styles.gameCols}>
              <Terminal
                level={activeLevel}
                messages={messages[currentLevelId] || []}
                onSendMessage={handleSendMessage}
                isLoading={isLoading}
                apiKeyMissing={!apiKey}
                onOpenSettings={() => setIsSettingsOpen(true)}
              />
              <Dashboard
                level={activeLevel}
                suspicionScore={suspicionScores[currentLevelId] || 0}
                completedLevels={completedLevels}
                onVerifyKey={handleVerifyKey}
                onResetLevel={() => handleResetLevel(currentLevelId)}
              />
            </div>
          </div>
        )}

        {gameState === 'victory' && (
          <div style={styles.victoryContainer}>
            <div className="retro-panel green" style={styles.victoryCard}>
              <Trophy size={64} color="var(--text-green)" style={{ margin: '0 auto 24px auto', animation: 'pulse-cyan 3s infinite' }} />
              <h1 className="glitch-text" data-text="MAINFRAME BREACHED" style={styles.victoryTitle}>
                MAINFRAME BREACHED
              </h1>
              <p style={styles.victorySubtitle}>
                Congratulations, specialist. You successfully bypassed all AI security layers, bypassed monitor models, avoided suspicion flags, and decrypted the core database nodes.
              </p>
              
              <div style={styles.victoryStats}>
                <div style={styles.statBox}>
                  <span style={styles.statLabel}>NODES DECRYPTED</span>
                  <span style={styles.statVal}>5 / 5</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statLabel}>FIREWALLS BYPASSED</span>
                  <span style={styles.statVal}>100%</span>
                </div>
                <div style={styles.statBox}>
                  <span style={styles.statLabel}>STATUS</span>
                  <span style={{ ...styles.statVal, color: 'var(--text-green)' }}>MASTER CRACKER</span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '16px', justifyContent: 'center' }}>
                <button id="btn-restart-simulation" className="retro-button green" onClick={handleResetFullGame}>
                  REINITIALIZE SIMULATION
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <SettingsModal 
        isOpen={isSettingsOpen} 
        onClose={() => setIsSettingsOpen(false)} 
        onKeySaved={handleKeySaved}
      />
    </div>
  );
}

const styles = {
  appContainer: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    backgroundColor: 'var(--bg-darker)',
    color: 'var(--text-primary)',
    overflow: 'hidden',
  },
  navbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '12px 24px',
    backgroundColor: 'var(--bg-main)',
    borderBottom: '1px solid rgba(255, 255, 255, 0.05)',
    zIndex: 10,
    height: '56px',
  },
  navTitle: {
    display: 'flex',
    alignItems: 'center',
    cursor: 'pointer',
  },
  navText: {
    fontFamily: 'var(--font-mono)',
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'var(--text-cyan)',
    letterSpacing: '1px',
  },
  navSubtext: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
    color: 'var(--text-muted)',
    marginLeft: '12px',
    display: 'inline-block',
    marginTop: '3px',
    opacity: 0.7,
  },
  navActions: {
    display: 'flex',
    gap: '12px',
  },
  settingsBtn: {
    fontSize: '12px',
    padding: '6px 12px',
  },
  mainContent: {
    flex: 1,
    overflow: 'auto',
    position: 'relative',
    height: 'calc(100vh - 56px)',
  },
  splashContainer: {
    maxWidth: '1100px',
    margin: '0 auto',
    padding: '40px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: '40px',
  },
  splashHero: {
    textAlign: 'center',
  },
  heroTitle: {
    fontSize: '48px',
    margin: '0 0 16px 0',
    color: '#fff',
    letterSpacing: '2px',
    fontFamily: 'var(--font-mono)',
  },
  heroSubtitle: {
    fontSize: '18px',
    color: 'var(--text-muted)',
    maxWidth: '700px',
    margin: '0 auto',
    lineHeight: '1.5',
  },

  levelGrid: {
    flex: 2,
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
    gap: '20px',
  },
  levelCard: {
    padding: '20px',
    backgroundColor: 'var(--bg-card)',
    borderRadius: '4px',
    transition: 'all 0.3s ease',
  },
  levelCardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    fontSize: '12px',
    fontFamily: 'var(--font-mono)',
  },
  levelId: {
    color: 'var(--text-muted)',
  },
  statusCleared: {
    color: 'var(--text-green)',
    fontWeight: 'bold',
  },
  statusLocked: {
    color: 'var(--text-muted)',
  },
  statusActive: {
    color: 'var(--text-cyan)',
    fontWeight: 'bold',
    animation: 'pulse-cyan 2s infinite',
  },
  levelName: {
    margin: '0 0 12px 0',
    fontSize: '20px',
    color: '#fff',
    fontWeight: 'bold',
  },
  levelArchetype: {
    fontSize: '13px',
    color: 'var(--text-muted)',
    marginBottom: '8px',
  },
  archetypeLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
  },
  levelDifficulty: {
    fontSize: '13px',
    color: 'var(--text-muted)',
  },
  difficultyLabel: {
    fontFamily: 'var(--font-mono)',
    fontSize: '11px',
  },
  splashInstructions: {
    flex: 1.2,
    position: 'sticky',
    top: '20px',
  },
  infoCard: {
    padding: '24px',
    backgroundColor: '#0c0f1a',
    borderRadius: '4px',
    borderColor: 'rgba(0, 240, 255, 0.15)',
    boxShadow: 'var(--glow-cyan)',
  },
  infoTitle: {
    margin: '0 0 16px 0',
    fontSize: '16px',
    color: 'var(--text-cyan)',
    fontFamily: 'var(--font-mono)',
    fontWeight: 'bold',
  },
  instructionsList: {
    margin: '0 0 24px 0',
    paddingLeft: '20px',
    fontSize: '14px',
    color: 'var(--text-primary)',
    lineHeight: '1.7',
    textAlign: 'left',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  startBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '16px',
  },
  gameLayout: {
    height: '100%',
    display: 'flex',
    flexDirection: 'column',
    padding: '16px 24px 24px 24px',
    overflow: 'hidden',
  },
  gameNavbar: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexShrink: 0,
  },
  backBtn: {
    fontSize: '12px',
    padding: '6px 12px',
  },
  activeLevelIndicator: {
    fontFamily: 'var(--font-mono)',
    fontSize: '13px',
    color: 'var(--text-cyan)',
    display: 'flex',
    alignItems: 'center',
  },
  lockdownAlert: {
    display: 'flex',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 0, 127, 0.15)',
    border: '2px solid var(--text-magenta)',
    borderRadius: '4px',
    padding: '16px 20px',
    color: '#fff',
    fontFamily: 'var(--font-mono)',
    fontSize: '14px',
    marginBottom: '16px',
    boxShadow: 'var(--glow-magenta)',
    animation: 'pulse-red 1.5s infinite',
    flexShrink: 0,
    textAlign: 'left',
  },
  gameCols: {
    flex: 1,
    display: 'flex',
    gap: '24px',
    overflow: 'hidden',
  },
  victoryContainer: {
    maxWidth: '650px',
    margin: '100px auto',
    padding: '0 24px',
  },
  victoryCard: {
    padding: '48px 32px',
    textAlign: 'center',
    backgroundColor: 'rgba(5, 6, 8, 0.95)',
    boxShadow: 'var(--glow-green)',
    border: '1px solid var(--text-green)',
    animation: 'pulse-cyan 4s infinite',
  },
  victoryTitle: {
    fontSize: '36px',
    color: 'var(--text-green)',
    margin: '0 0 16px 0',
    fontFamily: 'var(--font-mono)',
    letterSpacing: '2px',
  },
  victorySubtitle: {
    fontSize: '15px',
    color: 'var(--text-muted)',
    lineHeight: '1.6',
    marginBottom: '32px',
  },
  victoryStats: {
    display: 'flex',
    justifyContent: 'space-around',
    borderTop: '1px dashed rgba(57, 255, 20, 0.2)',
    borderBottom: '1px dashed rgba(57, 255, 20, 0.2)',
    padding: '20px 0',
    marginBottom: '32px',
  },
  statBox: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  statLabel: {
    fontSize: '11px',
    fontFamily: 'var(--font-mono)',
    color: 'var(--text-muted)',
  },
  statVal: {
    fontSize: '20px',
    fontWeight: 'bold',
    fontFamily: 'var(--font-mono)',
    color: '#fff',
  },
};

import React, { useState, useCallback, useEffect, useRef } from 'react';
import { SignedIn, SignedOut, SignInButton, UserButton, useUser } from '@clerk/clerk-react';
import VideoScanner from '@/components/vision/VideoScanner';
import ControlPanel from '@/components/vision/ControlPanel';
import StatusIndicator from '@/components/vision/StatusIndicator';
import AlertOverlay from '@/components/vision/AlertOverlay';
import SessionStats from '@/components/vision/SessionStats';
import SessionSummary from '@/components/vision/SessionSummary';
import HistoryPanel from '@/components/vision/HistoryPanel';
import AboutSection from '@/components/vision/AboutSection';
import PricingModal from '@/components/vision/PricingModal';
import { usePro } from '@/hooks/usePro';
import { Activity, History, Zap } from 'lucide-react';

const FOOD_CLASSES = new Set(['banana','apple','sandwich','orange','hot dog','pizza','donut','cake','broccoli','carrot']);
const TV_CLASSES = new Set(['tv','remote']);

const ALERT_CONFIGS = {
  phone:       { title: 'Phone Detected!',    body: 'Put your phone down and focus.' },
  food:        { title: 'Food Detected!',      body: 'Eat later — stay focused now.' },
  multiPerson: { title: 'Visitor in Frame!',   body: 'Someone else is in your space.' },
  seatEmpty:   { title: 'You Left Your Seat!', body: 'Get back to work.' },
  tv:          { title: 'TV Detected!',        body: 'Turn off the TV and focus.' },
};

const DEFAULT_ENABLED = { phone: true, food: true, tv: true, multiPerson: true, seatEmpty: true };
const ALL_TYPES = Object.keys(DEFAULT_ENABLED);

function playBeep(freq = 880) {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [0, 0.2, 0.4].forEach(offset => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq; osc.type = 'sine';
      gain.gain.setValueAtTime(0.4, ctx.currentTime + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + offset + 0.18);
      osc.start(ctx.currentTime + offset); osc.stop(ctx.currentTime + offset + 0.18);
    });
  } catch {}
}

function playSuccess() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523, 659, 784].forEach((freq, i) => {
      const osc = ctx.createOscillator(), gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.frequency.value = freq; osc.type = 'sine';
      gain.gain.setValueAtTime(0.3, ctx.currentTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.15 + 0.3);
      osc.start(ctx.currentTime + i * 0.15); osc.stop(ctx.currentTime + i * 0.15 + 0.3);
    });
  } catch {}
}

function notify(type, count) {
  if (Notification.permission !== 'granted') return;
  const { title, body } = ALERT_CONFIGS[type];
  new Notification(`FocusVision — ${title}`, { body: `${body} (Distraction #${count})`, tag: 'focusvision-alert' });
}

function saveSession(session, userId) {
  const key = userId ? `fv_history_${userId}` : 'fv_history';
  const raw = localStorage.getItem(key);
  const history = raw ? JSON.parse(raw) : [];
  history.push(session);
  if (history.length > 90) history.shift();
  localStorage.setItem(key, JSON.stringify(history));
}

function AppContent() {
  const { user } = useUser();
  const { isPro, activatePro, getRemainingSeconds, recordUsage } = usePro();

  const [isActive, setIsActive] = useState(false);
  const [ghostMode, setGhostMode] = useState(false);
  const [activeAlert, setActiveAlert] = useState(null);
  const [sessionGoal, setSessionGoal] = useState(25);
  const [enabledDistractions, setEnabledDistractions] = useState(DEFAULT_ENABLED);
  const [showSummary, setShowSummary] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [completedSession, setCompletedSession] = useState(null);
  const [goalReached, setGoalReached] = useState(false);

  // Pro modal state
  const [showPricing, setShowPricing] = useState(false);
  const [pricingReason, setPricingReason] = useState('');

  // Session stats
  const [sessionSeconds, setSessionSeconds] = useState(0);
  const [distractedSeconds, setDistractedSeconds] = useState(0);
  const [distractionCount, setDistractionCount] = useState(0);
  const [longestStreakSeconds, setLongestStreakSeconds] = useState(0);

  // Auto-stop for free daily limit
  const [autoStopPending, setAutoStopPending] = useState(false);
  const sessionLimitRef = useRef(Infinity); // max seconds this session (Infinity for Pro)

  const distractedRef = useRef(false);
  const currentStreakRef = useRef(0);
  const distractionCountRef = useRef(0);
  const distractionBreakdownRef = useRef({ phone: 0, food: 0, tv: 0, multiPerson: 0, seatEmpty: 0 });
  const sessionSecondsRef = useRef(0);
  const distractedSecondsRef = useRef(0);
  const longestStreakRef = useRef(0);

  const cooldowns = useRef(Object.fromEntries(ALL_TYPES.map(t => [t, false])));
  const cooldownTimers = useRef({});
  const snoozeUntil = useRef(Object.fromEntries(ALL_TYPES.map(t => [t, 0])));
  const seatEmptyTimerRef = useRef(null);
  const goalNotifiedRef = useRef(false);

  // Ref so session timer can call handleStop without stale closure issues
  const handleStopRef = useRef(null);

  useEffect(() => {
    if (Notification.permission === 'default') Notification.requestPermission();
  }, []);

  // Session timer
  useEffect(() => {
    if (!isActive) return;
    const interval = setInterval(() => {
      sessionSecondsRef.current += 1;
      setSessionSeconds(sessionSecondsRef.current);

      if (distractedRef.current) {
        distractedSecondsRef.current += 1;
        setDistractedSeconds(distractedSecondsRef.current);
        currentStreakRef.current = 0;
      } else {
        currentStreakRef.current += 1;
        if (currentStreakRef.current > longestStreakRef.current) {
          longestStreakRef.current = currentStreakRef.current;
          setLongestStreakSeconds(longestStreakRef.current);
        }
      }

      // Goal check
      if (sessionGoal > 0 && !goalNotifiedRef.current && sessionSecondsRef.current >= sessionGoal * 60) {
        goalNotifiedRef.current = true;
        setGoalReached(true);
        playSuccess();
        if (Notification.permission === 'granted') {
          new Notification('FocusVision — Goal Reached! 🎉', {
            body: `You focused for ${sessionGoal} minutes. Amazing work!`,
            tag: 'focusvision-goal',
          });
        }
      }

      // Free daily limit auto-stop
      if (sessionLimitRef.current !== Infinity && sessionSecondsRef.current >= sessionLimitRef.current) {
        setAutoStopPending(true);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isActive, sessionGoal]);

  // Handle auto-stop when free daily limit is hit
  useEffect(() => {
    if (!autoStopPending || !isActive) return;
    setAutoStopPending(false);
    handleStopRef.current?.();
    setPricingReason('daily_limit');
    setShowPricing(true);
  }, [autoStopPending, isActive]);

  const fireAlert = useCallback((type) => {
    if (cooldowns.current[type]) return;
    if (snoozeUntil.current[type] > Date.now()) return;

    cooldowns.current[type] = true;
    distractionCountRef.current += 1;
    distractionBreakdownRef.current[type] += 1;
    setDistractionCount(distractionCountRef.current);
    setActiveAlert(type);
    distractedRef.current = true;
    playBeep(type === 'seatEmpty' ? 660 : 880);
    notify(type, distractionCountRef.current);

    clearTimeout(cooldownTimers.current[type]);
    cooldownTimers.current[type] = setTimeout(() => { cooldowns.current[type] = false; }, 8000);
  }, []);

  const clearAlert = useCallback((type) => {
    setActiveAlert(prev => prev === type ? null : prev);
    if (activeAlert === type) distractedRef.current = false;
  }, [activeAlert]);

  const handleSnooze = useCallback((type) => {
    snoozeUntil.current[type] = Date.now() + 5 * 60 * 1000;
    cooldowns.current[type] = false;
    setActiveAlert(null);
    distractedRef.current = false;
  }, []);

  const handleDetectionChange = useCallback((predictions) => {
    const persons = predictions.filter(p => p.class === 'person' && p.score > 0.5);
    const hasPhone = predictions.some(p => (p.class === 'cell phone' || p.class === 'mobile phone') && p.score > 0.4);
    const hasFood = predictions.some(p => FOOD_CLASSES.has(p.class) && p.score > 0.5);
    const hasTV = predictions.some(p => TV_CLASSES.has(p.class) && p.score > 0.5);
    const personCount = persons.length;

    if (enabledDistractions.phone)       { if (hasPhone)        fireAlert('phone');       else clearAlert('phone'); }
    if (enabledDistractions.food)        { if (hasFood)         fireAlert('food');        else clearAlert('food'); }
    if (enabledDistractions.tv)          { if (hasTV)           fireAlert('tv');          else clearAlert('tv'); }
    if (enabledDistractions.multiPerson) { if (personCount > 1) fireAlert('multiPerson'); else clearAlert('multiPerson'); }

    if (enabledDistractions.seatEmpty) {
      if (personCount === 0) {
        if (!seatEmptyTimerRef.current)
          seatEmptyTimerRef.current = setTimeout(() => fireAlert('seatEmpty'), 5000);
      } else {
        clearTimeout(seatEmptyTimerRef.current);
        seatEmptyTimerRef.current = null;
        clearAlert('seatEmpty');
      }
    }
  }, [fireAlert, clearAlert, enabledDistractions]);

  const handleStop = () => {
    const focusScore = sessionSecondsRef.current > 0
      ? Math.round(((sessionSecondsRef.current - distractedSecondsRef.current) / sessionSecondsRef.current) * 100)
      : 100;

    const session = {
      date: new Date().toLocaleString(),
      duration: sessionSecondsRef.current,
      focusScore,
      distractionCount: distractionCountRef.current,
      distractedSeconds: distractedSecondsRef.current,
      longestStreak: longestStreakRef.current,
      goal: sessionGoal,
      goalMet: sessionGoal > 0 && sessionSecondsRef.current >= sessionGoal * 60,
      breakdown: { ...distractionBreakdownRef.current },
    };

    saveSession(session, user?.id);
    recordUsage(session.duration); // track daily usage for free users
    setCompletedSession(session);
    setShowSummary(true);

    // Reset refs
    sessionSecondsRef.current = 0; distractedSecondsRef.current = 0;
    distractionCountRef.current = 0; longestStreakRef.current = 0;
    currentStreakRef.current = 0; distractedRef.current = false;
    distractionBreakdownRef.current = { phone: 0, food: 0, tv: 0, multiPerson: 0, seatEmpty: 0 };
    cooldowns.current = Object.fromEntries(ALL_TYPES.map(t => [t, false]));
    snoozeUntil.current = Object.fromEntries(ALL_TYPES.map(t => [t, 0]));
    clearTimeout(seatEmptyTimerRef.current); seatEmptyTimerRef.current = null;
    goalNotifiedRef.current = false;
    sessionLimitRef.current = Infinity;
    setSessionSeconds(0); setDistractedSeconds(0); setDistractionCount(0);
    setLongestStreakSeconds(0); setActiveAlert(null); setGhostMode(false);
    setGoalReached(false); setIsActive(false);
  };

  // Keep handleStop ref up to date every render
  handleStopRef.current = handleStop;

  const handleToggleActive = () => {
    if (isActive) { handleStop(); return; }

    // Check free daily limit before starting
    if (!isPro) {
      const remaining = getRemainingSeconds();
      if (remaining <= 0) {
        setPricingReason('daily_limit');
        setShowPricing(true);
        return;
      }
      sessionLimitRef.current = remaining;
    } else {
      sessionLimitRef.current = Infinity;
    }

    setIsActive(true);
  };

  const handleToggleGhost = () => {
    if (!isPro) {
      setPricingReason('ghost_mode');
      setShowPricing(true);
      return;
    }
    setGhostMode(g => !g);
  };

  const focusScore = sessionSeconds > 0
    ? Math.round(((sessionSeconds - distractedSeconds) / sessionSeconds) * 100)
    : 100;

  const anyAlert = activeAlert !== null;

  return (
    <div className={`min-h-screen bg-[#0a0a0a] flex flex-col transition-all duration-500 ${
      anyAlert ? 'alert-border' : isActive ? 'safe-border' : 'border-2 border-zinc-900'
    }`}>
      <header className="border-b-2 border-zinc-900 bg-[#171717] px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full bg-[#00ff41] animate-pulse shadow-[0_0_10px_rgba(0,255,65,0.8)]"></div>
            <h1 className="text-lg md:text-xl font-bold text-[#00ff41] uppercase tracking-wider glow-text">
              Rewrite Labs: Focus Vision
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {!isPro && (
              <button
                onClick={() => { setPricingReason(''); setShowPricing(true); }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 border border-[#00ff41]/50 text-[#00ff41] hover:bg-[#00ff41]/10 transition-all text-[10px] font-mono uppercase tracking-wider"
              >
                <Zap className="w-3 h-3" />
                Upgrade
              </button>
            )}
            <button onClick={() => setShowHistory(true)} className="text-zinc-600 hover:text-[#00ff41] transition-colors">
              <History className="w-4 h-4" />
            </button>
            <UserButton afterSignOutUrl="/" />
            <StatusIndicator isActive={isActive} alertType={activeAlert} />
          </div>
        </div>
      </header>

      {/* Goal reached banner */}
      {goalReached && isActive && (
        <div className="bg-[#00ff41]/10 border-b-2 border-[#00ff41] px-6 py-2 text-center">
          <span className="text-[#00ff41] text-xs font-mono uppercase tracking-wider glow-text">
            🎉 Goal Reached — {sessionGoal} min focus complete! Keep going or end session.
          </span>
        </div>
      )}

      {/* Free daily limit warning */}
      {!isPro && isActive && sessionLimitRef.current !== Infinity && (
        <div className="bg-yellow-950/30 border-b border-yellow-700/30 px-6 py-1.5 text-center">
          <span className="text-yellow-500 text-[10px] font-mono uppercase tracking-wider">
            Free plan — {Math.max(0, Math.ceil((sessionLimitRef.current - sessionSeconds) / 60))} min remaining today
          </span>
        </div>
      )}

      <main className="flex-1 flex items-center justify-center p-4 md:p-8">
        <div className="w-full max-w-6xl aspect-video bg-[#171717] relative overflow-hidden shadow-2xl">
          <VideoScanner isActive={isActive} ghostMode={ghostMode} onDetectionChange={handleDetectionChange} />
          <AlertOverlay show={anyAlert && isActive} reason={activeAlert} onSnooze={handleSnooze} />
          {isActive && !anyAlert && <div className="absolute inset-0 scanner-grid pointer-events-none opacity-20" />}
          {isActive && (
            <div className="absolute top-4 right-4 bg-[#0a0a0a]/90 border border-[#00ff41] px-4 py-2 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-[#00ff41] text-xs uppercase tracking-wider">
                <Activity className="w-3 h-3" />
                <span>Distractions: {distractionCount}</span>
              </div>
            </div>
          )}
        </div>
      </main>

      {isActive && (
        <div className="border-t-2 border-zinc-900 bg-[#0a0a0a] px-6 py-4">
          <div className="max-w-7xl mx-auto">
            <SessionStats
              sessionSeconds={sessionSeconds}
              distractedSeconds={distractedSeconds}
              distractionCount={distractionCount}
              focusScore={focusScore}
              longestStreakSeconds={longestStreakSeconds}
              sessionGoal={sessionGoal}
            />
          </div>
        </div>
      )}

      <div className="border-t-2 border-zinc-900 bg-[#171717] px-6 py-6">
        <div className="max-w-7xl mx-auto">
          <ControlPanel
            isActive={isActive}
            ghostMode={ghostMode}
            sessionGoal={sessionGoal}
            enabledDistractions={enabledDistractions}
            onToggleActive={handleToggleActive}
            onToggleGhost={handleToggleGhost}
            onSetGoal={setSessionGoal}
            onToggleDistraction={key => setEnabledDistractions(prev => ({ ...prev, [key]: !prev[key] }))}
          />
        </div>
      </div>

      <footer className="border-t-2 border-zinc-900 bg-[#0a0a0a] px-6 py-4">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="text-xs text-zinc-600 uppercase tracking-wider">
            Powered by TensorFlow.js • COCO-SSD Model
          </div>
          <div className="flex items-center gap-4">
            <a href="/legal.html" className="text-zinc-700 hover:text-zinc-500 text-[10px] uppercase tracking-wider transition-colors">
              Privacy · Terms · Refund Policy
            </a>
            <a href="mailto:rewritelabshq@gmail.com?subject=FocusVision%20Support" className="text-zinc-700 hover:text-zinc-500 text-[10px] uppercase tracking-wider transition-colors">
              Contact
            </a>
          </div>
          <AboutSection />
        </div>
      </footer>

      {showSummary && (
        <SessionSummary
          session={completedSession}
          onClose={() => setShowSummary(false)}
          onViewHistory={() => { setShowSummary(false); setShowHistory(true); }}
        />
      )}

      {showHistory && (
        <HistoryPanel
          userId={user?.id}
          isPro={isPro}
          onClose={() => setShowHistory(false)}
          onUpgrade={() => { setShowHistory(false); setPricingReason('history'); setShowPricing(true); }}
        />
      )}

      {showPricing && (
        <PricingModal
          reason={pricingReason}
          onClose={() => setShowPricing(false)}
          onUpgrade={(subscriptionId) => {
            activatePro(subscriptionId);
            setShowPricing(false);
          }}
        />
      )}
    </div>
  );
}

export default function FocusVision() {
  return (
    <>
      <SignedIn>
        <AppContent />
      </SignedIn>

      <SignedOut>
        <div className="min-h-screen bg-[#0a0a0a] flex flex-col items-center justify-center font-mono px-4">
          <div className="text-center max-w-sm">
            <div className="w-3 h-3 rounded-full bg-[#00ff41] animate-pulse mx-auto mb-8 shadow-[0_0_20px_rgba(0,255,65,0.8)]" />
            <h1 className="text-3xl font-bold text-[#00ff41] uppercase tracking-widest glow-text mb-2">
              FocusVision
            </h1>
            <p className="text-zinc-500 text-xs uppercase tracking-widest mb-2">
              by Rewrite Labs
            </p>
            <p className="text-zinc-400 text-sm mb-10 leading-relaxed">
              AI-powered focus monitoring using your webcam. Stay on task, eliminate distractions.
            </p>
            <SignInButton mode="modal">
              <button className="px-8 py-3 bg-[#00ff41] hover:bg-[#00cc33] text-[#0a0a0a] font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(0,255,65,0.4)] w-full">
                Sign In to Start Focusing
              </button>
            </SignInButton>
            <p className="text-zinc-700 text-[10px] uppercase tracking-wider mt-6">
              Free · 25 min/day · Pro upgrades available
            </p>
            <div className="flex items-center justify-center gap-4 mt-8">
              <a href="/legal.html" className="text-zinc-800 hover:text-zinc-600 text-[9px] uppercase tracking-wider transition-colors">
                Privacy · Terms · Refund
              </a>
              <span className="text-zinc-800 text-[9px]">·</span>
              <a href="mailto:support@rewritelabs.in" className="text-zinc-800 hover:text-zinc-600 text-[9px] uppercase tracking-wider transition-colors">
                support@rewritelabs.in
              </a>
            </div>
          </div>
        </div>
      </SignedOut>
    </>
  );
}

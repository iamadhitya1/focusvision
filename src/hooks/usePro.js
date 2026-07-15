import { useState, useCallback, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';

export const FREE_DAILY_LIMIT = 25 * 60;

function todayStr() { return new Date().toISOString().split('T')[0]; }
function readDaily(key) {
  try {
    const d = JSON.parse(localStorage.getItem(key));
    if (d?.date === todayStr()) return d.seconds || 0;
  } catch {}
  return 0;
}
function writeDaily(key, seconds) {
  localStorage.setItem(key, JSON.stringify({ date: todayStr(), seconds }));
}

const BUNDLE_CACHE_KEY = 'rwl_pro';
const BUNDLE_CACHE_TTL = 5 * 60 * 1000;

function getBundleCached(email) {
  try {
    const d = JSON.parse(sessionStorage.getItem(BUNDLE_CACHE_KEY));
    if (d?.email === email && Date.now() - d.ts < BUNDLE_CACHE_TTL) return d;
  } catch {}
  return null;
}
function setBundleCached(email, isPro) {
  sessionStorage.setItem(BUNDLE_CACHE_KEY, JSON.stringify({ email, isPro, ts: Date.now() }));
}

export function usePro() {
  const { user, isLoaded } = useUser();
  const [isPro,    setIsPro]    = useState(false);
  const [subId,    setSubId]    = useState(null);
  const [checking, setChecking] = useState(false);

  const uid   = user?.id;
  const email = user?.primaryEmailAddress?.emailAddress;

  useEffect(() => {
    if (!isLoaded || !uid) { setIsPro(false); setSubId(null); return; }

    async function check() {
      setChecking(true);

      // 1 — individual app subscription
      const stored = localStorage.getItem(`fv_sub_${uid}`);
      if (stored) {
        try {
          const r = await fetch('/api/verify-subscription', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subscriptionId: stored }),
          });
          const d = await r.json();
          if (d.active) { setIsPro(true); setSubId(stored); setChecking(false); return; }
          else { localStorage.removeItem(`fv_sub_${uid}`); setSubId(null); }
        } catch {
          // trust localStorage if API fails
          setIsPro(true); setSubId(stored); setChecking(false); return;
        }
      }

      // 2 — Rewrite Labs bundle
      if (!email) { setIsPro(false); setChecking(false); return; }
      const cached = getBundleCached(email);
      if (cached) { setIsPro(cached.isPro); setChecking(false); return; }

      try {
        const r = await fetch(`https://rewritelabs.vercel.app/api/check-sub?email=${encodeURIComponent(email)}`);
        const d = await r.json();
        setIsPro(!!d.isPro);
        setBundleCached(email, !!d.isPro);
      } catch {
        setIsPro(false);
      }
      setChecking(false);
    }

    check();
  }, [isLoaded, uid, email]);

  const activatePro = useCallback((subscriptionId) => {
    if (!uid) return;
    localStorage.setItem(`fv_sub_${uid}`, subscriptionId);
    setSubId(subscriptionId);
    setIsPro(true);
  }, [uid]);

  const getDailyUsed = useCallback(() => {
    if (!uid) return 0;
    return readDaily(`fv_daily_${uid}`);
  }, [uid]);

  const getRemainingSeconds = useCallback(() => {
    if (isPro) return Infinity;
    return Math.max(0, FREE_DAILY_LIMIT - getDailyUsed());
  }, [isPro, getDailyUsed]);

  const recordUsage = useCallback((seconds) => {
    if (isPro || !uid || seconds <= 0) return;
    const key = `fv_daily_${uid}`;
    writeDaily(key, readDaily(key) + seconds);
  }, [isPro, uid]);

  return { isPro, subId, checking, activatePro, getDailyUsed, getRemainingSeconds, recordUsage };
}

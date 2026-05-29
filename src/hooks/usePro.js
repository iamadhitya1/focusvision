import { useState, useCallback, useEffect } from 'react';
import { useUser } from '@clerk/clerk-react';

export const FREE_DAILY_LIMIT = 25 * 60; // 1500 seconds

function todayStr() {
  return new Date().toISOString().split('T')[0];
}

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

export function usePro() {
  const { user, isLoaded } = useUser();
  const [isPro, setIsPro] = useState(false);
  const [subId, setSubId] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    if (!isLoaded || !user) { setIsPro(false); setSubId(null); return; }
    const stored = localStorage.getItem(`fv_sub_${user.id}`);
    if (!stored) { setIsPro(false); return; }

    setChecking(true);
    fetch('/api/verify-subscription', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subscriptionId: stored }),
    })
      .then(r => r.json())
      .then(data => {
        if (data.active) { setIsPro(true); setSubId(stored); }
        else { localStorage.removeItem(`fv_sub_${user.id}`); setIsPro(false); setSubId(null); }
      })
      .catch(() => { setIsPro(true); setSubId(stored); }) // trust localStorage if API fails
      .finally(() => setChecking(false));
  }, [isLoaded, user?.id]);

  const activatePro = useCallback((subscriptionId) => {
    if (!user) return;
    localStorage.setItem(`fv_sub_${user.id}`, subscriptionId);
    setSubId(subscriptionId);
    setIsPro(true);
  }, [user?.id]);

  const getDailyUsed = useCallback(() => {
    if (!user) return 0;
    return readDaily(`fv_daily_${user.id}`);
  }, [user?.id]);

  const getRemainingSeconds = useCallback(() => {
    if (isPro) return Infinity;
    return Math.max(0, FREE_DAILY_LIMIT - getDailyUsed());
  }, [isPro, getDailyUsed]);

  const recordUsage = useCallback((seconds) => {
    if (isPro || !user || seconds <= 0) return;
    const key = `fv_daily_${user.id}`;
    const current = readDaily(key);
    writeDaily(key, current + seconds);
  }, [isPro, user?.id]);

  return { isPro, subId, checking, activatePro, getDailyUsed, getRemainingSeconds, recordUsage };
}

import React, { useState } from 'react';
import { X, Zap, Check, Loader } from 'lucide-react';

// ── Create these plans in Razorpay dashboard → Subscriptions → Plans ─────────
// Monthly plan: ₹199/month, interval: monthly, interval_count: 1
// Yearly plan:  ₹1,499/year, interval: yearly, interval_count: 1
// Then paste the plan IDs below:
const PLAN_MONTHLY = 'plan_SuSfmfsLOLPUco'; // ₹199/month
const PLAN_YEARLY  = 'plan_SuShE40QHNLxe9';  // ₹1,499/year
const RZP_KEY      = import.meta.env.VITE_RAZORPAY_KEY_ID;
// ─────────────────────────────────────────────────────────────────────────────

const FREE_FEATURES = [
  '25 minutes per day',
  'All 5 distraction types',
  'Last 7 sessions history',
];

const PRO_FEATURES = [
  'Unlimited daily sessions',
  'All 5 distraction types',
  'Full 90-day session history',
  'Ghost Mode (stealth monitoring)',
  'Session report export',
  'Priority support',
];

function loadRazorpay() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload  = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function PricingModal({ onClose, onUpgrade, reason }) {
  const [selected, setSelected] = useState('monthly');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleUpgrade() {
    setLoading(true);
    setError('');
    try {
      const planId = selected === 'monthly' ? PLAN_MONTHLY : PLAN_YEARLY;

      // 1. Create subscription on server
      const subRes = await fetch('/api/create-subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId, planType: selected }),
      });
      const subData = await subRes.json();
      if (!subRes.ok) throw new Error(subData.error || 'Could not create subscription');

      // 2. Load Razorpay checkout script
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error('Failed to load Razorpay. Check your connection.');

      // 3. Open checkout
      await new Promise((resolve, reject) => {
        const rzp = new window.Razorpay({
          key:             RZP_KEY,
          subscription_id: subData.subscriptionId,
          name:            'FocusVision',
          description:     `Pro ${selected === 'monthly' ? 'Monthly' : 'Yearly'} Plan`,
          theme:           { color: '#00ff41' },
          handler: async (response) => {
            try {
              // 4. Verify payment
              const vRes = await fetch('/api/verify-payment', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(response),
              });
              const vData = await vRes.json();
              if (!vData.verified) throw new Error('Payment verification failed');
              onUpgrade(vData.subscriptionId);
              resolve();
            } catch (e) {
              reject(e);
            }
          },
          modal: { ondismiss: () => reject(new Error('cancelled')) },
        });
        rzp.open();
      });

      onClose();
    } catch (e) {
      if (e.message !== 'cancelled') setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm p-4">
      <div className="bg-[#0a0a0a] border-2 border-[#00ff41] w-full max-w-lg font-mono">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-[#00ff41]" />
            <span className="text-[#00ff41] text-sm font-bold uppercase tracking-widest glow-text">
              FocusVision Pro
            </span>
          </div>
          <button onClick={onClose} className="text-zinc-600 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Reason banners */}
        {reason === 'daily_limit' && (
          <div className="mx-6 mt-4 px-4 py-3 bg-[#ff0000]/10 border border-[#ff0000]/40 text-[#ff6666] text-xs uppercase tracking-wider">
            Daily limit reached — 25 min used today. Upgrade for unlimited sessions.
          </div>
        )}
        {reason === 'ghost_mode' && (
          <div className="mx-6 mt-4 px-4 py-3 bg-[#00ffff]/10 border border-[#00ffff]/40 text-[#00ffff] text-xs uppercase tracking-wider">
            Ghost Mode is a Pro feature. Upgrade to monitor silently.
          </div>
        )}
        {reason === 'history' && (
          <div className="mx-6 mt-4 px-4 py-3 bg-[#00ff41]/10 border border-[#00ff41]/40 text-[#00ff41] text-xs uppercase tracking-wider">
            Full session history is a Pro feature. Upgrade to access all past sessions.
          </div>
        )}

        {/* Free vs Pro */}
        <div className="grid grid-cols-2 gap-4 p-6 pb-2">
          {/* Free */}
          <div className="border border-zinc-800 p-4">
            <p className="text-xs text-zinc-500 uppercase tracking-wider mb-1">Free</p>
            <p className="text-2xl font-bold text-white mb-4">₹0</p>
            <ul className="space-y-2">
              {FREE_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-xs text-zinc-400">
                  <Check className="w-3 h-3 text-zinc-600 mt-0.5 shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>

          {/* Pro */}
          <div className="border-2 border-[#00ff41] p-4 relative">
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#00ff41] text-[#0a0a0a] text-[9px] font-bold uppercase tracking-widest px-3 py-0.5">
              Recommended
            </div>
            <p className="text-xs text-[#00ff41] uppercase tracking-wider mb-1">Pro</p>
            <div className="mb-4">
              <span className="text-2xl font-bold text-white">
                {selected === 'monthly' ? '₹199' : '₹1,499'}
              </span>
              <span className="text-zinc-500 text-xs">/{selected === 'monthly' ? 'mo' : 'yr'}</span>
              {selected === 'yearly' && <p className="text-zinc-600 text-[10px] mt-0.5">save 37%</p>}
            </div>
            <ul className="space-y-2">
              {PRO_FEATURES.map(f => (
                <li key={f} className="flex items-start gap-2 text-xs text-[#00ff41]">
                  <Check className="w-3 h-3 mt-0.5 shrink-0" /> {f}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Plan selector */}
        <div className="px-6 py-4 flex gap-2">
          {[
            { id: 'monthly', label: 'Monthly — ₹199/mo' },
            { id: 'yearly',  label: 'Yearly — ₹1,499/yr · save 37%' },
          ].map(p => (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              className={`flex-1 py-2 text-[10px] uppercase tracking-wider border transition-all ${
                selected === p.id
                  ? 'border-[#00ff41] text-[#00ff41] bg-[#00ff41]/10'
                  : 'border-zinc-800 text-zinc-600 hover:border-zinc-600'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* CTA */}
        <div className="px-6 pb-6">
          {error && (
            <p className="text-[#ff6666] text-[10px] uppercase tracking-wider mb-3">{error}</p>
          )}
          <button
            onClick={handleUpgrade}
            disabled={loading}
            className="flex items-center justify-center gap-2 w-full py-3 bg-[#00ff41] hover:bg-[#00cc33] disabled:bg-zinc-800 disabled:text-zinc-600 text-[#0a0a0a] font-bold text-xs uppercase tracking-widest transition-all shadow-[0_0_20px_rgba(0,255,65,0.4)]"
          >
            {loading
              ? <Loader className="w-3.5 h-3.5 animate-spin" />
              : <Zap className="w-3.5 h-3.5" />
            }
            {loading
              ? 'Opening checkout…'
              : `Upgrade to Pro — ${selected === 'monthly' ? '₹199/mo' : '₹1,499/yr'}`
            }
          </button>
          <p className="text-zinc-700 text-[10px] uppercase tracking-wider text-center mt-3">
            Cancel anytime · Secured by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}

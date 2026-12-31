import React, { useState, useMemo, useEffect } from 'react';
import {
  Coins, DollarSign, Gem, Swords, Clock, Sparkles, Package,
  ScrollText, Zap, Wheat, Trees, HeartPulse, IdCard,
} from 'lucide-react';
import { goldTopupSchemes } from '../data/goldTopupData';
import '../index.css';

const PACKS = [
  { price: 99.99, gold: 21000, label: '$99.99' },
  { price: 49.99, gold: 9000, label: '$49.99' },
  { price: 19.99, gold: 3400, label: '$19.99' },
  { price: 9.99, gold: 1600, label: '$9.99' },
  { price: 4.99, gold: 700, label: '$4.99' },
  { price: 0.99, gold: 100, label: '$0.99' },
];

const calcOptimalPacks = (neededGold) => {
  if (neededGold <= 0) return { totalUsd: 0, counts: [] };
  let rem = neededGold;
  const counts = [];
  let totalUsd = 0;
  for (let i = 0; i < PACKS.length; i++) {
    const p = PACKS[i];
    const cnt = Math.floor(rem / p.gold);
    if (cnt > 0) {
      counts.push({ ...p, count: cnt });
      totalUsd += cnt * p.price;
      rem -= cnt * p.gold;
    }
  }
  if (rem > 0) {
    const smallest = PACKS[PACKS.length - 1];
    const extra = Math.ceil(rem / smallest.gold);
    const existing = counts.find((c) => c.price === smallest.price);
    if (existing) existing.count += extra;
    else counts.push({ ...smallest, count: extra });
    totalUsd += extra * smallest.price;
  }
  return { totalUsd, counts };
};

const getRewardIcon = (text) => {
  const t = text.toLowerCase();
  if (t.includes('coin')) return <Coins size={15} color="#fbbf24" />;
  if (t.includes('gem')) return <Gem size={15} color="#22d3ee" />;
  if (t.includes('glory')) return <Swords size={15} color="#f59e0b" />;
  if (t.includes('healing')) return <HeartPulse size={15} color="#f87171" />;
  if (t.includes('speedup')) return <Clock size={15} color="#a78bfa" />;
  if (t.includes('recruitment')) return <IdCard size={15} color="#fbbf24" />;
  if (t.includes('shard') || t.includes('warbook')) return <ScrollText size={15} color="#38bdf8" />;
  if (t.includes('stamina')) return <Zap size={15} color="#facc15" />;
  if (t.includes('food')) return <Wheat size={15} color="#eab308" />;
  if (t.includes('wood')) return <Trees size={15} color="#10b981" />;
  if (t.includes('lion') || t.includes('exp')) return <Sparkles size={15} color="#f472b6" />;
  return <Package size={15} color="#10b981" />;
};

const getOptionLabel = (text, idx) => {
  const t = text.toLowerCase();
  if (t.includes('coin') || t.includes('gem bag')) return 'Coins & Gems';
  if (t.includes('glory')) return 'Glory Badges';
  if (t.includes('recruitment')) return 'Cards';
  if (t.includes('lion') || t.includes('shard') || t.includes('warbook')) return 'Lion / Shards';
  return `Option ${idx + 1}`;
};

const GoldTopupPage = () => {
  useEffect(() => {
    document.body.style.backgroundImage = `
      linear-gradient(to bottom, rgba(8,11,20,0.55) 0%, rgba(8,11,20,0.75) 55%, rgba(8,11,20,0.94) 100%),
      url('/gold_topup_banner.jpg')
    `;
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundPosition = 'center top';
    document.body.style.backgroundAttachment = 'fixed';
    return () => {
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
      document.body.style.backgroundPosition = '';
      document.body.style.backgroundAttachment = '';
    };
  }, []);

  const [kingdomMode, setKingdomMode] = useState('112'); // '112' Old Kingdom (default), '111' New Kingdom
  const [currentGold, setCurrentGold] = useState('');
  const [targetGold, setTargetGold] = useState('1050000');
  const [activeOptByTier, setActiveOptByTier] = useState({});

  const tiers = goldTopupSchemes[kingdomMode] || [];
  const neededGold = Math.max(0, (Number(targetGold) || 0) - (Number(currentGold) || 0));
  const packPlan = useMemo(() => calcOptimalPacks(neededGold), [neededGold]);

  const cumulativeRewards = useMemo(() => {
    const curr = Number(currentGold) || 0;
    const targ = Number(targetGold) || 0;
    const totals = {};
    tiers.forEach((t) => {
      if (t.gold > curr && t.gold <= targ) {
        const optIdx = activeOptByTier[t.gold] ?? 0;
        const str = t.rewards[optIdx] || t.rewards[0] || '';
        str.split(',').forEach((raw) => {
          const item = raw.trim();
          if (!item) return;
          const m = item.match(/^(.*?)\s*x\s*([\d,]+)$/i);
          if (m) {
            const name = m[1].trim();
            const qty = Number(m[2].replace(/,/g, '')) || 0;
            totals[name] = (totals[name] || 0) + qty;
          } else {
            totals[item] = (totals[item] || 0) + 1;
          }
        });
      }
    });
    return totals;
  }, [tiers, currentGold, targetGold, activeOptByTier]);

  return (
    <div className="calc-page fade-in-up gold-topup-page" style={{ maxWidth: '1320px', margin: '0 auto', paddingTop: '4.5rem', paddingBottom: '4rem' }}>
      <style>{`
        .gt-tile .gt-tip {
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.12s ease;
        }
        @keyframes gtFloatGold {
          0% {
            transform: translateY(105vh) rotate(0deg) scale(0.8);
            opacity: 0;
          }
          12% {
            opacity: 0.25;
          }
          85% {
            opacity: 0.18;
          }
          100% {
            transform: translateY(-10vh) rotate(360deg) scale(1.1);
            opacity: 0;
          }
        }
        .gt-gold-particle {
          position: fixed;
          top: 0;
          opacity: 0;
          pointer-events: none;
          z-index: 1;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 30%, #fef08a, #f59e0b 65%, #b45309 100%);
          box-shadow: 0 0 6px rgba(251, 191, 36, 0.45);
          animation: gtFloatGold linear infinite;
        }
        .gt-tile {
          transition: transform 0.18s ease, box-shadow 0.18s ease, border-color 0.18s ease;
        }
        .gt-tile:hover {
          transform: translateY(-2px) scale(1.03);
          box-shadow: 0 4px 14px rgba(251, 191, 36, 0.22);
          border-color: rgba(251, 191, 36, 0.45) !important;
        }
        .gt-tile:hover .gt-tip {
          opacity: 1;
        }
        .gold-topup-page main > div > div {
          transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
        }
        .gold-topup-page main > div > div:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(251, 191, 36, 0.14);
        }
        @media (max-width: 768px) {
          .gold-topup-page .field-input,
          .gold-topup-page .field-select {
            font-size: 1.08rem !important;
          }
          .gold-topup-page label {
            font-size: 0.9rem !important;
          }
          .gold-topup-page aside,
          .gold-topup-page aside span,
          .gold-topup-page main {
            font-size: 1.08rem !important;
          }
          .gold-topup-page main {
            background: rgba(6, 8, 20, 0.85) !important;
          }
        }
      `}</style>
      {/* Floating Gold Coins / Sparkles */}
      {[
        { left: '6%', size: 9, dur: '13s', delay: '0s' },
        { left: '14%', size: 6, dur: '16s', delay: '2s' },
        { left: '23%', size: 11, dur: '14s', delay: '4s' },
        { left: '34%', size: 7, dur: '18s', delay: '1s' },
        { left: '45%', size: 9, dur: '15s', delay: '5s' },
        { left: '56%', size: 6, dur: '17s', delay: '3s' },
        { left: '67%', size: 10, dur: '13.5s', delay: '6s' },
        { left: '76%', size: 8, dur: '15.5s', delay: '0.5s' },
        { left: '85%', size: 9, dur: '14.5s', delay: '2.5s' },
        { left: '93%', size: 7, dur: '16.5s', delay: '4.5s' },
      ].map((p, i) => (
        <div
          key={i}
          className="gt-gold-particle"
          style={{
            left: p.left,
            width: `${p.size}px`,
            height: `${p.size}px`,
            animationDuration: p.dur,
            animationDelay: p.delay,
          }}
        />
      ))}
      <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
        {/* Left: Pack Cost Calculator */}
        <aside className="card" style={{ flex: '1 1 320px', padding: '1.5rem', background: 'rgba(6, 8, 20, 0.42)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '14px', position: 'sticky', top: '80px' }}>
          <div style={{ fontSize: '1.08rem', fontWeight: 700, color: '#fbbf24', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <Coins size={19} /> Gold Top-Up Event
          </div>

          <div style={{ marginBottom: '0.85rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Current Gold Topped Up
            </label>
            <input
              type="number"
              min="0"
              className="field-input"
              placeholder="0"
              value={currentGold}
              onChange={(e) => setCurrentGold(e.target.value)}
              style={{ margin: 0, padding: '0.6rem 0.85rem' }}
            />
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
              Target Cumulative Gold
            </label>
            <select
              className="field-select"
              value={targetGold}
              onChange={(e) => setTargetGold(e.target.value)}
              style={{ margin: 0, padding: '0.6rem 0.85rem' }}
            >
              {tiers.map((t) => (
                <option key={t.gold} value={String(t.gold)}>
                  {t.gold.toLocaleString()} Gold (Worth ${t.worthUsd.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.12)', border: '1px solid rgba(16, 185, 129, 0.35)', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.98rem', color: '#cbd5e1', marginBottom: '0.35rem' }}>
              <span>Gold Needed:</span>
              <b style={{ color: '#22d3ee' }}>{neededGold.toLocaleString()}</b>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.18rem', color: '#f8fafc' }}>
              <span>Est. Total Cost:</span>
              <b style={{ color: '#10b981' }}>${packPlan.totalUsd.toFixed(2)}</b>
            </div>
          </div>

          {packPlan.counts.length > 0 && (
            <div style={{ marginBottom: '1rem' }}>
              <div style={{ fontSize: '0.78rem', color: '#94a3b8', textTransform: 'uppercase', marginBottom: '0.4rem', fontWeight: 700 }}>
                Optimal Packs
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.94rem' }}>
                {packPlan.counts.map((c) => (
                  <div key={c.price} style={{ display: 'flex', justifyContent: 'space-between', color: '#e2e8f0' }}>
                    <span>{c.label} ({c.gold.toLocaleString()} gold)</span>
                    <b style={{ color: '#fbbf24' }}>×{c.count}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          {Object.keys(cumulativeRewards).length > 0 && (
            <div style={{ marginBottom: '1rem', paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
              <div style={{ fontSize: '0.78rem', color: '#22d3ee', textTransform: 'uppercase', marginBottom: '0.45rem', fontWeight: 700 }}>
                Cumulative Rewards ({(Number(currentGold) || 0).toLocaleString()} → {(Number(targetGold) || 0).toLocaleString()})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.82rem', maxHeight: '220px', overflowY: 'auto', paddingRight: '4px' }}>
                {Object.entries(cumulativeRewards)
                  .sort(([a], [b]) => {
                    const rank = (n) => {
                      const l = n.toLowerCase();
                      if (l.includes('lion') && l.includes('shard')) return 0;
                      if (l.includes('recruitment card')) return 1;
                      if (l.includes('coin')) return 2;
                      if (l.includes('gem bag')) return 3;
                      if (l.includes('speedup')) return 4;
                      return 5;
                    };
                    return rank(a) - rank(b);
                  })
                  .map(([name, qty]) => (
                  <div key={name} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: '#e2e8f0' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                      {getRewardIcon(name)} {name}
                    </span>
                    <b style={{ color: '#10b981' }}>×{qty.toLocaleString()}</b>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ paddingTop: '0.85rem', borderTop: '1px solid rgba(255,255,255,0.1)', fontSize: '0.88rem', color: '#94a3b8' }}>
            <div style={{ fontWeight: 700, marginBottom: '0.35rem', color: '#cbd5e1' }}>Base Gold Rates:</div>
            {PACKS.map((p) => (
              <div key={p.price} style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>{p.label} ({p.gold.toLocaleString()})</span>
                <span>${((p.price / p.gold) * 1000).toFixed(2)} / 1k</span>
              </div>
            ))}
          </div>
        </aside>

        {/* Right: Cumulative Tiers Cards */}
        <main className="card" style={{ flex: '3 1 640px', padding: '1.5rem', background: 'rgba(6, 8, 20, 0.42)', backdropFilter: 'blur(8px)', WebkitBackdropFilter: 'blur(8px)', border: '1px solid rgba(255,255,255,0.14)', borderRadius: '14px' }}>
          <div style={{ fontSize: '0.88rem', color: '#94a3b8', marginBottom: '1rem' }}>
            Click any tier card to set it as your <b>Target Cumulative Gold</b>.
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {tiers.map((t) => {
              const isTarget = Number(targetGold) === t.gold;
              const est = calcOptimalPacks(t.gold).totalUsd;
              const activeOptIdx = activeOptByTier[t.gold] ?? 0;
              const activeRewardStr = t.rewards[activeOptIdx] || t.rewards[0] || '';
              const items = activeRewardStr.split(',').map((s) => s.trim()).filter(Boolean);
              return (
                <div
                  key={t.gold}
                  onClick={() => setTargetGold(String(t.gold))}
                  style={{
                    cursor: 'pointer',
                    padding: '1rem 1.15rem',
                    borderRadius: '10px',
                    background: isTarget ? 'rgba(251, 191, 36, 0.12)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${isTarget ? '#fbbf24' : 'rgba(255,255,255,0.1)'}`,
                    transition: 'all 0.15s ease',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.65rem' }}>
                    <span style={{ fontSize: '1.08rem', fontWeight: 700, color: '#fbbf24' }}>
                      {t.gold.toLocaleString()} Gold
                    </span>
                    <div style={{ display: 'flex', gap: '0.65rem', alignItems: 'center', fontSize: '0.84rem' }}>
                      <span style={{ color: '#10b981', fontWeight: 700 }}>Est. Cost: ${est.toFixed(0)}</span>
                      <span
                        style={{
                          padding: '0.2rem 0.65rem',
                          borderRadius: '6px',
                          background: 'linear-gradient(135deg, #dc2626, #991b1b)',
                          border: '1px solid rgba(248, 113, 113, 0.55)',
                          color: '#fff',
                          fontWeight: 800,
                          fontSize: '0.78rem',
                          boxShadow: '0 2px 10px rgba(220, 38, 38, 0.4)',
                        }}
                      >
                        Worth ${t.worthUsd.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {t.rewards.length > 1 && (
                    <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.65rem' }}>
                      {t.rewards.map((r, idx) => {
                        const on = activeOptIdx === idx;
                        return (
                          <button
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveOptByTier((prev) => ({ ...prev, [t.gold]: idx }));
                            }}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: '0.35rem',
                              padding: '0.32rem 0.7rem',
                              borderRadius: '999px',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              cursor: 'pointer',
                              background: on ? 'rgba(251, 191, 36, 0.18)' : 'rgba(255,255,255,0.05)',
                              border: `1px solid ${on ? '#fbbf24' : 'rgba(255,255,255,0.14)'}`,
                              color: on ? '#fbbf24' : '#9ca3af',
                            }}
                          >
                            {getRewardIcon(r)} {getOptionLabel(r, idx)}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                    {items.map((item, i) => (
                      <span
                        key={i}
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '0.4rem',
                          padding: '0.35rem 0.7rem',
                          borderRadius: '8px',
                          background: 'rgba(6, 8, 20, 0.75)',
                          border: '1px solid rgba(255,255,255,0.12)',
                          fontSize: '0.92rem',
                          color: '#e2e8f0',
                        }}
                      >
                        {getRewardIcon(item)} {item}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </main>
      </div>
    </div>
  );
};

export default GoldTopupPage;

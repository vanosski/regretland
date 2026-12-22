import React, { useState, useEffect, useMemo } from 'react';
import { Snowflake, CheckCircle2, Circle } from 'lucide-react';
import {
  TASKS,
  MILESTONES,
  RES_NODES,
  DAYS,
  UNIQUE_SCORES,
  getTaskPts,
} from '../data/christmasData';
import '../index.css';

const GOLD = '#fbbf24';
const EMERALD = '#10b981';
const CRIMSON = '#ef4444';
const CYAN = '#22d3ee';

const panelStyle = {
  padding: '1.75rem',
  background: 'rgba(6, 8, 20, 0.42)',
  backdropFilter: 'blur(8px)',
  WebkitBackdropFilter: 'blur(8px)',
  borderRadius: '14px',
  border: '1px solid rgba(224, 242, 254, 0.22)',
  boxShadow: '0 8px 32px rgba(0,0,0,0.72), inset 0 1px 0 rgba(255,255,255,0.12)',
  position: 'relative',
  overflow: 'hidden',
};

const SNOWFLAKES = Array.from({ length: 24 }, (_, i) => ({
  id: i,
  left: `${(i * 4.3 + (i % 3) * 2) % 100}%`,
  size: 4 + (i % 4) * 2,
  duration: 8 + (i % 5) * 2.5,
  delay: -(i * 0.7),
  opacity: 0.25 + (i % 4) * 0.15,
}));

const readStorage = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

const ChristmasPage = () => {
  useEffect(() => {
    const updateBg = () => {
      const isWide = window.innerWidth >= 769;
      document.body.style.backgroundImage = `
        linear-gradient(to bottom, rgba(8,11,20,0.42) 0%, rgba(8,11,20,0.65) 55%, rgba(8,11,20,0.88) 100%),
        url('${isWide ? '/christmas_wide.jpg' : '/christmas_side.png'}')
      `;
    };
    updateBg();
    window.addEventListener('resize', updateBg);
    document.body.style.backgroundSize = 'cover';
    document.body.style.backgroundRepeat = 'no-repeat';
    document.body.style.backgroundColor = '#06080f';
    document.body.style.backgroundPosition = 'center top';
    document.body.style.backgroundAttachment = 'fixed';
    return () => {
      window.removeEventListener('resize', updateBg);
      document.body.style.backgroundImage = '';
      document.body.style.backgroundSize = '';
      document.body.style.backgroundRepeat = '';
      document.body.style.backgroundColor = '';
      document.body.style.backgroundPosition = '';
      document.body.style.backgroundAttachment = '';
    };
  }, []);

  const [target, setTarget] = useState(UNIQUE_SCORES[UNIQUE_SCORES.length - 1]);
  const [activeTab, setActiveTab] = useState(`day_${DAYS[0]}`);
  const [checked, setChecked] = useState(() => readStorage('coe_xmas_planner_checked', {}));
  const [gatherWaves, setGatherWaves] = useState(() => readStorage('coe_xmas_gather_waves', [5, 4]));
  const [kdMode, setKdMode] = useState(() => localStorage.getItem('coe_xmas_kd') || '10002');
  const [gatherSessions, setGatherSessions] = useState(() =>
    Number(localStorage.getItem('coe_xmas_gather_sessions') ?? 4)
  );
  const [lionShards, setLionShards] = useState(() =>
    Number(localStorage.getItem('coe_xmas_lion_shards') ?? 0)
  );

  useEffect(() => {
    localStorage.setItem('coe_xmas_planner_checked', JSON.stringify(checked));
  }, [checked]);

  useEffect(() => {
    localStorage.setItem('coe_xmas_gather_waves', JSON.stringify(gatherWaves));
  }, [gatherWaves]);

  useEffect(() => {
    localStorage.setItem('coe_xmas_kd', kdMode);
  }, [kdMode]);

  useEffect(() => {
    localStorage.setItem('coe_xmas_gather_sessions', String(gatherSessions));
  }, [gatherSessions]);

  useEffect(() => {
    localStorage.setItem('coe_xmas_lion_shards', String(lionShards));
  }, [lionShards]);

  const toggleWave = (lv) => {
    setGatherWaves((prev) =>
      prev.includes(lv) ? prev.filter((x) => x !== lv) : [...prev, lv]
    );
  };

  const toggleTask = (t) => {
    if (lionShards > 0 && t.name === 'Lion Shard') return;
    setChecked((prev) => ({ ...prev, [t.id]: !prev[t.id] }));
  };

  const selectAll = () => {
    const next = {};
    TASKS.forEach((t) => {
      next[t.id] = true;
    });
    setChecked(next);
  };

  const clearAll = () => setChecked({});

  const { taskPts, lionPts, gatherPts, totalScore, deficit, monsterPerDay, progress } = useMemo(() => {
    const tPts = TASKS.reduce(
      (sum, t) =>
        sum + (checked[t.id] && !(lionShards > 0 && t.name === 'Lion Shard') ? getTaskPts(t) : 0),
      0
    );
    const lPts = Math.min(200, Math.floor((lionShards || 0) / 8)) * 50;
    const perWave = gatherWaves.reduce((s, lv) => {
      const node = RES_NODES.find((n) => Number(n.id) === lv);
      return s + (node ? node.fixed_pts * 5 : 0);
    }, 0);
    const gPts = perWave * gatherSessions * 7;
    const total = tPts + lPts + gPts;
    const def = Math.max(0, target - total);
    const perDay = Math.ceil(def / 7);
    const pct = target > 0 ? Math.min(100, (total / target) * 100) : 0;
    return {
      taskPts: tPts,
      lionPts: lPts,
      gatherPts: gPts,
      totalScore: total,
      deficit: def,
      monsterPerDay: perDay,
      progress: pct,
    };
  }, [checked, lionShards, gatherWaves, gatherSessions, target]);

  const activeDay = activeTab.startsWith('day_') ? Number(activeTab.replace('day_', '')) : null;
  const dayTasks = activeDay ? TASKS.filter((t) => t.day === activeDay) : [];
  const milestoneList = MILESTONES.filter((m) => String(m.scheme) === kdMode);

  return (
    <div className="calc-page fade-in-up xmas-page" style={{ maxWidth: '1400px', margin: '0 auto', paddingTop: '22rem', paddingBottom: '4rem', position: 'relative' }}>
      <style>{`
        @keyframes xmasSnow {
          0% { transform: translateY(-10vh) translateX(0px); }
          50% { transform: translateY(50vh) translateX(14px); }
          100% { transform: translateY(105vh) translateX(-8px); }
        }
        @keyframes xmasTwinkle {
          0%, 100% { opacity: 0.45; transform: scale(0.92); }
          50% { opacity: 1; transform: scale(1.15); }
        }
        .xmas-panel {
          background: rgba(6, 8, 20, 0.78) !important;
          backdrop-filter: blur(12px) !important;
          -webkit-backdrop-filter: blur(12px) !important;
        }
        @media (max-width: 768px) {
          .xmas-page { padding-top: 28rem !important; }
        }
        @media (min-width: 769px) {
          .xmas-panel {
            background: rgba(6, 8, 20, 0.68) !important;
            backdrop-filter: blur(10px) !important;
            -webkit-backdrop-filter: blur(10px) !important;
          }
        }
      `}</style>

      {/* Falling Snow */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0, overflow: 'hidden' }}>
        {SNOWFLAKES.map((f) => (
          <div
            key={f.id}
            style={{
              position: 'absolute',
              top: '-10px',
              left: f.left,
              width: `${f.size}px`,
              height: `${f.size}px`,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #ffffff 0%, rgba(224,242,254,0.3) 70%, transparent 100%)',
              opacity: f.opacity,
              animation: `xmasSnow ${f.duration}s linear ${f.delay}s infinite`,
            }}
          />
        ))}
      </div>

      <div style={{ display: 'flex', gap: '2.5rem', flexWrap: 'wrap', alignItems: 'flex-start', position: 'relative', zIndex: 1 }}>
        {/* Left Sticky Dashboard */}
        <aside className="card planner-panel xmas-panel" style={{ ...panelStyle, flex: '1 1 340px', position: 'sticky', top: '80px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.15rem', fontWeight: 700, color: '#f8fafc' }}>
              <Snowflake size={20} color={CYAN} /> Christmas Planner
            </div>
            <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>2025</span>
          </div>
          <div style={{ marginBottom: '1.25rem' }}>
            <label
              style={{
                display: 'block',
                color: '#9ca3af',
                marginBottom: '0.45rem',
                fontSize: '0.8rem',
                fontWeight: 600,
                textTransform: 'uppercase',
              }}
            >
              Target Milestone
            </label>
            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              <div className="glass-select-container" style={{ margin: 0, flex: 1 }}>
                <select
                  className="glass-select"
                  value={target}
                  onChange={(e) => setTarget(Number(e.target.value))}
                  style={{ width: '100%', padding: '0.65rem 1rem' }}
                >
                  {UNIQUE_SCORES.map((sc) => (
                    <option key={sc} value={sc}>
                      {sc.toLocaleString()} POINTS
                    </option>
                  ))}
                </select>
              </div>
              <button
                onClick={clearAll}
                style={{
                  padding: '0.65rem 0.95rem',
                  borderRadius: '10px',
                  fontSize: '0.82rem',
                  fontWeight: 600,
                  cursor: 'pointer',
                  background: 'rgba(239, 68, 68, 0.14)',
                  border: '1px solid rgba(239, 68, 68, 0.4)',
                  color: CRIMSON,
                  whiteSpace: 'nowrap',
                }}
              >
                Clear All
              </button>
            </div>
          </div>

          {/* Lion Shards */}
          <div style={{ marginBottom: '0.9rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.65rem' }}>
              <span
                title="8 shards = 1 Box (50 pts), max 1,600"
                style={{ fontSize: '1.04rem', color: '#f1f5f9', fontWeight: 600, whiteSpace: 'nowrap', cursor: 'help', borderBottom: '1px dotted rgba(255,255,255,0.35)' }}
              >
                Lion Shards
              </span>
              <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="number"
                  min="0"
                  className="mini-input"
                  value={lionShards || ''}
                  placeholder="0"
                  onChange={(e) => setLionShards(Math.max(0, Number(e.target.value) || 0))}
                  style={{ width: '82px', padding: '0.35rem 0.55rem' }}
                />
                <span style={{ fontSize: '0.88rem', color: GOLD, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  +{lionPts.toLocaleString()} pts
                </span>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.85rem 1rem',
                background: 'rgba(6, 8, 20, 0.72)',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              <span style={{ color: '#e2e8f0', fontSize: '1.05rem', fontWeight: 600 }}>Tasks + Lion Shards</span>
              <span style={{ color: CYAN, fontSize: '1.35rem', fontWeight: 700 }}>
                +{(taskPts + lionPts).toLocaleString()} pts
              </span>
            </div>
          </div>

          {/* Gathering */}
          <div style={{ marginBottom: '0.9rem', paddingTop: '0.9rem', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', gap: '0.5rem' }}>
              <span
                title="Pick gift levels to gather per session (5 marches each, resets every 2h)"
                style={{
                  color: '#e2e8f0',
                  fontSize: '0.96rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  cursor: 'help',
                  borderBottom: '1px dotted rgba(255,255,255,0.35)',
                }}
              >
                Gathering (2h × 7d)
              </span>
              <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
                <span style={{ fontSize: '0.88rem', color: '#f1f5f9', whiteSpace: 'nowrap' }}>Sessions/Day:</span>
                <input
                  type="number"
                  min="0"
                  max="12"
                  className="mini-input"
                  value={gatherSessions}
                  onChange={(e) => setGatherSessions(Math.max(0, Math.min(12, Number(e.target.value) || 0)))}
                  style={{ width: '64px', padding: '0.35rem 0.5rem' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', marginBottom: '0.75rem' }}>
              {RES_NODES.map((n) => {
                const lv = Number(n.id);
                const on = gatherWaves.includes(lv);
                return (
                  <button
                    key={n.id}
                    onClick={() => toggleWave(lv)}
                    style={{
                      padding: '0.4rem 0.78rem',
                      borderRadius: '999px',
                      fontSize: '0.88rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                      background: on ? 'rgba(251, 191, 36, 0.14)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${on ? GOLD : 'rgba(255,255,255,0.16)'}`,
                      color: on ? GOLD : '#9ca3af',
                    }}
                  >
                    Lv{lv} (+{n.fixed_pts * 5})
                  </button>
                );
              })}
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.85rem 1rem',
                background: 'rgba(6, 8, 20, 0.72)',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              <span style={{ color: '#e2e8f0', fontSize: '1.05rem', fontWeight: 600 }}>Gathering Points (7d)</span>
              <span style={{ color: EMERALD, fontSize: '1.35rem', fontWeight: 700 }}>
                +{gatherPts.toLocaleString()} pts
              </span>
            </div>
          </div>

          {/* Deficit & Progress */}
          <div style={{ paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.85rem 1rem',
                background: 'rgba(6, 8, 20, 0.72)',
                borderRadius: '8px',
                border: '1px solid rgba(255,255,255,0.14)',
              }}
            >
              <div>
                <div style={{ color: '#e2e8f0', fontSize: '1.05rem', fontWeight: 600 }}>Deficit (Monsters)</div>
                <div style={{ color: '#94a3b8', fontSize: '0.86rem' }}>Remaining pts from monster kills</div>
              </div>
              <span style={{ color: GOLD, fontSize: '1.35rem', fontWeight: 700 }}>
                {deficit.toLocaleString()} pts
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.95rem 1rem',
                background: 'linear-gradient(135deg, rgba(239, 68, 68, 0.2), rgba(16, 185, 129, 0.14))',
                borderRadius: '8px',
                border: '1px solid rgba(251, 191, 36, 0.45)',
              }}
            >
              <span style={{ color: '#f3f4f6', fontSize: '1.05rem', fontWeight: 600 }}>Monster Pts / Day (7d)</span>
              <span style={{ color: GOLD, fontSize: '1.4rem', fontWeight: 800 }}>
                {monsterPerDay.toLocaleString()} / day
              </span>
            </div>

            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.4rem', color: '#cbd5e1', fontSize: '0.96rem', fontWeight: 600 }}>
                <span>Progress ({totalScore.toLocaleString()} / {target.toLocaleString()})</span>
                <span>{progress.toFixed(1)}%</span>
              </div>
              <div style={{ height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: totalScore >= target ? EMERALD : `linear-gradient(90deg, ${CRIMSON}, ${GOLD}, ${EMERALD})`,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Right Main Area */}
        <main className="card planner-panel xmas-panel" style={{ ...panelStyle, flex: '3 1 600px', minHeight: '600px' }}>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '1rem' }}>
            {DAYS.map((d) => {
              const isOn = activeTab === `day_${d}`;
              return (
                <button
                  key={d}
                  onClick={() => setActiveTab(`day_${d}`)}
                  style={{
                    padding: '0.5rem 1rem',
                    borderRadius: '999px',
                    fontSize: '0.85rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    background: isOn ? 'rgba(251, 191, 36, 0.14)' : 'rgba(255,255,255,0.04)',
                    border: `1px solid ${isOn ? GOLD : 'rgba(255,255,255,0.14)'}`,
                    color: isOn ? GOLD : '#9ca3af',
                  }}
                >
                  DAY {d}
                </button>
              );
            })}
            <button
              onClick={() => setActiveTab('milestones')}
              style={{
                padding: '0.5rem 1rem',
                borderRadius: '999px',
                fontSize: '0.85rem',
                fontWeight: 700,
                cursor: 'pointer',
                background: activeTab === 'milestones' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(255,255,255,0.04)',
                border: `1px solid ${activeTab === 'milestones' ? EMERALD : 'rgba(255,255,255,0.14)'}`,
                color: activeTab === 'milestones' ? EMERALD : '#9ca3af',
              }}
            >
              MILESTONES
            </button>
          </div>

          {activeTab === 'milestones' ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
                <button
                  onClick={() => setKdMode('10001')}
                  style={{
                    padding: '0.45rem 0.9rem',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: kdMode === '10001' ? 'rgba(34, 211, 238, 0.14)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${kdMode === '10001' ? CYAN : 'rgba(255,255,255,0.16)'}`,
                    color: kdMode === '10001' ? CYAN : '#9ca3af',
                  }}
                >
                  New Kingdom
                </button>
                <button
                  onClick={() => setKdMode('10002')}
                  style={{
                    padding: '0.45rem 0.9rem',
                    borderRadius: '999px',
                    fontSize: '0.82rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    background: kdMode === '10002' ? 'rgba(251, 191, 36, 0.14)' : 'rgba(255,255,255,0.05)',
                    border: `1px solid ${kdMode === '10002' ? GOLD : 'rgba(255,255,255,0.16)'}`,
                    color: kdMode === '10002' ? GOLD : '#9ca3af',
                  }}
                >
                  Old Kingdom
                </button>
              </div>

              {milestoneList.map((m) => (
                <div
                  key={`${m.scheme}-${m.score}`}
                  style={{
                    padding: '1rem 1.25rem',
                    borderRadius: '10px',
                    border: '1px solid rgba(251, 191, 36, 0.25)',
                    background: 'rgba(255,255,255,0.03)',
                  }}
                >
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: '#f3f4f6', marginBottom: '0.5rem' }}>
                    {m.score.toLocaleString()} Points
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    {m.rewards.map((r) => (
                      <span
                        key={r.name}
                        style={{
                          background: 'rgba(255,255,255,0.06)',
                          border: '1px solid rgba(16, 185, 129, 0.35)',
                          padding: '0.2rem 0.65rem',
                          borderRadius: '999px',
                          fontSize: '0.78rem',
                          color: '#e5e7eb',
                        }}
                      >
                        {r.name} <b style={{ color: GOLD }}>x{r.num.toLocaleString()}</b>
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {dayTasks.map((t) => {
                const locked = lionShards > 0 && t.name === 'Lion Shard';
                const isDone = !locked && !!checked[t.id];
                return (
                  <div
                    key={t.id}
                    onClick={() => toggleTask(t)}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '1rem',
                      padding: '0.9rem 1.1rem',
                      borderRadius: '10px',
                      border: `1px solid ${isDone ? GOLD : 'rgba(251, 191, 36, 0.25)'}`,
                      background: isDone ? 'rgba(251, 191, 36, 0.14)' : 'rgba(6, 8, 20, 0.65)',
                      cursor: locked ? 'not-allowed' : 'pointer',
                      opacity: locked ? 0.55 : 1,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.85rem' }}>
                      <div style={{ color: isDone ? GOLD : '#94a3b8', display: 'flex' }}>
                        {isDone ? <CheckCircle2 size={20} /> : <Circle size={20} />}
                      </div>
                      <div>
                        <div style={{ fontSize: '1.02rem', fontWeight: 600, color: '#f8fafc' }}>{t.name}</div>
                        {locked && (
                          <div style={{ fontSize: '0.84rem', color: '#cbd5e1', marginTop: '2px' }}>
                            (Calculated by amount of Lion Shards you entered)
                          </div>
                        )}
                      </div>
                    </div>
                    <div style={{ fontSize: '0.95rem', fontWeight: 700, color: CYAN, whiteSpace: 'nowrap' }}>
                      {t.limit ? `+${t.limit} ${t.item} (+${getTaskPts(t)} pts)` : 'Unlimited'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ChristmasPage;

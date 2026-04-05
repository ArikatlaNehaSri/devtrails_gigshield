import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';

const PLAN_COLORS = { basic:'#22c55e', plus:'#f59e0b', pro:'#8b5cf6' };
const PLAN_NAMES  = { basic:'Shield Basic', plus:'Shield Plus', pro:'Shield Pro' };
const STATUS_COLOR = { paid:'#22c55e', processing:'#6366f1', approved:'#6366f1', initiated:'#6366f1', fraud_check:'#f97316', rejected:'#ef4444', failed:'#ef4444' };
const TYPE_ICON = { rain:'🌧️', flood:'🌊', heat:'🌡️', aqi:'😷', cyclone:'🌀', hail:'🧊', strike:'🚫', curfew:'🔒', zone:'🚧' };

function StatCard({ icon, label, value, sub, color, pulse }) {
  return (
    <div style={{ background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.08)', borderRadius:18, padding:'20px 22px', position:'relative', overflow:'hidden' }}>
      {pulse && <span style={{ position:'absolute', top:14, right:14, width:8, height:8, borderRadius:'50%', background:color, boxShadow:`0 0 0 3px ${color}44`, animation:'pulse 2s infinite' }}/>}
      <div style={{ fontSize:28, marginBottom:10 }}>{icon}</div>
      <div style={{ fontSize:26, fontWeight:900, color, fontFamily:"'Syne',sans-serif", letterSpacing:-1 }}>{value}</div>
      <div style={{ fontSize:13, color:'#94a3b8', marginTop:3 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:'#475569', marginTop:3 }}>{sub}</div>}
    </div>
  );
}

function WeatherCard({ city }) {
  const [data, setData] = useState(null);
  useEffect(() => {
    api.get(`/weather/${city}`).then(r => setData(r.data)).catch(() => {});
  }, [city]);

  if (!data?.weather) return null;
  const w = data.weather;
  const a = data.aqi;
  const aqiColor = !a ? '#94a3b8' : a.aqi > 300 ? '#ef4444' : a.aqi > 200 ? '#f59e0b' : '#22c55e';

  return (
    <div style={{ background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:14, padding:'14px 16px' }}>
      <div style={{ fontWeight:700, fontSize:13, marginBottom:8 }}>🌍 Live {city} Conditions</div>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
        {[
          ['🌡️ Temperature', `${w.temp?.toFixed(1)}°C`],
          ['💧 Humidity',    `${w.humidity}%`],
          ['🌬️ Wind',        `${Math.round(w.windSpeed)} km/h`],
          ['🌧️ Rainfall',    `${w.rainfall_1h || 0} mm/hr`],
        ].map(([k,v]) => (
          <div key={k} style={{ background:'rgba(255,255,255,.03)', borderRadius:8, padding:'8px 10px' }}>
            <div style={{ fontSize:10, color:'#64748b' }}>{k}</div>
            <div style={{ fontSize:13, fontWeight:700, marginTop:2 }}>{v}</div>
          </div>
        ))}
      </div>
      {a && (
        <div style={{ marginTop:8, padding:'8px 12px', background: a.aqi>300 ? 'rgba(239,68,68,.08)' : 'rgba(34,197,94,.06)', border:`1px solid ${aqiColor}28`, borderRadius:8, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
          <span style={{ fontSize:12, color:'#94a3b8' }}>😷 Air Quality</span>
          <span style={{ fontSize:13, fontWeight:800, color:aqiColor }}>AQI {a.aqi} — {a.category}</span>
        </div>
      )}
      {(w.temp >= 43 || w.rainfall_1h >= 35 || (a?.aqi >= 300)) && (
        <div style={{ marginTop:8, padding:'8px 12px', background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.25)', borderRadius:8, fontSize:12, color:'#fca5a5', fontWeight:600 }}>
          ⚡ Disruption threshold exceeded — auto-claim may be initiated
        </div>
      )}
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [claims,  setClaims]  = useState([]);
  const [policy,  setPolicy]  = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/claims/my').then(r => setClaims(r.data.claims || [])),
      api.get('/policy/my').then(r => setPolicy(r.data.policy)),
    ]).finally(() => setLoading(false));
  }, []);

  const paidTotal  = claims.filter(c => c.status === 'paid').reduce((s,c) => s + c.payoutAmount, 0);
  const planColor  = PLAN_COLORS[user?.plan] || '#6366f1';
  const recentClaims = claims.slice(0, 5);

  if (loading) return <PageLoader />;

  return (
    <div style={{ minHeight:'100vh', background:'#050914', position:'relative', overflow:'hidden' }}>
      <Orbs />
      <div style={{ maxWidth:1200, margin:'0 auto', padding:'32px 24px', position:'relative', zIndex:1 }}>

        {/* Hero greeting */}
        <div className="fadeUp" style={{ marginBottom:32 }}>
          <div style={{ display:'flex', alignItems:'center', gap:16, marginBottom:8 }}>
            <div style={{ width:52, height:52, borderRadius:14, background:`linear-gradient(135deg,${planColor}44,${planColor}22)`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:26, border:`1px solid ${planColor}44` }}>🛵</div>
            <div>
              <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, letterSpacing:-0.5 }}>
                Welcome back, <span style={{ color:'#a855f7' }}>{user?.name?.split(' ')[0]}</span> 👋
              </h1>
              <p style={{ color:'#64748b', fontSize:13, marginTop:2 }}>{user?.platform} · {user?.city} · {user?.zone}</p>
            </div>
          </div>

          {/* Policy status banner */}
          {policy ? (
            <div style={{ padding:'12px 20px', background:`linear-gradient(135deg,${planColor}15,${planColor}08)`, border:`1px solid ${planColor}30`, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'space-between', flexWrap:'wrap', gap:10 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ width:8, height:8, borderRadius:'50%', background:'#22c55e', boxShadow:'0 0 6px #22c55e', animation:'pulse 2s infinite', display:'inline-block' }}/>
                <span style={{ fontWeight:700, fontSize:13 }}>
                  <span style={{ color:planColor }}>{PLAN_NAMES[user?.plan]}</span> · {policy.policyId}
                </span>
              </div>
              <div style={{ display:'flex', gap:16, fontSize:12, color:'#94a3b8' }}>
                <span>Max payout: <strong style={{ color:'#f1f5f9' }}>₹{policy.maxWeeklyPayout}/wk</strong></span>
                <span>Next premium: <strong style={{ color:'#f1f5f9' }}>{new Date(policy.nextPremiumDue).toLocaleDateString('en-IN')}</strong></span>
              </div>
            </div>
          ) : (
            <div style={{ padding:'12px 20px', background:'rgba(239,68,68,.08)', border:'1px solid rgba(239,68,68,.2)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <span style={{ fontSize:13, color:'#fca5a5' }}>⚠️ No active policy — your income is not protected</span>
              <Link to="/onboarding" style={{ padding:'6px 16px', background:'rgba(239,68,68,.2)', borderRadius:8, color:'#f87171', fontWeight:700, fontSize:12, textDecoration:'none' }}>Activate Now →</Link>
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:28 }}>
          <StatCard icon="💰" label="Total Claimed"    value={`₹${paidTotal.toLocaleString('en-IN')}`} color="#22c55e" sub="Lifetime payouts received" />
          <StatCard icon="📋" label="Total Claims"     value={claims.length}  color="#6366f1" />
          <StatCard icon="⏳" label="Pending Claims"   value={claims.filter(c=>['initiated','approved','fraud_check','processing'].includes(c.status)).length} color="#f59e0b" pulse />
          <StatCard icon="📊" label="Risk Score"       value={`${user?.riskScore || 0}/100`} color={user?.riskScore>75?'#ef4444':user?.riskScore>50?'#f59e0b':'#22c55e'} sub="AI-calculated profile" />
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:20 }}>
          {/* Recent Claims */}
          <div className="glass fadeUp" style={{ padding:22 }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <h3 style={{ fontWeight:800, fontSize:15, fontFamily:"'Syne',sans-serif" }}>⚡ Recent Claims</h3>
              <Link to="/claims" style={{ fontSize:12, color:'#a78bfa', fontWeight:700, textDecoration:'none' }}>View All →</Link>
            </div>
            {recentClaims.length === 0 ? (
              <div style={{ textAlign:'center', padding:'32px 0', color:'#475569' }}>
                <div style={{ fontSize:36, marginBottom:8 }}>📭</div>
                <div style={{ fontSize:14 }}>No claims yet — you're all clear!</div>
                <div style={{ fontSize:12, marginTop:4, color:'#334155' }}>Claims are auto-triggered when disruptions are detected</div>
              </div>
            ) : recentClaims.map(c => (
              <div key={c._id} style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 0', borderBottom:'1px solid rgba(255,255,255,.05)' }}>
                <div style={{ width:38, height:38, borderRadius:10, background:'rgba(139,92,246,.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>
                  {TYPE_ICON[c.disruptionType] || '⚡'}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontWeight:700, fontSize:13 }}>{c.disruptionValue}</div>
                  <div style={{ fontSize:11, color:'#64748b' }}>{new Date(c.createdAt).toLocaleDateString('en-IN')} · {c.triggerType}</div>
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontWeight:800, fontSize:14, color:'#22c55e', fontFamily:"'Syne',sans-serif" }}>₹{c.payoutAmount}</div>
                  <span style={{ fontSize:10, fontWeight:700, color:STATUS_COLOR[c.status]||'#94a3b8', background:(STATUS_COLOR[c.status]||'#94a3b8')+'22', padding:'2px 8px', borderRadius:99 }}>
                    {c.status.replace('_',' ').toUpperCase()}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Right column */}
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            {/* Live weather */}
            <div className="glass fadeUp">
              <WeatherCard city={user?.city || 'Delhi'} />
            </div>

            {/* How it works */}
            <div className="glass fadeUp" style={{ padding:20 }}>
              <h3 style={{ fontWeight:800, fontSize:14, marginBottom:14, fontFamily:"'Syne',sans-serif" }}>⚡ How Auto-Claims Work</h3>
              {[
                ['🌦️', 'We monitor weather & AQI in your city 24/7'],
                ['📊', 'When thresholds are crossed, a claim is auto-triggered'],
                ['🔍', 'AI fraud check runs instantly'],
                ['💳', 'Payout lands in your UPI within hours'],
              ].map(([icon, text]) => (
                <div key={text} style={{ display:'flex', gap:10, alignItems:'flex-start', marginBottom:10 }}>
                  <span style={{ fontSize:18, flexShrink:0 }}>{icon}</span>
                  <span style={{ fontSize:12, color:'#94a3b8', lineHeight:1.5 }}>{text}</span>
                </div>
              ))}
              <div style={{ marginTop:8, padding:'8px 12px', background:'rgba(139,92,246,.07)', border:'1px solid rgba(139,92,246,.15)', borderRadius:8, fontSize:12, color:'#a78bfa', fontWeight:600 }}>
                🛡️ No manual filing. Fully automatic.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Orbs() {
  return (
    <>
      <div style={{ position:'fixed', top:'-20%', left:'-10%', width:700, height:700, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%)', animation:'float 10s ease-in-out infinite', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', bottom:'-20%', right:'-10%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(168,85,247,.1) 0%,transparent 70%)', animation:'float 13s ease-in-out infinite reverse', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.03) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none', zIndex:0 }}/>
    </>
  );
}

function PageLoader() {
  return (
    <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#050914' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:48, animation:'spin 1.5s linear infinite', display:'inline-block', marginBottom:16 }}>🛡️</div>
        <div style={{ color:'#8b5cf6', fontWeight:700, letterSpacing:2, fontSize:13 }}>LOADING YOUR DASHBOARD…</div>
      </div>
    </div>
  );
}

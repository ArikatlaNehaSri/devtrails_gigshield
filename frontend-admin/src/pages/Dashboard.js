import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const DISRUPTION_TYPES = ['rain','flood','heat','aqi','cyclone','hail','strike','curfew','zone'];
const TYPE_ICON = { rain:'🌧️', flood:'🌊', heat:'🌡️', aqi:'😷', cyclone:'🌀', hail:'🧊', strike:'🚫', curfew:'🔒', zone:'🚧' };
const CITIES = ['Delhi','Mumbai','Chennai','Bangalore','Hyderabad','Kolkata','Ahmedabad'];

function KPI({ icon, label, value, sub, color, pulse }) {
  return (
    <div style={{ background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:16, padding:'18px 20px', position:'relative', overflow:'hidden' }}>
      {pulse && <span style={{ position:'absolute', top:12, right:12, width:8, height:8, borderRadius:'50%', background:color, boxShadow:`0 0 0 3px ${color}44`, animation:'pulse 2s infinite' }}/>}
      <div style={{ position:'absolute', bottom:-20, right:-20, width:80, height:80, borderRadius:'50%', background:`${color}08`, pointerEvents:'none' }}/>
      <div style={{ fontSize:26, marginBottom:10 }}>{icon}</div>
      <div style={{ fontSize:24, fontWeight:900, color, fontFamily:"'Syne',sans-serif", letterSpacing:-1 }}>{value}</div>
      <div style={{ fontSize:12, color:'#64748b', marginTop:3 }}>{label}</div>
      {sub && <div style={{ fontSize:11, color:'#475569', marginTop:2 }}>{sub}</div>}
    </div>
  );
}

function TriggerPanel({ onTriggered }) {
  const [city,     setCity]     = useState('Delhi');
  const [type,     setType]     = useState('aqi');
  const [value,    setValue]    = useState('AQI 320');
  const [severity, setSeverity] = useState('HIGH');
  const [loading,  setLoading]  = useState(false);

  const trigger = async () => {
    setLoading(true);
    try {
      const r = await api.post('/admin/trigger', { city, type, value, severity });
      toast.success(`✅ ${r.data.claimsCount} claim(s) processed for ${city}`);
      onTriggered();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Trigger failed');
    } finally { setLoading(false); }
  };

  const sel = { padding:'9px 12px', background:'#0f172a', border:'1px solid rgba(255,255,255,.1)', borderRadius:8, color:'#e2e8f0', fontSize:13, fontFamily:"'Inter',sans-serif", cursor:'pointer' };

  return (
    <div style={{ background:'rgba(99,102,241,.07)', border:'1px solid rgba(99,102,241,.18)', borderRadius:16, padding:22 }}>
      <div style={{ fontWeight:800, fontSize:15, marginBottom:6, fontFamily:"'Syne',sans-serif" }}>⚡ Manual Disruption Trigger</div>
      <p style={{ fontSize:12, color:'#64748b', marginBottom:18 }}>Manually fire a parametric event — triggers auto-claims & UPI payouts for all eligible workers.</p>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr auto', gap:10, alignItems:'flex-end' }}>
        {[
          ['City', <select value={city} onChange={e=>setCity(e.target.value)} style={sel}>{CITIES.map(c=><option key={c}>{c}</option>)}</select>],
          ['Type', <select value={type} onChange={e=>setType(e.target.value)} style={sel}>{DISRUPTION_TYPES.map(t=><option key={t}>{t}</option>)}</select>],
          ['Value', <input value={value} onChange={e=>setValue(e.target.value)} style={{ ...sel, width:'100%' }}/>],
          ['Severity', <select value={severity} onChange={e=>setSeverity(e.target.value)} style={sel}>{['LOW','MEDIUM','HIGH','CRITICAL'].map(s=><option key={s}>{s}</option>)}</select>],
        ].map(([label, input]) => (
          <div key={label}>
            <label style={{ fontSize:10, color:'#64748b', letterSpacing:1, display:'block', marginBottom:6 }}>{label.toUpperCase()}</label>
            {input}
          </div>
        ))}
        <button onClick={trigger} disabled={loading}
          style={{ padding:'9px 20px', background: loading?'#1e293b':'linear-gradient(135deg,#4f46e5,#6366f1)', border:'none', borderRadius:8, color:'#fff', fontWeight:700, cursor: loading?'not-allowed':'pointer', fontSize:13, whiteSpace:'nowrap', marginTop:16 }}>
          {loading ? '⏳…' : '▶ Fire'}
        </button>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [overview, setOverview] = useState(null);
  const [weekly,   setWeekly]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [tick,     setTick]     = useState(0);

  const fetchData = () => {
    Promise.all([
      api.get('/admin/analytics/overview').then(r => setOverview(r.data.data)),
      api.get('/admin/analytics/weekly').then(r => setWeekly(r.data.data)),
    ]).finally(() => setLoading(false));
  };

  useEffect(() => { fetchData(); }, [tick]);

  const maxVal = Math.max(...weekly.map(d => Math.max(d.premium, d.payout)), 1);

  if (loading) return <PageLoader />;

  return (
    <div style={{ padding:28, position:'relative' }}>
      <AdminOrbs />
      <div style={{ position:'relative', zIndex:1 }}>
        <div className="fadeUp" style={{ marginBottom:24 }}>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, letterSpacing:-.5 }}>Operations Dashboard</h1>
          <p style={{ color:'#475569', fontSize:13, marginTop:4 }}>Live overview of all policies, claims, and disruptions</p>
        </div>

        {/* KPIs */}
        <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
          <KPI icon="🛵" label="Active Workers"    value={overview?.activeWorkers || 0}    color="#6366f1" pulse />
          <KPI icon="💰" label="Total Premiums"    value={`₹${(overview?.totalPremium||0).toLocaleString('en-IN')}`} color="#22c55e" sub="All time" />
          <KPI icon="📤" label="Total Payouts"     value={`₹${(overview?.totalPayout||0).toLocaleString('en-IN')}`}  color="#f59e0b" sub="All time" />
          <KPI icon="📊" label="Loss Ratio"        value={`${overview?.lossRatio || 0}%`}   color={overview?.lossRatio>80?'#ef4444':'#22c55e'} sub="Payouts / Premiums" />
        </div>

        <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:16, marginBottom:24 }}>
          <KPI icon="📋" label="Total Claims"      value={overview?.totalClaims || 0}    color="#6366f1" />
          <KPI icon="✅" label="Paid Claims"       value={overview?.paidClaims  || 0}    color="#22c55e" />
          <KPI icon="⏳" label="Pending Claims"    value={overview?.pendingClaims || 0}  color="#f59e0b" pulse />
          <KPI icon="🚩" label="Fraud Flagged"     value={overview?.flaggedClaims || 0}  color="#ef4444" />
        </div>

        {/* Trigger Panel */}
        <div className="fadeUp" style={{ marginBottom:24 }}>
          <TriggerPanel onTriggered={() => setTick(t => t + 1)} />
        </div>

        {/* Weekly Chart + Recent Disruptions */}
        <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr', gap:20 }}>
          {/* Bar Chart */}
          <div className="glass" style={{ padding:24 }}>
            <div style={{ fontWeight:800, fontSize:15, marginBottom:20, fontFamily:"'Syne',sans-serif" }}>📊 Weekly Premium vs Payout (₹)</div>
            <div style={{ display:'flex', gap:6, alignItems:'flex-end', height:160 }}>
              {weekly.map((d, i) => (
                <div key={i} style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', gap:4 }}>
                  <div style={{ display:'flex', gap:2, alignItems:'flex-end', height:130 }}>
                    <div title={`Premium ₹${d.premium}`} style={{ width:'46%', height:`${(d.premium/maxVal)*100}%`, background:'rgba(99,102,241,.75)', borderRadius:'3px 3px 0 0', minHeight:4, transition:'height .6s ease' }}/>
                    <div title={`Payout ₹${d.payout}`}  style={{ width:'46%', height:`${(d.payout/maxVal)*100}%`,  background:'rgba(239,68,68,.7)',   borderRadius:'3px 3px 0 0', minHeight: d.payout>0?4:0, transition:'height .6s ease' }}/>
                  </div>
                  <div style={{ fontSize:8, color:'#475569', textAlign:'center' }}>{d.week}</div>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', gap:16, marginTop:12 }}>
              {[['rgba(99,102,241,.75)','Premium'],['rgba(239,68,68,.7)','Payout']].map(([c,l]) => (
                <div key={l} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#94a3b8' }}>
                  <div style={{ width:10, height:10, background:c, borderRadius:2 }}/>{l}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Disruptions */}
          <div className="glass" style={{ padding:24 }}>
            <div style={{ fontWeight:800, fontSize:15, marginBottom:16, fontFamily:"'Syne',sans-serif" }}>🌍 Recent Disruption Events</div>
            {(overview?.recentDisruptions || []).length === 0 ? (
              <div style={{ color:'#475569', fontSize:13, textAlign:'center', padding:'20px 0' }}>No disruption events yet</div>
            ) : (overview?.recentDisruptions || []).slice(0, 6).map((d, i) => (
              <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 0', borderBottom:'1px solid rgba(255,255,255,.05)' }}>
                <span style={{ fontSize:18 }}>{TYPE_ICON[d.type] || '⚡'}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:700 }}>{d.city} — {d.value}</div>
                  <div style={{ fontSize:10, color:'#64748b' }}>{new Date(d.triggeredAt || d.createdAt).toLocaleString('en-IN')}</div>
                </div>
                <span style={{ fontSize:10, fontWeight:700, color: d.severity==='CRITICAL'?'#ef4444':d.severity==='HIGH'?'#f59e0b':'#22c55e', background: (d.severity==='CRITICAL'?'#ef4444':d.severity==='HIGH'?'#f59e0b':'#22c55e')+'22', padding:'2px 8px', borderRadius:99 }}>{d.severity}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function AdminOrbs() {
  return (
    <>
      <div style={{ position:'fixed', top:'-20%', right:'-10%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(79,70,229,.1) 0%,transparent 70%)', animation:'float 10s ease-in-out infinite', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', bottom:'-20%', left:'10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(99,102,241,.08) 0%,transparent 70%)', animation:'float 14s ease-in-out infinite reverse', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(99,102,241,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.03) 1px,transparent 1px)', backgroundSize:'50px 50px', pointerEvents:'none', zIndex:0 }}/>
    </>
  );
}
function PageLoader() {
  return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><div style={{ fontSize:40, animation:'spin 1.5s linear infinite' }}>⚙️</div></div>;
}

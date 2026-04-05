import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const DISRUPTION_TYPES = [
  { id:'rain',    label:'Heavy Rain',       icon:'🌧️', threshold:'Rainfall > 35 mm/hr' },
  { id:'flood',   label:'Flood Alert',      icon:'🌊', threshold:'IMD Orange/Red alert' },
  { id:'heat',    label:'Extreme Heat',     icon:'🌡️', threshold:'Temperature > 43°C' },
  { id:'aqi',     label:'Severe Pollution', icon:'😷', threshold:'AQI > 300' },
  { id:'cyclone', label:'Cyclone',          icon:'🌀', threshold:'IMD cyclone alert' },
  { id:'hail',    label:'Hailstorm',        icon:'🧊', threshold:'Hail diameter > 2 cm' },
  { id:'strike',  label:'General Strike',   icon:'🚫', threshold:'Govt declared bandh' },
  { id:'curfew',  label:'Curfew',           icon:'🔒', threshold:'Section 144 imposed' },
  { id:'zone',    label:'Zone Closure',     icon:'🚧', threshold:'Platform zone disabled ≥ 3hr' },
];

export default function MyPolicy() {
  const { user, refreshUser } = useAuth();
  const [policy,   setPolicy]   = useState(null);
  const [premiums, setPremiums] = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [editUpi,  setEditUpi]  = useState(false);
  const [newUpi,   setNewUpi]   = useState('');
  const [saving,   setSaving]   = useState(false);

  useEffect(() => {
    api.get('/policy/my')
      .then(r => { setPolicy(r.data.policy); setPremiums(r.data.premiumHistory || []); })
      .finally(() => setLoading(false));
  }, []);

  const saveUpi = async () => {
    if (!newUpi.trim()) return;
    setSaving(true);
    try {
      await api.put('/policy/upi', { upiId: newUpi.trim() });
      await refreshUser();
      toast.success('UPI updated successfully');
      setEditUpi(false);
    } catch (err) {
      toast.error('Failed to update UPI');
    } finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;

  if (!policy) {
    return (
      <div style={{ minHeight:'100vh', background:'#050914', display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
        <Orbs />
        <div style={{ textAlign:'center', position:'relative', zIndex:1 }}>
          <div style={{ fontSize:72, marginBottom:16 }}>🛡️</div>
          <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, marginBottom:8 }}>No Active Policy</h2>
          <p style={{ color:'#64748b', marginBottom:24 }}>Activate a plan to protect your weekly income</p>
          <Link to="/onboarding" style={{ padding:'14px 32px', background:'linear-gradient(135deg,#7c3aed,#a855f7)', borderRadius:12, color:'#fff', fontWeight:800, textDecoration:'none', fontFamily:"'Syne',sans-serif", boxShadow:'0 4px 24px rgba(139,92,246,.4)' }}>
            Activate Shield →
          </Link>
        </div>
      </div>
    );
  }

  const PLAN_COLORS = { basic:'#22c55e', plus:'#f59e0b', pro:'#8b5cf6' };
  const planColor = PLAN_COLORS[policy.plan] || '#8b5cf6';
  const covered = policy.triggers || [];

  return (
    <div style={{ minHeight:'100vh', background:'#050914', position:'relative', overflow:'hidden' }}>
      <Orbs />
      <div style={{ maxWidth:960, margin:'0 auto', padding:'32px 24px', position:'relative', zIndex:1 }}>
        <div className="fadeUp" style={{ marginBottom:28 }}>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:900, letterSpacing:-0.5 }}>My Policy 🛡️</h1>
          <p style={{ color:'#64748b', fontSize:13, marginTop:4 }}>Your active income protection coverage</p>
        </div>

        {/* Policy hero card */}
        <div className="fadeUp" style={{
          padding:28, borderRadius:20, marginBottom:20,
          background:`linear-gradient(135deg,${planColor}18,${planColor}08)`,
          border:`1px solid ${planColor}35`,
          position:'relative', overflow:'hidden',
        }}>
          <div style={{ position:'absolute', top:-40, right:-40, width:160, height:160, borderRadius:'50%', background:`${planColor}12`, pointerEvents:'none' }}/>
          <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:16 }}>
            <div>
              <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:8 }}>
                <span style={{ width:10, height:10, borderRadius:'50%', background:'#22c55e', boxShadow:'0 0 6px #22c55e', animation:'pulse 2s infinite', display:'inline-block' }}/>
                <span style={{ fontSize:11, fontWeight:800, color:'#22c55e', letterSpacing:1.5 }}>ACTIVE POLICY</span>
              </div>
              <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:900, color:planColor, marginBottom:4 }}>{policy.planName}</h2>
              <div style={{ fontFamily:"'Courier New',monospace", fontSize:13, color:'#94a3b8' }}>{policy.policyId}</div>
            </div>
            <div style={{ textAlign:'right' }}>
              <div style={{ fontSize:40, fontWeight:900, color:planColor, fontFamily:"'Syne',sans-serif", lineHeight:1 }}>₹{policy.weeklyPremium}</div>
              <div style={{ fontSize:12, color:'#64748b' }}>per week</div>
              <div style={{ marginTop:8, fontSize:13, color:'#94a3b8' }}>
                Max payout: <strong style={{ color:'#f1f5f9' }}>₹{policy.maxWeeklyPayout}/week</strong>
              </div>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12, marginTop:20 }}>
            {[
              ['Policy Start',    new Date(policy.policyStart).toLocaleDateString('en-IN')],
              ['Next Premium',    new Date(policy.nextPremiumDue).toLocaleDateString('en-IN')],
              ['Risk Score',      `${user?.riskScore || 0} / 100`],
            ].map(([k,v]) => (
              <div key={k} style={{ background:'rgba(0,0,0,.25)', borderRadius:10, padding:'10px 14px' }}>
                <div style={{ fontSize:10, color:'#64748b', letterSpacing:.8 }}>{k.toUpperCase()}</div>
                <div style={{ fontSize:15, fontWeight:700, marginTop:4 }}>{v}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
          {/* UPI Payout Setup */}
          <div className="glass fadeUp" style={{ padding:22 }}>
            <h3 style={{ fontWeight:800, fontSize:15, marginBottom:4, fontFamily:"'Syne',sans-serif" }}>💳 Payout UPI</h3>
            <p style={{ fontSize:12, color:'#64748b', marginBottom:16 }}>Claims are credited here automatically</p>
            {!editUpi ? (
              <div>
                <div style={{ padding:'12px 16px', background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.08)', borderRadius:10, fontSize:14, fontWeight:600, marginBottom:12, fontFamily:"'Courier New',monospace" }}>
                  {policy.upiId || <span style={{ color:'#ef4444' }}>Not set — claims can't be paid!</span>}
                </div>
                <button onClick={() => { setEditUpi(true); setNewUpi(policy.upiId || ''); }}
                  style={{ padding:'8px 18px', background:'rgba(139,92,246,.15)', border:'1px solid rgba(139,92,246,.3)', borderRadius:8, color:'#a78bfa', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                  ✏️ {policy.upiId ? 'Update UPI' : 'Add UPI'}
                </button>
              </div>
            ) : (
              <div>
                <input value={newUpi} onChange={e => setNewUpi(e.target.value)} placeholder="yourname@upi"
                  style={{ width:'100%', padding:'11px 14px', background:'rgba(255,255,255,.05)', border:'1px solid rgba(139,92,246,.4)', borderRadius:10, color:'#f1f5f9', fontSize:14, marginBottom:10, fontFamily:"'Inter',sans-serif" }}/>
                <div style={{ display:'flex', gap:8 }}>
                  <button onClick={saveUpi} disabled={saving}
                    style={{ flex:1, padding:'9px', background:'linear-gradient(135deg,#7c3aed,#a855f7)', border:'none', borderRadius:8, color:'#fff', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                    {saving ? 'Saving…' : '✓ Save'}
                  </button>
                  <button onClick={() => setEditUpi(false)}
                    style={{ padding:'9px 16px', background:'rgba(255,255,255,.06)', border:'1px solid rgba(255,255,255,.1)', borderRadius:8, color:'#94a3b8', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Premium History */}
          <div className="glass fadeUp" style={{ padding:22 }}>
            <h3 style={{ fontWeight:800, fontSize:15, marginBottom:16, fontFamily:"'Syne',sans-serif" }}>📅 Premium History</h3>
            {premiums.length === 0 ? (
              <div style={{ color:'#475569', fontSize:13 }}>No premium records yet</div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {premiums.slice(0,5).map(p => (
                  <div key={p._id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'8px 12px', background:'rgba(255,255,255,.03)', borderRadius:8 }}>
                    <div>
                      <div style={{ fontSize:12, fontWeight:600 }}>{new Date(p.weekStart).toLocaleDateString('en-IN')} – {new Date(p.weekEnd).toLocaleDateString('en-IN')}</div>
                      <div style={{ fontSize:10, color:'#64748b' }}>{p.plan?.toUpperCase()}</div>
                    </div>
                    <div style={{ textAlign:'right' }}>
                      <div style={{ fontSize:14, fontWeight:800, color:'#22c55e' }}>₹{p.amount}</div>
                      <span style={{ fontSize:10, color:'#22c55e' }}>✓ PAID</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Coverage */}
        <div className="glass fadeUp" style={{ padding:24 }}>
          <h3 style={{ fontWeight:800, fontSize:15, marginBottom:6, fontFamily:"'Syne',sans-serif" }}>⚡ What You're Covered For</h3>
          <p style={{ fontSize:12, color:'#64748b', marginBottom:16 }}>Auto-triggered when these thresholds are breached in {user?.city}</p>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10 }}>
            {DISRUPTION_TYPES.map(d => {
              const isCovered = covered.includes(d.id);
              return (
                <div key={d.id} style={{
                  padding:'12px 14px', borderRadius:12,
                  background: isCovered ? 'rgba(34,197,94,.06)' : 'rgba(255,255,255,.02)',
                  border:`1px solid ${isCovered ? 'rgba(34,197,94,.2)' : 'rgba(255,255,255,.06)'}`,
                  opacity: isCovered ? 1 : 0.45,
                }}>
                  <div style={{ fontSize:22, marginBottom:6 }}>{d.icon}</div>
                  <div style={{ fontWeight:700, fontSize:12, marginBottom:2 }}>{d.label}</div>
                  <div style={{ fontSize:10, color:'#64748b' }}>{d.threshold}</div>
                  {isCovered && <div style={{ fontSize:10, color:'#22c55e', marginTop:6, fontWeight:700 }}>✓ COVERED</div>}
                  {!isCovered && <div style={{ fontSize:10, color:'#64748b', marginTop:6 }}>Upgrade to Pro</div>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

function Orbs() {
  return (
    <>
      <div style={{ position:'fixed', top:'-20%', right:'-10%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.12) 0%,transparent 70%)', animation:'float 10s ease-in-out infinite', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', bottom:'-15%', left:'-8%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,197,94,.08) 0%,transparent 70%)', animation:'float 13s ease-in-out infinite reverse', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.03) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none', zIndex:0 }}/>
    </>
  );
}
function PageLoader() {
  return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#050914' }}><div style={{ fontSize:48, animation:'spin 1.5s linear infinite' }}>🛡️</div></div>;
}

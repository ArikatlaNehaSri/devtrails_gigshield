import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../utils/api';
import toast from 'react-hot-toast';

const PLANS = [
  { id:'basic', name:'Shield Basic', weeklyPremium:49, maxPayout:1500, color:'#22c55e', badge:'STARTER',
    features:['Rain & Flood coverage','AQI >300 coverage','Heat Wave >43°C','₹1,500/week max payout','24hr claim settlement'] },
  { id:'plus',  name:'Shield Plus',  weeklyPremium:89, maxPayout:3000, color:'#f59e0b', badge:'POPULAR',
    features:['All Basic features','Strike/Curfew events','Zone closures','₹3,000/week max payout','4hr payout'] },
  { id:'pro',   name:'Shield Pro',   weeklyPremium:149,maxPayout:5000, color:'#8b5cf6', badge:'BEST VALUE',
    features:['All Plus features','Cyclone/Hailstorm','Multi-zone protection','₹5,000/week max payout','Instant payout'] },
];

export default function Onboarding() {
  const { user, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState(user?.plan || 'plus');
  const [upiId, setUpiId] = useState(user?.upiId || '');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [policyData, setPolicyData] = useState(null);

  useEffect(() => {
    if (user?.policyActive) navigate('/dashboard');
  }, [user, navigate]);

  const activate = async () => {
    if (!upiId.trim()) { toast.error('Please enter your UPI ID'); return; }
    setLoading(true);
    try {
      const r = await api.post('/policy/activate', { plan: selectedPlan, upiId: upiId.trim() });
      setPolicyData(r.data.policy);
      await refreshUser();
      setDone(true);
      toast.success('🎉 Your shield is now active!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Activation failed');
    } finally { setLoading(false); }
  };

  if (done && policyData) {
    const plan = PLANS.find(p => p.id === policyData.plan);
    return (
      <div style={{ minHeight:'100vh', background:'#050914', display:'flex', alignItems:'center', justifyContent:'center', padding:24, position:'relative', overflow:'hidden' }}>
        <Orbs />
        <div className="glass fadeUp" style={{ maxWidth:460, width:'100%', padding:40, textAlign:'center', position:'relative', zIndex:1 }}>
          <div style={{ fontSize:72, marginBottom:20, animation:'float 3s ease-in-out infinite' }}>🎉</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:900, marginBottom:8 }}>
            You're <span style={{ color:'#a855f7' }}>Protected!</span>
          </h1>
          <p style={{ color:'#94a3b8', fontSize:14, marginBottom:28 }}>
            Your income is now shielded against disruptions beyond your control.
          </p>
          <div style={{ background:'rgba(139,92,246,.08)', border:'1px solid rgba(139,92,246,.2)', borderRadius:16, padding:22, marginBottom:24, textAlign:'left' }}>
            <div style={{ fontWeight:800, color:'#a78bfa', marginBottom:14, fontSize:14 }}>📋 Your Policy Details</div>
            {[
              ['Policy ID',       policyData.policyId],
              ['Plan',            policyData.planName || plan?.name],
              ['Weekly Premium',  `₹${policyData.weeklyPremium}`],
              ['Max Weekly Payout',`₹${policyData.maxWeeklyPayout}`],
              ['Payout UPI',      policyData.upiId],
              ['Next Premium Due', new Date(policyData.nextPremiumDue).toLocaleDateString('en-IN')],
            ].map(([k,v]) => (
              <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid rgba(255,255,255,.05)', fontSize:13 }}>
                <span style={{ color:'#94a3b8' }}>{k}</span>
                <strong style={{ fontFamily: k==='Policy ID' ? "'Courier New',monospace" : 'inherit', color:'#f1f5f9' }}>{v}</strong>
              </div>
            ))}
          </div>
          <button onClick={() => navigate('/dashboard')}
            style={{ width:'100%', padding:'14px', background:'linear-gradient(135deg,#7c3aed,#a855f7)', border:'none', borderRadius:12, color:'#fff', fontSize:15, fontWeight:800, cursor:'pointer', fontFamily:"'Syne',sans-serif", boxShadow:'0 4px 24px rgba(139,92,246,.4)' }}>
            Go to Dashboard →
          </button>
        </div>
      </div>
    );
  }

  const plan = PLANS.find(p => p.id === selectedPlan);

  return (
    <div style={{ minHeight:'100vh', background:'#050914', padding:'40px 20px', position:'relative', overflow:'hidden' }}>
      <Orbs />
      <div style={{ maxWidth:540, margin:'0 auto', position:'relative', zIndex:1 }}>
        <div style={{ textAlign:'center', marginBottom:32 }}>
          <div style={{ fontSize:48, marginBottom:12, animation:'float 3s ease-in-out infinite' }}>🛡️</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:900, marginBottom:6 }}>
            Activate Your <span style={{ color:'#a855f7' }}>Shield</span>
          </h1>
          <p style={{ color:'#94a3b8', fontSize:14 }}>Welcome {user?.name}! Choose your plan and set up payouts.</p>
        </div>

        {/* Plans */}
        <div className="glass fadeUp" style={{ padding:24, marginBottom:16 }}>
          <h3 style={{ fontWeight:800, marginBottom:16, fontSize:15 }}>Select Weekly Plan</h3>
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {PLANS.map(p => (
              <div key={p.id} onClick={() => setSelectedPlan(p.id)}
                style={{
                  padding:'16px 18px', borderRadius:14, cursor:'pointer',
                  border:`2px solid ${selectedPlan===p.id ? p.color : 'rgba(255,255,255,.08)'}`,
                  background: selectedPlan===p.id ? p.color+'10' : 'rgba(255,255,255,.02)',
                  transition:'all .2s',
                }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                  <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <span style={{ fontWeight:800, fontSize:15, fontFamily:"'Syne',sans-serif" }}>{p.name}</span>
                    <span style={{ fontSize:9, fontWeight:800, color:p.color, background:p.color+'22', padding:'2px 8px', borderRadius:99, letterSpacing:1 }}>{p.badge}</span>
                  </div>
                  <div style={{ textAlign:'right' }}>
                    <div style={{ fontSize:22, fontWeight:900, color:p.color, fontFamily:"'Syne',sans-serif" }}>₹{p.weeklyPremium}</div>
                    <div style={{ fontSize:10, color:'#64748b' }}>/week · max ₹{p.maxPayout}</div>
                  </div>
                </div>
                <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                  {p.features.map(f => (
                    <span key={f} style={{ fontSize:10, color:'#94a3b8', background:'rgba(255,255,255,.04)', padding:'2px 8px', borderRadius:6 }}>✓ {f}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* UPI */}
        <div className="glass" style={{ padding:24, marginBottom:16 }}>
          <h3 style={{ fontWeight:800, marginBottom:6, fontSize:15 }}>Payout UPI ID 💳</h3>
          <p style={{ color:'#64748b', fontSize:12, marginBottom:14 }}>Claims are credited here automatically — no claim forms needed</p>
          <input value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="yourname@upi or 98XXXXXXXX@paytm"
            style={{ width:'100%', padding:'13px 16px', background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)', borderRadius:12, color:'#f1f5f9', fontSize:14, fontFamily:"'Inter',sans-serif" }}/>
          <div style={{ marginTop:10, padding:'10px 14px', background:'rgba(34,197,94,.07)', border:'1px solid rgba(34,197,94,.15)', borderRadius:8, fontSize:12, color:'#86efac' }}>
            ✓ Weekly premium of <strong>₹{plan?.weeklyPremium}</strong> will be deducted from your platform earnings
          </div>
        </div>

        <button onClick={activate} disabled={loading}
          style={{ width:'100%', padding:'16px', background: loading?'#1e293b':'linear-gradient(135deg,#7c3aed,#a855f7)', border:'none', borderRadius:14, color:'#fff', fontSize:16, fontWeight:800, cursor: loading?'not-allowed':'pointer', fontFamily:"'Syne',sans-serif", boxShadow:'0 4px 28px rgba(139,92,246,.45)' }}>
          {loading ? '⏳ Activating your shield…' : '🚀 Activate Shield Now'}
        </button>
      </div>
    </div>
  );
}

function Orbs() {
  return (
    <>
      <div style={{ position:'absolute', top:'-10%', right:'-5%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.2) 0%,transparent 70%)', animation:'float 9s ease-in-out infinite', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', bottom:'-10%', left:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,197,94,.1) 0%,transparent 70%)', animation:'float 12s ease-in-out infinite reverse', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.04) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none' }}/>
    </>
  );
}

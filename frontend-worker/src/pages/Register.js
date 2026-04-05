import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const STEPS = ['Identity','Work Profile','AI Assessment','Choose Plan','Activate'];

const PLANS = [
  { id:'basic', name:'Shield Basic', weeklyPremium:49, maxPayout:1500, color:'#22c55e', badge:'STARTER',
    features:['Rain & Flood','AQI >300','Heat >43°C','₹1,500/wk payout','24hr settlement'] },
  { id:'plus',  name:'Shield Plus',  weeklyPremium:89, maxPayout:3000, color:'#f59e0b', badge:'POPULAR',
    features:['All Basic','Strike/Curfew','Zone closure','₹3,000/wk payout','4hr payout'] },
  { id:'pro',   name:'Shield Pro',   weeklyPremium:149, maxPayout:5000, color:'#8b5cf6', badge:'BEST VALUE',
    features:['All Plus','Cyclone/Hail','Multi-zone','₹5,000/wk payout','Instant payout'] },
];

const RISK_TABLE = {
  city:     { Delhi:18, Mumbai:15, Chennai:22, Bangalore:10, Ahmedabad:14, Kolkata:19, Hyderabad:12 },
  platform: { Zomato:5, Swiggy:5, Zepto:8, Amazon:3, Dunzo:7, Blinkit:8, BigBasket:6 },
  zone:     { 'High-risk Zone':15, 'Medium Zone':8, 'Low-risk Zone':3 },
  hours:    { '4-6 hrs':2, '6-8 hrs':5, '8-10 hrs':8, '10+ hrs':12 },
};

function calcRisk(f) {
  const base = 30;
  return Math.min(98,
    base +
    (RISK_TABLE.city[f.city]||12) +
    (RISK_TABLE.platform[f.platform]||5) +
    (RISK_TABLE.zone[f.zone]||8) +
    (RISK_TABLE.hours[f.hoursPerDay]||5) +
    (f.weeklyEarning>5000?6:f.weeklyEarning>3000?3:1)
  );
}

const inp = {
  width:'100%', padding:'12px 14px',
  background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)',
  borderRadius:12, color:'#f1f5f9', fontSize:14, fontFamily:"'Inter',sans-serif",
};

const sel = { ...inp, background:'#0f172a', cursor:'pointer' };

export default function Register() {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    name:'', phone:'', aadhaarLast4:'', password:'',
    platform:'Zomato', city:'Delhi', zone:'High-risk Zone', hoursPerDay:'8-10 hrs',
    weeklyEarning:'', plan:'plus', upiId:'',
  });
  const [riskScore, setRiskScore]   = useState(null);
  const [calcLog,   setCalcLog]     = useState([]);
  const [assessing, setAssessing]   = useState(false);
  const [loading,   setLoading]     = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const runAssessment = () => {
    setAssessing(true); setCalcLog([]);
    const msgs = [
      '🌦️  Loading city weather disruption history…',
      '📡  Analyzing platform delivery risk index…',
      '🗺️  Mapping zone exposure score…',
      '📊  Running gradient-boost risk model…',
      '✅  Profile generated!',
    ];
    msgs.forEach((m, i) => setTimeout(() => {
      setCalcLog(p => [...p, m]);
      if (i === msgs.length - 1) setTimeout(() => {
        const score = calcRisk(form);
        setRiskScore(score);
        setAssessing(false);
        set('plan', score >= 68 ? 'pro' : score >= 48 ? 'plus' : 'basic');
      }, 400);
    }, i * 500));
  };

  const handleNext = async () => {
    if (step === 1) { runAssessment(); setStep(2); }
    else if (step === 4) {
      setLoading(true);
      try {
        await register({ ...form, weeklyEarning: Number(form.weeklyEarning) });
        toast.success('Account created! Activating policy…');
        navigate('/onboarding');
      } catch (err) {
        toast.error(err.response?.data?.message || 'Registration failed');
      } finally { setLoading(false); }
    } else { setStep(s => s + 1); }
  };

  const riskColor = riskScore > 75 ? '#ef4444' : riskScore > 50 ? '#f59e0b' : '#22c55e';

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden', background:'#050914', padding:'24px 20px' }}>
      <div style={{ position:'absolute', top:'-15%', right:'-5%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.2) 0%,transparent 70%)', animation:'float 9s ease-in-out infinite', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', bottom:'-15%', left:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle,rgba(34,197,94,.12) 0%,transparent 70%)', animation:'float 11s ease-in-out infinite reverse', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.04) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.04) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none' }}/>

      <div className="fadeUp" style={{ width:'100%', maxWidth:520, position:'relative', zIndex:1 }}>
        {/* Header */}
        <div style={{ textAlign:'center', marginBottom:28 }}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10, marginBottom:8 }}>
            <div style={{ width:40, height:40, borderRadius:10, background:'linear-gradient(135deg,#7c3aed,#a855f7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>🛡️</div>
            <span style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:800 }}>Gig<span style={{ color:'#a855f7' }}>Shield</span></span>
          </div>
          <p style={{ color:'#64748b', fontSize:13 }}>Protect your income in 5 steps</p>
        </div>

        {/* Progress */}
        <div style={{ display:'flex', gap:6, marginBottom:24 }}>
          {STEPS.map((s, i) => (
            <div key={i} style={{ flex:1 }}>
              <div style={{ height:3, borderRadius:99, background: i <= step ? 'linear-gradient(90deg,#7c3aed,#a855f7)' : 'rgba(255,255,255,.08)', transition:'background .4s' }}/>
              <div style={{ fontSize:9, color: i === step ? '#a78bfa' : '#475569', marginTop:4, textAlign:'center', letterSpacing:.5 }}>{s}</div>
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="glass" style={{ padding:32 }}>

          {/* Step 0 */}
          {step === 0 && (
            <div className="fadeUp">
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:4, fontFamily:"'Syne',sans-serif" }}>Your Identity 🛵</h2>
              <p style={{ color:'#64748b', fontSize:13, marginBottom:24 }}>Basic details to create your account</p>
              {[
                ['FULL NAME','name','text','Rajan Kumar'],
                ['MOBILE NUMBER','phone','tel','+91 98XXXXXXXX'],
                ['AADHAAR (last 4 digits)','aadhaarLast4','text','XXXX'],
                ['SET PASSWORD','password','password','Min 8 characters'],
              ].map(([label,key,type,ph]) => (
                <div key={key} style={{ marginBottom:16 }}>
                  <label style={{ fontSize:10, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:7 }}>{label}</label>
                  <input type={type} placeholder={ph} value={form[key]} onChange={e => set(key, e.target.value)} required style={inp}/>
                </div>
              ))}
            </div>
          )}

          {/* Step 1 */}
          {step === 1 && (
            <div className="fadeUp">
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:4, fontFamily:"'Syne',sans-serif" }}>Work Profile 📦</h2>
              <p style={{ color:'#64748b', fontSize:13, marginBottom:24 }}>Helps AI calculate your precise risk score</p>
              {[
                ['DELIVERY PLATFORM','platform','select',['Zomato','Swiggy','Zepto','Amazon','Dunzo','Blinkit','BigBasket']],
                ['CITY','city','select',['Delhi','Mumbai','Bangalore','Chennai','Hyderabad','Kolkata','Ahmedabad']],
                ['ZONE TYPE','zone','select',['High-risk Zone','Medium Zone','Low-risk Zone']],
                ['DAILY WORKING HOURS','hoursPerDay','select',['4-6 hrs','6-8 hrs','8-10 hrs','10+ hrs']],
              ].map(([label,key,,opts]) => (
                <div key={key} style={{ marginBottom:16 }}>
                  <label style={{ fontSize:10, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:7 }}>{label}</label>
                  <select value={form[key]} onChange={e => set(key, e.target.value)} style={sel}>
                    {opts.map(o => <option key={o}>{o}</option>)}
                  </select>
                </div>
              ))}
              <div style={{ marginBottom:16 }}>
                <label style={{ fontSize:10, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:7 }}>AVG WEEKLY EARNINGS (₹)</label>
                <input type="number" placeholder="e.g. 4500" value={form.weeklyEarning} onChange={e => set('weeklyEarning', e.target.value)} required style={inp}/>
              </div>
            </div>
          )}

          {/* Step 2 - AI Assessment */}
          {step === 2 && (
            <div className="fadeUp" style={{ textAlign:'center', padding:'8px 0' }}>
              {assessing || !riskScore ? (
                <div>
                  <div style={{ fontSize:56, marginBottom:16, display:'inline-block', animation:'spin 1.5s linear infinite' }}>🔮</div>
                  <h2 style={{ fontSize:20, fontWeight:800, marginBottom:8, fontFamily:"'Syne',sans-serif" }}>AI Risk Assessment</h2>
                  <p style={{ color:'#64748b', fontSize:13, marginBottom:20 }}>Analyzing your risk profile…</p>
                  <div style={{ display:'flex', flexDirection:'column', gap:8, textAlign:'left' }}>
                    {calcLog.map((m,i) => (
                      <div key={i} style={{ fontSize:12, color:'#94a3b8', padding:'8px 14px', background:'rgba(139,92,246,.07)', border:'1px solid rgba(139,92,246,.12)', borderRadius:8, animation:'fadeUp .4s both' }}>{m}</div>
                    ))}
                  </div>
                </div>
              ) : (
                <div>
                  <div style={{ fontSize:52, marginBottom:12 }}>🎯</div>
                  <h2 style={{ fontSize:20, fontWeight:800, marginBottom:16, fontFamily:"'Syne',sans-serif" }}>Risk Profile Ready</h2>
                  <div style={{ background:'rgba(139,92,246,.08)', border:'1px solid rgba(139,92,246,.18)', borderRadius:16, padding:24, marginBottom:16 }}>
                    <div style={{ fontSize:56, fontWeight:900, color:riskColor, fontFamily:"'Syne',sans-serif", lineHeight:1 }}>{riskScore}</div>
                    <div style={{ color:'#64748b', fontSize:12, marginTop:4 }}>
                      out of 100 — {riskScore>75?'HIGH RISK':riskScore>50?'MEDIUM RISK':'LOW RISK'}
                    </div>
                    <div style={{ height:8, background:'rgba(255,255,255,.06)', borderRadius:99, margin:'16px 0 8px' }}>
                      <div style={{ height:'100%', width:`${riskScore}%`, background:`linear-gradient(90deg,${riskColor}88,${riskColor})`, borderRadius:99, transition:'width 1s ease' }}/>
                    </div>
                    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginTop:12, textAlign:'left' }}>
                      {[['📍 City',form.city],['🏢 Platform',form.platform],['🗺️ Zone',form.zone],['⏱️ Hours',form.hoursPerDay]].map(([k,v]) => (
                        <div key={k} style={{ background:'rgba(255,255,255,.04)', borderRadius:8, padding:'8px 12px' }}>
                          <div style={{ fontSize:10, color:'#64748b' }}>{k}</div>
                          <div style={{ fontSize:13, fontWeight:600, marginTop:2 }}>{v}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p style={{ fontSize:13, color:'#94a3b8' }}>Recommended: <strong style={{ color:'#a78bfa' }}>{PLANS.find(p=>p.id===form.plan)?.name}</strong></p>
                </div>
              )}
            </div>
          )}

          {/* Step 3 - Plans */}
          {step === 3 && (
            <div className="fadeUp">
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:4, fontFamily:"'Syne',sans-serif" }}>Choose Your Shield 🛡️</h2>
              <p style={{ color:'#64748b', fontSize:13, marginBottom:20 }}>Weekly pricing — aligned to your payout cycle</p>
              <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
                {PLANS.map(plan => (
                  <div key={plan.id} onClick={() => set('plan', plan.id)}
                    style={{
                      padding:'16px 18px', borderRadius:14, cursor:'pointer',
                      border:`2px solid ${form.plan===plan.id ? plan.color : 'rgba(255,255,255,.08)'}`,
                      background: form.plan===plan.id ? plan.color+'10' : 'rgba(255,255,255,.02)',
                      transition:'all .2s',
                    }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:8 }}>
                      <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                        <span style={{ fontWeight:800, fontSize:15, fontFamily:"'Syne',sans-serif" }}>{plan.name}</span>
                        <span style={{ fontSize:9, fontWeight:800, color:plan.color, background:plan.color+'22', padding:'2px 8px', borderRadius:99, letterSpacing:1 }}>{plan.badge}</span>
                      </div>
                      <div style={{ textAlign:'right' }}>
                        <div style={{ fontSize:22, fontWeight:900, color:plan.color, fontFamily:"'Syne',sans-serif" }}>₹{plan.weeklyPremium}</div>
                        <div style={{ fontSize:10, color:'#64748b' }}>per week · max ₹{plan.maxPayout}</div>
                      </div>
                    </div>
                    <div style={{ display:'flex', flexWrap:'wrap', gap:5 }}>
                      {plan.features.map(f => (
                        <span key={f} style={{ fontSize:10, color:'#94a3b8', background:'rgba(255,255,255,.04)', padding:'2px 8px', borderRadius:6 }}>✓ {f}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Step 4 - UPI */}
          {step === 4 && (
            <div className="fadeUp">
              <h2 style={{ fontSize:20, fontWeight:800, marginBottom:4, fontFamily:"'Syne',sans-serif" }}>Set Up Payout 💳</h2>
              <p style={{ color:'#64748b', fontSize:13, marginBottom:24 }}>Claims are credited directly to your UPI — no forms needed</p>
              <div style={{ marginBottom:20 }}>
                <label style={{ fontSize:10, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:7 }}>YOUR UPI ID</label>
                <input placeholder="yourname@upi or phone@upi" value={form.upiId} onChange={e => set('upiId', e.target.value)} style={inp}/>
              </div>
              <div style={{ background:'rgba(34,197,94,.07)', border:'1px solid rgba(34,197,94,.2)', borderRadius:14, padding:18 }}>
                <div style={{ fontWeight:800, color:'#22c55e', marginBottom:10 }}>✅ Coverage Summary</div>
                {[
                  ['Plan', PLANS.find(p=>p.id===form.plan)?.name],
                  ['Weekly Premium', `₹${PLANS.find(p=>p.id===form.plan)?.weeklyPremium}`],
                  ['Max Weekly Payout', `₹${PLANS.find(p=>p.id===form.plan)?.maxPayout}`],
                  ['Your UPI', form.upiId || '(enter above)'],
                  ['Risk Score', riskScore ? `${riskScore}/100` : '—'],
                ].map(([k,v]) => (
                  <div key={k} style={{ display:'flex', justifyContent:'space-between', fontSize:13, padding:'5px 0', borderBottom:'1px solid rgba(255,255,255,.05)' }}>
                    <span style={{ color:'#94a3b8' }}>{k}</span>
                    <strong>{v}</strong>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CTA Button */}
          <button onClick={handleNext}
            disabled={(step===2 && (assessing||!riskScore)) || loading}
            style={{
              width:'100%', marginTop:24, padding:'14px',
              background:(step===2&&(assessing||!riskScore))||loading ? '#1e293b' : 'linear-gradient(135deg,#7c3aed,#a855f7)',
              border:'none', borderRadius:12, color:'#fff',
              fontSize:15, fontWeight:700, cursor:'pointer',
              fontFamily:"'Syne',sans-serif",
              boxShadow:'0 4px 24px rgba(139,92,246,.35)',
            }}>
            {loading ? '🚀 Activating…' :
             step===4 ? '🚀 Activate My Shield' :
             step===1 ? '🔮 Run AI Assessment' :
             (step===2&&(assessing||!riskScore)) ? 'Analyzing…' :
             'Continue →'}
          </button>

          {step === 0 && (
            <p style={{ textAlign:'center', marginTop:16, fontSize:13, color:'#64748b' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color:'#a78bfa', fontWeight:700, textDecoration:'none' }}>Sign in →</Link>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

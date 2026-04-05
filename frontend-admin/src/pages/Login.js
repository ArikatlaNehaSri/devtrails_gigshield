import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm]     = useState({ email:'', password:'' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.email, form.password);
      toast.success('Welcome, Admin!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Invalid credentials');
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', background:'#020611', overflow:'hidden' }}>
      {/* Left panel */}
      <div style={{ flex:1, display:'flex', alignItems:'center', justifyContent:'center', padding:40, position:'relative' }}>
        {/* Orbs */}
        <div style={{ position:'absolute', top:'-20%', left:'-20%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(79,70,229,.2) 0%,transparent 70%)', animation:'float 9s ease-in-out infinite', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', bottom:'-20%', right:'-20%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(99,102,241,.15) 0%,transparent 70%)', animation:'float 12s ease-in-out infinite reverse', pointerEvents:'none' }}/>
        <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(99,102,241,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(99,102,241,.05) 1px,transparent 1px)', backgroundSize:'50px 50px', pointerEvents:'none' }}/>

        <div className="fadeUp" style={{ width:'100%', maxWidth:400, position:'relative', zIndex:1 }}>
          <div style={{ textAlign:'center', marginBottom:36 }}>
            <div style={{ width:72, height:72, borderRadius:20, margin:'0 auto 16px', background:'linear-gradient(135deg,#4f46e5,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:36, boxShadow:'0 0 40px rgba(99,102,241,.5)', animation:'glow 3s ease-in-out infinite' }}>🛡️</div>
            <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:28, fontWeight:900, letterSpacing:-1, marginBottom:4 }}>
              Gig<span style={{ color:'#6366f1' }}>Shield</span>
            </h1>
            <p style={{ color:'#475569', fontSize:13 }}>Admin Control Panel</p>
          </div>

          <div className="glass" style={{ padding:36 }}>
            <h2 style={{ fontSize:18, fontWeight:800, marginBottom:24, textAlign:'center', fontFamily:"'Syne',sans-serif" }}>Admin Sign In</h2>
            <form onSubmit={handle}>
              {[
                { label:'EMAIL ADDRESS', key:'email',    type:'email',    ph:'admin@gigshield.in' },
                { label:'PASSWORD',      key:'password', type:'password', ph:'Enter admin password' },
              ].map(f => (
                <div key={f.key} style={{ marginBottom:18 }}>
                  <label style={{ fontSize:10, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:7 }}>{f.label}</label>
                  <input type={f.type} placeholder={f.ph} value={form[f.key]} onChange={e => setForm(p=>({...p,[f.key]:e.target.value}))} required
                    style={{ width:'100%', padding:'12px 14px', background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)', borderRadius:10, color:'#e2e8f0', fontSize:14, fontFamily:"'Inter',sans-serif" }}/>
                </div>
              ))}
              <button type="submit" disabled={loading}
                style={{ width:'100%', padding:'13px', background: loading?'#1e293b':'linear-gradient(135deg,#4f46e5,#6366f1)', border:'none', borderRadius:10, color:'#fff', fontSize:14, fontWeight:700, cursor: loading?'not-allowed':'pointer', boxShadow: loading?'none':'0 4px 24px rgba(99,102,241,.4)', fontFamily:"'Syne',sans-serif" }}>
                {loading ? '⏳ Signing in…' : '🔐 Sign In as Admin'}
              </button>
            </form>
            <div style={{ marginTop:20, padding:'12px 16px', background:'rgba(99,102,241,.08)', border:'1px solid rgba(99,102,241,.15)', borderRadius:8 }}>
              <div style={{ fontSize:11, color:'#6366f1', fontWeight:700, marginBottom:4 }}>DEFAULT CREDENTIALS (change in .env)</div>
              <div style={{ fontSize:12, color:'#94a3b8', fontFamily:"'JetBrains Mono',monospace" }}>admin@gigshield.in / Admin@123456</div>
            </div>
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div style={{ width:420, background:'linear-gradient(160deg,rgba(79,70,229,.15),rgba(99,102,241,.05))', borderLeft:'1px solid rgba(99,102,241,.1)', display:'flex', flexDirection:'column', justifyContent:'center', padding:48 }}>
        <h2 style={{ fontFamily:"'Syne',sans-serif", fontSize:22, fontWeight:900, marginBottom:8, color:'#818cf8' }}>GigShield Admin</h2>
        <p style={{ color:'#475569', fontSize:14, lineHeight:1.7, marginBottom:32 }}>
          Full control over parametric insurance operations, real-time claim management, and fraud detection.
        </p>
        {[
          ['📊', 'Real-time Operations Dashboard'],
          ['🛵', 'Worker Policy Management'],
          ['⚡', 'Live Claims Processing & Approvals'],
          ['🛡️', 'AI Fraud Detection Engine'],
          ['📈', 'Financial Analytics & Reports'],
          ['🌍', 'Live Weather & Disruption Monitor'],
        ].map(([icon, text]) => (
          <div key={text} style={{ display:'flex', alignItems:'center', gap:12, marginBottom:14 }}>
            <div style={{ width:36, height:36, borderRadius:10, background:'rgba(99,102,241,.15)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, flexShrink:0 }}>{icon}</div>
            <span style={{ fontSize:13, color:'#94a3b8' }}>{text}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [form, setForm]   = useState({ phone: '', password: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handle = async e => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(form.phone, form.password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', position:'relative', overflow:'hidden', background:'#050914' }}>
      {/* Animated gradient orbs */}
      <div style={{ position:'absolute', top:'-20%', left:'-10%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.25) 0%,transparent 70%)', animation:'float 8s ease-in-out infinite', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', bottom:'-20%', right:'-10%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(168,85,247,.2) 0%,transparent 70%)', animation:'float 10s ease-in-out infinite reverse', pointerEvents:'none' }}/>
      <div style={{ position:'absolute', top:'40%', right:'20%', width:300, height:300, borderRadius:'50%', background:'radial-gradient(circle,rgba(59,130,246,.15) 0%,transparent 70%)', animation:'float 6s ease-in-out infinite', pointerEvents:'none' }}/>

      {/* Grid overlay */}
      <div style={{ position:'absolute', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.05) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none' }}/>

      <div className="fadeUp" style={{ width:'100%', maxWidth:420, padding:'0 20px', position:'relative', zIndex:1 }}>
        {/* Logo */}
        <div style={{ textAlign:'center', marginBottom:40 }}>
          <div style={{
            width:72, height:72, borderRadius:20, margin:'0 auto 16px',
            background:'linear-gradient(135deg,#7c3aed,#a855f7)',
            display:'flex', alignItems:'center', justifyContent:'center',
            fontSize:36, boxShadow:'0 0 40px rgba(139,92,246,.5)', animation:'glow 3s ease-in-out infinite',
          }}>🛡️</div>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:32, fontWeight:800, letterSpacing:-1, marginBottom:6 }}>
            Gig<span style={{ color:'#a855f7' }}>Shield</span>
          </h1>
          <p style={{ color:'#64748b', fontSize:14 }}>Parametric Income Insurance for Delivery Partners</p>
        </div>

        {/* Card */}
        <div className="glass" style={{ padding:36 }}>
          <h2 style={{ fontSize:20, fontWeight:700, marginBottom:24, textAlign:'center' }}>Welcome Back 👋</h2>
          <form onSubmit={handle}>
            {[
              { label:'Mobile Number', key:'phone', type:'tel', placeholder:'+91 98XXXXXXXX' },
              { label:'Password',      key:'password', type:'password', placeholder:'Enter your password' },
            ].map(f => (
              <div key={f.key} style={{ marginBottom:18 }}>
                <label style={{ fontSize:11, color:'#94a3b8', letterSpacing:1.5, fontWeight:700, display:'block', marginBottom:8 }}>
                  {f.label.toUpperCase()}
                </label>
                <input
                  type={f.type} placeholder={f.placeholder} value={form[f.key]}
                  onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                  required
                  style={{
                    width:'100%', padding:'13px 16px',
                    background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)',
                    borderRadius:12, color:'#f1f5f9', fontSize:14,
                    fontFamily:"'Inter',sans-serif",
                  }}
                />
              </div>
            ))}

            <button type="submit" disabled={loading}
              style={{
                width:'100%', padding:'14px',
                background: loading ? '#1e293b' : 'linear-gradient(135deg,#7c3aed,#a855f7)',
                border:'none', borderRadius:12, color:'#fff',
                fontSize:15, fontWeight:700, cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 24px rgba(139,92,246,.4)',
                fontFamily:"'Syne',sans-serif", letterSpacing:.3,
              }}>
              {loading ? '⏳ Signing in...' : '🔐 Sign In'}
            </button>
          </form>

          <p style={{ textAlign:'center', marginTop:20, fontSize:13, color:'#64748b' }}>
            New delivery partner?{' '}
            <Link to="/register" style={{ color:'#a78bfa', fontWeight:700, textDecoration:'none' }}>
              Join GigShield →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to:'/dashboard', icon:'📊', label:'Dashboard' },
  { to:'/workers',   icon:'🛵', label:'Workers'   },
  { to:'/claims',    icon:'⚡', label:'Claims'     },
  { to:'/analytics', icon:'📈', label:'Analytics'  },
];

export default function Sidebar() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <aside style={{
      width: 220, minHeight:'100vh', flexShrink:0,
      background:'rgba(255,255,255,.02)',
      borderRight:'1px solid rgba(99,102,241,.12)',
      display:'flex', flexDirection:'column',
      position:'sticky', top:0, height:'100vh',
    }}>
      {/* Logo */}
      <div style={{ padding:'24px 20px 20px', borderBottom:'1px solid rgba(255,255,255,.06)' }}>
        <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'linear-gradient(135deg,#4f46e5,#6366f1)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18, boxShadow:'0 0 20px rgba(99,102,241,.4)' }}>🛡️</div>
          <div>
            <div style={{ fontFamily:"'Syne',sans-serif", fontWeight:900, fontSize:15, letterSpacing:-.3 }}>
              Gig<span style={{ color:'#6366f1' }}>Shield</span>
            </div>
            <div style={{ fontSize:9, color:'#4f46e5', letterSpacing:1.8, fontWeight:700 }}>ADMIN</div>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ flex:1, padding:'16px 12px' }}>
        {NAV.map(n => (
          <NavLink key={n.to} to={n.to}
            style={({ isActive }) => ({
              display:'flex', alignItems:'center', gap:10,
              padding:'10px 14px', borderRadius:10, marginBottom:4,
              textDecoration:'none', fontSize:13, fontWeight:600,
              background: isActive ? 'rgba(99,102,241,.18)' : 'transparent',
              color: isActive ? '#818cf8' : '#64748b',
              border: isActive ? '1px solid rgba(99,102,241,.25)' : '1px solid transparent',
              transition:'all .15s',
            })}>
            <span style={{ fontSize:17 }}>{n.icon}</span>
            {n.label}
          </NavLink>
        ))}
      </nav>

      {/* Admin info */}
      <div style={{ padding:'16px 16px 20px', borderTop:'1px solid rgba(255,255,255,.06)' }}>
        <div style={{ marginBottom:12 }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#e2e8f0' }}>{admin?.name}</div>
          <div style={{ fontSize:10, color:'#475569' }}>{admin?.email}</div>
        </div>
        <button onClick={handleLogout}
          style={{ width:'100%', padding:'8px', borderRadius:8, border:'1px solid rgba(239,68,68,.25)', background:'rgba(239,68,68,.08)', color:'#f87171', fontSize:12, fontWeight:700, cursor:'pointer' }}>
          🚪 Sign Out
        </button>
      </div>
    </aside>
  );
}

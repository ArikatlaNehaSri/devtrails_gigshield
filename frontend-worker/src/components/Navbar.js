import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/login'); };

  const links = [
    { to: '/dashboard', label: 'Dashboard', icon: '📊' },
    { to: '/policy',    label: 'My Policy',  icon: '🛡️' },
    { to: '/claims',    label: 'My Claims',  icon: '⚡' },
  ];

  return (
    <nav style={{
      position: 'sticky', top: 0, zIndex: 100,
      background: 'rgba(5,9,20,0.85)', backdropFilter: 'blur(20px)',
      borderBottom: '1px solid rgba(139,92,246,0.15)',
      padding: '0 24px',
      display: 'flex', alignItems: 'center', height: 60, gap: 8,
    }}>
      {/* Logo */}
      <div style={{ display:'flex', alignItems:'center', gap:10, marginRight:24 }}>
        <div style={{
          width:36, height:36, borderRadius:10,
          background:'linear-gradient(135deg,#7c3aed,#a855f7)',
          display:'flex', alignItems:'center', justifyContent:'center',
          fontSize:18, boxShadow:'0 0 20px rgba(139,92,246,.4)',
        }}>🛡️</div>
        <span style={{ fontFamily:"'Syne',sans-serif", fontWeight:800, fontSize:16, letterSpacing:-0.3 }}>
          Gig<span style={{ color:'#a855f7' }}>Shield</span>
        </span>
      </div>

      {/* Nav Links */}
      <div style={{ display:'flex', gap:4, flex:1 }}>
        {links.map(l => (
          <NavLink key={l.to} to={l.to}
            style={({ isActive }) => ({
              padding:'6px 16px', borderRadius:8, fontSize:13, fontWeight:600,
              textDecoration:'none',
              background: isActive ? 'rgba(139,92,246,.2)' : 'transparent',
              color: isActive ? '#a78bfa' : '#94a3b8',
              border: isActive ? '1px solid rgba(139,92,246,.3)' : '1px solid transparent',
              transition: 'all .15s',
            })}>
            {l.icon} {l.label}
          </NavLink>
        ))}
      </div>

      {/* User + Logout */}
      <div style={{ display:'flex', alignItems:'center', gap:12 }}>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:13, fontWeight:600 }}>{user?.name}</div>
          <div style={{ fontSize:10, color:'#64748b' }}>{user?.platform} · {user?.city}</div>
        </div>
        <button onClick={handleLogout}
          style={{
            padding:'6px 14px', borderRadius:8, border:'1px solid rgba(239,68,68,.3)',
            background:'rgba(239,68,68,.1)', color:'#f87171',
            fontSize:12, fontWeight:700, cursor:'pointer',
          }}>
          Logout
        </button>
      </div>
    </nav>
  );
}

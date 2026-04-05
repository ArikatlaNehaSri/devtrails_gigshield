import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login     from './pages/Login';
import Dashboard from './pages/Dashboard';
import Workers   from './pages/Workers';
import Claims    from './pages/Claims';
import Analytics from './pages/Analytics';
import Sidebar   from './components/Sidebar';

function PrivateRoute({ children }) {
  const { admin, loading } = useAuth();
  if (loading) return <Loader />;
  return admin ? children : <Navigate to="/login" replace />;
}

function Layout({ children }) {
  return (
    <div style={{ display:'flex', minHeight:'100vh', background:'#020611' }}>
      <Sidebar />
      <main style={{ flex:1, overflow:'auto' }}>{children}</main>
    </div>
  );
}

function Loader() {
  return (
    <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#020611' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontSize:48, marginBottom:12, animation:'spin 1.5s linear infinite', display:'inline-block' }}>⚙️</div>
        <div style={{ color:'#6366f1', fontWeight:700, letterSpacing:2, fontSize:12 }}>LOADING ADMIN…</div>
      </div>
      <style>{`@keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}

function AppInner() {
  const { admin } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/dashboard" element={<PrivateRoute><Layout><Dashboard /></Layout></PrivateRoute>} />
      <Route path="/workers"   element={<PrivateRoute><Layout><Workers /></Layout></PrivateRoute>} />
      <Route path="/claims"    element={<PrivateRoute><Layout><Claims /></Layout></PrivateRoute>} />
      <Route path="/analytics" element={<PrivateRoute><Layout><Analytics /></Layout></PrivateRoute>} />
      <Route path="*" element={<Navigate to={admin ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <style>{`
        @keyframes spin{from{transform:rotate(0)}to{transform:rotate(360deg)}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:none}}
        @keyframes pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.6;transform:scale(1.4)}}
        @keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}
        @keyframes glow{0%,100%{box-shadow:0 0 20px rgba(99,102,241,.3)}50%{box-shadow:0 0 40px rgba(99,102,241,.6)}}
        @keyframes shimmer{0%{opacity:.5}50%{opacity:1}100%{opacity:.5}}
        .fadeUp{animation:fadeUp .5s ease both}
        .glass{background:rgba(255,255,255,.03);backdrop-filter:blur(20px);border:1px solid rgba(255,255,255,.07);border-radius:16px}
        input:focus,select:focus{outline:none;border-color:#6366f1!important;box-shadow:0 0 0 3px rgba(99,102,241,.15)}
        button{transition:all .2s;font-family:'Inter',sans-serif}
        button:hover{opacity:.88}
      `}</style>
      <AppInner />
    </AuthProvider>
  );
}

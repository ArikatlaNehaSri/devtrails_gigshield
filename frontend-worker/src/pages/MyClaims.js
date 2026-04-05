import React, { useState, useEffect } from 'react';
import api from '../utils/api';

const STATUS_COLOR = { paid:'#22c55e', processing:'#6366f1', approved:'#6366f1', initiated:'#6366f1', fraud_check:'#f97316', rejected:'#ef4444', failed:'#ef4444' };
const TYPE_ICON    = { rain:'🌧️', flood:'🌊', heat:'🌡️', aqi:'😷', cyclone:'🌀', hail:'🧊', strike:'🚫', curfew:'🔒', zone:'🚧' };

function ClaimCard({ claim }) {
  const [open, setOpen] = useState(false);
  const sc = STATUS_COLOR[claim.status] || '#94a3b8';
  return (
    <div style={{ background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:16, overflow:'hidden', transition:'all .2s' }}>
      <div onClick={() => setOpen(o => !o)}
        style={{ padding:'16px 20px', cursor:'pointer', display:'flex', alignItems:'center', gap:14 }}>
        <div style={{ width:44, height:44, borderRadius:12, background:'rgba(139,92,246,.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, flexShrink:0 }}>
          {TYPE_ICON[claim.disruptionType] || '⚡'}
        </div>
        <div style={{ flex:1 }}>
          <div style={{ fontWeight:700, fontSize:14 }}>{claim.disruptionValue}</div>
          <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>
            {claim.city} · {new Date(claim.createdAt).toLocaleDateString('en-IN', { day:'numeric', month:'short', year:'numeric' })} · {claim.triggerType}
          </div>
        </div>
        <div style={{ textAlign:'right', marginRight:8 }}>
          <div style={{ fontSize:20, fontWeight:900, color:'#22c55e', fontFamily:"'Syne',sans-serif" }}>₹{claim.payoutAmount.toLocaleString('en-IN')}</div>
          <span style={{ fontSize:10, fontWeight:800, color:sc, background:sc+'22', padding:'2px 10px', borderRadius:99 }}>
            {claim.status.replace('_',' ').toUpperCase()}
          </span>
        </div>
        <div style={{ color:'#475569', fontSize:16 }}>{open ? '▲' : '▼'}</div>
      </div>

      {open && (
        <div style={{ padding:'0 20px 18px', borderTop:'1px solid rgba(255,255,255,.05)', animation:'fadeUp .3s ease both' }}>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:10, marginTop:14 }}>
            {[
              ['Claim ID',       claim.claimId],
              ['Disruption',     claim.disruptionType?.toUpperCase()],
              ['Hours Lost',     `${claim.hoursLost} hrs`],
              ['Plan at Claim',  claim.planAtClaim?.toUpperCase()],
              ['Fraud Score',    `${claim.fraudScore}/100`],
              ['Status',         claim.status.replace('_',' ')],
            ].map(([k,v]) => (
              <div key={k} style={{ background:'rgba(255,255,255,.03)', borderRadius:8, padding:'10px 12px' }}>
                <div style={{ fontSize:9, color:'#64748b', letterSpacing:.8 }}>{k.toUpperCase()}</div>
                <div style={{ fontSize:13, fontWeight:700, marginTop:3, fontFamily: k==='Claim ID'?"'Courier New',monospace":'inherit' }}>{v}</div>
              </div>
            ))}
          </div>
          {claim.status === 'paid' && (
            <div style={{ marginTop:12, padding:'10px 14px', background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.2)', borderRadius:10 }}>
              <div style={{ fontSize:13, fontWeight:700, color:'#22c55e', marginBottom:4 }}>✅ Payment Confirmed</div>
              {claim.payoutUtr && <div style={{ fontSize:11, color:'#94a3b8' }}>UTR: <span style={{ fontFamily:"'Courier New',monospace", color:'#86efac' }}>{claim.payoutUtr}</span></div>}
              {claim.paidAt && <div style={{ fontSize:11, color:'#94a3b8', marginTop:2 }}>Paid: {new Date(claim.paidAt).toLocaleString('en-IN')}</div>}
              <div style={{ fontSize:11, color:'#94a3b8', marginTop:2 }}>UPI: <span style={{ fontFamily:"'Courier New',monospace" }}>{claim.upiId}</span></div>
            </div>
          )}
          {claim.status === 'fraud_check' && (
            <div style={{ marginTop:12, padding:'10px 14px', background:'rgba(249,115,22,.08)', border:'1px solid rgba(249,115,22,.2)', borderRadius:10, fontSize:13, color:'#fdba74' }}>
              ⏳ Your claim is under manual review. We'll notify you via SMS once processed.
            </div>
          )}
          {claim.status === 'rejected' && (
            <div style={{ marginTop:12, padding:'10px 14px', background:'rgba(239,68,68,.08)', border:'1px solid rgba(239,68,68,.2)', borderRadius:10, fontSize:13, color:'#fca5a5' }}>
              ❌ Claim rejected: {claim.rejectionReason || 'Does not meet eligibility criteria'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default function MyClaims() {
  const [claims,  setClaims]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');

  useEffect(() => {
    api.get('/claims/my')
      .then(r => setClaims(r.data.claims || []))
      .finally(() => setLoading(false));
  }, []);

  const filtered = filter === 'all' ? claims : claims.filter(c => c.status === filter);
  const paidTotal = claims.filter(c => c.status === 'paid').reduce((s,c) => s + c.payoutAmount, 0);

  return (
    <div style={{ minHeight:'100vh', background:'#050914', position:'relative', overflow:'hidden' }}>
      <Orbs />
      <div style={{ maxWidth:860, margin:'0 auto', padding:'32px 24px', position:'relative', zIndex:1 }}>
        <div className="fadeUp" style={{ marginBottom:28 }}>
          <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:26, fontWeight:900, letterSpacing:-0.5 }}>My Claims ⚡</h1>
          <p style={{ color:'#64748b', fontSize:13, marginTop:4 }}>All your parametric income protection payouts</p>
        </div>

        {/* Stats */}
        <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:14, marginBottom:24 }}>
          {[
            ['💰','Total Received',`₹${paidTotal.toLocaleString('en-IN')}`,'#22c55e'],
            ['📋','Total Claims',claims.length,'#6366f1'],
            ['✅','Paid',claims.filter(c=>c.status==='paid').length,'#22c55e'],
            ['⏳','Pending',claims.filter(c=>['initiated','approved','fraud_check'].includes(c.status)).length,'#f59e0b'],
          ].map(([icon,label,val,color]) => (
            <div key={label} style={{ background:'rgba(255,255,255,.04)', border:'1px solid rgba(255,255,255,.07)', borderRadius:14, padding:'16px 18px' }}>
              <div style={{ fontSize:24, marginBottom:8 }}>{icon}</div>
              <div style={{ fontSize:22, fontWeight:900, color, fontFamily:"'Syne',sans-serif" }}>{val}</div>
              <div style={{ fontSize:12, color:'#94a3b8', marginTop:2 }}>{label}</div>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="fadeUp" style={{ display:'flex', gap:8, marginBottom:18, flexWrap:'wrap' }}>
          {['all','paid','initiated','fraud_check','rejected'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              style={{
                padding:'7px 18px', borderRadius:99, border:'1px solid',
                fontSize:12, fontWeight:700, cursor:'pointer', fontFamily:"'Inter',sans-serif",
                borderColor: filter===f ? '#8b5cf6' : 'rgba(255,255,255,.1)',
                background:  filter===f ? 'rgba(139,92,246,.2)' : 'rgba(255,255,255,.03)',
                color:       filter===f ? '#a78bfa' : '#64748b',
                transition:'all .15s',
              }}>
              {f === 'fraud_check' ? 'Under Review' : f.charAt(0).toUpperCase() + f.slice(1)}
              {' '}
              <span style={{ opacity:.7 }}>({f==='all' ? claims.length : claims.filter(c=>c.status===f).length})</span>
            </button>
          ))}
        </div>

        {/* Claims list */}
        {loading ? (
          <div style={{ textAlign:'center', padding:'60px 0', color:'#475569' }}>
            <div style={{ fontSize:36, animation:'spin 1.5s linear infinite', display:'inline-block', marginBottom:12 }}>🛡️</div>
            <div>Loading your claims…</div>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign:'center', padding:'60px 0' }}>
            <div style={{ fontSize:56, marginBottom:16 }}>📭</div>
            <h3 style={{ fontFamily:"'Syne',sans-serif", fontSize:18, fontWeight:800, marginBottom:8 }}>No claims found</h3>
            <p style={{ color:'#64748b', fontSize:14 }}>
              {filter === 'all'
                ? 'Claims are triggered automatically when disruptions occur in your city'
                : `No ${filter} claims`}
            </p>
          </div>
        ) : (
          <div style={{ display:'flex', flexDirection:'column', gap:12 }}>
            {filtered.map(c => <ClaimCard key={c._id} claim={c} />)}
          </div>
        )}
      </div>
    </div>
  );
}

function Orbs() {
  return (
    <>
      <div style={{ position:'fixed', top:'-15%', left:'-8%', width:600, height:600, borderRadius:'50%', background:'radial-gradient(circle,rgba(124,58,237,.1) 0%,transparent 70%)', animation:'float 11s ease-in-out infinite', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', bottom:'-15%', right:'-8%', width:500, height:500, borderRadius:'50%', background:'radial-gradient(circle,rgba(168,85,247,.09) 0%,transparent 70%)', animation:'float 14s ease-in-out infinite reverse', pointerEvents:'none', zIndex:0 }}/>
      <div style={{ position:'fixed', inset:0, backgroundImage:'linear-gradient(rgba(139,92,246,.03) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.03) 1px,transparent 1px)', backgroundSize:'60px 60px', pointerEvents:'none', zIndex:0 }}/>
    </>
  );
}

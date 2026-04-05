import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const STATUS_COLOR = { paid:'#22c55e', processing:'#6366f1', approved:'#6366f1', initiated:'#94a3b8', fraud_check:'#f97316', rejected:'#ef4444', failed:'#ef4444' };
const TYPE_ICON    = { rain:'🌧️', flood:'🌊', heat:'🌡️', aqi:'😷', cyclone:'🌀', hail:'🧊', strike:'🚫', curfew:'🔒', zone:'🚧' };

export default function Claims() {
  const [claims,  setClaims]  = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [page,    setPage]    = useState(1);
  const [acting,  setActing]  = useState(null);
  const [selected,setSelected]= useState(null);

  const load = () => {
    setLoading(true);
    const params = { page, limit:15 };
    if (filter !== 'all') params.status = filter;
    api.get('/admin/claims', { params })
      .then(r => { setClaims(r.data.claims); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter, page]);

  const approve = async (id) => {
    setActing(id);
    try {
      await api.post(`/admin/claims/${id}/approve`, { note:'Approved via admin panel' });
      toast.success('✅ Claim approved & payout initiated');
      load();
      setSelected(null);
    } catch (err) { toast.error(err.response?.data?.message || 'Approval failed'); }
    finally { setActing(null); }
  };

  const reject = async (id) => {
    const reason = window.prompt('Enter rejection reason:');
    if (!reason) return;
    setActing(id);
    try {
      await api.post(`/admin/claims/${id}/reject`, { reason });
      toast.success('Claim rejected');
      load();
      setSelected(null);
    } catch (err) { toast.error('Rejection failed'); }
    finally { setActing(null); }
  };

  const claim = selected ? claims.find(c => c._id === selected) : null;

  return (
    <div style={{ padding:28 }}>
      <div className="fadeUp" style={{ marginBottom:24 }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, letterSpacing:-.5 }}>Claims Engine ⚡</h1>
        <p style={{ color:'#475569', fontSize:13, marginTop:4 }}>Review, approve and process all income protection claims — {total} total</p>
      </div>

      {/* Filters */}
      <div className="fadeUp" style={{ display:'flex', gap:8, marginBottom:18, flexWrap:'wrap' }}>
        {['all','initiated','fraud_check','approved','paid','rejected','failed'].map(f => (
          <button key={f} onClick={() => { setFilter(f); setPage(1); }}
            style={{ padding:'7px 16px', borderRadius:99, border:'1px solid', fontSize:11, fontWeight:700, cursor:'pointer',
              borderColor: filter===f ? (STATUS_COLOR[f]||'#6366f1') : 'rgba(255,255,255,.1)',
              background:  filter===f ? (STATUS_COLOR[f]||'#6366f1')+'22' : 'transparent',
              color:       filter===f ? (STATUS_COLOR[f]||'#818cf8') : '#64748b' }}>
            {f === 'fraud_check' ? '🔍 Review' : f === 'all' ? 'All' : f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns: claim ? '1fr 380px' : '1fr', gap:20 }}>
        {/* Table */}
        <div className="glass fadeUp" style={{ overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1.1fr 0.9fr 1fr 0.7fr 0.6fr 0.6fr 0.8fr', padding:'11px 16px', borderBottom:'1px solid rgba(255,255,255,.06)', fontSize:10, color:'#64748b', letterSpacing:.8 }}>
            {['CLAIM ID','WORKER','DISRUPTION','PAYOUT','FRAUD','STATUS','DATE'].map(h => <div key={h}>{h}</div>)}
          </div>
          {loading ? (
            <div style={{ textAlign:'center', padding:'40px 0', color:'#475569' }}>
              <div style={{ fontSize:28, animation:'spin 1.5s linear infinite', display:'inline-block', marginBottom:8 }}>⚙️</div>
              <div style={{ fontSize:13 }}>Loading claims…</div>
            </div>
          ) : claims.length === 0 ? (
            <div style={{ textAlign:'center', padding:'40px 0', color:'#475569', fontSize:13 }}>No claims found</div>
          ) : claims.map((c, i) => {
            const sc = STATUS_COLOR[c.status] || '#94a3b8';
            return (
              <div key={c._id} onClick={() => setSelected(selected===c._id ? null : c._id)}
                style={{ display:'grid', gridTemplateColumns:'1.1fr 0.9fr 1fr 0.7fr 0.6fr 0.6fr 0.8fr', padding:'11px 16px', borderBottom:'1px solid rgba(255,255,255,.04)', fontSize:12, cursor:'pointer', alignItems:'center',
                  background: selected===c._id ? 'rgba(99,102,241,.07)' : i%2===0?'transparent':'rgba(255,255,255,.01)', transition:'background .15s' }}>
                <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:10, color:'#818cf8' }}>{c.claimId}</div>
                <div>
                  <div style={{ fontWeight:600 }}>{c.worker?.name || '—'}</div>
                  <div style={{ fontSize:10, color:'#64748b' }}>{c.worker?.platform}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <span>{TYPE_ICON[c.disruptionType]||'⚡'}</span>
                  <span style={{ color:'#94a3b8', fontSize:11 }}>{c.disruptionValue?.slice(0,20)}</span>
                </div>
                <div style={{ fontWeight:800, color:'#22c55e', fontFamily:"'Syne',sans-serif" }}>₹{c.payoutAmount?.toLocaleString('en-IN')}</div>
                <div style={{ fontWeight:700, color: c.fraudScore>=70?'#ef4444':c.fraudScore>=35?'#f59e0b':'#22c55e' }}>{c.fraudScore}/100</div>
                <div><span style={{ fontSize:10, fontWeight:700, color:sc, background:sc+'22', padding:'2px 8px', borderRadius:99 }}>{c.status?.replace('_',' ').toUpperCase()}</span></div>
                <div style={{ color:'#64748b', fontSize:11 }}>{new Date(c.createdAt).toLocaleDateString('en-IN')}</div>
              </div>
            );
          })}
        </div>

        {/* Detail panel */}
        {claim && (
          <div className="glass fadeUp" style={{ padding:22, alignSelf:'start' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
              <div style={{ fontFamily:"'Syne',sans-serif", fontSize:16, fontWeight:900 }}>Claim Detail</div>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', color:'#64748b', cursor:'pointer', fontSize:18 }}>✕</button>
            </div>

            {/* Fraud score */}
            <div style={{ marginBottom:16, padding:'12px 14px', background: claim.fraudScore>=70?'rgba(239,68,68,.08)':claim.fraudScore>=35?'rgba(245,158,11,.08)':'rgba(34,197,94,.08)',
              border:`1px solid ${claim.fraudScore>=70?'rgba(239,68,68,.25)':claim.fraudScore>=35?'rgba(245,158,11,.25)':'rgba(34,197,94,.25)'}`, borderRadius:10 }}>
              <div style={{ display:'flex', justifyContent:'space-between', marginBottom:6 }}>
                <span style={{ fontSize:12, fontWeight:700 }}>🔍 Fraud Score</span>
                <span style={{ fontSize:16, fontWeight:900, color: claim.fraudScore>=70?'#ef4444':claim.fraudScore>=35?'#f59e0b':'#22c55e', fontFamily:"'Syne',sans-serif" }}>{claim.fraudScore}/100</span>
              </div>
              <div style={{ height:5, background:'rgba(255,255,255,.07)', borderRadius:99 }}>
                <div style={{ height:'100%', width:`${claim.fraudScore}%`, background: claim.fraudScore>=70?'#ef4444':claim.fraudScore>=35?'#f59e0b':'#22c55e', borderRadius:99 }}/>
              </div>
              {claim.fraudFlags?.length > 0 && (
                <div style={{ marginTop:8 }}>
                  {claim.fraudFlags.map((f,i) => (
                    <div key={i} style={{ fontSize:10, color:'#fca5a5', marginTop:3 }}>⚠ {f}</div>
                  ))}
                </div>
              )}
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:16 }}>
              {[
                ['Claim ID',   claim.claimId],
                ['Worker',     claim.worker?.name],
                ['Platform',   claim.worker?.platform],
                ['City',       claim.city],
                ['Disruption', claim.disruptionType],
                ['Value',      claim.disruptionValue],
                ['Hours Lost', `${claim.hoursLost} hrs`],
                ['Plan',       claim.planAtClaim?.toUpperCase()],
                ['UPI',        claim.upiId || '—'],
                ['Trigger',    claim.triggerType],
              ].map(([k,v]) => (
                <div key={k} style={{ background:'rgba(255,255,255,.03)', borderRadius:7, padding:'7px 10px' }}>
                  <div style={{ fontSize:9, color:'#64748b', letterSpacing:.8 }}>{k.toUpperCase()}</div>
                  <div style={{ fontSize:11, fontWeight:600, marginTop:2 }}>{v || '—'}</div>
                </div>
              ))}
            </div>

            {/* Actions */}
            {['initiated','fraud_check'].includes(claim.status) && (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                <button onClick={() => approve(claim._id)} disabled={acting===claim._id}
                  style={{ padding:'10px', background:'linear-gradient(135deg,#16a34a,#22c55e)', border:'none', borderRadius:8, color:'#fff', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                  {acting===claim._id ? '⏳' : '✅ Approve + Pay'}
                </button>
                <button onClick={() => reject(claim._id)} disabled={acting===claim._id}
                  style={{ padding:'10px', background:'rgba(239,68,68,.12)', border:'1px solid rgba(239,68,68,.3)', borderRadius:8, color:'#f87171', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                  ❌ Reject
                </button>
              </div>
            )}
            {claim.status === 'paid' && (
              <div style={{ padding:'10px 14px', background:'rgba(34,197,94,.08)', border:'1px solid rgba(34,197,94,.2)', borderRadius:8, fontSize:12 }}>
                ✅ Paid {new Date(claim.paidAt).toLocaleString('en-IN')}<br/>
                {claim.payoutUtr && <span style={{ fontFamily:"'JetBrains Mono',monospace", color:'#86efac' }}>UTR: {claim.payoutUtr}</span>}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pagination */}
      {total > 15 && (
        <div style={{ display:'flex', justifyContent:'center', gap:8, marginTop:20 }}>
          <button onClick={() => setPage(p=>Math.max(1,p-1))} disabled={page===1}
            style={{ padding:'7px 16px', borderRadius:8, border:'1px solid rgba(255,255,255,.1)', background:'transparent', color:'#94a3b8', cursor:'pointer', fontSize:13 }}>← Prev</button>
          <span style={{ padding:'7px 16px', color:'#64748b', fontSize:13 }}>Page {page} of {Math.ceil(total/15)}</span>
          <button onClick={() => setPage(p=>p+1)} disabled={page >= Math.ceil(total/15)}
            style={{ padding:'7px 16px', borderRadius:8, border:'1px solid rgba(255,255,255,.1)', background:'transparent', color:'#94a3b8', cursor:'pointer', fontSize:13 }}>Next →</button>
        </div>
      )}
    </div>
  );
}

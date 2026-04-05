import React, { useState, useEffect } from 'react';
import api from '../utils/api';
import toast from 'react-hot-toast';

const PLAN_COLOR = { basic:'#22c55e', plus:'#f59e0b', pro:'#8b5cf6' };
const STATUS_COLOR = { active:'#22c55e', pending:'#f59e0b', suspended:'#ef4444' };

export default function Workers() {
  const [workers, setWorkers] = useState([]);
  const [total,   setTotal]   = useState(0);
  const [loading, setLoading] = useState(true);
  const [filter,  setFilter]  = useState('all');
  const [search,  setSearch]  = useState('');
  const [selected,setSelected]= useState(null);
  const [suspending, setSuspending] = useState(false);

  const load = () => {
    setLoading(true);
    const params = {};
    if (filter !== 'all') params.status = filter;
    api.get('/admin/workers', { params })
      .then(r => { setWorkers(r.data.workers); setTotal(r.data.total); })
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [filter]);

  const suspend = async (id) => {
    if (!window.confirm('Suspend this worker?')) return;
    setSuspending(true);
    try {
      await api.put(`/admin/workers/${id}/suspend`);
      toast.success('Worker suspended');
      load();
      setSelected(null);
    } catch (err) { toast.error('Failed to suspend'); }
    finally { setSuspending(false); }
  };

  const filtered = workers.filter(w =>
    !search || w.name?.toLowerCase().includes(search.toLowerCase()) || w.phone?.includes(search) || w.city?.toLowerCase().includes(search.toLowerCase())
  );

  const worker = selected ? workers.find(w => w._id === selected) : null;
  const planColor = worker ? (PLAN_COLOR[worker.plan] || '#6366f1') : '#6366f1';

  return (
    <div style={{ padding:28 }}>
      <div className="fadeUp" style={{ marginBottom:24 }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, letterSpacing:-.5 }}>Workers 🛵</h1>
        <p style={{ color:'#475569', fontSize:13, marginTop:4 }}>Manage all enrolled delivery partners — {total} total</p>
      </div>

      {/* Controls */}
      <div className="fadeUp" style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
        <input placeholder="Search name, phone, city…" value={search} onChange={e => setSearch(e.target.value)}
          style={{ flex:1, minWidth:200, padding:'10px 14px', background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.1)', borderRadius:10, color:'#e2e8f0', fontSize:13, fontFamily:"'Inter',sans-serif" }}/>
        {['all','active','pending','suspended'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            style={{ padding:'8px 18px', borderRadius:99, border:'1px solid', fontSize:12, fontWeight:700, cursor:'pointer',
              borderColor: filter===f ? '#6366f1' : 'rgba(255,255,255,.1)',
              background:  filter===f ? 'rgba(99,102,241,.2)' : 'transparent',
              color:       filter===f ? '#818cf8' : '#64748b' }}>
            {f.charAt(0).toUpperCase()+f.slice(1)}
          </button>
        ))}
      </div>

      <div style={{ display:'grid', gridTemplateColumns: worker ? '1fr 360px' : '1fr', gap:20 }}>
        {/* Table */}
        <div className="glass fadeUp" style={{ overflow:'hidden' }}>
          <div style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr 0.8fr 0.8fr 0.7fr 0.7fr', padding:'12px 18px', borderBottom:'1px solid rgba(255,255,255,.06)', fontSize:10, color:'#64748b', letterSpacing:1 }}>
            {['PARTNER','PLATFORM / CITY','PLAN','RISK','EARNINGS','STATUS'].map(h => <div key={h}>{h}</div>)}
          </div>
          {loading ? (
            <div style={{ textAlign:'center', padding:'40px 0', color:'#475569' }}>
              <div style={{ fontSize:28, animation:'spin 1.5s linear infinite', display:'inline-block', marginBottom:8 }}>⚙️</div>
              <div style={{ fontSize:13 }}>Loading workers…</div>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{ textAlign:'center', padding:'40px 0', color:'#475569', fontSize:13 }}>No workers found</div>
          ) : filtered.map((w, i) => (
            <div key={w._id} onClick={() => setSelected(selected===w._id ? null : w._id)}
              style={{ display:'grid', gridTemplateColumns:'1.5fr 1fr 0.8fr 0.8fr 0.7fr 0.7fr', padding:'12px 18px', borderBottom:'1px solid rgba(255,255,255,.04)', fontSize:13, cursor:'pointer', alignItems:'center',
                background: selected===w._id ? 'rgba(99,102,241,.08)' : i%2===0 ? 'transparent' : 'rgba(255,255,255,.01)', transition:'background .15s' }}>
              <div>
                <div style={{ fontWeight:700 }}>{w.name}</div>
                <div style={{ fontSize:10, color:'#64748b', fontFamily:"'JetBrains Mono',monospace" }}>{w._id?.slice(-8)}</div>
              </div>
              <div style={{ color:'#94a3b8', fontSize:12 }}>{w.platform}<br/><span style={{ fontSize:10, color:'#475569' }}>{w.city}</span></div>
              <div>
                {w.plan ? <span style={{ fontSize:11, fontWeight:700, color:PLAN_COLOR[w.plan]||'#6366f1', background:(PLAN_COLOR[w.plan]||'#6366f1')+'22', padding:'2px 8px', borderRadius:99 }}>{w.plan?.toUpperCase()}</span>
                : <span style={{ fontSize:11, color:'#475569' }}>—</span>}
              </div>
              <div style={{ fontWeight:700, color: w.riskScore>75?'#ef4444':w.riskScore>50?'#f59e0b':'#22c55e', fontFamily:"'Syne',sans-serif" }}>{w.riskScore || 0}</div>
              <div style={{ fontFamily:"'JetBrains Mono',monospace", fontSize:12, color:'#94a3b8' }}>₹{w.weeklyEarning?.toLocaleString('en-IN')}</div>
              <div>
                <span style={{ fontSize:10, fontWeight:700, color:STATUS_COLOR[w.status]||'#94a3b8', background:(STATUS_COLOR[w.status]||'#94a3b8')+'22', padding:'2px 8px', borderRadius:99 }}>
                  {w.status?.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Detail panel */}
        {worker && (
          <div className="glass fadeUp" style={{ padding:22, alignSelf:'start' }}>
            <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:18 }}>
              <div>
                <div style={{ fontSize:18, fontWeight:800, fontFamily:"'Syne',sans-serif" }}>{worker.name}</div>
                <div style={{ fontSize:11, color:'#64748b', marginTop:2 }}>{worker.phone}</div>
              </div>
              <button onClick={() => setSelected(null)} style={{ background:'none', border:'none', color:'#64748b', cursor:'pointer', fontSize:18 }}>✕</button>
            </div>

            {/* Risk bar */}
            <div style={{ marginBottom:18 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, marginBottom:6 }}>
                <span style={{ color:'#94a3b8' }}>Risk Score</span>
                <span style={{ color: worker.riskScore>75?'#ef4444':worker.riskScore>50?'#f59e0b':'#22c55e', fontWeight:700 }}>{worker.riskScore || 0}/100</span>
              </div>
              <div style={{ height:6, background:'rgba(255,255,255,.07)', borderRadius:99 }}>
                <div style={{ height:'100%', width:`${worker.riskScore||0}%`, background: worker.riskScore>75?'#ef4444':worker.riskScore>50?'#f59e0b':'#22c55e', borderRadius:99, transition:'width 1s ease' }}/>
              </div>
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:18 }}>
              {[
                ['Platform', worker.platform],
                ['City',     worker.city],
                ['Zone',     worker.zone],
                ['Hours',    worker.hoursPerDay],
                ['Weekly ₹', `₹${worker.weeklyEarning?.toLocaleString('en-IN')}`],
                ['Aadhaar',  `XXXX-${worker.aadhaarLast4}`],
                ['UPI',      worker.upiId || '—'],
                ['Joined',   new Date(worker.createdAt).toLocaleDateString('en-IN')],
              ].map(([k,v]) => (
                <div key={k} style={{ background:'rgba(255,255,255,.03)', borderRadius:8, padding:'8px 10px' }}>
                  <div style={{ fontSize:9, color:'#64748b', letterSpacing:.8 }}>{k.toUpperCase()}</div>
                  <div style={{ fontSize:12, fontWeight:600, marginTop:2, color:'#e2e8f0' }}>{v}</div>
                </div>
              ))}
            </div>

            {/* Policy badge */}
            <div style={{ padding:'12px 14px', background:`${planColor}12`, border:`1px solid ${planColor}25`, borderRadius:10, marginBottom:14 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                <span style={{ fontSize:13, fontWeight:700, color:planColor }}>{worker.plan ? worker.plan.toUpperCase() + ' PLAN' : 'No Policy'}</span>
                <span style={{ fontSize:10, fontWeight:800, color: worker.policyActive?'#22c55e':'#ef4444', background: worker.policyActive?'rgba(34,197,94,.15)':'rgba(239,68,68,.15)', padding:'2px 8px', borderRadius:99 }}>
                  {worker.policyActive ? 'ACTIVE' : 'INACTIVE'}
                </span>
              </div>
              {worker.policyId && <div style={{ fontSize:11, color:'#64748b', marginTop:4, fontFamily:"'JetBrains Mono',monospace" }}>{worker.policyId}</div>}
            </div>

            {worker.status === 'active' && (
              <button onClick={() => suspend(worker._id)} disabled={suspending}
                style={{ width:'100%', padding:'10px', background:'rgba(239,68,68,.1)', border:'1px solid rgba(239,68,68,.25)', borderRadius:10, color:'#f87171', fontWeight:700, cursor:'pointer', fontSize:13 }}>
                {suspending ? 'Suspending…' : '🚫 Suspend Worker'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

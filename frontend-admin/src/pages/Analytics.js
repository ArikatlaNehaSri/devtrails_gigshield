import React, { useState, useEffect } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import api from '../utils/api';

const COLORS = ['#6366f1','#22c55e','#f59e0b','#ef4444','#0ea5e9','#a855f7'];

export default function Analytics() {
  const [overview, setOverview] = useState(null);
  const [weekly,   setWeekly]   = useState([]);
  const [cities,   setCities]   = useState([]);
  const [loading,  setLoading]  = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/admin/analytics/overview').then(r => setOverview(r.data.data)),
      api.get('/admin/analytics/weekly').then(r => setWeekly(r.data.data)),
      api.get('/admin/analytics/cities').then(r => setCities(r.data.data)),
    ]).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ height:'100vh', display:'flex', alignItems:'center', justifyContent:'center' }}><div style={{ fontSize:40, animation:'spin 1.5s linear infinite' }}>📈</div></div>;

  const totalPremium = weekly.reduce((s,d) => s+d.premium,0);
  const totalPayout  = weekly.reduce((s,d) => s+d.payout,0);
  const lossRatio    = totalPremium>0 ? ((totalPayout/totalPremium)*100).toFixed(1) : 0;

  const cityPie = cities.slice(0,6).map((c,i) => ({ name:c._id, value:c.workers, fill:COLORS[i] }));

  const customTooltip = ({ active, payload, label }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{ background:'#1e293b', border:'1px solid rgba(99,102,241,.3)', borderRadius:10, padding:'10px 14px', fontSize:12 }}>
        <div style={{ fontWeight:700, marginBottom:6, color:'#e2e8f0' }}>{label}</div>
        {payload.map(p => <div key={p.name} style={{ color:p.color }}>₹{p.value?.toLocaleString('en-IN')}</div>)}
      </div>
    );
  };

  return (
    <div style={{ padding:28 }}>
      <div className="fadeUp" style={{ marginBottom:24 }}>
        <h1 style={{ fontFamily:"'Syne',sans-serif", fontSize:24, fontWeight:900, letterSpacing:-.5 }}>Analytics 📈</h1>
        <p style={{ color:'#475569', fontSize:13, marginTop:4 }}>Financial performance, risk exposure and operational metrics</p>
      </div>

      {/* KPI row */}
      <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:14, marginBottom:24 }}>
        {[
          ['📈','Loss Ratio',`${lossRatio}%`,lossRatio>80?'#ef4444':'#22c55e'],
          ['💰','Total Premiums',`₹${totalPremium.toLocaleString('en-IN')}`,'#6366f1'],
          ['📤','Total Payouts', `₹${totalPayout.toLocaleString('en-IN')}`,'#f59e0b'],
          ['🛵','Active Workers',overview?.activeWorkers||0,'#22c55e'],
          ['⏱️','Avg Payout','< 4 hrs','#0ea5e9'],
        ].map(([icon,label,val,color]) => (
          <div key={label} style={{ background:'rgba(255,255,255,.03)', border:'1px solid rgba(255,255,255,.07)', borderRadius:14, padding:'16px 18px' }}>
            <div style={{ fontSize:24, marginBottom:8 }}>{icon}</div>
            <div style={{ fontSize:20, fontWeight:900, color, fontFamily:"'Syne',sans-serif" }}>{val}</div>
            <div style={{ fontSize:11, color:'#64748b', marginTop:3 }}>{label}</div>
          </div>
        ))}
      </div>

      {/* Charts row 1 */}
      <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:20, marginBottom:20 }}>
        {/* Bar chart */}
        <div className="glass" style={{ padding:24 }}>
          <div style={{ fontWeight:800, fontSize:15, marginBottom:20, fontFamily:"'Syne',sans-serif" }}>Weekly Premium vs Payout</div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weekly} barGap={4}>
              <XAxis dataKey="week" tick={{ fill:'#475569', fontSize:9 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#475569', fontSize:9 }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`}/>
              <Tooltip content={customTooltip}/>
              <Bar dataKey="premium" name="Premium" fill="rgba(99,102,241,.8)"  radius={[4,4,0,0]}/>
              <Bar dataKey="payout"  name="Payout"  fill="rgba(239,68,68,.75)" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
          <div style={{ display:'flex', gap:20, marginTop:12 }}>
            {[['rgba(99,102,241,.8)','Premium'],['rgba(239,68,68,.75)','Payout']].map(([c,l]) => (
              <div key={l} style={{ display:'flex', alignItems:'center', gap:6, fontSize:11, color:'#94a3b8' }}>
                <div style={{ width:10, height:10, background:c, borderRadius:2 }}/>{l}
              </div>
            ))}
          </div>
        </div>

        {/* City pie */}
        <div className="glass" style={{ padding:24 }}>
          <div style={{ fontWeight:800, fontSize:15, marginBottom:20, fontFamily:"'Syne',sans-serif" }}>Workers by City</div>
          {cityPie.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie data={cityPie} cx="50%" cy="50%" innerRadius={45} outerRadius={75} dataKey="value" paddingAngle={3}>
                    {cityPie.map((e,i) => <Cell key={i} fill={e.fill}/>)}
                  </Pie>
                  <Tooltip formatter={(v,n) => [v + ' workers', n]}/>
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginTop:8 }}>
                {cityPie.map((c,i) => (
                  <span key={i} style={{ fontSize:10, color:'#94a3b8', display:'flex', alignItems:'center', gap:5 }}>
                    <span style={{ width:8, height:8, borderRadius:2, background:c.fill, display:'inline-block' }}/>
                    {c.name} ({c.value})
                  </span>
                ))}
              </div>
            </>
          ) : <div style={{ color:'#475569', fontSize:13, textAlign:'center', padding:'20px 0' }}>No city data yet</div>}
        </div>
      </div>

      {/* Claims line chart + summary */}
      <div className="fadeUp" style={{ display:'grid', gridTemplateColumns:'1.6fr 1fr', gap:20 }}>
        <div className="glass" style={{ padding:24 }}>
          <div style={{ fontWeight:800, fontSize:15, marginBottom:20, fontFamily:"'Syne',sans-serif" }}>Weekly Claims Trend</div>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={weekly}>
              <XAxis dataKey="week" tick={{ fill:'#475569', fontSize:9 }} axisLine={false} tickLine={false}/>
              <YAxis tick={{ fill:'#475569', fontSize:9 }} axisLine={false} tickLine={false}/>
              <Tooltip contentStyle={{ background:'#1e293b', border:'1px solid rgba(99,102,241,.3)', borderRadius:10, fontSize:12 }}/>
              <Line type="monotone" dataKey="claims" stroke="#6366f1" strokeWidth={2} dot={{ fill:'#6366f1', r:4 }} name="Claims"/>
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Summary table */}
        <div className="glass" style={{ padding:24 }}>
          <div style={{ fontWeight:800, fontSize:15, marginBottom:18, fontFamily:"'Syne',sans-serif" }}>📋 Financial Summary</div>
          {[
            ['Total Premiums',       `₹${totalPremium.toLocaleString('en-IN')}`, '#22c55e'],
            ['Total Payouts',        `₹${totalPayout.toLocaleString('en-IN')}`,  '#f59e0b'],
            ['Net Underwriting',     `₹${(totalPremium-totalPayout).toLocaleString('en-IN')}`, '#6366f1'],
            ['Loss Ratio',           `${lossRatio}%`,  lossRatio>80?'#ef4444':'#22c55e'],
            ['Total Claims',         overview?.totalClaims||0, '#e2e8f0'],
            ['Paid Claims',          overview?.paidClaims||0,  '#22c55e'],
            ['Pending Claims',       overview?.pendingClaims||0,'#f59e0b'],
            ['Fraud Flagged',        overview?.flaggedClaims||0,'#ef4444'],
            ['Active Workers',       overview?.activeWorkers||0,'#6366f1'],
            ['Total Workers',        overview?.totalWorkers||0, '#e2e8f0'],
          ].map(([k,v,color]) => (
            <div key={k} style={{ display:'flex', justifyContent:'space-between', padding:'6px 0', borderBottom:'1px solid rgba(255,255,255,.05)', fontSize:13 }}>
              <span style={{ color:'#64748b' }}>{k}</span>
              <strong style={{ color:color||'#e2e8f0', fontFamily: typeof v==='number'||String(v).startsWith('₹') ? "'Syne',sans-serif" : 'inherit' }}>{v}</strong>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

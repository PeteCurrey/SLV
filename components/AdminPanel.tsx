'use client'

import { useState, useEffect, useCallback } from 'react'

interface Lead {
  id: number
  date: string
  name: string
  phone: string
  email: string
  vehicle: string
  service: string
  notes: string
  status: 'new' | 'contacted' | 'booked' | 'completed'
}

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']

function getLeads(): Lead[] {
  if (typeof window === 'undefined') return []
  try { return JSON.parse(localStorage.getItem('slvc_leads') || '[]') } catch { return [] }
}
function saveLeads(leads: Lead[]) {
  localStorage.setItem('slvc_leads', JSON.stringify(leads))
}

export default function AdminPanel() {
  const [open, setOpen] = useState(false)
  const [tab, setTab] = useState('dashboard')
  const [leads, setLeads] = useState<Lead[]>([])

  const refresh = useCallback(() => setLeads(getLeads()), [])
  useEffect(() => { if (open) refresh() }, [open, refresh])

  const total = leads.length
  const newLeads = leads.filter(l => l.status === 'new').length
  const booked = leads.filter(l => l.status === 'booked' || l.status === 'completed').length
  const convRate = total > 0 ? Math.round((booked / total) * 100) + '%' : '—'

  const services: Record<string,number> = {}
  leads.forEach(l => { services[l.service] = (services[l.service] || 0) + 1 })
  const maxSvc = Math.max(...Object.values(services), 1)

  // monthly chart data (last 6 months)
  const monthData = Array.from({ length: 6 }, (_, i) => {
    const d = new Date()
    d.setMonth(d.getMonth() - (5 - i))
    return { label: MONTHS[d.getMonth()], year: d.getFullYear(), month: d.getMonth(), count: 0 }
  })
  leads.forEach(l => {
    const d = new Date(l.id)
    const slot = monthData.find(m => m.year === d.getFullYear() && m.month === d.getMonth())
    if (slot) slot.count++
  })
  const maxMonth = Math.max(...monthData.map(m => m.count), 1)

  const updateStatus = (id: number, status: Lead['status']) => {
    const updated = leads.map(l => l.id === id ? { ...l, status } : l)
    saveLeads(updated)
    setLeads(updated)
  }

  if (!open) {
    return (
      <button className="admin-trigger" onClick={() => setOpen(true)} title="Admin Panel">
        <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
      </button>
    )
  }

  return (
    <>
      <button className="admin-trigger" onClick={() => setOpen(true)} title="Admin Panel">
        <svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/></svg>
      </button>

      <div className="admin-overlay open" onClick={e => { if (e.target === e.currentTarget) setOpen(false) }}>
        <div className="admin-panel">
          <div className="admin-header">
            <div>
              <h2>SLVC — Admin Panel</h2>
              <p>Overview · Leads · Analytics</p>
            </div>
            <button className="admin-close" onClick={() => setOpen(false)}>✕</button>
          </div>

          <div className="admin-tabs">
            {['dashboard','leads','analytics'].map(t => (
              <button key={t} className={`admin-tab${tab === t ? ' active' : ''}`} onClick={() => setTab(t)}>
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>

          <div className="admin-body">
            {/* DASHBOARD */}
            {tab === 'dashboard' && (
              <div className="admin-section active">
                <div className="metrics-grid">
                  <div className="metric-card"><div className="metric-value">{total}</div><div className="metric-label">Total Enquiries</div><div className="metric-change up">↑ All time</div></div>
                  <div className="metric-card"><div className="metric-value">{newLeads}</div><div className="metric-label">New This Week</div><div className="metric-change up">↑ Awaiting reply</div></div>
                  <div className="metric-card"><div className="metric-value">{booked}</div><div className="metric-label">Bookings</div><div className="metric-change up">↑ Confirmed</div></div>
                  <div className="metric-card"><div className="metric-value">{convRate}</div><div className="metric-label">Conversion Rate</div><div className="metric-change neutral">Enquiry → Booked</div></div>
                </div>

                <div style={{marginBottom:'1.5rem'}}>
                  <div style={{fontFamily:'var(--font-outfit)',fontSize:'0.7rem',fontWeight:600,letterSpacing:'0.1em',textTransform:'uppercase',color:'var(--mid)',marginBottom:'0.8rem'}}>Enquiries by Service</div>
                  {Object.keys(services).length === 0 ? (
                    <p style={{fontSize:'0.82rem',color:'var(--mid)',fontWeight:300}}>Breakdowns will appear as enquiries come in.</p>
                  ) : (
                    <div className="service-breakdown">
                      {Object.entries(services).sort((a,b)=>b[1]-a[1]).map(([s,n]) => (
                        <div key={s} className="breakdown-item">
                          <div className="breakdown-header">
                            <span className="breakdown-name">{s}</span>
                            <span className="breakdown-pct">{n} ({Math.round((n/total)*100)}%)</span>
                          </div>
                          <div className="breakdown-bar"><div className="breakdown-fill" style={{width:`${(n/maxSvc)*100}%`}}/></div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div style={{marginTop:'2rem'}}>
                  <div style={{fontFamily:'var(--font-outfit)',fontSize:'0.7rem',fontWeight:600,letterSpacing:'0.1em',textTransform:'uppercase',color:'var(--mid)',marginBottom:'0.8rem'}}>Recent Enquiries</div>
                  {leads.length === 0 ? (
                    <div className="no-leads"><span className="no-leads-icon">📋</span>No enquiries yet. Form submissions will appear here.</div>
                  ) : (
                    <table className="leads-table">
                      <thead><tr><th>Date</th><th>Name</th><th>Service</th><th>Status</th></tr></thead>
                      <tbody>
                        {leads.slice(0,5).map(l => (
                          <tr key={l.id}>
                            <td>{l.date}</td>
                            <td style={{fontWeight:500}}>{l.name}</td>
                            <td>{l.service}</td>
                            <td><span className={`status-badge status-${l.status}`}>{l.status}</span></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* LEADS */}
            {tab === 'leads' && (
              <div className="admin-section active">
                <div className="leads-header">
                  <h3>All Enquiries</h3>
                  <span className="leads-count">{total} {total === 1 ? 'lead' : 'leads'}</span>
                </div>
                <div style={{overflowX:'auto'}}>
                  {leads.length === 0 ? (
                    <div className="no-leads"><span className="no-leads-icon">📋</span>No enquiries yet.</div>
                  ) : (
                    <table className="leads-table">
                      <thead>
                        <tr><th>Date</th><th>Name</th><th>Phone</th><th>Service</th><th>Vehicle</th><th>Status</th></tr>
                      </thead>
                      <tbody>
                        {leads.map(l => (
                          <tr key={l.id}>
                            <td>{l.date}</td>
                            <td style={{fontWeight:500}}>{l.name}<br/><span style={{color:'var(--mid)',fontWeight:300,fontSize:'0.75rem'}}>{l.email}</span></td>
                            <td>{l.phone}</td>
                            <td>{l.service}</td>
                            <td>{l.vehicle}</td>
                            <td>
                              <select
                                className="status-select"
                                value={l.status}
                                onChange={e => updateStatus(l.id, e.target.value as Lead['status'])}
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="booked">Booked</option>
                                <option value="completed">Completed</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* ANALYTICS */}
            {tab === 'analytics' && (
              <div className="admin-section active">
                <div style={{marginBottom:'1.5rem'}}>
                  <div style={{fontFamily:'var(--font-outfit)',fontSize:'0.7rem',fontWeight:600,letterSpacing:'0.1em',textTransform:'uppercase',color:'var(--mid)',marginBottom:'0.8rem'}}>Monthly Enquiry Volume (Last 6 Months)</div>
                  <div className="chart-container">
                    {monthData.map((m,i) => (
                      <div key={i} className="chart-bar-wrap">
                        <div className="chart-bar" style={{height:`${Math.max((m.count/maxMonth)*140,4)}px`}}/>
                        <div className="chart-label">{m.label}</div>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="metrics-grid">
                  <div className="metric-card"><div className="metric-value">—</div><div className="metric-label">Page Views</div><div className="metric-change neutral">Connect GA4 to track</div></div>
                  <div className="metric-card"><div className="metric-value">—</div><div className="metric-label">Avg. Session</div><div className="metric-change neutral">Connect GA4 to track</div></div>
                  <div className="metric-card"><div className="metric-value">—</div><div className="metric-label">Mobile %</div><div className="metric-change neutral">Connect GA4 to track</div></div>
                  <div className="metric-card"><div className="metric-value">{total}</div><div className="metric-label">Form Submissions</div><div className="metric-change up">From this site</div></div>
                </div>
                <div style={{marginTop:'2rem',padding:'1.5rem',background:'var(--pearl)',borderLeft:'3px solid var(--gold)'}}>
                  <div style={{fontFamily:'var(--font-cormorant)',fontSize:'1.1rem',fontWeight:500,color:'var(--navy)',marginBottom:'0.5rem'}}>Connect Full Analytics</div>
                  <p style={{fontSize:'0.82rem',color:'var(--mid)',fontWeight:300,lineHeight:1.7}}>
                    For deeper analytics — page views, traffic sources, user journeys and more — connect Google Analytics 4 
                    or Plausible. Add the tracking snippet to <code>app/layout.tsx</code> and data will populate automatically.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  )
}

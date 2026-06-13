import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Building2, TrendingUp, CheckCircle, Clock, Users } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { useNavigate } from 'react-router-dom'

interface Stats {
  total: number
  chua_sale: number
  dang_deal: number
  da_sale: number
  nhan_vien: number
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ total: 0, chua_sale: 0, dang_deal: 0, da_sale: 0, nhan_vien: 0 })
  const [chartData, setChartData] = useState<any[]>([])
  const [recent, setRecent] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const [propsRes, usersRes, recentRes] = await Promise.all([
      supabase.from('properties').select('trang_thai, ngay_vao_so'),
      supabase.from('users').select('id'),
      supabase.from('v_properties').select('*').order('created_at', { ascending: false }).limit(5)
    ])

    const props = propsRes.data || []
    setStats({
      total: props.length,
      chua_sale: props.filter(p => p.trang_thai === 'Chưa sale').length,
      dang_deal: props.filter(p => p.trang_thai === 'Đang deal').length,
      da_sale: props.filter(p => p.trang_thai === 'Đã sale').length,
      nhan_vien: (usersRes.data || []).length,
    })

    const monthMap: Record<string, number> = {}
    props.forEach(p => {
      if (!p.ngay_vao_so) return
      const d = new Date(p.ngay_vao_so)
      const key = `${d.getMonth() + 1}/${d.getFullYear()}`
      monthMap[key] = (monthMap[key] || 0) + 1
    })
    setChartData(Object.entries(monthMap).map(([name, count]) => ({ name, count })).slice(-6))
    setRecent(recentRes.data || [])
    setLoading(false)
  }

  const statCards = [
    { label: 'Tổng BĐS', value: stats.total, icon: Building2, color: 'var(--gold)' },
    { label: 'Chưa sale', value: stats.chua_sale, icon: Clock, color: 'var(--orange)' },
    { label: 'Đang deal', value: stats.dang_deal, icon: TrendingUp, color: 'var(--blue)' },
    { label: 'Đã sale', value: stats.da_sale, icon: CheckCircle, color: 'var(--green)' },
    { label: 'Nhân viên', value: stats.nhan_vien, icon: Users, color: 'var(--text-secondary)' },
  ]

  const badgeClass = (t: string) =>
    t === 'Đã sale' ? 'badge badge-sold' : t === 'Đang deal' ? 'badge badge-deal' : 'badge badge-chua'

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Tổng quan</h2>
        <button className="btn btn-primary" onClick={() => navigate('/properties/add')}>
          + Nhập sổ mới
        </button>
      </div>

      <div className="page-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        {/* Stats */}
        <div className="stats-grid">
          {statCards.map(s => {
            const Icon = s.icon
            return (
              <div className="stat-card" key={s.label}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span className="stat-label">{s.label}</span>
                  <Icon size={16} style={{ color: s.color, opacity: 0.7 }} />
                </div>
                {loading
                  ? <div className="skeleton" style={{ height: 32, width: 60 }} />
                  : <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
                }
              </div>
            )
          })}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          {/* Chart theo tháng */}
          <div className="card">
            <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--text-secondary)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              BĐS theo tháng
            </div>
            {loading ? <div className="skeleton" style={{ height: 200 }} /> : chartData.length === 0 ? (
              <div className="empty-state"><p>Chưa có dữ liệu</p></div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chartData}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 8, fontSize: 12 }} cursor={{ fill: 'var(--bg-hover)' }} />
                  <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                    {chartData.map((_, i) => <Cell key={i} fill="var(--gold)" fillOpacity={0.7 + i * 0.04} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Trạng thái */}
          <div className="card">
            <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--text-secondary)', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Phân bổ trạng thái
            </div>
            {loading ? <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>{[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 40 }} />)}</div> : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {[
                  { label: 'Chưa sale', count: stats.chua_sale, color: 'var(--orange)' },
                  { label: 'Đang deal', count: stats.dang_deal, color: 'var(--blue)' },
                  { label: 'Đã sale', count: stats.da_sale, color: 'var(--green)' },
                ].map(item => (
                  <div key={item.label}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4, fontSize: 12 }}>
                      <span style={{ color: 'var(--text-secondary)' }}>{item.label}</span>
                      <span style={{ color: item.color, fontWeight: 600 }}>{item.count}</span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg-hover)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 4, background: item.color,
                        width: stats.total ? `${(item.count / stats.total) * 100}%` : '0%',
                        transition: 'width 0.6s ease', opacity: 0.7
                      }} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Recent */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontWeight: 600, fontSize: 13 }}>BĐS mới nhập</span>
            <button className="btn btn-ghost btn-sm" onClick={() => navigate('/properties')}>Xem tất cả</button>
          </div>
          <div className="table-wrap" style={{ border: 'none', borderRadius: 0 }}>
            <table>
              <thead>
                <tr>
                  <th>Mã BĐS</th><th>Địa chỉ</th><th>Chủ hộ</th><th>Giá</th><th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {loading ? [1,2,3].map(i => (
                  <tr key={i}>{[1,2,3,4,5].map(j => <td key={j}><div className="skeleton" style={{ height: 16, width: '80%' }} /></td>)}</tr>
                )) : recent.length === 0 ? (
                  <tr><td colSpan={5} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: 32 }}>Chưa có dữ liệu</td></tr>
                ) : recent.map(p => (
                  <tr key={p.id} style={{ cursor: 'pointer' }} onClick={() => navigate('/properties')}>
                    <td style={{ color: 'var(--gold)', fontWeight: 600 }}>{p.ma_bds}</td>
                    <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.dia_chi}</td>
                    <td>{p.chu_ho}</td>
                    <td style={{ color: 'var(--green)', fontWeight: 500 }}>{p.gia || '—'}</td>
                    <td><span className={badgeClass(p.trang_thai)}>{p.trang_thai}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
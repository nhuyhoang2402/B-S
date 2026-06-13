import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const COLORS = ['#f0884a', '#4a90e2', '#34c97a']

export default function Reports() {
  const [byStatus, setByStatus] = useState<any[]>([])
  const [byStaff, setByStaff] = useState<any[]>([])
  const [byMonth, setByMonth] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  async function fetchData() {
    setLoading(true)
    const { data } = await supabase.from('v_properties').select('trang_thai, ten_nhan_vien, ngay_vao_so, gia_so')
    if (!data) return setLoading(false)

    const statusMap: Record<string, number> = {}
    data.forEach(p => { statusMap[p.trang_thai] = (statusMap[p.trang_thai] || 0) + 1 })
    setByStatus(Object.entries(statusMap).map(([name, value]) => ({ name, value })))

    const staffMap: Record<string, number> = {}
    data.forEach(p => {
      const k = p.ten_nhan_vien || 'Chưa phân công'
      staffMap[k] = (staffMap[k] || 0) + 1
    })
    setByStaff(Object.entries(staffMap).map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count))

    const monthMap: Record<string, number> = {}
    data.forEach(p => {
      if (!p.ngay_vao_so) return
      const d = new Date(p.ngay_vao_so)
      const k = `${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
      monthMap[k] = (monthMap[k] || 0) + 1
    })
    setByMonth(
      Object.entries(monthMap)
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => a.name.localeCompare(b.name))
        .slice(-8)
    )
    setLoading(false)
  }

  const tooltipStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    fontSize: 12,
    color: 'var(--text-primary)'
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Báo cáo & Thống kê</h2>
      </div>
      <div className="page-body" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>

          {/* Pie chart trạng thái */}
          <div className="card">
            <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Tỉ lệ trạng thái
            </div>
            {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie
                    data={byStatus} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" outerRadius={90}
                    label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                    labelLine={false} fontSize={11}
                  >
                    {byStatus.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                  <Legend wrapperStyle={{ fontSize: 12, color: 'var(--text-secondary)' }} />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Bar chart nhân viên */}
          <div className="card">
            <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              BĐS theo nhân viên
            </div>
            {loading ? <div className="skeleton" style={{ height: 260 }} /> : (
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={byStaff} layout="vertical">
                  <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 11 }} axisLine={false} tickLine={false} width={100} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--bg-hover)' }} />
                  <Bar dataKey="count" fill="var(--gold)" radius={[0, 4, 4, 0]} fillOpacity={0.8} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Bar chart theo tháng */}
        <div className="card">
          <div style={{ marginBottom: 16, fontWeight: 600, fontSize: 13, color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            BĐS nhập sổ theo tháng
          </div>
          {loading ? <div className="skeleton" style={{ height: 220 }} /> : byMonth.length === 0 ? (
            <div className="empty-state"><p>Chưa có dữ liệu</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={byMonth}>
                <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip contentStyle={tooltipStyle} cursor={{ fill: 'var(--bg-hover)' }} />
                <Bar dataKey="count" fill="var(--blue)" radius={[4, 4, 0, 0]} fillOpacity={0.8} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  )
}
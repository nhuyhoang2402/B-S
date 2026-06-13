import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { User } from '../types'
import { Plus, Trash2, Shield, User as UserIcon } from 'lucide-react'

export default function Users() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ full_name: '', email: '', role: 'staff', phong_ban: '' })
  const [toast, setToast] = useState<string>('')

  useEffect(() => { fetchUsers() }, [])

  async function fetchUsers() {
    setLoading(true)
    const { data } = await supabase.from('users').select('*').order('created_at')
    setUsers(data || [])
    setLoading(false)
  }

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault()
    const { error } = await supabase.from('users').insert(form)
    if (error) setToast('Lỗi: ' + error.message)
    else {
      setToast('Đã thêm nhân viên')
      setShowAdd(false)
      setForm({ full_name: '', email: '', role: 'staff', phong_ban: '' })
      fetchUsers()
    }
    setTimeout(() => setToast(''), 3000)
  }

  async function handleDelete(id: string, name: string) {
    if (!confirm(`Xoá nhân viên ${name}?`)) return
    await supabase.from('users').delete().eq('id', id)
    fetchUsers()
  }

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Quản lý nhân viên</h2>
        <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
          <Plus size={14} /> Thêm nhân viên
        </button>
      </div>

      <div className="page-body">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 14 }}>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="card skeleton" style={{ height: 120 }} />
            ))
          ) : users.map(u => (
            <div key={u.id} className="card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{
                    width: 40, height: 40, borderRadius: '50%',
                    background: u.role === 'admin' ? 'rgba(201,168,76,0.15)' : 'var(--bg-hover)',
                    border: `1px solid ${u.role === 'admin' ? 'var(--gold)' : 'var(--border)'}`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    color: u.role === 'admin' ? 'var(--gold)' : 'var(--text-secondary)'
                  }}>
                    {u.role === 'admin' ? <Shield size={18} /> : <UserIcon size={18} />}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600 }}>{u.full_name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{u.email}</div>
                  </div>
                </div>
                <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id, u.full_name)}>
                  <Trash2 size={12} />
                </button>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <span className={`badge ${u.role === 'admin' ? 'badge-sold' : 'badge-deal'}`}>
                  {u.role === 'admin' ? 'Admin' : 'Staff'}
                </span>
                {u.phong_ban && <span className="badge badge-chua">{u.phong_ban}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={() => setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 440 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Thêm nhân viên</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAdd(false)}>✕</button>
            </div>
            <form onSubmit={handleAdd}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="form-group">
                  <label className="form-label">Họ tên *</label>
                  <input className="input" required value={form.full_name} onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))} placeholder="Nguyễn Văn A" />
                </div>
                <div className="form-group">
                  <label className="form-label">Email *</label>
                  <input className="input" type="email" required value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} placeholder="nv@bds.com" />
                </div>
                <div className="form-group">
                  <label className="form-label">Vai trò</label>
                  <select className="select" value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
                    <option value="staff">Staff</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Phòng ban</label>
                  <input className="input" value={form.phong_ban} onChange={e => setForm(f => ({ ...f, phong_ban: e.target.value }))} placeholder="P13, P6..." />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-ghost" onClick={() => setShowAdd(false)}>Huỷ</button>
                <button type="submit" className="btn btn-primary"><Plus size={14} /> Thêm</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast ${toast.includes('Lỗi') ? 'toast-error' : 'toast-success'}`}>
          {toast.includes('Lỗi') ? '✕' : '✓'} {toast}
        </div>
      )}
    </div>
  )
}
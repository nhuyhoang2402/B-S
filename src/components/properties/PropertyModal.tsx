import { useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { Property, User } from '../../types'
import { Save } from 'lucide-react'

const HUONG = ['Đông', 'Tây', 'Nam', 'Bắc', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc']

interface Props {
  property: Property
  onClose: () => void
  onSaved: () => void
}

export default function PropertyModal({ property, onClose, onSaved }: Props) {
  const [form, setForm] = useState<any>({ ...property })
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    supabase.from('users').select('*').then(({ data }) => setUsers(data || []))
  }, [])

  function set(field: string, value: any) {
    setForm((f: any) => ({ ...f, [field]: value }))
  }

  async function handleSave() {
    setLoading(true)
    const { id, stt, created_at, updated_at, ten_nhan_vien, phong_ban, ...payload } = form
    if (!payload.giao_cho_id) payload.giao_cho_id = null
    const { error } = await supabase.from('properties').update(payload).eq('id', property.id)
    setLoading(false)
    if (!error) onSaved()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Cập nhật: <span style={{ color: 'var(--gold)' }}>{property.ma_bds}</span></h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Địa chỉ</label>
              <input className="input" value={form.dia_chi || ''} onChange={e => set('dia_chi', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Chủ hộ</label>
              <input className="input" value={form.chu_ho || ''} onChange={e => set('chu_ho', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Điện thoại</label>
              <input className="input" value={form.dien_thoai || ''} onChange={e => set('dien_thoai', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Diện tích (m²)</label>
              <input className="input" type="number" step="0.1" value={form.dien_tich ?? ''} onChange={e => set('dien_tich', e.target.value ? parseFloat(e.target.value) : null)} />
            </div>
            <div className="form-group">
              <label className="form-label">Mặt tiền (m)</label>
              <input className="input" type="number" step="0.1" value={form.mat_tien ?? ''} onChange={e => set('mat_tien', e.target.value ? parseFloat(e.target.value) : null)} />
            </div>
            <div className="form-group">
              <label className="form-label">Số tầng</label>
              <input className="input" type="number" value={form.so_tang ?? 0} onChange={e => set('so_tang', parseInt(e.target.value) || 0)} />
            </div>
            <div className="form-group">
              <label className="form-label">Hướng</label>
              <select className="select" value={form.huong || ''} onChange={e => set('huong', e.target.value)}>
                <option value="">-- Chọn hướng --</option>
                {HUONG.map(h => <option key={h}>{h}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Giá</label>
              <input className="input" value={form.gia || ''} onChange={e => set('gia', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Giá số (tỷ)</label>
              <input className="input" type="number" step="0.001" value={form.gia_so ?? ''} onChange={e => set('gia_so', e.target.value ? parseFloat(e.target.value) : null)} />
            </div>
            <div className="form-group">
              <label className="form-label">Ngày vào sổ</label>
              <input className="input" type="date" value={form.ngay_vao_so?.split('T')[0] || ''} onChange={e => set('ngay_vao_so', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Trạng thái</label>
              <select className="select" value={form.trang_thai || 'Chưa sale'} onChange={e => set('trang_thai', e.target.value)}>
                <option>Chưa sale</option>
                <option>Đang deal</option>
                <option>Đã sale</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Giao cho</label>
              <select className="select" value={form.giao_cho_id || ''} onChange={e => set('giao_cho_id', e.target.value)}>
                <option value="">-- Chưa phân công --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.full_name} {u.phong_ban ? `(${u.phong_ban})` : ''}</option>
                ))}
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Ghi chú</label>
              <textarea className="textarea" value={form.ghi_chu || ''} onChange={e => set('ghi_chu', e.target.value)} rows={3} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Huỷ</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={loading}>
            <Save size={14} /> {loading ? 'Đang lưu...' : 'Lưu thay đổi'}
          </button>
        </div>
      </div>
    </div>
  )
}
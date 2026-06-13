import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { PropertyFormData, User } from '../types'
import { ArrowLeft, Save } from 'lucide-react'

const DEFAULT: PropertyFormData = {
  ma_bds: '', dia_chi: '', chu_ho: '', dien_thoai: '',
  dien_tich: undefined, mat_tien: undefined, so_tang: 0,
  gia: '', gia_so: undefined, huong: '', ngay_vao_so: '',
  trang_thai: 'Chưa sale', giao_cho_id: '', ghi_chu: ''
}

const HUONG = ['Đông', 'Tây', 'Nam', 'Bắc', 'Đông Nam', 'Đông Bắc', 'Tây Nam', 'Tây Bắc']

export default function AddProperty() {
  const [form, setForm] = useState<PropertyFormData>(DEFAULT)
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [toast, setToast] = useState<string>('')
  const navigate = useNavigate()

  useEffect(() => {
    supabase.from('users').select('*').then(({ data }) => setUsers(data || []))
    supabase.from('properties').select('ma_bds').order('created_at', { ascending: false }).limit(1)
      .then(({ data }) => {
        if (data && data.length > 0) {
          const last = data[0].ma_bds
          const num = parseInt(last.replace(/[^0-9]/g, ''), 10)
          if (!isNaN(num)) setForm(f => ({ ...f, ma_bds: `M${num + 1}` }))
        } else {
          setForm(f => ({ ...f, ma_bds: 'M1001' }))
        }
      })
  }, [])

  function set(field: keyof PropertyFormData, value: any) {
    setForm(f => ({ ...f, [field]: value }))
    if (errors[field]) setErrors(e => ({ ...e, [field]: '' }))
  }

  function validate() {
    const e: Record<string, string> = {}
    if (!form.ma_bds.trim()) e.ma_bds = 'Bắt buộc'
    if (!form.dia_chi.trim()) e.dia_chi = 'Bắt buộc'
    if (!form.chu_ho.trim()) e.chu_ho = 'Bắt buộc'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!validate()) return
    setLoading(true)

    const payload: any = { ...form }
    if (!payload.giao_cho_id) delete payload.giao_cho_id
    if (!payload.ngay_vao_so) delete payload.ngay_vao_so
    ;['dien_tich', 'mat_tien', 'so_tang', 'gia_so'].forEach(k => {
      if (payload[k] === '' || payload[k] === undefined) delete payload[k]
    })

    const { error } = await supabase.from('properties').insert(payload)
    setLoading(false)
    if (error) {
      if (error.message.includes('unique')) setErrors({ ma_bds: 'Mã BĐS đã tồn tại' })
      else setToast('Lỗi: ' + error.message)
    } else {
      setToast('Nhập sổ thành công!')
      setTimeout(() => navigate('/properties'), 1200)
    }
  }

  return (
    <div>
      <div className="page-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate('/properties')}>
            <ArrowLeft size={14} /> Quay lại
          </button>
          <h2 className="page-title">Nhập sổ BĐS mới</h2>
        </div>
      </div>

      <div className="page-body">
        <form onSubmit={handleSubmit}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Thông tin cơ bản */}
            <div className="card">
              <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--gold)', fontSize: 13 }}>
                📋 Thông tin cơ bản
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Mã BĐS <span style={{ color: 'var(--red)' }}>*</span></label>
                  <input className="input" value={form.ma_bds} onChange={e => set('ma_bds', e.target.value)} placeholder="M9812" />
                  {errors.ma_bds && <span className="form-error">{errors.ma_bds}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Trạng thái</label>
                  <select className="select" value={form.trang_thai} onChange={e => set('trang_thai', e.target.value)}>
                    <option>Chưa sale</option>
                    <option>Đang deal</option>
                    <option>Đã sale</option>
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label">Địa chỉ <span style={{ color: 'var(--red)' }}>*</span></label>
                  <input className="input" value={form.dia_chi} onChange={e => set('dia_chi', e.target.value)} placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" />
                  {errors.dia_chi && <span className="form-error">{errors.dia_chi}</span>}
                </div>
              </div>
            </div>

            {/* Thông tin chủ hộ */}
            <div className="card">
              <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--gold)', fontSize: 13 }}>
                👤 Thông tin chủ hộ
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Họ tên chủ hộ <span style={{ color: 'var(--red)' }}>*</span></label>
                  <input className="input" value={form.chu_ho} onChange={e => set('chu_ho', e.target.value)} placeholder="Nguyễn Văn A" />
                  {errors.chu_ho && <span className="form-error">{errors.chu_ho}</span>}
                </div>
                <div className="form-group">
                  <label className="form-label">Điện thoại chủ hộ</label>
                  <input className="input" value={form.dien_thoai} onChange={e => set('dien_thoai', e.target.value)} placeholder="0912345678" />
                </div>
              </div>
            </div>

            {/* Thông tin BĐS */}
            <div className="card">
              <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--gold)', fontSize: 13 }}>
                🏠 Thông tin bất động sản
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Diện tích (m²)</label>
                  <input className="input" type="number" step="0.1" value={form.dien_tich ?? ''} onChange={e => set('dien_tich', e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="70.5" />
                </div>
                <div className="form-group">
                  <label className="form-label">Mặt tiền (m)</label>
                  <input className="input" type="number" step="0.1" value={form.mat_tien ?? ''} onChange={e => set('mat_tien', e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="6.5" />
                </div>
                <div className="form-group">
                  <label className="form-label">Số tầng</label>
                  <input className="input" type="number" value={form.so_tang ?? 0} onChange={e => set('so_tang', parseInt(e.target.value) || 0)} placeholder="3" />
                </div>
                <div className="form-group">
                  <label className="form-label">Hướng</label>
                  <select className="select" value={form.huong} onChange={e => set('huong', e.target.value)}>
                    <option value="">-- Chọn hướng --</option>
                    {HUONG.map(h => <option key={h}>{h}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Giá (hiển thị)</label>
                  <input className="input" value={form.gia} onChange={e => set('gia', e.target.value)} placeholder="1.25 tỷ / Thỏa thuận" />
                </div>
                <div className="form-group">
                  <label className="form-label">Giá số (đơn vị tỷ)</label>
                  <input className="input" type="number" step="0.001" value={form.gia_so ?? ''} onChange={e => set('gia_so', e.target.value ? parseFloat(e.target.value) : undefined)} placeholder="1.250" />
                </div>
              </div>
            </div>

            {/* Quản lý */}
            <div className="card">
              <div style={{ marginBottom: 16, fontWeight: 600, color: 'var(--gold)', fontSize: 13 }}>
                📌 Quản lý & theo dõi
              </div>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Ngày vào sổ</label>
                  <input className="input" type="date" value={form.ngay_vao_so} onChange={e => set('ngay_vao_so', e.target.value)} />
                </div>
                <div className="form-group">
                  <label className="form-label">Giao cho nhân viên</label>
                  <select className="select" value={form.giao_cho_id} onChange={e => set('giao_cho_id', e.target.value)}>
                    <option value="">-- Chưa phân công --</option>
                    {users.map(u => (
                      <option key={u.id} value={u.id}>{u.full_name} {u.phong_ban ? `(${u.phong_ban})` : ''}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group full">
                  <label className="form-label">Ghi chú</label>
                  <textarea className="textarea" value={form.ghi_chu} onChange={e => set('ghi_chu', e.target.value)} placeholder="Nhập ghi chú chi tiết về BĐS..." rows={4} />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/properties')}>Huỷ</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Save size={14} />
                {loading ? 'Đang lưu...' : 'Lưu vào sổ'}
              </button>
            </div>
          </div>
        </form>
      </div>

      {toast && (
        <div className={`toast ${toast.includes('Lỗi') ? 'toast-error' : 'toast-success'}`}>
          {toast.includes('Lỗi') ? '✕' : '✓'} {toast}
        </div>
      )}
    </div>
  )
}
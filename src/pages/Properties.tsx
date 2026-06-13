import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { Property } from '../types'
import { Search, Plus, Pencil, Trash2, Eye } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import PropertyModal from '../components/properties/PropertyModal'

export default function Properties() {
  const [properties, setProperties] = useState<Property[]>([])
  const [filtered, setFiltered] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [editItem, setEditItem] = useState<Property | null>(null)
  const [viewItem, setViewItem] = useState<Property | null>(null)
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'error' } | null>(null)
  const navigate = useNavigate()

  useEffect(() => { fetchProperties() }, [])
  useEffect(() => { applyFilter() }, [search, filterStatus, properties])

  async function fetchProperties() {
    setLoading(true)
    const { data } = await supabase.from('v_properties').select('*').order('created_at', { ascending: false })
    setProperties(data || [])
    setLoading(false)
  }

  function applyFilter() {
    let list = [...properties]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter(p =>
        p.ma_bds.toLowerCase().includes(q) ||
        p.dia_chi.toLowerCase().includes(q) ||
        p.chu_ho.toLowerCase().includes(q) ||
        (p.dien_thoai || '').includes(q)
      )
    }
    if (filterStatus) list = list.filter(p => p.trang_thai === filterStatus)
    setFiltered(list)
  }

  async function handleDelete(id: string, ma: string) {
    if (!confirm(`Xoá BĐS ${ma}?`)) return
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) showToast('Xoá thất bại: ' + error.message, 'error')
    else { showToast(`Đã xoá ${ma}`, 'success'); fetchProperties() }
  }

  function showToast(msg: string, type: 'success' | 'error') {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const badgeClass = (t: string) =>
    t === 'Đã sale' ? 'badge badge-sold' : t === 'Đang deal' ? 'badge badge-deal' : 'badge badge-chua'

  return (
    <div>
      <div className="page-header">
        <h2 className="page-title">Danh sách BĐS</h2>
        <button className="btn btn-primary" onClick={() => navigate('/properties/add')}>
          <Plus size={14} /> Nhập sổ mới
        </button>
      </div>

      <div className="page-body" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Toolbar */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 220 }}>
            <Search size={14} />
            <input
              placeholder="Tìm theo mã, địa chỉ, chủ hộ, SĐT..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <select className="select" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            <option>Chưa sale</option>
            <option>Đang deal</option>
            <option>Đã sale</option>
          </select>
          <div style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)', fontSize: 12, paddingLeft: 4 }}>
            {filtered.length} kết quả
          </div>
        </div>

        {/* Table */}
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>STT</th>
                <th>Mã BĐS</th>
                <th>Địa chỉ</th>
                <th>Chủ hộ</th>
                <th>SĐT</th>
                <th>Diện tích</th>
                <th>Mặt tiền</th>
                <th>Tầng</th>
                <th>Giá</th>
                <th>Hướng</th>
                <th>Ngày vào sổ</th>
                <th>Trạng thái</th>
                <th>Giao cho</th>
                <th>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    {Array.from({ length: 14 }).map((_, j) => (
                      <td key={j}><div className="skeleton" style={{ height: 14, width: '80%' }} /></td>
                    ))}
                  </tr>
                ))
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={14}>
                    <div className="empty-state"><p>Không tìm thấy bất động sản nào</p></div>
                  </td>
                </tr>
              ) : (
                filtered.map((p, idx) => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                    <td style={{ color: 'var(--gold)', fontWeight: 700 }}>{p.ma_bds}</td>
                    <td style={{ maxWidth: 180, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={p.dia_chi}>{p.dia_chi}</td>
                    <td style={{ fontWeight: 500 }}>{p.chu_ho}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{p.dien_thoai || '—'}</td>
                    <td>{p.dien_tich ? `${p.dien_tich} m²` : '—'}</td>
                    <td>{p.mat_tien ? `${p.mat_tien} m` : '—'}</td>
                    <td>{p.so_tang || '—'}</td>
                    <td style={{ color: 'var(--green)', fontWeight: 600, whiteSpace: 'nowrap' }}>{p.gia || '—'}</td>
                    <td>{p.huong || '—'}</td>
                    <td style={{ color: 'var(--text-secondary)', whiteSpace: 'nowrap' }}>
                      {p.ngay_vao_so ? new Date(p.ngay_vao_so).toLocaleDateString('vi-VN') : '—'}
                    </td>
                    <td><span className={badgeClass(p.trang_thai)}>{p.trang_thai}</span></td>
                    <td style={{ whiteSpace: 'nowrap' }}>
                      {p.ten_nhan_vien
                        ? <><span style={{ color: 'var(--text-secondary)' }}>{p.ten_nhan_vien}</span>
                          {p.phong_ban && <span style={{ marginLeft: 4, color: 'var(--text-muted)', fontSize: 11 }}>({p.phong_ban})</span>}</>
                        : '—'}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 4 }}>
                        <button className="btn btn-ghost btn-sm" title="Xem" onClick={() => setViewItem(p)}><Eye size={12} /></button>
                        <button className="btn btn-ghost btn-sm" title="Sửa" onClick={() => setEditItem(p)}><Pencil size={12} /></button>
                        <button className="btn btn-danger btn-sm" title="Xoá" onClick={() => handleDelete(p.id, p.ma_bds)}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      {editItem && (
        <PropertyModal
          property={editItem}
          onClose={() => setEditItem(null)}
          onSaved={() => { setEditItem(null); fetchProperties(); showToast('Đã cập nhật thành công', 'success') }}
        />
      )}

      {/* View Modal */}
      {viewItem && (
        <div className="modal-overlay" onClick={() => setViewItem(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 540 }}>
            <div className="modal-header">
              <h2 style={{ color: 'var(--gold)' }}>{viewItem.ma_bds}</h2>
              <button className="btn btn-ghost btn-sm" onClick={() => setViewItem(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 20px', fontSize: 13 }}>
                {[
                  ['Địa chỉ', viewItem.dia_chi],
                  ['Chủ hộ', viewItem.chu_ho],
                  ['Điện thoại', viewItem.dien_thoai],
                  ['Diện tích', viewItem.dien_tich ? `${viewItem.dien_tich} m²` : '—'],
                  ['Mặt tiền', viewItem.mat_tien ? `${viewItem.mat_tien} m` : '—'],
                  ['Số tầng', viewItem.so_tang || '—'],
                  ['Giá', viewItem.gia],
                  ['Hướng', viewItem.huong],
                  ['Ngày vào sổ', viewItem.ngay_vao_so ? new Date(viewItem.ngay_vao_so).toLocaleDateString('vi-VN') : '—'],
                  ['Trạng thái', viewItem.trang_thai],
                  ['Giao cho', viewItem.ten_nhan_vien || '—'],
                ].map(([label, value]) => (
                  <div key={label as string}>
                    <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 2, textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</div>
                    <div style={{ fontWeight: 500 }}>{value || '—'}</div>
                  </div>
                ))}
                <div style={{ gridColumn: '1/-1' }}>
                  <div style={{ color: 'var(--text-muted)', fontSize: 11, marginBottom: 4, textTransform: 'uppercase', letterSpacing: '0.04em' }}>Ghi chú</div>
                  <div style={{ background: 'var(--bg-base)', padding: '10px 12px', borderRadius: 6, fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                    {viewItem.ghi_chu || '(Không có ghi chú)'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && (
        <div className={`toast toast-${toast.type}`}>
          {toast.type === 'success' ? '✓' : '✕'} {toast.msg}
        </div>
      )}
    </div>
  )
}
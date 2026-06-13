export interface User {
  id: string
  full_name: string
  email: string
  role: 'admin' | 'staff'
  phong_ban?: string
  created_at: string
}

export interface Property {
  id: string
  stt: number
  ma_bds: string
  dia_chi: string
  chu_ho: string
  dien_thoai?: string
  dien_tich?: number
  mat_tien?: number
  so_tang?: number
  gia?: string
  gia_so?: number
  huong?: string
  ngay_vao_so?: string
  trang_thai: 'Chưa sale' | 'Đang deal' | 'Đã sale'
  giao_cho_id?: string
  ghi_chu?: string
  created_at: string
  updated_at: string
  ten_nhan_vien?: string
  phong_ban?: string
}

export type TrangThai = 'Chưa sale' | 'Đang deal' | 'Đã sale'

export interface PropertyFormData {
  ma_bds: string
  dia_chi: string
  chu_ho: string
  dien_thoai?: string
  dien_tich?: number
  mat_tien?: number
  so_tang?: number
  gia?: string
  gia_so?: number
  huong?: string
  ngay_vao_so?: string
  trang_thai: TrangThai
  giao_cho_id?: string
  ghi_chu?: string
}
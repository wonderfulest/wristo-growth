import instance from '@/config/axios'
import type { ApiResponse, PageResponse } from '@/types/api'
import type { PromoterCoupon } from '@/types/coupon'

export interface PromoterCouponPageQuery {
  couponCodeLike?: string
  status?: number | null
  pageNum?: number
  pageSize?: number
  orderBy?: string
}

export const fetchPromoterCouponPage = (
  query: PromoterCouponPageQuery
): Promise<ApiResponse<PageResponse<PromoterCoupon>>> => {
  return instance.post('/prom/coupons/page', query)
}

// 创建推广口令 DTO（不包含 promoterId，后端绑定当前推广员）
export interface PromoterCouponCreateDTO {
  couponCode: string
  campaignId?: number | null
  description?: string | null
  discountType: string
  discountValue: number
  commissionRate: number
  maxUse?: number | null
  status?: number | null
  expireAt?: string | null
}

// The promoter editor cannot set settlement rates or provider-managed counters.
export interface PromoterCouponUpdateDTO {
  id: number
  description?: string | null
  maxUse?: number
  status?: number | null
  expireAt?: string | null
  clearExpireAt?: boolean
}

export const enablePromoterCoupon = (id: number): Promise<ApiResponse<PromoterCoupon>> => {
  return instance.post('/prom/coupons/enable', null, { params: { id } })
}

export const disablePromoterCoupon = (id: number): Promise<ApiResponse<PromoterCoupon>> => {
  return instance.post('/prom/coupons/disable', null, { params: { id } })
}

export const updatePromoterCoupon = (dto: PromoterCouponUpdateDTO): Promise<ApiResponse<PromoterCoupon>> => {
  return instance.post('/prom/coupons/update', dto)
}

export const createPromoterCoupon = (dto: PromoterCouponCreateDTO): Promise<ApiResponse<PromoterCoupon>> => {
  return instance.post('/prom/coupons/create', dto)
}

export const generatePromoterCouponCode = (length = 4): Promise<ApiResponse<string>> => {
  return instance.get('/prom/coupons/generate-code', { params: { length } })
}

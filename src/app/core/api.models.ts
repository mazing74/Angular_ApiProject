export enum UserRoleCode {
  Customer = 0,
  Seller = 1,
  Admin = 2,
}

export enum PaymentMethod {
  CreditCard = 0,
  PayPal = 1,
  CashOnDelivery = 2,
  Wallet = 3,
}

export enum OrderStatus {
  Pending = 0,
  Processing = 1,
  Shipped = 2,
  Delivered = 3,
  Cancelled = 4,
}

export enum PaymentStatus {
  Pending = 0,
  Completed = 1,
  Failed = 2,
  Refunded = 3,
}

export interface AuthResponse { userId: number; email: string; role: UserRoleCode; token: string; }
export interface LoginRequest { email: string; password: string; }
export interface RegisterRequest { email: string; password: string; phone?: string | null; fullName?: string | null; role: UserRoleCode; }
export interface RegistrationResponse { userId: number; email: string; role: UserRoleCode; emailConfirmationRequired: boolean; }
export interface CategoryDto { id: number; parentCategoryId: number | null; name: string; description: string | null; children: CategoryDto[]; }
export interface ProductImageDto { id: number; imageUrl: string; sortOrder: number; isPrimary: boolean; }
export interface ProductDto { id: number; sellerId: number; categoryId: number; name: string; description: string; price: number; stock: number; imageUrl: string | null; category: CategoryDto | null; images: ProductImageDto[]; averageRating: number; reviewCount: number; }
export interface PagedProductsDto { items: ProductDto[]; totalCount: number; page: number; pageSize: number; totalPages: number; }
export interface ProductImageUploadResponse { imageUrl: string; }
export interface ProductRequest { sellerId: number; categoryId: number; name: string; description: string; price: number; stock: number; imageUrl?: string | null; images?: Array<{ imageUrl: string; sortOrder: number; isPrimary: boolean }> | null; }
export interface ReviewRequest { userId: number; productId: number; rating: number; comment?: string | null; }
export interface ReviewDto { id: number; productId: number; userId: number; rating: number; comment: string | null; createdAt: string; }
export interface CartItemDto { id: number; productId: number; productName: string; unitPrice: number; quantity: number; lineTotal: number; }
export interface CartDto { id: number; userId: number | null; sessionId: string | null; guestAccessToken: string | null; updatedAt: string; items: CartItemDto[]; subtotal: number; }
export interface CartItemRequest { productId: number; quantity: number; guestAccessToken?: string | null; }
export interface MergeCartRequest { userId: number; sessionId: string; guestAccessToken?: string | null; }
export interface CheckoutRequest { userId?: number | null; sessionId?: string | null; shippingAddress: string; paymentMethod: PaymentMethod; guestAccessToken?: string | null; paymentReference?: string | null; }
export interface OrderItemDto { id: number; productId: number; productName: string; quantity: number; unitPrice: number; lineTotal: number; }
export interface OrderStatusHistoryDto { id: number; status: OrderStatus; notes: string | null; changedAt: string; }
export interface PaymentDto { id: number; orderId: number; gatewayTransactionId: string | null; paymentMethod: PaymentMethod; paymentStatus: PaymentStatus; amount: number; createdAt: string; }
export interface OrderDto { id: number; userId: number | null; guestAccessToken: string | null; totalAmount: number; taxAmount: number; shippingAmount: number; status: OrderStatus; shippingAddress: string; createdAt: string; items: OrderItemDto[]; payment: PaymentDto | null; statusHistory: OrderStatusHistoryDto[]; }
export interface CreatePaymentIntentRequest { orderId: number; currency?: string | null; guestAccessToken?: string | null; }
export interface CreatePaymentIntentResponse { paymentIntentId: string; clientSecret: string; amount: number; currency: string; publishableKey: string; }
export interface CreateCheckoutSessionRequest { orderId: number; currency?: string | null; returnUrl: string; guestAccessToken?: string | null; }
export interface CreateCheckoutSessionResponse { sessionId: string; clientSecret: string; amount: number; currency: string; publishableKey: string; }
export interface CheckoutSessionStatusResponse { sessionId: string; status: string; paymentStatus: string; paymentIntentId: string | null; orderId: number | null; }
export interface ProfileDto { id: number; fullName: string; address: string | null; paymentDetails: string | null; }
export interface ProfileRequest { fullName: string; address?: string | null; paymentDetails?: string | null; }
export interface AddressDto { id: number; label: string; line1: string; line2: string | null; city: string; state: string; postalCode: string; country: string; isDefaultShipping: boolean; isDefaultBilling: boolean; }
export type AddressRequest = Omit<AddressDto, 'id'>;
export interface UserDto { id: number; email: string; phoneNumber: string | null; role: UserRoleCode; emailConfirmed: boolean; isSuspended: boolean; profile: ProfileDto | null; addresses: AddressDto[]; }
export interface SellerRequest { userId: number; storeName: string; businessRegistration?: string | null; }
export interface SellerDto { id: number; userId: number; storeName: string; businessRegistration: string | null; isApproved: boolean; }
export interface BannerRequest { imageUrl: string; targetUrl?: string | null; isActive: boolean; title?: string | null; }
export interface BannerDto { id: number; imageUrl: string; targetUrl: string | null; isActive: boolean; title: string | null; }

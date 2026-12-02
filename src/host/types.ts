// GERADO de @havix/widget-sdk 3.0.0 (HavixFront/packages/widget-sdk). Nao edite aqui: mude no SDK e rode
// node packages/widget-sdk/scripts/sync-devkit.mjs <HavixDevKit>

// Contrato da ponte da loja para widgets proprios (window.__HAVIX_HOST__). Fonte unica: a loja (apps/web/src/host/
// bridge.ts) e checada contra estes tipos com `satisfies`, entao uma mudanca na API que quebre o contrato quebra a
// compilacao da loja. O DevKit e o editor de widgets importam daqui. Precos sempre em CENTAVOS.

import type { WidgetStorageBridge, WidgetStorageScope, WidgetStorageSetOptions } from './storage'

/** Versao do contrato. v3: api.catalog.byIds e api.installments. */
export const HAVIX_HOST_VERSION = 3

// ── Storage ───────────────────────────────────────────────────────────────────

export type HavixStorageBridge = WidgetStorageBridge
export type HavixStorageScope = WidgetStorageScope
export type HavixStorageSetOptions = WidgetStorageSetOptions

// ── Catalogo ──────────────────────────────────────────────────────────────────

/** Preco do detalhe e da listagem paginada (centavos). Na busca o preco e numero direto. */
export interface HavixPrice {
  regular: number
  compareAt?: number | null
}

export interface HavixRef {
  id: string
  name: string
  slug: string
}

export interface HavixImage {
  id: string
  url: string
  mimeType: string
}

export interface HavixImageSet {
  id: string
  name?: string
  mainSet: boolean
  images: HavixImage[]
}

export interface HavixSearchVariant {
  id: string
  name: string
  optionValues: Record<string, string>
  price: number
  inStock: boolean
  available: boolean
  stock: number
}

/** Produto como a busca devolve (api.catalog.search / byIds): melhor formato para vitrine. */
export interface HavixProductHit {
  id: string
  name: string
  slug: string
  shortDescription?: string
  description?: string
  /** centavos */
  price: number
  /** centavos; preco "de" quando ha desconto */
  compareAtPrice?: number | null
  categoryIds?: string[]
  categoryNames?: string[]
  brandIds?: string[]
  brandNames?: string[]
  properties?: Array<{ name: string; value: string }> | null
  hasVariants: boolean
  /** true: cart.addItem exige variantId (mande o visitante para /product/<slug>) */
  requiresVariantSelection: boolean
  variantNames?: string[]
  variantOptions?: Array<{ name: string; value: string }>
  variants?: HavixSearchVariant[]
  minVariantPrice?: number | null
  maxVariantPrice?: number | null
  inStock: boolean
  published: boolean
  available: boolean
  weekOffer: boolean
  rating?: number | null
  salesCount?: number | null
  thumbnailUrl?: string | null
  /** small (400px), medium (800px), large (1200px), original */
  imageFormats?: Record<string, string> | null
}

export interface HavixFacetEntry {
  key: string
  label: string
  count: number
}

export interface HavixSearchResult {
  hits: HavixProductHit[]
  total: number
  page: number
  size: number
  facets?: Record<string, HavixFacetEntry[]>
}

export type HavixSearchSort = 'relevance' | 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'sales'

export interface HavixSearchParams {
  q?: string
  categoryIds?: string[]
  priceMin?: number
  priceMax?: number
  inStock?: boolean
  sort?: HavixSearchSort | string
  page?: number
  size?: number
  brandIds?: string[]
}

export interface HavixPage<T> {
  content: T[]
  totalElements: number
  totalPages: number
  number: number
  size: number
}

/** Produto da listagem paginada (api.catalog.list / byCategory). */
export interface HavixProductSummary {
  id: string
  name: string
  slug: string
  shortDescription?: string
  price: HavixPrice
  inStock: boolean
  weekOffer: boolean
  rating?: number
  categories: HavixRef[]
  brands: HavixRef[]
  mainImageSet?: HavixImageSet
}

export interface HavixVariant {
  id: string
  name: string
  price: HavixPrice
  inStock: boolean
  available: boolean
  stock: number
  optionValues: Record<string, string>
  imageSets?: HavixImageSet[]
}

/** Produto completo (api.catalog.detail). Atencao: aqui `price` e objeto. */
export interface HavixProductDetail {
  id: string
  name: string
  slug: string
  description?: string
  shortDescription?: string
  price: HavixPrice
  inStock: boolean
  available: boolean
  weekOffer: boolean
  rating?: number
  salesCount?: number
  categories: HavixRef[]
  brands: HavixRef[]
  imageSets: HavixImageSet[]
  requiresVariantSelection: boolean
  variantOptions: Array<{ name: string; values: string[] }>
  variants: HavixVariant[]
  properties: Record<string, string>
}

export interface HavixCategory {
  id: string
  name: string
  slug?: string
  description?: string
  featured: boolean
  imageUrl?: string | null
  descriptionShort?: string | null
}

export interface HavixReview {
  id: string
  rating: number
  title?: string
  description?: string
  customerName?: string
  createdAt: string
}

/** Maior parcelamento da loja para um preco: `amount` em reais (nao centavos). */
export interface HavixInstallment {
  n: number
  amount: number
}

// ── Carrinho ──────────────────────────────────────────────────────────────────

export interface HavixCartLine {
  entryId: string
  productId: string
  variantId?: string
  name: string
  variantName?: string
  thumbnailUrl?: string | null
  quantity: number
  unitPostTaxes: number
  totalPostTaxes: number
}

export interface HavixCart {
  cartId: string
  entriesCount: number
  lines: HavixCartLine[]
  totalPostTaxes: number
  appliedCouponCode?: string | null
}

export interface HavixCartBridge {
  readonly cart: HavixCart | null
  readonly loading: boolean
  readonly count: number
  /** centavos */
  readonly total: number
  readonly isEmpty: boolean
  fetch(): Promise<unknown>
  /** Produto com requiresVariantSelection exige variantId. */
  addItem(productId: string, quantity: number, variantId?: string): Promise<unknown>
  updateItem(entryId: string, quantity: number): Promise<unknown>
  removeItem(entryId: string): Promise<unknown>
  applyDiscount(code: string): Promise<unknown>
  removeDiscount(code: string): Promise<unknown>
}

// ── Cliente ───────────────────────────────────────────────────────────────────

export interface HavixCustomer {
  id: string
  email: string
  firstname: string
  lastname: string
  name: string
  phone?: string
  guest: boolean
}

export interface HavixAuthBridge {
  readonly isLoggedIn: boolean
  readonly customer: HavixCustomer | null
  readonly fullName: string
  readonly loading: boolean
  readonly hydrated: boolean
  login(identifier: string, password: string): Promise<unknown>
  logout(): unknown
  register(data: { firstname: string; lastname: string; email: string; password: string; phone?: string }): Promise<unknown>
}

/** Pedido do cliente logado (api.customer.listOrders). */
export interface HavixOrderDelivery {
  id: string
  statusCode: string | null
  statusLabel: string | null
  shippingName: string | null
  trackingNumber: string | null
  trackingUrl: string | null
  sentAt: string | null
  deliveredAt: string | null
}

export interface HavixOrderSummary {
  id: string
  number: number
  statusCode: string | null
  statusLabel: string | null
  /** centavos */
  totalInCents: number
  itemsCount: number
  createdAt: string
  deliveries: HavixOrderDelivery[]
  installments: number | null
}

export interface HavixOrderItem {
  entryId: string
  productId: string
  variantId: string | null
  name: string | null
  variantName: string | null
  quantity: number
  /** centavos */
  unitPricePostTaxes: number
}

export interface HavixAddress {
  id: string
  name: string
  street: string
  number: string
  details?: string
  district: string
  city: string
  zip: string
  stateCode?: string
  stateName?: string
}

// ── B2B ───────────────────────────────────────────────────────────────────────

export type HavixCreditStatus = 'ACTIVE' | 'SUSPENDED' | 'DELINQUENT'

export interface HavixB2bCredit {
  creditLimitCents: number
  usedCreditCents: number
  availableCreditCents: number
  status: HavixCreditStatus
}

export type HavixQuoteStatus =
  'DRAFT' | 'SUBMITTED' | 'UNDER_REVIEW' | 'COUNTERED' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED' | 'CONVERTED'

export interface HavixQuote {
  id: string
  companyName: string
  requestedByName: string
  status: HavixQuoteStatus
  /** centavos */
  totalCents?: number
  lineItemCount: number
  expiresAt?: string
  createdAt: string
  updatedAt: string
}

export interface HavixQuoteDetail extends HavixQuote {
  lineItems: Array<{
    id: string
    productId: string
    productName: string
    variantId?: string
    variantName?: string
    requestedQuantity: number
    requestedPriceCents?: number
    offeredPriceCents?: number
    finalPriceCents?: number
  }>
  messages: Array<{ id: string; authorType: 'BUYER' | 'SELLER'; authorName: string; message: string; createdAt: string }>
  notes?: string
}

export interface HavixInvoice {
  orderId: string
  /** centavos */
  amountCents: number
  status: 'PENDING' | 'PAID' | 'OVERDUE'
  dueDate: string | null
  paidAt: string | null
  description: string | null
  createdAt: string
}

export interface HavixB2bBridge {
  readonly isB2b: boolean
  readonly companyName: string
  readonly canPlaceOrders: boolean
  readonly credit: HavixB2bCredit | null
  readonly contextLoading: boolean
  ensureContext(isLoggedIn: boolean): Promise<unknown>
}

// ── Avisos ────────────────────────────────────────────────────────────────────

export type HavixToastVariant = 'success' | 'error' | 'info'

export interface HavixToastBridge {
  show(message: string, variant?: HavixToastVariant, duration?: number): void
}

// ── API ───────────────────────────────────────────────────────────────────────

export interface HavixApiBridge {
  catalog: {
    search(params: HavixSearchParams): Promise<HavixSearchResult>
    detail(slug: string): Promise<HavixProductDetail>
    list(params?: { page?: number; size?: number; sort?: string }): Promise<HavixPage<HavixProductSummary>>
    byCategory(categoryId: string, params?: { page?: number; size?: number; sort?: string }): Promise<HavixPage<HavixProductSummary>>
    /** v3: produtos por id na ordem pedida (ate 24; so os visiveis na loja). */
    byIds(ids: string[]): Promise<HavixProductHit[]>
  }
  category: {
    list(featuredOnly?: boolean): Promise<HavixCategory[]>
  }
  reviews: {
    recent(params?: { size?: number; minRating?: number }): Promise<HavixReview[]>
    byProduct(productId: string, params?: { page?: number; size?: number }): Promise<HavixPage<HavixReview>>
    submit(productId: string, data: { rating: number; title?: string; description?: string }): Promise<HavixReview>
  }
  /** Cliente logado (sem login a loja responde erro: confira useHavixAuth().isLoggedIn antes). */
  customer: {
    listOrders(params?: { page?: number; size?: number }): Promise<HavixPage<HavixOrderSummary>>
    getOrderItems(orderId: string): Promise<HavixOrderItem[]>
    listAddresses(): Promise<HavixAddress[]>
    updateProfile(data: { firstname: string; lastname: string; phone?: string }): Promise<HavixCustomer>
  }
  /** Comprador B2B logado (useHavixB2b().isB2b). */
  b2b: {
    listQuotes(params?: { page?: number; size?: number }): Promise<HavixPage<HavixQuote>>
    getQuote(id: string): Promise<HavixQuoteDetail>
    getCreditSummary(): Promise<HavixB2bCredit>
    listInvoices(): Promise<HavixInvoice[]>
  }
  /** v3: maior parcelamento para o preco (centavos), ou null. */
  installments(priceCents: number): Promise<HavixInstallment | null>
}

// ── Raiz ──────────────────────────────────────────────────────────────────────

export interface HavixHostBridge {
  version: number
  cart: HavixCartBridge
  auth: HavixAuthBridge
  b2b: HavixB2bBridge
  toast: HavixToastBridge
  api: HavixApiBridge
  storage: HavixStorageBridge
}

declare global {
  interface Window {
    __HAVIX_HOST__?: HavixHostBridge
  }
}

// GERADO de @havix/widget-sdk 3.0.0 (HavixFront/packages/widget-sdk). Nao edite aqui: mude no SDK e rode
// node packages/widget-sdk/scripts/sync-devkit.mjs <HavixDevKit>

// Ponte de exemplo: o que o widget ve quando nao ha loja por perto (editor de paginas do painel, DevKit, testes).
// Mesmos formatos da loja de verdade (types.ts). Tudo aqui vai para dentro do bundle do widget: nada de storage do
// navegador, rede ou URL fora da lista liberada do analisador (placehold.co e liberada).

import { reactive } from 'vue'
import { createWidgetStorage, memoryStorageArea } from './storage'
import {
  HAVIX_HOST_VERSION,
  type HavixApiBridge,
  type HavixAuthBridge,
  type HavixB2bBridge,
  type HavixB2bCredit,
  type HavixCart,
  type HavixCartBridge,
  type HavixCategory,
  type HavixCustomer,
  type HavixHostBridge,
  type HavixProductDetail,
  type HavixProductHit,
  type HavixProductSummary,
  type HavixReview,
  type HavixStorageBridge,
  type HavixToastBridge,
} from './types'

const wait = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms))

function image(label: string, bg: string): Record<string, string> {
  const at = (size: number) => `https://placehold.co/${size}x${size}/${bg}/334155?text=${encodeURIComponent(label)}`
  return { small: at(400), medium: at(800), large: at(1200), original: at(1200) }
}

function hit(p: Partial<HavixProductHit> & Pick<HavixProductHit, 'id' | 'name' | 'slug' | 'price'>, bg: string): HavixProductHit {
  const formats = image(p.name.split(' ')[0], bg)
  return {
    shortDescription: 'Produto de exemplo: na loja aparecem os produtos de verdade.',
    categoryIds: ['cat-1'],
    categoryNames: ['Destaques'],
    brandNames: ['Marca'],
    hasVariants: false,
    requiresVariantSelection: false,
    inStock: true,
    published: true,
    available: true,
    weekOffer: false,
    rating: 4.6,
    salesCount: 0,
    thumbnailUrl: formats.small,
    imageFormats: formats,
    ...p,
  }
}

export const MOCK_PRODUCTS: HavixProductHit[] = [
  hit({ id: 'p1', name: 'Produto em destaque', slug: 'produto-em-destaque', price: 189900, compareAtPrice: 229900, weekOffer: true }, 'dbeafe'),
  hit({ id: 'p2', name: 'Lançamento da semana', slug: 'lancamento-da-semana', price: 349900,
    hasVariants: true, requiresVariantSelection: true, minVariantPrice: 349900, maxVariantPrice: 389900,
    variants: [
      { id: 'p2-a', name: 'Cor: Azul', optionValues: { Cor: 'Azul' }, price: 349900, inStock: true, available: true, stock: 5 },
      { id: 'p2-b', name: 'Cor: Preto', optionValues: { Cor: 'Preto' }, price: 389900, inStock: true, available: true, stock: 3 },
    ] }, 'e0e7ff'),
  hit({ id: 'p3', name: 'Mais vendido', slug: 'mais-vendido', price: 89900, salesCount: 120 }, 'dcfce7'),
  hit({ id: 'p4', name: 'Esgotado por enquanto', slug: 'esgotado-por-enquanto', price: 59900, inStock: false, available: false }, 'fee2e2'),
]

export const MOCK_CATEGORIES: HavixCategory[] = [
  { id: 'cat-1', name: 'Destaques', slug: 'destaques', featured: true, imageUrl: image('Destaques', 'dbeafe').medium },
  { id: 'cat-2', name: 'Novidades', slug: 'novidades', featured: true, imageUrl: image('Novidades', 'e0e7ff').medium },
  { id: 'cat-3', name: 'Ofertas', slug: 'ofertas', featured: false, imageUrl: image('Ofertas', 'dcfce7').medium },
]

export const MOCK_REVIEWS: HavixReview[] = [
  { id: 'r1', rating: 5, title: 'Chegou rápido', description: 'Exatamente como na foto.', customerName: 'Ana S.', createdAt: '2026-11-10T10:00:00Z' },
  { id: 'r2', rating: 4, title: 'Muito bom', description: 'Recomendo.', customerName: 'Carlos M.', createdAt: '2026-11-14T08:30:00Z' },
]

function toDetail(p: HavixProductHit): HavixProductDetail {
  const ref = (name: string) => ({ id: name.toLowerCase(), name, slug: name.toLowerCase() })
  return {
    id: p.id, name: p.name, slug: p.slug, shortDescription: p.shortDescription,
    description: `<p>${p.shortDescription ?? ''}</p>`,
    price: { regular: p.minVariantPrice ?? p.price, compareAt: p.compareAtPrice ?? null },
    inStock: p.inStock, available: p.available, weekOffer: p.weekOffer, rating: p.rating ?? undefined,
    categories: (p.categoryNames ?? []).map(ref), brands: (p.brandNames ?? []).map(ref),
    imageSets: [{ id: `${p.id}-img`, mainSet: true, images: [{ id: `${p.id}-1`, url: p.imageFormats?.large ?? '', mimeType: 'image/png' }] }],
    requiresVariantSelection: p.requiresVariantSelection,
    variantOptions: p.variants?.length ? [{ name: 'Cor', values: p.variants.map(v => v.optionValues.Cor) }] : [],
    variants: (p.variants ?? []).map(v => ({ id: v.id, name: v.name, price: { regular: v.price }, inStock: v.inStock,
      available: v.available, stock: v.stock, optionValues: v.optionValues })),
    properties: {},
  }
}

function toSummary(p: HavixProductHit): HavixProductSummary {
  const d = toDetail(p)
  return { id: d.id, name: d.name, slug: d.slug, shortDescription: d.shortDescription, price: d.price, inStock: d.inStock,
    weekOffer: d.weekOffer, rating: d.rating, categories: d.categories, brands: d.brands, mainImageSet: d.imageSets[0] }
}

function page<T>(content: T[], number = 0, size = 20) {
  return { content, totalElements: content.length, totalPages: 1, number, size }
}

const SORTS: Record<string, (a: HavixProductHit, b: HavixProductHit) => number> = {
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  sales: (a, b) => (b.salesCount ?? 0) - (a.salesCount ?? 0),
  rating: (a, b) => (b.rating ?? 0) - (a.rating ?? 0),
}

export const mockApi: HavixApiBridge = {
  catalog: {
    async search(params) {
      await wait(150)
      const q = params.q?.toLowerCase() ?? ''
      let hits = MOCK_PRODUCTS.filter(p => !q || p.name.toLowerCase().includes(q))
        .filter(p => !params.inStock || p.inStock)
      const sort = params.sort ? SORTS[params.sort] : undefined
      if (sort) hits = [...hits].sort(sort)
      const size = params.size ?? 20
      const pageIdx = params.page ?? 0
      return { hits: hits.slice(pageIdx * size, pageIdx * size + size), total: hits.length, page: pageIdx, size, facets: {} }
    },
    async detail(slug) {
      await wait(150)
      return toDetail(MOCK_PRODUCTS.find(p => p.slug === slug) ?? MOCK_PRODUCTS[0])
    },
    async list(params = {}) {
      await wait(150)
      return page(MOCK_PRODUCTS.map(toSummary), params.page, params.size)
    },
    async byCategory(_categoryId, params = {}) {
      await wait(150)
      return page(MOCK_PRODUCTS.slice(0, 2).map(toSummary), params.page, params.size)
    },
    async byIds(ids) {
      await wait(150)
      return ids.map(id => MOCK_PRODUCTS.find(p => p.id === id)).filter((p): p is HavixProductHit => !!p)
    },
  },
  category: {
    async list(featuredOnly = false) {
      await wait(100)
      return featuredOnly ? MOCK_CATEGORIES.filter(c => c.featured) : MOCK_CATEGORIES
    },
  },
  reviews: {
    async recent(params = {}) {
      await wait(100)
      return MOCK_REVIEWS.filter(r => r.rating >= (params.minRating ?? 0)).slice(0, params.size ?? 12)
    },
    async byProduct(_productId, params = {}) {
      await wait(100)
      return page(MOCK_REVIEWS, params.page, params.size)
    },
    async submit(_productId, data) {
      await wait(150)
      return { id: 'r-new', rating: data.rating, title: data.title, description: data.description,
        customerName: 'Você', createdAt: new Date().toISOString() }
    },
  },
  customer: {
    async listOrders(params = {}) {
      await wait(100)
      return page([{ id: 'o1', number: 1042, statusCode: 'DELIVERED', statusLabel: 'Entregue', totalInCents: 189900,
        itemsCount: 1, createdAt: '2026-11-20T14:00:00Z', installments: 12, deliveries: [] }], params.page, params.size)
    },
    async getOrderItems() {
      await wait(100)
      return [{ entryId: 'e1', productId: 'p1', variantId: null, name: 'Produto em destaque', variantName: null,
        quantity: 1, unitPricePostTaxes: 189900 }]
    },
    async listAddresses() {
      await wait(100)
      return [{ id: 'a1', name: 'Casa', street: 'Rua Exemplo', number: '123', district: 'Centro', city: 'São Paulo',
        zip: '01310-100', stateCode: 'SP' }]
    },
    async updateProfile(data) {
      const base = authState.customer ?? { id: 'c1', email: 'cliente@exemplo.com', guest: false }
      return { ...base, ...data, name: `${data.firstname} ${data.lastname}` } as HavixCustomer
    },
  },
  b2b: {
    async listQuotes(params = {}) {
      await wait(100)
      return page([{ id: 'q1', companyName: 'Empresa Exemplo', requestedByName: 'Comprador', status: 'COUNTERED',
        totalCents: 1250000, lineItemCount: 3, createdAt: '2026-11-25T10:00:00Z', updatedAt: '2026-11-26T09:00:00Z' }],
      params.page, params.size)
    },
    async getQuote(id) {
      await wait(100)
      return { id, companyName: 'Empresa Exemplo', requestedByName: 'Comprador', status: 'COUNTERED', totalCents: 1250000,
        lineItemCount: 1, createdAt: '2026-11-25T10:00:00Z', updatedAt: '2026-11-26T09:00:00Z',
        lineItems: [{ id: 'l1', productId: 'p1', productName: 'Produto em destaque', requestedQuantity: 10,
          offeredPriceCents: 125000 }], messages: [] }
    },
    async getCreditSummary() {
      return b2bState.credit ?? { creditLimitCents: 0, usedCreditCents: 0, availableCreditCents: 0, status: 'ACTIVE' }
    },
    async listInvoices() {
      await wait(100)
      return [{ orderId: 'o1', amountCents: 1250000, status: 'PENDING', dueDate: '2026-12-30', paidAt: null,
        description: 'Pedido 1042', createdAt: '2026-11-30T10:00:00Z' }]
    },
  },
  async installments(priceCents) {
    if (!priceCents || priceCents <= 0) return null
    return { n: 12, amount: Math.round(priceCents / 12) / 100 }
  },
}

const cartState = reactive({ cart: null as HavixCart | null, loading: false })

function recalc(cart: HavixCart) {
  cart.totalPostTaxes = cart.lines.reduce((sum, l) => sum + l.totalPostTaxes, 0)
  cart.entriesCount = cart.lines.reduce((sum, l) => sum + l.quantity, 0)
}

function ensureCart(): HavixCart {
  if (!cartState.cart) cartState.cart = { cartId: 'exemplo', entriesCount: 0, lines: [], totalPostTaxes: 0 }
  return cartState.cart
}

export const mockCart: HavixCartBridge = {
  get cart() { return cartState.cart },
  get loading() { return cartState.loading },
  get count() { return cartState.cart?.entriesCount ?? 0 },
  get total() { return cartState.cart?.totalPostTaxes ?? 0 },
  get isEmpty() { return !cartState.cart?.lines.length },
  async fetch() { ensureCart() },
  async addItem(productId, quantity, variantId) {
    const product = MOCK_PRODUCTS.find(p => p.id === productId)
    if (product?.requiresVariantSelection && !variantId) throw new Error('Escolha uma opção do produto')
    const cart = ensureCart()
    const unit = product?.variants?.find(v => v.id === variantId)?.price ?? product?.price ?? 0
    const line = cart.lines.find(l => l.productId === productId && l.variantId === variantId)
    if (line) {
      line.quantity += quantity
      line.totalPostTaxes = line.unitPostTaxes * line.quantity
    } else {
      cart.lines.push({ entryId: `e-${cart.lines.length + 1}`, productId, variantId, name: product?.name ?? productId,
        thumbnailUrl: product?.thumbnailUrl, quantity, unitPostTaxes: unit, totalPostTaxes: unit * quantity })
    }
    recalc(cart)
  },
  async updateItem(entryId, quantity) {
    const cart = ensureCart()
    const line = cart.lines.find(l => l.entryId === entryId)
    if (line) {
      line.quantity = quantity
      line.totalPostTaxes = line.unitPostTaxes * quantity
    }
    cart.lines = cart.lines.filter(l => l.quantity > 0)
    recalc(cart)
  },
  async removeItem(entryId) {
    const cart = ensureCart()
    cart.lines = cart.lines.filter(l => l.entryId !== entryId)
    recalc(cart)
  },
  async applyDiscount(code) { ensureCart().appliedCouponCode = code },
  async removeDiscount() { ensureCart().appliedCouponCode = null },
}

const authState = reactive({ customer: null as HavixCustomer | null })

export const mockAuth: HavixAuthBridge = {
  get isLoggedIn() { return !!authState.customer },
  get customer() { return authState.customer },
  get fullName() { return authState.customer ? `${authState.customer.firstname} ${authState.customer.lastname}` : '' },
  loading: false,
  hydrated: true,
  async login(identifier) {
    authState.customer = { id: 'c1', email: identifier, firstname: 'Cliente', lastname: 'Exemplo', name: 'Cliente Exemplo', guest: false }
    return { requires2FA: false }
  },
  logout() { authState.customer = null },
  async register(data) {
    authState.customer = { id: 'c1', email: data.email, firstname: data.firstname, lastname: data.lastname,
      name: `${data.firstname} ${data.lastname}`, guest: false }
  },
}

const b2bState = reactive({
  isB2b: false,
  companyName: '',
  canPlaceOrders: false,
  credit: null as HavixB2bCredit | null,
})

export const mockB2b: HavixB2bBridge = {
  get isB2b() { return b2bState.isB2b },
  get companyName() { return b2bState.companyName },
  get canPlaceOrders() { return b2bState.canPlaceOrders },
  get credit() { return b2bState.credit },
  contextLoading: false,
  async ensureContext() {},
}

// ── Alavancas para o DevKit e para o editor simularem estados ─────────────────

/** Cliente logado (ou null para visitante). */
export function setMockCustomer(customer: HavixCustomer | null): void {
  authState.customer = customer
  if (!customer) setMockB2b(null)
}

/** Contexto B2B (null desliga). */
export function setMockB2b(context: { companyName: string; canPlaceOrders?: boolean; credit?: HavixB2bCredit | null } | null): void {
  b2bState.isB2b = !!context
  b2bState.companyName = context?.companyName ?? ''
  b2bState.canPlaceOrders = context?.canPlaceOrders ?? !!context
  b2bState.credit = context?.credit ?? null
}

/** Esvazia o carrinho de exemplo. */
export function clearMockCart(): void {
  cartState.cart = null
}

export const mockToast: HavixToastBridge = {
  show(message, variant = 'info') {
    console.info(`[havix-toast:${variant}] ${message}`)
  },
}

const memoryLocal = memoryStorageArea()
const memorySession = memoryStorageArea()
export const mockStorage: HavixStorageBridge = createWidgetStorage(session => (session ? memorySession : memoryLocal))

export const mockHost: HavixHostBridge = {
  version: HAVIX_HOST_VERSION,
  cart: mockCart,
  auth: mockAuth,
  b2b: mockB2b,
  toast: mockToast,
  api: mockApi,
  storage: mockStorage,
}

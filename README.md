# havix-category-grid

Widget customizado para a plataforma **Havix**, desenvolvido com o **Havix Widget Devkit**. Exibe até 3 categorias em cards com imagem full-size, overlay e efeito de zoom.

---

## O que é o Havix Widget Devkit

O Devkit é o padrão oficial para desenvolver widgets customizados para lojas Havix. Um widget é um componente Vue 3 autônomo que roda dentro do storefront da loja sem necessidade de acesso ao código-fonte da plataforma.

O fluxo completo é:

```
Desenvolve localmente → npm run build → faz upload do widget-bundle.zip → widget aparece no builder da loja
```

> Prefere não instalar nada? O painel da Havix tem um editor de widgets: **Loja Virtual → Widgets → Novo widget**
> (ou **Editar código**). Os mesmos arquivos (`manifest.json`, `Render.vue`, `Preview.vue`, `style.css`), compilados
> pela Havix, com prévia usando os produtos da loja. Código do DevKit pode ser colado lá sem mudança: o import
> `./host/index` é aceito, assim como `@havix/widget`. O DevKit continua sendo o caminho para quem quer hot reload e
> o próprio editor.

---

## Estrutura do projeto

```
havix-category-grid/
├── src/
│   ├── manifest.json        # Metadados e campos configuráveis do widget
│   ├── Render.vue           # Componente principal (o que aparece na loja)
│   ├── Preview.vue          # Miniatura exibida no builder do admin
│   ├── style.css            # Estilos globais do widget (mergeados no build)
│   │
│   ├── host/
│   │   ├── types.ts         # Interfaces TypeScript do contrato host ↔ widget
│   │   ├── index.ts         # Composables: useHavixApi(), useHavixCart(), etc.
│   │   ├── storage.ts       # Regras do useHavixStorage() (espelho do storage da loja)
│   │   └── mocks.ts         # Implementações mock para desenvolvimento local
│   │
│   └── devkit/
│       ├── App.vue          # Shell do devkit: barra de controles + preview
│       └── main.ts          # Entry point do servidor de desenvolvimento
│
├── build.mjs                # Script de build: compila IIFE + gera widget-bundle.zip
├── vite.config.ts           # Config do Vite (apenas para o servidor de dev)
├── index.html               # HTML do devkit (não vai para produção)
└── dist/                    # Output do build (gerado automaticamente)
    ├── render.js
    ├── preview.js
    ├── style.css
    ├── manifest.json
    └── widget-bundle.zip    ← arquivo para upload
```

---

## Começando

### Pré-requisitos

- Node.js 18+
- npm

### Instalar dependências

```bash
npm install
```

### Rodar o devkit (desenvolvimento)

```bash
npm run dev
```

Abre `http://localhost:5173` com o widget renderizado ao vivo. A barra no topo do devkit permite simular estados de autenticação, B2B e carrinho sem precisar de um backend real.

### Gerar o bundle para upload

```bash
npm run build
```

Gera `dist/widget-bundle.zip`. Faça upload desse arquivo em:

> **Admin Havix → Loja Virtual → aba Widgets → Upload**

O zip leva também o código-fonte (`source/`): depois do upload, o widget pode ser reaberto e editado em
**Editar código** no painel.

---

## Como o widget funciona

### `manifest.json` — declaração do widget

Define os metadados e todos os campos configuráveis que aparecem no painel direito do builder:

```json
{
  "name": "category-grid-custom",
  "title": "Category Grid",
  "version": "1.1.1",
  "supportedPageTypes": ["HOME", "CONTENT"],
  "fields": [
    {
      "id": "content.count",
      "label": "Número de categorias",
      "type": "range",
      "defaultValue": 3,
      "section": "content",
      "min": 1,
      "max": 3
    }
  ]
}
```

Os valores configurados pelo lojista chegam no `Render.vue` via prop `configuration`. O campo `"id": "content.count"` resulta em `configuration.content.count`.

**Seções:** `content`, `style` e `layout` são nativas (viram abas no painel). Qualquer outra string vira uma aba com aquele nome — este widget usa `"section": "Cards manuais"`.

**Tipos de campo:** `text`, `textarea`, `wysiwyg`, `number`, `boolean`, `select`, `color`, `range`, `media`, `repeater`

| Chave extra | Vale para | Para quê |
|---|---|---|
| `options` | `select` | `[{ "label": "...", "value": "..." }]` |
| `min` / `max` / `step` | `range` | Intervalo do slider (sem isso vira 0–100) |
| `subFields` | `repeater` | Campos de cada item da lista |
| `itemLabel` | `repeater` | Cabeçalho de cada item: "Card 1", "Card 2" |
| `maxItems` | `repeater` | Limite de itens (sem isso, ilimitado) |

### Campo `media` — seletor da biblioteca de mídia

Troca o campo de texto onde o lojista colava URL na mão por um seletor que abre a biblioteca
de mídia da loja (e ainda deixa escolher o formato: thumb/small/medium/large).

```json
{
  "id": "content.fallbackImage",
  "label": "Imagem padrão",
  "type": "media",
  "defaultValue": "",
  "section": "content"
}
```

O valor gravado é **uma string com a URL** — igual ao que um campo `text` guardaria. Por isso
migrar `text` → `media` num widget que já está em produção não quebra nada:

```js
const fallbackImage = computed(() => props.configuration?.content?.fallbackImage || '')
```

### Campo `repeater` — lista de itens

Substitui o padrão antigo de `textarea` com uma linha por item e `|` separando os campos.

```json
{
  "id": "content.manualCards",
  "label": "Cards manuais",
  "type": "repeater",
  "section": "Cards manuais",
  "itemLabel": "Card",
  "maxItems": 3,
  "defaultValue": [],
  "subFields": [
    { "id": "image", "label": "Imagem", "type": "media", "defaultValue": "" },
    { "id": "title", "label": "Título", "type": "text",  "defaultValue": "" },
    { "id": "href",  "label": "Link",   "type": "text",  "defaultValue": "/" }
  ]
}
```

O valor gravado é um **array de objetos**, com uma chave por `subFields[].id`:

```json
{ "content": { "manualCards": [
  { "image": "https://.../promo.jpg", "title": "Promoções", "href": "/promos" }
] } }
```

Regras que o painel impõe:

- **`subFields[].id` é chave literal, não caminho.** Use `image`, nunca `content.image`.
- **Não existe repeater dentro de repeater.** Sub-campo só aceita tipo simples — inclusive `media`.
- **Item novo só nasce com os sub-campos que têm `defaultValue`.** Sem ele a chave nem existe, então o render tem que tolerar `undefined`.
- `defaultValue` do repeater só aparece enquanto o lojista não mexeu na lista; no primeiro add/remove o array real substitui tudo.

Lendo no `Render.vue` — nunca confie no formato, é JSON gravado:

```js
const manualCards = computed(() => {
  const raw = props.configuration?.content?.manualCards
  if (!Array.isArray(raw)) return []
  return raw
    .map((item) => ({
      title: String(item?.title ?? '').trim(),
      href:  String(item?.href  ?? '').trim() || '/',
      image: String(item?.image ?? '').trim(),
    }))
    .filter((item) => item.title || item.image)
})
```

> **Cuidado ao migrar um widget que já está publicado:** trocar o `type` de um campo **não
> converte o que já está gravado**. Quem tinha `textarea` continua com string no layout
> publicado, e o painel do repeater ignora valor que não é array. Sem ler os dois formatos, a
> loja do lojista fica vazia até ele reeditar a lista na mão:
>
> ```js
> if (Array.isArray(raw)) return raw.map(/* formato novo */)
> if (typeof raw === 'string') return parseOldLines(raw)   // compatibilidade
> return []
> ```

### `Render.vue` — o componente real

É o que roda na loja. Recebe três props:

| Prop | Tipo | Descrição |
|---|---|---|
| `configuration` | `Object` | Valores configurados pelo lojista no builder |
| `page` | `Object` | Dados da página atual (`type`, `slug`, `title`) |
| `storefront` | `Object` | Dados gerais da loja (`storeName`, `primaryColor`, etc.) |

Para acessar dados da plataforma (produtos, categorias, carrinho, autenticação), use os composables do host:

```js
import { useHavixApi, useHavixCart, useHavixAuth } from './host/index'

const api  = useHavixApi()
const cart = useHavixCart()
const auth = useHavixAuth()

// Exemplo: buscar categorias em destaque
const categories = await api.category.list(true)

// Exemplo: adicionar ao carrinho
await cart.addItem(productId, 1, variantId)
```

### `Preview.vue` — miniatura no builder

Componente estático (sem chamadas de API) exibido como thumbnail no catálogo de widgets do builder. Deve ser uma representação visual simplificada do widget real.

---

## O contrato host ↔ widget (`window.__HAVIX_HOST__`)

`src/host/` é uma **cópia gerada do `@havix/widget-sdk`** (versão no topo de cada arquivo): o mesmo contrato que a
loja cumpre, verificado na compilação da loja. Não edite esses arquivos; quando o SDK mudar, rode no monorepo
`node packages/widget-sdk/scripts/sync-devkit.mjs <pasta do HavixDevKit>`. Fora da loja (aqui e no editor de páginas
do painel) os `useHavix*()` usam dados de exemplo no mesmo formato da loja.

O widget se comunica com a plataforma Havix através do objeto `window.__HAVIX_HOST__`, injetado pelo storefront antes de carregar o widget. O Devkit fornece implementações mock desse objeto para desenvolvimento local.

### Bridges disponíveis

#### `useHavixApi()` — dados do catálogo e plataforma

**Todo preço é em centavos** (`549900` = R$ 5.499,00); use `formatPrice(cents)`.

```ts
import { useHavixApi, formatPrice, productImage, productUrl } from './host/index'
const api = useHavixApi()

// Catálogo — melhor formato para vitrine: a busca
const { hits, total } = await api.catalog.search({ q, categoryIds, priceMin, priceMax, inStock, sort, page, size })
// hits[i]: { id, name, slug, shortDescription, price, compareAtPrice, brandNames, categoryNames, hasVariants,
//            requiresVariantSelection, variants, minVariantPrice, maxVariantPrice, inStock, weekOffer, rating,
//            thumbnailUrl, imageFormats: { small, medium, large, original } }
// sort: relevance | newest | price_asc | price_desc | rating | sales
productImage(hits[0], 'large')   // melhor URL do tamanho pedido
productUrl(hits[0])              // /product/<slug>

await api.catalog.byIds(ids)      // (v3) produtos escolhidos, na ordem pedida (até 24)
await api.catalog.detail(slug)    // completo: price é { regular, compareAt }, imageSets, variants, variantOptions
await api.catalog.list({ page, size, sort })            // { content, totalElements, ... } com price { regular }
await api.catalog.byCategory(categoryId, { page, size })

await api.installments(priceCents) // (v3) { n: 12, amount: 316.58 } (amount em reais) ou null

// Categorias e avaliações
api.category.list(featuredOnly?)
api.reviews.recent({ size, minRating })
api.reviews.byProduct(productId, { page, size })
api.reviews.submit(productId, { rating, title, description })

// Dados do cliente (logado) e B2B
api.customer.listOrders({ page, size }); api.customer.getOrderItems(orderId); api.customer.listAddresses()
api.b2b.listQuotes({ page, size }); api.b2b.getCreditSummary(); api.b2b.listInvoices()
```

> Produto com `requiresVariantSelection` precisa de `variantId` no `cart.addItem`; sem escolher a variante no seu
> widget, mande o visitante para `productUrl(produto)`.

#### `useHavixCart()` — carrinho de compras

```ts
const cart = useHavixCart()

cart.cart          // HavixCart | null
cart.count         // número de itens
cart.total         // total em centavos
cart.isEmpty       // boolean

await cart.fetch()
await cart.addItem(productId, quantity, variantId?)
await cart.updateItem(entryId, quantity)
await cart.removeItem(entryId)
await cart.applyDiscount(code)
await cart.removeDiscount(code)
```

#### `useHavixAuth()` — autenticação

```ts
const auth = useHavixAuth()

auth.isLoggedIn    // boolean
auth.customer      // HavixCustomer | null
auth.fullName      // string

await auth.login(email, password)
auth.logout()
await auth.register({ firstname, lastname, email, password })
```

#### `useHavixB2b()` — contexto B2B

```ts
const b2b = useHavixB2b()

b2b.isB2b          // boolean
b2b.companyName    // string
b2b.canPlaceOrders // boolean
b2b.credit         // HavixB2bCredit | null
```

#### `useHavixToast()` — notificações

```ts
const toast = useHavixToast()

toast.show('Produto adicionado!', 'success')
toast.show('Erro ao processar.', 'error')
toast.show('Atenção.', 'info')
```

#### `useHavixStorage()` — guardar dados no navegador do visitante

`localStorage`, `sessionStorage`, `indexedDB` e `document.cookie` são **recusados no upload** pelo analisador de
widgets (eles dariam acesso ao token e ao carrinho da loja). Para lembrar algo do visitante, use o storage do host:

```ts
const storage = useHavixStorage('meu-widget')           // namespace: um nome único do seu widget

storage.get<string>('lastClicked')                      // valor ou null (ausente, expirado ou sem storage)
storage.set('lastClicked', 'cat-1')                     // true se gravou
storage.set('dismissed', true, { ttlSeconds: 86400 })   // expira em 1 dia
storage.remove('dismissed')
storage.keys()                                          // chaves deste namespace
storage.clear()                                         // apaga só as chaves deste namespace

const tab = useHavixStorage('meu-widget', { session: true })  // some ao fechar a aba
```

- O widget só enxerga as chaves do próprio namespace (gravadas como `havix:widget:<namespace>:<chave>`); nunca as
  da loja nem as de outro widget. Namespace e chave: letras, números, `.`, `_` e `-` (a chave aceita também `:`).
- Valores em JSON, até **8 KB** cada e **50 chaves** por namespace; `set` devolve `false` quando passa do limite,
  quando o valor não é serializável ou quando o navegador recusa (cota, navegação privada).
- Sem storage disponível (SSR, navegador bloqueando) nada quebra: `get` devolve `null` e `set` devolve `false`.
  Trate o `null` como "primeira visita".
- No devkit os dados ficam **em memória** (somem ao recarregar a página); na loja ficam no navegador do visitante.
- Exemplo real: o `Render.vue` deste repo marca com "Visto por último" o card que o visitante clicou (30 dias).

---

## Como o build funciona

O `build.mjs` executa quatro etapas:

1. **Valida o `manifest.json`** — verifica `name` e `fields`
2. **Compila `Render.vue` → `render.js`** — bundle IIFE com Vue como external. Registra o componente em `window.__HAVIX_WIDGETS__["nome-do-widget"].render`
3. **Compila `Preview.vue` → `preview.js`** — mesmo processo, registra em `.preview`
4. **Mescla CSS** — `src/style.css` + estilos extraídos dos `<style>` blocks dos SFCs → `dist/style.css`
5. **Gera `widget-bundle.zip`** — empacota `manifest.json`, `render.js`, `preview.js` e `style.css`, mais o
   código-fonte em `source/` (o Havix guarda com a versão para o widget poder ser reaberto e editado)

Enviar uma versão nova não derruba a que está no ar: se a revisão automática aprovar, a nova vai ao ar na hora; se
for para revisão manual, a atual continua no ar até a nova ser aprovada.

> **Por que IIFE com Vue external?**  
> O storefront já carrega Vue. Para evitar conflito de instâncias (dois Vue na mesma página), o widget declara Vue como dependência externa e usa o `window.Vue` exposto pela plataforma.

---

## Devkit — barra de controles

O `devkit/App.vue` expõe controles para simular diferentes estados durante o desenvolvimento:

| Controle | O que faz |
|---|---|
| **Logado** | Simula um cliente autenticado (`useHavixAuth().isLoggedIn = true`) |
| **B2B** | Ativa contexto B2B com empresa e crédito mock (requer estar logado) |
| **+ Item no carrinho** | Adiciona um produto fictício ao carrinho mock |
| **Limpar carrinho** | Reseta o carrinho |

Para testar diferentes configurações do widget, edite o objeto `configuration` dentro de `devkit/App.vue`:

```js
const configuration = ref({
  content: { count: 3, featuredOnly: true, buttonText: 'Compre agora' },
  style:   { gap: 4 },
})
```

---

## Criando um novo widget com este devkit

Este repositório pode ser usado como template. Para criar um novo widget:

1. Clone ou copie esta estrutura
2. Edite `src/manifest.json` com o nome e campos do novo widget
3. Implemente `src/Render.vue` com a lógica do widget
4. Opcionalmente implemente `src/Preview.vue` para a miniatura
5. Adicione estilos em `src/style.css`
6. Ajuste `configuration` em `devkit/App.vue` para testar
7. Rode `npm run build` e faça upload do `dist/widget-bundle.zip`

---

## Scripts

| Comando | Descrição |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com hot reload |
| `npm run build` | Gera o bundle de produção em `dist/` |
| `npm run preview` | Preview do servidor Vite (não é o devkit) |

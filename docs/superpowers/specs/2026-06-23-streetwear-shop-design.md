# Streetwear Shop — Design Spec
**Date:** 2026-06-23  
**Status:** Approved

---

## 1. Overview

E-commerce completo de roupas streetwear com temática de games e animes, voltado ao mercado brasileiro. Full-stack Next.js 14+ com App Router, MongoDB local via Docker, autenticação NextAuth.js e pagamentos via Mercado Pago (PIX, cartão, boleto).

---

## 2. Stack Tecnológica

| Camada | Tecnologia |
|---|---|
| Frontend + API | Next.js 14+ (App Router) |
| Estilização | Tailwind CSS + shadcn/ui |
| Animações | Framer Motion |
| Banco de dados | MongoDB 7 (Docker local) |
| ODM | Mongoose |
| Autenticação | NextAuth.js (JWT + sessões) |
| Pagamentos | Mercado Pago Node.js SDK |
| Validação | Zod |
| Logger | Pino |
| Containerização | Docker + Docker Compose |
| Imagens (dev) | Multer → `/public/uploads/` |
| Imagens (prod) | Cloudinary (via `CLOUDINARY_URL`) |
| Toasts | Sonner |
| Fontes | Space Grotesk + Inter (next/font) |

---

## 3. Estrutura de Pastas

```
streetwear-shop/
├── src/
│   ├── app/
│   │   ├── (store)/                  # Loja pública
│   │   │   ├── page.tsx              # Home / vitrine
│   │   │   ├── produtos/
│   │   │   │   ├── page.tsx          # Catálogo com filtros
│   │   │   │   └── [slug]/page.tsx   # Página do produto
│   │   │   ├── carrinho/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── conta/
│   │   │   │   ├── pedidos/page.tsx
│   │   │   │   ├── perfil/page.tsx
│   │   │   │   └── wishlist/page.tsx
│   │   │   └── busca/page.tsx
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── cadastro/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx              # Dashboard métricas
│   │   │   ├── produtos/page.tsx     # CRUD produtos
│   │   │   ├── pedidos/page.tsx      # Gestão pedidos
│   │   │   └── usuarios/page.tsx     # Gestão usuários
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── products/
│   │   │   │   ├── route.ts          # GET (list) POST (create)
│   │   │   │   └── [id]/route.ts     # GET PUT DELETE
│   │   │   ├── categories/route.ts
│   │   │   ├── orders/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   ├── cart/route.ts
│   │   │   ├── checkout/route.ts
│   │   │   ├── upload/route.ts
│   │   │   ├── users/
│   │   │   │   ├── route.ts
│   │   │   │   └── [id]/route.ts
│   │   │   └── webhooks/
│   │   │       └── mercadopago/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                       # shadcn components
│   │   ├── layout/                   # Header, Footer, Nav
│   │   ├── product/                  # ProductCard, ProductGallery, SizeSelector
│   │   ├── cart/                     # CartDrawer, CartItem
│   │   ├── checkout/                 # CheckoutForm, PaymentSelector
│   │   ├── admin/                    # AdminTable, MetricCard, ProductForm
│   │   └── shared/                   # SkeletonCard, PageTransition, ThemeToggle
│   ├── lib/
│   │   ├── db.ts                     # Mongoose connection singleton
│   │   ├── auth.ts                   # NextAuth config
│   │   ├── mercadopago.ts            # MP SDK init
│   │   ├── cloudinary.ts             # Cloudinary / multer switch
│   │   ├── logger.ts                 # Pino instance
│   │   ├── ratelimit.ts              # Rate limit middleware helper
│   │   ├── seed.ts                   # Script de seed com produtos mock
│   │   └── utils.ts
│   ├── models/
│   │   ├── User.ts
│   │   ├── Product.ts
│   │   ├── Order.ts
│   │   └── Category.ts
│   ├── services/
│   │   ├── productService.ts
│   │   ├── orderService.ts
│   │   ├── paymentService.ts
│   │   ├── cartService.ts
│   │   └── userService.ts
│   ├── middleware.ts                  # Auth + rate limit global
│   ├── hooks/                        # useCart, useWishlist, useDebounce
│   └── types/
│       └── index.ts
├── public/
│   └── uploads/                      # Imagens locais (dev)
├── data/
│   └── mongo/                        # Volume MongoDB (gitignored)
├── docker-compose.yml
├── Dockerfile
├── .env.example
├── .env.local                        # gitignored
└── docs/superpowers/specs/
    └── 2026-06-23-streetwear-shop-design.md
```

---

## 4. Schemas Mongoose

### User
```ts
{
  name: String,
  email: String (unique, indexed),
  password: String (bcrypt, omitido nas respostas),
  role: enum['customer', 'admin'] default 'customer',
  addresses: [{ label, cep, street, number, complement, city, state }],
  wishlist: [ObjectId → Product],
  timestamps: true
}
```

### Product
```ts
{
  name: String,
  slug: String (unique, indexed),
  description: String,
  price: Number,
  images: [String],
  category: ObjectId → Category,
  tags: [String],  // ex: ['naruto', 'anime', 'streetwear', 'valorant']
  variants: [{
    size: enum['PP','P','M','G','GG','XGG'],
    color: String,
    stock: Number,
    sku: String
  }],
  reviews: [{
    user: ObjectId,
    rating: Number (1-5),
    comment: String,
    createdAt: Date
  }],
  featured: Boolean,
  active: Boolean,
  timestamps: true
}
// Text index: name + description + tags
```

### Order
```ts
{
  user: ObjectId → User (indexed),
  items: [{
    product: ObjectId,
    name: String,       // snapshot no momento da compra
    price: Number,
    quantity: Number,
    size: String,
    color: String,
    image: String
  }],
  shippingAddress: { cep, street, number, complement, city, state },
  shippingCost: Number,
  subtotal: Number,
  total: Number,
  status: enum['pending','paid','processing','shipped','delivered','cancelled','refunded'],
  payment: {
    method: enum['pix','credit_card','debit_card','boleto'],
    mpPaymentId: String,
    mpStatus: String,
    pixQrCode: String,
    pixQrCodeBase64: String,
    boletoUrl: String,
    paidAt: Date
  },
  timestamps: true
}
// Índice composto: userId + status
```

### Category
```ts
{
  name: String,
  slug: String (unique, indexed),
  image: String,
  timestamps: true
}
```

---

## 5. Autenticação

- **NextAuth.js** com provider `Credentials` (email/senha) + `Google` OAuth
- Access token JWT com expiração 15min embutido no session token
- Refresh via `jwt` callback do NextAuth (transparente para o cliente)
- httpOnly cookie gerenciado pelo NextAuth
- Sessão contém: `{ id, name, email, role }`
- Middleware `src/middleware.ts` protege:
  - `/admin/*` → requer `role: admin`
  - `/conta/*` → requer autenticação
  - `/api/orders/*`, `/api/users/*`, `/api/upload` → requer autenticação
  - `/api/admin/*` → requer `role: admin`

---

## 6. Fluxo de Pagamento

### PIX
1. Cliente confirma pedido → POST `/api/checkout` com método `pix`
2. Backend cria `Order` com status `pending`, chama MP API `POST /v1/payments`
3. MP retorna `qr_code` + `qr_code_base64`
4. Frontend exibe QR Code + string copia-e-cola, faz polling a cada 5s em `/api/orders/{id}/status`
5. Webhook MP → `POST /api/webhooks/mercadopago` → valida assinatura → verifica status no MP → atualiza Order

### Cartão de Crédito/Débito
1. Frontend carrega MP SDK JS via `<Script src="https://sdk.mercadopago.com/js/v2">`
2. Cliente preenche form de cartão → MP SDK tokeniza → retorna `card_token`
3. **Apenas o token** enviado ao backend (dados de cartão NUNCA chegam ao servidor)
4. Backend cria pagamento via MP API com o token → recebe resposta de aprovação/recusa
5. Webhook confirma e atualiza Order

### Boleto
1. Backend chama MP API com método boleto → retorna `transaction_details.external_resource_url`
2. Frontend exibe link para o PDF do boleto
3. Webhook confirma pagamento e atualiza Order

### Validação de Webhook
```ts
// src/app/api/webhooks/mercadopago/route.ts
const signature = request.headers.get('x-signature')
const ts = /* extraído do header */
const hash = crypto.createHmac('sha256', MP_WEBHOOK_SECRET)
  .update(`id:${body.data.id};request-id:${requestId};ts:${ts};`)
  .digest('hex')
if (hash !== signature) return 403
// Depois verifica status no MP via GET /v1/payments/{id}
```

---

## 7. Segurança

| Medida | Implementação |
|---|---|
| Senhas | bcrypt salt 12 |
| Inputs | Zod em todas as API routes |
| NoSQL injection | `mongoose-sanitize` middleware |
| Rate limiting | `next-rate-limit` no `middleware.ts` |
| Headers HTTP | `next.config.ts` com Content-Security-Policy, HSTS, X-Frame-Options |
| CORS | Configurado explicitamente (`NEXT_PUBLIC_APP_URL`) |
| Logs | Pino — nunca loga tokens, senhas ou dados de cartão |
| Webhook | Validação HMAC SHA-256 obrigatória antes de processar |
| Respostas API | `password` e `__v` sempre excluídos via `.select('-password -__v')` |

---

## 8. Design Visual

- **Tema:** Dark mode padrão, toggle persistido em cookie (`theme` cookie para SSR)
- **Paleta:**
  - Fundo: `#0a0a0f`, `#0f0f1a`
  - Primário: `#7c3aed` (roxo)
  - Acento 1: `#06b6d4` (cyan)
  - Acento 2: `#4ade80` (verde neon)
  - Texto: `#f8fafc`, `#94a3b8`
  - Bordas: `#1e1e2e`
- **Tipografia:** Space Grotesk (headings, preços) + Inter (body)
- **Bordas:** anguladas com `rounded-sm` / `rounded` (streetwear feel)
- **Animações Framer Motion:**
  - Cards de produto: scale + glow border no hover
  - Page transitions: `AnimatePresence` com fade+slide
  - Cart drawer: slide from right
  - Skeleton loaders em todos os estados de loading

---

## 9. Produtos Mock (Seed)

Script `src/lib/seed.ts` (executado via `npm run seed`) cria:
- 4 categorias: Camisetas, Hoodies, Moletons, Acessórios
- ~15 produtos com tags de animes (Naruto, Attack on Titan, Demon Slayer, One Piece, Jujutsu Kaisen) e games (Valorant, CS2, Elden Ring, League of Legends)
- Variantes de tamanho (P, M, G, GG) e cores
- Preços realistas (R$ 79–R$ 249)
- Imagens placeholder via `https://picsum.photos/seed/{slug}/800/800`
- 1 usuário admin: `admin@streetwear.shop` / `Admin@123`
- 1 usuário customer: `cliente@teste.com` / `Cliente@123`

---

## 10. Docker

```yaml
# docker-compose.yml
services:
  mongo:
    image: mongo:7
    volumes:
      - ./data/mongo:/data/db
    ports:
      - "27017:27017"

  app:
    build: .
    volumes:
      - ./src:/app/src       # hot reload em dev
      - ./public:/app/public
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
    depends_on:
      - mongo
```

---

## 11. Frete

Tabela fixa por região (configurável via admin futuramente):
- Norte/Nordeste: R$ 29,90
- Centro-Oeste: R$ 19,90
- Sudeste: R$ 14,90
- Sul: R$ 12,90
- Grátis acima de R$ 299,00

Calculado no backend via CEP prefix ao confirmar o checkout.

---

## 12. Comandos

```bash
# Primeira instalação
cp .env.example .env.local
docker-compose up -d
npm install
npm run seed
npm run dev

# Produção
docker-compose -f docker-compose.prod.yml up -d --build

# Reset banco
docker-compose down -v && docker-compose up -d && npm run seed

# Logs
docker-compose logs -f app
docker-compose logs -f mongo
```

# Streetwear Shop — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:subagent-driven-development` (recommended) or `superpowers:executing-plans` to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete streetwear e-commerce with gaming/anime theme, full payment integration via Mercado Pago, admin panel, and dark neon aesthetic.

**Architecture:** Next.js 15 full-stack (App Router) with API Routes as the backend layer, following the pattern API Route → Service → Model → MongoDB. MongoDB 7 runs locally via Docker. Authentication via NextAuth.js with JWT. Payments via Mercado Pago SDK with client-side card tokenization.

**Tech Stack:** Next.js 15, TypeScript, Tailwind CSS v3, shadcn/ui, Framer Motion, MongoDB 7 (Docker), Mongoose, NextAuth.js v5, Mercado Pago Node SDK, Zod, Pino, Sonner, bcryptjs, multer.

## Global Constraints

- Node.js ≥ 20
- TypeScript strict mode throughout — no `any` except where unavoidable with third-party types
- All env vars from `.env.local` — zero hardcoded secrets
- `password` and `__v` fields excluded from all API responses via `.select('-password -__v')`
- bcrypt salt rounds = 12
- All API route inputs validated with Zod before processing
- Rate limiting applied in `middleware.ts` to all `/api/*` routes
- `"use client"` directive only on components that use hooks/events — Server Components by default
- Commits after every task using `git add -A && git commit -m "..."`
- Project root: `C:\Users\gaupa\Desktop\Dev\streetwear-shop`
- Remote: `git@github.com:Paes1702/streetwear-shop.git` (SSH, already configured)

---

## File Map

```
streetwear-shop/
├── src/
│   ├── app/
│   │   ├── (store)/
│   │   │   ├── page.tsx
│   │   │   ├── produtos/page.tsx
│   │   │   ├── produtos/[slug]/page.tsx
│   │   │   ├── carrinho/page.tsx
│   │   │   ├── checkout/page.tsx
│   │   │   ├── busca/page.tsx
│   │   │   └── conta/
│   │   │       ├── pedidos/page.tsx
│   │   │       ├── perfil/page.tsx
│   │   │       └── wishlist/page.tsx
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── cadastro/page.tsx
│   │   ├── admin/
│   │   │   ├── page.tsx
│   │   │   ├── produtos/page.tsx
│   │   │   ├── pedidos/page.tsx
│   │   │   └── usuarios/page.tsx
│   │   ├── api/
│   │   │   ├── auth/[...nextauth]/route.ts
│   │   │   ├── products/route.ts
│   │   │   ├── products/[id]/route.ts
│   │   │   ├── categories/route.ts
│   │   │   ├── orders/route.ts
│   │   │   ├── orders/[id]/route.ts
│   │   │   ├── orders/[id]/status/route.ts
│   │   │   ├── cart/route.ts
│   │   │   ├── checkout/route.ts
│   │   │   ├── upload/route.ts
│   │   │   ├── users/route.ts
│   │   │   ├── users/[id]/route.ts
│   │   │   └── webhooks/mercadopago/route.ts
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                    # shadcn generated
│   │   ├── layout/
│   │   │   ├── Header.tsx
│   │   │   └── Footer.tsx
│   │   ├── product/
│   │   │   ├── ProductCard.tsx
│   │   │   ├── ProductFilters.tsx
│   │   │   ├── ProductGallery.tsx
│   │   │   ├── SizeSelector.tsx
│   │   │   └── ReviewSection.tsx
│   │   ├── cart/
│   │   │   ├── CartDrawer.tsx
│   │   │   └── CartItem.tsx
│   │   ├── checkout/
│   │   │   ├── CheckoutForm.tsx
│   │   │   ├── PaymentSelector.tsx
│   │   │   └── PixDisplay.tsx
│   │   ├── admin/
│   │   │   ├── MetricCard.tsx
│   │   │   ├── AdminTable.tsx
│   │   │   └── ProductForm.tsx
│   │   └── shared/
│   │       ├── ThemeToggle.tsx
│   │       ├── PageTransition.tsx
│   │       └── SkeletonCard.tsx
│   ├── lib/
│   │   ├── db.ts
│   │   ├── auth.ts
│   │   ├── mercadopago.ts
│   │   ├── cloudinary.ts
│   │   ├── logger.ts
│   │   ├── ratelimit.ts
│   │   ├── seed.ts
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
│   ├── hooks/
│   │   ├── useCart.ts
│   │   ├── useWishlist.ts
│   │   └── useDebounce.ts
│   ├── middleware.ts
│   └── types/index.ts
├── public/uploads/.gitkeep
├── data/mongo/               # gitignored
├── docker-compose.yml
├── Dockerfile
├── .env.example
└── next.config.ts
```

---

### Task 1: Project Scaffolding + Dependencies

**Files:**
- Create: `package.json` (via create-next-app then npm install extra deps)
- Create: `next.config.ts`
- Create: `tailwind.config.ts`
- Create: `tsconfig.json`
- Create: `.gitignore`
- Create: `.env.example`
- Create: `public/uploads/.gitkeep`

- [ ] **Step 1: Scaffold Next.js project into existing directory**

Run inside `C:\Users\gaupa\Desktop\Dev\streetwear-shop`:
```bash
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --no-import-alias --yes
```
Expected: Files created, no errors. If prompted about existing directory, confirm yes.

- [ ] **Step 2: Install all project dependencies**

```bash
npm install mongoose bcryptjs next-auth@beta zod pino pino-pretty \
  mercadopago multer mongoose-sanitize \
  framer-motion sonner @radix-ui/react-slot \
  class-variance-authority clsx tailwind-merge \
  lucide-react next-themes cloudinary \
  @upstash/ratelimit @upstash/redis

npm install --save-dev @types/bcryptjs @types/multer tsx
```

- [ ] **Step 3: Install shadcn/ui**

```bash
npx shadcn@latest init
```
When prompted:
- Style: Default
- Base color: Slate
- CSS variables: Yes

Then add components:
```bash
npx shadcn@latest add button input label card badge select sheet dialog tabs skeleton toast separator avatar dropdown-menu table
```

- [ ] **Step 4: Update `next.config.ts` with security headers**

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'res.cloudinary.com' },
      { protocol: 'https', hostname: 'picsum.photos' },
    ],
  },
  async headers() {
    return [
      {
        source: '/(.*)',
        headers: [
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          {
            key: 'Content-Security-Policy',
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-eval' 'unsafe-inline' https://sdk.mercadopago.com",
              "style-src 'self' 'unsafe-inline'",
              "img-src 'self' data: blob: https://res.cloudinary.com https://picsum.photos",
              "font-src 'self'",
              "connect-src 'self' https://api.mercadopago.com",
              "frame-src https://www.mercadopago.com.br",
            ].join('; '),
          },
        ],
      },
    ]
  },
}

export default nextConfig
```

- [ ] **Step 5: Create `.env.example`**

```bash
# App
NODE_ENV=development
NEXT_PUBLIC_APP_URL=http://localhost:3000

# MongoDB (Docker local)
MONGODB_URI=mongodb://localhost:27017/streetwear-shop

# NextAuth
NEXTAUTH_SECRET=your-secret-here-generate-with-openssl-rand-base64-32
NEXTAUTH_URL=http://localhost:3000

# Mercado Pago
MP_ACCESS_TOKEN=your-mp-access-token
MP_PUBLIC_KEY=your-mp-public-key
NEXT_PUBLIC_MP_PUBLIC_KEY=your-mp-public-key
MP_WEBHOOK_SECRET=your-mp-webhook-secret

# Google OAuth (opcional)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

# Cloudinary (opcional, para produção)
CLOUDINARY_URL=cloudinary://api_key:api_secret@cloud_name
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

- [ ] **Step 6: Add entries to `.gitignore`**

Append to existing `.gitignore`:
```
.env.local
.env.*.local
data/
public/uploads/*
!public/uploads/.gitkeep
```

- [ ] **Step 7: Create `public/uploads/.gitkeep`**

```bash
New-Item -ItemType File -Force "public/uploads/.gitkeep"
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js project with all dependencies"
git push
```

---

### Task 2: Docker Setup

**Files:**
- Create: `docker-compose.yml`
- Create: `Dockerfile`

- [ ] **Step 1: Create `docker-compose.yml`**

```yaml
version: '3.8'

services:
  mongo:
    image: mongo:7
    container_name: streetwear-mongo
    restart: unless-stopped
    ports:
      - '27017:27017'
    volumes:
      - ./data/mongo:/data/db
    environment:
      MONGO_INITDB_DATABASE: streetwear-shop

  app:
    build:
      context: .
      dockerfile: Dockerfile
      target: dev
    container_name: streetwear-app
    restart: unless-stopped
    ports:
      - '3000:3000'
    volumes:
      - ./src:/app/src
      - ./public:/app/public
    env_file:
      - .env.local
    environment:
      - NODE_ENV=development
      - MONGODB_URI=mongodb://mongo:27017/streetwear-shop
    depends_on:
      - mongo
```

- [ ] **Step 2: Create `Dockerfile`**

```dockerfile
FROM node:20-alpine AS base
WORKDIR /app
COPY package*.json ./

FROM base AS dev
RUN npm install
COPY . .
CMD ["npm", "run", "dev"]

FROM base AS builder
RUN npm ci --only=production
COPY . .
RUN npm run build

FROM node:20-alpine AS production
WORKDIR /app
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
CMD ["node", "server.js"]
```

- [ ] **Step 3: Start MongoDB container to verify**

```bash
docker-compose up -d mongo
docker-compose ps
```
Expected: `streetwear-mongo` with state `Up`.

- [ ] **Step 4: Commit**

```bash
git add docker-compose.yml Dockerfile
git commit -m "feat: add Docker and docker-compose setup"
git push
```

---

### Task 3: TypeScript Types

**Files:**
- Create: `src/types/index.ts`

- [ ] **Step 1: Create `src/types/index.ts`**

```ts
import type { Types } from 'mongoose'

export type UserRole = 'customer' | 'admin'

export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'refunded'

export type PaymentMethod = 'pix' | 'credit_card' | 'debit_card' | 'boleto'

export type ProductSize = 'PP' | 'P' | 'M' | 'G' | 'GG' | 'XGG'

export interface IAddress {
  label: string
  cep: string
  street: string
  number: string
  complement?: string
  city: string
  state: string
}

export interface IVariant {
  size: ProductSize
  color: string
  stock: number
  sku: string
}

export interface IReview {
  _id?: Types.ObjectId
  user: Types.ObjectId
  rating: number
  comment: string
  createdAt: Date
}

export interface IOrderItem {
  product: Types.ObjectId
  name: string
  price: number
  quantity: number
  size: string
  color: string
  image: string
}

export interface IPayment {
  method: PaymentMethod
  mpPaymentId?: string
  mpStatus?: string
  pixQrCode?: string
  pixQrCodeBase64?: string
  boletoUrl?: string
  paidAt?: Date
}

export interface CartItem {
  productId: string
  slug: string
  name: string
  price: number
  image: string
  size: string
  color: string
  quantity: number
  stock: number
}

export interface ShippingRegion {
  states: string[]
  cost: number
  label: string
}

export interface ApiResponse<T = unknown> {
  data?: T
  error?: string
  message?: string
}
```

- [ ] **Step 2: Commit**

```bash
git add src/types/index.ts
git commit -m "feat: add TypeScript types"
git push
```

---

### Task 4: Mongoose Models

**Files:**
- Create: `src/lib/db.ts`
- Create: `src/models/User.ts`
- Create: `src/models/Product.ts`
- Create: `src/models/Order.ts`
- Create: `src/models/Category.ts`

**Produces:**
- `connectDB()` — async function, call before any DB operation in API routes
- `UserModel`, `ProductModel`, `OrderModel`, `CategoryModel` — Mongoose models

- [ ] **Step 1: Create `src/lib/db.ts`**

```ts
import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) throw new Error('MONGODB_URI is not defined')

interface MongooseCache {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  // eslint-disable-next-line no-var
  var _mongooseCache: MongooseCache
}

const cache: MongooseCache = global._mongooseCache ?? { conn: null, promise: null }
global._mongooseCache = cache

export async function connectDB(): Promise<typeof mongoose> {
  if (cache.conn) return cache.conn

  if (!cache.promise) {
    cache.promise = mongoose.connect(MONGODB_URI, { bufferCommands: false })
  }

  cache.conn = await cache.promise
  return cache.conn
}
```

- [ ] **Step 2: Create `src/models/User.ts`**

```ts
import mongoose, { Schema, model, models } from 'mongoose'
import type { IAddress } from '@/types'

const AddressSchema = new Schema<IAddress>({
  label: { type: String, required: true },
  cep: { type: String, required: true },
  street: { type: String, required: true },
  number: { type: String, required: true },
  complement: String,
  city: { type: String, required: true },
  state: { type: String, required: true },
})

const UserSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    role: { type: String, enum: ['customer', 'admin'], default: 'customer' },
    addresses: [AddressSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
    image: String,
  },
  { timestamps: true },
)

UserSchema.index({ email: 1 })

export const UserModel = models.User || model('User', UserSchema)
```

- [ ] **Step 3: Create `src/models/Category.ts`**

```ts
import { Schema, model, models } from 'mongoose'

const CategorySchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    image: String,
  },
  { timestamps: true },
)

CategorySchema.index({ slug: 1 })

export const CategoryModel = models.Category || model('Category', CategorySchema)
```

- [ ] **Step 4: Create `src/models/Product.ts`**

```ts
import mongoose, { Schema, model, models } from 'mongoose'
import type { ProductSize } from '@/types'

const SIZES: ProductSize[] = ['PP', 'P', 'M', 'G', 'GG', 'XGG']

const VariantSchema = new Schema({
  size: { type: String, enum: SIZES, required: true },
  color: { type: String, required: true },
  stock: { type: Number, required: true, min: 0 },
  sku: { type: String, required: true },
})

const ReviewSchema = new Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  comment: { type: String, required: true, trim: true },
  createdAt: { type: Date, default: Date.now },
})

const ProductSchema = new Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true },
    description: { type: String, required: true },
    price: { type: Number, required: true, min: 0 },
    images: [{ type: String }],
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    tags: [{ type: String, lowercase: true }],
    variants: [VariantSchema],
    reviews: [ReviewSchema],
    featured: { type: Boolean, default: false },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
)

ProductSchema.index({ slug: 1 })
ProductSchema.index({ name: 'text', description: 'text', tags: 'text' })
ProductSchema.index({ category: 1, active: 1 })
ProductSchema.index({ price: 1 })

export const ProductModel = models.Product || model('Product', ProductSchema)
```

- [ ] **Step 5: Create `src/models/Order.ts`**

```ts
import mongoose, { Schema, model, models } from 'mongoose'

const OrderItemSchema = new Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  size: { type: String, required: true },
  color: { type: String, required: true },
  image: { type: String, required: true },
})

const AddressSchema = new Schema({
  cep: String,
  street: String,
  number: String,
  complement: String,
  city: String,
  state: String,
})

const PaymentSchema = new Schema({
  method: { type: String, enum: ['pix', 'credit_card', 'debit_card', 'boleto'] },
  mpPaymentId: String,
  mpStatus: String,
  pixQrCode: String,
  pixQrCodeBase64: String,
  boletoUrl: String,
  paidAt: Date,
})

const OrderSchema = new Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [OrderItemSchema],
    shippingAddress: AddressSchema,
    shippingCost: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    total: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded'],
      default: 'pending',
    },
    payment: PaymentSchema,
  },
  { timestamps: true },
)

OrderSchema.index({ user: 1, status: 1 })
OrderSchema.index({ 'payment.mpPaymentId': 1 })

export const OrderModel = models.Order || model('Order', OrderSchema)
```

- [ ] **Step 6: Commit**

```bash
git add src/lib/db.ts src/models/
git commit -m "feat: add Mongoose models and DB connection"
git push
```

---

### Task 5: Logger + Utilities

**Files:**
- Create: `src/lib/logger.ts`
- Create: `src/lib/utils.ts`
- Create: `src/lib/ratelimit.ts`

**Produces:**
- `logger` — Pino logger instance
- `formatPrice(n)` — returns `"R$ 1.299,90"` formatted string
- `slugify(s)` — returns URL-safe slug
- `calculateShipping(cep)` — returns shipping cost in BRL
- `withRateLimit(handler, limit?)` — wraps Next.js route handler with rate limiting

- [ ] **Step 1: Create `src/lib/logger.ts`**

```ts
import pino from 'pino'

export const logger = pino({
  level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
  transport:
    process.env.NODE_ENV !== 'production'
      ? { target: 'pino-pretty', options: { colorize: true } }
      : undefined,
  redact: ['password', 'token', 'authorization', 'card_token', 'card_number'],
})
```

- [ ] **Step 2: Create `src/lib/utils.ts`**

```ts
import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'
import type { ShippingRegion } from '@/types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value)
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .trim()
}

const SHIPPING_TABLE: ShippingRegion[] = [
  { states: ['AM', 'PA', 'AC', 'RO', 'RR', 'AP', 'TO'], cost: 29.9, label: 'Norte' },
  { states: ['MA', 'PI', 'CE', 'RN', 'PB', 'PE', 'AL', 'SE', 'BA'], cost: 29.9, label: 'Nordeste' },
  { states: ['MT', 'MS', 'GO', 'DF'], cost: 19.9, label: 'Centro-Oeste' },
  { states: ['MG', 'ES', 'RJ', 'SP'], cost: 14.9, label: 'Sudeste' },
  { states: ['PR', 'SC', 'RS'], cost: 12.9, label: 'Sul' },
]

export function calculateShipping(cep: string, subtotal: number): number {
  if (subtotal >= 299) return 0

  const stateByCepPrefix: Record<string, string> = {
    '01': 'SP', '02': 'SP', '03': 'SP', '04': 'SP', '05': 'SP',
    '06': 'SP', '07': 'SP', '08': 'SP', '09': 'SP', '10': 'SP',
    '11': 'SP', '12': 'SP', '13': 'SP', '14': 'SP', '15': 'SP',
    '16': 'SP', '17': 'SP', '18': 'SP', '19': 'SP',
    '20': 'RJ', '21': 'RJ', '22': 'RJ', '23': 'RJ', '24': 'RJ',
    '25': 'RJ', '26': 'RJ', '27': 'RJ', '28': 'RJ',
    '29': 'ES',
    '30': 'MG', '31': 'MG', '32': 'MG', '33': 'MG', '34': 'MG',
    '35': 'MG', '36': 'MG', '37': 'MG', '38': 'MG', '39': 'MG',
    '40': 'BA', '41': 'BA', '42': 'BA', '43': 'BA', '44': 'BA',
    '45': 'BA', '46': 'BA', '47': 'BA', '48': 'BA',
    '49': 'SE',
    '50': 'PE', '51': 'PE', '52': 'PE', '53': 'PE', '54': 'PE',
    '55': 'PE', '56': 'PE',
    '57': 'AL', '58': 'PB', '59': 'RN',
    '60': 'CE', '61': 'CE', '62': 'CE', '63': 'CE',
    '64': 'PI', '65': 'MA', '66': 'PA', '67': 'PA',
    '68': 'PA', '69': 'AM',
    '70': 'DF', '71': 'DF', '72': 'DF', '73': 'DF',
    '74': 'GO', '75': 'GO', '76': 'GO',
    '77': 'TO', '78': 'MT', '79': 'MS',
    '80': 'PR', '81': 'PR', '82': 'PR', '83': 'PR', '84': 'PR',
    '85': 'PR', '86': 'PR', '87': 'PR',
    '88': 'SC', '89': 'SC',
    '90': 'RS', '91': 'RS', '92': 'RS', '93': 'RS', '94': 'RS',
    '95': 'RS', '96': 'RS', '97': 'RS', '98': 'RS', '99': 'RS',
  }

  const prefix = cep.replace('-', '').substring(0, 2)
  const state = stateByCepPrefix[prefix]

  if (!state) return 19.9

  for (const region of SHIPPING_TABLE) {
    if (region.states.includes(state)) return region.cost
  }

  return 19.9
}
```

- [ ] **Step 3: Create `src/lib/ratelimit.ts`**

Since `@upstash/ratelimit` requires Redis, and we're running locally without Redis, implement a simple in-memory rate limiter for dev compatibility:

```ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

const requestCounts = new Map<string, { count: number; resetAt: number }>()

const WINDOW_MS = 60_000
const MAX_REQUESTS = 60

export function rateLimit(request: NextRequest): NextResponse | null {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0] ?? 'unknown'
  const now = Date.now()

  const entry = requestCounts.get(ip)

  if (!entry || now > entry.resetAt) {
    requestCounts.set(ip, { count: 1, resetAt: now + WINDOW_MS })
    return null
  }

  entry.count += 1

  if (entry.count > MAX_REQUESTS) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 })
  }

  return null
}
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/logger.ts src/lib/utils.ts src/lib/ratelimit.ts
git commit -m "feat: add logger, utils and rate limiter"
git push
```

---

### Task 6: Authentication (NextAuth v5 + Middleware)

**Files:**
- Create: `src/lib/auth.ts`
- Create: `src/app/api/auth/[...nextauth]/route.ts`
- Create: `src/middleware.ts`

**Produces:**
- `auth`, `signIn`, `signOut`, `handlers` from `src/lib/auth.ts`
- Protected routes: `/admin/*`, `/conta/*`, `/api/orders/*`, `/api/users/*`, `/api/upload`

- [ ] **Step 1: Create `src/lib/auth.ts`**

```ts
import NextAuth from 'next-auth'
import Credentials from 'next-auth/providers/credentials'
import Google from 'next-auth/providers/google'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { connectDB } from './db'
import { UserModel } from '@/models/User'

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export const { handlers, auth, signIn, signOut } = NextAuth({
  providers: [
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
    Credentials({
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials)
        if (!parsed.success) return null

        await connectDB()
        const user = await UserModel
          .findOne({ email: parsed.data.email })
          .select('+password')

        if (!user || !user.password) return null

        const isValid = await bcrypt.compare(parsed.data.password, user.password)
        if (!isValid) return null

        return {
          id: user._id.toString(),
          name: user.name,
          email: user.email,
          role: user.role,
          image: user.image,
        }
      },
    }),
  ],
  session: { strategy: 'jwt', maxAge: 15 * 60 },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id
        token.role = (user as { role?: string }).role ?? 'customer'
      }
      if (trigger === 'update' && session) {
        token.name = session.name
      }
      return token
    },
    async session({ session, token }) {
      session.user.id = token.id as string
      session.user.role = token.role as string
      return session
    },
    async signIn({ user, account }) {
      if (account?.provider === 'google') {
        await connectDB()
        const existing = await UserModel.findOne({ email: user.email })
        if (!existing) {
          await UserModel.create({
            name: user.name,
            email: user.email,
            image: user.image,
            role: 'customer',
          })
        }
      }
      return true
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
})

declare module 'next-auth' {
  interface Session {
    user: {
      id: string
      name: string
      email: string
      image?: string
      role: string
    }
  }
}
```

- [ ] **Step 2: Create `src/app/api/auth/[...nextauth]/route.ts`**

```ts
import { handlers } from '@/lib/auth'

export const { GET, POST } = handlers
```

- [ ] **Step 3: Create `src/middleware.ts`**

```ts
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { auth } from '@/lib/auth'
import { rateLimit } from '@/lib/ratelimit'

const PUBLIC_API_ROUTES = [
  '/api/auth',
  '/api/products',
  '/api/categories',
  '/api/webhooks',
]

export default auth(async (request: NextRequest & { auth?: { user?: { role?: string } } }) => {
  const { pathname } = request.nextUrl

  const rateLimitResponse = rateLimit(request)
  if (rateLimitResponse) return rateLimitResponse

  const session = request.auth

  const isAdminPage = pathname.startsWith('/admin')
  const isProtectedPage = pathname.startsWith('/conta')
  const isProtectedApi =
    pathname.startsWith('/api/orders') ||
    pathname.startsWith('/api/users') ||
    pathname.startsWith('/api/upload') ||
    pathname.startsWith('/api/cart')

  if (isAdminPage || pathname.startsWith('/api/admin')) {
    if (!session?.user || session.user.role !== 'admin') {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
      }
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  if (isProtectedPage || isProtectedApi) {
    if (!session?.user) {
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
      }
      return NextResponse.redirect(new URL('/login', request.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|public).*)'],
}
```

- [ ] **Step 4: Add `AUTH_SECRET` to `.env.local`**

```bash
# Generate and add to .env.local:
NEXTAUTH_SECRET=<run: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))">
NEXTAUTH_URL=http://localhost:3000
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth.ts src/app/api/auth/ src/middleware.ts
git commit -m "feat: add NextAuth authentication and route middleware"
git push
```

---

### Task 7: Products & Categories API

**Files:**
- Create: `src/services/productService.ts`
- Create: `src/app/api/products/route.ts`
- Create: `src/app/api/products/[id]/route.ts`
- Create: `src/app/api/categories/route.ts`

**Produces:**
- `GET /api/products?page&limit&category&tags&minPrice&maxPrice&search&featured`
- `POST /api/products` (admin only)
- `GET /api/products/:id`
- `PUT /api/products/:id` (admin only)
- `DELETE /api/products/:id` (admin only)
- `GET /api/categories`
- `POST /api/categories` (admin only)

- [ ] **Step 1: Create `src/services/productService.ts`**

```ts
import { connectDB } from '@/lib/db'
import { ProductModel } from '@/models/Product'
import { CategoryModel } from '@/models/Category'
import { slugify } from '@/lib/utils'

export interface ProductFilters {
  page?: number
  limit?: number
  category?: string
  tags?: string[]
  minPrice?: number
  maxPrice?: number
  search?: string
  featured?: boolean
}

export async function listProducts(filters: ProductFilters = {}) {
  await connectDB()

  const { page = 1, limit = 12, category, tags, minPrice, maxPrice, search, featured } = filters

  const query: Record<string, unknown> = { active: true }

  if (category) query.category = category
  if (tags?.length) query.tags = { $in: tags }
  if (minPrice !== undefined || maxPrice !== undefined) {
    query.price = {}
    if (minPrice !== undefined) (query.price as Record<string, number>).$gte = minPrice
    if (maxPrice !== undefined) (query.price as Record<string, number>).$lte = maxPrice
  }
  if (featured !== undefined) query.featured = featured
  if (search) query.$text = { $search: search }

  const skip = (page - 1) * limit

  const [products, total] = await Promise.all([
    ProductModel.find(query)
      .populate('category', 'name slug')
      .select('-__v')
      .sort(search ? { score: { $meta: 'textScore' } } : { createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    ProductModel.countDocuments(query),
  ])

  return { products, total, page, limit, pages: Math.ceil(total / limit) }
}

export async function getProductBySlug(slug: string) {
  await connectDB()
  return ProductModel.findOne({ slug, active: true })
    .populate('category', 'name slug')
    .populate('reviews.user', 'name image')
    .select('-__v')
    .lean()
}

export async function getProductById(id: string) {
  await connectDB()
  return ProductModel.findById(id).populate('category', 'name slug').select('-__v').lean()
}

export async function createProduct(data: Record<string, unknown>) {
  await connectDB()
  const slug = slugify(data.name as string)
  return ProductModel.create({ ...data, slug })
}

export async function updateProduct(id: string, data: Record<string, unknown>) {
  await connectDB()
  if (data.name) data.slug = slugify(data.name as string)
  return ProductModel.findByIdAndUpdate(id, data, { new: true }).select('-__v').lean()
}

export async function deleteProduct(id: string) {
  await connectDB()
  return ProductModel.findByIdAndUpdate(id, { active: false }, { new: true })
}

export async function listCategories() {
  await connectDB()
  return CategoryModel.find().select('-__v').lean()
}

export async function createCategory(data: { name: string; image?: string }) {
  await connectDB()
  const slug = slugify(data.name)
  return CategoryModel.create({ ...data, slug })
}
```

- [ ] **Step 2: Create `src/app/api/products/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { listProducts, createProduct } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl
    const filters = {
      page: Number(searchParams.get('page') ?? 1),
      limit: Number(searchParams.get('limit') ?? 12),
      category: searchParams.get('category') ?? undefined,
      tags: searchParams.get('tags')?.split(',').filter(Boolean),
      minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
      maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
      search: searchParams.get('search') ?? undefined,
      featured: searchParams.get('featured') === 'true' ? true : undefined,
    }

    const result = await listProducts(filters)
    return NextResponse.json(result)
  } catch (error) {
    logger.error({ error }, 'Failed to list products')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const createProductSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().min(10),
  price: z.number().positive(),
  images: z.array(z.string().url()).min(1),
  category: z.string(),
  tags: z.array(z.string()).optional(),
  variants: z.array(
    z.object({
      size: z.enum(['PP', 'P', 'M', 'G', 'GG', 'XGG']),
      color: z.string(),
      stock: z.number().min(0),
      sku: z.string(),
    }),
  ),
  featured: z.boolean().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const product = await createProduct(parsed.data)
    return NextResponse.json({ data: product }, { status: 201 })
  } catch (error) {
    logger.error({ error }, 'Failed to create product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 3: Create `src/app/api/products/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getProductById, getProductBySlug, updateProduct, deleteProduct } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const isSlug = isNaN(Number(params.id)) && !params.id.match(/^[0-9a-fA-F]{24}$/)
    const product = isSlug
      ? await getProductBySlug(params.id)
      : await getProductById(params.id)

    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ data: product })
  } catch (error) {
    logger.error({ error }, 'Failed to get product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const updateProductSchema = z.object({
  name: z.string().min(3).max(100).optional(),
  description: z.string().min(10).optional(),
  price: z.number().positive().optional(),
  images: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
  variants: z.array(z.object({
    size: z.enum(['PP', 'P', 'M', 'G', 'GG', 'XGG']),
    color: z.string(),
    stock: z.number().min(0),
    sku: z.string(),
  })).optional(),
  featured: z.boolean().optional(),
  active: z.boolean().optional(),
})

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = updateProductSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const product = await updateProduct(params.id, parsed.data)
    if (!product) return NextResponse.json({ error: 'Product not found' }, { status: 404 })
    return NextResponse.json({ data: product })
  } catch (error) {
    logger.error({ error }, 'Failed to update product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    await deleteProduct(params.id)
    return NextResponse.json({ message: 'Product deactivated' })
  } catch (error) {
    logger.error({ error }, 'Failed to delete product')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Create `src/app/api/categories/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { listCategories, createCategory } from '@/services/productService'
import { logger } from '@/lib/logger'

export async function GET() {
  try {
    const categories = await listCategories()
    return NextResponse.json({ data: categories })
  } catch (error) {
    logger.error({ error }, 'Failed to list categories')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const createCategorySchema = z.object({
  name: z.string().min(2).max(50),
  image: z.string().url().optional(),
})

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = createCategorySchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const category = await createCategory(parsed.data)
    return NextResponse.json({ data: category }, { status: 201 })
  } catch (error) {
    logger.error({ error }, 'Failed to create category')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add src/services/productService.ts src/app/api/products/ src/app/api/categories/
git commit -m "feat: add products and categories API"
git push
```

---

### Task 8: Users API + Image Upload

**Files:**
- Create: `src/services/userService.ts`
- Create: `src/app/api/users/route.ts`
- Create: `src/app/api/users/[id]/route.ts`
- Create: `src/lib/cloudinary.ts`
- Create: `src/app/api/upload/route.ts`

**Produces:**
- `POST /api/users` — cadastro (public)
- `GET /api/users/:id` — perfil (auth)
- `PUT /api/users/:id` — atualizar perfil (auth)
- `POST /api/upload` — upload de imagem (auth)

- [ ] **Step 1: Create `src/services/userService.ts`**

```ts
import bcrypt from 'bcryptjs'
import { connectDB } from '@/lib/db'
import { UserModel } from '@/models/User'
import type { IAddress } from '@/types'

const SALT_ROUNDS = 12

export async function createUser(data: { name: string; email: string; password: string }) {
  await connectDB()
  const existing = await UserModel.findOne({ email: data.email.toLowerCase() })
  if (existing) throw new Error('Email already registered')

  const hashed = await bcrypt.hash(data.password, SALT_ROUNDS)
  const user = await UserModel.create({ ...data, password: hashed })

  return { id: user._id, name: user.name, email: user.email, role: user.role }
}

export async function getUserById(id: string) {
  await connectDB()
  return UserModel.findById(id)
    .select('-password -__v')
    .populate('wishlist', 'name slug price images')
    .lean()
}

export async function updateUser(
  id: string,
  data: { name?: string; image?: string; addresses?: IAddress[] },
) {
  await connectDB()
  return UserModel.findByIdAndUpdate(id, data, { new: true })
    .select('-password -__v')
    .lean()
}

export async function toggleWishlist(userId: string, productId: string) {
  await connectDB()
  const user = await UserModel.findById(userId)
  if (!user) throw new Error('User not found')

  const idx = user.wishlist.findIndex((id: unknown) => id?.toString() === productId)
  if (idx >= 0) {
    user.wishlist.splice(idx, 1)
  } else {
    user.wishlist.push(productId as unknown as never)
  }
  await user.save()
  return user.wishlist
}

export async function listUsers(page = 1, limit = 20) {
  await connectDB()
  const skip = (page - 1) * limit
  const [users, total] = await Promise.all([
    UserModel.find().select('-password -__v').skip(skip).limit(limit).lean(),
    UserModel.countDocuments(),
  ])
  return { users, total, page, pages: Math.ceil(total / limit) }
}
```

- [ ] **Step 2: Create `src/app/api/users/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { createUser, listUsers } from '@/services/userService'
import { logger } from '@/lib/logger'

const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain uppercase, lowercase and number',
  ),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = registerSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const user = await createUser(parsed.data)
    return NextResponse.json({ data: user }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Internal server error'
    logger.error({ error }, 'Failed to create user')
    return NextResponse.json({ error: message }, { status: 400 })
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const page = Number(request.nextUrl.searchParams.get('page') ?? 1)
    const result = await listUsers(page)
    return NextResponse.json(result)
  } catch (error) {
    logger.error({ error }, 'Failed to list users')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 3: Create `src/app/api/users/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getUserById, updateUser, toggleWishlist } from '@/services/userService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.user.id !== params.id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const user = await getUserById(params.id)
    if (!user) return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ data: user })
  } catch (error) {
    logger.error({ error }, 'Failed to get user')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const updateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  image: z.string().url().optional(),
  addresses: z.array(z.object({
    label: z.string(),
    cep: z.string(),
    street: z.string(),
    number: z.string(),
    complement: z.string().optional(),
    city: z.string(),
    state: z.string().length(2),
  })).optional(),
  wishlistToggle: z.string().optional(),
})

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    if (session.user.id !== params.id && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = updateSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const { wishlistToggle, ...rest } = parsed.data

    if (wishlistToggle) {
      const wishlist = await toggleWishlist(params.id, wishlistToggle)
      return NextResponse.json({ data: { wishlist } })
    }

    const user = await updateUser(params.id, rest)
    return NextResponse.json({ data: user })
  } catch (error) {
    logger.error({ error }, 'Failed to update user')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 4: Create `src/lib/cloudinary.ts`**

```ts
import { v2 as cloudinary } from 'cloudinary'
import path from 'path'
import fs from 'fs'

if (process.env.CLOUDINARY_URL) {
  cloudinary.config({ secure: true })
}

export async function uploadImage(
  buffer: Buffer,
  filename: string,
  folder = 'streetwear-shop',
): Promise<string> {
  if (process.env.CLOUDINARY_URL) {
    const result = await new Promise<{ secure_url: string }>((resolve, reject) => {
      cloudinary.uploader
        .upload_stream({ folder, resource_type: 'image' }, (error, result) => {
          if (error || !result) return reject(error)
          resolve(result)
        })
        .end(buffer)
    })
    return result.secure_url
  }

  // Local fallback for dev
  const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
  if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true })

  const ext = filename.split('.').pop() ?? 'jpg'
  const name = `${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`
  const filePath = path.join(uploadsDir, name)
  fs.writeFileSync(filePath, buffer)

  return `/uploads/${name}`
}
```

- [ ] **Step 5: Create `src/app/api/upload/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { uploadImage } from '@/lib/cloudinary'
import { logger } from '@/lib/logger'

const MAX_SIZE = 5 * 1024 * 1024 // 5MB
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp']

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const formData = await request.formData()
    const file = formData.get('file') as File | null

    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (file.size > MAX_SIZE) return NextResponse.json({ error: 'File too large (max 5MB)' }, { status: 400 })
    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json({ error: 'Invalid file type' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const url = await uploadImage(buffer, file.name)

    return NextResponse.json({ data: { url } })
  } catch (error) {
    logger.error({ error }, 'Failed to upload image')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 6: Commit**

```bash
git add src/services/userService.ts src/app/api/users/ src/lib/cloudinary.ts src/app/api/upload/
git commit -m "feat: add users API and image upload"
git push
```

---

### Task 9: Cart & Orders API

**Files:**
- Create: `src/services/cartService.ts`
- Create: `src/services/orderService.ts`
- Create: `src/app/api/cart/route.ts`
- Create: `src/app/api/orders/route.ts`
- Create: `src/app/api/orders/[id]/route.ts`
- Create: `src/app/api/orders/[id]/status/route.ts`

**Produces:**
- `GET/POST/DELETE /api/cart` (auth)
- `GET /api/orders` — lista pedidos do usuário (auth)
- `GET /api/orders/:id` (auth, dono ou admin)
- `PUT /api/orders/:id` (admin — atualizar status)
- `GET /api/orders/:id/status` — polling de status do pagamento

- [ ] **Step 1: Create `src/services/orderService.ts`**

```ts
import { connectDB } from '@/lib/db'
import { OrderModel } from '@/models/Order'
import { ProductModel } from '@/models/Product'
import type { CartItem, IAddress, PaymentMethod } from '@/types'
import { calculateShipping } from '@/lib/utils'

export async function createOrder(params: {
  userId: string
  items: CartItem[]
  shippingAddress: IAddress
  paymentMethod: PaymentMethod
}) {
  await connectDB()

  const productIds = params.items.map((i) => i.productId)
  const products = await ProductModel.find({ _id: { $in: productIds } })

  const orderItems = params.items.map((cartItem) => {
    const product = products.find((p) => p._id.toString() === cartItem.productId)
    if (!product) throw new Error(`Product ${cartItem.productId} not found`)

    const variant = product.variants.find(
      (v: { size: string; color: string }) =>
        v.size === cartItem.size && v.color === cartItem.color,
    )
    if (!variant || variant.stock < cartItem.quantity) {
      throw new Error(`Insufficient stock for ${product.name}`)
    }

    return {
      product: product._id,
      name: product.name,
      price: product.price,
      quantity: cartItem.quantity,
      size: cartItem.size,
      color: cartItem.color,
      image: product.images[0] ?? '',
    }
  })

  const subtotal = orderItems.reduce((sum, i) => sum + i.price * i.quantity, 0)
  const shippingCost = calculateShipping(params.shippingAddress.cep, subtotal)
  const total = subtotal + shippingCost

  const order = await OrderModel.create({
    user: params.userId,
    items: orderItems,
    shippingAddress: params.shippingAddress,
    shippingCost,
    subtotal,
    total,
    status: 'pending',
    payment: { method: params.paymentMethod },
  })

  return order
}

export async function getOrderById(id: string) {
  await connectDB()
  return OrderModel.findById(id).select('-__v').lean()
}

export async function getUserOrders(userId: string, page = 1, limit = 10) {
  await connectDB()
  const skip = (page - 1) * limit
  const [orders, total] = await Promise.all([
    OrderModel.find({ user: userId })
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    OrderModel.countDocuments({ user: userId }),
  ])
  return { orders, total, page, pages: Math.ceil(total / limit) }
}

export async function updateOrderStatus(id: string, status: string) {
  await connectDB()
  return OrderModel.findByIdAndUpdate(id, { status }, { new: true }).select('-__v').lean()
}

export async function updateOrderPayment(
  orderId: string,
  payment: Record<string, unknown>,
  status: string,
) {
  await connectDB()
  return OrderModel.findByIdAndUpdate(
    orderId,
    { payment, status },
    { new: true },
  ).lean()
}

export async function getOrderByMpPaymentId(mpPaymentId: string) {
  await connectDB()
  return OrderModel.findOne({ 'payment.mpPaymentId': mpPaymentId }).lean()
}

export async function listAllOrders(page = 1, limit = 20) {
  await connectDB()
  const skip = (page - 1) * limit
  const [orders, total] = await Promise.all([
    OrderModel.find()
      .populate('user', 'name email')
      .select('-__v')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    OrderModel.countDocuments(),
  ])
  return { orders, total, page, pages: Math.ceil(total / limit) }
}
```

- [ ] **Step 2: Create `src/app/api/cart/route.ts`**

The cart is persisted in localStorage on the client and synced to DB only when logged in. This endpoint allows reading/writing the server-side cart for logged-in users:

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { connectDB } from '@/lib/db'
import { UserModel } from '@/models/User'
import { logger } from '@/lib/logger'

const cartItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  name: z.string(),
  price: z.number().positive(),
  image: z.string(),
  size: z.string(),
  color: z.string(),
  quantity: z.number().int().positive(),
  stock: z.number().int(),
})

export async function GET() {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  await connectDB()
  const user = await UserModel.findById(session.user.id).select('cart').lean() as { cart?: unknown }
  return NextResponse.json({ data: (user as any)?.cart ?? [] })
}

export async function POST(request: NextRequest) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  try {
    const body = await request.json()
    const items = z.array(cartItemSchema).safeParse(body.items)
    if (!items.success) return NextResponse.json({ error: items.error.flatten() }, { status: 400 })

    await connectDB()
    await UserModel.findByIdAndUpdate(session.user.id, { cart: items.data })
    return NextResponse.json({ message: 'Cart synced' })
  } catch (error) {
    logger.error({ error }, 'Failed to sync cart')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 3: Add `cart` field to User model**

In `src/models/User.ts`, add to the schema body before `timestamps`:
```ts
cart: { type: Schema.Types.Mixed, default: [] },
```

- [ ] **Step 4: Create `src/app/api/orders/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getUserOrders, listAllOrders } from '@/services/orderService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const page = Number(request.nextUrl.searchParams.get('page') ?? 1)

    if (session.user.role === 'admin') {
      const result = await listAllOrders(page)
      return NextResponse.json(result)
    }

    const result = await getUserOrders(session.user.id, page)
    return NextResponse.json(result)
  } catch (error) {
    logger.error({ error }, 'Failed to list orders')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 5: Create `src/app/api/orders/[id]/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { getOrderById, updateOrderStatus } from '@/services/orderService'
import { logger } from '@/lib/logger'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const order = await getOrderById(params.id)
    if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

    const isOwner = order.user.toString() === session.user.id
    if (!isOwner && session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    return NextResponse.json({ data: order })
  } catch (error) {
    logger.error({ error }, 'Failed to get order')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

const updateStatusSchema = z.object({
  status: z.enum(['pending', 'paid', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded']),
})

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const session = await auth()
    if (!session || session.user.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const body = await request.json()
    const parsed = updateStatusSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const order = await updateOrderStatus(params.id, parsed.data.status)
    return NextResponse.json({ data: order })
  } catch (error) {
    logger.error({ error }, 'Failed to update order')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 6: Create `src/app/api/orders/[id]/status/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { getOrderById } from '@/services/orderService'

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const order = await getOrderById(params.id)
  if (!order) return NextResponse.json({ error: 'Order not found' }, { status: 404 })

  const isOwner = order.user.toString() === session.user.id
  if (!isOwner && session.user.role !== 'admin') {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  }

  return NextResponse.json({ data: { status: order.status, payment: order.payment } })
}
```

- [ ] **Step 7: Commit**

```bash
git add src/services/orderService.ts src/app/api/orders/ src/app/api/cart/ src/models/User.ts
git commit -m "feat: add cart and orders API"
git push
```

---

### Task 10: Mercado Pago Integration (Checkout + Webhook)

**Files:**
- Create: `src/lib/mercadopago.ts`
- Create: `src/services/paymentService.ts`
- Create: `src/app/api/checkout/route.ts`
- Create: `src/app/api/webhooks/mercadopago/route.ts`

**Produces:**
- `POST /api/checkout` — cria pedido + pagamento MP
- `POST /api/webhooks/mercadopago` — processa notificações MP

- [ ] **Step 1: Create `src/lib/mercadopago.ts`**

```ts
import { MercadoPagoConfig } from 'mercadopago'

if (!process.env.MP_ACCESS_TOKEN) {
  throw new Error('MP_ACCESS_TOKEN is not defined')
}

export const mpClient = new MercadoPagoConfig({
  accessToken: process.env.MP_ACCESS_TOKEN!,
  options: { timeout: 5000 },
})
```

- [ ] **Step 2: Create `src/services/paymentService.ts`**

```ts
import { Payment } from 'mercadopago'
import { mpClient } from '@/lib/mercadopago'
import { logger } from '@/lib/logger'

interface CreatePixPaymentParams {
  orderId: string
  total: number
  email: string
  name: string
}

interface CreateCardPaymentParams {
  orderId: string
  total: number
  email: string
  name: string
  cardToken: string
  installments: number
  paymentMethodId: string
}

interface CreateBoletoPaymentParams {
  orderId: string
  total: number
  email: string
  name: string
  cpf: string
}

export async function createPixPayment(params: CreatePixPaymentParams) {
  const payment = new Payment(mpClient)

  const result = await payment.create({
    body: {
      transaction_amount: params.total,
      payment_method_id: 'pix',
      payer: { email: params.email, first_name: params.name.split(' ')[0] },
      description: `Pedido #${params.orderId}`,
      external_reference: params.orderId,
      notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
    },
  })

  logger.info({ orderId: params.orderId, paymentId: result.id }, 'PIX payment created')

  return {
    mpPaymentId: String(result.id),
    mpStatus: result.status,
    pixQrCode: result.point_of_interaction?.transaction_data?.qr_code ?? '',
    pixQrCodeBase64: result.point_of_interaction?.transaction_data?.qr_code_base64 ?? '',
  }
}

export async function createCardPayment(params: CreateCardPaymentParams) {
  const payment = new Payment(mpClient)

  const result = await payment.create({
    body: {
      transaction_amount: params.total,
      token: params.cardToken,
      description: `Pedido #${params.orderId}`,
      installments: params.installments,
      payment_method_id: params.paymentMethodId,
      payer: { email: params.email },
      external_reference: params.orderId,
      notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
    },
  })

  logger.info({ orderId: params.orderId, paymentId: result.id }, 'Card payment created')

  return {
    mpPaymentId: String(result.id),
    mpStatus: result.status,
    approved: result.status === 'approved',
  }
}

export async function createBoletoPayment(params: CreateBoletoPaymentParams) {
  const payment = new Payment(mpClient)

  const result = await payment.create({
    body: {
      transaction_amount: params.total,
      payment_method_id: 'bolbradesco',
      payer: {
        email: params.email,
        first_name: params.name.split(' ')[0],
        last_name: params.name.split(' ').slice(1).join(' '),
        identification: { type: 'CPF', number: params.cpf },
      },
      description: `Pedido #${params.orderId}`,
      external_reference: params.orderId,
      notification_url: `${process.env.NEXT_PUBLIC_APP_URL}/api/webhooks/mercadopago`,
    },
  })

  logger.info({ orderId: params.orderId, paymentId: result.id }, 'Boleto payment created')

  return {
    mpPaymentId: String(result.id),
    mpStatus: result.status,
    boletoUrl: result.transaction_details?.external_resource_url ?? '',
  }
}

export async function getPaymentStatus(mpPaymentId: string) {
  const payment = new Payment(mpClient)
  const result = await payment.get({ id: Number(mpPaymentId) })
  return { status: result.status, mpStatus: result.status }
}
```

- [ ] **Step 3: Create `src/app/api/checkout/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { auth } from '@/lib/auth'
import { createOrder, updateOrderPayment } from '@/services/orderService'
import { createPixPayment, createCardPayment, createBoletoPayment } from '@/services/paymentService'
import { logger } from '@/lib/logger'

const addressSchema = z.object({
  label: z.string(),
  cep: z.string().regex(/^\d{5}-?\d{3}$/),
  street: z.string(),
  number: z.string(),
  complement: z.string().optional(),
  city: z.string(),
  state: z.string().length(2),
})

const cartItemSchema = z.object({
  productId: z.string(),
  slug: z.string(),
  name: z.string(),
  price: z.number().positive(),
  image: z.string(),
  size: z.string(),
  color: z.string(),
  quantity: z.number().int().positive(),
  stock: z.number().int(),
})

const checkoutSchema = z.discriminatedUnion('paymentMethod', [
  z.object({
    paymentMethod: z.literal('pix'),
    items: z.array(cartItemSchema).min(1),
    shippingAddress: addressSchema,
  }),
  z.object({
    paymentMethod: z.literal('credit_card'),
    items: z.array(cartItemSchema).min(1),
    shippingAddress: addressSchema,
    cardToken: z.string(),
    installments: z.number().int().min(1).max(12),
    paymentMethodId: z.string(),
  }),
  z.object({
    paymentMethod: z.literal('debit_card'),
    items: z.array(cartItemSchema).min(1),
    shippingAddress: addressSchema,
    cardToken: z.string(),
    installments: z.literal(1),
    paymentMethodId: z.string(),
  }),
  z.object({
    paymentMethod: z.literal('boleto'),
    items: z.array(cartItemSchema).min(1),
    shippingAddress: addressSchema,
    cpf: z.string().regex(/^\d{11}$/),
  }),
])

export async function POST(request: NextRequest) {
  try {
    const session = await auth()
    if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const body = await request.json()
    const parsed = checkoutSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 })
    }

    const order = await createOrder({
      userId: session.user.id,
      items: parsed.data.items,
      shippingAddress: parsed.data.shippingAddress,
      paymentMethod: parsed.data.paymentMethod,
    })

    const orderId = order._id.toString()
    let paymentResult: Record<string, unknown> = {}

    if (parsed.data.paymentMethod === 'pix') {
      const pix = await createPixPayment({
        orderId,
        total: order.total,
        email: session.user.email,
        name: session.user.name,
      })
      paymentResult = pix
      await updateOrderPayment(orderId, { ...pix, method: 'pix' }, 'pending')
    } else if (parsed.data.paymentMethod === 'credit_card' || parsed.data.paymentMethod === 'debit_card') {
      const card = await createCardPayment({
        orderId,
        total: order.total,
        email: session.user.email,
        name: session.user.name,
        cardToken: (parsed.data as { cardToken: string }).cardToken,
        installments: (parsed.data as { installments: number }).installments,
        paymentMethodId: (parsed.data as { paymentMethodId: string }).paymentMethodId,
      })
      paymentResult = card
      const status = card.approved ? 'paid' : 'pending'
      await updateOrderPayment(orderId, { ...card, method: parsed.data.paymentMethod }, status)
    } else if (parsed.data.paymentMethod === 'boleto') {
      const boleto = await createBoletoPayment({
        orderId,
        total: order.total,
        email: session.user.email,
        name: session.user.name,
        cpf: (parsed.data as { cpf: string }).cpf,
      })
      paymentResult = boleto
      await updateOrderPayment(orderId, { ...boleto, method: 'boleto' }, 'pending')
    }

    return NextResponse.json({ data: { orderId, ...paymentResult } }, { status: 201 })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Checkout failed'
    logger.error({ error }, 'Checkout failed')
    return NextResponse.json({ error: message }, { status: 400 })
  }
}
```

- [ ] **Step 4: Create `src/app/api/webhooks/mercadopago/route.ts`**

```ts
import { NextRequest, NextResponse } from 'next/server'
import crypto from 'crypto'
import { getOrderByMpPaymentId, updateOrderPayment } from '@/services/orderService'
import { getPaymentStatus } from '@/services/paymentService'
import { logger } from '@/lib/logger'

function verifyWebhookSignature(request: NextRequest, body: string): boolean {
  const xSignature = request.headers.get('x-signature')
  const xRequestId = request.headers.get('x-request-id')

  if (!xSignature || !process.env.MP_WEBHOOK_SECRET) return false

  const parts = xSignature.split(',')
  const tsPart = parts.find((p) => p.startsWith('ts='))
  const v1Part = parts.find((p) => p.startsWith('v1='))
  if (!tsPart || !v1Part) return false

  const ts = tsPart.split('=')[1]
  const v1 = v1Part.split('=')[1]

  const manifest = `id:${JSON.parse(body).data?.id};request-id:${xRequestId};ts:${ts};`
  const expected = crypto
    .createHmac('sha256', process.env.MP_WEBHOOK_SECRET)
    .update(manifest)
    .digest('hex')

  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(v1))
}

const MP_TO_ORDER_STATUS: Record<string, string> = {
  approved: 'paid',
  in_process: 'processing',
  rejected: 'cancelled',
  cancelled: 'cancelled',
  refunded: 'refunded',
  charged_back: 'refunded',
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.text()

    if (!verifyWebhookSignature(request, body)) {
      logger.warn('Invalid webhook signature')
      return NextResponse.json({ error: 'Invalid signature' }, { status: 403 })
    }

    const payload = JSON.parse(body)

    if (payload.type !== 'payment') {
      return NextResponse.json({ received: true })
    }

    const mpPaymentId = String(payload.data?.id)
    const { status: mpStatus } = await getPaymentStatus(mpPaymentId)

    const order = await getOrderByMpPaymentId(mpPaymentId)
    if (!order) {
      logger.warn({ mpPaymentId }, 'Order not found for payment')
      return NextResponse.json({ received: true })
    }

    const orderStatus = MP_TO_ORDER_STATUS[mpStatus ?? ''] ?? 'pending'
    const paymentUpdate: Record<string, unknown> = {
      ...order.payment,
      mpStatus,
    }
    if (mpStatus === 'approved') {
      paymentUpdate.paidAt = new Date()
    }

    await updateOrderPayment(order._id.toString(), paymentUpdate, orderStatus)
    logger.info({ mpPaymentId, orderStatus }, 'Order updated via webhook')

    return NextResponse.json({ received: true })
  } catch (error) {
    logger.error({ error }, 'Webhook processing failed')
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
```

- [ ] **Step 5: Commit**

```bash
git add src/lib/mercadopago.ts src/services/paymentService.ts src/app/api/checkout/ src/app/api/webhooks/
git commit -m "feat: add Mercado Pago integration, checkout and webhook"
git push
```

---

### Task 11: Seed Script

**Files:**
- Create: `src/lib/seed.ts`
- Modify: `package.json` (add seed script)

- [ ] **Step 1: Create `src/lib/seed.ts`**

```ts
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { connectDB } from './db'
import { UserModel } from '@/models/User'
import { CategoryModel } from '@/models/Category'
import { ProductModel } from '@/models/Product'

const SALT_ROUNDS = 12

const categories = [
  { name: 'Camisetas', slug: 'camisetas', image: 'https://picsum.photos/seed/camisetas/400/300' },
  { name: 'Hoodies', slug: 'hoodies', image: 'https://picsum.photos/seed/hoodies/400/300' },
  { name: 'Moletons', slug: 'moletons', image: 'https://picsum.photos/seed/moletons/400/300' },
  { name: 'Acessórios', slug: 'acessorios', image: 'https://picsum.photos/seed/acessorios/400/300' },
]

const SIZES = ['P', 'M', 'G', 'GG'] as const

function makeVariants(colors: string[]) {
  return SIZES.flatMap((size) =>
    colors.map((color) => ({
      size,
      color,
      stock: Math.floor(Math.random() * 20) + 5,
      sku: `${size}-${color.toUpperCase().replace(' ', '')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`,
    })),
  )
}

async function seed() {
  await connectDB()
  console.log('🌱 Seeding database...')

  await UserModel.deleteMany({})
  await CategoryModel.deleteMany({})
  await ProductModel.deleteMany({})

  const adminPass = await bcrypt.hash('Admin@123', SALT_ROUNDS)
  const clientPass = await bcrypt.hash('Cliente@123', SALT_ROUNDS)

  await UserModel.create([
    { name: 'Admin', email: 'admin@streetwear.shop', password: adminPass, role: 'admin' },
    { name: 'Cliente Teste', email: 'cliente@teste.com', password: clientPass, role: 'customer' },
  ])
  console.log('✅ Users created')

  const createdCategories = await CategoryModel.create(categories)
  const catMap = Object.fromEntries(createdCategories.map((c) => [c.slug, c._id]))
  console.log('✅ Categories created')

  const products = [
    {
      name: 'Camiseta Naruto Akatsuki',
      slug: 'camiseta-naruto-akatsuki',
      description: 'Camiseta oversized com estampa do clã Akatsuki de Naruto Shippuden. 100% algodão fio 30.1, corte streetwear.',
      price: 89.9,
      images: ['https://picsum.photos/seed/naruto-akatsuki/800/800', 'https://picsum.photos/seed/naruto-akatsuki-2/800/800'],
      category: catMap['camisetas'],
      tags: ['naruto', 'anime', 'akatsuki', 'streetwear'],
      variants: makeVariants(['Preto', 'Vermelho']),
      featured: true,
    },
    {
      name: 'Camiseta Attack on Titan Survey Corps',
      slug: 'camiseta-attack-on-titan',
      description: 'Camiseta com a asa do Regimento de Pesquisa de Shingeki no Kyojin. Estampa em silk premium.',
      price: 94.9,
      images: ['https://picsum.photos/seed/aot-survey/800/800', 'https://picsum.photos/seed/aot-survey-2/800/800'],
      category: catMap['camisetas'],
      tags: ['attack on titan', 'shingeki', 'anime', 'survey corps'],
      variants: makeVariants(['Preto', 'Verde Militar']),
      featured: true,
    },
    {
      name: 'Camiseta Demon Slayer Tanjiro',
      slug: 'camiseta-demon-slayer-tanjiro',
      description: 'Estampa artística do Tanjiro com as chamas do Pilar do Fogo. Tecido premium anti-pilling.',
      price: 99.9,
      images: ['https://picsum.photos/seed/demon-slayer-tan/800/800'],
      category: catMap['camisetas'],
      tags: ['demon slayer', 'kimetsu', 'anime', 'tanjiro'],
      variants: makeVariants(['Preto', 'Branco']),
    },
    {
      name: 'Camiseta Valorant JETT',
      slug: 'camiseta-valorant-jett',
      description: 'Homenagem à agente JETT do Valorant. Design streetwear com arte vetorial exclusiva.',
      price: 89.9,
      images: ['https://picsum.photos/seed/valorant-jett/800/800'],
      category: catMap['camisetas'],
      tags: ['valorant', 'game', 'jett', 'fps', 'streetwear'],
      variants: makeVariants(['Preto', 'Azul']),
    },
    {
      name: 'Camiseta Elden Ring Tarnished',
      slug: 'camiseta-elden-ring',
      description: 'Arte do Manchado sob a luz do Elden Ring. Bordado no peito, silk nas costas.',
      price: 104.9,
      images: ['https://picsum.photos/seed/elden-ring-shirt/800/800'],
      category: catMap['camisetas'],
      tags: ['elden ring', 'fromsoft', 'game', 'rpg', 'tarnished'],
      variants: makeVariants(['Preto', 'Cinza Carvão']),
      featured: true,
    },
    {
      name: 'Hoodie One Piece Going Merry',
      slug: 'hoodie-one-piece-going-merry',
      description: 'Hoodie com arte da Going Merry navegando. Tecido moletom 400g, capuz com cadarço.',
      price: 179.9,
      images: ['https://picsum.photos/seed/op-going-merry/800/800', 'https://picsum.photos/seed/op-going-merry-2/800/800'],
      category: catMap['hoodies'],
      tags: ['one piece', 'anime', 'going merry', 'hoodie'],
      variants: makeVariants(['Preto', 'Azul Marinho']),
      featured: true,
    },
    {
      name: 'Hoodie Jujutsu Kaisen Gojo',
      slug: 'hoodie-jjk-gojo',
      description: 'Hoodie com Gojo Satoru e a técnica Infinito. Bordado no peito, estampa full-back.',
      price: 189.9,
      images: ['https://picsum.photos/seed/jjk-gojo/800/800'],
      category: catMap['hoodies'],
      tags: ['jujutsu kaisen', 'jjk', 'gojo', 'anime'],
      variants: makeVariants(['Preto', 'Branco']),
      featured: true,
    },
    {
      name: 'Hoodie League of Legends Jinx',
      slug: 'hoodie-lol-jinx',
      description: 'Hoodie inspirado na Jinx de League of Legends e Arcane. Arte neon sobre fundo preto.',
      price: 184.9,
      images: ['https://picsum.photos/seed/lol-jinx/800/800'],
      category: catMap['hoodies'],
      tags: ['league of legends', 'lol', 'jinx', 'arcane', 'game'],
      variants: makeVariants(['Preto', 'Rosa Neon']),
    },
    {
      name: 'Hoodie CS2 Major Champion',
      slug: 'hoodie-cs2-major',
      description: 'Hoodie de celebração ao Major Championship de CS2. Patch bordado, qualidade ESL.',
      price: 174.9,
      images: ['https://picsum.photos/seed/cs2-major/800/800'],
      category: catMap['hoodies'],
      tags: ['cs2', 'csgo', 'counter-strike', 'game', 'esports'],
      variants: makeVariants(['Preto', 'Cinza']),
    },
    {
      name: 'Moletom Naruto Sage Mode',
      slug: 'moletom-naruto-sage',
      description: 'Moletom fechado com estampa do Naruto no Modo Sábio. Tecido 480g com lã interna.',
      price: 219.9,
      images: ['https://picsum.photos/seed/naruto-sage/800/800'],
      category: catMap['moletons'],
      tags: ['naruto', 'anime', 'sage mode', 'moletom'],
      variants: makeVariants(['Laranja', 'Preto']),
    },
    {
      name: 'Moletom Jujutsu Kaisen Shibuya',
      slug: 'moletom-jjk-shibuya',
      description: 'Arte do Incidente de Shibuya em moletão heavy weight. Capuz duplo e bolso canguru.',
      price: 229.9,
      images: ['https://picsum.photos/seed/jjk-shibuya/800/800'],
      category: catMap['moletons'],
      tags: ['jujutsu kaisen', 'jjk', 'shibuya', 'anime'],
      variants: makeVariants(['Preto', 'Roxo']),
      featured: true,
    },
    {
      name: 'Moletom Valorant Protocol 781-A',
      slug: 'moletom-valorant-protocol',
      description: 'Moletom inspirado no Protocolo 781-A. Design minimalista com logo bordado.',
      price: 214.9,
      images: ['https://picsum.photos/seed/valorant-protocol/800/800'],
      category: catMap['moletons'],
      tags: ['valorant', 'game', 'fps', 'esports'],
      variants: makeVariants(['Preto', 'Vermelho']),
    },
    {
      name: 'Boné Elden Ring Ring Bearer',
      slug: 'bone-elden-ring',
      description: 'Boné six-panel com bordado do Elden Ring. Aba reta, ajuste snapback.',
      price: 79.9,
      images: ['https://picsum.photos/seed/elden-ring-cap/800/800'],
      category: catMap['acessorios'],
      tags: ['elden ring', 'game', 'acessorio', 'bone'],
      variants: [{ size: 'G', color: 'Preto', stock: 30, sku: 'CAP-ER-001' }],
    },
    {
      name: 'Meia Naruto Shippuden Pack',
      slug: 'meia-naruto-pack',
      description: 'Pack com 3 pares de meias temáticas de Naruto Shippuden. 80% algodão, cano médio.',
      price: 69.9,
      images: ['https://picsum.photos/seed/naruto-socks/800/800'],
      category: catMap['acessorios'],
      tags: ['naruto', 'anime', 'meia', 'acessorio'],
      variants: [
        { size: 'M', color: 'Laranja/Preto', stock: 50, sku: 'SOC-NAR-001' },
        { size: 'G', color: 'Laranja/Preto', stock: 40, sku: 'SOC-NAR-002' },
      ],
    },
    {
      name: 'Shoulder Bag Demon Slayer',
      slug: 'shoulder-bag-demon-slayer',
      description: 'Bag transversal com padrão das chamas de Demon Slayer. 1 compartimento principal + 2 bolsos.',
      price: 129.9,
      images: ['https://picsum.photos/seed/ds-bag/800/800'],
      category: catMap['acessorios'],
      tags: ['demon slayer', 'kimetsu', 'anime', 'bag', 'acessorio'],
      variants: [{ size: 'M', color: 'Preto/Vermelho', stock: 15, sku: 'BAG-DS-001' }],
    },
  ]

  await ProductModel.create(products)
  console.log(`✅ ${products.length} products created`)
  console.log('\n📋 Test credentials:')
  console.log('  Admin:   admin@streetwear.shop / Admin@123')
  console.log('  Cliente: cliente@teste.com / Cliente@123')
  console.log('\n🎉 Seed complete!')
  await mongoose.disconnect()
}

seed().catch((e) => {
  console.error('❌ Seed failed:', e)
  process.exit(1)
})
```

- [ ] **Step 2: Add seed script to `package.json`**

In `package.json`, add to `"scripts"`:
```json
"seed": "tsx -r tsconfig-paths/register src/lib/seed.ts"
```

Also install tsconfig-paths:
```bash
npm install --save-dev tsconfig-paths
```

- [ ] **Step 3: Run seed to verify**

Make sure MongoDB is running (`docker-compose up -d mongo`), then:
```bash
npm run seed
```
Expected output:
```
🌱 Seeding database...
✅ Users created
✅ Categories created
✅ 15 products created
📋 Test credentials:
  Admin:   admin@streetwear.shop / Admin@123
  Cliente: cliente@teste.com / Cliente@123
🎉 Seed complete!
```

- [ ] **Step 4: Commit**

```bash
git add src/lib/seed.ts package.json package-lock.json
git commit -m "feat: add seed script with 15 mock products"
git push
```

---

### Task 12: Global Layout + Theme

**Files:**
- Modify: `src/app/layout.tsx`
- Modify: `src/app/globals.css`
- Modify: `tailwind.config.ts`
- Create: `src/components/layout/Header.tsx`
- Create: `src/components/layout/Footer.tsx`
- Create: `src/components/shared/ThemeToggle.tsx`
- Create: `src/components/shared/PageTransition.tsx`
- Create: `src/components/shared/SkeletonCard.tsx`

- [ ] **Step 1: Update `tailwind.config.ts`**

```ts
import type { Config } from 'tailwindcss'
import { fontFamily } from 'tailwindcss/defaultTheme'

const config: Config = {
  darkMode: ['class'],
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        background: { DEFAULT: '#0a0a0f', secondary: '#0f0f1a' },
        primary: { DEFAULT: '#7c3aed', foreground: '#ffffff', hover: '#6d28d9' },
        accent: { cyan: '#06b6d4', green: '#4ade80' },
        muted: { DEFAULT: '#94a3b8', foreground: '#64748b' },
        border: { DEFAULT: '#1e1e2e' },
        card: { DEFAULT: '#0f0f1a', border: '#1e1e2e' },
      },
      fontFamily: {
        sans: ['var(--font-inter)', ...fontFamily.sans],
        heading: ['var(--font-space-grotesk)', ...fontFamily.sans],
      },
      boxShadow: {
        neon: '0 0 20px rgba(124, 58, 237, 0.4)',
        'neon-cyan': '0 0 20px rgba(6, 182, 212, 0.4)',
        'neon-green': '0 0 20px rgba(74, 222, 128, 0.4)',
      },
      animation: {
        'glow-pulse': 'glow-pulse 2s ease-in-out infinite',
      },
      keyframes: {
        'glow-pulse': {
          '0%, 100%': { boxShadow: '0 0 5px rgba(124, 58, 237, 0.3)' },
          '50%': { boxShadow: '0 0 20px rgba(124, 58, 237, 0.6)' },
        },
      },
    },
  },
  plugins: [require('tailwindcss-animate')],
}

export default config
```

- [ ] **Step 2: Update `src/app/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  :root {
    --background: 240 10% 4%;
    --foreground: 210 40% 98%;
    --card: 240 10% 7%;
    --card-foreground: 210 40% 98%;
    --popover: 240 10% 7%;
    --popover-foreground: 210 40% 98%;
    --primary: 262 84% 58%;
    --primary-foreground: 0 0% 100%;
    --secondary: 240 10% 12%;
    --secondary-foreground: 210 40% 98%;
    --muted: 240 10% 20%;
    --muted-foreground: 215 16% 57%;
    --accent: 189 94% 43%;
    --accent-foreground: 0 0% 100%;
    --destructive: 0 62% 50%;
    --destructive-foreground: 210 40% 98%;
    --border: 240 10% 15%;
    --input: 240 10% 15%;
    --ring: 262 84% 58%;
    --radius: 0.375rem;
  }
}

@layer base {
  * { @apply border-border; }
  body {
    @apply bg-[#0a0a0f] text-[#f8fafc] font-sans antialiased;
    scrollbar-width: thin;
    scrollbar-color: #7c3aed #0f0f1a;
  }
  h1, h2, h3, h4, h5, h6 { @apply font-heading; }
}

@layer utilities {
  .neon-border {
    @apply border border-primary/50 shadow-neon;
  }
  .neon-border-cyan {
    @apply border border-accent-cyan/50 shadow-neon-cyan;
  }
  .glow-text {
    text-shadow: 0 0 20px rgba(124, 58, 237, 0.6);
  }
}
```

- [ ] **Step 3: Update `src/app/layout.tsx`**

```tsx
import type { Metadata } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { Toaster } from 'sonner'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const spaceGrotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-space-grotesk' })

export const metadata: Metadata = {
  title: { default: 'StreetWear Shop', template: '%s | StreetWear Shop' },
  description: 'Roupas streetwear com temática de games e animes',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <body className={`${inter.variable} ${spaceGrotesk.variable}`}>
        {children}
        <Toaster theme="dark" position="bottom-right" richColors />
      </body>
    </html>
  )
}
```

- [ ] **Step 4: Create `src/components/shared/SkeletonCard.tsx`**

```tsx
import { Skeleton } from '@/components/ui/skeleton'

export function SkeletonCard() {
  return (
    <div className="rounded border border-[#1e1e2e] bg-[#0f0f1a] overflow-hidden">
      <Skeleton className="h-64 w-full bg-[#1e1e2e]" />
      <div className="p-4 space-y-2">
        <Skeleton className="h-4 w-3/4 bg-[#1e1e2e]" />
        <Skeleton className="h-4 w-1/2 bg-[#1e1e2e]" />
        <Skeleton className="h-6 w-1/3 bg-[#1e1e2e]" />
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create `src/components/shared/PageTransition.tsx`**

```tsx
'use client'
import { motion, AnimatePresence } from 'framer-motion'

export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.2 }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}
```

- [ ] **Step 6: Create `src/components/layout/Header.tsx`**

```tsx
'use client'
import Link from 'next/link'
import { useSession, signOut } from 'next-auth/react'
import { ShoppingCart, Heart, User, Menu, Search } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useCart } from '@/hooks/useCart'

export function Header() {
  const { data: session } = useSession()
  const { itemCount } = useCart()

  return (
    <header className="sticky top-0 z-50 border-b border-[#1e1e2e] bg-[#0a0a0f]/90 backdrop-blur-md">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="font-heading text-xl font-bold text-white">
          STREET<span className="text-[#7c3aed]">WEAR</span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-[#94a3b8]">
          <Link href="/produtos" className="hover:text-white transition-colors">Produtos</Link>
          <Link href="/produtos?tags=anime" className="hover:text-white transition-colors">Anime</Link>
          <Link href="/produtos?tags=game" className="hover:text-white transition-colors">Games</Link>
          <Link href="/busca" className="hover:text-white transition-colors">
            <Search size={18} />
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          {session && (
            <Link href="/conta/wishlist">
              <Button variant="ghost" size="icon" className="text-[#94a3b8] hover:text-white">
                <Heart size={20} />
              </Button>
            </Link>
          )}

          <Link href="/carrinho" className="relative">
            <Button variant="ghost" size="icon" className="text-[#94a3b8] hover:text-white">
              <ShoppingCart size={20} />
              {itemCount > 0 && (
                <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-[#7c3aed] text-xs">
                  {itemCount}
                </Badge>
              )}
            </Button>
          </Link>

          {session ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="text-[#94a3b8] hover:text-white">
                  <User size={20} />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-[#0f0f1a] border-[#1e1e2e]" align="end">
                <DropdownMenuItem className="text-[#94a3b8]">{session.user.name}</DropdownMenuItem>
                <DropdownMenuSeparator className="bg-[#1e1e2e]" />
                <DropdownMenuItem asChild>
                  <Link href="/conta/pedidos">Meus Pedidos</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/conta/perfil">Perfil</Link>
                </DropdownMenuItem>
                {session.user.role === 'admin' && (
                  <>
                    <DropdownMenuSeparator className="bg-[#1e1e2e]" />
                    <DropdownMenuItem asChild>
                      <Link href="/admin" className="text-[#7c3aed]">Admin Panel</Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator className="bg-[#1e1e2e]" />
                <DropdownMenuItem onClick={() => signOut()} className="text-red-400">
                  Sair
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link href="/login">
              <Button size="sm" className="bg-[#7c3aed] hover:bg-[#6d28d9]">Entrar</Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}
```

- [ ] **Step 7: Create `src/components/layout/Footer.tsx`**

```tsx
import Link from 'next/link'

export function Footer() {
  return (
    <footer className="border-t border-[#1e1e2e] bg-[#0f0f1a] py-12 mt-20">
      <div className="container mx-auto px-4 grid grid-cols-1 md:grid-cols-3 gap-8">
        <div>
          <h3 className="font-heading text-lg font-bold mb-3">
            STREET<span className="text-[#7c3aed]">WEAR</span>
          </h3>
          <p className="text-[#94a3b8] text-sm">Moda streetwear para quem vive o universo de games e animes.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Navegação</h4>
          <ul className="space-y-2 text-sm text-[#94a3b8]">
            <li><Link href="/produtos" className="hover:text-white">Produtos</Link></li>
            <li><Link href="/produtos?tags=anime" className="hover:text-white">Anime</Link></li>
            <li><Link href="/produtos?tags=game" className="hover:text-white">Games</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Conta</h4>
          <ul className="space-y-2 text-sm text-[#94a3b8]">
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/conta/pedidos" className="hover:text-white">Meus Pedidos</Link></li>
          </ul>
        </div>
      </div>
      <div className="container mx-auto px-4 mt-8 pt-8 border-t border-[#1e1e2e] text-center text-[#94a3b8] text-sm">
        © {new Date().getFullYear()} StreetWear Shop. Todos os direitos reservados.
      </div>
    </footer>
  )
}
```

- [ ] **Step 8: Create store layout `src/app/(store)/layout.tsx`**

```tsx
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { SessionProvider } from 'next-auth/react'

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <Header />
      <main className="min-h-screen">{children}</main>
      <Footer />
    </SessionProvider>
  )
}
```

- [ ] **Step 9: Commit**

```bash
git add src/app/layout.tsx src/app/globals.css tailwind.config.ts src/components/ src/app/'(store)'/layout.tsx
git commit -m "feat: add global layout, theme and shared components"
git push
```

---

### Task 13: Auth Pages (Login + Cadastro)

**Files:**
- Create: `src/app/(auth)/layout.tsx`
- Create: `src/app/(auth)/login/page.tsx`
- Create: `src/app/(auth)/cadastro/page.tsx`

- [ ] **Step 1: Create `src/app/(auth)/layout.tsx`**

```tsx
import { SessionProvider } from 'next-auth/react'

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <div className="min-h-screen flex items-center justify-center bg-[#0a0a0f] px-4">
        {children}
      </div>
    </SessionProvider>
  )
}
```

- [ ] **Step 2: Create `src/app/(auth)/login/page.tsx`**

```tsx
'use client'
import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function LoginPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)

    const result = await signIn('credentials', {
      email: form.get('email'),
      password: form.get('password'),
      redirect: false,
    })

    setLoading(false)
    if (result?.error) {
      toast.error('Email ou senha incorretos')
    } else {
      toast.success('Login realizado!')
      router.push('/')
      router.refresh()
    }
  }

  return (
    <Card className="w-full max-w-md bg-[#0f0f1a] border-[#1e1e2e]">
      <CardHeader className="text-center">
        <CardTitle className="font-heading text-2xl">
          STREET<span className="text-[#7c3aed]">WEAR</span>
        </CardTitle>
        <p className="text-[#94a3b8] text-sm mt-1">Entre na sua conta</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              required
              className="bg-[#0a0a0f] border-[#1e1e2e] focus:border-[#7c3aed]"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              required
              className="bg-[#0a0a0f] border-[#1e1e2e] focus:border-[#7c3aed]"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]"
          >
            {loading ? 'Entrando...' : 'Entrar'}
          </Button>
        </form>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-[#1e1e2e]" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-[#0f0f1a] px-2 text-[#94a3b8]">ou</span>
          </div>
        </div>

        <Button
          variant="outline"
          className="w-full border-[#1e1e2e] hover:border-[#7c3aed] text-[#94a3b8]"
          onClick={() => signIn('google', { callbackUrl: '/' })}
        >
          Entrar com Google
        </Button>

        <p className="text-center text-sm text-[#94a3b8]">
          Não tem conta?{' '}
          <Link href="/cadastro" className="text-[#7c3aed] hover:underline">
            Cadastre-se
          </Link>
        </p>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 3: Create `src/app/(auth)/cadastro/page.tsx`**

```tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function CadastroPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setLoading(true)
    const form = new FormData(e.currentTarget)

    const res = await fetch('/api/users', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: form.get('name'),
        email: form.get('email'),
        password: form.get('password'),
      }),
    })

    const data = await res.json()
    setLoading(false)

    if (!res.ok) {
      toast.error(data.error?.formErrors?.[0] ?? data.error ?? 'Erro ao criar conta')
    } else {
      toast.success('Conta criada! Faça login.')
      router.push('/login')
    }
  }

  return (
    <Card className="w-full max-w-md bg-[#0f0f1a] border-[#1e1e2e]">
      <CardHeader className="text-center">
        <CardTitle className="font-heading text-2xl">
          STREET<span className="text-[#7c3aed]">WEAR</span>
        </CardTitle>
        <p className="text-[#94a3b8] text-sm mt-1">Crie sua conta</p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Nome</Label>
            <Input id="name" name="name" required className="bg-[#0a0a0f] border-[#1e1e2e] focus:border-[#7c3aed]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" required className="bg-[#0a0a0f] border-[#1e1e2e] focus:border-[#7c3aed]" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Senha</Label>
            <Input id="password" name="password" type="password" required minLength={8} className="bg-[#0a0a0f] border-[#1e1e2e] focus:border-[#7c3aed]" />
            <p className="text-xs text-[#94a3b8]">Mínimo 8 caracteres, com maiúscula, minúscula e número</p>
          </div>
          <Button type="submit" disabled={loading} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
            {loading ? 'Criando...' : 'Criar Conta'}
          </Button>
        </form>
        <p className="text-center text-sm text-[#94a3b8] mt-4">
          Já tem conta?{' '}
          <Link href="/login" className="text-[#7c3aed] hover:underline">Entrar</Link>
        </p>
      </CardContent>
    </Card>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/app/'(auth)'/
git commit -m "feat: add login and registration pages"
git push
```

---

### Task 14: useCart Hook + Home Page + ProductCard

**Files:**
- Create: `src/hooks/useCart.ts`
- Create: `src/components/product/ProductCard.tsx`
- Create: `src/app/(store)/page.tsx`

- [ ] **Step 1: Create `src/hooks/useCart.ts`**

```ts
'use client'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { CartItem } from '@/types'
import { toast } from 'sonner'

interface CartStore {
  items: CartItem[]
  itemCount: number
  total: number
  addItem: (item: CartItem) => void
  removeItem: (productId: string, size: string, color: string) => void
  updateQuantity: (productId: string, size: string, color: string, quantity: number) => void
  clearCart: () => void
}

export const useCart = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      itemCount: 0,
      total: 0,

      addItem(item) {
        const items = get().items
        const existing = items.find(
          (i) => i.productId === item.productId && i.size === item.size && i.color === item.color,
        )

        let newItems: CartItem[]
        if (existing) {
          newItems = items.map((i) =>
            i.productId === item.productId && i.size === item.size && i.color === item.color
              ? { ...i, quantity: Math.min(i.quantity + item.quantity, i.stock) }
              : i,
          )
        } else {
          newItems = [...items, item]
        }

        set({
          items: newItems,
          itemCount: newItems.reduce((s, i) => s + i.quantity, 0),
          total: newItems.reduce((s, i) => s + i.price * i.quantity, 0),
        })
        toast.success('Adicionado ao carrinho!')
      },

      removeItem(productId, size, color) {
        const newItems = get().items.filter(
          (i) => !(i.productId === productId && i.size === size && i.color === color),
        )
        set({
          items: newItems,
          itemCount: newItems.reduce((s, i) => s + i.quantity, 0),
          total: newItems.reduce((s, i) => s + i.price * i.quantity, 0),
        })
      },

      updateQuantity(productId, size, color, quantity) {
        if (quantity <= 0) {
          get().removeItem(productId, size, color)
          return
        }
        const newItems = get().items.map((i) =>
          i.productId === productId && i.size === size && i.color === color
            ? { ...i, quantity: Math.min(quantity, i.stock) }
            : i,
        )
        set({
          items: newItems,
          itemCount: newItems.reduce((s, i) => s + i.quantity, 0),
          total: newItems.reduce((s, i) => s + i.price * i.quantity, 0),
        })
      },

      clearCart() {
        set({ items: [], itemCount: 0, total: 0 })
      },
    }),
    { name: 'streetwear-cart' },
  ),
)
```

Install zustand:
```bash
npm install zustand
```

- [ ] **Step 2: Create `src/components/product/ProductCard.tsx`**

```tsx
'use client'
import Image from 'next/image'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ShoppingCart } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { formatPrice } from '@/lib/utils'
import { useCart } from '@/hooks/useCart'

interface Product {
  _id: string
  name: string
  slug: string
  price: number
  images: string[]
  tags: string[]
  variants: { size: string; color: string; stock: number; sku: string }[]
}

export function ProductCard({ product }: { product: Product }) {
  const { addItem } = useCart()

  function quickAdd() {
    const firstVariant = product.variants[0]
    if (!firstVariant || firstVariant.stock === 0) return

    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size: firstVariant.size,
      color: firstVariant.color,
      quantity: 1,
      stock: firstVariant.stock,
    })
  }

  const animeTag = product.tags.find((t) => ['naruto', 'one piece', 'demon slayer', 'jjk', 'aot', 'attack on titan', 'jujutsu kaisen'].includes(t))
  const gameTag = product.tags.find((t) => ['valorant', 'cs2', 'elden ring', 'league of legends', 'lol'].includes(t))

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      transition={{ duration: 0.2 }}
      className="group relative rounded bg-[#0f0f1a] border border-[#1e1e2e] overflow-hidden hover:border-[#7c3aed]/50 hover:shadow-neon transition-all duration-300"
    >
      <Link href={`/produtos/${product.slug}`}>
        <div className="relative h-64 overflow-hidden">
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          <div className="absolute top-2 left-2 flex gap-1 flex-wrap">
            {animeTag && (
              <Badge className="bg-[#7c3aed]/90 text-white text-xs capitalize">{animeTag}</Badge>
            )}
            {gameTag && (
              <Badge className="bg-[#06b6d4]/90 text-white text-xs capitalize">{gameTag}</Badge>
            )}
          </div>
        </div>
      </Link>

      <div className="p-4">
        <Link href={`/produtos/${product.slug}`}>
          <h3 className="font-heading font-semibold text-sm text-white hover:text-[#7c3aed] transition-colors line-clamp-2">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <span className="font-heading font-bold text-lg text-[#7c3aed]">
            {formatPrice(product.price)}
          </span>
          <Button
            size="icon"
            className="h-8 w-8 bg-[#7c3aed] hover:bg-[#6d28d9] opacity-0 group-hover:opacity-100 transition-opacity"
            onClick={quickAdd}
          >
            <ShoppingCart size={14} />
          </Button>
        </div>
      </div>
    </motion.div>
  )
}
```

- [ ] **Step 3: Create `src/app/(store)/page.tsx`**

```tsx
import { Suspense } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import { ArrowRight, Zap } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product/ProductCard'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { listProducts } from '@/services/productService'

async function FeaturedProducts() {
  const { products } = await listProducts({ featured: true, limit: 8 })

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {products.map((product) => (
        <ProductCard key={String(product._id)} product={product as any} />
      ))}
    </div>
  )
}

export default function HomePage() {
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4 relative">
        <div className="absolute inset-0 bg-gradient-to-br from-[#7c3aed]/10 via-transparent to-[#06b6d4]/10 pointer-events-none" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-5 pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Zap size={16} className="text-[#4ade80]" />
            <span className="text-[#4ade80] text-sm font-medium tracking-widest uppercase">Nova Coleção 2026</span>
            <Zap size={16} className="text-[#4ade80]" />
          </div>

          <h1 className="font-heading text-5xl md:text-7xl font-black text-white mb-6 leading-none">
            VESTE O <span className="text-[#7c3aed] glow-text">GAME</span>
            <br />
            VIVE O <span className="text-[#06b6d4]">ANIME</span>
          </h1>

          <p className="text-[#94a3b8] text-lg mb-8 max-w-xl mx-auto">
            Streetwear autêntico para quem vive entre mundos. Coleções inspiradas nos maiores games e animes.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/produtos">
              <Button className="bg-[#7c3aed] hover:bg-[#6d28d9] text-white px-8 py-3 text-lg">
                Ver Coleção <ArrowRight size={18} className="ml-2" />
              </Button>
            </Link>
            <Link href="/produtos?tags=anime">
              <Button variant="outline" className="border-[#1e1e2e] hover:border-[#7c3aed] text-white px-8 py-3 text-lg">
                Animes
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="container mx-auto px-4 py-16">
        <div className="flex items-center justify-between mb-8">
          <h2 className="font-heading text-3xl font-bold">
            Destaques
          </h2>
          <Link href="/produtos?featured=true" className="text-[#7c3aed] hover:underline text-sm flex items-center gap-1">
            Ver todos <ArrowRight size={14} />
          </Link>
        </div>
        <Suspense
          fallback={
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          }
        >
          <FeaturedProducts />
        </Suspense>
      </section>

      {/* Categories Banner */}
      <section className="container mx-auto px-4 py-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <Link href="/produtos?tags=anime" className="group relative h-48 rounded overflow-hidden border border-[#1e1e2e] hover:border-[#7c3aed]/50 transition-colors">
          <div className="absolute inset-0 bg-gradient-to-r from-[#7c3aed]/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-[#0f0f1a]" />
          <div className="absolute bottom-6 left-6 z-20">
            <h3 className="font-heading text-2xl font-bold">ANIME DROP</h3>
            <p className="text-[#94a3b8] text-sm">Naruto, One Piece, JJK e mais</p>
          </div>
        </Link>
        <Link href="/produtos?tags=game" className="group relative h-48 rounded overflow-hidden border border-[#1e1e2e] hover:border-[#06b6d4]/50 transition-colors">
          <div className="absolute inset-0 bg-gradient-to-r from-[#06b6d4]/40 to-transparent z-10" />
          <div className="absolute inset-0 bg-[#0f0f1a]" />
          <div className="absolute bottom-6 left-6 z-20">
            <h3 className="font-heading text-2xl font-bold">GAME GEAR</h3>
            <p className="text-[#94a3b8] text-sm">Valorant, CS2, Elden Ring e mais</p>
          </div>
        </Link>
      </section>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/hooks/useCart.ts src/components/product/ProductCard.tsx src/app/'(store)'/page.tsx package.json
git commit -m "feat: add cart hook, product card and home page"
git push
```

---

### Task 15: Product Catalog + Search

**Files:**
- Create: `src/hooks/useDebounce.ts`
- Create: `src/components/product/ProductFilters.tsx`
- Create: `src/app/(store)/produtos/page.tsx`
- Create: `src/app/(store)/busca/page.tsx`

- [ ] **Step 1: Create `src/hooks/useDebounce.ts`**

```ts
import { useState, useEffect } from 'react'

export function useDebounce<T>(value: T, delay = 400): T {
  const [debounced, setDebounced] = useState(value)
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay)
    return () => clearTimeout(timer)
  }, [value, delay])
  return debounced
}
```

- [ ] **Step 2: Create `src/components/product/ProductFilters.tsx`**

```tsx
'use client'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect, useTransition } from 'react'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { useDebounce } from '@/hooks/useDebounce'

const ANIME_TAGS = ['naruto', 'one piece', 'demon slayer', 'jujutsu kaisen', 'attack on titan']
const GAME_TAGS = ['valorant', 'cs2', 'elden ring', 'league of legends']

interface Category { _id: string; name: string; slug: string }

export function ProductFilters({ categories }: { categories: Category[] }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [, startTransition] = useTransition()

  const [search, setSearch] = useState(searchParams.get('search') ?? '')
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') ?? '')
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') ?? '')
  const debouncedSearch = useDebounce(search)

  const activeTags = searchParams.get('tags')?.split(',').filter(Boolean) ?? []
  const activeCategory = searchParams.get('category') ?? ''

  function updateParams(updates: Record<string, string | undefined>) {
    const params = new URLSearchParams(searchParams.toString())
    Object.entries(updates).forEach(([k, v]) => {
      if (v) params.set(k, v)
      else params.delete(k)
    })
    params.delete('page')
    startTransition(() => router.push(`/produtos?${params.toString()}`))
  }

  useEffect(() => {
    updateParams({ search: debouncedSearch || undefined })
  }, [debouncedSearch])

  function toggleTag(tag: string) {
    const next = activeTags.includes(tag)
      ? activeTags.filter((t) => t !== tag)
      : [...activeTags, tag]
    updateParams({ tags: next.join(',') || undefined })
  }

  return (
    <aside className="space-y-6">
      <div>
        <Label className="text-[#94a3b8] uppercase text-xs tracking-widest mb-2 block">Busca</Label>
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Naruto, Valorant..."
          className="bg-[#0a0a0f] border-[#1e1e2e]"
        />
      </div>

      <div>
        <Label className="text-[#94a3b8] uppercase text-xs tracking-widest mb-2 block">Categoria</Label>
        <div className="space-y-1">
          <button
            onClick={() => updateParams({ category: undefined })}
            className={`block text-sm w-full text-left px-2 py-1 rounded transition-colors ${!activeCategory ? 'text-[#7c3aed]' : 'text-[#94a3b8] hover:text-white'}`}
          >
            Todas
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => updateParams({ category: cat._id })}
              className={`block text-sm w-full text-left px-2 py-1 rounded transition-colors ${activeCategory === cat._id ? 'text-[#7c3aed]' : 'text-[#94a3b8] hover:text-white'}`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-[#94a3b8] uppercase text-xs tracking-widest mb-2 block">Anime</Label>
        <div className="flex flex-wrap gap-2">
          {ANIME_TAGS.map((tag) => (
            <Badge
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`cursor-pointer capitalize text-xs ${activeTags.includes(tag) ? 'bg-[#7c3aed]' : 'bg-[#1e1e2e] text-[#94a3b8] hover:bg-[#7c3aed]/20'}`}
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-[#94a3b8] uppercase text-xs tracking-widest mb-2 block">Games</Label>
        <div className="flex flex-wrap gap-2">
          {GAME_TAGS.map((tag) => (
            <Badge
              key={tag}
              onClick={() => toggleTag(tag)}
              className={`cursor-pointer capitalize text-xs ${activeTags.includes(tag) ? 'bg-[#06b6d4]' : 'bg-[#1e1e2e] text-[#94a3b8] hover:bg-[#06b6d4]/20'}`}
            >
              {tag}
            </Badge>
          ))}
        </div>
      </div>

      <div>
        <Label className="text-[#94a3b8] uppercase text-xs tracking-widest mb-2 block">Preço</Label>
        <div className="flex gap-2 items-center">
          <Input
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min"
            type="number"
            className="bg-[#0a0a0f] border-[#1e1e2e] w-24"
          />
          <span className="text-[#94a3b8]">–</span>
          <Input
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max"
            type="number"
            className="bg-[#0a0a0f] border-[#1e1e2e] w-24"
          />
          <Button
            size="sm"
            onClick={() => updateParams({ minPrice: minPrice || undefined, maxPrice: maxPrice || undefined })}
            className="bg-[#7c3aed] hover:bg-[#6d28d9]"
          >
            OK
          </Button>
        </div>
      </div>
    </aside>
  )
}
```

- [ ] **Step 3: Create `src/app/(store)/produtos/page.tsx`**

```tsx
import { Suspense } from 'react'
import { ProductCard } from '@/components/product/ProductCard'
import { ProductFilters } from '@/components/product/ProductFilters'
import { SkeletonCard } from '@/components/shared/SkeletonCard'
import { listProducts, listCategories } from '@/services/productService'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

interface PageProps {
  searchParams: {
    page?: string
    category?: string
    tags?: string
    minPrice?: string
    maxPrice?: string
    search?: string
    featured?: string
  }
}

async function ProductGrid({ searchParams }: { searchParams: PageProps['searchParams'] }) {
  const { products, total, pages, page } = await listProducts({
    page: Number(searchParams.page ?? 1),
    limit: 12,
    category: searchParams.category,
    tags: searchParams.tags?.split(',').filter(Boolean),
    minPrice: searchParams.minPrice ? Number(searchParams.minPrice) : undefined,
    maxPrice: searchParams.maxPrice ? Number(searchParams.maxPrice) : undefined,
    search: searchParams.search,
    featured: searchParams.featured === 'true' ? true : undefined,
  })

  if (products.length === 0) {
    return (
      <div className="text-center py-16 text-[#94a3b8]">
        <p className="text-lg">Nenhum produto encontrado</p>
        <p className="text-sm mt-2">Tente outros filtros</p>
      </div>
    )
  }

  return (
    <div>
      <p className="text-sm text-[#94a3b8] mb-4">{total} produto{total !== 1 ? 's' : ''} encontrado{total !== 1 ? 's' : ''}</p>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {products.map((product) => (
          <ProductCard key={String(product._id)} product={product as any} />
        ))}
      </div>
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-8">
          {Array.from({ length: pages }, (_, i) => i + 1).map((p) => (
            <Link key={p} href={`/produtos?${new URLSearchParams({ ...searchParams, page: String(p) })}`}>
              <Button
                size="sm"
                variant={p === page ? 'default' : 'outline'}
                className={p === page ? 'bg-[#7c3aed]' : 'border-[#1e1e2e] text-[#94a3b8]'}
              >
                {p}
              </Button>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}

export default async function ProdutosPage({ searchParams }: PageProps) {
  const categories = await listCategories()

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Produtos</h1>
      <div className="flex flex-col md:flex-row gap-8">
        <div className="md:w-56 shrink-0">
          <Suspense fallback={null}>
            <ProductFilters categories={categories as any} />
          </Suspense>
        </div>
        <div className="flex-1">
          <Suspense
            fallback={
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 12 }).map((_, i) => <SkeletonCard key={i} />)}
              </div>
            }
          >
            <ProductGrid searchParams={searchParams} />
          </Suspense>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/app/(store)/busca/page.tsx`**

```tsx
import { redirect } from 'next/navigation'

export default function BuscaPage({ searchParams }: { searchParams: { q?: string } }) {
  if (searchParams.q) {
    redirect(`/produtos?search=${encodeURIComponent(searchParams.q)}`)
  }
  redirect('/produtos')
}
```

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useDebounce.ts src/components/product/ProductFilters.tsx src/app/'(store)'/produtos/ src/app/'(store)'/busca/
git commit -m "feat: add product catalog with filters and search"
git push
```

---

### Task 16: Product Detail Page

**Files:**
- Create: `src/components/product/ProductGallery.tsx`
- Create: `src/components/product/SizeSelector.tsx`
- Create: `src/components/product/ReviewSection.tsx`
- Create: `src/app/(store)/produtos/[slug]/page.tsx`

- [ ] **Step 1: Create `src/components/product/ProductGallery.tsx`**

```tsx
'use client'
import { useState } from 'react'
import Image from 'next/image'
import { motion, AnimatePresence } from 'framer-motion'

export function ProductGallery({ images, name }: { images: string[]; name: string }) {
  const [active, setActive] = useState(0)

  return (
    <div className="space-y-3">
      <div className="relative h-96 rounded overflow-hidden border border-[#1e1e2e]">
        <AnimatePresence mode="wait">
          <motion.div
            key={active}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute inset-0"
          >
            <Image src={images[active]} alt={name} fill className="object-cover" />
          </motion.div>
        </AnimatePresence>
      </div>
      {images.length > 1 && (
        <div className="flex gap-2">
          {images.map((img, i) => (
            <button
              key={i}
              onClick={() => setActive(i)}
              className={`relative w-16 h-16 rounded overflow-hidden border-2 transition-colors ${i === active ? 'border-[#7c3aed]' : 'border-[#1e1e2e] hover:border-[#7c3aed]/50'}`}
            >
              <Image src={img} alt={`${name} ${i + 1}`} fill className="object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/product/SizeSelector.tsx`**

```tsx
'use client'
import { cn } from '@/lib/utils'

interface Variant { size: string; color: string; stock: number }

interface Props {
  variants: Variant[]
  selectedSize: string
  selectedColor: string
  onSizeChange: (size: string) => void
  onColorChange: (color: string) => void
}

export function SizeSelector({ variants, selectedSize, selectedColor, onSizeChange, onColorChange }: Props) {
  const sizes = [...new Set(variants.map((v) => v.size))]
  const colors = [...new Set(variants.filter((v) => v.size === selectedSize).map((v) => v.color))]

  const currentVariant = variants.find((v) => v.size === selectedSize && v.color === selectedColor)

  return (
    <div className="space-y-4">
      <div>
        <p className="text-sm text-[#94a3b8] mb-2">Tamanho</p>
        <div className="flex gap-2 flex-wrap">
          {sizes.map((size) => {
            const hasStock = variants.some((v) => v.size === size && v.stock > 0)
            return (
              <button
                key={size}
                onClick={() => onSizeChange(size)}
                disabled={!hasStock}
                className={cn(
                  'px-3 py-1 text-sm font-medium rounded border transition-all',
                  selectedSize === size
                    ? 'border-[#7c3aed] bg-[#7c3aed] text-white'
                    : hasStock
                    ? 'border-[#1e1e2e] text-[#94a3b8] hover:border-[#7c3aed]'
                    : 'border-[#1e1e2e] text-[#1e1e2e] cursor-not-allowed line-through',
                )}
              >
                {size}
              </button>
            )
          })}
        </div>
      </div>

      {colors.length > 0 && (
        <div>
          <p className="text-sm text-[#94a3b8] mb-2">Cor: <span className="text-white">{selectedColor}</span></p>
          <div className="flex gap-2 flex-wrap">
            {colors.map((color) => (
              <button
                key={color}
                onClick={() => onColorChange(color)}
                className={cn(
                  'px-3 py-1 text-sm rounded border transition-all',
                  selectedColor === color
                    ? 'border-[#7c3aed] text-white'
                    : 'border-[#1e1e2e] text-[#94a3b8] hover:border-[#7c3aed]',
                )}
              >
                {color}
              </button>
            ))}
          </div>
        </div>
      )}

      {currentVariant && (
        <p className={cn('text-sm', currentVariant.stock <= 5 ? 'text-orange-400' : 'text-[#94a3b8]')}>
          {currentVariant.stock === 0
            ? 'Fora de estoque'
            : currentVariant.stock <= 5
            ? `Apenas ${currentVariant.stock} restante(s)`
            : 'Em estoque'}
        </p>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `src/components/product/ReviewSection.tsx`**

```tsx
import { Star } from 'lucide-react'

interface Review {
  _id: string
  user: { name: string }
  rating: number
  comment: string
  createdAt: string
}

export function ReviewSection({ reviews }: { reviews: Review[] }) {
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length
    : 0

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              size={20}
              className={n <= Math.round(avg) ? 'fill-[#7c3aed] text-[#7c3aed]' : 'text-[#1e1e2e]'}
            />
          ))}
        </div>
        <span className="text-[#94a3b8] text-sm">
          {avg.toFixed(1)} ({reviews.length} avaliação{reviews.length !== 1 ? 'ões' : ''})
        </span>
      </div>

      {reviews.length === 0 && (
        <p className="text-[#94a3b8] text-sm">Ainda não há avaliações para este produto.</p>
      )}

      <div className="space-y-3">
        {reviews.map((review) => (
          <div key={review._id} className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-4">
            <div className="flex items-center gap-2 mb-2">
              <span className="font-medium text-sm">{review.user?.name ?? 'Usuário'}</span>
              <div className="flex">
                {[1, 2, 3, 4, 5].map((n) => (
                  <Star
                    key={n}
                    size={12}
                    className={n <= review.rating ? 'fill-[#7c3aed] text-[#7c3aed]' : 'text-[#1e1e2e]'}
                  />
                ))}
              </div>
            </div>
            <p className="text-[#94a3b8] text-sm">{review.comment}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/app/(store)/produtos/[slug]/page.tsx`**

```tsx
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ProductDetailClient } from './ProductDetailClient'
import { getProductBySlug } from '@/services/productService'

interface Props { params: { slug: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await getProductBySlug(params.slug)
  if (!product) return { title: 'Produto não encontrado' }
  return {
    title: product.name,
    description: product.description.substring(0, 160),
  }
}

export default async function ProductPage({ params }: Props) {
  const product = await getProductBySlug(params.slug)
  if (!product) notFound()
  return <ProductDetailClient product={product as any} />
}
```

Create `src/app/(store)/produtos/[slug]/ProductDetailClient.tsx`:

```tsx
'use client'
import { useState } from 'react'
import { Heart } from 'lucide-react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { ProductGallery } from '@/components/product/ProductGallery'
import { SizeSelector } from '@/components/product/SizeSelector'
import { ReviewSection } from '@/components/product/ReviewSection'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/lib/utils'

interface Product {
  _id: string
  name: string
  slug: string
  description: string
  price: number
  images: string[]
  tags: string[]
  variants: { size: string; color: string; stock: number; sku: string }[]
  reviews: { _id: string; user: { name: string }; rating: number; comment: string; createdAt: string }[]
  category: { name: string; slug: string }
}

export function ProductDetailClient({ product }: { product: Product }) {
  const { data: session } = useSession()
  const { addItem } = useCart()
  const [selectedSize, setSelectedSize] = useState(product.variants[0]?.size ?? '')
  const [selectedColor, setSelectedColor] = useState(product.variants[0]?.color ?? '')
  const [quantity, setQuantity] = useState(1)

  const currentVariant = product.variants.find(
    (v) => v.size === selectedSize && v.color === selectedColor,
  )

  function handleAddToCart() {
    if (!currentVariant || currentVariant.stock === 0) {
      toast.error('Variante indisponível')
      return
    }
    addItem({
      productId: product._id,
      slug: product.slug,
      name: product.name,
      price: product.price,
      image: product.images[0],
      size: selectedSize,
      color: selectedColor,
      quantity,
      stock: currentVariant.stock,
    })
  }

  async function handleWishlist() {
    if (!session) { toast.error('Faça login para salvar'); return }
    await fetch(`/api/users/${session.user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wishlistToggle: product._id }),
    })
    toast.success('Wishlist atualizada!')
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid md:grid-cols-2 gap-10">
        <ProductGallery images={product.images} name={product.name} />

        <div className="space-y-6">
          <div>
            <div className="flex flex-wrap gap-1 mb-3">
              {product.tags.map((tag) => (
                <Badge key={tag} className="bg-[#1e1e2e] text-[#94a3b8] text-xs capitalize">{tag}</Badge>
              ))}
            </div>
            <h1 className="font-heading text-3xl font-bold">{product.name}</h1>
            <p className="font-heading text-3xl font-bold text-[#7c3aed] mt-2">{formatPrice(product.price)}</p>
          </div>

          <SizeSelector
            variants={product.variants}
            selectedSize={selectedSize}
            selectedColor={selectedColor}
            onSizeChange={(s) => { setSelectedSize(s); setSelectedColor(product.variants.find((v) => v.size === s)?.color ?? '') }}
            onColorChange={setSelectedColor}
          />

          <div className="flex items-center gap-3">
            <div className="flex items-center border border-[#1e1e2e] rounded">
              <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="px-3 py-2 text-[#94a3b8] hover:text-white">−</button>
              <span className="px-4 py-2">{quantity}</span>
              <button onClick={() => setQuantity((q) => Math.min(currentVariant?.stock ?? 1, q + 1))} className="px-3 py-2 text-[#94a3b8] hover:text-white">+</button>
            </div>
            <Button
              onClick={handleAddToCart}
              disabled={!currentVariant || currentVariant.stock === 0}
              className="flex-1 bg-[#7c3aed] hover:bg-[#6d28d9]"
            >
              Adicionar ao Carrinho
            </Button>
            <Button variant="outline" size="icon" onClick={handleWishlist} className="border-[#1e1e2e]">
              <Heart size={18} />
            </Button>
          </div>

          <Separator className="bg-[#1e1e2e]" />

          <p className="text-[#94a3b8] text-sm leading-relaxed">{product.description}</p>
        </div>
      </div>

      <Separator className="bg-[#1e1e2e] my-12" />

      <section>
        <h2 className="font-heading text-2xl font-bold mb-6">Avaliações</h2>
        <ReviewSection reviews={product.reviews as any} />
      </section>
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/components/product/ src/app/'(store)'/produtos/'[slug]'/
git commit -m "feat: add product detail page with gallery and size selector"
git push
```

---

### Task 17: Cart Page + CartDrawer

**Files:**
- Create: `src/components/cart/CartItem.tsx`
- Create: `src/app/(store)/carrinho/page.tsx`

- [ ] **Step 1: Create `src/components/cart/CartItem.tsx`**

```tsx
'use client'
import Image from 'next/image'
import { Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/lib/utils'
import type { CartItem as CartItemType } from '@/types'

export function CartItem({ item }: { item: CartItemType }) {
  const { removeItem, updateQuantity } = useCart()

  return (
    <div className="flex gap-4 py-4 border-b border-[#1e1e2e]">
      <div className="relative w-20 h-20 rounded overflow-hidden shrink-0">
        <Image src={item.image} alt={item.name} fill className="object-cover" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm line-clamp-2">{item.name}</p>
        <p className="text-xs text-[#94a3b8] mt-1">{item.size} · {item.color}</p>
        <div className="flex items-center justify-between mt-2">
          <div className="flex items-center border border-[#1e1e2e] rounded text-sm">
            <button
              onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity - 1)}
              className="px-2 py-1 text-[#94a3b8] hover:text-white"
            >−</button>
            <span className="px-3">{item.quantity}</span>
            <button
              onClick={() => updateQuantity(item.productId, item.size, item.color, item.quantity + 1)}
              className="px-2 py-1 text-[#94a3b8] hover:text-white"
              disabled={item.quantity >= item.stock}
            >+</button>
          </div>
          <span className="font-heading font-bold text-[#7c3aed]">
            {formatPrice(item.price * item.quantity)}
          </span>
        </div>
      </div>
      <Button
        variant="ghost"
        size="icon"
        onClick={() => removeItem(item.productId, item.size, item.color)}
        className="text-[#94a3b8] hover:text-red-400 shrink-0"
      >
        <Trash2 size={16} />
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/app/(store)/carrinho/page.tsx`**

```tsx
'use client'
import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { CartItem } from '@/components/cart/CartItem'
import { useCart } from '@/hooks/useCart'
import { formatPrice } from '@/lib/utils'

export default function CarrinhoPage() {
  const { items, total, clearCart } = useCart()

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <ShoppingBag size={64} className="mx-auto mb-4 text-[#1e1e2e]" />
        <h1 className="font-heading text-2xl font-bold mb-2">Carrinho vazio</h1>
        <p className="text-[#94a3b8] mb-6">Adicione produtos para começar</p>
        <Link href="/produtos">
          <Button className="bg-[#7c3aed] hover:bg-[#6d28d9]">Ver Produtos</Button>
        </Link>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Carrinho</h1>
      <div className="grid md:grid-cols-3 gap-8">
        <div className="md:col-span-2">
          {items.map((item) => (
            <CartItem key={`${item.productId}-${item.size}-${item.color}`} item={item} />
          ))}
          <Button variant="ghost" onClick={clearCart} className="mt-4 text-[#94a3b8] hover:text-red-400 text-sm">
            Limpar carrinho
          </Button>
        </div>

        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-6 space-y-4 h-fit">
          <h2 className="font-heading font-bold text-lg">Resumo</h2>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between text-[#94a3b8]">
                <span className="truncate max-w-[160px]">{item.name} × {item.quantity}</span>
                <span>{formatPrice(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
          <Separator className="bg-[#1e1e2e]" />
          <div className="flex justify-between font-heading font-bold">
            <span>Subtotal</span>
            <span className="text-[#7c3aed]">{formatPrice(total)}</span>
          </div>
          <p className="text-xs text-[#94a3b8]">Frete calculado no checkout</p>
          <Link href="/checkout" className="block">
            <Button className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
              Finalizar Compra
            </Button>
          </Link>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 3: Commit**

```bash
git add src/components/cart/ src/app/'(store)'/carrinho/
git commit -m "feat: add cart page"
git push
```

---

### Task 18: Checkout Page

**Files:**
- Create: `src/components/checkout/PaymentSelector.tsx`
- Create: `src/components/checkout/PixDisplay.tsx`
- Create: `src/app/(store)/checkout/page.tsx`

- [ ] **Step 1: Create `src/components/checkout/PixDisplay.tsx`**

```tsx
'use client'
import { useState, useEffect } from 'react'
import Image from 'next/image'
import { CheckCircle, Loader2, Copy } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'

interface Props {
  orderId: string
  qrCodeBase64: string
  qrCode: string
}

export function PixDisplay({ orderId, qrCodeBase64, qrCode }: Props) {
  const [status, setStatus] = useState<'pending' | 'paid'>('pending')

  useEffect(() => {
    const interval = setInterval(async () => {
      const res = await fetch(`/api/orders/${orderId}/status`)
      const data = await res.json()
      if (data.data?.status === 'paid') {
        setStatus('paid')
        clearInterval(interval)
      }
    }, 5000)

    return () => clearInterval(interval)
  }, [orderId])

  function copyPix() {
    navigator.clipboard.writeText(qrCode)
    toast.success('Código PIX copiado!')
  }

  if (status === 'paid') {
    return (
      <div className="text-center py-8 space-y-4">
        <CheckCircle size={64} className="mx-auto text-[#4ade80]" />
        <h2 className="font-heading text-2xl font-bold text-[#4ade80]">Pagamento confirmado!</h2>
        <p className="text-[#94a3b8]">Seu pedido está sendo processado.</p>
      </div>
    )
  }

  return (
    <div className="text-center space-y-6">
      <div>
        <Loader2 size={20} className="animate-spin mx-auto mb-2 text-[#7c3aed]" />
        <p className="text-[#94a3b8] text-sm">Aguardando pagamento...</p>
      </div>

      {qrCodeBase64 && (
        <div className="flex justify-center">
          <div className="bg-white p-4 rounded">
            <Image src={`data:image/png;base64,${qrCodeBase64}`} alt="QR Code PIX" width={200} height={200} />
          </div>
        </div>
      )}

      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-3 text-left">
        <p className="text-xs text-[#94a3b8] mb-2">Copia e Cola</p>
        <p className="text-xs font-mono break-all text-white">{qrCode.substring(0, 80)}...</p>
      </div>

      <Button onClick={copyPix} variant="outline" className="border-[#1e1e2e] hover:border-[#7c3aed]">
        <Copy size={16} className="mr-2" /> Copiar código PIX
      </Button>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/checkout/PaymentSelector.tsx`**

```tsx
'use client'
import { cn } from '@/lib/utils'
import { QrCode, CreditCard, FileText } from 'lucide-react'
import type { PaymentMethod } from '@/types'

const METHODS: { id: PaymentMethod; label: string; icon: React.ElementType; desc: string }[] = [
  { id: 'pix', label: 'PIX', icon: QrCode, desc: 'Aprovação imediata' },
  { id: 'credit_card', label: 'Cartão de Crédito', icon: CreditCard, desc: 'Em até 12x' },
  { id: 'boleto', label: 'Boleto', icon: FileText, desc: 'Vence em 3 dias úteis' },
]

export function PaymentSelector({
  selected,
  onChange,
}: {
  selected: PaymentMethod
  onChange: (m: PaymentMethod) => void
}) {
  return (
    <div className="grid grid-cols-3 gap-3">
      {METHODS.map(({ id, label, icon: Icon, desc }) => (
        <button
          key={id}
          onClick={() => onChange(id)}
          className={cn(
            'flex flex-col items-center gap-2 p-3 rounded border text-center transition-all',
            selected === id
              ? 'border-[#7c3aed] bg-[#7c3aed]/10 text-white'
              : 'border-[#1e1e2e] text-[#94a3b8] hover:border-[#7c3aed]/50',
          )}
        >
          <Icon size={20} />
          <span className="text-xs font-medium">{label}</span>
          <span className="text-xs opacity-70">{desc}</span>
        </button>
      ))}
    </div>
  )
}
```

- [ ] **Step 3: Create `src/app/(store)/checkout/page.tsx`**

```tsx
'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { PaymentSelector } from '@/components/checkout/PaymentSelector'
import { PixDisplay } from '@/components/checkout/PixDisplay'
import { useCart } from '@/hooks/useCart'
import { formatPrice, calculateShipping } from '@/lib/utils'
import type { PaymentMethod } from '@/types'

export default function CheckoutPage() {
  const { data: session } = useSession()
  const { items, total, clearCart } = useCart()
  const router = useRouter()

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix')
  const [cep, setCep] = useState('')
  const [loading, setLoading] = useState(false)
  const [pixData, setPixData] = useState<{ orderId: string; qrCode: string; qrCodeBase64: string } | null>(null)

  const shippingCost = cep.replace(/\D/g, '').length === 8 ? calculateShipping(cep, total) : null

  if (items.length === 0) {
    router.push('/carrinho')
    return null
  }

  if (!session) {
    router.push('/login')
    return null
  }

  if (pixData) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-lg">
        <PixDisplay orderId={pixData.orderId} qrCode={pixData.qrCode} qrCodeBase64={pixData.qrCodeBase64} />
      </div>
    )
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!session) return

    setLoading(true)
    const form = new FormData(e.currentTarget)

    try {
      const body: Record<string, unknown> = {
        paymentMethod,
        items,
        shippingAddress: {
          label: 'Principal',
          cep: form.get('cep'),
          street: form.get('street'),
          number: form.get('number'),
          complement: form.get('complement'),
          city: form.get('city'),
          state: form.get('state'),
        },
      }

      if (paymentMethod === 'boleto') body.cpf = (form.get('cpf') as string)?.replace(/\D/g, '')

      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      const data = await res.json()
      if (!res.ok) throw new Error(data.error ?? 'Erro no checkout')

      if (paymentMethod === 'pix') {
        setPixData({
          orderId: data.data.orderId,
          qrCode: data.data.pixQrCode,
          qrCodeBase64: data.data.pixQrCodeBase64,
        })
      } else if (paymentMethod === 'boleto') {
        toast.success('Boleto gerado!')
        window.open(data.data.boletoUrl, '_blank')
        clearCart()
        router.push('/conta/pedidos')
      } else {
        toast.success('Pagamento aprovado!')
        clearCart()
        router.push('/conta/pedidos')
      }
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Erro no checkout')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="font-heading text-3xl font-bold mb-8">Checkout</h1>
      <div className="grid md:grid-cols-2 gap-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <h2 className="font-heading font-bold mb-4">Endereço de entrega</h2>
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>CEP</Label>
                  <Input name="cep" value={cep} onChange={(e) => setCep(e.target.value)} placeholder="00000-000" required className="bg-[#0a0a0f] border-[#1e1e2e]" />
                </div>
                <div>
                  <Label>Estado (UF)</Label>
                  <Input name="state" maxLength={2} required className="bg-[#0a0a0f] border-[#1e1e2e]" />
                </div>
              </div>
              <div>
                <Label>Rua</Label>
                <Input name="street" required className="bg-[#0a0a0f] border-[#1e1e2e]" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Número</Label>
                  <Input name="number" required className="bg-[#0a0a0f] border-[#1e1e2e]" />
                </div>
                <div>
                  <Label>Complemento</Label>
                  <Input name="complement" className="bg-[#0a0a0f] border-[#1e1e2e]" />
                </div>
              </div>
              <div>
                <Label>Cidade</Label>
                <Input name="city" required className="bg-[#0a0a0f] border-[#1e1e2e]" />
              </div>
            </div>
          </div>

          <div>
            <h2 className="font-heading font-bold mb-4">Pagamento</h2>
            <PaymentSelector selected={paymentMethod} onChange={setPaymentMethod} />
            {paymentMethod === 'boleto' && (
              <div className="mt-3">
                <Label>CPF</Label>
                <Input name="cpf" placeholder="000.000.000-00" required className="bg-[#0a0a0f] border-[#1e1e2e]" />
              </div>
            )}
            {paymentMethod === 'credit_card' && (
              <p className="mt-3 text-sm text-[#94a3b8] bg-[#0f0f1a] border border-[#1e1e2e] rounded p-3">
                A tokenização do cartão via SDK do Mercado Pago será implementada no formulário de cartão. Por enquanto, use PIX ou Boleto para testar.
              </p>
            )}
          </div>

          <Button type="submit" disabled={loading} className="w-full bg-[#7c3aed] hover:bg-[#6d28d9]">
            {loading ? 'Processando...' : 'Confirmar Pedido'}
          </Button>
        </form>

        <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-6 space-y-4 h-fit">
          <h2 className="font-heading font-bold">Resumo do Pedido</h2>
          {items.map((item) => (
            <div key={`${item.productId}-${item.size}-${item.color}`} className="flex justify-between text-sm text-[#94a3b8]">
              <span className="truncate max-w-[200px]">{item.name} × {item.quantity}</span>
              <span>{formatPrice(item.price * item.quantity)}</span>
            </div>
          ))}
          <Separator className="bg-[#1e1e2e]" />
          <div className="flex justify-between text-sm">
            <span className="text-[#94a3b8]">Subtotal</span>
            <span>{formatPrice(total)}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-[#94a3b8]">Frete</span>
            <span>{shippingCost !== null ? (shippingCost === 0 ? 'Grátis' : formatPrice(shippingCost)) : '—'}</span>
          </div>
          <Separator className="bg-[#1e1e2e]" />
          <div className="flex justify-between font-heading font-bold">
            <span>Total</span>
            <span className="text-[#7c3aed]">{formatPrice(total + (shippingCost ?? 0))}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Commit**

```bash
git add src/components/checkout/ src/app/'(store)'/checkout/
git commit -m "feat: add checkout page with PIX and Boleto support"
git push
```

---

### Task 19: User Account Pages

**Files:**
- Create: `src/hooks/useWishlist.ts`
- Create: `src/app/(store)/conta/layout.tsx`
- Create: `src/app/(store)/conta/pedidos/page.tsx`
- Create: `src/app/(store)/conta/perfil/page.tsx`
- Create: `src/app/(store)/conta/wishlist/page.tsx`

- [ ] **Step 1: Create `src/app/(store)/conta/layout.tsx`**

```tsx
import Link from 'next/link'
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'

const NAV = [
  { href: '/conta/pedidos', label: 'Meus Pedidos' },
  { href: '/conta/perfil', label: 'Perfil' },
  { href: '/conta/wishlist', label: 'Wishlist' },
]

export default async function ContaLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session) redirect('/login')

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <aside className="md:w-48 shrink-0">
          <h2 className="font-heading font-bold mb-4 text-lg">Minha Conta</h2>
          <nav className="space-y-1">
            {NAV.map(({ href, label }) => (
              <Link
                key={href}
                href={href}
                className="block px-3 py-2 rounded text-sm text-[#94a3b8] hover:text-white hover:bg-[#0f0f1a] transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <div className="flex-1">{children}</div>
      </div>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/app/(store)/conta/pedidos/page.tsx`**

```tsx
import { auth } from '@/lib/auth'
import { getUserOrders } from '@/services/orderService'
import { formatPrice } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const STATUS_LABELS: Record<string, string> = {
  pending: 'Aguardando pagamento',
  paid: 'Pago',
  processing: 'Em processamento',
  shipped: 'Enviado',
  delivered: 'Entregue',
  cancelled: 'Cancelado',
  refunded: 'Reembolsado',
}

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  paid: 'bg-green-500/20 text-green-400',
  processing: 'bg-blue-500/20 text-blue-400',
  shipped: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-[#4ade80]/20 text-[#4ade80]',
  cancelled: 'bg-red-500/20 text-red-400',
  refunded: 'bg-gray-500/20 text-gray-400',
}

export default async function PedidosPage() {
  const session = await auth()
  const { orders } = await getUserOrders(session!.user.id)

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold mb-6">Meus Pedidos</h1>
      {orders.length === 0 ? (
        <p className="text-[#94a3b8]">Você ainda não fez nenhum pedido.</p>
      ) : (
        <div className="space-y-4">
          {orders.map((order: any) => (
            <div key={order._id} className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-4">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <span className="text-xs text-[#94a3b8] font-mono">#{String(order._id).slice(-8).toUpperCase()}</span>
                <Badge className={STATUS_COLORS[order.status] ?? ''}>{STATUS_LABELS[order.status] ?? order.status}</Badge>
              </div>
              <div className="space-y-1 mb-3">
                {order.items.map((item: any, i: number) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-[#94a3b8]">{item.name} × {item.quantity} ({item.size})</span>
                    <span>{formatPrice(item.price * item.quantity)}</span>
                  </div>
                ))}
              </div>
              <div className="flex justify-between font-heading font-bold border-t border-[#1e1e2e] pt-2">
                <span>Total</span>
                <span className="text-[#7c3aed]">{formatPrice(order.total)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 3: Create `src/app/(store)/conta/perfil/page.tsx`**

```tsx
'use client'
import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function PerfilPage() {
  const { data: session, update } = useSession()
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!session) return
    setLoading(true)
    const form = new FormData(e.currentTarget)

    const res = await fetch(`/api/users/${session.user.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: form.get('name') }),
    })

    setLoading(false)
    if (res.ok) {
      await update({ name: form.get('name') })
      toast.success('Perfil atualizado!')
    } else {
      toast.error('Erro ao atualizar perfil')
    }
  }

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold mb-6">Meu Perfil</h1>
      <form onSubmit={handleSubmit} className="max-w-sm space-y-4">
        <div>
          <Label>Nome</Label>
          <Input
            name="name"
            defaultValue={session?.user.name ?? ''}
            required
            className="bg-[#0a0a0f] border-[#1e1e2e]"
          />
        </div>
        <div>
          <Label>Email</Label>
          <Input value={session?.user.email ?? ''} disabled className="bg-[#0a0a0f] border-[#1e1e2e] opacity-50" />
        </div>
        <Button type="submit" disabled={loading} className="bg-[#7c3aed] hover:bg-[#6d28d9]">
          {loading ? 'Salvando...' : 'Salvar'}
        </Button>
      </form>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/app/(store)/conta/wishlist/page.tsx`**

```tsx
import { auth } from '@/lib/auth'
import { getUserById } from '@/services/userService'
import { ProductCard } from '@/components/product/ProductCard'

export default async function WishlistPage() {
  const session = await auth()
  const user = await getUserById(session!.user.id) as any

  const wishlist = user?.wishlist ?? []

  return (
    <div>
      <h1 className="font-heading text-2xl font-bold mb-6">Wishlist</h1>
      {wishlist.length === 0 ? (
        <p className="text-[#94a3b8]">Sua wishlist está vazia.</p>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {wishlist.map((product: any) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  )
}
```

- [ ] **Step 5: Commit**

```bash
git add src/app/'(store)'/conta/ src/hooks/useWishlist.ts
git commit -m "feat: add user account pages (orders, profile, wishlist)"
git push
```

---

### Task 20: Admin Panel

**Files:**
- Create: `src/components/admin/MetricCard.tsx`
- Create: `src/components/admin/AdminTable.tsx`
- Create: `src/components/admin/ProductForm.tsx`
- Create: `src/app/admin/layout.tsx`
- Create: `src/app/admin/page.tsx`
- Create: `src/app/admin/produtos/page.tsx`
- Create: `src/app/admin/pedidos/page.tsx`
- Create: `src/app/admin/usuarios/page.tsx`

- [ ] **Step 1: Create `src/app/admin/layout.tsx`**

```tsx
import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/produtos', label: 'Produtos' },
  { href: '/admin/pedidos', label: 'Pedidos' },
  { href: '/admin/usuarios', label: 'Usuários' },
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if (!session || session.user.role !== 'admin') redirect('/')

  return (
    <div className="min-h-screen flex">
      <aside className="w-56 bg-[#0f0f1a] border-r border-[#1e1e2e] p-6 shrink-0">
        <h2 className="font-heading font-bold text-[#7c3aed] mb-6">ADMIN</h2>
        <nav className="space-y-1">
          {NAV.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              className="block px-3 py-2 rounded text-sm text-[#94a3b8] hover:text-white hover:bg-[#1e1e2e] transition-colors"
            >
              {label}
            </Link>
          ))}
        </nav>
      </aside>
      <main className="flex-1 p-8">{children}</main>
    </div>
  )
}
```

- [ ] **Step 2: Create `src/components/admin/MetricCard.tsx`**

```tsx
interface Props {
  label: string
  value: string | number
  sub?: string
  color?: string
}

export function MetricCard({ label, value, sub, color = 'text-[#7c3aed]' }: Props) {
  return (
    <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-5">
      <p className="text-[#94a3b8] text-sm">{label}</p>
      <p className={`font-heading text-3xl font-bold mt-1 ${color}`}>{value}</p>
      {sub && <p className="text-xs text-[#94a3b8] mt-1">{sub}</p>}
    </div>
  )
}
```

- [ ] **Step 3: Create `src/app/admin/page.tsx`**

```tsx
import { connectDB } from '@/lib/db'
import { OrderModel } from '@/models/Order'
import { ProductModel } from '@/models/Product'
import { UserModel } from '@/models/User'
import { MetricCard } from '@/components/admin/MetricCard'
import { formatPrice } from '@/lib/utils'

async function getMetrics() {
  await connectDB()
  const [totalOrders, totalRevenue, totalProducts, totalUsers, recentOrders] = await Promise.all([
    OrderModel.countDocuments(),
    OrderModel.aggregate([
      { $match: { status: { $in: ['paid', 'processing', 'shipped', 'delivered'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    ProductModel.countDocuments({ active: true }),
    UserModel.countDocuments({ role: 'customer' }),
    OrderModel.find().sort({ createdAt: -1 }).limit(5).populate('user', 'name email').select('total status createdAt user').lean(),
  ])

  return {
    totalOrders,
    revenue: totalRevenue[0]?.total ?? 0,
    totalProducts,
    totalUsers,
    recentOrders,
  }
}

export default async function AdminDashboard() {
  const { totalOrders, revenue, totalProducts, totalUsers, recentOrders } = await getMetrics()

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold mb-8">Dashboard</h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <MetricCard label="Receita Total" value={formatPrice(revenue)} color="text-[#4ade80]" />
        <MetricCard label="Pedidos" value={totalOrders} color="text-[#7c3aed]" />
        <MetricCard label="Produtos Ativos" value={totalProducts} color="text-[#06b6d4]" />
        <MetricCard label="Clientes" value={totalUsers} color="text-white" />
      </div>

      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded p-6">
        <h2 className="font-heading font-bold mb-4">Pedidos Recentes</h2>
        <div className="space-y-3">
          {recentOrders.map((order: any) => (
            <div key={order._id} className="flex items-center justify-between text-sm">
              <div>
                <span className="font-mono text-xs text-[#94a3b8]">#{String(order._id).slice(-8).toUpperCase()}</span>
                <span className="ml-3 text-[#94a3b8]">{(order.user as any)?.name ?? '—'}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-[#7c3aed] font-heading font-bold">{formatPrice(order.total)}</span>
                <span className="text-xs text-[#94a3b8] capitalize">{order.status}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Create `src/app/admin/produtos/page.tsx`**

```tsx
import Link from 'next/link'
import { listProducts } from '@/services/productService'
import { formatPrice } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default async function AdminProdutosPage() {
  const { products } = await listProducts({ limit: 50 })

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="font-heading text-3xl font-bold">Produtos</h1>
        <Button className="bg-[#7c3aed] hover:bg-[#6d28d9]">+ Novo Produto</Button>
      </div>

      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e1e2e] text-[#94a3b8] text-left">
              <th className="px-4 py-3">Produto</th>
              <th className="px-4 py-3">Preço</th>
              <th className="px-4 py-3">Estoque</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Ações</th>
            </tr>
          </thead>
          <tbody>
            {products.map((p: any) => {
              const totalStock = p.variants.reduce((s: number, v: any) => s + v.stock, 0)
              return (
                <tr key={p._id} className="border-b border-[#1e1e2e] hover:bg-[#1e1e2e]/30 transition-colors">
                  <td className="px-4 py-3 font-medium">{p.name}</td>
                  <td className="px-4 py-3 text-[#7c3aed] font-heading">{formatPrice(p.price)}</td>
                  <td className="px-4 py-3 text-[#94a3b8]">{totalStock}</td>
                  <td className="px-4 py-3">
                    <Badge className={p.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}>
                      {p.active ? 'Ativo' : 'Inativo'}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/produtos/${p.slug}`} className="text-[#94a3b8] hover:text-[#7c3aed] text-xs mr-3">
                      Ver
                    </Link>
                    <button className="text-[#94a3b8] hover:text-white text-xs mr-3">Editar</button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 5: Create `src/app/admin/pedidos/page.tsx`**

```tsx
import { listAllOrders } from '@/services/orderService'
import { formatPrice } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400',
  paid: 'bg-green-500/20 text-green-400',
  processing: 'bg-blue-500/20 text-blue-400',
  shipped: 'bg-cyan-500/20 text-cyan-400',
  delivered: 'bg-[#4ade80]/20 text-[#4ade80]',
  cancelled: 'bg-red-500/20 text-red-400',
  refunded: 'bg-gray-500/20 text-gray-400',
}

export default async function AdminPedidosPage() {
  const { orders } = await listAllOrders(1, 50)

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold mb-6">Pedidos</h1>
      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e1e2e] text-[#94a3b8] text-left">
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Pagamento</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Data</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order: any) => (
              <tr key={order._id} className="border-b border-[#1e1e2e] hover:bg-[#1e1e2e]/30 transition-colors">
                <td className="px-4 py-3 font-mono text-xs text-[#94a3b8]">#{String(order._id).slice(-8).toUpperCase()}</td>
                <td className="px-4 py-3">{order.user?.name ?? '—'}</td>
                <td className="px-4 py-3 text-[#7c3aed] font-heading font-bold">{formatPrice(order.total)}</td>
                <td className="px-4 py-3 text-[#94a3b8] capitalize">{order.payment?.method ?? '—'}</td>
                <td className="px-4 py-3">
                  <Badge className={STATUS_COLORS[order.status] ?? ''}>{order.status}</Badge>
                </td>
                <td className="px-4 py-3 text-[#94a3b8] text-xs">
                  {new Date(order.createdAt).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 6: Create `src/app/admin/usuarios/page.tsx`**

```tsx
import { listUsers } from '@/services/userService'
import { Badge } from '@/components/ui/badge'

export default async function AdminUsuariosPage() {
  const { users } = await listUsers()

  return (
    <div>
      <h1 className="font-heading text-3xl font-bold mb-6">Usuários</h1>
      <div className="bg-[#0f0f1a] border border-[#1e1e2e] rounded overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-[#1e1e2e] text-[#94a3b8] text-left">
              <th className="px-4 py-3">Nome</th>
              <th className="px-4 py-3">Email</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Cadastro</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user: any) => (
              <tr key={user._id} className="border-b border-[#1e1e2e] hover:bg-[#1e1e2e]/30 transition-colors">
                <td className="px-4 py-3">{user.name}</td>
                <td className="px-4 py-3 text-[#94a3b8]">{user.email}</td>
                <td className="px-4 py-3">
                  <Badge className={user.role === 'admin' ? 'bg-[#7c3aed]/20 text-[#7c3aed]' : 'bg-[#1e1e2e] text-[#94a3b8]'}>
                    {user.role}
                  </Badge>
                </td>
                <td className="px-4 py-3 text-[#94a3b8] text-xs">
                  {new Date(user.createdAt).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
```

- [ ] **Step 7: Final commit**

```bash
git add src/components/admin/ src/app/admin/
git commit -m "feat: add admin panel with dashboard, products, orders and users"
git push
```

---

## Execution Checklist

After all tasks, verify:

- [ ] `docker-compose up -d mongo && npm run seed` completes without errors
- [ ] `npm run dev` starts without TypeScript errors
- [ ] `http://localhost:3000` shows home page with 8 featured products
- [ ] `http://localhost:3000/produtos` shows catalog with filters
- [ ] `http://localhost:3000/login` — login com `admin@streetwear.shop` / `Admin@123`
- [ ] `http://localhost:3000/admin` — dashboard com métricas
- [ ] Adicionar produto ao carrinho e ver badge no header
- [ ] Checkout com PIX gera QR Code

---

## Troubleshooting

**`NEXTAUTH_SECRET` não definido:** Gere com `node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"` e adicione ao `.env.local`

**MongoDB connection error:** Certifique que `docker-compose up -d mongo` está rodando e `MONGODB_URI=mongodb://localhost:27017/streetwear-shop` no `.env.local`

**`next-auth` import errors:** NextAuth v5 usa `import { ... } from 'next-auth'` — verifique se não há imports do v4

**Seed falha com "already registered":** Rode `npm run seed` — o script chama `deleteMany` antes de criar

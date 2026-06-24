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

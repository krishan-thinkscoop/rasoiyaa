import mongoose, { Schema } from 'mongoose';

const optionSchema = new Schema({ name: String, values: [String] }, { _id: false });
const variantSchema = new Schema({ title: String, sku: String, price: Number, stock: Number, options: Schema.Types.Mixed }, { _id: true });

const productSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  subtitle: String,
  description: String,
  price: { type: Number, required: true, min: 0 },
  compareAt: { type: Number, min: 0 },
  image: String,
  images: [String],
  category: { type: String, index: true },
  collections: [{ type: String, index: true }],
  flavors: [{ type: String, index: true }],
  features: [String],
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 0 },
  available: { type: Boolean, default: true },
  options: [optionSchema],
  variants: [variantSchema]
}, { timestamps: true });

const refreshSchema = new Schema({ tokenHash: String, expiresAt: Date, usedAt: Date }, { _id: false });
const savedAddressSchema = new Schema({
  fullName: String, phone: String, line1: String, line2: String, city: String,
  state: String, pincode: String, country: { type: String, default: 'India' }
}, { _id: false });
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  googleId: { type: String, sparse: true, unique: true },
  role: { type: String, enum: ['customer', 'admin', 'superadmin'], default: 'customer' },
  phone: { type: String, default: '' },
  defaultAddress: savedAddressSchema,
  favourites: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  notificationPreferences: {
    orderUpdates: { type: Boolean, default: true },
    offers: { type: Boolean, default: true }
  },
  refreshTokens: [refreshSchema]
}, { timestamps: true });

const lineSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  title: String, image: String, variantTitle: String, price: Number, quantity: Number
}, { _id: false });
const addressSchema = new Schema({
  fullName: String, phone: String, line1: String, line2: String, city: String,
  state: String, pincode: String, country: { type: String, default: 'India' }
}, { _id: false });
const orderSchema = new Schema({
  orderNumber: { type: String, unique: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  email: { type: String, lowercase: true },
  lines: [lineSchema], address: addressSchema,
  subtotal: Number, discount: Number, shipping: Number, total: Number,
  paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
  status: { type: String, enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'placed' }
}, { timestamps: true });

const subscriberSchema = new Schema({ email: { type: String, unique: true, lowercase: true }, subscribedAt: { type: Date, default: Date.now } });
const reviewSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  rating: { type: Number, required: true, min: 1, max: 5 },
  title: { type: String, required: true, trim: true },
  body: { type: String, required: true, trim: true },
  verifiedPurchase: { type: Boolean, default: true }
}, { timestamps: true });
reviewSchema.index({ product: 1, user: 1 }, { unique: true });
const supportRequestSchema = new Schema({
  order: { type: Schema.Types.ObjectId, ref: 'Order', required: true, index: true },
  orderNumber: { type: String, required: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true, lowercase: true },
  category: { type: String, enum: ['order_status', 'damaged', 'incorrect', 'return', 'other'], required: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open', index: true },
  response: { type: String, default: '', trim: true }
}, { timestamps: true });
const settingsSchema = new Schema({
  key: { type: String, unique: true, default: 'storefront' },
  announcement: { type: String, default: 'Buy 2 Products get 10% off · Free Shipping above ₹500 · COD available' },
  heroEyebrow: { type: String, default: 'Nani ke haathon se bane' },
  heroTitle: { type: String, default: 'ACHAR · LADOO · MASALE' },
  heroSubtitle: { type: String, default: 'Shuddh swaad wala · bina koi milawat ke' },
  storyTitle: { type: String, default: 'Legacy in a Jar — Handcrafted Traditions, One Bite at a Time!' },
  storyBody: { type: String, default: 'The comforting taste of childhood memories, brought back through small-batch family recipes.' },
  supportPhone: { type: String, default: '+91-9971405181' },
  supportEmail: { type: String, default: 'hello@rasoiyaa.in' },
  address: { type: String, default: 'Ghaziabad, Uttar Pradesh, India' },
  freeShippingThreshold: { type: Number, default: 500, min: 0 },
  shippingFee: { type: Number, default: 60, min: 0 },
  discountTwo: { type: Number, default: 10, min: 0, max: 100 },
  discountThree: { type: Number, default: 15, min: 0, max: 100 },
  codMinimum: { type: Number, default: 0, min: 0 },
  storeEnabled: { type: Boolean, default: true },
  maintenanceMessage: { type: String, default: 'Our kitchen is taking a short break. Please visit again soon.' }
}, { timestamps: true });

export const Product = mongoose.model('Product', productSchema);
export const User = mongoose.model('User', userSchema);
export const Order = mongoose.model('Order', orderSchema);
export const Subscriber = mongoose.model('Subscriber', subscriberSchema);
export const Review = mongoose.model('Review', reviewSchema);
export const SupportRequest = mongoose.model('SupportRequest', supportRequestSchema);
export const StoreSettings = mongoose.model('StoreSettings', settingsSchema);

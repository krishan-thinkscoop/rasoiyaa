import mongoose, { Schema } from 'mongoose';

const optionSchema = new Schema({ name: String, values: [String] }, { _id: false });
const variantSchema = new Schema({
  title: String, sku: String, price: Number, compareAt: Number, stock: Number,
  netQuantity: String, weightGrams: Number, options: Schema.Types.Mixed
}, { _id: true });

const productSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, index: true },
  hindiName: String,
  englishName: String,
  subtitle: String,
  description: String,
  story: String,
  taste: [new Schema({ label: String, level: Number }, { _id: false })],
  pairings: [String],
  serving: String,
  price: { type: Number, required: true, min: 0 },
  compareAt: { type: Number, min: 0 },
  image: String,
  images: [String],
  category: { type: String, index: true },
  collections: [{ type: String, index: true }],
  flavors: [{ type: String, index: true }],
  features: [String],
  ingredients: [String],
  allergens: [String],
  vegetarian: { type: Boolean, default: true },
  storageInstructions: String,
  shelfLife: String,
  preparationTime: String,
  manufacturer: String,
  fssaiLicense: String,
  shippingNotes: String,
  returnPolicy: String,
  rating: { type: Number, default: 0 },
  reviewsCount: { type: Number, default: 0 },
  popularity: { type: Number, default: 0 },
  managedBy: { type: String, enum: ['seed', 'admin'], default: 'admin' },
  /** True once staff edit the product's content, so the seed stops overwriting it. */
  adminEdited: { type: Boolean, default: false },
  available: { type: Boolean, default: true },
  options: [optionSchema],
  variants: [variantSchema]
}, { timestamps: true });

const refreshSchema = new Schema({ tokenHash: String, expiresAt: Date, usedAt: Date }, { _id: false });
const savedCartLineSchema = new Schema({product:{type:Schema.Types.ObjectId,ref:'Product',required:true},variantTitle:{type:String,required:true},quantity:{type:Number,min:1,max:20,required:true}},{_id:false});
const savedAddressSchema = new Schema({
  label: { type: String, default: 'Home', trim: true },
  isDefault: { type: Boolean, default: false },
  fullName: String, phone: String, line1: String, line2: String, city: String,
  state: String, pincode: String, country: { type: String, default: 'India' }
}, { _id: true });
const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  passwordHash: { type: String, select: false },
  googleId: { type: String, sparse: true, unique: true },
  role: { type: String, enum: ['customer', 'admin', 'superadmin'], default: 'customer' },
  emailVerified: { type: Boolean, default: false },
  phone: { type: String, default: '' },
  defaultAddress: savedAddressSchema,
  addresses: { type: [savedAddressSchema], default: [] },
  favourites: [{ type: Schema.Types.ObjectId, ref: 'Product' }],
  notificationPreferences: {
    orderUpdates: { type: Boolean, default: true },
    offers: { type: Boolean, default: false }
  },
  savedCart: { lines: {type:[savedCartLineSchema],default:[]}, updatedAt: Date },
  mfaEnabled: { type: Boolean, default: false },
  mfaSecret: { type: String, select: false },
  mfaPendingSecret: { type: String, select: false },
  refreshTokens: [refreshSchema]
}, { timestamps: true });

const lineSchema = new Schema({
  product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
  variantId: Schema.Types.ObjectId, sku: String,
  title: String, slug: String, image: String, variantTitle: String, price: Number, quantity: Number
}, { _id: false });
const addressSchema = new Schema({
  fullName: String, phone: String, line1: String, line2: String, city: String,
  state: String, pincode: String, country: { type: String, default: 'India' }
}, { _id: false });
const statusEventSchema = new Schema({
  status: { type: String, enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'], required: true },
  at: { type: Date, default: Date.now, required: true },
  note: { type: String, default: '' }
}, { _id: false });
const orderSchema = new Schema({
  orderNumber: { type: String, unique: true, index: true },
  /** Random id the browser makes once per checkout visit. Unique, so a repeated submit cannot create a second order. */
  clientRequestId: { type: String, index: { unique: true, sparse: true } },
  user: { type: Schema.Types.ObjectId, ref: 'User' },
  email: { type: String, lowercase: true },
  lines: [lineSchema], address: addressSchema,
  subtotal: Number, discount: Number, shipping: Number, total: Number,
  subtotalPaise: Number, discountPaise: Number, shippingPaise: Number, totalPaise: Number,
  deliveryPolicyVersion: { type: String, default: 'standard-v1-999' },
  paymentMethod: { type: String, enum: ['cod'], default: 'cod' },
  status: { type: String, enum: ['placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled'], default: 'placed' },
  statusHistory: { type: [statusEventSchema], default: [] },
  courierName: { type: String, default: '' },
  trackingNumber: { type: String, default: '' },
  trackingUrl: { type: String, default: '' },
  expectedDelivery: Date,
  /** What the customer asked for at checkout (for example less spicy, gift, call before delivery). Shown to staff and on the packing slip. */
  customerNote: { type: String, default: '', maxlength: 300 },
  staffNote: { type: String, default: '' },
  codStatus: { type: String, enum: ['pending', 'collected', 'reconciled'], default: 'pending' }
}, { timestamps: true });

const subscriberSchema = new Schema({ email: { type: String, unique: true, lowercase: true }, subscribedAt: { type: Date, default: Date.now } });
const passwordResetSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  usedAt: Date
}, { timestamps: true });
const emailVerificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  tokenHash: { type: String, required: true, unique: true },
  expiresAt: { type: Date, required: true, index: { expires: 0 } },
  usedAt: Date
}, { timestamps: true });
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
  ticketNumber: { type: String, unique: true, sparse: true, index: true },
  order: { type: Schema.Types.ObjectId, ref: 'Order', index: true },
  orderNumber: { type: String, default: 'General enquiry' },
  user: { type: Schema.Types.ObjectId, ref: 'User', index: true },
  customerName: { type: String, required: true },
  customerEmail: { type: String, required: true, lowercase: true },
  customerPhone: { type: String, default: '' },
  category: { type: String, enum: ['order_status', 'damaged', 'incorrect', 'return', 'ingredient', 'privacy_access', 'data_correction', 'account_deletion', 'grievance', 'other'], required: true },
  message: { type: String, required: true, trim: true },
  status: { type: String, enum: ['open', 'in_progress', 'resolved'], default: 'open', index: true },
  response: { type: String, default: '', trim: true }
}, { timestamps: true });
const auditLogSchema = new Schema({
  actor: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  actorRole: { type: String, required: true },
  action: { type: String, required: true, index: true },
  entity: { type: String, required: true, index: true },
  entityId: { type: String, required: true, index: true },
  before: Schema.Types.Mixed,
  after: Schema.Types.Mixed,
  ip: String,
  userAgent: String
}, { timestamps: true });
const settingsSchema = new Schema({
  key: { type: String, unique: true, default: 'storefront' },
  announcement: { type: String, default: 'Buy 2 products, get 10% off · Free standard delivery at ₹999 · Pay cash on delivery' },
  heroEyebrow: { type: String, default: 'घर की खुशबू · बचपन का स्वाद' },
  heroTitle: { type: String, default: 'The taste you remember. Ab har table par.' },
  heroSubtitle: { type: String, default: 'Small-batch achaar, chutney, ghee aur ladoos. Family recipes se, dil se banaye. Bas dabba kholo, aur ghar thoda paas aa jaaye.' },
  storyTitle: { type: String, default: 'Food is how our family remembers, and how we stay close.' },
  storyBody: { type: String, default: 'The comforting taste of childhood memories, brought back through small-batch family recipes.' },
  supportPhone: { type: String, default: '+91-9971405181' },
  supportEmail: { type: String, default: 'hello@gharkeswaad.in' },
  /** Optional. Ten-digit number customers can message on WhatsApp. Blank hides every WhatsApp link. */
  whatsappNumber: { type: String, default: '' },
  address: { type: String, default: 'Ghaziabad, Uttar Pradesh, India' },
  freeShippingThreshold: { type: Number, default: 999, min: 0 },
  shippingFee: { type: Number, default: 100, min: 0 },
  discountTwo: { type: Number, default: 10, min: 0, max: 100 },
  discountThree: { type: Number, default: 15, min: 0, max: 100 },
  codMinimum: { type: Number, default: 0, min: 0 },
  /** Seed products that staff deleted. The seed must not bring them back. */
  retiredSeedSlugs: { type: [String], default: [] },
  serviceablePincodePrefixes: { type: String, default: '160001,160002,160003,160004,160009,160011,160012,160014,160015,160017,160018,160019,160020,160022,160023,160025,160026,160030,160036,160047,160055,160059,160062,160063,160064,160065,160066,160067,160068,160069,160070,160071,160074,160101,160103,160104,134102,134107,134109,134112,134113,134114,134115,134116,134117,134118,140201,140301,140306,140307,140308,140506,140507,140603,140604' },
  blockedPincodes: { type: String, default: '' },
  deliveryEstimateMinDays: { type: Number, default: 3, min: 1, max: 30 },
  deliveryEstimateMaxDays: { type: Number, default: 7, min: 1, max: 45 },
  storeEnabled: { type: Boolean, default: true },
  maintenanceMessage: { type: String, default: 'Our kitchen is taking a short break. Please visit again soon.' }
}, { timestamps: true });

export const Product = mongoose.model('Product', productSchema);
export const User = mongoose.model('User', userSchema);
export const Order = mongoose.model('Order', orderSchema);
export const Subscriber = mongoose.model('Subscriber', subscriberSchema);
export const PasswordReset = mongoose.model('PasswordReset', passwordResetSchema);
export const EmailVerification = mongoose.model('EmailVerification', emailVerificationSchema);
export const Review = mongoose.model('Review', reviewSchema);
export const SupportRequest = mongoose.model('SupportRequest', supportRequestSchema);
export const AuditLog = mongoose.model('AuditLog', auditLogSchema);
export const StoreSettings = mongoose.model('StoreSettings', settingsSchema);

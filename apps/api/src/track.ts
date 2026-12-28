import { z } from 'zod';

/** What a guest must supply to look up an order: its number and the phone used at checkout. */
export const trackRequestSchema = z.object({
  orderNumber: z.string().trim().toUpperCase().regex(/^GKS\d{6,14}$/, 'Order numbers look like GKS123456789'),
  phone: z.string().trim().transform(value => value.replace(/\D/g, '').slice(-10)).pipe(z.string().regex(/^[6-9]\d{9}$/, 'Enter the 10-digit mobile number used for the order')),
});

type StatusEvent = { status: string; at: Date | string; note?: string | null };
type TrackableOrder = {
  orderNumber?: string | null; status?: string | null; createdAt?: Date | string;
  total?: number | null; paymentMethod?: string | null;
  courierName?: string | null; trackingNumber?: string | null; trackingUrl?: string | null; expectedDelivery?: Date | string | null;
  statusHistory?: StatusEvent[] | null;
  lines?: { title?: string | null; variantTitle?: string | null; quantity?: number | null; image?: string | null }[] | null;
  address?: { phone?: string | null; city?: string | null; pincode?: string | null } | null;
};

export const phonesMatch = (stored: string | null | undefined, supplied: string) => (stored ?? '').replace(/\D/g, '').slice(-10) === supplied;

/**
 * The public view of an order. It deliberately leaves out the name, street
 * address, email and staff notes, because anyone holding an order number and
 * phone number can see it.
 */
export function toTrackedOrder(order: TrackableOrder) {
  const safeUrl = typeof order.trackingUrl === 'string' && /^https?:\/\//i.test(order.trackingUrl) ? order.trackingUrl : '';
  return {
    orderNumber: order.orderNumber ?? '',
    status: order.status ?? 'placed',
    placedAt: order.createdAt ?? null,
    total: order.total ?? 0,
    paymentMethod: order.paymentMethod ?? 'cod',
    courierName: order.courierName ?? '',
    trackingNumber: order.trackingNumber ?? '',
    trackingUrl: safeUrl,
    expectedDelivery: order.expectedDelivery ?? null,
    deliveryArea: [order.address?.city, order.address?.pincode].filter(Boolean).join(' '),
    history: (order.statusHistory ?? []).map(event => ({ status: event.status, at: event.at })),
    items: (order.lines ?? []).map(line => ({ title: line.title ?? '', variantTitle: line.variantTitle ?? '', quantity: line.quantity ?? 1, image: line.image ?? '' })),
  };
}

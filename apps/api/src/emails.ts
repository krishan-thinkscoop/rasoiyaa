/**
 * Transactional email templates. Pure functions so they can be tested without
 * a mail provider. Every customer-supplied value is HTML-escaped.
 */
export const escapeHtml = (value: unknown) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const rupees = (value: number | null | undefined) => `₹${Number(value ?? 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

type EmailOrder = {
  orderNumber?: string | null; total?: number | null; subtotal?: number | null; discount?: number | null; shipping?: number | null;
  status?: string | null; courierName?: string | null; trackingNumber?: string | null; trackingUrl?: string | null; expectedDelivery?: Date | string | null;
  lines?: { title?: string | null; variantTitle?: string | null; quantity?: number | null; price?: number | null }[] | null;
  address?: { fullName?: string | null; phone?: string | null; line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; pincode?: string | null } | null;
  email?: string | null; customerNote?: string | null;
};

const noteBlock = (order: EmailOrder, label: string) => order.customerNote ? `<p style="background:#fbf3e4;border-left:3px solid #c98a12;padding:10px 12px;margin:14px 0"><b>${label}</b><br>${escapeHtml(order.customerNote)}</p>` : '';
export type Email = { subject: string; html: string };

const shell = (heading: string, body: string) => `<div style="font-family:Arial,Helvetica,sans-serif;max-width:560px;margin:0 auto;color:#2a1a14;line-height:1.6"><p style="font-size:13px;letter-spacing:2px;color:#7a1628;margin:0 0 8px">GHAR KE SWAAD</p><h1 style="font-size:24px;margin:0 0 16px;color:#3b0d18">${heading}</h1>${body}<p style="font-size:13px;color:#7b6e66;margin-top:28px;border-top:1px solid #eadfd3;padding-top:14px">Questions? Reply to this email or call +91-9971405181, Monday to Saturday, 10 AM to 6 PM.</p></div>`;

const itemsTable = (order: EmailOrder) => `<table style="width:100%;border-collapse:collapse;margin:14px 0">${(order.lines ?? []).map(line => `<tr><td style="padding:7px 0;border-bottom:1px solid #eadfd3">${escapeHtml(line.title)}<br><span style="color:#7b6e66;font-size:13px">${escapeHtml(line.variantTitle)} · Qty ${escapeHtml(line.quantity ?? 1)}</span></td><td style="padding:7px 0;border-bottom:1px solid #eadfd3;text-align:right;white-space:nowrap">${rupees(Number(line.price ?? 0) * Number(line.quantity ?? 1))}</td></tr>`).join('')}</table>`;

const addressBlock = (order: EmailOrder) => [order.address?.fullName, order.address?.line1, order.address?.line2, [order.address?.city, order.address?.state, order.address?.pincode].filter(Boolean).join(', ')].filter(Boolean).map(escapeHtml).join('<br>');

const trackLink = (order: EmailOrder, appUrl: string) => `${appUrl.replace(/\/$/, '')}/track-order?order=${encodeURIComponent(order.orderNumber ?? '')}`;

/** Sent to the customer as soon as the order is placed. */
export function orderPlacedEmail(order: EmailOrder, appUrl: string): Email {
  const totals = [`Subtotal: ${rupees(order.subtotal)}`, Number(order.discount) > 0 ? `Saving: -${rupees(order.discount)}` : '', `Delivery: ${Number(order.shipping) > 0 ? rupees(order.shipping) : 'Free'}`].filter(Boolean).join('<br>');
  return {
    subject: `Order ${order.orderNumber} received · Ghar ke Swaad`,
    html: shell('Thank you for your order', `<p>Namaste ${escapeHtml(order.address?.fullName)},</p><p>We have received order <b>${escapeHtml(order.orderNumber)}</b>. Our kitchen will confirm it shortly and your food is prepared after you order.</p>${itemsTable(order)}<p style="margin:0">${totals}</p><p style="font-size:17px"><b>To pay in cash on delivery: ${rupees(order.total)}</b></p>${noteBlock(order, 'Your note to our kitchen')}<p><b>Delivering to</b><br>${addressBlock(order)}</p><p><a href="${escapeHtml(trackLink(order, appUrl))}" style="color:#7a1628">Track this order</a> with your order number and mobile number.</p>`),
  };
}

const STATUS_COPY: Record<string, { subject: string; heading: string; line: string }> = {
  confirmed: { subject: 'is confirmed', heading: 'Your order is confirmed', line: 'Our kitchen has confirmed your order and will start preparing it.' },
  packed: { subject: 'is packed', heading: 'Your order is packed', line: 'Your food has been made, sealed and packed. It will leave our kitchen soon.' },
  shipped: { subject: 'is on its way', heading: 'Your order is on its way', line: 'Your parcel has left our kitchen. Please keep the cash amount ready.' },
  delivered: { subject: 'was delivered', heading: 'Your order was delivered', line: 'We hope it tastes like home. If anything is damaged or wrong, tell us within 48 hours.' },
  cancelled: { subject: 'was cancelled', heading: 'Your order was cancelled', line: 'Nothing will be delivered and nothing is payable. If you did not expect this, please contact us.' },
};

/** Sent to the customer when staff move the order to a new status. Returns null for statuses that need no email. */
export function orderStatusEmail(order: EmailOrder, appUrl: string): Email | null {
  const copy = STATUS_COPY[order.status ?? ''];
  if (!copy) return null;
  const safeTracking = typeof order.trackingUrl === 'string' && /^https?:\/\//i.test(order.trackingUrl) ? order.trackingUrl : '';
  const courier = order.status === 'shipped' && order.courierName ? `<p><b>Delivery partner:</b> ${escapeHtml(order.courierName)}${order.trackingNumber ? ` · ${escapeHtml(order.trackingNumber)}` : ''}${safeTracking ? ` · <a href="${escapeHtml(safeTracking)}" style="color:#7a1628">Courier tracking</a>` : ''}</p>` : '';
  const due = order.status !== 'cancelled' && order.status !== 'delivered' ? `<p><b>To pay in cash on delivery:</b> ${rupees(order.total)}</p>` : '';
  return {
    subject: `Order ${order.orderNumber} ${copy.subject} · Ghar ke Swaad`,
    html: shell(copy.heading, `<p>Namaste ${escapeHtml(order.address?.fullName)},</p><p>${copy.line}</p>${courier}${due}<p><a href="${escapeHtml(trackLink(order, appUrl))}" style="color:#7a1628">See the latest status</a></p>`),
  };
}

/** Sent to the shop so a new order is never missed. */
export function newOrderAlertEmail(order: EmailOrder, appUrl: string): Email {
  return {
    subject: `New order ${order.orderNumber} · ${rupees(order.total)} COD`,
    html: shell('New order to confirm', `<p><b>${escapeHtml(order.orderNumber)}</b> · ${rupees(order.total)} cash on delivery</p>${itemsTable(order)}${noteBlock(order, 'Customer note')}<p><b>Deliver to</b><br>${addressBlock(order)}<br>Phone: ${escapeHtml(order.address?.phone)}<br>Email: ${escapeHtml(order.email)}</p><p><a href="${escapeHtml(`${appUrl.replace(/\/$/, '')}/admin`)}" style="color:#7a1628">Open the admin panel</a> to confirm it.</p>`),
  };
}

/** Sent to the shop when a customer cancels, so nobody prepares food for a cancelled order. */
export function orderCancelledAlertEmail(order: EmailOrder): Email {
  return {
    subject: `Cancelled by customer: ${order.orderNumber}`,
    html: shell('Order cancelled by the customer', `<p><b>${escapeHtml(order.orderNumber)}</b> · ${rupees(order.total)} was cancelled by the customer before preparation. Please do not prepare or pack it. Stock has been returned.</p>${itemsTable(order)}<p>${escapeHtml(order.address?.fullName)} · Phone: ${escapeHtml(order.address?.phone)}</p>`),
  };
}

/** Sent when staff answer a support request, so guests without an account still get the reply. */
export function supportReplyEmail(request: { ticketNumber?: string | null; customerName?: string | null; message?: string | null; response?: string | null; status?: string | null }): Email | null {
  if (!request.response?.trim()) return null;
  return {
    subject: `Reply to your request ${request.ticketNumber ?? ''} · Ghar ke Swaad`.replace(/\s+·/, ' ·'),
    html: shell('We have replied to your request', `<p>Namaste ${escapeHtml(request.customerName)},</p><p style="white-space:pre-line">${escapeHtml(request.response)}</p>${request.message ? `<p style="color:#7b6e66;font-size:13px;border-left:3px solid #eadfd3;padding-left:10px;white-space:pre-line">You wrote: ${escapeHtml(request.message)}</p>` : ''}<p>Reference: <b>${escapeHtml(request.ticketNumber)}</b>${request.status === 'resolved' ? ' · marked resolved' : ''}</p>`),
  };
}

const actionButton = (url: string, label: string) => `<p style="margin:22px 0"><a href="${escapeHtml(url)}" style="background:#7a1628;color:#ffffff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold;display:inline-block">${escapeHtml(label)}</a></p><p style="font-size:13px;color:#7b6e66">If the button does not open, copy this link into your browser:<br>${escapeHtml(url)}</p>`;

/** Asks a new customer to confirm their email address. */
export function verifyEmailEmail(name: string | null | undefined, url: string): Email {
  return { subject: 'Confirm your email for Ghar ke Swaad', html: shell('Please confirm your email', `<p>Namaste ${escapeHtml(name || 'ji')},</p><p>Thank you for joining Ghar ke Swaad. Please confirm that this email address is yours, so we can send your order updates to the right place.</p>${actionButton(url, 'Confirm my email')}<p>This link works for 24 hours.</p>`) };
}

/** Lets a customer choose a new password. */
export function passwordResetEmail(name: string | null | undefined, url: string): Email {
  return { subject: 'Reset your Ghar ke Swaad password', html: shell('Choose a new password', `<p>Namaste ${escapeHtml(name || 'ji')},</p><p>We received a request to reset the password for your account.</p>${actionButton(url, 'Choose a new password')}<p>This link works once and expires in 30 minutes. If you did not ask for this, you can ignore this email. Your password stays the same.</p>`) };
}

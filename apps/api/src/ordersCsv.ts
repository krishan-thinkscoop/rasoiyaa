/** The order export staff open in Excel or Google Sheets for packing, courier handover and COD reconciliation. */

type CsvOrder = {
  orderNumber?: string | null; createdAt?: Date | string | null; email?: string | null; status?: string | null; codStatus?: string | null;
  courierName?: string | null; trackingNumber?: string | null; expectedDelivery?: Date | string | null;
  customerNote?: string | null;
  subtotal?: number | null; discount?: number | null; shipping?: number | null; total?: number | null;
  address?: { fullName?: string | null; phone?: string | null; line1?: string | null; line2?: string | null; city?: string | null; state?: string | null; pincode?: string | null } | null;
  lines?: Array<{ title?: string | null; variantTitle?: string | null; quantity?: number | null }> | null;
};

const CASH_WORDS: Record<string, string> = { pending: 'Not collected yet', collected: 'Collected', reconciled: 'Collected and tallied' };
const statusWord = (status?: string | null) => status ? status[0]!.toUpperCase() + status.slice(1) : '';
const HEADER = ['Order', 'Placed on (IST)', 'Status', 'Cash payment', 'Customer name', 'Phone', 'Email', 'Address', 'City', 'State', 'PIN code', 'Items', 'Item count', 'Customer note', 'Subtotal', 'Discount', 'Delivery', 'Total to collect', 'Courier', 'Tracking number', 'Expected delivery'];

const istDate = (value: Date | string | null | undefined, withTime: boolean) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', year: 'numeric', ...(withTime ? { hour: '2-digit', minute: '2-digit', hour12: false } : {}) }).format(date).replace(',', '');
};

/**
 * Quotes a cell. Text that a spreadsheet would run as a formula (it starts with = + - @)
 * gets a leading apostrophe, because customers type the name and address fields.
 */
export const csvCell = (value: unknown) => {
  const text = typeof value === 'number' ? String(value) : String(value ?? '');
  const safe = typeof value !== 'number' && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replaceAll('"', '""')}"`;
};

export function ordersToCsv(orders: CsvOrder[]): string {
  const rows = orders.map(order => {
    const lines = order.lines ?? [];
    return [
      order.orderNumber, istDate(order.createdAt, true), statusWord(order.status), CASH_WORDS[order.codStatus || 'pending'] ?? order.codStatus,
      order.address?.fullName, order.address?.phone, order.email,
      [order.address?.line1, order.address?.line2].filter(Boolean).join(', '), order.address?.city, order.address?.state, order.address?.pincode,
      lines.map(line => `${line.quantity ?? 1} x ${line.title ?? ''}${line.variantTitle && line.variantTitle !== 'Default' ? ` (${line.variantTitle})` : ''}`).join('; '),
      lines.reduce((sum, line) => sum + (line.quantity ?? 0), 0),
      order.customerNote,
      order.subtotal ?? 0, order.discount ?? 0, order.shipping ?? 0, order.total ?? 0,
      order.courierName, order.trackingNumber, istDate(order.expectedDelivery, false),
    ];
  });
  // The byte order mark makes Excel read the file as UTF-8, so names and the rupee sign survive.
  return `\uFEFF${[HEADER, ...rows].map(row => row.map(csvCell).join(',')).join('\r\n')}`;
}

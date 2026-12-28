import { describe, expect, it } from 'vitest';
import { csvCell, ordersToCsv } from './ordersCsv.js';

describe('order export', () => {
  const order = {
    orderNumber: 'GKS1', customerNote: '=less spicy please', createdAt: '2026-12-27T19:30:00.000Z', email: 'a@example.com', status: 'placed', subtotal: 1277, discount: 192, shipping: 0, total: 1085,
    address: { fullName: 'Asha "Ash" Rao', phone: '9876500000', line1: 'House 12, Sector 17', line2: '', city: 'Chandigarh', state: 'Chandigarh', pincode: '160017' },
    lines: [{ title: 'Aam ka Achaar', variantTitle: '400 g', quantity: 2 }, { title: 'Besan ke Ladoo', variantTitle: '250 g', quantity: 1 }],
  };
  it('writes one row per order with who, where, what and how much', () => {
    const [header, row] = ordersToCsv([order]).replace('\uFEFF', '').split('\r\n');
    expect(header).toContain('"Customer name","Phone"');
    expect(row).toContain('"28 Dec 2026 01:00"');
    expect(row).toContain('"Asha ""Ash"" Rao","9876500000"');
    expect(row).toContain('"2 x Aam ka Achaar (400 g); 1 x Besan ke Ladoo (250 g)","3"');
    expect(row).toContain('"1277","192","0","1085"');
    expect(row).toContain(`"3","'=less spicy please"`);
  });
  it('stops a customer-typed value from running as a spreadsheet formula', () => {
    expect(csvCell('=HYPERLINK("http://x")')).toBe(`"'=HYPERLINK(""http://x"")"`);
    expect(csvCell('+91 98765')).toBe(`"'+91 98765"`);
    expect(csvCell(-5)).toBe('"-5"');
  });
  it('copes with an order that has missing parts', () => {
    expect(ordersToCsv([{ orderNumber: 'GKS2' }]).split('\r\n')).toHaveLength(2);
  });
});

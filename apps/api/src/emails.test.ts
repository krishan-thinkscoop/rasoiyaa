import { describe, expect, it } from 'vitest';
import { newOrderAlertEmail, orderCancelledAlertEmail, orderPlacedEmail, orderStatusEmail, supportReplyEmail, passwordResetEmail, verifyEmailEmail } from './emails.js';

const order = { orderNumber: 'GKS123456789', total: 499, subtotal: 399, discount: 0, shipping: 100, status: 'placed', email: 'a@example.com', lines: [{ title: 'Aam ka Achaar', variantTitle: '400 g', quantity: 1, price: 399 }], address: { fullName: '<script>alert(1)</script>', phone: '9876500000', line1: 'House 12', city: 'Chandigarh', state: 'Chandigarh', pincode: '160017' } };

describe('order emails', () => {
  it('confirms the order with the amount and a tracking link, escaping customer text', () => {
    const email = orderPlacedEmail(order, 'https://gharkeswaad.in/');
    expect(email.subject).toContain('GKS123456789');
    expect(email.html).toContain('₹499');
    expect(email.html).toContain('https://gharkeswaad.in/track-order?order=GKS123456789');
    expect(email.html).not.toContain('<script>');
    expect(email.html).not.toContain('\u2014');
  });

  it('writes a status email only for statuses that matter', () => {
    expect(orderStatusEmail({ ...order, status: 'placed' }, 'https://gharkeswaad.in')).toBeNull();
    const shipped = orderStatusEmail({ ...order, status: 'shipped', courierName: 'Local Courier', trackingUrl: 'javascript:alert(1)' }, 'https://gharkeswaad.in');
    expect(shipped?.subject).toContain('on its way');
    expect(shipped?.html).toContain('Local Courier');
    expect(shipped?.html).not.toContain('javascript:');
    expect(orderStatusEmail({ ...order, status: 'cancelled' }, 'https://gharkeswaad.in')?.html).not.toContain('To pay');
  });

  it('alerts the shop with what to pack and whom to call', () => {
    const email = newOrderAlertEmail(order, 'https://gharkeswaad.in');
    expect(email.subject).toContain('New order GKS123456789');
    expect(email.html).toContain('9876500000');
    expect(email.html).toContain('/admin');
  });

  it('emails a support reply only when there is one', () => {
    expect(supportReplyEmail({ ticketNumber: 'GKS-1', customerName: 'Anita', response: '  ' })).toBeNull();
    const email = supportReplyEmail({ ticketNumber: 'GKS-1', customerName: 'Anita', message: 'Any nuts?', response: 'Yes <b>nuts</b>', status: 'resolved' });
    expect(email?.subject).toContain('GKS-1');
    expect(email?.html).toContain('Yes &lt;b&gt;nuts&lt;/b&gt;');
    expect(email?.html).toContain('marked resolved');
  });
  it('tells the shop when a customer cancels', () => {
    const email = orderCancelledAlertEmail(order);
    expect(email.subject).toBe('Cancelled by customer: GKS123456789');
    expect(email.html).toContain('do not prepare');
    expect(email.html).not.toContain('<script>');
  });

  it('writes account emails with a safe name and a visible link', () => {
    const verify = verifyEmailEmail('<b>Asha</b>', 'https://gharkeswaad.in/verify-email?token=abc');
    expect(verify.html).toContain('&lt;b&gt;Asha&lt;/b&gt;');
    expect(verify.html).toContain('href="https://gharkeswaad.in/verify-email?token=abc"');
    expect(verify.html).toContain('24 hours');
    const reset = passwordResetEmail(undefined, 'https://gharkeswaad.in/forgot-password?token=abc');
    expect(reset.html).toContain('Namaste ji');
    expect(reset.html).toContain('30 minutes');
    expect(`${verify.html}${reset.html}`).not.toContain('\u2014');
  });

  it('shows the customer note to the customer and the kitchen, safely', () => {
    const order = { orderNumber: 'GKS9', total: 449, subtotal: 449, discount: 0, shipping: 0, email: 'a@example.com', customerNote: 'Less spicy <b>please</b>', lines: [{ title: 'Aam ka Achaar', variantTitle: '400 g', quantity: 1, price: 449 }], address: { fullName: 'Asha', phone: '9876500000', line1: 'House 1', city: 'Chandigarh', state: 'Chandigarh', pincode: '160017' } };
    expect(orderPlacedEmail(order, 'https://gharkeswaad.in').html).toContain('Less spicy &lt;b&gt;please&lt;/b&gt;');
    expect(newOrderAlertEmail(order, 'https://gharkeswaad.in').html).toContain('Customer note');
    expect(orderPlacedEmail({ ...order, customerNote: '' }, 'https://gharkeswaad.in').html).not.toContain('Your note');
  });
});

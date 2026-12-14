import { CheckCircle } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';
import { Layout, money } from './components';
import { useStore } from './store';
import type { Address, Order } from './types';

type CheckoutForm = Address & { email: string };

const fieldLabels: Record<Exclude<keyof CheckoutForm, 'country'>, string> = {
  fullName: 'Full name', email: 'Email', phone: 'Phone', line1: 'Address',
  line2: 'Apartment / landmark', city: 'City', state: 'State', pincode: 'PIN code',
};

export default function CheckoutPage() {
  const { cart, clear, user, settings, updateProfile } = useStore();
  const address = user?.defaultAddress;
  const [form, setForm] = useState<CheckoutForm>({
    fullName: address?.fullName || user?.name || '', email: user?.email || '',
    phone: address?.phone || user?.phone || '', line1: address?.line1 || '',
    line2: address?.line2 || '', city: address?.city || '', state: address?.state || '',
    pincode: address?.pincode || '', country: 'India',
  });
  const [saveAddress, setSaveAddress] = useState(Boolean(user));
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [addressWarning, setAddressWarning] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setSaveAddress(true);
    setForm(current => ({
      ...current,
      fullName: current.fullName || address?.fullName || user.name,
      email: current.email || user.email,
      phone: current.phone || address?.phone || user.phone || '',
      line1: current.line1 || address?.line1 || '', line2: current.line2 || address?.line2 || '',
      city: current.city || address?.city || '', state: current.state || address?.state || '',
      pincode: current.pincode || address?.pincode || '',
    }));
  }, [user?.id]);

  const subtotal = cart.reduce((sum, line) => sum + line.product.price * line.quantity, 0);
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const rate = count >= 3 ? settings.discountThree : count >= 2 ? settings.discountTwo : 0;
  const discount = Math.round(subtotal * rate / 100);
  const shipping = subtotal - discount >= settings.freeShippingThreshold ? 0 : settings.shippingFee;
  const total = subtotal - discount + shipping;
  const eligibleForCod = subtotal - discount >= settings.codMinimum;

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const result = await api<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          email: form.email,
          address: form,
          lines: cart.map(line => ({
            productId: line.product._id,
            quantity: line.quantity,
            variantTitle: line.variantTitle,
          })),
        }),
      });
      setOrder(result);
      clear();
      if (user && saveAddress) {
        try {
          const { email: _email, ...defaultAddress } = form;
          await updateProfile({ name: user.name, phone: form.phone, defaultAddress });
        } catch {
          setAddressWarning('Your order is confirmed, but we could not update the saved address.');
        }
      }
      window.scrollTo(0, 0);
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setSubmitting(false);
    }
  };

  if (order) return <Layout><div className="success"><CheckCircle /><h1>Thank you for your order!</h1><p>Order <b>{order.orderNumber}</b> has been placed successfully.</p><p>Keep {money(order.total)} ready. You’ll pay cash when your Rasoiyaa parcel arrives.</p>{addressWarning && <div className="warning" role="status">{addressWarning}</div>}<Link to={user ? '/account' : '/shop'} className="button">{user ? 'View my orders' : 'Continue shopping'}</Link></div></Layout>;
  if (!cart.length) return <Layout><div className="success"><h1>Your bag is empty</h1><p>A good meal is only one jar away.</p><Link className="button" to="/shop">Explore the pantry</Link></div></Layout>;

  return <Layout><div className="checkout"><form onSubmit={submit}><h1>Delivery details</h1><div className="form-grid">{Object.entries(form).filter(([key]) => key !== 'country').map(([key, value]) => <label className={['line1', 'line2', 'email'].includes(key) ? 'wide' : ''} key={key}>{fieldLabels[key as keyof typeof fieldLabels]}<input required={key !== 'line2'} autoComplete={key === 'fullName' ? 'name' : key === 'phone' ? 'tel' : key === 'email' ? 'email' : key === 'pincode' ? 'postal-code' : key === 'line1' ? 'street-address' : key === 'city' ? 'address-level2' : key === 'state' ? 'address-level1' : undefined} inputMode={key === 'phone' || key === 'pincode' ? 'numeric' : undefined} type={key === 'email' ? 'email' : 'text'} pattern={key === 'phone' ? '[6-9][0-9]{9}' : key === 'pincode' ? '[0-9]{6}' : undefined} value={value} onChange={event => setForm({ ...form, [key]: event.target.value })} /></label>)}</div>{user && <label className="save-address"><input type="checkbox" checked={saveAddress} onChange={event => setSaveAddress(event.target.checked)} /><span>Save this as my default delivery address</span></label>}<div className="cod"><input type="radio" checked readOnly aria-label="Cash on Delivery" /><div><b>Cash on Delivery</b><small>{settings.codMinimum ? `Available on orders above ${money(settings.codMinimum)}` : 'Pay in cash when your order arrives'}</small></div></div>{!eligibleForCod && <div className="warning" role="status">Add {money(settings.codMinimum - (subtotal - discount))} more to use Cash on Delivery.</div>}{error && <div className="error" role="alert">{error}</div>}<button className="button full big" disabled={!eligibleForCod || submitting}>{submitting ? 'Placing order…' : `Place COD order · ${money(total)}`}</button></form><aside className="order-summary" aria-label="Order summary"><h2>Order summary</h2>{cart.map(line => <div className="summary-line" key={`${line.product._id}-${line.variantTitle}`}><img src={line.product.image} alt="" /><span>{line.product.title}<small>{line.variantTitle} · Qty {line.quantity}</small></span><b>{money(line.product.price * line.quantity)}</b></div>)}<div className="totals"><p><span>Subtotal</span><b>{money(subtotal)}</b></p>{discount > 0 && <p className="saved"><span>Automatic discount ({rate}%)</span><b>-{money(discount)}</b></p>}<p><span>Shipping</span><b>{shipping ? money(shipping) : 'FREE'}</b></p><p className="grand"><span>Total</span><b>{money(total)}</b></p></div></aside></div></Layout>;
}

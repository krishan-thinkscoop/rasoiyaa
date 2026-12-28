import { CheckCircle } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';
import { cleanPhone } from './phone';
import { CustomSelect, Layout, money, whatsappLink } from './components';
import { useStore } from './store';
import type { Address, Order } from './types';
import { calculateCart, lineUnitPrice } from './pricing';

/** A one-off id for this order attempt. Older phones, and pages not opened over https, have no crypto.randomUUID, so build one from random bytes there. */
export function newRequestId(): string {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6]! & 0x0f) | 0x40; // version 4
  bytes[8] = (bytes[8]! & 0x3f) | 0x80; // standard variant
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

type CheckoutForm = Omit<Address,'id'|'label'|'isDefault'> & { email: string };

const fieldLabels: Record<Exclude<keyof CheckoutForm, 'country'>, string> = {
  fullName: 'Full name', email: 'Email', phone: 'Mobile number', line1: 'Address',
  line2: 'Apartment / landmark', city: 'City', state: 'State', pincode: 'PIN code',
};

/** Only prefixes that map to exactly one state. Chandigarh-area 160xxx PINs span Chandigarh and Punjab, so they are left to the customer. */
export function stateForPincode(pincode: string): string {
  if (pincode.startsWith('134')) return 'Haryana';
  if (pincode.startsWith('140')) return 'Punjab';
  // The 160 range is Chandigarh, apart from these Mohali post offices, which are in Punjab.
  if (['160055', '160059', '160062', '160071', '160104'].includes(pincode)) return 'Punjab';
  if (pincode.startsWith('160')) return 'Chandigarh';
  return '';
}

export default function CheckoutPage() {
  const { cart, clear, user, settings, updateProfile, deliveryPincode, serviceability, checkDelivery, cartNotice, dismissCartNotice, refreshCart } = useStore();
  // Re-check prices and stock when checkout opens, so the total shown is the total charged.
  useEffect(() => { const controller = new AbortController(); refreshCart(controller.signal).catch(() => {}); return () => controller.abort(); }, []);
  const address = user?.defaultAddress;
  const [form, setForm] = useState<CheckoutForm>(() => {
    const pincode = address?.pincode || deliveryPincode || '';
    return {
      fullName: address?.fullName || user?.name || '', email: user?.email || '',
      phone: address?.phone || user?.phone || '', line1: address?.line1 || '',
      line2: address?.line2 || '', city: address?.city || '',
      // The PIN chosen in the header already tells us the state for most of the Tricity.
      state: address?.state || stateForPincode(pincode),
      pincode, country: 'India',
    };
  });
  const [saveAddress, setSaveAddress] = useState(Boolean(user));
  const [selectedAddress, setSelectedAddress] = useState(user?.addresses?.find(item=>item.isDefault)?.id || '');
  const [order, setOrder] = useState<Order | null>(null);
  const [error, setError] = useState('');
  const [addressWarning, setAddressWarning] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!user) return;
    setSaveAddress(true);
    // On a fresh page load the account arrives after the first render, so pick the default address in the selector now.
    setSelectedAddress(current => current || user.addresses?.find(item => item.isDefault)?.id || '');
    setForm(current => {
      const contact = {
        fullName: current.fullName || address?.fullName || user.name,
        email: current.email || user.email,
        phone: current.phone || address?.phone || user.phone || '',
      };
      // Nothing typed yet and a saved address exists: use that address as a whole.
      // Mixing its street with the PIN picked in the header would ship to a place that does not exist.
      if (address && !current.line1.trim()) return { ...current, ...contact, line1: address.line1, line2: address.line2 || '', city: address.city, state: address.state, pincode: address.pincode };
      return { ...current, ...contact };
    });
  }, [user?.id]);

  const {subtotal,rate,discount,afterDiscount,shipping,total,remaining}=calculateCart(cart,settings);
  const eligibleForCod = afterDiscount >= settings.codMinimum;

  useEffect(()=>{if(/^\d{6}$/.test(form.pincode)&&serviceability?.pincode!==form.pincode){const timer=window.setTimeout(()=>checkDelivery(form.pincode).catch(()=>{}),250);return()=>window.clearTimeout(timer)}},[form.pincode]);

  /** Phone and PIN accept digits only; a PIN whose state is certain fills the state when it is still empty. */
  const handleField = (key: keyof CheckoutForm, raw: string) => {
    const value = key === 'phone' ? cleanPhone(raw) : key === 'pincode' ? raw.replace(/\D/g, '').slice(0, 6) : raw;
    setForm(current => {
      const next = { ...current, [key]: value };
      // Fill the state when it is empty, and correct it when it was our own guess from the previous PIN.
      if (key === 'pincode' && value.length === 6 && (!current.state.trim() || current.state === stateForPincode(current.pincode))) {
        const state = stateForPincode(value);
        if (state || current.state === stateForPincode(current.pincode)) next.state = state;
        if (value.startsWith('134') && !current.city.trim()) next.city = 'Panchkula';
      }
      return next;
    });
  };

  // One id for this visit to checkout. If the connection drops after the shop has taken the order, trying again returns that same order and never places a second one.
  const requestId = useRef<string>(newRequestId());
  const [note, setNote] = useState('');
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    setError('');
    try {
      const delivery=await checkDelivery(form.pincode);
      if(!delivery.serviceable)throw new Error(delivery.message);
      const result = await api<Order>('/orders', {
        method: 'POST',
        body: JSON.stringify({
          clientRequestId: requestId.current,
          customerNote: note.trim() || undefined,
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
      requestId.current = newRequestId();
      setNote('');
      clear();
      if (user && saveAddress) {
        try {
          const { email: _email, ...defaultAddress } = form;
          await updateProfile({ name: user.name, phone: form.phone, defaultAddress });
        } catch {
          setAddressWarning('Your order is placed, but we could not save this address to your account.');
        }
      }
      window.scrollTo(0, 0);
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : 'We could not place your order. Please try again.');
      // Stock or prices may have changed while the form was open: bring the bag up to date so a second try can succeed.
      refreshCart().catch(() => {});
    } finally {
      setSubmitting(false);
    }
  };

  if (order) return <Layout><section className="order-confirmed" aria-labelledby="order-confirmed-title">
    <header><CheckCircle aria-hidden="true" /><small>ORDER PLACED</small><h1 id="order-confirmed-title">Thank you for your order!</h1><p>Order <b>{order.orderNumber}</b> has been placed successfully.</p><p className="order-confirmed-pay">Keep <b>{money(order.total)}</b> ready. You’ll pay cash when your Ghar ke Swaad parcel arrives.</p></header>
    {addressWarning && <div className="warning" role="status">{addressWarning}</div>}
    <div className="order-confirmed-grid">
      <div className="order-confirmed-card"><h2>What happens next</h2><ol className="order-next"><li><b>We confirm your order</b><span>Our kitchen reviews it and may call {order.address.phone} if anything is unclear.</span></li><li><b>We prepare and pack it</b><span>Your food is packed after you order, usually within 1 to 3 working days.</span></li><li><b>It reaches your door</b><span>Pay {money(order.total)} in cash to the delivery person.</span></li></ol></div>
      <div className="order-confirmed-card"><h2>Your order</h2>{order.lines.map(line => <div className="summary-line" key={`${line.product}-${line.variantTitle}`}><img src={line.image} alt="" width={56} height={56} /><span>{line.title}<small>{line.variantTitle} · Qty {line.quantity}</small></span><b>{money(line.price * line.quantity)}</b></div>)}<div className="totals"><p><span>Subtotal</span><b>{money(order.subtotal)}</b></p>{order.discount > 0 && <p className="saved"><span>Automatic discount</span><b>-{money(order.discount)}</b></p>}<p><span>Delivery</span><b>{order.shipping ? money(order.shipping) : 'Free'}</b></p><p className="grand"><span>Total to pay on delivery</span><b>{money(order.total)}</b></p></div>{order.customerNote && <><h3>Your note</h3><p className="order-note">{order.customerNote}</p></>}<h3>Delivering to</h3><address>{order.address.fullName}<br />{order.address.line1}{order.address.line2 ? `, ${order.address.line2}` : ''}<br />{order.address.city}, {order.address.state} {order.address.pincode}</address></div>
    </div>
    <div className="order-confirmed-actions"><Link to={user ? '/account?tab=orders' : '/shop'} className="button">{user ? 'View my orders' : 'Continue shopping'}</Link>{user ? <Link to="/shop" className="button ghost">Continue shopping</Link> : <Link to={`/track-order?order=${order.orderNumber}`} className="button ghost">Track this order</Link>}</div>
    <p className="order-confirmed-help">Need to change something? Call {settings.supportPhone || '+91-9971405181'} or write to {settings.supportEmail || 'hello@gharkeswaad.in'} with your order number.{whatsappLink(settings.whatsappNumber) && <> Or <a href={whatsappLink(settings.whatsappNumber, `Namaste, this is about my order ${order.orderNumber}.`)} target="_blank" rel="noopener noreferrer">message us on WhatsApp</a>.</>}</p>
  </section></Layout>;
  if (!cart.length) return <Layout><div className="success"><h1>Your bag is empty</h1>{cartNotice ? <p role="status">{cartNotice}</p> : null}<p>A good meal is only one jar away.</p><Link className="button" to="/shop">Explore the pantry</Link></div></Layout>;

  return <Layout><div className="checkout"><form onSubmit={submit}><h1>Delivery details</h1><p className="checkout-lead">Tell us where to bring it. You pay in cash when the parcel arrives.</p>{cartNotice && <div className="cart-notice" role="status"><span>{cartNotice}</span><button type="button" onClick={dismissCartNotice} aria-label="Dismiss this notice">×</button></div>}{user?.addresses?.length?<div className="checkout-address-picker"><CustomSelect label="Choose a saved delivery address" value={selectedAddress} onChange={id=>{setSelectedAddress(id);const saved=user.addresses?.find(item=>item.id===id);if(saved)setForm(current=>({...current,fullName:saved.fullName,phone:saved.phone,line1:saved.line1,line2:saved.line2||'',city:saved.city,state:saved.state,pincode:saved.pincode,email:user.email,country:saved.country||'India'}))}} options={[{value:'',label:'Enter a different address'},...user.addresses.map(item=>({value:item.id||'',label:`${item.label||'Saved address'} · ${item.line1}, ${item.city}`}))]}/></div>:null}<div className="form-grid">{(Object.keys(fieldLabels) as Array<keyof typeof fieldLabels>).map(key => [key, form[key]] as const).map(([key, value]) => <label className={['line1', 'line2', 'email'].includes(key) ? 'wide' : ''} key={key}>{fieldLabels[key as keyof typeof fieldLabels]}<input required={key !== 'line2'} autoComplete={key === 'fullName' ? 'name' : key === 'phone' ? 'tel' : key === 'email' ? 'email' : key === 'pincode' ? 'postal-code' : key === 'line1' ? 'street-address' : key === 'city' ? 'address-level2' : key === 'state' ? 'address-level1' : undefined} inputMode={key === 'phone' || key === 'pincode' ? 'numeric' : undefined} type={key === 'email' ? 'email' : 'text'} pattern={key === 'phone' ? '[6-9][0-9]{9}' : key === 'pincode' ? '[0-9]{6}' : undefined} maxLength={key === 'phone' ? 16 : key === 'pincode' ? 6 : 120} title={key === 'phone' ? 'Enter a 10-digit Indian mobile number, without +91 or spaces' : key === 'pincode' ? 'Enter a 6-digit PIN code' : undefined} placeholder={key === 'phone' ? '10-digit mobile number' : key === 'line2' ? 'Optional' : undefined} list={key === 'city' ? 'checkout-cities' : key === 'state' ? 'checkout-states' : undefined} value={String(value)} onChange={event => handleField(key as keyof CheckoutForm, event.target.value)} /></label>)}<label className="wide order-note-field">Note for our kitchen <small>Optional</small><textarea rows={2} maxLength={300} value={note} onChange={event => setNote(event.target.value)} placeholder="For example: less spicy, it is a gift, or call before delivery" aria-describedby="order-note-help" /><span id="order-note-help" className="field-help">We will do our best. If something is not possible, we will call you before preparing the order. {note.length > 0 && `${note.length}/300`}</span></label></div><datalist id="checkout-cities">{['Chandigarh', 'Mohali', 'Panchkula', 'Zirakpur', 'Kharar'].map(city => <option value={city} key={city} />)}</datalist><datalist id="checkout-states">{['Chandigarh', 'Punjab', 'Haryana'].map(state => <option value={state} key={state} />)}</datalist>{serviceability&&serviceability.pincode===form.pincode&&<div className={serviceability.serviceable?'checkout-serviceability available':'checkout-serviceability unavailable'} role="status">{serviceability.message}</div>}{user && <label className="save-address"><input type="checkbox" checked={saveAddress} onChange={event => setSaveAddress(event.target.checked)} /><span>Save this as my default delivery address</span></label>}<div className="cod"><input type="radio" checked readOnly aria-label="Cash on delivery" /><div><b>Cash on delivery</b><small>{settings.codMinimum ? `Available on orders above ${money(settings.codMinimum)}` : 'Pay in cash when your order arrives'}</small></div></div>{remaining>0&&<div className="shipping-qualifier" role="status">Add {money(remaining)} more for free standard delivery.</div>}{!eligibleForCod && <div className="warning" role="status">Add {money(settings.codMinimum - afterDiscount)} more to use cash on delivery.</div>}{error && <div className="error" role="alert">{error}</div>}<button className="button full big" disabled={!settings.storeEnabled || !eligibleForCod || submitting || Boolean(serviceability&&serviceability.pincode===form.pincode&&!serviceability.serviceable)}>{!settings.storeEnabled ? 'Orders are paused for now' : submitting ? 'Placing order…' : `Place order · Pay ${money(total)} on delivery`}</button></form><aside className="order-summary" aria-label="Order summary"><h2>Order summary</h2>{cart.map(line => <div className="summary-line" key={`${line.product._id}-${line.variantTitle}`}><img src={line.product.image} alt="" /><span>{line.product.title}<small>{line.variantTitle} · Qty {line.quantity}</small></span><b>{money(lineUnitPrice(line) * line.quantity)}</b></div>)}<div className="totals"><p><span>Subtotal</span><b>{money(subtotal)}</b></p>{discount > 0 && <p className="saved"><span>Automatic discount ({rate}%)</span><b>-{money(discount)}</b></p>}<p><span>Standard delivery</span><b>{shipping ? money(shipping) : 'Free'}</b></p><p className="grand"><span>Total</span><b>{money(total)}</b></p></div><ul className="summary-assurance"><li>No advance payment and no card needed</li><li>Packed fresh after you order</li><li>Damaged or wrong item? Tell us within 48 hours</li></ul></aside></div></Layout>;
}

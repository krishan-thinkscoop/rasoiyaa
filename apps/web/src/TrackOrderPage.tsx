import { Check, PackageSearch } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api } from './api';
import { cleanPhone } from './phone';
import { Layout, money } from './components';
import { useStore } from './store';

type Status = 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
type TrackedOrder = {
  orderNumber: string; status: Status; placedAt: string | null; total: number; paymentMethod: string;
  courierName: string; trackingNumber: string; trackingUrl: string; expectedDelivery: string | null; deliveryArea: string;
  history: { status: Status; at: string }[];
  items: { title: string; variantTitle: string; quantity: number; image: string }[];
};

const STEPS: { status: Exclude<Status, 'cancelled'>; label: string; detail: string }[] = [
  { status: 'placed', label: 'Order placed', detail: 'We have received your order.' },
  { status: 'confirmed', label: 'Confirmed', detail: 'Our kitchen has confirmed it.' },
  { status: 'packed', label: 'Prepared and packed', detail: 'Your food is made and sealed.' },
  { status: 'shipped', label: 'Out for delivery', detail: 'It is on the way to you.' },
  { status: 'delivered', label: 'Delivered', detail: 'Enjoy the swaad.' },
];

const formatDate = (value: string | null | undefined) => value ? new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '';
const formatDateTime = (value: string) => new Date(value).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function TrackOrderPage() {
  const { user, settings } = useStore();
  const [params] = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(params.get('order') ?? '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true); setError('');
    try {
      setOrder(await api<TrackedOrder>('/orders/track', { method: 'POST', body: JSON.stringify({ orderNumber, phone }) }));
    } catch (caught) {
      setOrder(null);
      setError(caught instanceof Error ? caught.message : 'We could not look up that order. Please try again.');
    } finally { setBusy(false); }
  };

  const reachedIndex = order ? STEPS.findIndex(step => step.status === order.status) : -1;
  const reachedAt = (status: Status) => order?.history.find(event => event.status === status)?.at;

  return <Layout><section className="track-page">
    <header className="track-head">
      <small>ORDER STATUS</small>
      <h1>Track your order</h1>
      <p>Enter your order number and the mobile number you gave at checkout. No account needed.</p>
    </header>
    <form className="track-form" onSubmit={handleSubmit}>
      <label>Order number<input required autoComplete="off" autoCapitalize="characters" placeholder="GKS123456789" pattern="[Gg][Kk][Ss][0-9]{6,14}" title="Order numbers start with GKS followed by digits" value={orderNumber} onChange={event => setOrderNumber(event.target.value.trim())} /></label>
      <label>Mobile number<input required inputMode="numeric" autoComplete="tel" placeholder="10-digit mobile number" pattern="[6-9][0-9]{9}" maxLength={16} title="Enter the 10-digit mobile number used for the order" value={phone} onChange={event => setPhone(cleanPhone(event.target.value))} /></label>
      <button className="button" disabled={busy}>{busy ? 'Checking…' : 'Track order'}</button>
      {error && <div className="error" role="alert">{error}</div>}
      <p className="track-hint">Your order number is on the confirmation screen and in the message we sent you. {user ? <Link className="text-link" to="/account?tab=orders">See all your orders</Link> : <>Have an account? <Link className="text-link" to="/login">Log in to see all your orders</Link>.</>}</p>
    </form>

    {order && <article className="track-result" aria-live="polite">
      <div className="track-summary">
        <div><small>ORDER</small><b>{order.orderNumber}</b></div>
        <div><small>PLACED</small><b>{formatDate(order.placedAt)}</b></div>
        <div><small>{order.status === 'delivered' ? 'PAID' : 'TO PAY ON DELIVERY'}</small><b>{money(order.total)}</b></div>
        {order.deliveryArea && <div><small>DELIVERING TO</small><b>{order.deliveryArea}</b></div>}
      </div>

      {order.status === 'cancelled'
        ? <div className="track-cancelled"><b>This order was cancelled.</b><p>Nothing will be delivered and nothing is payable. If this is unexpected, please call us on {settings.supportPhone}.</p></div>
        : <ol className="track-steps">{STEPS.map((step, index) => {
          const done = index <= reachedIndex; const at = reachedAt(step.status);
          return <li key={step.status} className={done ? (index === reachedIndex ? 'done current' : 'done') : ''} aria-current={index === reachedIndex ? 'step' : undefined}>
            <span className="track-dot">{done ? <Check aria-hidden="true" /> : index + 1}</span>
            <div><b>{step.label}</b><p>{done ? step.detail : 'Coming up'}</p>{at && <time dateTime={at}>{formatDateTime(at)}</time>}</div>
          </li>;
        })}</ol>}

      {order.status !== 'cancelled' && (order.courierName || order.expectedDelivery) && <div className="track-courier">
        {order.expectedDelivery && order.status !== 'delivered' && <p><b>Expected by:</b> {formatDate(order.expectedDelivery)}</p>}
        {order.courierName && <p><b>Delivery partner:</b> {order.courierName}{order.trackingNumber ? ` · ${order.trackingNumber}` : ''}</p>}
        {order.trackingUrl && <a className="text-link" href={order.trackingUrl} target="_blank" rel="noopener noreferrer">Open courier tracking</a>}
      </div>}

      <h2>In this order</h2>
      <ul className="track-items">{order.items.map(item => <li key={`${item.title}-${item.variantTitle}`}>{item.image && <img src={item.image} alt="" loading="lazy" width="56" height="56" />}<div><b>{item.title}</b><span>{item.variantTitle} · Qty {item.quantity}</span></div></li>)}</ul>
      <p className="track-help">{order.status === 'delivered' ? <>Something damaged or not right? Tell us within 48 hours of delivery on {settings.supportPhone} or {settings.supportEmail}, with a photo if you can.</> : order.status === 'cancelled' ? <>Want to order again? <Link className="text-link" to="/shop">Browse the pantry</Link>.</> : <>Need to change or cancel? Call {settings.supportPhone} or write to {settings.supportEmail} with your order number. Orders can be cancelled until we start preparing them.</>}</p>
    </article>}

    {!order && <div className="track-empty"><PackageSearch aria-hidden="true" /><p>We usually confirm orders within one working day and deliver across Chandigarh Tricity in 3 to 7 working days.</p></div>}
  </section></Layout>;
}

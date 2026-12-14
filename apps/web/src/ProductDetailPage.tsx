import { Heart, Leaf, ShieldCheck, Star, Truck } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from './api';
import { Layout, money } from './components';
import ProductReviews from './ProductReviews';
import { useStore } from './store';
import type { Product } from './types';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [product, setProduct] = useState<Product | null>(null);
  const [variant, setVariant] = useState('Default');
  const [selectedImage, setSelectedImage] = useState('');
  const { add, user, toggleFavourite } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    api<Product>(`/products/${slug}`).then(item => {
      setProduct(item);
      setSelectedImage(item.image);
      setVariant(item.options?.[0]?.values?.[0] || 'Default');
    });
  }, [slug]);

  if (!product) return <Layout><div className="loading-page">Loading…</div></Layout>;
  const saved = user?.favourites?.includes(product._id);
  const gallery = Array.from(new Set([product.image, ...(product.images || [])])).filter(Boolean);

  return <Layout>
    <div className="product-page">
      <div className="gallery">
        <img src={selectedImage || product.image} alt={`${product.title} – view ${Math.max(1, gallery.indexOf(selectedImage) + 1)}`} />
        <div className="thumbs" aria-label={`${product.title} photos`}>
          {gallery.map((image, index) => <button key={image} className={selectedImage === image ? 'selected' : ''} onClick={() => setSelectedImage(image)} aria-label={`View ${product.title} photo ${index + 1}`} aria-pressed={selectedImage === image}><img src={image} alt="" /></button>)}
        </div>
      </div>
      <div className="product-detail">
        <small>{product.category}</small>
        <h1>{product.title}</h1>
        <div className="rating"><Star fill="currentColor" /> {product.rating} · {product.reviewsCount} Reviews</div>
        <p>{product.subtitle}</p>
        <div className="detail-price"><strong>{money(product.price)}</strong><del>{money(product.compareAt)}</del><span>Sale</span></div>
        <p className="tax">Tax included. Shipping calculated at checkout.</p>
        {product.options?.map((option, optionIndex) => <div className="option" key={option.name}>
          <label>{option.name}</label>
          <div>{option.values.map(value => <button className={optionIndex === 0 && variant === value ? 'selected' : ''} onClick={() => optionIndex === 0 && setVariant(value)} key={value}>{value}</button>)}</div>
        </div>)}
        <div className="product-cta">
          <button className="button full big" disabled={!product.available} onClick={() => add(product, variant)}>{product.available ? 'Add to bag' : 'Sold out'}</button>
          <button className={saved ? 'detail-favourite saved' : 'detail-favourite'} aria-label={saved ? 'Remove from favourites' : 'Save to favourites'} onClick={() => user ? toggleFavourite(product._id) : navigate('/login')}><Heart fill={saved ? 'currentColor' : 'none'} /></button>
        </div>
        <div className="benefits"><span><Leaf /> Homemade</span><span><ShieldCheck /> Quality checked</span><span><Truck /> Pan India shipping</span></div>
        <div className="description"><h2>A taste of home</h2><p>{product.description}</p><ul>{product.features.map(feature => <li key={feature}>{feature}</li>)}</ul></div>
      </div>
    </div>
    <ProductReviews product={product} />
  </Layout>;
}

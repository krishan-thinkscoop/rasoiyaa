import { useEffect, useRef, useState, type FormEvent } from 'react';
import { CheckCircle, Star } from 'lucide-react';
import { api } from './api';
import { useStore } from './store';
import type { Product, Review } from './types';

export default function ProductReviews({product}:{product:Product}){
  const{user}=useStore();const[data,setData]=useState<{items:Review[];canReview:boolean}>({items:[],canReview:false});const[loading,setLoading]=useState(true);const[form,setForm]=useState({rating:5,title:'',body:''});const[message,setMessage]=useState('');const[error,setError]=useState('');
  const touched=useRef(false);
  const load=async()=>{try{setData(await api(`/products/${product.slug}/reviews`))}catch{setData({items:[],canReview:false})}finally{setLoading(false)}};
  useEffect(()=>{load()},[product.slug,user?.id]);
  const submit=async(e:FormEvent)=>{e.preventDefault();setError('');try{await api(`/products/${product._id}/reviews`,{method:'POST',body:JSON.stringify(form)});setMessage('Thank you. Your review is now live.');setForm({rating:5,title:'',body:''});await load()}catch(e){setError((e as Error).message)}};
  // Arriving from "Write a review" in an order: bring the form into view once it has loaded.
  // The page above is still settling (photos, account restore) when this first runs, so try again shortly after, unless the reader has started scrolling.
  useEffect(()=>{
    if(loading||window.location.hash!=='#reviews')return;
    const markTouched=()=>{touched.current=true};
    window.addEventListener('wheel',markTouched,{passive:true});window.addEventListener('touchmove',markTouched,{passive:true});
    const jump=()=>{if(!touched.current)document.getElementById('reviews')?.scrollIntoView({block:'start'})};
    jump();const timers=[150,500,1100].map(delay=>window.setTimeout(jump,delay));
    return()=>{timers.forEach(timer=>window.clearTimeout(timer));window.removeEventListener('wheel',markTouched);window.removeEventListener('touchmove',markTouched)};
  },[loading]);
  if(loading)return null;
  if(!data.items.length&&!data.canReview)return null;
  const average=Math.round(data.items.reduce((sum,review)=>sum+review.rating,0)/Math.max(1,data.items.length)*100)/100;
  return <section className="product-reviews" id="reviews"><div className="reviews-heading"><div><small>CUSTOMER STORIES</small><h2>Reviews from Ghar ke Swaad homes</h2>{data.items.length>0&&<p><Star fill="currentColor"/> {average} average · {data.items.length} verified {data.items.length===1?'review':'reviews'}</p>}</div>{data.canReview&&<span><CheckCircle/> You have ordered this, so you can review it</span>}</div>{data.canReview&&<form className="review-form" onSubmit={submit}><h3>Share your experience</h3><label>Your rating<div className="star-picker">{[1,2,3,4,5].map(n=><button type="button" aria-label={`${n} stars`} className={n<=form.rating?'selected':''} onClick={()=>setForm({...form,rating:n})} key={n}><Star fill="currentColor"/></button>)}</div></label><label>Review title<input required minLength={3} maxLength={80} value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What stood out?"/></label><label>Your review<textarea required minLength={10} maxLength={600} value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Tell other families about the taste, freshness and experience."/></label>{error&&<div className="error">{error}</div>}<button className="button">Post my review</button></form>}{message&&<div className="review-success"><CheckCircle/>{message}</div>}{data.items.length>0&&<div className="review-list">{data.items.map(review=><article key={review._id}><div><div className="review-stars">{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</div>{review.verifiedPurchase&&<span><CheckCircle/> Verified purchase</span>}</div><h3>{review.title}</h3><p>{review.body}</p><footer><b>{review.customerName}</b><time>{new Date(review.createdAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</time></footer></article>)}</div>}</section>
}

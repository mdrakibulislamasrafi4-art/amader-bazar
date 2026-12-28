'use client';
import {useEffect,useState} from 'react';
import {useParams,useRouter} from 'next/navigation';
import {sb,useUser,useMeta,run,taka} from '@/lib/sb';
export default function Ad(){const{id}=useParams(),u=useUser(),m=useMeta(),r=useRouter();const[p,setP]=useState();const[fav,setFav]=useState(false);
useEffect(()=>{sb.from('products').select().eq('id',id).maybeSingle().then(({data})=>{setP(data);sb.rpc('add_view',{pid:id}).then()})},[id]);
useEffect(()=>{if(u)sb.from('favorites').select().eq('product_id',id).then(({data})=>setFav(!!data?.length))},[u,id]);
if(p===undefined)return<p>লোড হচ্ছে…</p>;if(!p)return<p>বিজ্ঞাপনটি পাওয়া যায়নি।</p>;
const name=(l,i)=>l.find(x=>x.id===i)?.name;
async function toggle(){if(!u)return r.push('/auth');
if(await run(fav?sb.from('favorites').delete().eq('product_id',id):sb.from('favorites').insert({product_id:id})))setFav(!fav)}
async function share(){if(navigator.share)navigator.share({title:p.title,url:location.href}).catch(()=>{});else{await navigator.clipboard.writeText(location.href);alert('লিংক কপি হয়েছে')}}
async function report(){if(!u)return r.push('/auth');const reason=prompt('রিপোর্টের কারণ লিখুন');
if(reason&&await run(sb.from('reports').insert({product_id:id,reason})))alert('রিপোর্ট পাঠানো হয়েছে')}
return<div className="mx-auto max-w-2xl space-y-3">
<div className="flex snap-x snap-mandatory gap-2 overflow-x-auto">{p.images.map(s=><img key={s} src={s} alt={p.title} className="h-80 w-full shrink-0 snap-center rounded-lg bg-white object-contain"/>)}</div>
<h1>{p.title}</h1><p className="text-2xl font-semibold text-river">{taka(p.price)}</p>
{p.status==='sold'&&<p className="text-red-700">বিক্রি হয়ে গেছে</p>}
<p>{p.condition==='new'?'নতুন':'পুরাতন'} | {[name(m.villages,p.village_id),name(m.unions,p.union_id)].filter(Boolean).join(', ')}</p>
<p className="whitespace-pre-wrap">{p.description}</p><p>বিক্রেতা: <b>{p.seller_name}</b></p>
<div className="flex flex-wrap gap-2">{p.status==='approved'&&<><a className="btn" href={'tel:'+p.phone}>কল করুন</a>
{p.whatsapp&&<a className="btn" href={'https://wa.me/88'+p.whatsapp}>WhatsApp</a>}</>}
<button className="btn alt" onClick={toggle}>{fav?'পছন্দ থেকে সরান':'পছন্দে রাখুন'}</button><button className="btn alt" onClick={share}>শেয়ার</button><button className="underline" onClick={report}>রিপোর্ট করুন</button></div></div>}

'use client';
import {useEffect,useState} from 'react';
import {sb,useMeta,Opts,Grid} from '@/lib/sb';
export default function Home(){
const m=useMeta();const[f,setF]=useState({q:'',union:'',village:'',cat:'',cond:'',min:'',max:'',sort:'created_at'});const[items,set]=useState([]);const[top,setTop]=useState([]);
const on=k=>e=>setF({...f,[k]:e.target.value,...(k==='union'&&{village:''})});
useEffect(()=>{sb.from('products').select().eq('status','approved').eq('featured',true).limit(4).then(r=>setTop(r.data||[]))},[]);
useEffect(()=>{let live=true;const t=setTimeout(async()=>{let q=sb.from('products').select().eq('status','approved');
if(f.q)q=q.ilike('title',`%${f.q}%`);
for(const[k,c]of[['union','union_id'],['village','village_id'],['cat','category_id'],['cond','condition']])if(f[k])q=q.eq(c,f[k]);
if(f.min)q=q.gte('price',f.min);if(f.max)q=q.lte('price',f.max);
const{data}=await q.order(f.sort,{ascending:f.sort==='price'}).limit(60);if(live)set(data||[])},300);return()=>{live=false;clearTimeout(t)}},[f]);
return<>
<h1>আপনার এলাকার কেনাবেচা, এখন হাতের মুঠোয়।</h1>
<input className="field" placeholder="কী খুঁজছেন?" value={f.q} onChange={on('q')}/>
<div className="grid grid-cols-3 gap-2">{[{id:'',name:'সব এলাকা'},...m.unions].map(u=><button key={u.id} onClick={()=>setF({...f,union:String(u.id),village:''})} className={'btn '+(f.union===String(u.id)?'alt':'')}>{u.name}</button>)}</div>
<div id="cat" className="flex flex-wrap gap-2">{m.categories.map(c=><button key={c.id} onClick={()=>setF({...f,cat:f.cat===String(c.id)?'':String(c.id)})} className={'card px-3 py-2 '+(f.cat===String(c.id)?'!bg-paddy':'')}>{c.name}</button>)}</div>
<div className="grid grid-cols-2 gap-2 md:grid-cols-5">
<select className="field" value={f.village} onChange={on('village')}><Opts label="সব গ্রাম" list={m.villages.filter(v=>String(v.union_id)===f.union)}/></select>
<select className="field" value={f.cond} onChange={on('cond')}><option value="">নতুন ও পুরাতন</option><option value="new">নতুন</option><option value="used">পুরাতন</option></select>
<input className="field" type="number" placeholder="সর্বনিম্ন দাম" value={f.min} onChange={on('min')}/>
<input className="field" type="number" placeholder="সর্বোচ্চ দাম" value={f.max} onChange={on('max')}/>
<select className="field" value={f.sort} onChange={on('sort')}><option value="created_at">সর্বশেষ</option><option value="views">জনপ্রিয়</option><option value="price">কম দাম আগে</option></select></div>
{top.length>0&&<><h2>ফিচার্ড পণ্য</h2><Grid items={top}/></>}
<h2>{f.sort==='views'?'জনপ্রিয় পণ্য':'পণ্যসমূহ'}</h2><Grid items={items}/></>}

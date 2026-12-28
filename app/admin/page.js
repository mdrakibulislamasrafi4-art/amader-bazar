'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {sb,useUser,useMeta,run} from '@/lib/sb';
export default function Admin(){const u=useUser(),m=useMeta();const[d,set]=useState();
async function load(){const{data:ok}=await sb.rpc('is_admin');if(!ok)return set(null);
const[a,b,c]=await Promise.all([sb.from('products').select().order('created_at',{ascending:false}).limit(200),sb.from('profiles').select().limit(500),sb.from('reports').select('*,products(title)')]);
set({ads:a.data||[],users:b.data||[],reports:c.data||[]})}
useEffect(()=>{if(u)load()},[u]);
if(!d)return<p>শুধু অ্যাডমিনের জন্য।</p>;
const act=async q=>{if(await run(q)){load();m.load()}};
const ad=(id,v)=>act(sb.from('products').update(v).eq('id',id));
const del=(t,id)=>confirm('মুছে ফেলবেন?')&&act(sb.from(t).delete().eq('id',id));
const add=(t,extra={})=>{const name=prompt('নাম লিখুন');if(name)act(sb.from(t).insert({name,...extra}))};
const B=({f,children})=><button className="mr-3 underline" onClick={f}>{children}</button>;
return<><h1>অ্যাডমিন প্যানেল</h1><p>ব্যবহারকারী {d.users.length} | বিজ্ঞাপন {d.ads.length} | অপেক্ষমাণ {d.ads.filter(p=>p.status==='pending').length} | রিপোর্ট {d.reports.length}</p>
<h2>বিজ্ঞাপন</h2>{[...d.ads].sort((a,b)=>(b.status==='pending')-(a.status==='pending')).map(p=><div key={p.id} className="card p-2"><Link href={'/ad/'+p.id}>{p.title} ({p.status})</Link><div>
<B f={()=>ad(p.id,{status:'approved'})}>অনুমোদন</B><B f={()=>ad(p.id,{status:'rejected'})}>বাতিল</B><B f={()=>ad(p.id,{featured:!p.featured})}>{p.featured?'ফিচার্ড সরান':'ফিচার্ড করুন'}</B><B f={()=>del('products',p.id)}>মুছুন</B></div></div>)}
<h2>রিপোর্ট</h2>{d.reports.map(x=><div key={x.id} className="card p-2"><Link href={'/ad/'+x.product_id}>{x.products?.title}</Link>: {x.reason} <B f={()=>del('reports',x.id)}>সমাধান হয়েছে</B></div>)}
<h2>ব্যবহারকারী</h2>{d.users.map(x=><div key={x.id} className="card p-2">{x.name}, {x.phone} <B f={()=>act(sb.rpc('set_blocked',{uid:x.id,val:!x.blocked}))}>{x.blocked?'আনব্লক':'ব্লক'}</B></div>)}
<h2>ইউনিয়ন ও গ্রাম</h2><B f={()=>add('unions')}>+ ইউনিয়ন</B>
{m.unions.map(n=><div key={n.id} className="card p-2"><b>{n.name}</b> <B f={()=>add('villages',{union_id:n.id})}>+ গ্রাম</B><div>{m.villages.filter(v=>v.union_id===n.id).map(v=><B key={v.id} f={()=>del('villages',v.id)}>{v.name} ✕</B>)}</div></div>)}
<h2>ক্যাটাগরি</h2><B f={()=>add('categories')}>+ ক্যাটাগরি</B><div>{m.categories.map(c=><B key={c.id} f={()=>del('categories',c.id)}>{c.name} ✕</B>)}</div></>}

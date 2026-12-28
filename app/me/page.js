'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {sb,useUser,useMeta,Opts,Card,run} from '@/lib/sb';
const st={pending:'অপেক্ষমাণ',approved:'সক্রিয়',rejected:'বাতিল',sold:'বিক্রিত'};
export default function Me(){const u=useUser(),m=useMeta();const[me,setMe]=useState();const[ads,set]=useState([]);const[tab,setTab]=useState('');
const load=()=>{sb.from('profiles').select().eq('id',u.id).single().then(r=>setMe(r.data));
sb.from('products').select().eq('user_id',u.id).order('created_at',{ascending:false}).then(r=>set(r.data||[]))};
useEffect(()=>{if(u)load()},[u]);
if(!u)return<Link className="btn" href="/auth">লগইন করুন</Link>;if(!me)return<p>লোড হচ্ছে…</p>;
async function save(e){e.preventDefault();if(await run(sb.from('profiles').update({name:me.name,union_id:me.union_id||null,village_id:me.village_id||null}).eq('id',u.id)))alert('সংরক্ষণ হয়েছে')}
const act=async q=>{if(await run(q))load()};
return<>{me.is_admin&&<Link href="/admin" className="btn alt">অ্যাডমিন প্যানেল</Link>}
<form onSubmit={save} className="card space-y-2 p-3"><h2>প্রোফাইল</h2>
<input className="field" required value={me.name} onChange={e=>setMe({...me,name:e.target.value})}/><p>{me.phone}</p>
<select className="field" value={me.union_id||''} onChange={e=>setMe({...me,union_id:e.target.value,village_id:null})}><Opts label="ইউনিয়ন" list={m.unions}/></select>
<select className="field" value={me.village_id||''} onChange={e=>setMe({...me,village_id:e.target.value})}><Opts label="গ্রাম" list={m.villages.filter(v=>v.union_id==me.union_id)}/></select>
<button className="btn">সংরক্ষণ করুন</button> <button type="button" className="underline" onClick={()=>sb.auth.signOut()}>লগআউট</button></form>
<h2>আমার পণ্য</h2><p>মোট ভিউ: {ads.reduce((a,p)=>a+p.views,0)}</p>
<div className="flex flex-wrap gap-2">{[['','সব'],...Object.entries(st)].map(([k,t])=><button key={k} className={'btn '+(tab===k?'alt':'')} onClick={()=>setTab(k)}>{t} ({ads.filter(p=>!k||p.status===k).length})</button>)}</div>
<div className="grid grid-cols-2 gap-3 md:grid-cols-4">{ads.filter(p=>!tab||p.status===tab).map(p=><div key={p.id}><Card p={p}/>
<p className="text-sm">{st[p.status]}, {p.views} ভিউ</p><div className="flex gap-3 underline"><Link href={'/sell?id='+p.id}>এডিট</Link>
{p.status==='approved'&&<button onClick={()=>act(sb.from('products').update({status:'sold'}).eq('id',p.id))}>বিক্রিত</button>}
<button onClick={()=>confirm('মুছে ফেলবেন?')&&act(sb.from('products').delete().eq('id',p.id))}>মুছুন</button></div></div>)}</div></>}

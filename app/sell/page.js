'use client';
import {useEffect,useState} from 'react';
import {useRouter} from 'next/navigation';
import Link from 'next/link';
import {sb,useUser,useMeta,Opts,run} from '@/lib/sb';
export default function Sell(){const u=useUser(),m=useMeta(),r=useRouter();
const[f,setF]=useState({title:'',price:'',description:'',condition:'used',category_id:'',union_id:'',village_id:'',phone:'',whatsapp:''});
const[files,setFiles]=useState([]);const[old,setOld]=useState([]);const[id,setId]=useState();const[busy,setBusy]=useState(false);
useEffect(()=>{const i=new URLSearchParams(location.search).get('id');if(!i)return;
sb.from('products').select().eq('id',i).single().then(({data})=>{if(!data)return;setId(i);setOld(data.images);setF(x=>Object.fromEntries(Object.keys(x).map(k=>[k,data[k]??''])))})},[]);
const input=(k,p,extra)=><input className="field" placeholder={p} required value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})} {...extra}/>;
const select=(k,label,list,req=true)=><select className="field" required={req} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}><Opts label={label} list={list}/></select>;
async function submit(e){e.preventDefault();
if(files.length>10||(!files.length&&!old.length))return alert('১ থেকে ১০টি ছবি দিন');
setBusy(true);let images=files.length?[]:old;
for(const file of files){const path=`${u.id}/${crypto.randomUUID()}`;
if(!await run(sb.storage.from('ads').upload(path,file)))return setBusy(false);
images.push(sb.storage.from('ads').getPublicUrl(path).data.publicUrl)}
const row={...f,village_id:f.village_id||null,images};
const ok=await run(id?sb.from('products').update(row).eq('id',id):sb.from('products').insert(row));
setBusy(false);if(ok){alert('জমা হয়েছে। অনুমোদনের পর প্রকাশ হবে।');r.push('/me')}}
if(!u)return<Link className="btn" href="/auth">বিক্রি করতে লগইন করুন</Link>;
return<form onSubmit={submit} className="mx-auto max-w-lg space-y-3"><h1>{id?'বিজ্ঞাপন সম্পাদনা':'পণ্য বিক্রি করুন'}</h1>
{input('title','পণ্যের নাম',{minLength:3,maxLength:100})}{input('price','দাম (টাকা)',{type:'number',min:0})}
<textarea className="field" rows={4} required maxLength={2000} placeholder="বিবরণ" value={f.description} onChange={e=>setF({...f,description:e.target.value})}/>
<select className="field" value={f.condition} onChange={e=>setF({...f,condition:e.target.value})}><option value="used">পুরাতন</option><option value="new">নতুন</option></select>
{select('category_id','ক্যাটাগরি',m.categories)}{select('union_id','ইউনিয়ন',m.unions)}
{select('village_id','গ্রাম',m.villages.filter(v=>v.union_id==f.union_id),false)}
{input('phone','মোবাইল নম্বর',{pattern:'01[0-9]{9}'})}{input('whatsapp','WhatsApp নম্বর',{pattern:'01[0-9]{9}',required:false})}
<label className="block">ছবি (১–১০টি, প্রতিটি ৩MB-এর কম){id&&' — নতুন ছবি দিলে আগেরগুলো বদলে যাবে'}
<input type="file" multiple accept="image/jpeg,image/png,image/webp" className="field" onChange={e=>setFiles([...e.target.files])}/></label>
<button disabled={busy} className="btn w-full">{busy?'জমা হচ্ছে…':'বিজ্ঞাপন জমা দিন'}</button></form>}

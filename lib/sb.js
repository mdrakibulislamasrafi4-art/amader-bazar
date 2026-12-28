'use client';
import {createClient} from '@supabase/supabase-js';
import {useEffect,useState} from 'react';
import Link from 'next/link';
export const sb=createClient(process.env.NEXT_PUBLIC_SUPABASE_URL,process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
export function useUser(){const[u,set]=useState();useEffect(()=>{sb.auth.getSession().then(({data})=>set(data.session?.user??null));
const{data}=sb.auth.onAuthStateChange((_,s)=>set(s?.user??null));return()=>data.subscription.unsubscribe()},[]);return u}
export function useMeta(){const[m,set]=useState({unions:[],villages:[],categories:[]});
const load=()=>Promise.all(['unions','villages','categories'].map(t=>sb.from(t).select().order('id'))).then(([a,b,c])=>set({unions:a.data||[],villages:b.data||[],categories:c.data||[]}));
useEffect(()=>{load()},[]);return{...m,load}}
export const run=async q=>{const r=await q;if(r.error)alert(r.error.message);return!r.error};
export const Opts=({list,label})=><><option value="">{label}</option>{list.map(x=><option key={x.id} value={x.id}>{x.name}</option>)}</>;
export const taka=n=>'৳ '+Number(n).toLocaleString('bn-BD');
export const Card=({p})=><Link href={'/ad/'+p.id} className="card overflow-hidden">
<img src={p.images[0]} alt={p.title} className="aspect-square w-full object-cover"/>
<div className="p-2"><p className="line-clamp-2">{p.title}</p><b className="text-river">{taka(p.price)}</b>
{p.featured&&<span className="ml-2 rounded bg-paddy px-1 text-xs">ফিচার্ড</span>}{p.status==='sold'&&<span className="ml-2 text-red-700">বিক্রি হয়েছে</span>}</div></Link>;
export const Grid=({items})=>items.length?<div className="grid grid-cols-2 gap-3 md:grid-cols-4">{items.map(p=><Card key={p.id} p={p}/>)}</div>:<p className="py-6">এখনো কোনো বিজ্ঞাপন নেই।</p>;

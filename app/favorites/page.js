'use client';
import {useEffect,useState} from 'react';
import Link from 'next/link';
import {sb,useUser,Grid} from '@/lib/sb';
export default function Fav(){const u=useUser();const[l,set]=useState([]);
useEffect(()=>{if(u)sb.from('favorites').select('products(*)').then(({data})=>set((data||[]).map(x=>x.products).filter(Boolean)))},[u]);
return u?<><h1>পছন্দের পণ্য</h1><Grid items={l}/></>:<Link className="btn" href="/auth">লগইন করুন</Link>}

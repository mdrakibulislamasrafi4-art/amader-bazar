'use client';
import {useState} from 'react';
import {useRouter} from 'next/navigation';
import {sb,run} from '@/lib/sb';
export default function Auth(){const[reg,setReg]=useState(false);const r=useRouter();
async function submit(e){e.preventDefault();const{name,phone,password}=Object.fromEntries(new FormData(e.target));
const email=phone+'@amaderbazar.app';
if(await run(reg?sb.auth.signUp({email,password,options:{data:{name}}}):sb.auth.signInWithPassword({email,password})))r.push('/me')}
return<form onSubmit={submit} className="mx-auto max-w-sm space-y-3"><h1>{reg?'নতুন অ্যাকাউন্ট':'লগইন'}</h1>
{reg&&<input name="name" className="field" placeholder="আপনার নাম" required/>}
<input name="phone" className="field" placeholder="মোবাইল নম্বর (01XXXXXXXXX)" pattern="01[0-9]{9}" required/>
<input name="password" type="password" className="field" placeholder="পাসওয়ার্ড" minLength={8} required/>
<button className="btn w-full">{reg?'রেজিস্ট্রেশন করুন':'লগইন করুন'}</button>
<button type="button" className="underline" onClick={()=>setReg(!reg)}>{reg?'অ্যাকাউন্ট আছে? লগইন':'নতুন অ্যাকাউন্ট খুলুন'}</button></form>}

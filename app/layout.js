import './globals.css';
import Link from 'next/link';
export const metadata={title:'আমাদের বাজার',description:'আপনার এলাকার কেনাবেচা, এখন হাতের মুঠোয়।'};
const nav=[['/','হোম'],['/#cat','ক্যাটাগরি'],['/sell','বিক্রি করুন'],['/favorites','পছন্দের'],['/me','প্রোফাইল']];
export default function Layout({children}){return<html lang="bn"><body className="pb-20">
<header className="bg-river text-white"><div className="mx-auto flex max-w-5xl items-center justify-between p-3">
<Link href="/" className="font-display text-2xl">আমাদের বাজার</Link>
<div className="flex gap-2"><Link href="/auth" className="p-2">লগইন</Link><Link href="/sell" className="btn alt">বিক্রি করুন</Link></div></div></header>
<main className="mx-auto max-w-5xl space-y-4 p-3">{children}</main>
<nav className="fixed inset-x-0 bottom-0 grid grid-cols-5 border-t bg-white text-center text-sm md:hidden">{nav.map(([h,t])=><Link key={h} href={h} className="py-4">{t}</Link>)}</nav>
</body></html>}

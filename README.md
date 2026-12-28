# আমাদের বাজার — ডিপ্লয় করার ধাপ
1. supabase.com-এ নতুন প্রজেক্ট খুলুন।
2. SQL Editor-এ `supabase/schema.sql` পুরোটা পেস্ট করে Run করুন (একবার)।
3. Authentication → Sign In / Providers → Email: চালু রাখুন, **Confirm email বন্ধ করুন**।
4. Project Settings থেকে Project URL ও anon (publishable) key নিন।
5. কম্পিউটারে: `.env.example` কপি করে `.env.local` বানান, মান বসান, তারপর `npm install` ও `npm run dev`।
6. GitHub-এ কোড তুলুন → vercel.com → Import → দুটি environment variable দিন → Deploy।
7. সাইটে রেজিস্ট্রেশন করে SQL Editor-এ চালান:
   `update profiles set is_admin=true where phone='01XXXXXXXXX';`
8. অ্যাডমিন প্যানেল থেকে গ্রামের নাম যোগ করুন।

## এখনো বাকি
মেসেজিং, প্রোফাইল ছবি, ব্যানার, বিজনেস প্রোফাইল, AdSense, bKash/Nagad, OTP যাচাই ও পাসওয়ার্ড রিসেট।

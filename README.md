# Nahid world wide Overseas

## VS Code এ চালানো
1. Node.js (LTS) ইনস্টল করুন।
2. zip খুলে `nahid` ফোল্ডারটি VS Code এ খুলুন।
3. Terminal এ: `npm install`
4. `.env.example` কপি করে নাম দিন `.env`
5. `npm start` দিয়ে http://localhost:3000 খুলুন।
SMTP খালি থাকলে OTP কোডটি Terminal এ দেখা যাবে।

## ইমেইলে OTP পাঠানো
`.env` এ SMTP_HOST=smtp.hostinger.com, SMTP_PORT=465, SMTP_USER=আপনার ইমেইল, SMTP_PASS=ইমেইলের পাসওয়ার্ড।

## GitHub
`git init`, `git add .`, `git commit -m "first"`, তারপর GitHub এ Private repository বানিয়ে সেখানে দেখানো push কমান্ডগুলো চালান।

## Hostinger
1. Websites > Create site > Web App > Import Git repository
2. Start command: `npm start`, entry file: `server.js`
3. Environment variables: `.env` এর সব মান দিন, NODE_ENV=production, SESSION_SECRET লম্বা গোপন লেখা।
4. **জরুরি:** DATA_DIR এ অ্যাপ ফোল্ডারের বাইরের একটি স্থায়ী ফোল্ডারের পুরো path দিন, নাহলে নতুন deploy এ কাস্টমারের তথ্য মুছে যেতে পারে।

## পরিবর্তন
- লোগো: `public/logo.svg`
- লেখা ও motto: `public/index.html` এবং `public/app.js` (দুই ভাষা)
- রং ও ডিজাইন: `public/style.css`
- কাস্টমার তথ্য: `data/users.json`

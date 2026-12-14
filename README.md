# Chess Arena

Bitta qurilmada ikki kishi o‘ynaydigan professional shaxmat sayti (Next.js App Router, TypeScript, Tailwind CSS v4, chess.js).

## Ishga tushirish

> Loyiha papkasi: `chess-arena` (bu README joylashgan papka). Avval shu papkaga kiring:

```powershell
cd "C:\Users\stech\Desktop\CHEES .COM\chess-arena"
npm install
npm run dev
```

Keyin brauzerda oching: http://localhost:3000

Sahifalar:

- `/` — bosh sahifa
- `/play` — ism kiritib o‘yin boshlash
- `/game?white=...&black=...` — shaxmat o‘yini
- `/rules` — o‘yin qoidalari
- `/settings` — ovoz sozlamalari

## Xususiyatlar

- To‘liq shaxmat qoidalari: qonuniy yurishlar, rokirovka, en passant, piyoda almashinuvi, shoh/mot/pat/durang
- 10 daqiqalik soat — faqat navbatdagi o‘yinchining vaqti kamayadi; vaqt tugasa o‘yin tugaydi
- Bosish yoki sudrab ko‘chirish (sichqoncha va sensor), mumkin yurishlar va oxirgi yurish belgilanadi
- Orqaga qaytarish, taxtani aylantirish, taslim, durang, yangi o‘yin tasdiqlash oynasi
- O‘yin yakuni modali, ovoz effektlari (sozlamadan o‘chirish mumkin), responsive dizayn

## Production build / Vercel

```powershell
npm run build
npm run start
```

Vercel uchun: GitHub repozitoriyasini ulang, framework sozlamasi avtomatik aniqlanadi (Next.js), build buyrug‘i `next build`. Muhit o‘zgaruvchilari va alohida server talab qilinmaydi.

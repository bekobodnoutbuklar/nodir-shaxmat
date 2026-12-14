import Link from "next/link";
import { ArrowLeft, BookOpen } from "lucide-react";

const RULES = [
  {
    title: "Maqsad",
    text: "Raqib qirolini shoh-hamon (checkmate) holatiga keltirish: qirol shoh ostida bo‘lib, hech qayerga qocholmasa,/legal himoya bo‘lmasa — o‘yin tugaydi.",
  },
  {
    title: "Yurish tartibi",
    text: "Oq birinchi yuradi, keyin navbat almashadi. Faqat qonuniy yurishlarga ruxsat beriladi — taxta mumkin bo‘lgan kataklarni belgilaydi.",
  },
  {
    title: "Donalar harakati",
    text: "Piyoda oldinga (ikkinchi qatoridan ikki katak) yuradi va diagonal uradi. Ot L shaklida sakraydi. Fil diagonal, rux to‘g‘ri chiziq, farzin har tomonga, qirol bir katak istalgan tomonga yuradi.",
  },
  {
    title: "Rokirovka (castling)",
    text: "Qirol bilan rux o‘rtasida maxsus yurish. Qirol va rux hali yurmagan bo‘lishi, oraliq kataklar bo‘sh bo‘lishi va qirol shoh ostida bo‘lmasligi kerak.",
  },
  {
    title: "En passant",
    text: "Raqib piyodasi ikki katak oldinga yurib, sizning piyodangiz yoniga kelib tursa, siz uni «o‘tib ketayotgan» deb diagonal urishingiz mumkin.",
  },
  {
    title: "Piyoda almashinuvi (promotion)",
    text: "Piyoda oxirgi qatorga yetganda farzin, rux, fil yoki otga aylanadi. O‘yin sizdan tanlashni so‘raydi.",
  },
  {
    title: "Shoh, mot, pat va durang",
    text: "Shoh — qirol hujum ostida. Mot — shohdan chiqish yo‘li yo‘q. Pat — yurish bor, lekin qonuniy yurish yo‘q (durang). Uch marta takrorlanish, yetarli material yo‘qligi yoki 50 yurish qoidasi ham durang beradi.",
  },
  {
    title: "Vaqt nazorati",
    text: "Har o‘yinchiga 10 daqiqa. Soat faqat navbatdagi o‘yinchi tarafda ishlaydi; yurishdan keyin raqib soati boshlanadi. Vaqt 00:00 bo‘lsa, o‘yin tugaydi va vaqt tugagan o‘yinchi mag‘lub bo‘ladi.",
  },
  {
    title: "Taslim va durang",
    text: "«Taslim bo‘lish» tugmasi navbatdagi o‘yinchini mag‘lub deb topadi. «Durang» tugmasi o‘yinchilar kelishuvi bilan durang e’lon qiladi.",
  },
];

export default function RulesPage() {
  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Bosh sahifaga qaytish
      </Link>
      <h1 className="mt-4 flex items-center gap-2 text-3xl font-bold">
        <BookOpen className="h-8 w-8 text-[#e8b64c]" /> O‘yin qoidalari
      </h1>
      <div className="mt-6 space-y-3">
        {RULES.map((r, i) => (
          <section key={r.title} className="rounded-xl border border-white/10 bg-white/5 p-5">
            <h2 className="font-semibold">
              {i + 1}. {r.title}
            </h2>
            <p className="mt-1.5 leading-relaxed text-white/70">{r.text}</p>
          </section>
        ))}
      </div>
      <Link
        href="/play"
        className="mt-6 inline-block rounded-xl bg-[#e8b64c] px-6 py-3 font-bold text-black transition hover:bg-[#d9a53e]"
      >
        O‘yinni boshlash
      </Link>
    </main>
  );
}

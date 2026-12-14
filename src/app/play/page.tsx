"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Play } from "lucide-react";

export default function PlayPage() {
  const router = useRouter();
  const [whiteName, setWhiteName] = useState("Oq o'yinchi");
  const [blackName, setBlackName] = useState("Qora o'yinchi");

  const start = () => {
    const w = whiteName.trim() || "Oq o'yinchi";
    const b = blackName.trim() || "Qora o'yinchi";
    router.push(`/game?white=${encodeURIComponent(w)}&black=${encodeURIComponent(b)}`);
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" /> Bosh sahifaga qaytish
      </Link>
      <h1 className="mt-4 text-3xl font-bold">Yangi o‘yin</h1>
      <p className="mt-2 text-white/65">
        O‘yinchilarning ismlarini kiriting. Ikkala o‘yinchi ham bitta qurilmada navbat bilan yuradi.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <label htmlFor="white-name" className="mb-2 flex items-center gap-2 font-semibold">
            <span className="inline-block h-4 w-4 rounded-full border border-black/40 bg-white" />
            Oq o‘yinchi
          </label>
          <input
            id="white-name"
            value={whiteName}
            onChange={(e) => setWhiteName(e.target.value)}
            maxLength={24}
            placeholder="Ism"
            className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 outline-none transition focus:border-[#e8b64c]"
          />
          <p className="mt-2 text-sm text-white/50">Oq donalar bilan o‘ynaydi, birinchi yurishni qiladi.</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <label htmlFor="black-name" className="mb-2 flex items-center gap-2 font-semibold">
            <span className="inline-block h-4 w-4 rounded-full border border-white/30 bg-neutral-900" />
            Qora o‘yinchi
          </label>
          <input
            id="black-name"
            value={blackName}
            onChange={(e) => setBlackName(e.target.value)}
            maxLength={24}
            placeholder="Ism"
            className="w-full rounded-lg border border-white/15 bg-black/30 px-3 py-2.5 outline-none transition focus:border-[#e8b64c]"
          />
          <p className="mt-2 text-sm text-white/50">Qora donalar bilan o‘ynaydi.</p>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-white/70">
        Har bir o‘yinchiga <strong className="text-white">10 daqiqa</strong> beriladi. Yurishdan keyin
        soat raqibga o‘tadi. Vaqt tugasa — mag‘lubiyat. Ovoz sozlamasini{" "}
        <Link href="/settings" className="text-[#e8b64c] underline-offset-2 hover:underline">
          sozlamalar
        </Link>{" "}
        sahifasidan o‘zgartirishingiz mumkin.
      </div>

      <button
        onClick={start}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#e8b64c] px-7 py-4 text-lg font-bold text-black shadow-lg transition hover:bg-[#d9a53e] sm:w-auto"
      >
        <Play className="h-5 w-5" /> O‘yinni boshlash
      </button>
    </main>
  );
}

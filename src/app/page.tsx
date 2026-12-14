import Link from "next/link";
import { BookOpen, Crown, Play, Settings, Smartphone, Timer, Trophy, Users } from "lucide-react";

const PREVIEW: string[][] = [
  ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
  ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "♟", "", "", "", ""],
  ["", "", "", "♙", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["♙", "♙", "♙", "♙", "", "♙", "♙", "♙"],
  ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"],
];

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-4 sm:px-6">
      <header className="flex items-center justify-between border-b border-white/10 py-4">
        <div className="flex items-center gap-2">
          <Crown className="h-7 w-7 text-[#e8b64c]" />
          <span className="text-xl font-bold tracking-tight sm:text-2xl">Chess Arena</span>
        </div>
        <nav className="flex items-center gap-2 text-sm sm:gap-4 sm:text-base">
          <Link href="/play" className="text-white/75 transition hover:text-white">
            O&apos;ynash
          </Link>
          <Link href="/rules" className="text-white/75 transition hover:text-white">
            Qoidalar
          </Link>
          <Link href="/settings" className="text-white/75 transition hover:text-white">
            Sozlamalar
          </Link>
        </nav>
      </header>

      <section className="grid flex-1 items-center gap-10 py-10 lg:grid-cols-2">
        <div>
          <p className="mb-3 inline-block rounded-full border border-[#e8b64c]/40 bg-[#e8b64c]/10 px-3 py-1 text-sm font-medium text-[#e8b64c]">
            Ikki kishilik • bitta qurilmada
          </p>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Strategiya. Mahorat. <span className="text-[#e8b64c]">G‘alaba.</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-white/65">
            Do‘stingiz bilan bir ekranda to‘liq qoidali shaxmat o‘ynang: 10 daqiqalik vaqt,
            rokirovka, en passant, piyoda almashinuvi, shoh va mot — hammasi tayyor.
          </p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/play"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#e8b64c] px-7 py-3.5 text-base font-bold text-black shadow-lg transition hover:bg-[#d9a53e]"
            >
              <Play className="h-5 w-5" /> O‘yinni boshlash
            </Link>
            <Link
              href="/rules"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-7 py-3.5 text-base font-medium transition hover:bg-white/10"
            >
              <BookOpen className="h-5 w-5" /> O‘yin qoidalari
            </Link>
            <Link
              href="/settings"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/20 px-7 py-3.5 text-base font-medium transition hover:bg-white/10"
            >
              <Settings className="h-5 w-5" /> Sozlamalar
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Users, title: "2 o‘yinchi", desc: "Bitta qurilmada navbat bilan" },
              { icon: Timer, title: "10 daqiqa", desc: "Har o‘yinchiga vaqt nazorati" },
              { icon: Trophy, title: "To‘liq qoidalar", desc: "Shoh, mot, pat, durang" },
              { icon: Smartphone, title: "Mobilga mos", desc: "Telefon va planshetda qulay" },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-4">
                <Icon className="mb-2 h-6 w-6 text-[#e8b64c]" />
                <h3 className="font-semibold">{title}</h3>
                <p className="mt-1 text-sm text-white/60">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-[520px]">
          <div
            className="grid overflow-hidden rounded-2xl border-4 border-[#3a2a1a] shadow-2xl"
            style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}
            aria-hidden="true"
          >
            {PREVIEW.map((row, r) =>
              row.map((glyph, c) => (
                <div
                  key={`${r}-${c}`}
                  className={`piece-glyph flex aspect-square items-center justify-center ${
                    (r + c) % 2 === 0 ? "bg-[#f0d9b5]" : "bg-[#b58863]"
                  } ${r < 2 ? "text-black" : "text-white"}`}
                  style={{ fontSize: "clamp(20px, 4.5vw, 38px)" }}
                >
                  {glyph}
                </div>
              )),
            )}
          </div>
          <p className="mt-3 text-center text-sm text-white/45">
            Klassik och-qo‘ng‘ir taxta • aniq, ko‘zni charchatmaydigan ranglar
          </p>
        </div>
      </section>

      <footer className="border-t border-white/10 py-5 text-center text-sm text-white/45">
        Chess Arena — bitta qurilmada ikki kishi uchun professional shaxmat. Ro‘yxatdan o‘tish talab qilinmaydi.
      </footer>
    </main>
  );
}

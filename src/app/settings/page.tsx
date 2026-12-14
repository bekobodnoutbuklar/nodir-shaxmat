"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, Settings as SettingsIcon, Volume2, VolumeX } from "lucide-react";

const KEY = "chess-arena-sound";
const EVENT = "chess-arena-sound-change";

function subscribe(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(EVENT, cb);
  };
}

function getSnapshot(): boolean {
  try {
    return window.localStorage.getItem(KEY) !== "off";
  } catch {
    return true;
  }
}

function getServerSnapshot(): boolean {
  return true;
}

export default function SettingsPage() {
  const soundOn = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const toggle = () => {
    const next = !soundOn;
    try {
      window.localStorage.setItem(KEY, next ? "on" : "off");
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(EVENT));
  };

  return (
    <main className="mx-auto min-h-screen w-full max-w-2xl px-4 py-8 sm:px-6">
      <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Bosh sahifaga qaytish
      </Link>
      <h1 className="mt-4 flex items-center gap-2 text-3xl font-bold">
        <SettingsIcon className="h-8 w-8 text-[#e8b64c]" /> Sozlamalar
      </h1>

      <div className="mt-6 rounded-xl border border-white/10 bg-white/5 p-5">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="flex items-center gap-2 font-semibold">
              {soundOn ? <Volume2 className="h-5 w-5 text-[#e8b64c]" /> : <VolumeX className="h-5 w-5 text-white/50" />}
              Ovoz effektlari
            </h2>
            <p className="mt-1 text-sm text-white/60">
              Yurish, urish, shoh va o‘yin yakuni ovozlari. Hozir: {soundOn ? "yoqilgan" : "o‘chirilgan"}.
            </p>
          </div>
          <button
            onClick={toggle}
            role="switch"
            aria-checked={soundOn}
            aria-label="Ovoz effektlarini yoqish/o'chirish"
            className={`relative h-8 w-14 shrink-0 rounded-full transition ${soundOn ? "bg-[#e8b64c]" : "bg-white/20"}`}
          >
            <span
              className={`absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-all ${
                soundOn ? "left-7" : "left-1"
              }`}
            />
          </button>
        </div>
        <p className="mt-3 text-xs text-white/45">Sozlama shu qurilmada saqlanadi va keyingi o‘yinlarga qo‘llanadi.</p>
      </div>

      <div className="mt-4 rounded-xl border border-white/10 bg-white/5 p-5 text-sm text-white/70">
        <h2 className="mb-1 font-semibold text-white">O‘yin formati</h2>
        <p>Ikki kishi, bitta qurilma • 10 daqiqa + navbat almashinuvi soati • ro‘yxatdan o‘tish yo‘q.</p>
      </div>
    </main>
  );
}

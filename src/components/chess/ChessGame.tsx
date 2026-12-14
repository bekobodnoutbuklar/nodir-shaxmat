"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Chess, type Move as ChessMove, type PieceSymbol, type Square } from "chess.js";
import {
  Crown,
  Flag,
  Handshake,
  Home,
  RefreshCw,
  Repeat,
  Trophy,
  Undo2,
  Volume2,
  VolumeX,
} from "lucide-react";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"] as const;
const START_MS = 10 * 60 * 1000;

const GLYPHS: Record<string, string> = {
  wk: "♔",
  wq: "♕",
  wr: "♖",
  wb: "♗",
  wn: "♘",
  wp: "♙",
  bk: "♚",
  bq: "♛",
  br: "♜",
  bb: "♝",
  bn: "♞",
  bp: "♟",
};

const VALUES: Record<PieceSymbol, number> = { p: 1, n: 3, b: 3, r: 5, q: 9, k: 0 };

type Result = { winner: "w" | "b" | null; title: string; reason: string };
type ConfirmState = { title: string; desc: string; confirmLabel: string; action: () => void } | null;

function formatClock(ms: number): string {
  const totalSec = Math.ceil(ms / 1000);
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
}

const SOUND_KEY = "chess-arena-sound";
const SOUND_EVENT = "chess-arena-sound-change";

function subscribeSound(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(SOUND_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(SOUND_EVENT, cb);
  };
}

function getSoundSnapshot(): boolean {
  try {
    return window.localStorage.getItem(SOUND_KEY) !== "off";
  } catch {
    return true;
  }
}

function getSoundServerSnapshot(): boolean {
  return true;
}

export default function ChessGame({
  whiteName,
  blackName,
}: {
  whiteName: string;
  blackName: string;
}) {
  const [game] = useState(() => new Chess());
  const [, setVersion] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [legalFromSelected, setLegalFromSelected] = useState<ChessMove[]>([]);
  const [lastMove, setLastMove] = useState<{ from: Square; to: Square } | null>(null);
  const [orientation, setOrientation] = useState<"w" | "b">("w");
  const [started, setStarted] = useState(false);
  const [whiteMs, setWhiteMs] = useState(START_MS);
  const [blackMs, setBlackMs] = useState(START_MS);
  const [result, setResult] = useState<Result | null>(null);
  const [pendingPromotion, setPendingPromotion] = useState<{ from: Square; to: Square } | null>(null);
  const [confirm, setConfirm] = useState<ConfirmState>(null);
  const soundOn = useSyncExternalStore(subscribeSound, getSoundSnapshot, getSoundServerSnapshot);
  const audioRef = useRef<AudioContext | null>(null);
  const whiteMsRef = useRef(START_MS);
  const blackMsRef = useRef(START_MS);

  const bump = () => setVersion((v) => v + 1);

  const playSound = (kind: "move" | "capture" | "check" | "start" | "end") => {
    if (!soundOn) return;
    try {
      const Ctx = window.AudioContext;
      if (!Ctx) return;
      if (!audioRef.current) audioRef.current = new Ctx();
      const ctx = audioRef.current;
      if (ctx.state === "suspended") void ctx.resume();
      const tone = (freq: number, at: number, dur = 0.09) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        gain.gain.setValueAtTime(0.12, ctx.currentTime + at);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + at + dur);
        osc.connect(gain).connect(ctx.destination);
        osc.start(ctx.currentTime + at);
        osc.stop(ctx.currentTime + at + dur);
      };
      if (kind === "move") tone(620, 0);
      else if (kind === "capture") {
        tone(320, 0);
        tone(210, 0.07);
      } else if (kind === "check") {
        tone(880, 0);
        tone(880, 0.14);
      } else if (kind === "start") {
        tone(523, 0);
        tone(659, 0.1);
        tone(784, 0.2);
      } else {
        tone(784, 0);
        tone(659, 0.12);
        tone(523, 0.24, 0.18);
      }
    } catch {
      // Sound is optional; ignore failures.
    }
  };

  const turn = game.turn();
  const history = game.history({ verbose: true });

  // ---- Timers: only the side to move loses time, after the first move ----
  useEffect(() => {
    if (!started || result) return;
    const active = game.turn();
    const id = setInterval(() => {
      if (active === "w") {
        whiteMsRef.current = Math.max(0, whiteMsRef.current - 100);
        setWhiteMs(whiteMsRef.current);
        if (whiteMsRef.current <= 0) {
          setResult({ winner: "b", title: `${blackName} g'olib!`, reason: "Oq o'yinchining vaqti tugadi." });
          playSound("end");
        }
      } else {
        blackMsRef.current = Math.max(0, blackMsRef.current - 100);
        setBlackMs(blackMsRef.current);
        if (blackMsRef.current <= 0) {
          setResult({ winner: "w", title: `${whiteName} g'olib!`, reason: "Qora o'yinchining vaqti tugadi." });
          playSound("end");
        }
      }
    }, 100);
    return () => clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [game, started, result, lastMove, soundOn, whiteName, blackName]);

  const finishIfNeeded = (move: ChessMove) => {
    if (game.isCheckmate()) {
      setResult({
        winner: move.color,
        title: move.color === "w" ? `${whiteName} g'olib!` : `${blackName} g'olib!`,
        reason: "Shoh-hamon (checkmate) — qirol qocholmaydi.",
      });
      playSound("end");
      return true;
    }
    if (game.isStalemate()) {
      setResult({ winner: null, title: "Durang!", reason: "Pat (stalemate) — qonuniy yurish qolmadi." });
      playSound("end");
      return true;
    }
    if (game.isDraw()) {
      setResult({ winner: null, title: "Durang!", reason: "Durang holati (takrorlanish / 50 yurish / yetarli dona yo'q)." });
      playSound("end");
      return true;
    }
    return false;
  };

  const doMove = (from: Square, to: Square, promotion?: PieceSymbol) => {
    let move: ChessMove;
    try {
      move = game.move({ from, to, promotion });
    } catch {
      return false;
    }
    setStarted(true);
    setLastMove({ from: move.from, to: move.to });
    setSelected(null);
    setLegalFromSelected([]);
    bump();
    const ended = finishIfNeeded(move);
    if (!ended) {
      if (game.isCheck()) playSound("check");
      else if (move.isCapture()) playSound("capture");
      else playSound("move");
    }
    return true;
  };

  /** Try to move selected `from` to `to`. Returns true if handled. */
  const tryMove = (from: Square, to: Square): boolean => {
    const candidates = game.moves({ square: from, verbose: true }).filter((m) => m.to === to);
    if (candidates.length === 0) return false;
    if (candidates[0].isPromotion()) {
      setPendingPromotion({ from, to });
      return true;
    }
    return doMove(from, to);
  };

  const selectSquare = (sq: Square) => {
    setSelected(sq);
    setLegalFromSelected(game.moves({ square: sq, verbose: true }));
  };

  const handleSquare = (sq: Square) => {
    if (result || pendingPromotion) return;
    if (selected && tryMove(selected, sq)) return;
    const piece = game.get(sq);
    if (piece && piece.color === game.turn()) {
      selectSquare(sq);
    } else {
      setSelected(null);
      setLegalFromSelected([]);
    }
  };

  const handleUndo = () => {
    if (result || pendingPromotion) return;
    const undone = game.undo();
    if (!undone) return;
    setSelected(null);
    setLegalFromSelected([]);
    const h = game.history({ verbose: true });
    const last = h[h.length - 1];
    setLastMove(last ? { from: last.from, to: last.to } : null);
    if (h.length === 0) setStarted(false);
    bump();
    playSound("move");
  };

  const resetGame = () => {
    game.reset();
    setSelected(null);
    setLegalFromSelected([]);
    setLastMove(null);
    setStarted(false);
    whiteMsRef.current = START_MS;
    blackMsRef.current = START_MS;
    setWhiteMs(START_MS);
    setBlackMs(START_MS);
    setResult(null);
    setPendingPromotion(null);
    setConfirm(null);
    bump();
    playSound("start");
  };

  const resign = () => {
    const loser = game.turn();
    setResult({
      winner: loser === "w" ? "b" : "w",
      title: loser === "w" ? `${blackName} g'olib!` : `${whiteName} g'olib!`,
      reason: `${loser === "w" ? whiteName : blackName} taslim bo'ldi.`,
    });
    setConfirm(null);
    playSound("end");
  };

  const agreeDraw = () => {
    setResult({ winner: null, title: "Durang!", reason: "O'yinchilar durangga kelishdi." });
    setConfirm(null);
    playSound("end");
  };

  const toggleSound = () => {
    const next = !soundOn;
    try {
      window.localStorage.setItem(SOUND_KEY, next ? "on" : "off");
    } catch {
      // ignore
    }
    window.dispatchEvent(new Event(SOUND_EVENT));
  };

  // Squares in display order
  const ranks = orientation === "w" ? [8, 7, 6, 5, 4, 3, 2, 1] : [1, 2, 3, 4, 5, 6, 7, 8];
  const files = orientation === "w" ? [...FILES] : [...FILES].reverse();
  const targetSquares = new Set(legalFromSelected.map((m) => m.to));

  const kingInCheckSquare: Square | null = (() => {
    if (!game.isCheck()) return null;
    const color = game.turn();
    for (const f of FILES) {
      for (let r = 1; r <= 8; r++) {
        const sq = `${f}${r}` as Square;
        const p = game.get(sq);
        if (p && p.type === "k" && p.color === color) return sq;
      }
    }
    return null;
  })();

  const capturedByWhite = history.filter((m) => m.color === "w" && m.captured).map((m) => m.captured as PieceSymbol);
  const capturedByBlack = history.filter((m) => m.color === "b" && m.captured).map((m) => m.captured as PieceSymbol);
  const materialDiff =
    capturedByWhite.reduce((s, p) => s + VALUES[p], 0) - capturedByBlack.reduce((s, p) => s + VALUES[p], 0);

  const statusText = result
    ? result.title
    : game.isCheck()
      ? `Shoh! Navbat: ${turn === "w" ? whiteName : blackName}`
      : `Navbat: ${turn === "w" ? whiteName : blackName} ${turn === "w" ? "(oq)" : "(qora)"}`;

  const playerBar = (color: "w" | "b") => {
    const isWhite = color === "w";
    const name = isWhite ? whiteName : blackName;
    const ms = isWhite ? whiteMs : blackMs;
    const active = started && !result && turn === color;
    const captured = isWhite ? capturedByWhite : capturedByBlack;
    const capturedColorPrefix = isWhite ? "b" : "w";
    const low = ms < 30_000;
    return (
      <div
        className={`flex items-center justify-between gap-3 rounded-xl border px-4 py-3 ${
          active ? "border-[#e8b64c] bg-white/10" : "border-white/10 bg-white/5"
        }`}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block h-3.5 w-3.5 rounded-full border border-black/40 ${
                isWhite ? "bg-[#f5f5f5]" : "bg-[#222]"
              }`}
            />
            <span className="truncate font-semibold">{name}</span>
            {((isWhite && materialDiff > 0) || (!isWhite && materialDiff < 0)) && (
              <span className="text-sm text-emerald-400">
                +{isWhite ? materialDiff : -materialDiff}
              </span>
            )}
          </div>
          <div className="piece-glyph mt-0.5 text-lg leading-none text-white/80">
            {captured.map((p, i) => (
              <span key={i}>{GLYPHS[`${capturedColorPrefix}${p}`]}</span>
            ))}
          </div>
        </div>
        <div
          className={`rounded-lg px-3 py-1.5 font-mono text-2xl font-bold tabular-nums ${
            low ? "animate-pulse bg-red-500/20 text-red-300" : active ? "bg-[#e8b64c] text-black" : "bg-black/40 text-white/85"
          }`}
        >
          {formatClock(ms)}
        </div>
      </div>
    );
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-3 pb-10 pt-4 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
          >
            <Home className="h-4 w-4" /> Bosh sahifa
          </Link>
          <h1 className="flex items-center gap-2 text-xl font-bold sm:text-2xl">
            <Crown className="h-6 w-6 text-[#e8b64c]" /> Chess Arena
          </h1>
        </div>
        <button
          onClick={toggleSound}
          className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 px-3 py-2 text-sm text-white/80 transition hover:bg-white/10"
          aria-label="Ovozni yoqish/o'chirish"
        >
          {soundOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          {soundOn ? "Ovoz yoqilgan" : "Ovoz o'chirilgan"}
        </button>
      </div>

      <p
        className={`mb-4 rounded-lg px-4 py-2 text-center text-sm font-medium sm:text-base ${
          game.isCheck() && !result ? "bg-red-500/20 text-red-200" : "bg-white/5 text-white/80"
        }`}
        role="status"
      >
        {statusText}
      </p>

      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="mx-auto w-full max-w-[640px]">
          {playerBar(orientation === "w" ? "b" : "w")}

          <div
            className="mt-3 grid touch-manipulation overflow-hidden rounded-xl border-4 border-[#3a2a1a] shadow-2xl"
            style={{ gridTemplateColumns: "repeat(8, minmax(0, 1fr))" }}
          >
            {ranks.map((rank, rowIdx) =>
              files.map((file, colIdx) => {
                const sq = `${file}${rank}` as Square;
                const piece = game.get(sq);
                const isLight = (FILES.indexOf(file) + rank) % 2 === 0;
                const isSelected = selected === sq;
                const isLast = lastMove && (lastMove.from === sq || lastMove.to === sq);
                const isTarget = targetSquares.has(sq);
                const isCheckSq = kingInCheckSquare === sq;
                return (
                  <div
                    key={sq}
                    onClick={() => handleSquare(sq)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      const from = e.dataTransfer.getData("text/plain") as Square;
                      if (from && from !== sq) tryMove(from, sq);
                    }}
                    className={`relative aspect-square ${isLight ? "bg-[#f0d9b5]" : "bg-[#b58863]"} ${
                      isLast ? "shadow-[inset_0_0_0_100px_rgba(255,213,79,0.45)]" : ""
                    } ${isCheckSq ? "shadow-[inset_0_0_0_100px_rgba(239,68,68,0.55)]" : ""} ${
                      isSelected ? "shadow-[inset_0_0_0_4px_rgba(232,182,76,0.95)]" : ""
                    }`}
                    role="button"
                    aria-label={sq}
                  >
                    {colIdx === 0 && (
                      <span
                        className={`absolute left-1 top-0.5 text-[10px] font-bold sm:text-xs ${
                          isLight ? "text-[#b58863]" : "text-[#f0d9b5]"
                        }`}
                      >
                        {rank}
                      </span>
                    )}
                    {rowIdx === 7 && (
                      <span
                        className={`absolute bottom-0.5 right-1 text-[10px] font-bold sm:text-xs ${
                          isLight ? "text-[#b58863]" : "text-[#f0d9b5]"
                        }`}
                      >
                        {file}
                      </span>
                    )}
                    {isTarget && !piece && (
                      <span className="pointer-events-none absolute left-1/2 top-1/2 h-[28%] w-[28%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-black/25" />
                    )}
                    {isTarget && piece && (
                      <span className="pointer-events-none absolute inset-0 rounded-full border-[5px] border-black/25" />
                    )}
                    {piece && (
                      <span
                        draggable={!result && piece.color === turn}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", sq);
                          selectSquare(sq);
                        }}
                        className={`piece-glyph absolute inset-0 flex cursor-grab items-center justify-center ${
                          piece.color === "w" ? "text-white" : "text-black"
                        }`}
                        style={{ fontSize: "clamp(26px, 6.5vw, 50px)" }}
                      >
                        {GLYPHS[`${piece.color}${piece.type}`]}
                      </span>
                    )}
                  </div>
                );
              }),
            )}
          </div>

          <div className="mt-3">{playerBar(orientation === "w" ? "w" : "b")}</div>
        </div>

        <aside className="rounded-xl border border-white/10 bg-white/5 p-4">
          <h2 className="mb-3 font-semibold">Boshqaruv</h2>
          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleUndo}
              disabled={history.length === 0 || !!result}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-medium transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Undo2 className="h-4 w-4" /> Orqaga
            </button>
            <button
              onClick={() => {
                setOrientation((o) => (o === "w" ? "b" : "w"));
                setSelected(null);
                setLegalFromSelected([]);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-medium transition hover:bg-white/20"
            >
              <Repeat className="h-4 w-4" /> Taxtani aylantirish
            </button>
            <button
              onClick={() =>
                setConfirm({
                  title: "Yangi o'yin boshlaysizmi?",
                  desc: "Hozirgi o'yin yakunlanadi va taxta boshlandi holatga qaytadi.",
                  confirmLabel: "Yangi o'yin",
                  action: resetGame,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#e8b64c] px-3 py-2.5 text-sm font-semibold text-black transition hover:bg-[#d9a53e]"
            >
              <RefreshCw className="h-4 w-4" /> Yangi o‘yin
            </button>
            <button
              disabled={!!result}
              onClick={() =>
                setConfirm({
                  title: "Durang taklif qilinasizmi?",
                  desc: `Navbat ${turn === "w" ? whiteName : blackName}da. Durang bilan yakunlash tasdiqlansinmi?`,
                  confirmLabel: "Durang",
                  action: agreeDraw,
                })
              }
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-white/10 px-3 py-2.5 text-sm font-medium transition hover:bg-white/20 disabled:opacity-40"
            >
              <Handshake className="h-4 w-4" /> Durang
            </button>
            <button
              disabled={!!result}
              onClick={() =>
                setConfirm({
                  title: "Taslim bo'lishni tasdiqlaysizmi?",
                  desc: `Navbatdagi o'yinchi (${turn === "w" ? whiteName : blackName}) taslim bo'ladi va raqib g'olib deb topiladi.`,
                  confirmLabel: "Taslim bo'lish",
                  action: resign,
                })
              }
              className="col-span-2 inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-500/20 px-3 py-2.5 text-sm font-medium text-red-200 transition hover:bg-red-500/30 disabled:opacity-40"
            >
              <Flag className="h-4 w-4" /> Taslim bo‘lish
            </button>
          </div>

          <h3 className="mb-2 mt-5 font-semibold">Yurishlar tarixi</h3>
          {history.length === 0 ? (
            <p className="text-sm text-white/50">Hali yurish qilinmadi. Dona ustiga bosing yoki sudrab ko‘chiring.</p>
          ) : (
            <ol className="max-h-64 space-y-1 overflow-y-auto pr-1 text-sm">
              {Array.from({ length: Math.ceil(history.length / 2) }).map((_, i) => (
                <li key={i} className="flex gap-2 rounded bg-black/25 px-2 py-1">
                  <span className="w-7 shrink-0 text-white/40">{i + 1}.</span>
                  <span className="w-20 font-medium">{history[i * 2]?.san}</span>
                  <span className="font-medium text-white/80">{history[i * 2 + 1]?.san ?? ""}</span>
                </li>
              ))}
            </ol>
          )}

          <div className="mt-5 rounded-lg bg-black/25 p-3 text-sm text-white/70">
            <p className="font-medium text-white/90">Qanday o‘ynash kerak?</p>
            <ul className="mt-1 list-disc space-y-1 pl-5">
              <li>Dona ustiga bosing — mumkin yurishlar belgilanadi.</li>
              <li>Keyin belgilangan katakka bosing, yoki donani sudrab tashlang.</li>
              <li>Har o‘yinchiga 10 daqiqa. Vaqt tugasa — mag‘lubiyat.</li>
            </ul>
          </div>
        </aside>
      </div>

      {/* Promotion picker */}
      {pendingPromotion && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-white/15 bg-[#171d24] p-6 text-center shadow-2xl">
            <h2 className="mb-1 text-xl font-bold">Piyodani aylantirish</h2>
            <p className="mb-4 text-sm text-white/60">Qaysi donaga aylantirmoqchisiz?</p>
            <div className="grid grid-cols-4 gap-2">
              {(["q", "r", "b", "n"] as PieceSymbol[]).map((p) => (
                <button
                  key={p}
                  onClick={() => {
                    const { from, to } = pendingPromotion;
                    setPendingPromotion(null);
                    doMove(from, to, p);
                  }}
                  className={`piece-glyph rounded-xl border border-white/15 py-3 text-4xl transition hover:bg-[#e8b64c]/20 ${
                    turn === "w" ? "text-white" : "text-black"
                  } bg-white/5`}
                  aria-label={p}
                >
                  {GLYPHS[`${turn}${p}`]}
                </button>
              ))}
            </div>
            <button
              onClick={() => setPendingPromotion(null)}
              className="mt-4 text-sm text-white/60 underline-offset-2 hover:underline"
            >
              Bekor qilish
            </button>
          </div>
        </div>
      )}

      {/* Confirm modal */}
      {confirm && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="animate-pop-in w-full max-w-sm rounded-2xl border border-white/15 bg-[#171d24] p-6 text-center shadow-2xl">
            <h2 className="mb-2 text-xl font-bold">{confirm.title}</h2>
            <p className="mb-5 text-sm text-white/65">{confirm.desc}</p>
            <div className="flex gap-2">
              <button
                onClick={() => setConfirm(null)}
                className="flex-1 rounded-lg border border-white/20 px-4 py-2.5 font-medium transition hover:bg-white/10"
              >
                Bekor qilish
              </button>
              <button
                onClick={confirm.action}
                className="flex-1 rounded-lg bg-[#e8b64c] px-4 py-2.5 font-semibold text-black transition hover:bg-[#d9a53e]"
              >
                {confirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Game over modal */}
      {result && (
        <div className="animate-fade-in fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
          <div className="animate-pop-in w-full max-w-md rounded-2xl border border-white/15 bg-[#171d24] p-8 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-[#e8b64c]/20">
              {result.winner ? (
                <Trophy className="h-8 w-8 text-[#e8b64c]" />
              ) : (
                <Handshake className="h-8 w-8 text-[#e8b64c]" />
              )}
            </div>
            <h2 className="mb-2 text-2xl font-bold sm:text-3xl">{result.title}</h2>
            <p className="mb-6 text-white/65">{result.reason}</p>
            {result.winner && (
              <p className="piece-glyph mb-6 text-5xl">{GLYPHS[`${result.winner}k`]}</p>
            )}
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                onClick={resetGame}
                className="flex-1 rounded-lg bg-[#e8b64c] px-4 py-3 font-semibold text-black transition hover:bg-[#d9a53e]"
              >
                Yangi o‘yin
              </button>
              <Link
                href="/"
                className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-white/20 px-4 py-3 font-medium transition hover:bg-white/10"
              >
                <Home className="h-4 w-4" /> Bosh sahifaga qaytish
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

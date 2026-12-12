"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { dirtTile, stoneTile, splashes } from "./pixel";

/**
 * TITLE SCREEN — the login shell, drawn the way the game draws it.
 *
 * Everything is CSS: a 16×16 dirt tile repeated at 4× (crisp, nearest-neighbour),
 * a dirt-coloured dim wash, a translucent slate panel, fields sunk into it with
 * a black outline, and stone buttons whose border is a light top/left and a dark
 * bottom/right — the bevel that makes them read as raised rock.
 *
 * Local-only: "logging in" stores a player name in localStorage and walks back
 * to the world. There is no account, no server, no password check. The panel is
 * a fan-tribute pastiche, not a real authentication surface.
 */

const STORAGE_KEY = "btb:player";
const SKIN_KEY = "btb:skin";

type Mode = "login" | "register";
type Phase = "idle" | "connecting" | "error" | "success";

const SKINS = [
  { id: "steve", label: "Steve", shirt: "#00AFAF", sleeve: "#B5856D", pants: "#3A3CA8", face: "#C79A78", hair: "#3B2A1B" },
  { id: "alex", label: "Alex", shirt: "#5DA84A", sleeve: "#E0B7A1", pants: "#9A6234", face: "#EFC7A8", hair: "#C0662F" },
  { id: "creeper", label: "Creeper", shirt: "#5FA83A", sleeve: "#4C8C2E", pants: "#468A2B", face: "#69B23F", hair: "#3C7A24" },
  { id: "enderman", label: "Enderman", shirt: "#16121F", sleeve: "#0C0A12", pants: "#0C0A12", face: "#151020", hair: "#2B1F44" },
];

function readStored(key: string) {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(key) ?? "";
  } catch {
    return "";
  }
}

/** 8×8 face, drawn as pixels so it matches the game's blocky avatar. */
function Head({ skin, size = 64 }: { skin: (typeof SKINS)[number]; size?: number }) {
  const px = size / 8;
  const rows = [
    "hhhhhhhh",
    "hhhhhhhh",
    "hffffffh",
    "hffffffh",
    "hffffffh",
    "hffffffh",
    "hffffffh",
    "hffffffh",
  ];
  const eyes: Record<string, [number, number][]> = {
    steve: [
      [1, 3],
      [2, 3],
      [5, 3],
      [6, 3],
    ],
    alex: [
      [1, 3],
      [2, 3],
      [5, 3],
      [6, 3],
    ],
    creeper: [
      [1, 2],
      [2, 2],
      [5, 2],
      [6, 2],
      [3, 5],
      [4, 5],
      [3, 6],
      [4, 6],
    ],
    enderman: [
      [1, 3],
      [2, 3],
      [5, 3],
      [6, 3],
      [1, 4],
      [2, 4],
      [5, 4],
      [6, 4],
    ],
  };
  const creeperMouth = skin.id === "creeper";
  return (
    <div
      className="relative"
      style={{ width: size, height: size, imageRendering: "pixelated" }}
      aria-hidden
    >
      {rows.map((row, y) =>
        row.split("").map((c, x) => {
          const isEye = (eyes[skin.id] ?? []).some(([ex, ey]) => ex === x && ey === y);
          const mouth =
            creeperMouth && ((x === 3 || x === 4) && (y === 5 || y === 6));
          const color = isEye || mouth ? (skin.id === "enderman" ? "#C9B7FF" : "#101711") : c === "h" && y < 2 ? skin.hair : skin.face;
          return (
            <span
              key={`${x}-${y}`}
              className="absolute"
              style={{ left: x * px, top: y * px, width: px, height: px, background: color }}
            />
          );
        }),
      )}
      {skin.id === "enderman" && (
        <span className="pointer-events-none absolute inset-0" style={{ boxShadow: "inset 0 0 18px rgba(107,79,216,0.55)" }} />
      )}
    </div>
  );
}

function Avatar({ skin }: { skin: (typeof SKINS)[number] }) {
  const px = 4;
  const unit = (n: number) => n * px;
  return (
    <div className="relative" style={{ width: unit(8), height: unit(14) }} aria-hidden>
      {/* head */}
      <div className="absolute left-0 top-0" style={{ width: unit(8), height: unit(8) }}>
        <Head skin={skin} size={unit(8)} />
      </div>
      {/* torso */}
      <div
        className="absolute"
        style={{ left: unit(1), top: unit(8), width: unit(6), height: unit(4), background: skin.shirt }}
      />
      {/* arms */}
      <div className="absolute" style={{ left: 0, top: unit(8), width: unit(1), height: unit(4), background: skin.sleeve }} />
      <div className="absolute" style={{ left: unit(7), top: unit(8), width: unit(1), height: unit(4), background: skin.sleeve }} />
      {/* legs */}
      <div className="absolute" style={{ left: unit(1), top: unit(12), width: unit(3), height: unit(2), background: skin.pants }} />
      <div className="absolute" style={{ left: unit(4), top: unit(12), width: unit(3), height: unit(2), background: skin.pants }} />
      {/* feet */}
      <div className="absolute" style={{ left: unit(1), top: unit(14), width: unit(3), height: unit(0.01) }} />
    </div>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const reduced = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(true);
  const [phase, setPhase] = useState<Phase>("idle");
  const [error, setError] = useState("");
  const [skinId, setSkinId] = useState("steve");
  const [pickSkin, setPickSkin] = useState(false);
  // pick after mount: Math.random() during SSR would break hydration
  const [splash, setSplash] = useState<string>("");
  const userRef = useRef<HTMLInputElement>(null);

  const skin = SKINS.find((s) => s.id === skinId) ?? SKINS[0];

  useEffect(() => {
    setReady(true);
    const stored = readStored(STORAGE_KEY);
    if (stored) setUsername(stored);
    const skinStored = readStored(SKIN_KEY);
    if (skinStored && SKINS.some((s) => s.id === skinStored)) setSkinId(skinStored);
    userRef.current?.focus();
    setSplash(splashes[Math.floor(Math.random() * splashes.length)]);
  }, []);

  const dirt = useMemo(() => (ready ? dirtTile(7) : ""), [ready]);
  const stone = useMemo(() => (ready ? stoneTile() : ""), [ready]);

  const submit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (phase === "connecting") return;
    const name = username.trim();
    if (name.length < 3) {
      setPhase("error");
      setError("Username must be at least 3 characters.");
      return;
    }
    if (password.length < 4) {
      setPhase("error");
      setError("Password must be at least 4 characters.");
      return;
    }
    setError("");
    setPhase("connecting");
    // Honest about what this is: a local session, nothing leaves the browser.
    window.setTimeout(() => {
      try {
        if (remember) {
          window.localStorage.setItem(STORAGE_KEY, name);
          window.localStorage.setItem(SKIN_KEY, skinId);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
          window.sessionStorage.setItem(STORAGE_KEY, name);
        }
      } catch {
        /* private mode — the session simply won't persist */
      }
      setPhase("success");
      window.setTimeout(() => router.push("/"), reduced ? 0 : 700);
    }, reduced ? 120 : 900);
  };

  return (
    <main className="login-screen relative min-h-full w-full overflow-y-auto px-4 py-8">
      {/* ground texture + the dirt wash the game lays over it */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10"
        style={{
          backgroundImage: dirt ? `url(${dirt})` : undefined,
          backgroundSize: "64px 64px",
          imageRendering: "pixelated",
          backgroundColor: "#7a5836",
        }}
      />
      <div aria-hidden className="fixed inset-0 -z-10 bg-[#2b1d0e]/10" />
      <div aria-hidden className="fixed inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,transparent_34%,rgba(0,0,0,0.42)_100%)]" />

      <div className="mx-auto flex min-h-full w-full max-w-[440px] flex-col items-center justify-center py-6">
        {/* logo: the wordmark, with the splash riding its shoulder */}
        <div className="relative mb-7 w-full text-center">
          <h1 className="mc-logo mx-auto inline-block whitespace-nowrap text-[clamp(20px,5vw,38px)] leading-none tracking-[-0.01em]">
            MINECRAFT
          </h1>
          <p className="mc-shadow mt-2 text-[10px] tracking-[0.18em] text-[#c9c9c9]">EXPLORE · CREATE · DISCOVER</p>
          {splash && (
            <span className="mc-splash absolute left-[calc(100%+10px)] top-[22%] hidden md:block" aria-hidden>
              {splash}
            </span>
          )}
        </div>

        {/* the panel */}
        <section className="mc-panel w-full px-5 py-5 sm:px-7 sm:py-6">
          <nav className="mb-5 flex items-stretch border-2 border-black bg-black/25" aria-label="Session mode">
            {(["login", "register"] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => {
                  setMode(m);
                  setPhase("idle");
                  setError("");
                }}
                className={`mc-tab flex-1 py-2.5 text-[11px] tracking-[0.1em] ${mode === m ? "mc-tab-active" : ""}`}
                aria-pressed={mode === m}
              >
                {m === "login" ? "LOG IN" : "REGISTER"}
              </button>
            ))}
          </nav>

          <div className="mb-4 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setPickSkin((v) => !v)}
                className="mc-avatar relative"
                aria-label="Change skin"
                aria-expanded={pickSkin}
                data-cursor="link"
                data-cursor-label="Skin"
              >
                <Avatar skin={skin} />
              </button>
              <div>
                <p className="mc-label">SKIN</p>
                <p className="mc-text text-[11px] text-[#dcdcdc]">{skin.label}</p>
                <button
                  type="button"
                  onClick={() => setPickSkin((v) => !v)}
                  className="mc-shadow mt-0.5 text-[10px] text-[#9fe36a] underline decoration-dotted underline-offset-2 hover:text-[#c4ffa0]"
                >
                  change
                </button>
              </div>
            </div>
            <div className="text-right">
              <p className="mc-label">MODE</p>
              <p className="mc-text text-[11px] text-[#dcdcdc]">{mode === "login" ? "Survival" : "Creative"}</p>
            </div>
          </div>

          <AnimatePresence initial={false}>
            {pickSkin && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.22 }}
                className="overflow-hidden"
              >
                <div className="mb-4 grid grid-cols-4 gap-2 border-2 border-black/60 bg-black/20 p-2">
                  {SKINS.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setSkinId(s.id);
                        setPickSkin(false);
                      }}
                      className={`mc-skin-option flex flex-col items-center gap-1 py-1 ${skinId === s.id ? "mc-skin-option-active" : ""}`}
                      aria-pressed={skinId === s.id}
                      aria-label={`${s.label} skin`}
                    >
                      <span style={{ imageRendering: "pixelated" }}>
                        <Head skin={s} size={28} />
                      </span>
                      <span className="mc-text text-[9px] text-[#cfcfcf]">{s.label}</span>
                    </button>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={submit} noValidate>
            <label className="mc-label mb-1 block" htmlFor="mc-user">
              USERNAME
            </label>
            <input
              id="mc-user"
              ref={userRef}
              value={username}
              onChange={(e) => {
                setUsername(e.target.value.slice(0, 16));
                if (phase === "error") {
                  setPhase("idle");
                  setError("");
                }
              }}
              className="mc-field"
              placeholder="Player"
              autoComplete="username"
              spellCheck={false}
              maxLength={16}
              aria-invalid={phase === "error"}
            />

            <label className="mc-label mb-1 mt-3 block" htmlFor="mc-pass">
              PASSWORD
            </label>
            <input
              id="mc-pass"
              type="password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (phase === "error") {
                  setPhase("idle");
                  setError("");
                }
              }}
              className="mc-field"
              placeholder="••••••••"
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              aria-invalid={phase === "error"}
            />

            <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3">
              <button
                type="button"
                onClick={() => setRemember((v) => !v)}
                className="flex items-center gap-2"
                aria-pressed={remember}
                data-cursor="link"
              >
                <span className={`mc-check ${remember ? "mc-check-on" : ""}`} aria-hidden>
                  {remember ? "✔" : ""}
                </span>
                <span className="mc-shadow text-[10px] text-[#c9c9c9]">Remember me</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setPhase("error");
                  setError("Nothing to recover — this demo stores no accounts.");
                }}
                className="mc-link mc-shadow text-[10px]"
                data-cursor="link"
              >
                Forgot password?
              </button>
            </div>

            <div className="mt-2 min-h-[26px]" aria-live="polite">
              {phase === "error" && <p className="mc-error text-[10px] leading-snug">{error}</p>}
              {phase === "connecting" && <p className="mc-shadow text-[10px] text-[#ffe14d]">Connecting to the world…</p>}
              {phase === "success" && <p className="mc-shadow text-[10px] text-[#9fe36a]">Logged in. Entering the world…</p>}
            </div>

            <div className="mt-1 space-y-2">
              <button type="submit" className="mc-button w-full" disabled={phase === "connecting" || phase === "success"}>
                {mode === "login" ? "LOG IN" : "CREATE ACCOUNT"}
              </button>
              <Link href="/" className="mc-button mc-button-dim block w-full text-center" data-cursor="link">
                PLAY OFFLINE
              </Link>
            </div>
          </form>
        </section>

        <p className="mc-shadow mt-6 max-w-[380px] text-center text-[9px] leading-relaxed text-[#bdbdbd]">
          Local demo session — no account is created and nothing is sent anywhere. Your world is saved in
          this browser only.
        </p>
        <p className="mc-shadow mt-3 text-center text-[9px] leading-relaxed text-[#e8d56b]">
          Fan project · not affiliated with Mojang or Microsoft
        </p>
      </div>

      {/* the vanilla corner button, repurposed as the way back into the site */}
      <Link href="/" className="mc-options" data-cursor="link" data-cursor-label="Back" aria-label="Back to the world">
        <span className="grid grid-cols-2 gap-[3px]" aria-hidden>
          {[0, 1, 2, 3].map((i) => (
            <span
              key={i}
              className="block h-[7px] w-[7px]"
              style={{
                backgroundImage: stone ? `url(${stone})` : undefined,
                backgroundSize: "cover",
                imageRendering: "pixelated",
              }}
            />
          ))}
        </span>
      </Link>

      <p className="mc-shadow pointer-events-none fixed bottom-2 right-3 text-[10px] text-[#e0e0e0]/80">
        Minecraft · independent concept
      </p>
    </main>
  );
}

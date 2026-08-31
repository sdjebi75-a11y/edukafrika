import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Icon, type IconName } from "./icons";
import { ETAPES } from "../data/systeme";

/* ------------------------------ Toasts ----------------------------- */

type TypeToast = "succes" | "erreur" | "info";

interface Toast {
  id: number;
  type: TypeToast;
  message: string;
}

interface ContexteToast {
  pousser: (message: string, type?: TypeToast) => void;
}

const CtxToast = createContext<ContexteToast>({ pousser: () => {} });

export function useToast(): ContexteToast {
  return useContext(CtxToast);
}

const STYLE_TOAST: Record<TypeToast, { bord: string; icone: IconName; texte: string }> = {
  succes: { bord: "border-l-vert-600", icone: "bouclierCoche", texte: "text-vert-700" },
  erreur: { bord: "border-l-flamme-600", icone: "alerte", texte: "text-flamme-700" },
  info: { bord: "border-l-bleu-600", icone: "info", texte: "text-bleu-700" },
};

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const compteur = useRef(0);

  const pousser = useCallback((message: string, type: TypeToast = "info") => {
    compteur.current += 1;
    const id = compteur.current;
    setToasts((prev) => [...prev.slice(-3), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  return (
    <CtxToast.Provider value={{ pousser }}>
      {children}
      <div className="pointer-events-none fixed inset-x-3 bottom-20 z-[90] flex flex-col items-center gap-2 md:inset-x-auto md:bottom-6 md:right-6 md:items-end">
        {toasts.map((t) => {
          const s = STYLE_TOAST[t.type];
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
              className={`pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg border border-line border-l-4 ${s.bord} bg-card px-4 py-3 text-left shadow-lg shadow-bleu-950/10 animate-toast-in`}
            >
              <Icon name={s.icone} className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${s.texte}`} />
              <span className="text-sm font-medium leading-snug text-ink">{t.message}</span>
            </button>
          );
        })}
      </div>
    </CtxToast.Provider>
  );
}

/* ------------------------------ Badges ----------------------------- */

type TonBadge = "bleu" | "vert" | "flamme" | "neutre" | "encre";

const TONS_BADGE: Record<TonBadge, string> = {
  bleu: "bg-bleu-100 text-bleu-800 border-bleu-200",
  vert: "bg-vert-100 text-vert-800 border-vert-200",
  flamme: "bg-flamme-100 text-flamme-700 border-flamme-200",
  neutre: "bg-paper text-ink/70 border-line",
  encre: "bg-bleu-900 text-bleu-100 border-bleu-800",
};

export function Badge({
  children,
  ton = "neutre",
  className = "",
}: {
  children: ReactNode;
  ton?: TonBadge;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase ${TONS_BADGE[ton]} ${className}`}
    >
      {children}
    </span>
  );
}

export function PuceEtape({ n, clair = false }: { n: number; clair?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-bold tracking-wide uppercase ${
        clair ? "border-bleu-700 bg-bleu-800/70 text-bleu-100" : "border-bleu-200 bg-bleu-50 text-bleu-700"
      }`}
    >
      Étape {n}
    </span>
  );
}

/* --------------------------- Titre section ------------------------- */

export function TitreSection({
  surtitre,
  titre,
  texte,
  clair = false,
}: {
  surtitre: string;
  titre: string;
  texte?: string;
  clair?: boolean;
}) {
  return (
    <div className="max-w-2xl">
      <p
        className={`mb-2 text-xs font-bold tracking-[0.2em] uppercase ${
          clair ? "text-vert-300" : "text-vert-600"
        }`}
      >
        {surtitre}
      </p>
      <h2
        className={`font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl ${
          clair ? "text-paper" : "text-bleu-950"
        }`}
      >
        {titre}
      </h2>
      {texte ? (
        <p className={`mt-3 text-base leading-relaxed ${clair ? "text-bleu-200" : "text-ink/70"}`}>{texte}</p>
      ) : null}
    </div>
  );
}

/* --------------------- Révélation au défilement --------------------- */

export function Reveal({
  children,
  delay = 0,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entrees) => {
        if (entrees[0].isIntersecting) {
          el.classList.add("est-visible");
          obs.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: "0px 0px -40px 0px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* --------------------- Panneau « en construction » ------------------- */

export function PanneauEtape({
  etape,
  titre,
  texte,
  points,
  children,
}: {
  etape: number;
  titre: string;
  texte: string;
  points: string[];
  children?: ReactNode;
}) {
  const def = ETAPES.find((e) => e.n === etape);
  return (
    <div className="rounded-xl border border-line bg-card shadow-sm">
      <div className="flex flex-wrap items-center gap-3 border-b border-dashed border-line px-5 py-4 sm:px-7">
        <PuceEtape n={etape} />
        <span className="inline-flex items-center gap-2 text-xs font-semibold text-flamme-600">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-flamme-400 opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-flamme-500" />
          </span>
          En construction
        </span>
        {def ? <span className="ml-auto hidden text-xs text-ink/50 sm:block">{def.statut === "en-cours" ? "Travail en cours" : "À venir"}</span> : null}
      </div>
      <div className="px-5 py-6 sm:px-7 sm:py-8">
        <h2 className="font-display text-2xl font-bold text-bleu-950 sm:text-3xl">{titre}</h2>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink/70">{texte}</p>
        <ul className="mt-5 grid gap-2.5 sm:grid-cols-2">
          {points.map((p) => (
            <li key={p} className="flex items-start gap-2.5 text-sm text-ink/80">
              <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-600" />
              {p}
            </li>
          ))}
        </ul>
        {children}
      </div>
    </div>
  );
}

/* --------------------------- Bande kente ---------------------------- */

export function KenteStrip({ className = "" }: { className?: string }) {
  const couleurs = ["#0E3A5D", "#17794F", "#E8842C", "#092A45", "#2F8C63", "#B05D15"];
  return (
    <div aria-hidden="true" className={`overflow-hidden leading-none ${className}`}>
      <svg className="block h-2.5 w-full" preserveAspectRatio="none" viewBox="0 0 120 10">
        {Array.from({ length: 24 }).map((_, i) => (
          <polygon
            key={i}
            points={`${i * 5},10 ${i * 5 + 2.5},0 ${i * 5 + 5},10`}
            fill={couleurs[i % couleurs.length]}
            opacity="0.85"
          />
        ))}
      </svg>
    </div>
  );
}

/* --------------------------- État vide ------------------------------ */

export function EtatVide({
  icone,
  titre,
  texte,
  children,
}: {
  icone: IconName;
  titre: string;
  texte: string;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-bleu-200 bg-bleu-50/50 px-6 py-12 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full border border-bleu-200 bg-card text-bleu-600">
        <Icon name={icone} className="h-6 w-6" />
      </span>
      <h3 className="mt-4 font-display text-xl font-bold text-bleu-950">{titre}</h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-ink/65">{texte}</p>
      {children}
    </div>
  );
}

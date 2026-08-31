import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CYCLES,
  ETAPES,
  MATIERES,
  matieresDuNiveau,
  serieDuNiveau,
  type Niveau,
} from "../data/systeme";
import { Icon } from "../components/icons";
import { Badge, KenteStrip, Reveal, TitreSection } from "../components/ui";
import { useSession } from "../lib/contexte";

const REGLES_PROFS = [
  {
    icone: "chat" as const,
    titre: "Un chat privé par matière",
    texte: "Le Prof de Mathématiques ne voit jamais tes échanges avec le Prof de Français.",
  },
  {
    icone: "toque" as const,
    titre: "Contextualisé à ta classe",
    texte: "Chaque Prof reçoit ta matière, ton niveau et ta série (A, C ou D) si tu es au lycée.",
  },
  {
    icone: "bouclierCoche" as const,
    titre: "Honnête par défaut",
    texte: "Question hors sujet ou réponse non vérifiée : il le dit clairement, sans inventer.",
  },
  {
    icone: "croix" as const,
    titre: "Aucune IA générale",
    texte: "Aucune question n'est redirigée vers un robot généraliste. Chaque matière a son Prof.",
  },
];

const ETAPES_PARCOURS = [
  {
    n: 1,
    titre: "Choisis ta classe",
    texte: "13 niveaux du système ivoirien : de la 6e à la Terminale A, C ou D.",
  },
  {
    n: 2,
    titre: "Pose tes questions au Prof de la matière",
    texte: "Photo d'exercice, cours manuscrit, point incompris : chaque matière a son Prof IA dédié.",
  },
  {
    n: 2 + 3,
    titre: "Travaille sur de vrais sujets officiels",
    texte: "BEPC et BAC, avec source et année. Jamais un exercice présenté comme un sujet d'examen.",
  },
  {
    n: 6,
    titre: "Tes parents suivent en confiance",
    texte: "Notes, bulletins, absences et devoirs dans un espace sécurisé, en lecture seule.",
  },
];

function CarteDesNiveaux() {
  const [cycleActif, setCycleActif] = useState<"college" | "lycee">("college");
  const [niveauChoisi, setNiveauChoisi] = useState<Niveau>("3e");
  const navigation = useNavigate();
  const cycle = CYCLES.find((c) => c.id === cycleActif)!;
  const matieres = matieresDuNiveau(niveauChoisi);
  const serie = serieDuNiveau(niveauChoisi);

  return (
    <div className="rounded-2xl border border-line bg-card shadow-xl shadow-bleu-950/8">
      <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          <p className="text-[11px] font-bold tracking-[0.18em] text-vert-600 uppercase">
            Carte du système éducatif ivoirien
          </p>
          <h2 className="font-display text-lg font-bold text-bleu-950">Choisis ta classe</h2>
        </div>
        <span className="hidden rounded-lg bg-bleu-50 px-3 py-1.5 text-xs font-bold text-bleu-800 sm:block">
          13 niveaux · 13 matières
        </span>
      </div>

      <div className="px-5 py-4">
        <div className="grid grid-cols-2 gap-1 rounded-lg bg-paper p-1" role="tablist">
          {CYCLES.map((c) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={cycleActif === c.id}
              onClick={() => {
                setCycleActif(c.id);
                setNiveauChoisi(c.niveaux[0]);
              }}
              className={`rounded-md px-3 py-2 text-sm font-bold transition ${
                cycleActif === c.id
                  ? "bg-bleu-800 text-paper shadow-sm"
                  : "text-ink/60 hover:text-ink"
              }`}
            >
              {c.nom}
            </button>
          ))}
        </div>
        <p className="mt-2 text-xs text-ink/55">{cycle.detail}</p>

        <div className="mt-3 flex flex-wrap gap-2">
          {cycle.niveaux.map((n) => {
            const actif = niveauChoisi === n;
            return (
              <button
                key={n}
                type="button"
                onClick={() => setNiveauChoisi(n)}
                aria-pressed={actif}
                className={`rounded-lg border px-3 py-2 text-sm font-bold transition-all duration-200 active:scale-95 ${
                  actif
                    ? "-translate-y-0.5 border-vert-600 bg-vert-600 text-paper shadow-md shadow-vert-600/25"
                    : "border-line bg-card text-ink/70 hover:-translate-y-0.5 hover:border-vert-400 hover:text-vert-700"
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>

        <div key={niveauChoisi} className="mt-4 animate-pop">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold tracking-wide text-ink/55 uppercase">
              Matières en {niveauChoisi}
            </span>
            {serie ? <Badge ton="bleu">Série {serie}</Badge> : null}
            <Badge ton="vert">{matieres.length} matières</Badge>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {matieres.map((m) => (
              <span
                key={m.id}
                className="rounded-md border border-line bg-paper px-2 py-1 text-xs font-medium text-ink/75"
              >
                {m.nom}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-line bg-paper/60 px-5 py-4">
        <button
          type="button"
          onClick={() => navigation("/auth?mode=inscription&role=eleve&niveau=" + encodeURIComponent(niveauChoisi))}
          className="group flex w-full items-center justify-center gap-2 rounded-lg bg-vert-600 px-4 py-3 text-sm font-bold text-paper transition hover:bg-vert-700 active:scale-[0.99]"
        >
          Je suis en {niveauChoisi} — créer mon compte élève
          <Icon name="fleche" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </button>
      </div>
    </div>
  );
}

export function Accueil() {
  const { utilisateur } = useSession();

  return (
    <div>
      {/* ------------------------- Ouverture : la carte scolaire ------------------------- */}
      <section className="pattern-weave relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:pt-16">
          <div className="lg:col-span-6">
            <div className="flex flex-wrap items-center gap-2">
              <Badge ton="vert">Open source — Licence MIT</Badge>
              <Badge ton="bleu">Programme ivoirien</Badge>
            </div>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-bleu-950 sm:text-5xl lg:text-[3.4rem]">
              Le BEPC et le BAC se préparent{" "}
              <span className="relative inline-block text-vert-600">
                matière par matière.
                <svg
                  viewBox="0 0 220 10"
                  className="absolute -bottom-1.5 left-0 w-full"
                  aria-hidden="true"
                  preserveAspectRatio="none"
                >
                  <path d="M3 7c40-5 140-5 214-2" stroke="#E8842C" strokeWidth="4" strokeLinecap="round" fill="none" />
                </svg>
              </span>
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink/70">
              EDUK'AFRIKA accompagne les élèves ivoiriens de la 6e à la Terminale :
              un Prof IA dédié pour chacune des 13 matières, de vrais sujets officiels
              du BEPC et du Baccalauréat, et un espace parental sécurisé.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              {utilisateur ? (
                <Link
                  to="/compte"
                  className="group inline-flex items-center gap-2 rounded-lg bg-bleu-800 px-5 py-3 text-sm font-bold text-paper shadow-md shadow-bleu-950/20 transition hover:bg-bleu-700 active:scale-[0.98]"
                >
                  Ouvrir mon tableau de bord
                  <Icon name="fleche" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              ) : (
                <Link
                  to="/auth?mode=inscription"
                  className="group inline-flex items-center gap-2 rounded-lg bg-bleu-800 px-5 py-3 text-sm font-bold text-paper shadow-md shadow-bleu-950/20 transition hover:bg-bleu-700 active:scale-[0.98]"
                >
                  Créer mon compte gratuit
                  <Icon name="fleche" className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              )}
              <Link
                to="/profs"
                className="inline-flex items-center gap-2 rounded-lg border border-bleu-200 bg-card px-5 py-3 text-sm font-bold text-bleu-800 transition hover:border-bleu-400 hover:bg-bleu-50 active:scale-[0.98]"
              >
                <Icon name="chat" className="h-4 w-4" />
                Découvrir les Profs IA
              </Link>
            </div>
            <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2 text-xs font-semibold text-ink/60">
              <li className="flex items-center gap-1.5">
                <Icon name="cadenas" className="h-3.5 w-3.5 text-vert-600" />
                Mots de passe hachés, jamais en clair
              </li>
              <li className="flex items-center gap-1.5">
                <Icon name="bouclier" className="h-3.5 w-3.5 text-vert-600" />
                Fichiers d'élèves privés
              </li>
              <li className="flex items-center gap-1.5">
                <Icon name="code" className="h-3.5 w-3.5 text-vert-600" />
                Code ouvert, licence MIT
              </li>
            </ul>
          </div>

          <div className="lg:col-span-6">
            <CarteDesNiveaux />
          </div>
        </div>
      </section>

      <KenteStrip />

      {/* --------------------- Un Prof IA par matière (aperçu Étape 2) ------------------- */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <Reveal>
            <TitreSection
              surtitre="Étape 2 — l'esprit du projet"
              titre="13 Profs IA. Pas un robot généraliste."
              texte="Chaque matière a son Prof indépendant, avec son propre chat privé : ton historique de Mathématiques ne sera jamais mélangé avec celui de Français."
            />
            <ul className="mt-7 grid gap-4 sm:grid-cols-2">
              {REGLES_PROFS.map((r) => (
                <li key={r.titre} className="flex gap-3 rounded-xl border border-line bg-card p-4 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-bleu-950/5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-bleu-50 text-bleu-700">
                    <Icon name={r.icone} className="h-4.5 w-4.5" />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-bleu-950">{r.titre}</span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-ink/60">{r.texte}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={120}>
            <div className="rounded-2xl border border-line bg-bleu-950 p-5 shadow-2xl shadow-bleu-950/25 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-vert-600 font-display text-sm font-bold text-paper">
                    MATH
                  </span>
                  <div>
                    <p className="text-sm font-bold text-paper">Prof de Mathématiques</p>
                    <p className="text-xs text-bleu-300">Chat privé · Élève : 3e · BEPC</p>
                  </div>
                </div>
                <Badge ton="vert" className="border-vert-700 bg-vert-900/50 text-vert-300">
                  Aperçu — Étape 2
                </Badge>
              </div>

              <div className="mt-5 space-y-3">
                <div className="ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-bleu-700 px-4 py-3 text-sm text-bleu-50">
                  Prof, je n'arrive pas à factoriser x² − 9. Tu peux m'expliquer ?
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-bl-sm bg-card px-4 py-3 text-sm text-ink">
                  <span className="mb-1 block text-[11px] font-bold tracking-wide text-vert-600 uppercase">
                    Prof de Mathématiques
                  </span>
                  C'est une identité remarquable : x² − 9 = x² − 3² = (x − 3)(x + 3).
                  En 3e, on l'utilise beaucoup pour le BEPC. On s'entraîne sur un autre exemple ?
                </div>
                <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-flamme-200 bg-flamme-50 px-4 py-3 text-sm text-ink/80">
                  <span className="mb-1 block text-[11px] font-bold tracking-wide text-flamme-600 uppercase">
                    Honnêteté
                  </span>
                  Si une question sort de ma matière ou n'est pas vérifiée, je te le dis
                  clairement — je n'invente jamais.
                </div>
              </div>

              <p className="mt-4 border-t border-bleu-900 pt-3 text-[11px] text-bleu-400">
                Illustration du fonctionnement visé à l'Étape 2 — aucun échange réel n'a encore eu lieu.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------- Bandeau des 13 matières ------------------------- */}
      <section className="border-y border-line bg-card py-8">
        <p className="px-4 text-center text-xs font-bold tracking-[0.2em] text-ink/50 uppercase">
          Les 13 matières du programme ivoirien couvertes
        </p>
        <div className="mt-5 overflow-hidden" aria-hidden="true">
          <div className="marquee gap-3">
            {[...MATIERES, ...MATIERES].map((m, i) => (
              <span
                key={`${m.id}-${i}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-full border border-line bg-paper px-4 py-2 text-sm font-semibold text-ink/75"
              >
                <span className="h-2 w-2 rounded-full bg-vert-600" />
                {m.nom}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ Parcours ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <Reveal>
          <TitreSection
            surtitre="Parcours élève"
            titre="Comment ça marche"
            texte="Quatre temps forts, pensés pour un usage simple même avec peu de connexion."
          />
        </Reveal>
        <ol className="mt-10 grid gap-0">
          {ETAPES_PARCOURS.map((e, i) => (
            <Reveal key={e.titre} delay={i * 90}>
              <li className="relative flex gap-5 pb-9 last:pb-0">
                {i < ETAPES_PARCOURS.length - 1 ? (
                  <span className="absolute top-12 left-[21px] h-[calc(100%-3rem)] w-px bg-bleu-200" aria-hidden="true" />
                ) : null}
                <span className="z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-vert-600 bg-card font-display text-base font-bold text-vert-700">
                  {i + 1}
                </span>
                <div className="pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-display text-lg font-bold text-bleu-950">{e.titre}</h3>
                    <Badge ton="bleu">Étape {e.n}</Badge>
                  </div>
                  <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink/65">{e.texte}</p>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
      </section>

      {/* --------------------------- Feuille de route --------------------------- */}
      <section className="pattern-weave-clair bg-bleu-950 py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Reveal>
            <TitreSection
              clair
              surtitre="Transparence produit"
              titre="La feuille de route du projet"
              texte="EDUK'AFRIKA se construit étape par étape, en public. Voici où nous en sommes — sans promesses gonflées ni chiffres inventés."
            />
          </Reveal>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {ETAPES.map((e, i) => (
              <Reveal key={e.n} delay={i * 60}>
                <div
                  className={`flex h-full flex-col rounded-xl border p-5 transition hover:-translate-y-1 ${
                    e.statut === "en-ligne"
                      ? "border-vert-600 bg-vert-900/30"
                      : "border-bleu-800 bg-bleu-900/40 hover:border-bleu-600"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-2xl font-extrabold text-bleu-300">
                      {String(e.n).padStart(2, "0")}
                    </span>
                    {e.statut === "en-ligne" ? (
                      <Badge ton="vert" className="border-vert-700 bg-vert-800/60 text-vert-200">
                        En ligne
                      </Badge>
                    ) : e.statut === "en-cours" ? (
                      <Badge ton="flamme" className="border-flamme-600 bg-flamme-700/30 text-flamme-200">
                        En cours
                      </Badge>
                    ) : (
                      <Badge ton="neutre" className="border-bleu-700 bg-bleu-900 text-bleu-300">
                        À venir
                      </Badge>
                    )}
                  </div>
                  <h3 className="mt-3 font-display text-base font-bold text-paper">{e.titre}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-bleu-300">{e.resume}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------ CTA final ------------------------------ */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Reveal>
          <div className="pattern-weave relative overflow-hidden rounded-2xl border border-line bg-card px-6 py-12 text-center sm:px-12">
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-bleu-950 sm:text-4xl">
              Akouaba sur EDUK'AFRIKA.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-ink/70">
              Crée ton compte en une minute, choisis ta classe et retrouve tes 13 matières.
              Parents, enseignants et administrateurs ont chacun leur espace.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {utilisateur ? (
                <Link
                  to="/compte"
                  className="inline-flex items-center gap-2 rounded-lg bg-vert-600 px-6 py-3 text-sm font-bold text-paper shadow-md shadow-vert-600/25 transition hover:bg-vert-700 active:scale-[0.98]"
                >
                  Mon tableau de bord
                  <Icon name="fleche" className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    to="/auth?mode=inscription"
                    className="inline-flex items-center gap-2 rounded-lg bg-vert-600 px-6 py-3 text-sm font-bold text-paper shadow-md shadow-vert-600/25 transition hover:bg-vert-700 active:scale-[0.98]"
                  >
                    Commencer maintenant
                    <Icon name="fleche" className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/auth"
                    className="inline-flex items-center gap-2 rounded-lg border border-bleu-200 px-6 py-3 text-sm font-bold text-bleu-800 transition hover:bg-bleu-50 active:scale-[0.98]"
                  >
                    J'ai déjà un compte
                  </Link>
                </>
              )}
            </div>
          </div>
        </Reveal>
      </section>
    </div>
  );
}

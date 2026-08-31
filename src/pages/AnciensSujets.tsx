import { useMemo, useState } from "react";
import { EXAMENS, LIBELLE_CORRIGE_MANQUANT, MATIERES } from "../data/systeme";
import { useSession } from "../lib/contexte";
import { Icon } from "../components/icons";
import { Badge, EtatVide, PuceEtape, Reveal, TitreSection } from "../components/ui";

const STRUCTURE = ["Année", "Examen", "Série", "Matière", "Sujet"];

export function AnciensSujets() {
  const { utilisateur } = useSession();
  const [annee, setAnnee] = useState("toutes");
  const [examen, setExamen] = useState("tous");
  const [serie, setSerie] = useState("toutes");
  const [matiere, setMatiere] = useState("toutes");

  /* Aucun sujet n'est préchargé : seuls ceux déposés par l'administration
     seront visibles ici (Étape 5). Cette liste est volontairement vide. */
  const sujets = useMemo(() => [] as string[], []);

  const filtresActifs = [annee !== "toutes", examen !== "tous", serie !== "toutes", matiere !== "toutes"].filter(Boolean).length;

  const CLASSE_SELECT =
    "w-full rounded-lg border border-line bg-card px-3 py-2.5 text-sm font-semibold text-ink transition focus:border-bleu-500 focus:ring-2 focus:ring-bleu-200 focus:outline-none";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <TitreSection
            surtitre="Bibliothèque officielle — Étape 5"
            titre="Anciens sujets d'examen"
            texte="BEPC et Baccalauréat (séries A, C et D). Cette bibliothèque ne contiendra que des sujets réellement déposés et validés par l'administration — jamais d'exercices créés par une IA présentés comme des sujets d'examen."
          />
          <PuceEtape n={5} />
        </div>
      </Reveal>

      {/* ---- Structure ---- */}
      <Reveal delay={80}>
        <div className="mt-7 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
          <p className="text-xs font-bold tracking-wide text-ink/55 uppercase">Classement de la bibliothèque</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {STRUCTURE.map((s, i) => (
              <span key={s} className="flex items-center gap-2">
                <span className="rounded-lg border border-bleu-200 bg-bleu-50 px-3.5 py-2 text-sm font-bold text-bleu-800">
                  {s}
                </span>
                {i < STRUCTURE.length - 1 ? <Icon name="fleche" className="h-4 w-4 text-ink/30" /> : null}
              </span>
            ))}
          </div>
        </div>
      </Reveal>

      {/* ---- Filtres ---- */}
      <Reveal delay={140}>
        <div className="mt-5 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="flex items-center gap-2 text-sm font-bold text-bleu-950">
              <Icon name="filtre" className="h-4 w-4 text-bleu-600" />
              Rechercher et filtrer
            </p>
            <button
              type="button"
              onClick={() => {
                setAnnee("toutes");
                setExamen("tous");
                setSerie("toutes");
                setMatiere("toutes");
              }}
              className="text-xs font-bold text-bleu-700 underline decoration-vert-500 underline-offset-2 transition hover:text-bleu-900"
            >
              Réinitialiser les filtres
            </button>
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-ink/55 uppercase tracking-wide">Année</span>
              <select className={CLASSE_SELECT} value={annee} onChange={(e) => setAnnee(e.target.value)}>
                <option value="toutes">Toutes les années</option>
                <option value="2025" disabled>2025 — dépôt en attente</option>
                <option value="2024" disabled>2024 — dépôt en attente</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-ink/55 uppercase tracking-wide">Examen</span>
              <select className={CLASSE_SELECT} value={examen} onChange={(e) => setExamen(e.target.value)}>
                <option value="tous">Tous les examens</option>
                {EXAMENS.map((ex) => (
                  <option key={ex.id} value={ex.id}>{ex.nom}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-ink/55 uppercase tracking-wide">Série</span>
              <select className={CLASSE_SELECT} value={serie} onChange={(e) => setSerie(e.target.value)}>
                <option value="toutes">Toutes les séries</option>
                <option value="A">Série A</option>
                <option value="C">Série C</option>
                <option value="D">Série D</option>
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-bold text-ink/55 uppercase tracking-wide">Matière</span>
              <select className={CLASSE_SELECT} value={matiere} onChange={(e) => setMatiere(e.target.value)}>
                <option value="toutes">Toutes les matières</option>
                {MATIERES.map((m) => (
                  <option key={m.id} value={m.id}>{m.nom}</option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </Reveal>

      {/* ---- Résultats ---- */}
      <Reveal delay={200}>
        <div className="mt-6">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <p className="text-sm font-bold text-ink/70">
              {sujets.length} sujet{sujets.length > 1 ? "s" : ""} publié{sujets.length > 1 ? "s" : ""}
            </p>
            {filtresActifs > 0 ? <Badge ton="bleu">{filtresActifs} filtre{filtresActifs > 1 ? "s" : ""} actif{filtresActifs > 1 ? "s" : ""}</Badge> : null}
          </div>
          <EtatVide
            icone="fichier"
            titre="Aucun sujet déposé pour l'instant"
            texte="Cette bibliothèque est volontairement vide : seuls les sujets réellement déposés par l'administration (PDF ou image) apparaîtront ici, à l'Étape 5. Chaque sujet affichera obligatoirement sa source et son année."
          >
            <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
              <span className="inline-flex items-center gap-2 rounded-lg border border-flamme-200 bg-flamme-50 px-4 py-2 text-sm font-bold text-flamme-700">
                <Icon name="alerte" className="h-4 w-4" />
                {LIBELLE_CORRIGE_MANQUANT}
              </span>
              <span className="text-xs text-ink/50">
                Mention affichée sur chaque sujet sans corrigé officiel joint.
              </span>
            </div>
          </EtatVide>
        </div>
      </Reveal>

      {/* ---- Règles de publication ---- */}
      <Reveal>
        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-bleu-950">
              <Icon name="bouclierCoche" className="h-5 w-5 text-vert-600" />
              Règles de publication
            </h2>
            <ul className="mt-4 grid gap-3">
              {[
                "Dépôt réservé à l'administration : année, examen, série, matière, source et fichier (PDF ou image).",
                "Chaque sujet publié affiche sa source et son année — sans exception.",
                "Sans corrigé officiel joint : la mention « " + LIBELLE_CORRIGE_MANQUANT + " » est affichée telle quelle.",
                "Un exercice créé par IA ne sera jamais présenté comme un sujet d'examen.",
              ].map((r) => (
                <li key={r} className="flex items-start gap-2.5 text-sm leading-relaxed text-ink/70">
                  <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-600" />
                  {r}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-xl border border-line bg-card p-5 sm:p-6">
            <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-bleu-950">
              <Icon name="cle" className="h-5 w-5 text-bleu-600" />
              Interface d'administration (Étape 5)
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink/65">
              Le formulaire de dépôt — année, examen, série, matière, source, fichier — sera accessible
              aux comptes administrateurs uniquement. En démo, tu peux découvrir le rôle depuis la page de connexion.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge ton="encre">BEPC</Badge>
              <Badge ton="encre">BAC — Série A</Badge>
              <Badge ton="encre">BAC — Série C</Badge>
              <Badge ton="encre">BAC — Série D</Badge>
            </div>
            {utilisateur?.profil === "admin" ? (
              <p className="mt-4 flex items-center gap-2 rounded-lg bg-vert-50 px-3 py-2.5 text-xs font-bold text-vert-800">
                <Icon name="coche" className="h-4 w-4" />
                Tu es administrateur : le dépôt de sujets s'activera ici à l'Étape 5.
              </p>
            ) : (
              <p className="mt-4 text-xs text-ink/50">
                Les documents officiels validés sont séparés des fichiers personnels des élèves.
              </p>
            )}
          </div>
        </div>
      </Reveal>
    </div>
  );
}

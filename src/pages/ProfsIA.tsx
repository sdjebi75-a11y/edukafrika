import { useState } from "react";
import {
  COULEUR_GROUPE,
  MATIERES,
  matiereParId,
  type Niveau,
} from "../data/systeme";
import { useSession } from "../lib/contexte";
import { Icon } from "../components/icons";
import { Badge, PuceEtape, Reveal, TitreSection } from "../components/ui";

export function ProfsIA() {
  const { utilisateur } = useSession();
  const niveauEleve: Niveau | null =
    utilisateur?.profil === "eleve" && utilisateur.niveau ? utilisateur.niveau : null;
  const [choisi, setChoisi] = useState<string | null>(null);

  const profActif = choisi ? matiereParId(choisi) : null;
  const couleur = profActif ? COULEUR_GROUPE[profActif.groupe] : null;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <TitreSection
            surtitre="Profs IA — Étape 2"
            titre="13 professeurs, 13 chats privés"
            texte="Chaque matière dispose de son Prof IA indépendant. Ton historique avec le Prof de Mathématiques ne sera jamais mélangé avec celui du Prof de Français."
          />
          <PuceEtape n={2} />
        </div>
      </Reveal>

      {/* ---- Fiche du Prof sélectionné ---- */}
      {profActif && couleur ? (
        <div className="mt-7 animate-pop">
          <div className={`rounded-xl border-l-4 ${couleur.bord} bg-card p-5 shadow-md shadow-bleu-950/5 sm:p-6`}>
            <div className="flex flex-wrap items-start gap-4">
              <span className={`flex h-14 w-14 items-center justify-center rounded-xl font-display text-sm font-bold ${couleur.fond} ${couleur.texte} border ${couleur.bord}`}>
                {profActif.abrev}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-xl font-bold text-bleu-950">
                    Prof de {profActif.nom}
                  </h2>
                  <Badge ton="bleu">Chat privé · Élève + matière</Badge>
                </div>
                <p className="mt-1 text-sm text-ink/65">
                  Contexte transmis à ce Prof — et à lui seul :
                </p>
                <div className="mt-3 grid gap-2 sm:grid-cols-3">
                  <div className="rounded-lg bg-paper px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wide text-ink/45 uppercase">Matière</p>
                    <p className="text-sm font-bold text-bleu-950">{profActif.nom}</p>
                  </div>
                  <div className="rounded-lg bg-paper px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wide text-ink/45 uppercase">Niveau de l'élève</p>
                    <p className="text-sm font-bold text-bleu-950">{niveauEleve ?? "Choisi à l'inscription"}</p>
                  </div>
                  <div className="rounded-lg bg-paper px-3 py-2.5">
                    <p className="text-[10px] font-bold tracking-wide text-ink/45 uppercase">Série (si lycée)</p>
                    <p className="text-sm font-bold text-bleu-950">
                      {niveauEleve && niveauEleve.includes(" ") ? niveauEleve.split(" ")[1] : "Non concerné"}
                    </p>
                  </div>
                </div>
                <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-ink/55">
                  <Icon name="bouclierCoche" className="mt-0.5 h-3.5 w-3.5 shrink-0 text-vert-600" />
                  Ce Prof répond uniquement dans sa matière. Question hors sujet ou réponse non vérifiée : il le dit clairement, sans inventer. Aucun exercice généré ne sera présenté comme un sujet d'examen.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChoisi(null)}
                className="rounded-lg border border-line p-2 text-ink/50 transition hover:bg-paper hover:text-ink"
                aria-label="Fermer la fiche"
              >
                <Icon name="croix" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* ---- Grille des 13 Profs ---- */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {MATIERES.map((m, i) => {
          const c = COULEUR_GROUPE[m.groupe];
          const actif = choisi === m.id;
          return (
            <Reveal key={m.id} delay={Math.min(i * 40, 320)}>
              <button
                type="button"
                onClick={() => setChoisi(actif ? null : m.id)}
                aria-pressed={actif}
                className={`group flex w-full flex-col rounded-xl border bg-card p-4 text-left transition hover:-translate-y-1 hover:shadow-lg hover:shadow-bleu-950/8 active:scale-[0.99] ${
                  actif ? `${c.bord} ring-2 ring-vert-500` : `${c.bord}`
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`flex h-11 w-11 items-center justify-center rounded-xl font-display text-xs font-bold ${c.fond} ${c.texte} transition group-hover:scale-110`}>
                    {m.abrev}
                  </span>
                  <Icon name="chat" className="h-4.5 w-4.5 text-ink/25 transition group-hover:text-vert-600" />
                </div>
                <h3 className="mt-3 font-display text-base font-bold text-bleu-950">
                  Prof de {m.nom}
                </h3>
                <p className="mt-1 text-[11px] font-semibold text-ink/45">{m.groupe}</p>
                <span className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full border border-line bg-paper px-2.5 py-1 text-[10px] font-bold tracking-wide text-ink/55 uppercase">
                  <span className="h-1.5 w-1.5 rounded-full bg-flamme-500" />
                  Chat privé — Étape 2
                </span>
              </button>
            </Reveal>
          );
        })}
      </div>

      {/* ---- Les 4 règles d'or ---- */}
      <Reveal>
        <div className="mt-10 rounded-xl border border-line bg-bleu-950 pattern-weave-clair p-6 sm:p-8">
          <h2 className="font-display text-xl font-bold text-paper sm:text-2xl">
            Les 4 règles d'or des Profs IA
          </h2>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {[
              "Chaque matière a son Prof indépendant, avec un historique persistant séparé par élève + matière.",
              "Chaque Prof reçoit le contexte de l'élève : matière, niveau, et série (A, C, D) au lycée.",
              "Aucune question n'est redirigée vers une IA générale — le Prof reste dans sa matière.",
              "Réponse non vérifiée ou question hors sujet : le Prof le dit clairement, sans rien inventer.",
            ].map((r, i) => (
              <p key={r} className="flex items-start gap-3 text-sm leading-relaxed text-bleu-200">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-vert-600 font-display text-xs font-bold text-paper">
                  {i + 1}
                </span>
                {r}
              </p>
            ))}
          </div>
        </div>
      </Reveal>
    </div>
  );
}

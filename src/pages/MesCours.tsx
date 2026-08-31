import { useState } from "react";
import {
  COULEUR_GROUPE,
  CYCLES,
  matieresDuNiveau,
  serieDuNiveau,
  type Niveau,
} from "../data/systeme";
import { useSession } from "../lib/contexte";
import { Icon } from "../components/icons";
import { Badge, PuceEtape, Reveal, useToast } from "../components/ui";

export function MesCours() {
  const { utilisateur } = useSession();
  const { pousser } = useToast();
  const niveauDefaut: Niveau =
    utilisateur?.profil === "eleve" && utilisateur.niveau ? utilisateur.niveau : "3e";

  const [cycleActif, setCycleActif] = useState<"college" | "lycee">(
    CYCLES[0].niveaux.includes(niveauDefaut) ? "college" : "lycee"
  );
  const [niveau, setNiveau] = useState<Niveau>(niveauDefaut);

  const matieres = matieresDuNiveau(niveau);
  const serie = serieDuNiveau(niveau);
  const groupes = Array.from(new Set(matieres.map((m) => m.groupe)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-vert-600 uppercase">Mes cours</p>
            <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-bleu-950 sm:text-4xl">
              Les matières de ta classe
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink/65">
              La structure exacte du programme ivoirien selon ton niveau. Les chapitres détaillés et
              les contenus de cours seront organisés ici à l'Étape 4.
            </p>
          </div>
          {utilisateur?.profil === "eleve" ? (
            <Badge ton="vert">Ta classe : {utilisateur.niveau}</Badge>
          ) : (
            <Badge ton="neutre">Mode exploration</Badge>
          )}
        </div>
      </Reveal>

      {/* ---- Sélecteur de niveau ---- */}
      <Reveal delay={80}>
        <div className="mt-7 rounded-xl border border-line bg-card p-4 shadow-sm sm:p-5">
          <div className="flex flex-wrap items-center gap-3">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-paper p-1">
              {CYCLES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => {
                    setCycleActif(c.id);
                    setNiveau(c.niveaux[0]);
                  }}
                  className={`rounded-md px-4 py-2 text-sm font-bold transition ${
                    cycleActif === c.id ? "bg-bleu-800 text-paper shadow-sm" : "text-ink/60 hover:text-ink"
                  }`}
                >
                  {c.nom}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              {CYCLES.find((c) => c.id === cycleActif)!.niveaux.map((n) => (
                <button
                  key={n}
                  type="button"
                  aria-pressed={niveau === n}
                  onClick={() => setNiveau(n)}
                  className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition-all active:scale-95 ${
                    niveau === n
                      ? "border-vert-600 bg-vert-600 text-paper shadow-md shadow-vert-600/25"
                      : "border-line bg-card text-ink/65 hover:-translate-y-0.5 hover:border-vert-400 hover:text-vert-700"
                  }`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-dashed border-line pt-3">
            <span className="text-xs font-bold text-ink/55 uppercase tracking-wide">Classe sélectionnée :</span>
            <Badge ton="bleu">{niveau}</Badge>
            {serie ? <Badge ton="vert">Série {serie} — Baccalauréat</Badge> : <Badge ton="neutre">BEPC en fin de 3e</Badge>}
            <Badge ton="flamme">{matieres.length} matières</Badge>
          </div>
        </div>
      </Reveal>

      {/* ---- Matières groupées ---- */}
      <div key={niveau} className="mt-8 space-y-9 animate-pop">
        {groupes.map((groupe, gi) => {
          const couleur = COULEUR_GROUPE[groupe];
          const liste = matieres.filter((m) => m.groupe === groupe);
          return (
            <Reveal key={groupe} delay={gi * 70}>
              <section>
                <div className="flex items-center gap-3">
                  <span className={`h-3 w-3 rounded-sm ${couleur.puce}`} />
                  <h2 className="font-display text-xl font-bold text-bleu-950">{groupe}</h2>
                  <span className="h-px flex-1 bg-line" />
                  <span className="text-xs font-semibold text-ink/45">{liste.length} matière{liste.length > 1 ? "s" : ""}</span>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {liste.map((m) => (
                    <article
                      key={m.id}
                      className={`group rounded-xl border bg-card p-4 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-bleu-950/8 ${couleur.bord}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`rounded-lg px-2.5 py-1 font-display text-xs font-bold ${couleur.fond} ${couleur.texte}`}>
                          {m.abrev}
                        </span>
                        {m.note ? (
                          <span className="text-[10px] font-bold tracking-wide text-ink/40 uppercase">{m.note}</span>
                        ) : null}
                      </div>
                      <h3 className="mt-3 font-display text-lg font-bold text-bleu-950">{m.nom}</h3>
                      <p className="mt-1 text-xs leading-relaxed text-ink/55">
                        Présente en {niveau}. Chapitres du programme officiel et fiches de révision à l'Étape 4.
                      </p>
                      <div className="mt-3.5 flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            pousser(`Le Prof de ${m.nom} répondra ici dès l'Étape 2 — chat privé, historique séparé.`, "info")
                          }
                          className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${couleur.bord} ${couleur.fond} ${couleur.texte} hover:opacity-80`}
                        >
                          <Icon name="chat" className="h-3.5 w-3.5" />
                          Poser une question
                        </button>
                        <span className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper px-3 py-1.5 text-xs font-semibold text-ink/45">
                          <Icon name="horloge" className="h-3.5 w-3.5" />
                          Cours — Étape 4
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </Reveal>
          );
        })}
      </div>

      <Reveal>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-bleu-200 bg-bleu-50 px-5 py-4">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-bleu-800">
            <Icon name="info" className="h-4.5 w-4.5 shrink-0" />
            Aucun contenu inventé : les cours publiés suivront strictement le programme ivoirien officiel.
          </p>
          <span className="flex items-center gap-2">
            <PuceEtape n={4} />
            <span className="text-xs text-ink/55">Fonctions d'étude à venir</span>
          </span>
        </div>
      </Reveal>
    </div>
  );
}

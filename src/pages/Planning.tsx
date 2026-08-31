import { Icon, type IconName } from "../components/icons";
import { PuceEtape, Reveal, TitreSection } from "../components/ui";

const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi"];

const OUTILS: { icone: IconName; nom: string; texte: string }[] = [
  {
    icone: "plume",
    nom: "Générateur d'exposés",
    texte: "Des plans d'exposés adaptés à ton niveau, du collège au lycée.",
  },
  {
    icone: "livre",
    nom: "Résumeur de cours",
    texte: "Textes et cours manuscrits transformés en points clés clairs.",
  },
  {
    icone: "toque",
    nom: "Préparateur de devoirs & examens",
    texte: "Fiches de révision ciblées avant chaque évaluation, BEPC ou BAC.",
  },
  {
    icone: "calendrier",
    nom: "Planificateur hebdomadaire",
    texte: "Révisions et devoirs organisés semaine par semaine, à ton rythme.",
  },
];

export function Planning() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <Reveal>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <TitreSection
            surtitre="Fonctions d'étude — Étape 4"
            titre="Ton planning de révision"
            texte="Un planificateur hebdomadaire et des outils d'étude pensés pour travailler régulièrement, même avec peu de temps et peu de connexion."
          />
          <PuceEtape n={4} />
        </div>
      </Reveal>

      {/* ---- Aperçu de la grille hebdomadaire ---- */}
      <Reveal delay={80}>
        <div className="mt-7 overflow-hidden rounded-xl border border-line bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-bleu-950 pattern-weave-clair px-5 py-3.5">
            <p className="flex items-center gap-2 text-sm font-bold text-paper">
              <Icon name="calendrier" className="h-4 w-4 text-vert-400" />
              Ma semaine de révision
            </p>
            <span className="rounded-full border border-bleu-700 bg-bleu-900 px-3 py-1 text-[11px] font-bold tracking-wide text-bleu-200 uppercase">
              Aperçu — se remplit à l'Étape 4
            </span>
          </div>
          <div className="overflow-x-auto">
            <div className="grid min-w-[720px] grid-cols-6 divide-x divide-line">
              {JOURS.map((j) => (
                <div key={j} className="min-h-[220px] p-3">
                  <p className="text-center text-xs font-bold tracking-wide text-bleu-800 uppercase">{j}</p>
                  <div className="mt-3 space-y-2.5">
                    <div className="h-12 rounded-lg border border-dashed border-bleu-200 bg-bleu-50/50" />
                    <div className="h-12 rounded-lg border border-dashed border-vert-200 bg-vert-50/50" />
                  </div>
                  <p className="mt-3 text-center text-[10px] font-semibold text-ink/35">
                    Tes créneaux apparaîtront ici
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Reveal>

      {/* ---- Les 4 outils d'étude ---- */}
      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {OUTILS.map((o, i) => (
          <Reveal key={o.nom} delay={i * 70}>
            <div className="group flex gap-4 rounded-xl border border-line bg-card p-5 transition hover:-translate-y-1 hover:border-bleu-300 hover:shadow-lg hover:shadow-bleu-950/8">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-bleu-50 text-bleu-700 transition group-hover:bg-bleu-800 group-hover:text-paper">
                <Icon name={o.icone} className="h-5.5 w-5.5" />
              </span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-bleu-950">{o.nom}</h2>
                  <PuceEtape n={4} />
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{o.texte}</p>
              </div>
            </div>
          </Reveal>
        ))}
      </div>

      <Reveal>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-vert-200 bg-vert-50 px-5 py-4">
          <p className="flex items-center gap-2.5 text-sm font-semibold text-vert-800">
            <Icon name="etincelle" className="h-4.5 w-4.5 shrink-0" />
            Le planificateur tiendra compte de ton niveau, de ta série et des matières de ta classe.
          </p>
          <span className="text-xs font-semibold text-ink/50">Pages de cours par matière et niveau — également à l'Étape 4.</span>
        </div>
      </Reveal>
    </div>
  );
}

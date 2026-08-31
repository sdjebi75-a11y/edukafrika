import { Link } from "react-router-dom";
import { useSession } from "../lib/contexte";
import { Icon } from "../components/icons";
import { Badge, KenteStrip, PuceEtape, Reveal, TitreSection } from "../components/ui";

const ETAPES_ACCES = [
  {
    icone: "cle" as const,
    titre: "1. Le code parent unique",
    texte: "L'école te remet un code parent unique, associé à ton ou tes enfants. Ce code est créé et géré par l'administration.",
  },
  {
    icone: "telephone" as const,
    titre: "2. Première connexion",
    texte: "Tu saisis le code parent, puis ton numéro de téléphone ou ton e-mail pour activer ton espace.",
  },
  {
    icone: "cadenas" as const,
    titre: "3. Ton mot de passe",
    texte: "Tu crées ton mot de passe — il est immédiatement haché (SHA-256 + sel) et jamais stocké en clair.",
  },
];

const CE_QUE_VOIT_UN_PARENT = [
  "Nom et classe de l'enfant",
  "Notes et bulletins",
  "Absences et retards",
  "Emploi du temps",
  "Devoirs à faire",
  "Sujets et annonces",
  "Messages des enseignants",
];

export function Parents() {
  const { utilisateur } = useSession();

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <TitreSection
              surtitre="Espace parental sécurisé — /parents"
              titre="Suivre son enfant, en toute confiance"
              texte="Un espace en lecture seule, protégé par un code parent unique fourni par l'école. Sans connexion via les réseaux sociaux — c'est un choix de sécurité, pas un oubli."
            />
            <PuceEtape n={6} />
          </div>
        </Reveal>

        {utilisateur?.profil === "parent" ? (
          <Reveal delay={60}>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-vert-200 bg-vert-50 px-5 py-4 animate-pop">
              <p className="flex items-center gap-2.5 text-sm font-bold text-vert-800">
                <Icon name="bouclierCoche" className="h-4.5 w-4.5" />
                Tu es connecté en tant que parent ({utilisateur.nom}).
              </p>
              <Link
                to="/compte"
                className="inline-flex items-center gap-2 rounded-lg bg-vert-600 px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-vert-700 active:scale-[0.98]"
              >
                Ouvrir mon tableau de bord
                <Icon name="fleche" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </Reveal>
        ) : null}

        {/* ---- Parcours d'accès ---- */}
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {ETAPES_ACCES.map((e, i) => (
            <Reveal key={e.titre} delay={i * 90}>
              <div className="relative h-full rounded-xl border border-line bg-card p-5 transition hover:-translate-y-1 hover:shadow-lg hover:shadow-bleu-950/8">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-bleu-800 text-paper">
                  <Icon name={e.icone} className="h-5 w-5" />
                </span>
                <h2 className="mt-4 font-display text-lg font-bold text-bleu-950">{e.titre}</h2>
                <p className="mt-1.5 text-sm leading-relaxed text-ink/60">{e.texte}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2">
          {/* ---- Ce que voit un parent ---- */}
          <Reveal>
            <div className="h-full rounded-xl border border-line bg-card p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-bleu-950">
                  <Icon name="oeil" className="h-5 w-5 text-bleu-600" />
                  Ce qu'un parent peut consulter
                </h2>
                <Badge ton="vert">Lecture seule</Badge>
              </div>
              <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                {CE_QUE_VOIT_UN_PARENT.map((c) => (
                  <li key={c} className="flex items-center gap-2.5 rounded-lg bg-paper/70 px-3 py-2.5 text-sm font-semibold text-ink/75">
                    <Icon name="coche" className="h-4 w-4 shrink-0 text-vert-600" />
                    {c}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-start gap-2 rounded-lg border border-flamme-200 bg-flamme-50 px-3 py-2.5 text-xs font-semibold leading-relaxed text-flamme-700">
                <Icon name="croix" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                Un parent ne peut jamais modifier les notes, présences, bulletins ou les données d'autres élèves.
              </p>
            </div>
          </Reveal>

          {/* ---- Protections ---- */}
          <Reveal delay={100}>
            <div className="h-full rounded-xl border border-line bg-bleu-950 pattern-weave-clair p-5 sm:p-6">
              <h2 className="flex items-center gap-2.5 font-display text-lg font-bold text-paper">
                <Icon name="bouclier" className="h-5 w-5 text-vert-400" />
                Protections intégrées
              </h2>
              <ul className="mt-4 grid gap-3.5">
                {[
                  { icone: "croix" as const, t: "Aucun bouton « Continuer avec Google » — l'accès passe uniquement par le code parent de l'école." },
                  { icone: "cadenas" as const, t: "Mots de passe hachés en SHA-256 avec un sel unique : jamais stockés en clair." },
                  { icone: "horloge" as const, t: "Blocage temporaire du compte après plusieurs tentatives incorrectes." },
                  { icone: "cle" as const, t: "Réinitialisation de mot de passe sécurisée, sans partager d'informations sensibles." },
                  { icone: "utilisateurs" as const, t: "Chaque parent ne voit que son ou ses enfants — jamais les autres élèves." },
                ].map((p) => (
                  <li key={p.t} className="flex items-start gap-3 text-sm leading-relaxed text-bleu-200">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-bleu-800 text-vert-400">
                      <Icon name={p.icone} className="h-4 w-4" />
                    </span>
                    {p.t}
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </div>

        {/* ---- Accès ---- */}
        <Reveal>
          <div className="mt-8 flex flex-col items-center gap-4 rounded-xl border border-line bg-card px-6 py-10 text-center sm:px-12">
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-bleu-950 sm:text-3xl">
              L'espace parental complet ouvre à l'Étape 6.
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-ink/65">
              En attendant, tu peux créer un compte parent de démonstration et explorer le tableau de
              bord parental : enfants associés, modules de suivi et règles de sécurité.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/auth?mode=inscription&role=parent"
                className="inline-flex items-center gap-2 rounded-lg bg-bleu-800 px-5 py-3 text-sm font-bold text-paper shadow-md shadow-bleu-950/15 transition hover:bg-bleu-700 active:scale-[0.98]"
              >
                Créer un compte parent (démo)
                <Icon name="fleche" className="h-4 w-4" />
              </Link>
              <Link
                to="/auth"
                className="inline-flex items-center gap-2 rounded-lg border border-bleu-200 px-5 py-3 text-sm font-bold text-bleu-800 transition hover:bg-bleu-50 active:scale-[0.98]"
              >
                J'ai déjà un compte
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
      <KenteStrip className="mt-4" />
    </div>
  );
}

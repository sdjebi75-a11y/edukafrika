import { useEffect, useMemo, useState, type ReactNode } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  MATIERES,
  NIVEAUX,
  matieresDuNiveau,
  serieDuNiveau,
  type Niveau,
  type ProfilId,
} from "../data/systeme";
import {
  compterParProfil,
  listerUtilisateurs,
  utilisateurParId,
  type Utilisateur,
} from "../lib/auth";
import { useSession } from "../lib/contexte";
import { Icon, type IconName } from "../components/icons";
import { Badge, useToast } from "../components/ui";

const LIBELLE_PROFIL: Record<ProfilId, string> = {
  eleve: "Élève",
  parent: "Parent",
  enseignant: "Enseignant",
  admin: "Administrateur",
};

function Carte({
  titre,
  icone,
  badge,
  children,
  className = "",
}: {
  titre: string;
  icone: IconName;
  badge?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`flex flex-col rounded-xl border border-line bg-card shadow-sm ${className}`}>
      <header className="flex items-center gap-2.5 border-b border-line px-5 py-3.5">
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-bleu-50 text-bleu-700">
          <Icon name={icone} className="h-4 w-4" />
        </span>
        <h2 className="font-display text-base font-bold text-bleu-950">{titre}</h2>
        {badge ? <span className="ml-auto">{badge}</span> : null}
      </header>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

function LienRapide({
  vers,
  icone,
  titre,
  texte,
  badge,
}: {
  vers: string;
  icone: IconName;
  titre: string;
  texte: string;
  badge?: ReactNode;
}) {
  return (
    <Link
      to={vers}
      className="group flex items-start gap-3 rounded-lg border border-line bg-paper/60 p-3.5 transition hover:-translate-y-0.5 hover:border-bleu-300 hover:bg-bleu-50 hover:shadow-md hover:shadow-bleu-950/5"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-card text-bleu-700 shadow-sm transition group-hover:bg-bleu-800 group-hover:text-paper">
        <Icon name={icone} className="h-4.5 w-4.5" />
      </span>
      <span className="min-w-0">
        <span className="flex flex-wrap items-center gap-2 text-sm font-bold text-bleu-950">
          {titre}
          {badge}
        </span>
        <span className="mt-0.5 block text-xs leading-relaxed text-ink/60">{texte}</span>
      </span>
      <Icon
        name="fleche"
        className="ml-auto mt-1 h-4 w-4 shrink-0 text-ink/30 transition group-hover:translate-x-1 group-hover:text-bleu-700"
      />
    </Link>
  );
}

/* ------------------------------ Élève ------------------------------ */

function TableauEleve({ user }: { user: Utilisateur }) {
  const niveau = user.niveau ?? "6e";
  const matieres = matieresDuNiveau(niveau);
  const serie = serieDuNiveau(niveau);
  const cycle = serie ? "Lycée" : "Collège";
  const { pousser } = useToast();

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Carte titre="Ma classe" icone="toque" badge={<Badge ton="vert">{cycle}</Badge>}>
        <p className="font-display text-4xl font-extrabold text-bleu-950">{niveau}</p>
        <div className="mt-2 flex flex-wrap gap-2">
          {serie ? <Badge ton="bleu">Série {serie}</Badge> : <Badge ton="bleu">BEPC en fin de 3e</Badge>}
          <Badge ton="neutre">{matieres.length} matières</Badge>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink/55">
          Tes Profs IA, tes cours et tes révisions seront toujours adaptés à ce niveau
          {serie ? ` et à la série ${serie}` : ""}.
        </p>
        <Link
          to="/cours"
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-bleu-800 px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-bleu-700 active:scale-[0.98]"
        >
          Voir mes matières
          <Icon name="fleche" className="h-3.5 w-3.5" />
        </Link>
      </Carte>

      <Carte titre="Mes matières" icone="livre" className="lg:col-span-2">
        <div className="flex flex-wrap gap-2">
          {matieres.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => pousser(`Le Prof de ${m.nom} ouvrira son chat privé à l'Étape 2.`, "info")}
              className="group flex items-center gap-2 rounded-lg border border-line bg-paper px-3 py-2 text-xs font-bold text-ink/75 transition hover:-translate-y-0.5 hover:border-vert-400 hover:bg-vert-50 hover:text-vert-800 active:scale-95"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-vert-600 transition group-hover:scale-150" />
              {m.nom}
              <Icon name="chat" className="h-3.5 w-3.5 text-ink/30 group-hover:text-vert-700" />
            </button>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink/55">
          Clique sur une matière : chaque Prof IA garde un historique privé, séparé des autres matières.
        </p>
      </Carte>

      <div className="grid gap-5 lg:col-span-3 sm:grid-cols-2">
        <LienRapide
          vers="/profs"
          icone="chat"
          titre="Mes Profs IA"
          texte="13 professeurs dédiés, un par matière — contextualisés à ta classe."
          badge={<Badge ton="bleu">Étape 2</Badge>}
        />
        <LienRapide
          vers="/sujets"
          icone="fichier"
          titre="Anciens sujets officiels"
          texte="BEPC et BAC déposés par l'administration, avec source et année."
          badge={<Badge ton="bleu">Étape 5</Badge>}
        />
        <LienRapide
          vers="/planning"
          icone="calendrier"
          titre="Mon planning de révision"
          texte="Planificateur hebdomadaire, résumeur et préparateur d'examens."
          badge={<Badge ton="bleu">Étape 4</Badge>}
        />
        <LienRapide
          vers="/parents"
          icone="bouclier"
          titre="Espace de mes parents"
          texte="Ta famille pourra suivre ta scolarité en lecture seule, en toute sécurité."
          badge={<Badge ton="bleu">Étape 6</Badge>}
        />
      </div>

      <Carte titre="Mon profil" icone="utilisateur" badge={user.demo ? <Badge ton="flamme">Démo</Badge> : undefined}>
        <dl className="grid gap-2.5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-ink/55">Nom</dt>
            <dd className="font-semibold text-ink">{user.nom}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/55">Identifiant</dt>
            <dd className="font-semibold text-ink">{user.identifiant}</dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/55">Compte créé le</dt>
            <dd className="font-semibold text-ink">
              {new Date(user.createdAt).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}
            </dd>
          </div>
          <div className="flex justify-between gap-3">
            <dt className="text-ink/55">Mot de passe</dt>
            <dd className="flex items-center gap-1.5 font-semibold text-vert-700">
              <Icon name="cadenas" className="h-3.5 w-3.5" />
              Haché — jamais en clair
            </dd>
          </div>
        </dl>
      </Carte>
    </div>
  );
}

/* ---------------------------- Enseignant ---------------------------- */

function TableauEnseignant({ user }: { user: Utilisateur }) {
  const [classes, setClasses] = useState<Niveau[]>([]);
  const { pousser } = useToast();
  const matieresEnseignees = MATIERES.filter((m) => (user.matieres ?? []).includes(m.id));

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Carte
        titre="Mes matières enseignées"
        icone="plume"
        badge={<Badge ton="vert">{matieresEnseignees.length} matière{matieresEnseignees.length > 1 ? "s" : ""}</Badge>}
      >
        <div className="flex flex-wrap gap-2">
          {matieresEnseignees.length > 0 ? (
            matieresEnseignees.map((m) => (
              <span
                key={m.id}
                className="rounded-lg border border-vert-200 bg-vert-50 px-3 py-2 text-xs font-bold text-vert-800"
              >
                {m.nom}
              </span>
            ))
          ) : (
            <p className="text-sm text-ink/55">Aucune matière renseignée lors de l'inscription.</p>
          )}
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink/55">
          À l'Étape 2, chaque matière enseignée disposera de son espace de préparation de séances.
        </p>
      </Carte>

      <Carte titre="Mes classes" icone="utilisateurs" badge={<Badge ton="bleu">{classes.length} sélectionnée{classes.length > 1 ? "s" : ""}</Badge>} className="lg:col-span-2">
        <p className="mb-3 text-xs text-ink/55">
          Sélectionne les niveaux que tu suis cette année (préférence locale, utilisée par tes outils à l'Étape 2).
        </p>
        <div className="flex flex-wrap gap-2">
          {NIVEAUX.map((n) => {
            const actif = classes.includes(n);
            return (
              <button
                key={n}
                type="button"
                aria-pressed={actif}
                onClick={() => {
                  setClasses((prev) => (actif ? prev.filter((x) => x !== n) : [...prev, n]));
                }}
                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                  actif
                    ? "border-bleu-700 bg-bleu-800 text-paper shadow-sm"
                    : "border-line bg-paper text-ink/65 hover:border-bleu-300"
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
        {classes.length > 0 ? (
          <button
            type="button"
            onClick={() => pousser(`Préférence enregistrée : ${classes.join(", ")}.`, "succes")}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-vert-600 px-4 py-2.5 text-xs font-bold text-paper transition hover:bg-vert-700 active:scale-[0.98]"
          >
            <Icon name="coche" className="h-3.5 w-3.5" />
            Enregistrer mes classes
          </button>
        ) : null}
      </Carte>

      <div className="grid gap-5 lg:col-span-3 sm:grid-cols-2">
        <LienRapide
          vers="/profs"
          icone="chat"
          titre="Profs IA des matières"
          texte="Découvre les assistants dédiés que tes élèves utiliseront, matière par matière."
          badge={<Badge ton="bleu">Étape 2</Badge>}
        />
        <LienRapide
          vers="/planning"
          icone="calendrier"
          titre="Préparation de devoirs & examens"
          texte="Générateur d'exposés, résumeur et planificateur pour tes classes."
          badge={<Badge ton="bleu">Étape 4</Badge>}
        />
        <LienRapide
          vers="/sujets"
          icone="fichier"
          titre="Sujets officiels"
          texte="Le dépôt de sujets (PDF ou image, source et année obligatoires) est réservé à l'administration."
          badge={<Badge ton="bleu">Étape 5</Badge>}
        />
        <LienRapide
          vers="/parents"
          icone="bouclier"
          titre="Communication avec les familles"
          texte="Messages, annonces et suivi — visibles par les parents en lecture seule."
          badge={<Badge ton="bleu">Étape 6</Badge>}
        />
      </div>
    </div>
  );
}

/* ------------------------------ Parent ------------------------------ */

const MODULES_PARENT = [
  { icone: "graphique" as const, nom: "Notes & bulletins" },
  { icone: "horloge" as const, nom: "Absences & retards" },
  { icone: "calendrier" as const, nom: "Emploi du temps" },
  { icone: "plume" as const, nom: "Devoirs à faire" },
  { icone: "fichier" as const, nom: "Sujets & annonces" },
  { icone: "chat" as const, nom: "Messages des enseignants" },
];

function TableauParent({ user }: { user: Utilisateur }) {
  const enfants = (user.enfants ?? []).map(utilisateurParId).filter((e): e is Utilisateur => Boolean(e));

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Carte
        titre="Mes enfants"
        icone="utilisateurs"
        badge={<Badge ton="vert">Lecture seule</Badge>}
        className="lg:col-span-2"
      >
        {enfants.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {enfants.map((e) => {
              const serie = e.niveau ? serieDuNiveau(e.niveau) : null;
              return (
                <div key={e.id} className="rounded-xl border border-line bg-paper/70 p-4">
                  <div className="flex items-center gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-full bg-vert-600 font-display text-lg font-bold text-paper">
                      {e.nom.charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-bleu-950">{e.nom}</p>
                      <p className="text-xs text-ink/55">
                        {e.niveau ? `Classe de ${e.niveau}` : "Classe non renseignée"}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {e.niveau ? <Badge ton="bleu">{serie ? `Lycée — Série ${serie}` : "Collège"}</Badge> : null}
                    <Badge ton="neutre">Profil élève</Badge>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="text-sm leading-relaxed text-ink/60">
            Aucun enfant associé pour l'instant. À l'Étape 6, l'administration associera les codes
            parents aux enfants de l'établissement.
          </p>
        )}
        <p className="mt-4 flex items-start gap-2 rounded-lg bg-bleu-50 px-3 py-2.5 text-xs leading-relaxed text-bleu-800">
          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          Un parent ne peut consulter que ses propres enfants. Les notes, présences et bulletins ne
          sont jamais modifiables depuis cet espace.
        </p>
      </Carte>

      <Carte titre="Modules de suivi" icone="bouclier" badge={<Badge ton="bleu">Étape 6</Badge>}>
        <ul className="grid gap-2">
          {MODULES_PARENT.map((m) => (
            <li
              key={m.nom}
              className="flex items-center gap-2.5 rounded-lg border border-dashed border-line px-3 py-2 text-xs font-semibold text-ink/60"
            >
              <Icon name={m.icone} className="h-4 w-4 text-bleu-400" />
              {m.nom}
              <Icon name="cadenas" className="ml-auto h-3.5 w-3.5 text-ink/30" />
            </li>
          ))}
        </ul>
      </Carte>

      <Carte titre="Sécurité de l'espace parental" icone="cadenas" className="lg:col-span-3">
        <div className="grid gap-3 sm:grid-cols-3">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/65">
            <Icon name="cle" className="mt-0.5 h-4 w-4 shrink-0 text-vert-600" />
            Première connexion avec le code parent unique fourni par l'école, puis création de ton mot de passe.
          </p>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/65">
            <Icon name="bouclierCoche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-600" />
            Mot de passe haché (SHA-256 + sel) — jamais stocké en clair, blocage après tentatives abusives.
          </p>
          <p className="flex items-start gap-2 text-xs leading-relaxed text-ink/65">
            <Icon name="croix" className="mt-0.5 h-4 w-4 shrink-0 text-vert-600" />
            Aucune connexion via les réseaux sociaux : l'accès se fait uniquement avec le code de l'école.
          </p>
        </div>
      </Carte>
    </div>
  );
}

/* --------------------------- Administrateur --------------------------- */

function TableauAdmin() {
  const [filtre, setFiltre] = useState<ProfilId | "tous">("tous");
  const utilisateurs = listerUtilisateurs();
  const compte = compterParProfil();
  const visibles = useMemo(
    () => (filtre === "tous" ? utilisateurs : utilisateurs.filter((u) => u.profil === filtre)),
    [filtre, utilisateurs]
  );

  const CHIFFRES = [
    { label: "Élèves", valeur: compte.eleve },
    { label: "Parents", valeur: compte.parent },
    { label: "Enseignants", valeur: compte.enseignant },
    { label: "Administrateurs", valeur: compte.admin },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-3">
      <Carte titre="Comptes enregistrés" icone="graphique" badge={<Badge ton="vert">Données réelles de cet appareil</Badge>} className="lg:col-span-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CHIFFRES.map((c) => (
            <div key={c.label} className="rounded-xl border border-line bg-paper/70 p-4 text-center transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-bleu-950/5">
              <p className="font-display text-3xl font-extrabold text-bleu-950">{c.valeur}</p>
              <p className="mt-1 text-xs font-semibold text-ink/55">{c.label}</p>
            </div>
          ))}
        </div>
        <p className="mt-3 text-xs text-ink/50">
          Compteurs calculés en direct depuis les comptes réellement créés ici — EDUK'AFRIKA n'affiche jamais de statistiques inventées.
        </p>
      </Carte>

      <Carte titre="Structure du système" icone="tableau">
        <ul className="grid gap-2.5 text-sm">
          <li className="flex items-center justify-between gap-2 rounded-lg bg-paper/70 px-3 py-2">
            <span className="text-ink/60">Niveaux</span>
            <span className="font-bold text-bleu-950">13 (6e → Tle)</span>
          </li>
          <li className="flex items-center justify-between gap-2 rounded-lg bg-paper/70 px-3 py-2">
            <span className="text-ink/60">Matières</span>
            <span className="font-bold text-bleu-950">13</span>
          </li>
          <li className="flex items-center justify-between gap-2 rounded-lg bg-paper/70 px-3 py-2">
            <span className="text-ink/60">Séries du lycée</span>
            <span className="font-bold text-bleu-950">A · C · D</span>
          </li>
          <li className="flex items-center justify-between gap-2 rounded-lg bg-paper/70 px-3 py-2">
            <span className="text-ink/60">Examens officiels</span>
            <span className="font-bold text-bleu-950">BEPC · BAC</span>
          </li>
        </ul>
      </Carte>

      <Carte titre="Outils d'administration" icone="cle" className="lg:col-span-2">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-lg border border-dashed border-line p-3.5">
            <p className="flex items-center gap-2 text-sm font-bold text-bleu-950">
              <Icon name="fichier" className="h-4 w-4 text-bleu-600" />
              Dépôt de sujets officiels
              <Badge ton="bleu">Étape 5</Badge>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/60">
              PDF ou image, avec année, examen, série, matière et source obligatoires. Seuls les sujets déposés ici seront publiés.
            </p>
          </div>
          <div className="rounded-lg border border-dashed border-line p-3.5">
            <p className="flex items-center gap-2 text-sm font-bold text-bleu-950">
              <Icon name="bouclier" className="h-4 w-4 text-bleu-600" />
              Codes parents
              <Badge ton="bleu">Étape 6</Badge>
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-ink/60">
              Création, désactivation et association des codes parents uniques aux enfants de l'établissement.
            </p>
          </div>
        </div>
      </Carte>

      <Carte
        titre="Annuaire des comptes"
        icone="utilisateurs"
        badge={<Badge ton="neutre">{visibles.length} affiché{visibles.length > 1 ? "s" : ""}</Badge>}
        className="lg:col-span-3"
      >
        <div className="mb-4 flex flex-wrap gap-2">
          {(["tous", "eleve", "parent", "enseignant", "admin"] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFiltre(f)}
              aria-pressed={filtre === f}
              className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                filtre === f
                  ? "border-bleu-700 bg-bleu-800 text-paper"
                  : "border-line bg-paper text-ink/60 hover:border-bleu-300"
              }`}
            >
              {f === "tous" ? "Tous" : LIBELLE_PROFIL[f] + "s"}
            </button>
          ))}
        </div>
        <div className="overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-line bg-paper/80 text-[11px] font-bold tracking-wide text-ink/50 uppercase">
                <th className="px-4 py-2.5">Nom</th>
                <th className="px-4 py-2.5">Profil</th>
                <th className="px-4 py-2.5">Identifiant</th>
                <th className="px-4 py-2.5">Classe / matières</th>
                <th className="px-4 py-2.5">Créé le</th>
              </tr>
            </thead>
            <tbody>
              {visibles.map((u) => (
                <tr key={u.id} className="border-b border-line/60 transition last:border-0 hover:bg-bleu-50/50">
                  <td className="px-4 py-3 font-semibold text-ink">
                    <span className="flex items-center gap-2">
                      {u.nom}
                      {u.demo ? <Badge ton="flamme">Démo</Badge> : null}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge ton={u.profil === "admin" ? "encre" : u.profil === "enseignant" ? "bleu" : u.profil === "parent" ? "flamme" : "vert"}>
                      {LIBELLE_PROFIL[u.profil]}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-ink/70">{u.identifiant}</td>
                  <td className="px-4 py-3 text-ink/70">
                    {u.niveau
                      ? `Classe de ${u.niveau}`
                      : u.matieres && u.matieres.length > 0
                        ? u.matieres.map((id) => MATIERES.find((m) => m.id === id)?.nom ?? id).join(", ")
                        : "—"}
                  </td>
                  <td className="px-4 py-3 text-ink/70">
                    {new Date(u.createdAt).toLocaleDateString("fr-FR")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Carte>
    </div>
  );
}

/* ------------------------------ En-tête ------------------------------ */

const SOUS_TITRE: Record<ProfilId, string> = {
  eleve: "Tes matières, tes Profs IA et tes outils de révision, adaptés à ta classe.",
  parent: "Suivez la scolarité de votre enfant en toute confiance — en lecture seule.",
  enseignant: "Vos matières, vos classes et vos outils pédagogiques.",
  admin: "Supervision des comptes, de la structure et des contenus officiels.",
};

export function Dashboard() {
  const { utilisateur } = useSession();
  const navigation = useNavigate();

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  if (!utilisateur) return <Navigate to="/auth" replace />;

  const prenom = utilisateur.nom.split(" ")[0];
  const estAdmin = utilisateur.profil === "admin";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.2em] text-vert-600 uppercase">
            Tableau de bord {LIBELLE_PROFIL[utilisateur.profil].toLowerCase()}
          </p>
          <h1 className="mt-1 font-display text-3xl font-extrabold tracking-tight text-bleu-950 sm:text-4xl">
            {estAdmin ? "Supervision EDUK'AFRIKA" : `Akouaba, ${prenom}.`}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-ink/65">{SOUS_TITRE[utilisateur.profil]}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge ton="vert" className="text-xs normal-case">Étape 1 — Structures & comptes : en ligne</Badge>
        </div>
      </div>

      <div className="mt-7">
        {utilisateur.profil === "eleve" ? <TableauEleve user={utilisateur} /> : null}
        {utilisateur.profil === "enseignant" ? <TableauEnseignant user={utilisateur} /> : null}
        {utilisateur.profil === "parent" ? <TableauParent user={utilisateur} /> : null}
        {utilisateur.profil === "admin" ? <TableauAdmin /> : null}
      </div>

      <p className="mt-8 text-center text-xs text-ink/45">
        Les données de cet appareil restent locales (démonstration). Le projet est open source — licence MIT.{" "}
        <button type="button" onClick={() => navigation("/")} className="font-semibold text-bleu-700 underline decoration-vert-500 underline-offset-2 hover:text-bleu-900">
          Retour à l'accueil
        </button>
      </p>
    </div>
  );
}

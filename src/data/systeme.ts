/* ------------------------------------------------------------------ */
/*  EDUK'AFRIKA — Structure du système éducatif ivoirien (Étape 1)     */
/*  Uniquement des données structurantes réelles : niveaux, séries,    */
/*  matières, examens officiels. Aucune statistique inventée.          */
/* ------------------------------------------------------------------ */

export type ProfilId = "eleve" | "parent" | "enseignant" | "admin";

export interface ProfilDef {
  id: ProfilId;
  label: string;
  description: string;
}

export const PROFILS: ProfilDef[] = [
  {
    id: "eleve",
    label: "Élève",
    description: "Suit ses cours, pose ses questions aux Profs IA, s'entraîne sur les sujets officiels.",
  },
  {
    id: "parent",
    label: "Parent",
    description: "Suit la scolarité de son ou ses enfants en lecture seule, depuis un espace sécurisé.",
  },
  {
    id: "enseignant",
    label: "Enseignant",
    description: "Accompagne ses classes, prépare ses séances et communique avec les familles.",
  },
  {
    id: "admin",
    label: "Administrateur",
    description: "Valide les documents officiels, gère les comptes et les codes parents.",
  },
];

/* ----------------------------- Niveaux ---------------------------- */

export const NIVEAUX = [
  "6e",
  "5e",
  "4e",
  "3e",
  "2nde A",
  "2nde C",
  "2nde D",
  "1ère A",
  "1ère C",
  "1ère D",
  "Tle A",
  "Tle C",
  "Tle D",
] as const;

export type Niveau = (typeof NIVEAUX)[number];

export type Serie = "A" | "C" | "D";

export const SERIES: Serie[] = ["A", "C", "D"];

export interface Cycle {
  id: "college" | "lycee";
  nom: string;
  detail: string;
  niveaux: Niveau[];
}

export const CYCLES: Cycle[] = [
  {
    id: "college",
    nom: "Collège",
    detail: "1er cycle — de la 6e à la 3e, sanctionné par le BEPC",
    niveaux: ["6e", "5e", "4e", "3e"],
  },
  {
    id: "lycee",
    nom: "Lycée",
    detail: "2nd cycle — séries A, C et D, sanctionné par le Baccalauréat",
    niveaux: ["2nde A", "2nde C", "2nde D", "1ère A", "1ère C", "1ère D", "Tle A", "Tle C", "Tle D"],
  },
];

export function serieDuNiveau(niveau: Niveau): Serie | null {
  const partie = niveau.split(" ")[1];
  return partie === "A" || partie === "C" || partie === "D" ? partie : null;
}

export function estLycee(niveau: Niveau): boolean {
  return serieDuNiveau(niveau) !== null;
}

/* ----------------------------- Matières --------------------------- */

export type GroupeMatiere = "Lettres & SHS" | "Langues vivantes" | "Sciences" | "Arts & Corps";

export interface Matiere {
  id: string;
  nom: string;
  abrev: string;
  groupe: GroupeMatiere;
  note?: string;
}

export const MATIERES: Matiere[] = [
  { id: "allemand", nom: "Allemand", abrev: "ALL", groupe: "Langues vivantes", note: "LV2" },
  { id: "anglais", nom: "Anglais", abrev: "ANG", groupe: "Langues vivantes", note: "LV1" },
  { id: "arts", nom: "Arts plastiques", abrev: "AP", groupe: "Arts & Corps" },
  { id: "edhc", nom: "EDHC", abrev: "EDHC", groupe: "Lettres & SHS", note: "Éducation aux Droits de l'Homme et à la Citoyenneté" },
  { id: "musique", nom: "Éducation musicale", abrev: "EM", groupe: "Arts & Corps" },
  { id: "eps", nom: "EPS", abrev: "EPS", groupe: "Arts & Corps", note: "Éducation Physique et Sportive" },
  { id: "espagnol", nom: "Espagnol", abrev: "ESP", groupe: "Langues vivantes", note: "LV2" },
  { id: "francais", nom: "Français", abrev: "FR", groupe: "Lettres & SHS" },
  { id: "hgeographie", nom: "Histoire-Géographie", abrev: "HG", groupe: "Lettres & SHS" },
  { id: "maths", nom: "Mathématiques", abrev: "MATH", groupe: "Sciences" },
  { id: "philosophie", nom: "Philosophie", abrev: "PHIL", groupe: "Lettres & SHS" },
  { id: "pct", nom: "Physique-Chimie", abrev: "PC", groupe: "Sciences" },
  { id: "svt", nom: "SVT", abrev: "SVT", groupe: "Sciences", note: "Sciences de la Vie et de la Terre" },
];

export function matiereParId(id: string): Matiere | undefined {
  return MATIERES.find((m) => m.id === id);
}

/**
 * Répartition des matières selon le système éducatif ivoirien :
 * - socle commun du collège + lycée ;
 * - Allemand et Espagnol (LV2) au collège et en série A ;
 * - Philosophie à partir de la 1ère (séries A, C, D).
 */
export function matieresDuNiveau(niveau: Niveau): Matiere[] {
  const serie = serieDuNiveau(niveau);
  const estCollege = serie === null;
  const aPhilosophie = niveau.startsWith("1ère") || niveau.startsWith("Tle");
  return MATIERES.filter((m) => {
    if (m.id === "philosophie") return aPhilosophie;
    if (m.id === "allemand" || m.id === "espagnol") return estCollege || serie === "A";
    return true;
  });
}

/* ------------------------- Examens officiels ----------------------- */

export interface Examen {
  id: "BEPC" | "BAC";
  nom: string;
  detail: string;
  series?: Serie[];
}

export const EXAMENS: Examen[] = [
  {
    id: "BEPC",
    nom: "BEPC",
    detail: "Brevet d'Études du Premier Cycle — passé en fin de 3e",
  },
  {
    id: "BAC",
    nom: "Baccalauréat",
    detail: "Baccalauréat de l'enseignement secondaire — séries A, C et D",
    series: ["A", "C", "D"],
  },
];

/* ----------------------- Feuille de route (7 étapes) --------------- */

export type StatutEtape = "en-ligne" | "en-cours" | "a-venir";

export interface Etape {
  n: number;
  titre: string;
  statut: StatutEtape;
  resume: string;
}

export const ETAPES: Etape[] = [
  {
    n: 1,
    titre: "Structures & comptes",
    statut: "en-ligne",
    resume: "Profils Élève / Parent / Enseignant / Administrateur, 13 niveaux, 13 matières, tableaux de bord par profil.",
  },
  {
    n: 2,
    titre: "Profs IA par matière",
    statut: "a-venir",
    resume: "Un chat privé et persistant par matière, contextualisé au niveau et à la série de l'élève.",
  },
  {
    n: 3,
    titre: "Envoi de fichiers",
    statut: "a-venir",
    resume: "Photos d'exercices, PDF, Word et vidéos envoyés au Prof IA — classés par élève, matière et date.",
  },
  {
    n: 4,
    titre: "Fonctions d'étude",
    statut: "a-venir",
    resume: "Générateur d'exposés, résumeur de cours, préparateur d'examens, planificateur hebdomadaire.",
  },
  {
    n: 5,
    titre: "Anciens sujets officiels",
    statut: "a-venir",
    resume: "Sujets BEPC et BAC déposés uniquement par l'administration, avec source et année obligatoires.",
  },
  {
    n: 6,
    titre: "Espace parental sécurisé",
    statut: "a-venir",
    resume: "Code parent unique fourni par l'école, mot de passe haché, blocage après tentatives abusives.",
  },
  {
    n: 7,
    titre: "Identité & accessibilité",
    statut: "en-cours",
    resume: "Identité ivoirienne sobre, interface mobile-first pensée pour les connexions limitées.",
  },
];

/* --------------------- Divers libellés partagés -------------------- */

export const COULEUR_GROUPE: Record<GroupeMatiere, { texte: string; fond: string; bord: string; puce: string }> = {
  Sciences: { texte: "text-vert-700", fond: "bg-vert-50", bord: "border-vert-200", puce: "bg-vert-600" },
  "Langues vivantes": { texte: "text-bleu-700", fond: "bg-bleu-50", bord: "border-bleu-200", puce: "bg-bleu-600" },
  "Lettres & SHS": { texte: "text-bleu-900", fond: "bg-bleu-100/60", bord: "border-bleu-200", puce: "bg-bleu-800" },
  "Arts & Corps": { texte: "text-flamme-700", fond: "bg-flamme-50", bord: "border-flamme-200", puce: "bg-flamme-500" },
};

export const LIBELLE_CORRIGE_MANQUANT = "Corrigé officiel non disponible";

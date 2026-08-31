/* ------------------------------------------------------------------ */
/*  EDUK'AFRIKA — Comptes & sessions (Étape 1)                         */
/*  Règle absolue : aucun mot de passe n'est jamais stocké en clair.   */
/*  Chaque mot de passe est haché (SHA-256 + sel) avant stockage.      */
/* ------------------------------------------------------------------ */

import type { Niveau, ProfilId } from "../data/systeme";

export interface Utilisateur {
  id: string;
  nom: string;
  profil: ProfilId;
  /** E-mail ou numéro de téléphone (identifiant de connexion). */
  identifiant: string;
  sel: string;
  hash: string;
  niveau?: Niveau;
  matieres?: string[];
  enfants?: string[];
  createdAt: number;
  echecs: number;
  bloqueJusqua?: number;
  demo?: boolean;
}

export interface ResultatAuth {
  ok: boolean;
  message: string;
  utilisateur?: Utilisateur;
}

/* ------------------- Stockage tolérant (démo) --------------------- */

const memoire: Record<string, string> = {};

function lire(cle: string): string | null {
  try {
    return localStorage.getItem(cle) ?? memoire[cle] ?? null;
  } catch {
    return memoire[cle] ?? null;
  }
}

function ecrire(cle: string, valeur: string): void {
  try {
    localStorage.setItem(cle, valeur);
  } catch {
    memoire[cle] = valeur;
  }
}

function effacer(cle: string): void {
  try {
    localStorage.removeItem(cle);
  } catch {
    delete memoire[cle];
  }
}

const CLE_USERS = "edukafrika_utilisateurs_v1";
const CLE_SESSION = "edukafrika_session_v1";

/* --------------------------- Hachage ------------------------------- */

export async function hacher(texte: string, sel: string): Promise<string> {
  const donnees = `${sel}::edukafrika::${texte}`;
  const cryptoObj = globalThis.crypto;
  if (cryptoObj?.subtle) {
    const buf = await cryptoObj.subtle.digest("SHA-256", new TextEncoder().encode(donnees));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  /* Repli déterministe (contexte non sécurisé) — toujours haché, jamais en clair. */
  let h1 = 0x811c9dc5;
  let h2 = 0x1000193;
  for (let i = 0; i < donnees.length; i++) {
    h1 ^= donnees.charCodeAt(i);
    h1 = Math.imul(h1, 16777619);
    h2 = Math.imul(h2 ^ donnees.charCodeAt(i), 2246822519);
  }
  return (h1 >>> 0).toString(16).padStart(8, "0") + (h2 >>> 0).toString(16).padStart(8, "0");
}

function uid(): string {
  const c = globalThis.crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function genererSel(): string {
  return `sel-${uid().slice(0, 12)}`;
}

/* --------------------------- Utilisateurs -------------------------- */

export function listerUtilisateurs(): Utilisateur[] {
  const brut = lire(CLE_USERS);
  if (!brut) return [];
  try {
    return JSON.parse(brut) as Utilisateur[];
  } catch {
    return [];
  }
}

function enregistrerUtilisateurs(users: Utilisateur[]): void {
  ecrire(CLE_USERS, JSON.stringify(users));
  notifier();
}

export function normaliserIdentifiant(v: string): string {
  return v.trim().toLowerCase();
}

export function trouverParIdentifiant(identifiant: string): Utilisateur | undefined {
  return listerUtilisateurs().find((u) => u.identifiant === normaliserIdentifiant(identifiant));
}

/* --------------------------- Inscription --------------------------- */

export interface ParamsInscription {
  nom: string;
  profil: ProfilId;
  identifiant: string;
  motDePasse: string;
  niveau?: Niveau;
  matieres?: string[];
  enfants?: string[];
}

export async function inscrire(params: ParamsInscription): Promise<ResultatAuth> {
  const nom = params.nom.trim();
  const identifiant = normaliserIdentifiant(params.identifiant);
  if (nom.length < 2) return { ok: false, message: "Indique un nom complet (2 caractères minimum)." };
  if (identifiant.length < 5) return { ok: false, message: "Indique un e-mail ou un numéro de téléphone valide." };
  if (params.motDePasse.length < 6)
    return { ok: false, message: "Le mot de passe doit contenir au moins 6 caractères." };
  if (trouverParIdentifiant(identifiant))
    return { ok: false, message: "Un compte existe déjà avec cet identifiant. Connecte-toi." };

  const sel = genererSel();
  const hash = await hacher(params.motDePasse, sel);
  const user: Utilisateur = {
    id: uid(),
    nom,
    profil: params.profil,
    identifiant,
    sel,
    hash,
    niveau: params.niveau,
    matieres: params.matieres,
    enfants: params.enfants,
    createdAt: Date.now(),
    echecs: 0,
  };
  enregistrerUtilisateurs([...listerUtilisateurs(), user]);
  ouvrirSession(user.id);
  return { ok: true, message: `Bienvenue sur EDUK'AFRIKA, ${nom.split(" ")[0]} !`, utilisateur: user };
}

/* ---------------------------- Connexion ---------------------------- */

const MAX_ECHECS = 5;
const DUREE_BLOCAGE_MS = 5 * 60 * 1000;

export async function connecter(identifiantBrut: string, motDePasse: string): Promise<ResultatAuth> {
  const users = listerUtilisateurs();
  const cible = normaliserIdentifiant(identifiantBrut);
  const user = users.find((u) => u.identifiant === cible);
  if (!user) return { ok: false, message: "Aucun compte ne correspond à cet identifiant." };

  if (user.bloqueJusqua && user.bloqueJusqua > Date.now()) {
    const min = Math.ceil((user.bloqueJusqua - Date.now()) / 60000);
    return {
      ok: false,
      message: `Trop de tentatives incorrectes : connexion bloquée encore ${min} minute${min > 1 ? "s" : ""}.`,
    };
  }

  const hash = await hacher(motDePasse, user.sel);
  if (hash !== user.hash) {
    user.echecs += 1;
    let message: string;
    if (user.echecs >= MAX_ECHECS) {
      user.bloqueJusqua = Date.now() + DUREE_BLOCAGE_MS;
      user.echecs = 0;
      message = "Trop de tentatives incorrectes : connexion bloquée 5 minutes par sécurité.";
    } else {
      const restants = MAX_ECHECS - user.echecs;
      message = `Mot de passe incorrect. Encore ${restants} essai${restants > 1 ? "s" : ""} avant blocage temporaire.`;
    }
    enregistrerUtilisateurs(users);
    return { ok: false, message };
  }

  user.echecs = 0;
  user.bloqueJusqua = undefined;
  enregistrerUtilisateurs(users);
  ouvrirSession(user.id);
  return { ok: true, message: `Bon retour, ${user.nom.split(" ")[0]} !`, utilisateur: user };
}

/* ------------------- Connexion démo (1 clic) ------------------------ */

export function connecterDemo(profil: ProfilId): ResultatAuth {
  const user = listerUtilisateurs().find((u) => u.demo && u.profil === profil);
  if (!user) return { ok: false, message: "Compte de démonstration introuvable." };
  ouvrirSession(user.id);
  return { ok: true, message: `Connecté en démonstration : ${user.nom}`, utilisateur: user };
}

/* ----------------------------- Session ------------------------------ */

function ouvrirSession(id: string): void {
  ecrire(CLE_SESSION, id);
  notifier();
}

export function utilisateurCourant(): Utilisateur | null {
  const id = lire(CLE_SESSION);
  if (!id) return null;
  return listerUtilisateurs().find((u) => u.id === id) ?? null;
}

export function cloreSession(): void {
  effacer(CLE_SESSION);
  notifier();
}

export function utilisateurParId(id: string): Utilisateur | undefined {
  return listerUtilisateurs().find((u) => u.id === id);
}

/* --------------------- Observateurs (React) ------------------------- */

const observateurs = new Set<() => void>();

export function surChangement(cb: () => void): () => void {
  observateurs.add(cb);
  return () => observateurs.delete(cb);
}

function notifier(): void {
  observateurs.forEach((cb) => cb());
}

/* ------------------- Comptes de démonstration ----------------------- */

export async function assurerSeed(): Promise<void> {
  if (listerUtilisateurs().length > 0) return;

  const eleveSel = genererSel();
  const eleve: Utilisateur = {
    id: uid(),
    nom: "Aya Koné",
    profil: "eleve",
    identifiant: "eleve@demo.ci",
    sel: eleveSel,
    hash: await hacher("demo-2026", eleveSel),
    niveau: "3e",
    createdAt: Date.now(),
    echecs: 0,
    demo: true,
  };

  const profSel = genererSel();
  const prof: Utilisateur = {
    id: uid(),
    nom: "Yao Traoré",
    profil: "enseignant",
    identifiant: "prof@demo.ci",
    sel: profSel,
    hash: await hacher("demo-2026", profSel),
    matieres: ["maths", "pct"],
    createdAt: Date.now(),
    echecs: 0,
    demo: true,
  };

  const parentSel = genererSel();
  const parent: Utilisateur = {
    id: uid(),
    nom: "Adjoua N'Guessan",
    profil: "parent",
    identifiant: "parent@demo.ci",
    sel: parentSel,
    hash: await hacher("demo-2026", parentSel),
    enfants: [eleve.id],
    createdAt: Date.now(),
    echecs: 0,
    demo: true,
  };

  const adminSel = genererSel();
  const admin: Utilisateur = {
    id: uid(),
    nom: "Direction EDUK'AFRIKA",
    profil: "admin",
    identifiant: "admin@demo.ci",
    sel: adminSel,
    hash: await hacher("demo-2026", adminSel),
    createdAt: Date.now(),
    echecs: 0,
    demo: true,
  };

  enregistrerUtilisateurs([eleve, prof, parent, admin]);
}

export function compterParProfil(): Record<ProfilId, number> {
  const compte: Record<ProfilId, number> = { eleve: 0, parent: 0, enseignant: 0, admin: 0 };
  listerUtilisateurs().forEach((u) => {
    compte[u.profil] += 1;
  });
  return compte;
}

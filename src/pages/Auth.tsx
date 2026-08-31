import { useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import {
  MATIERES,
  NIVEAUX,
  CYCLES,
  PROFILS,
  serieDuNiveau,
  type Niveau,
  type ProfilId,
} from "../data/systeme";
import { connecter, connecterDemo, inscrire } from "../lib/auth";
import { Icon, type IconName } from "../components/icons";
import { useToast } from "../components/ui";
import { useSession } from "../lib/contexte";

const ICONE_PROFIL: Record<ProfilId, IconName> = {
  eleve: "toque",
  parent: "bouclier",
  enseignant: "plume",
  admin: "cle",
};

function Champ({
  label,
  erreur,
  children,
  aide,
}: {
  label: string;
  erreur?: string;
  aide?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold text-ink">{label}</span>
      {children}
      {erreur ? (
        <span className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-flamme-600">
          <Icon name="alerte" className="h-3.5 w-3.5" />
          {erreur}
        </span>
      ) : aide ? (
        <span className="mt-1.5 block text-xs text-ink/50">{aide}</span>
      ) : null}
    </label>
  );
}

const CLASSE_CHAMP =
  "w-full rounded-lg border border-line bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-ink/35 transition focus:border-bleu-500 focus:ring-2 focus:ring-bleu-200 focus:outline-none";

export function Auth() {
  const [parametres] = useSearchParams();
  const navigation = useNavigate();
  const { pousser } = useToast();
  const { utilisateur: dejaConnecte, connecter: connecterSession } = useSession();

  const modeInitial = parametres.get("mode") === "inscription" ? "inscription" : "connexion";
  const [mode, setMode] = useState<"connexion" | "inscription">(modeInitial);
  const [chargement, setChargement] = useState(false);
  const [erreurGlobale, setErreurGlobale] = useState("");
  const [voirMdp, setVoirMdp] = useState(false);

  /* ---- Connexion ---- */
  const [identifiant, setIdentifiant] = useState("");
  const [motDePasse, setMotDePasse] = useState("");

  /* ---- Inscription ---- */
  const niveauParam = parametres.get("niveau");
  const niveauInitial: Niveau =
    niveauParam && (NIVEAUX as readonly string[]).includes(niveauParam) ? (niveauParam as Niveau) : "6e";
  const roleParam = parametres.get("role");
  const roleInitial: ProfilId =
    roleParam === "eleve" || roleParam === "parent" || roleParam === "enseignant" || roleParam === "admin"
      ? (roleParam as ProfilId)
      : "eleve";

  const [profil, setProfil] = useState<ProfilId>(roleInitial);
  const [nom, setNom] = useState("");
  const [nouveauIdentifiant, setNouveauIdentifiant] = useState("");
  const [niveau, setNiveau] = useState<Niveau>(niveauInitial);
  const [matiersChoisies, setMatieresChoisies] = useState<string[]>([]);
  const [mdp1, setMdp1] = useState("");
  const [mdp2, setMdp2] = useState("");
  const [erreurs, setErreurs] = useState<Record<string, string>>({});

  const serie = useMemo(() => serieDuNiveau(niveau), [niveau]);

  /* Déjà connecté ? Direction le tableau de bord. */
  if (dejaConnecte) return <Navigate to="/compte" replace />;

  async function gererConnexion(e: FormEvent) {
    e.preventDefault();
    setErreurGlobale("");
    if (!identifiant.trim() || !motDePasse) {
      setErreurGlobale("Renseigne ton identifiant et ton mot de passe.");
      return;
    }
    setChargement(true);
    const res = await connecter(identifiant, motDePasse);
    setChargement(false);
    if (res.ok && res.utilisateur) {
      connecterSession(res.utilisateur);
      pousser(res.message, "succes");
      navigation("/compte");
    } else {
      setErreurGlobale(res.message);
    }
  }

  function gererDemo(p: ProfilId) {
    const res = connecterDemo(p);
    if (res.ok && res.utilisateur) {
      connecterSession(res.utilisateur);
      pousser(res.message, "succes");
      navigation("/compte");
    } else {
      pousser(res.message, "erreur");
    }
  }

  async function gererInscription(e: FormEvent) {
    e.preventDefault();
    setErreurGlobale("");
    const nouv: Record<string, string> = {};
    if (nom.trim().length < 2) nouv.nom = "Indique ton nom complet.";
    if (nouveauIdentifiant.trim().length < 5)
      nouv.identifiant = "E-mail ou numéro de téléphone invalide.";
    if (mdp1.length < 6) nouv.mdp1 = "6 caractères minimum.";
    if (mdp2 !== mdp1) nouv.mdp2 = "Les deux mots de passe ne correspondent pas.";
    if (profil === "enseignant" && matiersChoisies.length === 0)
      nouv.matieres = "Sélectionne au moins une matière enseignée.";
    setErreurs(nouv);
    if (Object.keys(nouv).length > 0) return;

    setChargement(true);
    const res = await inscrire({
      nom,
      profil,
      identifiant: nouveauIdentifiant,
      motDePasse: mdp1,
      niveau: profil === "eleve" ? niveau : undefined,
      matieres: profil === "enseignant" ? matiersChoisies : undefined,
    });
    setChargement(false);
    if (res.ok && res.utilisateur) {
      connecterSession(res.utilisateur);
      pousser(res.message, "succes");
      navigation("/compte");
    } else {
      setErreurGlobale(res.message);
    }
  }

  return (
    <div className="pattern-weave">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* ---------------- Colonne explicative ---------------- */}
          <aside className="lg:col-span-5">
            <p className="text-xs font-bold tracking-[0.2em] text-vert-600 uppercase">Comptes & profils</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-bleu-950 sm:text-4xl">
              Un espace pour chacun, des données protégées pour tous.
            </h1>
            <p className="mt-3 leading-relaxed text-ink/70">
              Élève, parent, enseignant ou administrateur : chaque profil dispose de son propre
              tableau de bord. Les comptes de démonstration permettent de tout explorer en un clic.
            </p>

            <div className="mt-6 space-y-3">
              {PROFILS.map((p) => (
                <div
                  key={p.id}
                  className={`flex gap-3.5 rounded-xl border p-4 transition ${
                    profil === p.id && mode === "inscription"
                      ? "border-vert-600 bg-vert-50"
                      : "border-line bg-card"
                  }`}
                >
                  <span
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
                      profil === p.id && mode === "inscription"
                        ? "bg-vert-600 text-paper"
                        : "bg-bleu-50 text-bleu-700"
                    }`}
                  >
                    <Icon name={ICONE_PROFIL[p.id]} className="h-5 w-5" />
                  </span>
                  <div>
                    <p className="text-sm font-bold text-bleu-950">{p.label}</p>
                    <p className="mt-0.5 text-xs leading-relaxed text-ink/60">{p.description}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 rounded-xl border border-bleu-200 bg-bleu-50 p-4">
              <p className="flex items-center gap-2 text-sm font-bold text-bleu-800">
                <Icon name="cadenas" className="h-4 w-4" />
                Sécurité des mots de passe
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-ink/65">
                Chaque mot de passe est haché en SHA-256 avec un sel unique avant stockage.
                EDUK'AFRIKA ne conserve <strong>jamais</strong> de mot de passe en clair, et bloque
                temporairement un compte après 5 tentatives incorrectes.
              </p>
            </div>
          </aside>

          {/* ---------------- Formulaire ---------------- */}
          <div className="lg:col-span-7">
            <div className="rounded-2xl border border-line bg-card shadow-lg shadow-bleu-950/5">
              <div className="grid grid-cols-2 rounded-t-2xl border-b border-line bg-paper p-1">
                {(["connexion", "inscription"] as const).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => {
                      setMode(m);
                      setErreurGlobale("");
                    }}
                    className={`rounded-lg px-4 py-2.5 text-sm font-bold transition ${
                      mode === m ? "bg-bleu-800 text-paper shadow-sm" : "text-ink/60 hover:text-ink"
                    }`}
                  >
                    {m === "connexion" ? "Se connecter" : "Créer un compte"}
                  </button>
                ))}
              </div>

              <div className="p-5 sm:p-7">
                {erreurGlobale ? (
                  <div
                    className="mb-5 flex items-start gap-2.5 rounded-lg border border-flamme-200 bg-flamme-50 px-4 py-3 text-sm font-semibold text-flamme-700 animate-pop"
                    role="alert"
                  >
                    <Icon name="alerte" className="mt-0.5 h-4 w-4 shrink-0" />
                    {erreurGlobale}
                  </div>
                ) : null}

                {mode === "connexion" ? (
                  <form onSubmit={gererConnexion} className="space-y-4">
                    <Champ label="E-mail ou téléphone">
                      <input
                        className={CLASSE_CHAMP}
                        value={identifiant}
                        onChange={(e) => setIdentifiant(e.target.value)}
                        placeholder="ex. aya@exemple.ci ou 07 00 00 00 00"
                        autoComplete="username"
                      />
                    </Champ>
                    <Champ label="Mot de passe">
                      <div className="relative">
                        <input
                          className={`${CLASSE_CHAMP} pr-11`}
                          type={voirMdp ? "text" : "password"}
                          value={motDePasse}
                          onChange={(e) => setMotDePasse(e.target.value)}
                          placeholder="Ton mot de passe"
                          autoComplete="current-password"
                        />
                        <button
                          type="button"
                          onClick={() => setVoirMdp((v) => !v)}
                          className="absolute top-1/2 right-3 -translate-y-1/2 text-ink/45 transition hover:text-ink"
                          aria-label={voirMdp ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        >
                          <Icon name={voirMdp ? "oeilBarre" : "oeil"} className="h-4.5 w-4.5" />
                        </button>
                      </div>
                    </Champ>
                    <button
                      type="submit"
                      disabled={chargement}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-bleu-800 px-4 py-3 text-sm font-bold text-paper transition hover:bg-bleu-700 active:scale-[0.99] disabled:opacity-60"
                    >
                      {chargement ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper" />
                          Vérification…
                        </>
                      ) : (
                        <>
                          Me connecter
                          <Icon name="fleche" className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                ) : (
                  <form onSubmit={gererInscription} className="space-y-4">
                    <div>
                      <span className="mb-1.5 block text-sm font-semibold text-ink">Je suis…</span>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {PROFILS.map((p) => (
                          <button
                            key={p.id}
                            type="button"
                            onClick={() => setProfil(p.id)}
                            aria-pressed={profil === p.id}
                            className={`flex flex-col items-center gap-1.5 rounded-lg border px-2 py-3 text-xs font-bold transition active:scale-95 ${
                              profil === p.id
                                ? "border-vert-600 bg-vert-50 text-vert-800"
                                : "border-line bg-card text-ink/60 hover:border-bleu-300"
                            }`}
                          >
                            <Icon name={ICONE_PROFIL[p.id]} className="h-5 w-5" />
                            {p.label}
                          </button>
                        ))}
                      </div>
                      {profil === "parent" ? (
                        <p className="mt-2 flex items-start gap-2 rounded-lg bg-bleu-50 px-3 py-2.5 text-xs leading-relaxed text-bleu-800">
                          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          L'espace parental complet (code parent unique fourni par l'école) ouvre à
                          l'Étape 6. En démo, tu peux créer un compte parent simple.
                        </p>
                      ) : null}
                      {profil === "admin" ? (
                        <p className="mt-2 flex items-start gap-2 rounded-lg bg-bleu-50 px-3 py-2.5 text-xs leading-relaxed text-bleu-800">
                          <Icon name="info" className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                          En production, les comptes administrateur sont provisionnés par
                          l'établissement — jamais en libre accès.
                        </p>
                      ) : null}
                    </div>

                    <Champ label="Nom complet" erreur={erreurs.nom}>
                      <input
                        className={CLASSE_CHAMP}
                        value={nom}
                        onChange={(e) => setNom(e.target.value)}
                        placeholder="ex. Aya Koné"
                        autoComplete="name"
                      />
                    </Champ>

                    <Champ
                      label="E-mail ou téléphone"
                      erreur={erreurs.identifiant}
                      aide="Il servira d'identifiant de connexion."
                    >
                      <input
                        className={CLASSE_CHAMP}
                        value={nouveauIdentifiant}
                        onChange={(e) => setNouveauIdentifiant(e.target.value)}
                        placeholder="ex. aya@exemple.ci ou 07 00 00 00 00"
                        autoComplete="username"
                      />
                    </Champ>

                    {profil === "eleve" ? (
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Champ label="Ma classe">
                          <select
                            className={CLASSE_CHAMP}
                            value={niveau}
                            onChange={(e) => setNiveau(e.target.value as Niveau)}
                          >
                            {CYCLES.map((c) => (
                              <optgroup key={c.id} label={c.nom}>
                                {c.niveaux.map((n) => (
                                  <option key={n} value={n}>
                                    {n}
                                  </option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </Champ>
                        <Champ
                          label="Série"
                          aide={serie ? `Série ${serie} — Baccalauréat` : "Pas de série au collège — BEPC en 3e"}
                        >
                          <div className={`${CLASSE_CHAMP} flex items-center justify-between bg-paper text-ink/70`}>
                            {serie ? `Série ${serie}` : "Aucune (collège)"}
                            <Icon name="chevron" className="h-4 w-4 text-ink/40" />
                          </div>
                        </Champ>
                      </div>
                    ) : null}

                    {profil === "enseignant" ? (
                      <div>
                        <span className="mb-1.5 block text-sm font-semibold text-ink">
                          Matières enseignées
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {MATIERES.map((m) => {
                            const actif = matiersChoisies.includes(m.id);
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() =>
                                  setMatieresChoisies((prev) =>
                                    actif ? prev.filter((x) => x !== m.id) : [...prev, m.id]
                                  )
                                }
                                aria-pressed={actif}
                                className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition active:scale-95 ${
                                  actif
                                    ? "border-bleu-700 bg-bleu-800 text-paper"
                                    : "border-line bg-card text-ink/65 hover:border-bleu-300"
                                }`}
                              >
                                {m.nom}
                              </button>
                            );
                          })}
                        </div>
                        {erreurs.matieres ? (
                          <span className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-flamme-600">
                            <Icon name="alerte" className="h-3.5 w-3.5" />
                            {erreurs.matieres}
                          </span>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="grid gap-4 sm:grid-cols-2">
                      <Champ
                        label="Mot de passe"
                        erreur={erreurs.mdp1}
                        aide="6 caractères minimum — stocké haché uniquement."
                      >
                        <input
                          className={CLASSE_CHAMP}
                          type="password"
                          value={mdp1}
                          onChange={(e) => setMdp1(e.target.value)}
                          placeholder="Mot de passe"
                          autoComplete="new-password"
                        />
                      </Champ>
                      <Champ label="Confirmer le mot de passe" erreur={erreurs.mdp2}>
                        <input
                          className={CLASSE_CHAMP}
                          type="password"
                          value={mdp2}
                          onChange={(e) => setMdp2(e.target.value)}
                          placeholder="Répéter le mot de passe"
                          autoComplete="new-password"
                        />
                      </Champ>
                    </div>

                    <button
                      type="submit"
                      disabled={chargement}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-vert-600 px-4 py-3 text-sm font-bold text-paper transition hover:bg-vert-700 active:scale-[0.99] disabled:opacity-60"
                    >
                      {chargement ? (
                        <>
                          <span className="h-4 w-4 animate-spin rounded-full border-2 border-paper/40 border-t-paper" />
                          Création du compte…
                        </>
                      ) : (
                        <>
                          Créer mon compte {PROFILS.find((p) => p.id === profil)?.label.toLowerCase()}
                          <Icon name="fleche" className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}

                {/* ---- Comptes de démonstration ---- */}
                <div className="mt-7 border-t border-dashed border-line pt-5">
                  <p className="text-xs font-bold tracking-wide text-ink/55 uppercase">
                    Explorer en un clic — comptes de démonstration
                  </p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {PROFILS.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => gererDemo(p.id)}
                        className="group flex flex-col items-center gap-1 rounded-lg border border-bleu-200 bg-bleu-50 px-2 py-3 text-xs font-bold text-bleu-800 transition hover:-translate-y-0.5 hover:border-bleu-400 hover:shadow-md hover:shadow-bleu-950/10 active:scale-95"
                      >
                        <Icon name={ICONE_PROFIL[p.id]} className="h-5 w-5 transition group-hover:scale-110" />
                        Tableau de bord {p.label.toLowerCase()}
                      </button>
                    ))}
                  </div>
                  <p className="mt-2.5 flex items-center gap-1.5 text-[11px] text-ink/50">
                    <Icon name="cadenas" className="h-3 w-3" />
                    Connexion directe en démo : aucun mot de passe n'est affiché ni exposé.
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-center text-xs text-ink/55">
              Projet open source sous licence MIT —{" "}
              <Link to="/" className="font-semibold text-bleu-700 underline decoration-vert-500 underline-offset-2 hover:text-bleu-900">
                revenir à l'accueil
              </Link>
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

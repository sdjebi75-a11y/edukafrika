import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Icon, Logo, type IconName } from "./icons";
import { KenteStrip, Badge } from "./ui";
import { useSession } from "../lib/contexte";
import type { ProfilId } from "../data/systeme";

const LIENS: { vers: string; label: string; icone: IconName }[] = [
  { vers: "/", label: "Accueil", icone: "maison" },
  { vers: "/cours", label: "Mes cours", icone: "livre" },
  { vers: "/profs", label: "Profs IA", icone: "chat" },
  { vers: "/sujets", label: "Anciens sujets", icone: "fichier" },
  { vers: "/planning", label: "Planning", icone: "calendrier" },
  { vers: "/parents", label: "Espace Parents", icone: "bouclier" },
];

const LIBELLE_PROFIL: Record<ProfilId, string> = {
  eleve: "Élève",
  parent: "Parent",
  enseignant: "Enseignant",
  admin: "Administrateur",
};

export function Layout({ children }: { children: ReactNode }) {
  const { utilisateur, deconnecter } = useSession();
  const [menuOuvert, setMenuOuvert] = useState(false);
  const [plusOuvert, setPlusOuvert] = useState(false);
  const navigation = useNavigate();
  const emplacement = useLocation();

  useEffect(() => {
    setMenuOuvert(false);
    setPlusOuvert(false);
  }, [emplacement.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      {/* ------------------------------ En-tête ------------------------------ */}
      <header className="sticky top-0 z-50 border-b border-line bg-card/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5" aria-label="EDUK'AFRIKA — accueil">
            <Logo className="h-9 w-9" />
            <span className="font-display text-lg font-bold tracking-tight text-bleu-950">
              EDUK'AFRIKA
            </span>
          </Link>

          <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label="Navigation principale">
            {LIENS.map((l) => (
              <NavLink
                key={l.vers}
                to={l.vers}
                end={l.vers === "/"}
                className={({ isActive }) =>
                  `relative rounded-md px-3 py-2 text-sm font-semibold transition-colors ${
                    isActive ? "text-bleu-800" : "text-ink/60 hover:bg-paper hover:text-ink"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {l.label}
                    <span
                      className={`absolute inset-x-3 -bottom-[1px] h-0.5 rounded-full bg-vert-600 transition-transform duration-300 ${
                        isActive ? "scale-x-100" : "scale-x-0"
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {utilisateur ? (
              <>
                <button
                  type="button"
                  onClick={() => navigation("/compte")}
                  className="hidden items-center gap-2.5 rounded-lg border border-line bg-paper px-3 py-1.5 text-left transition hover:border-bleu-300 sm:flex"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-bleu-800 font-display text-sm font-bold text-paper">
                    {utilisateur.nom.charAt(0).toUpperCase()}
                  </span>
                  <span className="leading-tight">
                    <span className="block max-w-[130px] truncate text-sm font-semibold text-ink">
                      {utilisateur.nom}
                    </span>
                    <span className="block text-[11px] font-medium text-vert-700">
                      {LIBELLE_PROFIL[utilisateur.profil]}
                    </span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => navigation("/compte")}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-bleu-800 font-display text-sm font-bold text-paper sm:hidden"
                  aria-label="Mon tableau de bord"
                >
                  {utilisateur.nom.charAt(0).toUpperCase()}
                </button>
                <button
                  type="button"
                  onClick={deconnecter}
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink/60 transition hover:border-flamme-300 hover:bg-flamme-50 hover:text-flamme-700"
                  aria-label="Se déconnecter"
                  title="Se déconnecter"
                >
                  <Icon name="sortie" className="h-4.5 w-4.5" />
                </button>
              </>
            ) : (
              <>
                <Link
                  to="/auth"
                  className="hidden rounded-lg px-3.5 py-2 text-sm font-semibold text-bleu-800 transition hover:bg-bleu-50 sm:block"
                >
                  Se connecter
                </Link>
                <Link
                  to="/auth?mode=inscription"
                  className="rounded-lg bg-bleu-800 px-3.5 py-2 text-sm font-semibold text-paper shadow-sm transition hover:bg-bleu-700 active:scale-[0.98]"
                >
                  Créer un compte
                </Link>
              </>
            )}

            <button
              type="button"
              onClick={() => setMenuOuvert((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink/70 lg:hidden"
              aria-label={menuOuvert ? "Fermer le menu" : "Ouvrir le menu"}
              aria-expanded={menuOuvert}
            >
              <Icon name={menuOuvert ? "croix" : "menu"} className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Menu mobile dépliant */}
        {menuOuvert ? (
          <nav
            className="border-t border-line bg-card px-4 py-3 shadow-lg shadow-bleu-950/5 lg:hidden animate-pop"
            aria-label="Navigation mobile"
          >
            <div className="grid gap-1">
              {LIENS.map((l) => (
                <NavLink
                  key={l.vers}
                  to={l.vers}
                  end={l.vers === "/"}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition ${
                      isActive ? "bg-bleu-800 text-paper" : "text-ink/75 hover:bg-paper"
                    }`
                  }
                >
                  <Icon name={l.icone} className="h-4.5 w-4.5" />
                  {l.label}
                </NavLink>
              ))}
              {utilisateur ? (
                <NavLink
                  to="/compte"
                  className="flex items-center gap-3 rounded-lg bg-vert-50 px-3 py-2.5 text-sm font-semibold text-vert-800"
                >
                  <Icon name="tableau" className="h-4.5 w-4.5" />
                  Mon tableau de bord
                </NavLink>
              ) : null}
            </div>
          </nav>
        ) : null}
      </header>

      {/* ------------------------------ Contenu ------------------------------ */}
      <main className="flex-1 pb-20 lg:pb-0">{children}</main>

      {/* ------------------------------ Pied de page ------------------------- */}
      <footer className="mt-16">
        <KenteStrip />
        <div className="pattern-weave-clair bg-bleu-950 text-bleu-200">
          <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-2.5">
                <Logo className="h-8 w-8" />
                <span className="font-display text-lg font-bold text-paper">EDUK'AFRIKA</span>
              </div>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-bleu-300">
                Accompagnement scolaire open source, conçu pour le système éducatif ivoirien :
                du collège au lycée, du BEPC au Baccalauréat.
              </p>
              <Badge ton="vert" className="mt-4 bg-vert-900/40 text-vert-300 border-vert-800">
                Licence MIT — code ouvert
              </Badge>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold tracking-wide text-paper uppercase">Navigation</h3>
              <ul className="mt-3 grid gap-2 text-sm">
                {LIENS.map((l) => (
                  <li key={l.vers}>
                    <Link to={l.vers} className="transition hover:text-paper">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display text-sm font-bold tracking-wide text-paper uppercase">Nos engagements</h3>
              <ul className="mt-3 grid gap-2.5 text-sm">
                <li className="flex gap-2.5">
                  <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-400" />
                  Sujets officiels uniquement, avec source et année.
                </li>
                <li className="flex gap-2.5">
                  <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-400" />
                  Aucune statistique inventée, jamais.
                </li>
                <li className="flex gap-2.5">
                  <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-400" />
                  Mots de passe hachés (SHA-256 + sel), jamais en clair.
                </li>
                <li className="flex gap-2.5">
                  <Icon name="coche" className="mt-0.5 h-4 w-4 shrink-0 text-vert-400" />
                  Fichiers d'élèves strictement privés.
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-bleu-900">
            <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-xs text-bleu-400 sm:px-6">
              <span>© 2026 EDUK'AFRIKA — projet open source sous licence MIT.</span>
              <span>Conçu pour les élèves, parents et enseignants de Côte d'Ivoire.</span>
            </div>
          </div>
        </div>
      </footer>

      {/* -------------------------- Barre d'onglets mobile ------------------- */}
      <nav
        className="fixed inset-x-0 bottom-0 z-50 border-t border-line bg-card/95 backdrop-blur lg:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
        aria-label="Navigation rapide mobile"
      >
        <div className="grid grid-cols-5">
          {LIENS.slice(0, 4).map((l) => (
            <NavLink
              key={l.vers}
              to={l.vers}
              end={l.vers === "/"}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition ${
                  isActive ? "text-bleu-800" : "text-ink/50"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon name={l.icone} className={`h-5 w-5 ${isActive ? "text-vert-600" : ""}`} />
                  {l.label}
                  <span className={`h-0.5 w-6 rounded-full ${isActive ? "bg-vert-600" : "bg-transparent"}`} />
                </>
              )}
            </NavLink>
          ))}
          <button
            type="button"
            onClick={() => setPlusOuvert((v) => !v)}
            className={`flex flex-col items-center gap-1 py-2.5 text-[10px] font-semibold transition ${
              plusOuvert ? "text-bleu-800" : "text-ink/50"
            }`}
            aria-expanded={plusOuvert}
          >
            <Icon name={plusOuvert ? "croix" : "plus"} className="h-5 w-5" />
            {plusOuvert ? "Fermer" : "Plus"}
            <span className="h-0.5 w-6 rounded-full bg-transparent" />
          </button>
        </div>

        {plusOuvert ? (
          <div className="border-t border-line bg-card px-4 py-3 shadow-[0_-8px_24px_rgb(5_29_49/0.08)] animate-pop">
            <div className="grid gap-1">
              {LIENS.slice(4).map((l) => (
                <NavLink
                  key={l.vers}
                  to={l.vers}
                  className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold text-ink/75 transition hover:bg-paper"
                >
                  <Icon name={l.icone} className="h-4.5 w-4.5 text-bleu-700" />
                  {l.label}
                </NavLink>
              ))}
              {utilisateur ? (
                <NavLink
                  to="/compte"
                  className="flex items-center gap-3 rounded-lg bg-vert-50 px-3 py-2.5 text-sm font-semibold text-vert-800"
                >
                  <Icon name="tableau" className="h-4.5 w-4.5" />
                  Mon tableau de bord
                </NavLink>
              ) : (
                <NavLink
                  to="/auth?mode=inscription"
                  className="flex items-center gap-3 rounded-lg bg-bleu-800 px-3 py-2.5 text-sm font-semibold text-paper"
                >
                  <Icon name="utilisateur" className="h-4.5 w-4.5" />
                  Créer un compte
                </NavLink>
              )}
            </div>
          </div>
        ) : null}
      </nav>
    </div>
  );
}

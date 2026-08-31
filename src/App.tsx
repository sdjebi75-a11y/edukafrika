import { useEffect, useMemo, useState } from "react";
import { HashRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import { Layout } from "./components/Layout";
import { ToastProvider } from "./components/ui";
import { Logo } from "./components/icons";
import { ContexteAuth } from "./lib/contexte";
import {
  assurerSeed,
  cloreSession,
  surChangement,
  utilisateurCourant,
  type Utilisateur,
} from "./lib/auth";
import { Accueil } from "./pages/Accueil";
import { Auth } from "./pages/Auth";
import { Dashboard } from "./pages/Dashboard";
import { MesCours } from "./pages/MesCours";
import { ProfsIA } from "./pages/ProfsIA";
import { AnciensSujets } from "./pages/AnciensSujets";
import { Planning } from "./pages/Planning";
import { Parents } from "./pages/Parents";

function EcranChargement() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-paper">
      <div className="animate-pulse">
        <Logo className="h-16 w-16" />
      </div>
      <p className="font-display text-lg font-bold text-bleu-950">EDUK'AFRIKA</p>
      <p className="flex items-center gap-2 text-sm font-semibold text-ink/55">
        <span className="h-4 w-4 animate-spin rounded-full border-2 border-bleu-200 border-t-bleu-700" />
        Préparation de ta salle de classe…
      </p>
    </div>
  );
}

function RetourEnHaut() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

export default function App() {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(null);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    let actif = true;
    assurerSeed()
      .then(() => {
        if (actif) {
          setUtilisateur(utilisateurCourant());
          setPret(true);
        }
      })
      .catch(() => {
        if (actif) setPret(true);
      });
    const desinscrire = surChangement(() => setUtilisateur(utilisateurCourant()));
    return () => {
      actif = false;
      desinscrire();
    };
  }, []);

  const session = useMemo(
    () => ({
      utilisateur,
      connecter: (u: Utilisateur) => setUtilisateur(u),
      deconnecter: () => {
        cloreSession();
        setUtilisateur(null);
      },
    }),
    [utilisateur]
  );

  if (!pret) return <EcranChargement />;

  return (
    <ContexteAuth.Provider value={session}>
      <ToastProvider>
        <HashRouter>
          <RetourEnHaut />
          <Layout>
            <Routes>
              <Route path="/" element={<Accueil />} />
              <Route path="/cours" element={<MesCours />} />
              <Route path="/profs" element={<ProfsIA />} />
              <Route path="/sujets" element={<AnciensSujets />} />
              <Route path="/planning" element={<Planning />} />
              <Route path="/parents" element={<Parents />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/compte" element={<Dashboard />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Layout>
        </HashRouter>
      </ToastProvider>
    </ContexteAuth.Provider>
  );
}

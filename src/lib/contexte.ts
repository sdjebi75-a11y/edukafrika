import { createContext, useContext } from "react";
import type { Utilisateur } from "./auth";

export interface Session {
  utilisateur: Utilisateur | null;
  connecter: (u: Utilisateur) => void;
  deconnecter: () => void;
}

export const ContexteAuth = createContext<Session>({
  utilisateur: null,
  connecter: () => {},
  deconnecter: () => {},
});

export function useSession(): Session {
  return useContext(ContexteAuth);
}

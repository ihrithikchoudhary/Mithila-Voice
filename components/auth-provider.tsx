"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { onAuthStateChanged, type User } from "firebase/auth";
import { firebaseAuth, trackPageView } from "../lib/firebase";

type AuthContextValue = { user: User | null; loading: boolean; configured: boolean };
const AuthContext = createContext<AuthContextValue>({ user: null, loading: true, configured: false });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    void trackPageView();
    if (!firebaseAuth) { setLoading(false); return; }
    return onAuthStateChanged(firebaseAuth, next => { setUser(next); setLoading(false); });
  }, []);
  const value = useMemo(() => ({ user, loading, configured: Boolean(firebaseAuth) }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);

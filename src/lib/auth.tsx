import { GoogleAuthProvider, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, signOut, type User } from 'firebase/auth';
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { auth } from './firebase';

export const STUDENT_DOMAIN = '@students.minhailab.example';

interface AuthState {
  user: User | null;
  ready: boolean;
  role: 'parent' | 'student' | null;
}

const Ctx = createContext<AuthState>({ user: null, ready: false, role: null });

export function AuthProvider({ children }: { children: ReactNode }) {
  const [st, setSt] = useState<AuthState>({ user: null, ready: false, role: null });
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) =>
        setSt({ user, ready: true, role: user ? (user.email?.endsWith(STUDENT_DOMAIN) ? 'student' : 'parent') : null }),
      ),
    [],
  );
  return <Ctx.Provider value={st}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);

export const parentGoogleLogin = () => signInWithPopup(auth, new GoogleAuthProvider());
export const emailLogin = (email: string, pw: string) => signInWithEmailAndPassword(auth, email, pw);
export const logout = () => signOut(auth);

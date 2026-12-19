import { doc, onSnapshot } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { useAuth } from './auth';
import { db } from './firebase';
import type { Student } from './model';

export const CURRENT_KEY = 'minhailab-current-sid';

/** Hồ sơ của con đang đăng nhập (chỉ đọc được hồ sơ của chính mình) */
export function useStudent() {
  const { user, role } = useAuth();
  const [s, setS] = useState<Student | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    const sid = localStorage.getItem(CURRENT_KEY);
    if (!user || role !== 'student' || !sid) return;
    return onSnapshot(
      doc(db, 'students', sid),
      (snap) => setS(snap.exists() ? (snap.data() as Student) : null),
      (e) => setErr(e.code || e.message),
    );
  }, [user, role]);
  return { student: s, error: err };
}

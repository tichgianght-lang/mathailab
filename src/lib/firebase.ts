import { initializeApp, type FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth } from 'firebase/auth';
import {
  connectFirestoreEmulator,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';

/*
 * Cấu hình web của Firebase project ming-lab-dev (bản thử).
 * Đây là thông tin công khai của ứng dụng web, không phải mật khẩu.
 * Dữ liệu được bảo vệ bằng đăng nhập + Firestore Security Rules (firestore.rules).
 */
export const firebaseConfig = {
  apiKey: 'AIzaSyCOfxhYme4BnM_kL4ZUv7exyVR4OYIsreo',
  authDomain: 'ming-lab-dev.firebaseapp.com',
  projectId: 'ming-lab-dev',
  storageBucket: 'ming-lab-dev.firebasestorage.app',
  messagingSenderId: '759460491238',
  appId: '1:759460491238:web:972b24c374f221b05b3027',
};

export const USE_EMULATOR = import.meta.env.VITE_EMULATOR === '1';

const cfg = USE_EMULATOR ? { ...firebaseConfig, projectId: 'demo-minhailab', apiKey: 'demo-key' } : firebaseConfig;

export const app: FirebaseApp = initializeApp(cfg);
export const auth = getAuth(app);
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
});

if (USE_EMULATOR) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8080);
}

/** App phụ chỉ dùng để tạo tài khoản cho các con mà không đăng xuất phụ huynh */
let creator: FirebaseApp | null = null;
export function creatorAuth() {
  if (!creator) creator = initializeApp(cfg, 'account-creator');
  const a = getAuth(creator);
  if (USE_EMULATOR && !(a as unknown as { _emu?: boolean })._emu) {
    connectAuthEmulator(a, 'http://127.0.0.1:9099', { disableWarnings: true });
    (a as unknown as { _emu?: boolean })._emu = true;
  }
  return a;
}

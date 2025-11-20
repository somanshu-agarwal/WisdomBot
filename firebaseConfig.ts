import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey: "AIzaSyCUGoEDstpFwUp79mGiGgn0pauTka_nPuw",
  authDomain: "wisdombot-app2025-somanshu.firebaseapp.com",
  projectId: "wisdombot-app2025-somanshu",
  storageBucket: "wisdombot-app2025-somanshu.firebasestorage.app",
  messagingSenderId: "662027944018",
  appId: "1:662027944018:web:7380d3c858822cf7751f8b"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);

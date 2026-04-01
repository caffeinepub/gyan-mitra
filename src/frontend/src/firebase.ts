import { getAnalytics } from "firebase/analytics";
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyBdrk9MqeaMAcc_k4flASVswQn95EPmn1w",
  authDomain: "gyan-mitra-bc142.firebaseapp.com",
  projectId: "gyan-mitra-bc142",
  storageBucket: "gyan-mitra-bc142.firebasestorage.app",
  messagingSenderId: "685469766105",
  appId: "1:685469766105:web:b5e19293f474a6a8ad49c8",
  measurementId: "G-TTGW0H7PJG",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const analytics =
  typeof window !== "undefined" ? getAnalytics(app) : null;

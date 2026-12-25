import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/11.0.2/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyBMZuOruZU6DzE_KWYmHm1fcr3q9rHnB6U",
  authDomain: "gopass-75f6d.firebaseapp.com",
  projectId: "gopass-75f6d",
  storageBucket: "gopass-75f6d.firebasestorage.app",
  messagingSenderId: "934301987091",
  appId: "1:934301987091:web:f29b2d8aec3cbbf1282ae6",
  measurementId: "G-KZVW6BDY91"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app, "(default)");

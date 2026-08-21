import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyBVnTD8NhwHct5nMANAjFmMYqFVyXLMMZE",
  authDomain: "solvefornepal.firebaseapp.com",
  projectId: "solvefornepal",
  storageBucket: "solvefornepal.firebasestorage.app",
  messagingSenderId: "661988056268",
  appId: "1:661988056268:web:007eca87a186756b6f7669",
  measurementId: "G-LB5KZJ1Y6J"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

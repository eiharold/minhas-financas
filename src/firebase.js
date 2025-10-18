// src/firebase.js

// 1. Imports necessários do Firebase
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore"; // Importa a função do Firestore
import { getStorage } from "firebase/storage";

// 2. Cole AQUI o seu objeto firebaseConfig que você já tem
//    (Este é apenas um exemplo, use o seu!)
const firebaseConfig = {
  apiKey: "AIzaSyCYw-9vVJm4GtaeUCC49n9KciaauYpiC_U",
  authDomain: "appfinancas-eiharold.firebaseapp.com",
  projectId: "appfinancas-eiharold",
  storageBucket: "appfinancas-eiharold.firebasestorage.app",
  messagingSenderId: "100542161113",
  appId: "1:100542161113:web:a089909a850a80581adec8",
  measurementId: "G-4RV68Q9ZTN"
};

// 3. Inicialize o Firebase e os serviços
const app = initializeApp(firebaseConfig);

// 4. Exporte os serviços para usar em outras partes do seu app
export const auth = getAuth(app);         // Para Autenticação (Login)
export const db = getFirestore(app);      // Para o Banco de Dados (Firestore)
export const storage = getStorage(app);  // Para o Armazenamento (Storage)
//Conexão do servidor com o Firebase
//Admin SDK permite trabalhar com o firebase para rodar no back-end

import {readFileSync} from "node:fs";  
import{cert, initializeApp} from 'firebase-admin';
import {getAuth} from "firebase-admin/auth";
import {getFirestore} from "firebase-admin/firestore";


const chave = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    :JSON.parse(readFileSync("./serviceAccountKey.json", "utf-8"));

initializeApp({
    credential: cert(chave)
});

export const db = getFirestore();
export const auth = getAuth();
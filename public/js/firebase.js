// Conexão do FRONT-END com o Firebase (usada só para o login).
// O banco de dados não é acessado daqui: quem fala com o Firestore é a API.
// No navegador, sem empacotador (bundler), o Firebase é importado por um
// endereço completo. O import "firebase/app"; que o console do Firebase mostra
// só funciona em projetos com empacotador (Vite, Webpack...).
import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";


import { getAuth } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
// Configuração do projeto no Firebase.
// Estes dados não são secretos: eles só identificam o projeto.
const firebaseConfig = {
apiKey: "AIzaSyAatvxUuXzXmbe4WsWcKb9svECz4YVZ7Mw",
authDomain: "jardim-do-eden-d5c64.firebaseapp.com",
projectId: "jardim-do-eden-d5c64",
storageBucket: "jardim-do-eden-d5c64.firebasestorage.app",
messagingSenderId: "26370495826",
appId: "1:26370495826:web:f0cf57942adfd47479568b",
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
// Repassamos as funções de autenticação para os outros arquivos
// importarem daqui, sem precisar repetir o endereço do Firebase.
export {
createUserWithEmailAndPassword,
onAuthStateChanged,
signInWithEmailAndPassword,
signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";
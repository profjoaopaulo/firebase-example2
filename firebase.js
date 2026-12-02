import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

/*
 * Configuração do projeto Firebase.
 * Os valores são lidos das variáveis EXPO_PUBLIC_ e não ficam escritos
 * diretamente no código. Essas variáveis devem ser cadastradas no arquivo .env
 * para que o aplicativo possa se conectar ao projeto do Firebase.
 */
const firebaseConfig = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
};

// Inicializa o SDK do Firebase usando as configurações deste projeto.
const app = initializeApp(firebaseConfig);

/*
 * Obtém uma referência ao Cloud Firestore.
 * O objeto "db" representa o banco de dados e será importado pelas telas
 * que precisam criar, ler, atualizar ou excluir documentos.
 */
const db = getFirestore(app);

// Exporta a referência do banco para reutilização em outros arquivos.
export { db };

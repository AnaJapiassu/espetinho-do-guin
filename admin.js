import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
  getAuth,
  signInWithEmailAndPassword,
  onAuthStateChanged,
  signOut,
  sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";

const firebaseConfig = {
  apiKey: "AIzaSyA67mWwTFQ3gSJo1kkNtUzIB6tBBYH_wts",
  authDomain: "espetinho-do-guin.firebaseapp.com",
  projectId: "espetinho-do-guin",
  storageBucket: "espetinho-do-guin.firebasestorage.app",
  messagingSenderId: "506504634138",
  appId: "1:506504634138:web:98c0efd07d9cd7ddcc56a3"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const secaoLogin = document.getElementById("login");
const secaoPainel = document.getElementById("painel");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const aviso = document.getElementById("erro-login");

// O Firebase avisa sempre que alguém entra ou sai
onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    secaoLogin.hidden = true;
    secaoPainel.hidden = false;
    document.getElementById("quem-entrou").textContent =
      "Você entrou como " + usuario.email;
  } else {
    secaoLogin.hidden = false;
    secaoPainel.hidden = true;
  }
});

// Botão Entrar
document.getElementById("entrar").onclick = async () => {
  aviso.textContent = "";
  try {
    await signInWithEmailAndPassword(auth, campoEmail.value.trim(), campoSenha.value);
  } catch (erro) {
    aviso.textContent = "E-mail ou senha incorretos. Confere e tenta de novo.";
  }
};

// Botão Esqueci minha senha
document.getElementById("redefinir").onclick = async () => {
  const email = campoEmail.value.trim();
  if (!email) {
    aviso.textContent = "Digita seu e-mail no campo acima e clica de novo.";
    return;
  }
  try {
    await sendPasswordResetEmail(auth, email);
  } catch (erro) {
    // Não contamos se o e-mail existe ou não, por segurança
  }
  aviso.textContent =
    "Se esse e-mail estiver cadastrado, o link de redefinição foi enviado. Confere sua caixa de entrada.";
};

// Botão Sair
document.getElementById("sair").onclick = () => signOut(auth);
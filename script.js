import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyA67mWwTFQ3gSJo1kkNtUzIB6tBBYH_wts",
  authDomain: "espetinho-do-guin.firebaseapp.com",
  projectId: "espetinho-do-guin",
  storageBucket: "espetinho-do-guin.firebasestorage.app",
  messagingSenderId: "506504634138",
  appId: "1:506504634138:web:98c0efd07d9cd7ddcc56a3"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

const espetinhos = [
  "Frango", "Frango com bacon", "Boi", "Boi com bacon", "Coração",
  "Porco", "Bolinha", "Queijo com carne de sol", "Asinha", "Coxinha da asa"
];

const lista = document.getElementById("lista");
const carrinho = {};
const PRECO = 9.00;

function atualizar() {
  let quantidade = 0;
  for (const nome in carrinho) {
    quantidade = quantidade + carrinho[nome];
  }
  const total = quantidade * PRECO;
  document.getElementById("total").textContent =
    "Total: R$ " + total.toFixed(2).replace(".", ",");
}

espetinhos.forEach(nome => {
  const div = document.createElement("div");
  div.textContent = nome + " — R$ 9,00 ";

  const controle = document.createElement("span");
  controle.className = "controle";

  const menos = document.createElement("button");
  menos.textContent = "−";

  const quantidade = document.createElement("span");
  quantidade.textContent = "0";

  const mais = document.createElement("button");
  mais.textContent = "+";

  mais.onclick = () => {
    carrinho[nome] = (carrinho[nome] || 0) + 1;
    quantidade.textContent = carrinho[nome];
    atualizar();
  };

  menos.onclick = () => {
    if (!carrinho[nome]) return;
    carrinho[nome] = carrinho[nome] - 1;
    if (carrinho[nome] === 0) delete carrinho[nome];
    quantidade.textContent = carrinho[nome] || 0;
    atualizar();
  };

  controle.appendChild(menos);
  controle.appendChild(quantidade);
  controle.appendChild(mais);
  div.appendChild(controle);
  lista.appendChild(div);
});
document.getElementById("enviar").onclick = () => {
  const itens = document.getElementById("itens-revisao");
  itens.innerHTML = "";
  let quantidade = 0;

  for (const nome in carrinho) {
    const linha = document.createElement("div");
    linha.textContent =
      carrinho[nome] + "x " + nome +
      " — R$ " + (carrinho[nome] * PRECO).toFixed(2).replace(".", ",");
    itens.appendChild(linha);
    quantidade = quantidade + carrinho[nome];
  }

  if (quantidade === 0) {
    alert("Escolha pelo menos um espetinho 🙂");
    return;
  }

  document.getElementById("total-revisao").textContent =
    "Total: R$ " + (quantidade * PRECO).toFixed(2).replace(".", ",");

  document.getElementById("revisao").hidden = false;
  document.getElementById("revisao").scrollIntoView();
};

document.getElementById("alterar").onclick = () => {
  document.getElementById("revisao").hidden = true;
};

document.getElementById("cancelar").onclick = () => {
  if (confirm("Cancelar o pedido?")) {
    location.reload();
  }
};

document.getElementById("confirmar").onclick = async () => {
  const nome = document.getElementById("nome").value.trim();
  const tipo = document.querySelector('input[name="tipo"]:checked').value;
  const endereco = document.getElementById("endereco").value.trim();

  if (!nome) {
    alert("Me diz seu nome pra gente saber de quem é o pedido 🙂");
    return;
  }

  if (tipo === "Entrega" && !endereco) {
    alert("Pra entrega, preciso do endereço 🙂");
    return;
  }

  const linhas = [];
  let quantidade = 0;

  for (const item in carrinho) {
    linhas.push(carrinho[item] + "x " + item);
    quantidade = quantidade + carrinho[item];
  }

  const total = quantidade * PRECO;
  let texto =
    "Olá! Sou " + nome + " e quero fazer um pedido:\n" +
    linhas.join("\n") +
    "\nTotal: R$ " + total.toFixed(2).replace(".", ",") +
    "\n" + tipo;

  if (tipo === "Entrega") {
    texto = texto + "\nEndereço: " + endereco;
  }

  try {
    await addDoc(collection(db, "pedidos_app"), {
      nome: nome,
      tipo: tipo,
      endereco: endereco,
      itens: Object.entries(carrinho).map(([sabor, quantidade]) => ({
        nome: sabor,
        preco: PRECO,
        qtd: quantidade
      })),
      total: Object.values(carrinho).reduce((soma, qtd) => soma + qtd, 0) * PRECO,
      status: "novo",
      origem: "cardapio",
      criadoEm: serverTimestamp()
    });
  } catch (erro) {
    console.log("Não gravou no banco, mas o pedido segue pro WhatsApp:", erro);
  }

  window.open(
    "https://wa.me/5583920062173?text=" + encodeURIComponent(texto),
    "_blank"
  );
};

document.querySelectorAll('input[name="tipo"]').forEach(radio => {
  radio.onchange = () => {
    document.getElementById("campo-endereco").hidden =
      radio.value !== "Entrega";
  };
});
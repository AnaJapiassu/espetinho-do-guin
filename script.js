import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import { getFirestore, collection, addDoc, serverTimestamp, doc, increment, updateDoc } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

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
  "Porco", "Bolinha", "Queijo com carne de sol", "Queijo", "Panceta",
  "Asinha", "Coxinha da asa"
];

const lista = document.getElementById("lista");
const carrinho = {};
const PRECO = 9.00;
const PRECOS = {};

function precoDoItem(nome) {
  return PRECOS[nome] || PRECO;
}

function totalCarrinho() {
  let total = 0;
  for (const nome in carrinho) {
    total = total + carrinho[nome] * precoDoItem(nome);
  }
  return total;
}

function atualizar() {
  document.getElementById("total").textContent =
    "Total: R$ " + totalCarrinho().toFixed(2).replace(".", ",");
}

function criarItem(nome, preco, idLista) {
  PRECOS[nome] = preco;

  const div = document.createElement("div");
  div.textContent = nome + " — R$ " + preco.toFixed(2).replace(".", ",") + " ";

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
  document.getElementById(idLista).appendChild(div);
}

function criarItemSemPreco(nome, idLista) {
  const div = document.createElement("div");
  div.textContent = nome + " — preço a confirmar";
  document.getElementById(idLista).appendChild(div);
}

espetinhos.forEach(nome => criarItem(nome, PRECO, "lista"));

criarItem("Sopa 350 ml", 7.00, "lista-sopas");
criarItem("Sopa 500 ml", 9.00, "lista-sopas");
criarItem("Sopa 750 ml", 14.00, "lista-sopas");
criarItem("Sopa 1 litro", 18.00, "lista-sopas");

criarItem("Suco na água", 6.00, "lista-sucos");
criarItem("Suco no leite", 7.00, "lista-sucos");

criarItem("Pão de alho", 6.00, "lista-extras");
criarItem("Pavê", 8.00, "lista-extras");
criarItem("Pudim", 8.00, "lista-extras");

["Arroz de leite", "Arroz de festa", "Xerém", "Cuscuz simples",
  "Cuscuz especial (carne moída, charque e calabresa)", "Macarronada",
  "Lasanha (acompanha arroz branco e batata palha)", "Macaxeira"]
  .forEach(nome => criarItemSemPreco(nome, "lista-pratos"));

["Frango ao molho", "Carne de sol", "Tripa", "Charque"]
  .forEach(nome => criarItemSemPreco(nome, "lista-acompanhamentos"));

document.getElementById("enviar").onclick = () => {
  const itens = document.getElementById("itens-revisao");
  itens.innerHTML = "";
  let quantidade = 0;

  for (const nome in carrinho) {
    const linha = document.createElement("div");
    linha.textContent =
      carrinho[nome] + "x " + nome +
      " — R$ " + (carrinho[nome] * precoDoItem(nome)).toFixed(2).replace(".", ",");
    itens.appendChild(linha);
    quantidade = quantidade + carrinho[nome];
  }

  if (quantidade === 0) {
    alert("Escolha pelo menos um espetinho 🙂");
    return;
  }

  document.getElementById("total-revisao").textContent =
    "Total: R$ " + totalCarrinho().toFixed(2).replace(".", ",");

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

  const total = totalCarrinho();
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
        preco: precoDoItem(sabor),
        qtd: quantidade
      })),
      total: totalCarrinho(),
      status: "novo",
      origem: "cardapio",
      criadoEm: serverTimestamp()
    });
    for (const sabor of espetinhos) {
      if (carrinho[sabor]) {
        await updateDoc(doc(db, "estoque", sabor), {
          quantidade: increment(-carrinho[sabor])
        });
      }
    }
  } catch (erro) {
    console.log("Não gravou no banco, mas o pedido segue pro WhatsApp:", erro);
  }

  window.open(
    "https://wa.me/5583920062173?text=" + encodeURIComponent(texto),
    "_blank"
  );
  document.getElementById("resumo-enviado").textContent =
    linhas.join(", ") + " — Total: R$ " + total.toFixed(2).replace(".", ",");
  document.getElementById("revisao").hidden = true;
  document.getElementById("enviado").hidden = false;
  document.getElementById("enviado").scrollIntoView();
};

document.querySelectorAll('input[name="tipo"]').forEach(radio => {
  radio.onchange = () => {
    document.getElementById("campo-endereco").hidden =
      radio.value !== "Entrega";
  };

  document.getElementById("novo-pedido").onclick = () => {
    location.reload();
  };
});
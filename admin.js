import { initializeApp } from "https://www.gstatic.com/firebasejs/12.6.0/firebase-app.js";
import {
    getAuth,
    signInWithEmailAndPassword,
    onAuthStateChanged,
    signOut,
    sendPasswordResetEmail
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-auth.js";
import {
    getFirestore,
    collection,
    query,
    where,
    orderBy,
    getDocs,
    addDoc,
    doc,
    updateDoc,
    deleteDoc,
    serverTimestamp,
    Timestamp,
    getDoc,
    setDoc,
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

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
const db = getFirestore(app);
let totalApuradoHoje = 0;

const secaoLogin = document.getElementById("tela-login");
const secaoPainel = document.getElementById("painel");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const aviso = document.getElementById("erro-login");

// O Firebase avisa sempre que alguém entra ou sai
onAuthStateChanged(auth, async (usuario) => {
    document.getElementById("tela-carregando").hidden = true;
    if (usuario) {
        secaoLogin.hidden = true;
        secaoPainel.hidden = false;
        document.getElementById("quem-entrou").textContent =
            "Você entrou como " + usuario.email;
        await carregarPedidosHoje();
        carregarFuncionariosHoje();
        carregarContas();
        carregarEstoque();
        carregarFuncionarios();
    }
    else {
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

// Busca os pedidos de hoje e mostra no painel
async function carregarPedidosHoje() {
    const resumo = document.getElementById("resumo-hoje");
    const lista = document.getElementById("pedidos-hoje");

    const inicioDoDia = new Date();
    inicioDoDia.setHours(0, 0, 0, 0);

    const consulta = query(
        collection(db, "pedidos_app"),
        where("criadoEm", ">=", Timestamp.fromDate(inicioDoDia)),
        orderBy("criadoEm", "desc")
    );

    const resultado = await getDocs(consulta);

    let totalApurado = 0;
    let totalApp = 0;
    let totalBalcao = 0;
    lista.innerHTML = "";
    const escolha = document.getElementById("func-nome");
    escolha.innerHTML = '<option value="">Escolha o funcionário</option>';

    resultado.forEach((documento) => {
        const pedido = documento.data();
        totalApurado += pedido.total;
        if (pedido.origem === "balcao") {
            totalBalcao += pedido.total;
        } else {
            totalApp += pedido.total;
        }

        const itens = pedido.itens
            .map((item) => item.qtd + "x " + item.nome)
            .join(", ");

        const hora = pedido.criadoEm.toDate().toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit"
        });

        const cartao = document.createElement("div");
        cartao.className = "pedido";
        cartao.textContent =
            hora + " — " + pedido.nome + " (" + pedido.tipo + "): " +
            itens + " — R$ " + pedido.total.toFixed(2).replace(".", ",");
        lista.appendChild(cartao);
    });

    resumo.textContent =
        resultado.size + " pedido(s) hoje — total apurado: R$ " +
        totalApurado.toFixed(2).replace(".", ",");
    totalApuradoHoje = totalApurado;
    document.getElementById("fechamento-apurado").textContent =
        "Apurado hoje: R$ " + totalApurado.toFixed(2).replace(".", ",");
    document.getElementById("dash-apurado").textContent =
        "R$ " + totalApurado.toFixed(2).replace(".", ",");
    document.getElementById("dash-pedidos").textContent = resultado.size;
    document.getElementById("dash-app").textContent =
        "R$ " + totalApp.toFixed(2).replace(".", ",");
    document.getElementById("dash-balcao").textContent =
        "R$ " + totalBalcao.toFixed(2).replace(".", ",");
}

// Lançar venda do balcão
document.getElementById("lancar-balcao").onclick = async () => {
    const sabor = document.getElementById("balcao-sabor").value;
    const qtd = Number(document.getElementById("balcao-qtd").value);
    const pagamento = document.getElementById("balcao-pagamento").value;
    const avisoBalcao = document.getElementById("aviso-balcao");

    if (!qtd || qtd < 1) {
        avisoBalcao.textContent = "Quantidade precisa ser pelo menos 1.";
        return;
    }

    const PRECO = 9.00;

    try {
        await addDoc(collection(db, "pedidos_app"), {
            nome: "Balcão",
            tipo: "Balcão",
            endereco: "",
            itens: [{ nome: sabor, preco: PRECO, qtd: qtd }],
            total: qtd * PRECO,
            pagamento: pagamento,
            status: "entregue",
            origem: "balcao",
            criadoEm: serverTimestamp()
        });
        avisoBalcao.textContent = "Venda lançada: " + qtd + "x " + sabor + " no " + pagamento + ".";
        await baixarEstoque(sabor, qtd);
        carregarEstoque();
        carregarPedidosHoje();
        carregarFuncionariosHoje();
    } catch (erro) {
        avisoBalcao.textContent = "Não gravou. Confere a conexão e tenta de novo.";
        console.log("Erro ao lançar venda do balcão:", erro);
    }
};

// Menu lateral: troca de seção
document.querySelectorAll(".item-menu").forEach((item) => {
    item.onclick = () => {
        document.querySelectorAll(".item-menu").forEach((outro) =>
            outro.classList.remove("ativo")
        );
        item.classList.add("ativo");

        document.querySelectorAll(".secao").forEach((secao) => {
            secao.hidden = true;
        });
        document.getElementById("secao-" + item.dataset.secao).hidden = false;

        if (item.dataset.secao === "fechamento") {
            carregarFuncionarios();
            carregarFuncionariosHoje();
        }
    };
});
// Funcionários do dia: lista, soma e calcula a sobra
async function carregarFuncionariosHoje() {
    const lista = document.getElementById("lista-func");

    const inicioDoDia = new Date();
    inicioDoDia.setHours(0, 0, 0, 0);

    const consulta = query(
        collection(db, "pagamentos_dia"),
        where("criadoEm", ">=", Timestamp.fromDate(inicioDoDia)),
        orderBy("criadoEm", "desc")
    );

    const resultado = await getDocs(consulta);

    let totalFuncionarios = 0;
    lista.innerHTML = "";

    resultado.forEach((documento) => {
        const pagamento = documento.data();
        totalFuncionarios += pagamento.valor;

        const linha = document.createElement("div");
        linha.className = "pedido";
        linha.textContent =
            pagamento.nome + " — R$ " +
            pagamento.valor.toFixed(2).replace(".", ",") + " ";

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.onclick = async () => {
            if (!confirm("Excluir o lançamento de " + pagamento.nome + "?")) {
                return;
            }
            await deleteDoc(doc(db, "pagamentos_dia", documento.id));
            carregarFuncionariosHoje();
        };
        linha.appendChild(botaoExcluir);
        lista.appendChild(linha);
    });

    const sobra = totalApuradoHoje - totalFuncionarios;
    document.getElementById("fechamento-sobra").innerHTML =
        "<strong>Funcionários: R$ " +
        totalFuncionarios.toFixed(2).replace(".", ",") +
        " — Sobra do dia: R$ " +
        sobra.toFixed(2).replace(".", ",") + "</strong>";
}

// Lançar funcionário do dia
document.getElementById("lancar-func").onclick = async () => {
    const nome = document.getElementById("func-nome").value.trim();
    const valor = Number(document.getElementById("func-valor").value);
    const aviso = document.getElementById("aviso-func");

    if (!nome || !valor || valor <= 0) {
        aviso.textContent = "Preenche o nome e um valor maior que zero.";
        return;
    }

    try {
        await addDoc(collection(db, "pagamentos_dia"), {
            nome: nome,
            valor: valor,
            criadoEm: serverTimestamp()
        });
        aviso.textContent = "Lançado: " + nome + " — R$ " +
            valor.toFixed(2).replace(".", ",");
        document.getElementById("func-nome").value = "";
        document.getElementById("func-valor").value = "";
        carregarFuncionariosHoje();
    } catch (erro) {
        aviso.textContent = "Não gravou. Confere a conexão e tenta de novo.";
        console.log("Erro ao lançar funcionário:", erro);
    }
};

// Contas: lista as em aberto, ordenadas por vencimento
async function carregarContas() {
    const lista = document.getElementById("lista-contas");

    const consulta = query(
        collection(db, "contas"),
        orderBy("vencimento", "asc")
    );

    const resultado = await getDocs(consulta);

    let totalPagar = 0;
    let totalReceber = 0;
    lista.innerHTML = "";

    resultado.forEach((documento) => {
        const conta = documento.data();
        if (conta.status !== "aberto") {
            return;
        }

        if (conta.tipo === "pagar") {
            totalPagar += conta.valor;
        } else {
            totalReceber += conta.valor;
        }

        const vencimento = conta.vencimento.toDate().toLocaleDateString("pt-BR");
        const rotulo = conta.tipo === "pagar" ? "Pagar" : "Receber";

        const linha = document.createElement("div");
        linha.className = "pedido";
        linha.textContent =
            vencimento + " — " + rotulo + ": " + conta.descricao +
            " — R$ " + conta.valor.toFixed(2).replace(".", ",") + " ";

        const botoes = document.createElement("span");

        const botaoBaixar = document.createElement("button");
        botaoBaixar.textContent = conta.tipo === "pagar" ? "Paguei" : "Recebi";
        botaoBaixar.onclick = async () => {
            await updateDoc(doc(db, "contas", documento.id), {
                status: "baixado",
                baixadoEm: serverTimestamp()
            });
            carregarContas();
        };

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.onclick = async () => {
            if (!confirm("Excluir a conta " + conta.descricao + "?")) {
                return;
            }
            await deleteDoc(doc(db, "contas", documento.id));
            carregarContas();
        };

        botoes.appendChild(botaoBaixar);
        botoes.appendChild(botaoExcluir);
        linha.appendChild(botoes);
        lista.appendChild(linha);
    });

    document.getElementById("resumo-contas").innerHTML =
        "<strong>A pagar: R$ " + totalPagar.toFixed(2).replace(".", ",") +
        " — A receber: R$ " + totalReceber.toFixed(2).replace(".", ",") + "</strong>";
}

// Lançar conta
document.getElementById("lancar-conta").onclick = async () => {
    const tipo = document.getElementById("conta-tipo").value;
    const descricao = document.getElementById("conta-descricao").value.trim();
    const valor = Number(document.getElementById("conta-valor").value);
    const vencimentoTexto = document.getElementById("conta-vencimento").value;
    const aviso = document.getElementById("aviso-conta");

    if (!descricao || !valor || valor <= 0 || !vencimentoTexto) {
        aviso.textContent = "Preenche descrição, valor e vencimento.";
        return;
    }

    const vencimento = new Date(vencimentoTexto + "T12:00:00");

    try {
        await addDoc(collection(db, "contas"), {
            tipo: tipo,
            descricao: descricao,
            valor: valor,
            vencimento: Timestamp.fromDate(vencimento),
            status: "aberto",
            criadoEm: serverTimestamp()
        });
        aviso.textContent = "Conta lançada: " + descricao;
        document.getElementById("conta-descricao").value = "";
        document.getElementById("conta-valor").value = "";
        carregarContas();
    } catch (erro) {
        aviso.textContent = "Não gravou. Confere a conexão e tenta de novo.";
        console.log("Erro ao lançar conta:", erro);
    }
};
// Estoque: lista os 10 sabores com a quantidade atual
const SABORES = [
    "Frango", "Frango com bacon", "Boi", "Boi com bacon", "Coração",
    "Porco", "Bolinha", "Queijo com carne de sol", "Asinha", "Coxinha da asa"
];

async function carregarEstoque() {
    const lista = document.getElementById("lista-estoque");
    const resultado = await getDocs(collection(db, "estoque"));

    const quantidades = {};
    resultado.forEach((documento) => {
        quantidades[documento.id] = documento.data().quantidade;
    });

    lista.innerHTML = "";
    SABORES.forEach((sabor) => {
        const qtd = quantidades[sabor] || 0;
        const linha = document.createElement("div");
        linha.className = "pedido";
        linha.textContent = sabor + " — " + qtd + " espetinho(s)" +
            (qtd <= 5 ? "  ⚠️ acabando" : "");
        lista.appendChild(linha);
    });
}

// Registrar entrada de espetinhos prontos
document.getElementById("lancar-estoque").onclick = async () => {
    const sabor = document.getElementById("estoque-sabor").value;
    const qtd = Number(document.getElementById("estoque-qtd").value);
    const aviso = document.getElementById("aviso-estoque");

    if (!qtd || qtd <= 0) {
        aviso.textContent = "Informa quantos espetinhos entraram.";
        return;
    }

    try {
        const referencia = doc(db, "estoque", sabor);
        const atual = await getDoc(referencia);
        const novaQuantidade = (atual.exists() ? atual.data().quantidade : 0) + qtd;

        await setDoc(referencia, {
            quantidade: novaQuantidade,
            atualizadoEm: serverTimestamp()
        });

        aviso.textContent = "Entrada registrada: " + qtd + " de " + sabor +
            " (agora são " + novaQuantidade + ")";
        document.getElementById("estoque-qtd").value = "";
        carregarEstoque();
    } catch (erro) {
        aviso.textContent = "Não gravou. Confere a conexão e tenta de novo.";
        console.log("Erro ao registrar entrada no estoque:", erro);
    }
};
// Cadastro de funcionários
async function carregarFuncionarios() {
    const lista = document.getElementById("lista-cad-func");
    const resultado = await getDocs(
        query(collection(db, "funcionarios"), orderBy("nome", "asc"))
    );

    lista.innerHTML = "";
    const escolha = document.getElementById("func-nome");
    escolha.innerHTML = '<option value="">Escolha o funcionário</option>';
    resultado.forEach((documento) => {
        const funcionario = documento.data();
        if (funcionario.ativo) {
            const opcao = document.createElement("option");
            opcao.value = funcionario.nome;
            opcao.textContent = funcionario.nome;
            opcao.dataset.diaria = funcionario.diaria;
            escolha.appendChild(opcao);
        }

        const linha = document.createElement("div");
        linha.className = "pedido";
        linha.textContent =
            funcionario.nome + " — diária R$ " +
            funcionario.diaria.toFixed(2).replace(".", ",") +
            (funcionario.ativo ? "" : " (desativado)") + " ";

        const botoes = document.createElement("span");

        const botaoAtivo = document.createElement("button");
        botaoAtivo.textContent = funcionario.ativo ? "Desativar" : "Reativar";
        botaoAtivo.onclick = async () => {
            await updateDoc(doc(db, "funcionarios", documento.id), {
                ativo: !funcionario.ativo
            });
            carregarFuncionarios();
        };

        const botaoExcluir = document.createElement("button");
        botaoExcluir.textContent = "Excluir";
        botaoExcluir.onclick = async () => {
            if (!confirm("Excluir o cadastro de " + funcionario.nome + "?")) {
                return;
            }
            await deleteDoc(doc(db, "funcionarios", documento.id));
            carregarFuncionarios();
        };

        botoes.appendChild(botaoAtivo);
        botoes.appendChild(botaoExcluir);
        linha.appendChild(botoes);
        lista.appendChild(linha);
    });
}

// Cadastrar funcionário
document.getElementById("cadastrar-func").onclick = async () => {
    const nome = document.getElementById("cad-func-nome").value.trim();
    const diaria = Number(document.getElementById("cad-func-diaria").value);
    const aviso = document.getElementById("aviso-cad-func");

    if (!nome || !diaria || diaria <= 0) {
        aviso.textContent = "Preenche o nome e a diária.";
        return;
    }

    try {
        await addDoc(collection(db, "funcionarios"), {
            nome: nome,
            diaria: diaria,
            ativo: true,
            criadoEm: serverTimestamp()
        });
        aviso.textContent = "Funcionário cadastrado: " + nome;
        document.getElementById("cad-func-nome").value = "";
        document.getElementById("cad-func-diaria").value = "";
        carregarFuncionarios();
    } catch (erro) {
        aviso.textContent = "Não gravou. Confere a conexão e tenta de novo.";
        console.log("Erro ao cadastrar funcionário:", erro);
    }
};
// Ao escolher o funcionário no fechamento, preenche a diária
document.getElementById("func-nome").onchange = (evento) => {
    const opcao = evento.target.selectedOptions[0];
    if (opcao && opcao.dataset.diaria) {
        document.getElementById("func-valor").value = opcao.dataset.diaria;
    }
};

// Baixa do estoque: desconta a quantidade vendida de um sabor
async function baixarEstoque(sabor, qtd) {
    const referencia = doc(db, "estoque", sabor);
    const atual = await getDoc(referencia);
    const quantidadeAtual = atual.exists() ? atual.data().quantidade : 0;
    await updateDoc(doc(db, "estoque", sabor), {
        quantidade: increment(-carrinho[sabor])
    });
};
//Painel do administrador com CRUD
import { auth, onAuthStateChanged, signOut } from "./firebase.js";

const painel = document.querySelector("#painel");
const emailUsuario = document.querySelector("#email-usuario");
const botaoSair = document.querySelector("#botao-sair");

const menulistar = document.querySelector("#menu-listar");
const menucadastrar = document.querySelector("#menu-cadastrar");
const telaLista = document.querySelector("#tela-lista");
const telaFormulario = document.querySelector("#tela-formulario");
const mensagem = document.querySelector("#mensagem");

const lista = document.querySelector("#lista-produtos");
const aviso = document.querySelector("#aviso");
const modelo = document.querySelector("#modelo-item");

const formulario = document.querySelector("#form-produto");
const tituloForm = document.querySelector("#titulo-form");
const botaoSalvar = document.querySelector("#botao-salvar");
const botaoCancelar = document.querySelector("#botao-cancelar");


//null = cadastrando um produto novo | id = editando o produto com esse id
let idEmEdicao = null;



//----------Conversar com a API----------
// Faz uma requisição para a API enviando o token do usuário logado.
// É esse token que o middleware autenticar confere no servidor.
async function chamarApi(metodo, caminho, produto) {
    const usuario = auth.currentUser;

    if (!usuario) {
        throw new Error("Você precisa estar logado.");
    }

    const token = await usuario.getIdToken();

    const resposta = await fetch(`/api/produtos${caminho}`, {
        method: metodo,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
        },
        body: produto ? JSON.stringify(produto) : undefined,
    });

    if (resposta.status === 204) return null;

    const dados = await resposta.json();

    if (!resposta.ok) {
        throw new Error(dados.erro || "Erro na requisição.");
    }

    return dados;
}



function mostrarMensagem(texto, ehErro = false){
    mensagem.textContent = texto;
    mensagem.className = ehErro ? "mensagem mensagem-erro" : "mensagem";
    mensagem.hidden = false;
}

//----------Menu Lateral: trocar de tela----------
//Mostrar uma das telas  ("lista ou "formulario") e esconder a outra

function mostrarTela(nome){
    telaLista.hidden = nome !== "lista";
    telaFormulario.hidden = nome !== "formulario";

    //Destaca a opção do menu. Editar faz parte de "Listar produtos"
    const cadastrando = nome === "formulario" && idEmEdicao === null;
    menucadastrar.classList.toggle("ativo", cadastrando);
    menulistar.classList.toggle("ativo", !cadastrando);
}

//Volta o formulario para o modo "novo produto"

function limparFormulario(){
    idEmEdicao = null;
    formulario.reset();

    tituloForm.textContent = "Novo produto";
    botaoSalvar.textContent = "Cadastrar produto";
}

//abrir lista

function abrirLista(){
    limparFormulario();
    mensagem.hidden = true;
    mostrarTela("lista");
}

menulistar.addEventListener("click", abrirLista);
botaoCancelar.addEventListener("click", abrirLista);

//Cadastrar um produto por meio do botao "Cadastrar"

menucadastrar.addEventListener("click", () => {
    limparFormulario();
    mensagem.hidden = true;
    mostrarTela("formulario");
});

//---------- READ ----------
function criarItem(produto){
    console.log("Elemento modelo:", modelo);
    const item = modelo.content.cloneNode(true);

    const preco = produto.preco.toLocaleString("pt-BR",
        {
            style: "currency",
            currency: "BRL"
        });

        item.querySelector(".item-foto").src = produto.fotoUrl;
        item.querySelector(".item-nome").textContent = produto.nome;
        item.querySelector(".item-detalhes").textContent = `${preco} - ${produto.quantidade} un.`;

        item.querySelector(".botao-editar").addEventListener("click", () => iniciarEdicao(produto));
        item.querySelector(".botao-excluir").addEventListener("click", () => excluir(produto));

        return item;
}


async function carregarProdutos(){
    try{
        const produtos = await chamarApi("GET", "");
        lista.replaceChildren();

        for(const produto of produtos){
            lista.append(criarItem(produto))
        }

        aviso.textContent = "Nenhum produto Cadastrado ainda";
        aviso.hidden = produtos.length > 0;
    }catch(erro){
        aviso.textContent = erro.message;
        aviso.hidden = false;
    }
}

//CREATE e UPDATE

//Abre o formulario preenchido com os dados do produto escolhido.
function iniciarEdicao(produto){
    idEmEdicao = produto.id;


    formulario.nome.value = produto.nome;
    formulario.descricao.value = produto.descricao;
    formulario.preco.value = produto.preco;
    formulario.quantidade.value = produto.quantidade;
    formulario.fotoUrl.value = produto.fotoUrl;

    tituloForm.textContent = "Editar Produto";
    botaoSalvar.textContent = "Salvar Alteração";
    mensagem.hidden = true;

    mostrarTela("formulario");
    
}

formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();



    const produto = {
        nome : formulario.nome.value,
        descricao : formulario.descricao.value,
        preco : Number(formulario.preco.value),
        quantidade : Number(formulario.quantidade.value),
        fotoUrl : formulario.fotoUrl.value,
    };

    try{
        if(idEmEdicao === null){
            await chamarApi("POST", "", produto);
            mostrarMensagem("Produto Cadastrado.");
        }else{
            await chamarApi("PUT", `/${idEmEdicao}`, produto)
            mostrarMensagem("Prroduto Atualizado.");
        }

        //limpar formulario
        limparFormulario();
        mostrarTela("lista");
        await carregarProdutos();

    }catch(erro){
        console.error(erro);
        mostrarMensagem(erro.message, true);
    }
})


//DELETE
async function excluir(produto){
    const confirmou = window.confirm(`Excluir "${produto.nome}" ? `);
    if(!confirmou){
        return;
    }


    try{
        await chamarApi("DELETE", `/${produto.id}`);
        mostrarMensagem("Produto Excluido.");
        await carregarProdutos();
    }catch(erro){
        mostrarMensagem(erro.message,true);

    }
}

// ---------- Login e logout ----------
// Roda sempre que o estado do login muda (entrou, saiu ou abriu a página).
onAuthStateChanged(auth, (usuario) => {
    if (!usuario) {
window.location.href = "login.html"; // sem login não entra no painel
return;
}
emailUsuario.textContent = usuario.email;
painel.hidden = false;
carregarProdutos();
});
botaoSair.addEventListener("click", () =>signOut(auth));

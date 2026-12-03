 //API do Jardim do Éden: servidor Express com CRUD de produtos 

import express,{NextFunction, Request, Response} from "express";
import { auth, db } from "./firebase";

 const app = express();
 const PORTA = 3000;

 app.use(express.json()); //Permite Receber Json no corpo das requisições
 app.use(express.static("public")); //Entrega as páginas HTML,CSS,JS

 app.get("/", (req, res) => {
    res.redirect("/index.html");
 });

 const produtos = db.collection("produtos"); //Coleção de produtos no Firestore

interface Produto {
    nome: string,
    descricao: string,
    preco: number,
    quantidade: number,
    fotoUrl: string
}

//-------------Funções de Apoio-----------------

function validar(produto: Produto):string {
    if(typeof produto.nome !== "string" || produto.nome.trim() === ""){
        return "Informe o nome do produto";
    }
    if(typeof produto.descricao !== "string" || produto.descricao.trim() === ""){
        return "Informe a descrição do produto";
    }
    if(typeof produto.preco !== "number" || produto.preco <= 0){
        return "Informe o preço valido";
    }
    if(typeof produto.quantidade !== "number" || produto.quantidade < 0){
        return "Informe uma quantidade valida (numero inteiro)";
    }
    if(typeof produto.fotoUrl !== "string" || produto.fotoUrl.trim() === ""){
        return "Informe o link da foto (começando com http)";
    }
    return "";
}

// Middleware (função intermediária) que protege as rotas do administrador.
//
// O front-end faz login no Firebase Authentication e recebe um token.
// Em cada requisição protegida ele envia esse token no cabeçalho:
//
// Authorization: Bearer <token>;
//
// Aqui o servidor confere com o Firebase se o token é verdadeiro.
async function autenticar(req: Request, res: Response, next: NextFunction) {
const cabecalho = req.headers.authorization ?? "";
const token = cabecalho.replace("Bearer ", "").trim();
try {
await auth.verifyIdToken(token);
next(); // tudo certo: segue para a rota
} catch {
    res.status(401).json({ erro: "Você precisa estar logado." });
}
}

//--------------Rotas de Leitura----------------

// ---------- Rotas públicas (qualquer visitante) ----------

//READ - Listagem de produtos
app.get("/api/produtos", async (req, res) => {
    const resultado = await produtos.orderBy("criadoEm", "desc").get();
    const list = resultado.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    res.json(list);
});

//READ : ID - Buscar um Produto específico
app.get("/api/produtos/:id", async (req, res) => {
    const id = String(req.params.id);
    const doc = await produtos.doc(id).get();
    if (!doc.exists) {
        res.status(404).json({ error: "Produto não encontrado" });
        return;
    }
    res.json({ id: doc.id, ...doc.data() });
});

//--------------Rota de Escrita-----------------

// ---------- Rotas protegidas (precisam de login) ----------
// O middleware &quot;autenticar&quot; roda antes da função da rota.

// CREATE - cadastro de produto

app.post("/api/produtos", autenticar, async (req, res) => {
    const { nome, descricao, preco, quantidade, fotoUrl }:Produto = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        quantidade,
        fotoUrl
    }
    const erro = validar(produto);
    if(erro){
        res.status(400).json({ error: erro });
        return;
    }

    const doc = await produtos.add({...produto, criadoEm: Date.now()});
    res.status(201).json({ id: doc.id, ...produto });
})

//UPDATE - Atualização de produto
app.put("/api/produtos/:id", autenticar, async (req, res) => {


    const {nome, descricao, preco, quantidade, fotoUrl }:Produto = req.body ?? {};
    const produto = {
        nome,
        descricao,
        preco,
        quantidade,
        fotoUrl
    }
    const erro = validar(produto);
    if(erro){
        res.status(400).json({ error: "Não foi possivel atualizar Produto" });
        return;
    }

    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ error: "Produto não encontrado" });
        return;
    }

    await referencia.update({...produto});
    res.json({ id: doc.id, ...produto });
});

//DELETE - Exclusão de produto
app.delete("/api/produtos/:id", autenticar, async (req, res) => {
    const id = String(req.params.id);
    const referencia = produtos.doc(id);
    const doc = await referencia.get();

    if (!doc.exists) {
        res.status(404).json({ error: "Produto não encontrado" });
        return;
    }

    await referencia.delete();
    res.status(204).send();

});

//Tratamento de erros
app.use((erro: any, req: Request, res: Response, next: NextFunction) => {
    console.log(erro);
    res.status(500).json({ error: "Erro interno no servidor" });
});

 app.listen(PORTA, (erro)=>{
    if(erro){
        console.log(`Não foi possivel iniciar: Porta ${PORTA} já está em uso`);
        process.exit(1);
    }

    console.log(`Loja Jardim do Éden rodando em http://localhost:${PORTA}`);

 });
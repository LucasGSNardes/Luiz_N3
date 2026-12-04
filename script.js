
const API_URL = "https://api-production-7f711ce6.up.railway.app";


const NOME_DO_GRUPO = "Stardust Crusaders - Lucas e Kauã";


async function carregarLista() {
  const tarefas = await buscarTarefas();
  desenharTarefas(tarefas);
  mostrarContador(`${tarefas.length} ${tarefas.length === 1 ? "missão" : "missões"}`);
}

async function adicionarTarefa() {
  const titulo = lerTitulo();
  const prioridade = lerPrioridade();

  await criarTarefa(titulo, prioridade);
  limparFormulario();
  await carregarLista();
}


async function concluirTarefa(id) {
  await mudarStatus(id, "concluida");
  await carregarLista();
}

async function removerTarefa(id) {
  await apagarTarefa(id);
  await carregarLista();
}



async function buscarTarefas() {
  const tarefas = await chamarApi("GET", "/tarefas?responsavel=" + encodeURIComponent(NOME_DO_GRUPO));
  return tarefas || [];
}

// Cria uma tarefa nova na API, já com o nome do grupo como responsável.
async function criarTarefa(titulo, prioridade) {
  if (!titulo) {
    mostrarAviso("Escreva o título da tarefa antes de adicionar.");
    return null;
  }
  return chamarApi("POST", "/tarefas", {
    titulo: titulo,
    prioridade: prioridade,
    responsavel: NOME_DO_GRUPO,
  });
}

// Muda o status de uma tarefa.
// O status pode ser "a_fazer", "em_andamento" ou "concluida".
async function mudarStatus(id, status) {
  return chamarApi("PATCH", "/tarefas/" + id, { status: status });
}

// Apaga uma tarefa da API.
async function apagarTarefa(id) {
  return chamarApi("DELETE", "/tarefas/" + id);
}

function lerTitulo() {
  return document.querySelector("#campo-titulo").value.trim();
}

function lerPrioridade() {
  return document.querySelector("#campo-prioridade").value;
}

function limparFormulario() {
  document.querySelector("#campo-titulo").value = "";
  document.querySelector("#campo-prioridade").value = "media";
  document.querySelector("#campo-titulo").focus();
}

function mostrarAviso(mensagem) {
  document.querySelector("#aviso").textContent = mensagem;
}

// Mostra um texto no contador (usado no desafio opcional).
function mostrarContador(texto) {
  document.querySelector("#contador").textContent = texto;
}

function desenharTarefas(tarefas) {
  const lista = document.querySelector("#lista-tarefas");
  lista.innerHTML = "";

  if (!tarefas || tarefas.length === 0) {
    const vazio = document.createElement("li");
    vazio.className = "vazio";
    vazio.textContent = "Nenhuma tarefa por aqui. Adicionem a primeira!";
    lista.appendChild(vazio);
    return;
  }

  // As tarefas concluídas vão para o fim da lista.
  const pendentes = tarefas.filter((tarefa) => tarefa.status !== "concluida");
  const concluidas = tarefas.filter((tarefa) => tarefa.status === "concluida");

  for (const tarefa of pendentes.concat(concluidas)) {
    const item = document.createElement("li");
    item.className = "tarefa prioridade-" + tarefa.prioridade;

    const titulo = document.createElement("span");
    titulo.className = "titulo";
    titulo.textContent = tarefa.titulo;
    item.appendChild(titulo);

    const etiqueta = document.createElement("span");
    etiqueta.className = "etiqueta";
    etiqueta.textContent = NOMES_DAS_PRIORIDADES[tarefa.prioridade] || tarefa.prioridade;
    item.appendChild(etiqueta);

    if (tarefa.status === "concluida") {
      item.classList.add("concluida");
    } else {
      const botaoConcluir = document.createElement("button");
      botaoConcluir.className = "botao-concluir";
      botaoConcluir.textContent = "Concluir";
      botaoConcluir.addEventListener("click", () => concluirTarefa(tarefa.id));
      item.appendChild(botaoConcluir);
    }

    const botaoApagar = document.createElement("button");
    botaoApagar.className = "botao-apagar";
    botaoApagar.textContent = "Apagar";
    botaoApagar.addEventListener("click", () => removerTarefa(tarefa.id));
    item.appendChild(botaoApagar);

    lista.appendChild(item);
  }
}

const NOMES_DAS_PRIORIDADES = { baixa: "Baixa", media: "Média", alta: "Alta" };

// Faz o pedido para a API e devolve a resposta.
async function chamarApi(metodo, caminho, dados) {
  const opcoes = { method: metodo };

  if (dados) {
    opcoes.headers = { "Content-Type": "application/json" };
    opcoes.body = JSON.stringify(dados);
  }

  try {
    const resposta = await fetch(API_URL + caminho, opcoes);

    if (resposta.status === 204) {
      mostrarAviso("");
      return true;
    }

    const corpo = await resposta.json();

    if (!resposta.ok) {
      const detalhes = corpo.detalhes ? " " + corpo.detalhes.join(" ") : "";
      mostrarAviso("A API respondeu com erro: " + corpo.erro + detalhes);
      return null;
    }

    if (metodo !== "GET") {
      mostrarAviso("");
    }
    return corpo;
  } catch (erro) {
    console.error(erro);
    mostrarAviso("Não consegui falar com a API. Confiram a internet e tentem de novo.");
    return null;
  }
}

document.querySelector("#form-tarefa").addEventListener("submit", (evento) => {
  evento.preventDefault(); 
  adicionarTarefa();
});

if (NOME_DO_GRUPO === "") {
  mostrarAviso("Missão 1: abram o arquivo script.js e escrevam o nome do grupo em NOME_DO_GRUPO.");
} else {
  document.querySelector("#dono").textContent = "Lista de: " + NOME_DO_GRUPO;
  carregarLista();
}

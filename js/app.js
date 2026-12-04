/* =========================================================
   MAKIYAMA CORPORATION — script único das páginas internas
   (o bloqueio de acesso fica no <head> de cada página,
    para a página nem aparecer antes do login)
   ========================================================= */

/* ---------- Ajudantes ---------- */

// cria um elemento com classe e texto (texto nunca vira HTML)
function criar(tag, classe, texto){
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// lê uma lista salva no navegador sem quebrar se estiver corrompida
function lerLista(chave){
  try {
    const dado = JSON.parse(localStorage.getItem(chave));
    return Array.isArray(dado) ? dado : [];
  } catch (e) {
    return [];
  }
}

function salvarLista(chave, lista){
  try { localStorage.setItem(chave, JSON.stringify(lista)); } catch (e) { /* navegador sem armazenamento */ }
}

// textarea cresce junto com o texto (sem barra de rolagem interna)
function ajustarAltura(campo){
  campo.style.height = "auto";
  campo.style.height = campo.scrollHeight + "px";
}

/* ---------- Gavetas (abrir e fechar) ---------- */

const menosMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

function alternarGaveta(botao){
  const item = botao.closest(".registro");
  const miolo = item.querySelector(".miolo");
  const abrir = !item.classList.contains("aberto");
  botao.setAttribute("aria-expanded", abrir ? "true" : "false");

  if (abrir){
    item.classList.add("aberto");
    // textareas dentro da gaveta só têm altura certa depois de visíveis
    item.querySelectorAll("textarea").forEach(ajustarAltura);
    return;
  }

  // fechar: some rápido (opacidade + transform) e só então esconde
  if (menosMovimento.matches || !miolo || !miolo.animate){
    item.classList.remove("aberto");
    return;
  }
  const saida = miolo.animate(
    [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-4px)" }],
    { duration: 140, easing: "ease-in" }
  );
  saida.onfinish = function(){
    // se abriram de novo no meio, não fecha
    if (botao.getAttribute("aria-expanded") === "false") item.classList.remove("aberto");
  };
}

// um único "ouvinte" para todas as gavetas, inclusive as criadas depois
document.addEventListener("click", function(evento){
  const botao = evento.target.closest(".registro-titulo");
  if (botao) alternarGaveta(botao);
});

// monta a estrutura de uma gaveta nova (usada por casos e registros)
function criarGaveta(tituloEl, conteudoEl){
  const li = criar("li", "registro");
  const botao = criar("button", "registro-titulo");
  botao.type = "button";
  botao.setAttribute("aria-expanded", "false");
  botao.appendChild(tituloEl);

  const conteudo = criar("div", "registro-conteudo");
  const interno = criar("div", "interno");
  const miolo = criar("div", "miolo");
  miolo.appendChild(conteudoEl);
  interno.appendChild(miolo);
  conteudo.appendChild(interno);

  li.append(botao, conteudo);
  return { li: li, miolo: miolo };
}

/* ---------- Menu no celular: mostra a página atual ---------- */

const menu = document.querySelector(".menu");
const linkAtual = menu && menu.querySelector('[aria-current="page"]');
if (menu && linkAtual && menu.scrollWidth > menu.clientWidth){
  menu.scrollLeft = linkAtual.offsetLeft - (menu.clientWidth - linkAtual.offsetWidth) / 2;
}

/* ---------- Sair ---------- */

const botaoSair = document.getElementById("sair");
if (botaoSair){
  botaoSair.addEventListener("click", function(){
    try { localStorage.removeItem("logado"); } catch (e) {}
    window.location.href = "login.html";
  });
}

/* ---------- Início: tarefas ---------- */

const listaTarefas = document.getElementById("listaTarefas");

if (listaTarefas){
  const formTarefa = document.getElementById("formTarefa");
  const campoTarefa = document.getElementById("novaTarefa");

  function salvarTarefas(){
    const tarefas = [];
    listaTarefas.querySelectorAll(".tarefa-livre textarea").forEach(function(t){
      tarefas.push(t.value);
    });
    salvarLista("tarefas", tarefas);
  }

  function criarTarefa(texto){
    const li = criar("li", "tarefa-livre");

    const campo = criar("textarea");
    campo.value = texto;
    campo.rows = 1;
    campo.setAttribute("aria-label", "Tarefa");
    campo.addEventListener("input", function(){
      ajustarAltura(campo);
      salvarTarefas();
    });

    const remover = criar("button", "btn btn-pequeno", "X");
    remover.type = "button";
    remover.setAttribute("aria-label", "Remover tarefa");
    remover.addEventListener("click", function(){
      li.remove();
      salvarTarefas();
    });

    li.append(campo, remover);
    listaTarefas.appendChild(li);
    ajustarAltura(campo);
  }

  formTarefa.addEventListener("submit", function(evento){
    evento.preventDefault();
    const texto = campoTarefa.value.trim();
    if (!texto) return;
    criarTarefa(texto);
    campoTarefa.value = "";
    salvarTarefas();
  });

  // Ctrl+Enter também adiciona
  campoTarefa.addEventListener("keydown", function(evento){
    if (evento.key === "Enter" && (evento.ctrlKey || evento.metaKey)) formTarefa.requestSubmit();
  });

  lerLista("tarefas").forEach(function(t){
    if (typeof t === "string") criarTarefa(t);
  });

  window.addEventListener("resize", function(){
    listaTarefas.querySelectorAll("textarea").forEach(ajustarAltura);
  });
}

/* ---------- Casos e Registros (itens criados pelo usuário) ---------- */

function iniciarListaEditavel(config){
  const lista = document.getElementById(config.lista);
  const form = document.getElementById(config.form);
  if (!lista || !form) return;

  function salvar(){
    const itens = [];
    lista.querySelectorAll(".registro.livre").forEach(function(li){
      itens.push(config.lerItem(li));
    });
    salvarLista(config.chave, itens);
  }

  function adicionar(dados){
    const titulo = criar("span", null, dados.titulo);
    const extra = config.extraTitulo ? config.extraTitulo(dados) : null;
    const tituloEl = criar("span", "nome");
    tituloEl.appendChild(titulo);
    if (extra){ tituloEl.append(" — ", extra); }

    const campo = criar("textarea");
    campo.value = dados.texto;
    campo.setAttribute("aria-label", "Conteúdo");
    campo.addEventListener("input", function(){
      ajustarAltura(campo);
      salvar();
    });

    const acoes = criar("div", "acoes-item");
    const excluir = criar("button", "btn btn-pequeno", "Excluir");
    excluir.type = "button";
    // dois cliques para excluir (evita apagar sem querer)
    excluir.addEventListener("click", function(){
      if (excluir.dataset.confirmar !== "sim"){
        excluir.dataset.confirmar = "sim";
        excluir.textContent = "Confirmar exclusão?";
        setTimeout(function(){
          excluir.dataset.confirmar = "";
          excluir.textContent = "Excluir";
        }, 3000);
        return;
      }
      li.remove();
      salvar();
    });
    acoes.appendChild(excluir);

    const corpo = criar("div");
    corpo.append(campo, acoes);

    const gaveta = criarGaveta(tituloEl, corpo);
    const li = gaveta.li;
    li.classList.add("livre");
    li.dataset.titulo = dados.titulo;
    if (dados.nivel) li.dataset.nivel = dados.nivel;
    li._campo = campo;
    lista.appendChild(li);
  }

  form.addEventListener("submit", function(evento){
    evento.preventDefault();
    const dados = config.lerForm(form);
    if (!dados) return;
    adicionar(dados);
    form.reset();
    salvar();
  });

  lerLista(config.chave).forEach(function(item){
    const dados = config.converter(item);
    if (dados) adicionar(dados);
  });
}

// CASOS
iniciarListaEditavel({
  lista: "listaCasos",
  form: "formCaso",
  chave: "casos",
  lerForm: function(form){
    const titulo = form.tituloCaso.value.trim();
    const nivel = form.nivelCaso.value.trim();
    const texto = form.descricaoCaso.value.trim();
    if (!titulo || !nivel || !texto) return null;
    return { titulo: titulo, nivel: nivel, texto: texto };
  },
  extraTitulo: function(dados){
    return criar("span", "prioridade", dados.nivel);
  },
  lerItem: function(li){
    return { titulo: li.dataset.titulo, nivel: li.dataset.nivel || "", descricao: li._campo.value };
  },
  // aceita o formato antigo ("Título - Nível") e o novo
  converter: function(c){
    if (!c || typeof c.titulo !== "string") return null;
    let titulo = c.titulo, nivel = c.nivel;
    if (!nivel){
      const partes = c.titulo.split(" - ");
      titulo = partes[0];
      nivel = partes[1] || "Desconhecido";
    }
    return { titulo: titulo, nivel: nivel, texto: c.descricao || "" };
  }
});

// REGISTROS
iniciarListaEditavel({
  lista: "listaRegistros",
  form: "formRegistro",
  chave: "registros",
  lerForm: function(form){
    const titulo = form.tituloRegistro.value.trim();
    const texto = form.conteudoRegistro.value.trim();
    if (!titulo || !texto) return null;
    return { titulo: titulo, texto: texto };
  },
  lerItem: function(li){
    return { titulo: li.dataset.titulo, conteudo: li._campo.value };
  },
  converter: function(r){
    if (!r || typeof r.titulo !== "string") return null;
    return { titulo: r.titulo, texto: r.conteudo || "" };
  }
});

/* ---------- Agentes: painel de análise ---------- */

const botaoAnalise = document.getElementById("btnAnalise");
if (botaoAnalise){
  const painel = document.getElementById("painel-analise");
  botaoAnalise.addEventListener("click", function(){
    const abrir = painel.hidden;
    painel.hidden = !abrir;
    botaoAnalise.setAttribute("aria-expanded", abrir ? "true" : "false");
    botaoAnalise.textContent = abrir ? "Ocultar Análise Operacional" : "Ver Análise Operacional";
  });
}

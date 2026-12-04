# Makiyama Corporation — Arquivos Confidenciais

Sistema fictício para uma campanha de RPG. HTML, CSS e JavaScript puro (sem instalar nada).

## Como abrir
Abra `login.html` no navegador (ou publique a pasta no GitHub Pages).
Login do personagem: `shushudamamae67@bmail.com` / `HanaNaoGosta67`.

## Estrutura
```
login.html        tela de acesso
index.html        início: perfil do Dr. Shunya e tarefas
casos.html        casos paranormais (fixos + criados pelo jogador)
registros.html    registros (fixos + criados pelo jogador)
agentes.html      dossiês dos agentes + análise operacional
reliquias.html    as quatro relíquias + análise geral
css/style.css     todo o visual, em um arquivo só
js/app.js         todo o comportamento das páginas internas
img/              imagens otimizadas (agentes/, reliquias/, extras/ = não usadas)
```

## Onde ficam os dados
Tarefas, casos e registros criados ficam salvos no próprio navegador (localStorage).
Não aparecem em outro computador. Os formatos antigos continuam sendo lidos.

## Aviso
O login é parte do jogo, não segurança real: o e-mail e a senha ficam visíveis no código.
Para proteger de verdade, seria preciso um servidor (ex.: Flask).

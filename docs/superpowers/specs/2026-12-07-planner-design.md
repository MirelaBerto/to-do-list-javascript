# Planner MB — Design

Data: 2026-12-07
Status: aguardando aprovação

## 1. Intenção e o porquê

Transformar o To-Do List simples (HTML/CSS/JS + localStorage) em um **planner pessoal**: um lugar único onde a pessoa joga tudo o que precisa fazer — do trabalho e da vida pessoal — e que **já mostra o lembrete do que fazer** ao abrir, sem precisar caçar nada.

Inspiração: Notion, porém **mais objetivo e mais fácil**. Nada de páginas dentro de páginas, blocos ou bancos de dados configuráveis.

Casos de uso reais citados:
- Trabalho: "me passaram tal demanda, preciso concluir até tal dia".
- Pessoal: ir à igreja, dia de servir, aniversário para ir.
- Metas: concluir um curso, atingir um objetivo.

O projeto também é **portfólio**: a migração para React + Vite é desejada por valorizar o projeto.

## 2. Objetivos

1. Ao abrir, a tela principal mostra o resumo: **Atrasado / Hoje / Próximos 7 dias / Sem data**.
2. Adicionar qualquer coisa por uma **caixa de "chat rápido"** em linguagem natural (pt-BR), sem IA: o app interpreta data, horário, área e repetição a partir do texto.
3. Separar itens em duas áreas: **Trabalho** e **Pessoal**, com filtro (Tudo / Trabalho / Pessoal).
4. Seção de **Metas** com barra de progresso.
5. **Lembretes**: o painel é o lembrete principal; além disso, notificação do navegador quando algo vence (com a aba aberta).
6. Dados salvos no navegador, com **exportar/importar backup** (JSON).
7. Deploy automático no GitHub Pages (mesma URL atual).

## 3. Não-objetivos (v1)

- Chat com IA / conversa com assistente (pode vir numa versão futura).
- Login, contas, sincronização entre dispositivos, servidor/backend.
- Visão de calendário mensal.
- Subtarefas, anexos, comentários, páginas aninhadas.
- PWA / notificações com a aba fechada.

## 4. Anti-objetivos (seria um fracasso mesmo funcionando)

- Virar um "Notion": exigir configuração, estruturas ou muitos cliques antes de anotar algo.
- Adicionar um item exigir mais do que **digitar uma frase e apertar Enter**.
- O app "entender errado" a data em silêncio — a interpretação precisa ficar visível antes de confirmar.
- Perder os dados das tarefas que a pessoa já tem no app atual.

## 5. Restrições

- Hospedagem estática no GitHub Pages (`https://mirelaberto.github.io/to-do-list-javascript/`) → sem backend, sem chaves de API.
- Idioma da interface: português (Brasil). Datas em formato brasileiro.
- Manter a identidade visual: **tema escuro com roxo** (variáveis de cor do `style.css` atual).
- Responsivo: tem que funcionar bem no celular.

## 6. Abordagens consideradas

| Abordagem | Prós | Contras |
|---|---|---|
| A) HTML/CSS/JS puro nos arquivos atuais | Zero build, deploy igual | Código mais difícil de organizar; menos valor de portfólio |
| **B) React + Vite** ✅ escolhida | Componentes organizados, padrão de mercado, valoriza o portfólio | Precisa de Node, build e workflow de deploy |
| C) Arquivo único | Simplicidade extrema | Vira bagunça rápido |

**Escolha da usuária: B.** React em vez de Vue (decisão minha) por aparecer em mais vagas. JavaScript (não TypeScript) para manter a curva de aprendizado suave — decisão minha, trocável.

## 7. Design

### 7.1 Stack

- React + Vite, JavaScript.
- CSS puro com variáveis (um arquivo global + CSS por componente), sem biblioteca de UI.
- Sem biblioteca de datas pesada: o interpretador de frases é código próprio (é o coração do app e bom para portfólio).
- Testes com **Vitest** para o interpretador de frases e para a lógica de agrupamento (Atrasado/Hoje/Próximos).
- Estado: React `useReducer` + Context, persistido em `localStorage`.

### 7.2 Modelo de dados

```js
// Item (tarefa ou compromisso — mesmo tipo)
{
  id: "uuid",
  title: "Entregar relatório",
  area: "trabalho" | "pessoal",
  date: "2026-12-11" | null,      // dia (sem fuso)
  time: "19:00" | null,
  repeat: null | "semanal" | "mensal" | "anual",
  done: false,
  doneAt: null | ISOString,
  createdAt: ISOString
}

// Meta
{
  id: "uuid",
  title: "Concluir curso de React",
  area: "trabalho" | "pessoal",
  current: 12,
  total: 40,                      // ex.: aulas
  unit: "aulas" | null,
  deadline: "2027-03-31" | null,
  createdAt: ISOString
}
```

Chave nova no localStorage: `planner-mb-v1` (`{ items: [], goals: [], settings: {} }`).

**Migração:** na primeira abertura, se existir a chave antiga `to-do-list-mb`, cada `{ name }` vira um item `pessoal`, sem data. A chave antiga é mantida (não é apagada) por segurança.

**Repetição:** ao concluir um item que repete, ele não some — a data avança para a próxima ocorrência (semana/mês/ano seguinte) e o `done` volta a `false`.

### 7.3 Chat rápido (interpretação de frases)

Uma caixa fixa no topo (ou no rodapé no celular). Enquanto a pessoa digita, aparece uma **prévia** abaixo com chips: `📅 sex, 11/12 · 🕖 19:00 · 💼 Trabalho · 🔁 semanal`. Enter cria o item. Clicar num chip permite corrigir antes de salvar.

O que o interpretador entende (removendo do título o trecho reconhecido):

| Frase | Resultado |
|---|---|
| `hoje`, `amanhã`, `depois de amanhã` | data relativa |
| `segunda` … `domingo` (com ou sem `na/no/até/sexta-feira`) | próxima ocorrência; se for hoje, é hoje |
| `dia 15` | próximo dia 15 (este mês se ainda não passou) |
| `15/12`, `15/12/2027` | data explícita (sem ano → próxima ocorrência) |
| `às 19h`, `19h30`, `19:30` | horário |
| `#trabalho`, `#pessoal` (também `#t`, `#p`) | área |
| `toda segunda`, `todo domingo`, `toda semana`, `todo mês`, `todo ano` | repetição (+ data inicial) |
| começa com `meta:` | cria uma Meta. `40 aulas` → total/unidade; data → prazo |

Exemplos:
- `entregar relatório até sexta #trabalho` → "Entregar relatório", sexta, Trabalho.
- `aniversário da Ana dia 15 às 20h` → "Aniversário da Ana", dia 15, 20:00.
- `igreja todo domingo às 18h` → "Igreja", próximo domingo, 18:00, semanal.
- `meta: terminar curso de React 40 aulas até 31/03` → Meta, 0/40 aulas, prazo 31/03.

Sem `#area`, usa a **última área escolhida** (seletor Trabalho/Pessoal ao lado da caixa, padrão inicial: Pessoal).
Primeira letra do título em maiúscula.

### 7.4 Telas

Navegação com 2 abas (rodapé no celular, lateral/topo no desktop):

**Início (padrão)**
```
Planner | MB                         [Tudo][Trabalho][Pessoal]  ⚙
┌──────────────────────────────────────────────────────────────┐
│ ✎ Anote algo... ex: "entregar relatório sexta #trabalho"     │
│   📅 sex, 11/12  💼 Trabalho                                  │
└──────────────────────────────────────────────────────────────┘
Bom dia! Você tem 3 coisas hoje e 1 atrasada.

● Atrasado (1)
  ○ Enviar proposta            💼  ontem
● Hoje (3)
  ○ Culto — servir      19:00  🙏 Pessoal  🔁
  ○ Reunião de alinhamento 14:00 💼
● Próximos 7 dias
  ○ Entregar relatório         💼  sex 11/12
  ○ Aniversário da Ana  20:00  🎂 Pessoal  dom 13/12
● Sem data
  ○ Comprar presente

Metas em andamento
  Curso de React  ███████░░░ 12/40 aulas · até 31/03   [+1]
```
(Os emojis de exemplo são ilustrativos; a v1 usa ícones simples de área, não emojis por item.)

- Clicar no círculo conclui (com animação curta e opção "desfazer" por alguns segundos).
- Clicar no item abre um painel de edição: título, data, horário, área, repetição, excluir.
- Seção "Concluídos recentemente" recolhida no final (últimos 7 dias).

**Metas**
- Lista de metas com barra de progresso, botões `−1` / `+1`, prazo e indicação de ritmo simples ("faltam 28 aulas em 16 semanas ≈ 2/semana").
- Criar meta pelo chat (`meta: ...`) ou por um botão "Nova meta" com formulário curto.
- Meta concluída (current = total) vai para "Conquistadas".

**Configurações (⚙, modal simples)**
- Ativar notificações do navegador.
- Exportar backup (baixa `.json`) / Importar backup (substitui, com confirmação).

### 7.5 Lembretes

- O painel Início é o lembrete principal (saudação + contagem).
- Notificações (se permitidas): verificação a cada minuto com a aba aberta.
  - Item com horário: notifica no horário (uma vez).
  - Uma vez por dia, ao abrir o app: notificação-resumo "Hoje: X itens, Y atrasados".
- Registro do que já foi notificado guardado em `settings` para não repetir.

### 7.6 Visual

- Mantém o tema escuro e o roxo (`--color-purple`, etc.) do projeto atual, com paleta refinada (superfícies, bordas, texto secundário).
- Cor de acento por área: roxo = Trabalho, uma segunda cor (ex.: verde-água) = Pessoal.
- Tipografia sistema (`system-ui`), mobile-first.

### 7.7 Estrutura de pastas

```
index.html
vite.config.js            (base: '/to-do-list-javascript/')
package.json
src/
  main.jsx
  App.jsx
  styles/global.css
  state/ (store.jsx, reducer.js, storage.js, migrate.js)
  lib/   (parseInput.js, dates.js, groups.js, recurrence.js, notifications.js)
  components/ (QuickAdd, ItemList, ItemRow, EditPanel, GoalCard, Tabs, Settings, ...)
  tests/ (parseInput.test.js, groups.test.js, recurrence.test.js)
.github/workflows/deploy.yml
```

Os arquivos antigos (`script.js`, `style.css`, `fonts/`) são removidos; o `index.html` vira o de entrada do Vite.

### 7.8 Deploy

- Workflow GitHub Actions: `npm ci` → `npm test` → `npm run build` → publica `dist/` no Pages.
- **Ação manual necessária da usuária**: em *Settings → Pages* do repositório, mudar *Source* para **GitHub Actions**.

### 7.9 README

Atualizar: nova descrição (Planner), funcionalidades, exemplos de frases do chat, como rodar localmente (`npm install`, `npm run dev`, `npm test`), stack.

## 8. Decisões tomadas por mim (corrigíveis)

- React (não Vue); JavaScript (não TypeScript).
- Tarefa e compromisso são o mesmo tipo de item (só muda ter horário ou não).
- Meta = contador `atual/total` (ex.: aulas), não lista de etapas.
- Área padrão = última usada; inicial = Pessoal.
- Atrasado = data anterior a hoje e não concluído (vale também para compromissos).
- Notificações só com a aba aberta.

## 9. Deixado para quem implementa

- Nomes e divisão exata de componentes.
- Detalhes de animação e microinterações.
- Ícones (SVG inline simples).

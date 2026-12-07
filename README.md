📋 Planner | MB

Um planner pessoal simples e objetivo, inspirado no Notion porém sem complicação: você escreve do seu jeito, e ele organiza e te lembra do que fazer. Serve para demandas do trabalho, compromissos pessoais e metas de longo prazo.

Nasceu como um To-Do List em HTML, CSS e JavaScript puro e evoluiu para uma aplicação em React.

🚀 Demonstração

👉 Acesse o projeto online:
🔗 https://mirelaberto.github.io/to-do-list-javascript/

🧠 Funcionalidades

✔ **Chat rápido**: escreva uma frase e o app entende data, horário, área e repetição  
✔ **Painel do dia**: ao abrir, mostra o que está Atrasado, Hoje, Próximos 7 dias e Sem data  
✔ **Trabalho e Pessoal**: separe e filtre suas coisas por área  
✔ **Compromissos que repetem**: toda semana, todo mês ou todo ano  
✔ **Metas** com barra de progresso, botão +1 e o ritmo para bater o prazo  
✔ **Notificações** do navegador no horário dos compromissos (com a aba aberta)  
✔ **Desfazer** ao concluir algo sem querer  
✔ **Backup**: exporte e importe seus dados em JSON  
✔ Tudo salvo no navegador (localStorage), sem login  
✔ Tema escuro e layout responsivo (celular e desktop)

💬 Exemplos do chat rápido

| Você escreve | O planner entende |
|---|---|
| `entregar relatório até sexta #trabalho` | Trabalho · próxima sexta |
| `aniversário da Ana dia 15 às 20h` | Pessoal · dia 15 · 20:00 |
| `igreja todo domingo às 18h` | Pessoal · todo domingo · 18:00 |
| `meta: terminar curso de React 40 aulas até 31/03` | Meta · 0/40 aulas · prazo 31/03 |

Também entende `hoje`, `amanhã`, `depois de amanhã`, `20/12`, `20/12/2027`, `19h30`, `19:30`, `todo mês`, `todo ano`, `#t` e `#p`. Antes de salvar, o app mostra o que entendeu, e dá para remover qualquer parte com um clique.

🛠 Tecnologias utilizadas

- React 18
- Vite
- Vitest + Testing Library (testes automatizados)
- CSS puro com variáveis
- GitHub Actions + GitHub Pages (deploy automático)

▶️ Como rodar localmente

```bash
npm install
npm run dev      # abre em http://localhost:5173/to-do-list-javascript/
npm test         # roda os testes
npm run build    # gera a versão de produção em dist/
```

🌐 Deploy

A cada push na branch `main`, o GitHub Actions roda os testes, gera o build e publica no GitHub Pages.
Para isso funcionar, em **Settings → Pages** do repositório o campo **Source** deve estar como **GitHub Actions**.

📚 Aprendizados

- Componentização e gerenciamento de estado com React (`useReducer` + Context)
- Interpretação de linguagem natural em português com expressões regulares
- Lógica de datas sem bibliotecas (dias da semana, repetição, fim de mês)
- Testes automatizados com TDD (Vitest e Testing Library)
- Persistência com localStorage e migração de dados da versão antiga
- Notification API do navegador
- CI/CD com GitHub Actions e GitHub Pages

# Planner MB — Novo visual "App suave" — Design (curto)

Data: 2026-12-07 · Status: aprovado

## Intenção
A usuária achou a interface simples demais e trouxe referências (Boring Studios, Mediapulse, app de banco em P&B). Entre 3 mockups (A editorial claro, B editorial escuro, C app suave), escolheu **C**: visual de app moderno, preto e branco, cartões arredondados.

## Objetivos
- Trocar o visual inteiro para o estilo C, sem mudar comportamento (chat, dados, regras, testes de lógica).
- Ficar bom no celular (uso principal) e no computador.

## Não-objetivos / anti-objetivos
- Sem emojis automáticos por item (exigiria adivinhar o assunto).
- Sem modo escuro.
- Não pode quebrar nenhuma funcionalidade existente nem perder dados.

## Abordagens
| Abordagem | Prós | Contras |
|---|---|---|
| **Reestilizar os componentes existentes (CSS + markup)** ✅ | Mantém lógica e testes; sem dependências novas além da fonte | — |
| Tailwind / biblioteca de UI | Utilitários prontos | Reescreve o que funciona; dependências a mais |

## Design
- **Paleta:** P&B puro. Fundo `#ECECEC`, cartões `#FFFFFF`, preto `#111111`, texto secundário `#8E8E93`, linhas `#F0F0F0`. Sem roxo/verde-água. Raio dos cartões 22px.
- **Fonte:** Inter embutida via `@fontsource/inter` (400/500/600/700).
- **Topo:** "Boa tarde" + nome (campo novo `settings.name` em Configurações, "Como quer ser chamada?"); sem nome → só a saudação. Bolinha preta com iniciais do nome (sem nome: "MB").
- **Cartão herói (preto):** data por extenso ("Segunda, 7 de dezembro"), número grande de itens de hoje + "coisa(s) hoje", pílulas: N atrasada(s) (branca), N próximos, N meta(s). Sem nada hoje: "0" + "nada para hoje".
- **Chat:** caixa branca arredondada, botão preto ↑; seletor de área e chips abaixo, em pílulas.
- **Filtro:** controle segmentado cinza (`#DCDCDC`) com a opção ativa em branco.
- **Listas:** cada seção é um cartão branco com título + contagem. Item: quadrado de ícone 38px à esquerda (maleta = Trabalho, pessoa = Pessoal; atrasado = quadrado preto com "!"); título + subtítulo (área · repetição); à direita horário/data; atrasado com pílula preta ("ontem"). Tocar no quadrado conclui (vira preto com ✓); tocar no texto edita.
- **Metas:** cartões pretos, barra branca, botão +1 branco, −1 discreto; "Conquistadas" com cartão branco e borda.
- **Navegação:** pílula preta flutuante embaixo (Início · Metas · ⚙), em todos os tamanhos. O ⚙ sai do topo.
- **Modais:** bottom sheet no celular (< 720px), centralizado no desktop.
- **Toast:** pílula preta acima da navegação.
- **Desktop (≥ 960px):** duas colunas — esquerda: herói, chat, metas; direita: filtro e listas.

## Decisões minhas
- Nome configurável em vez de fixo (portfólio público).
- Ícones de área em vez de emojis.
- Filtro de área fica na coluna das listas (desktop) e abaixo do chat (celular).

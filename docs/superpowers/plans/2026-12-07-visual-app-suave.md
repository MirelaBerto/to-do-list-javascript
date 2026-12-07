# Novo visual "App suave" Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restyle the whole planner to the approved black-and-white "App suave" look without changing behavior.

**Architecture:** Same components and state; CSS rewritten around new tokens, small markup additions (hero card, item icon square, floating nav, name setting). Two new pure helpers (`longDate`, `initials`) are unit-tested; UI additions get Testing Library tests; looks are checked by screenshots at 390px and 1280px.

**Tech Stack:** React 18, Vite, Vitest, plain CSS, `@fontsource/inter`.

**Spec:** `docs/superpowers/specs/2026-12-07-visual-app-suave-design.md`

## Global Constraints

- Colors only: bg `#ECECEC`, card `#FFFFFF`, ink `#111111`, muted `#8E8E93`, hairline `#F0F0F0`, segmented track `#DCDCDC`. No purple/teal anywhere.
- Card radius `22px`; Inter 400/500/600/700 from `@fontsource/inter`.
- Keep every accessible name the current tests use: textbox "Anote algo", tabs "Início"/"Metas", button "Configurações", "Concluir …", "Avançar …", "Desfazer", data-testids `preview`, `item-row`, `goal-card`.
- All 86 existing tests stay green.

## Review Focus

1. Very long item/goal titles: ellipsis on one line, never push time/date off the card.
2. Empty or whitespace-only name: greeting shows only "Boa tarde", avatar shows "MB".
3. Zero items today: hero shows "0" and "nada para hoje", no "0 atrasadas" pill.
4. Floating nav must not cover the last list item or the toast (bottom padding ≥ nav height + 24px; toast sits above nav).
5. Desktop ≥ 960px: two columns don't overlap; < 960px single column.

---

### Task 1: Tokens, font, shell and floating navigation

**Files:** Modify `package.json` (add `@fontsource/inter`), `src/main.jsx`, `src/styles/global.css`, `src/App.jsx`, `src/components/Tabs.jsx`, `src/components/app.css`; Test `src/tests/Nav.test.jsx`

**Interfaces:**
- Produces: `<Tabs value onChange onSettings />` renders tabs Início/Metas plus a button "Configurações" inside `nav.floating-nav`. App layout: `.app` > `.app-top` (greeting row, Task 2) + `.layout` with `.col-left` and `.col-right`.

- [ ] **Step 1: Test** — rendering App: `screen.getByRole('navigation')` contains tab "Metas" and button "Configurações" (use `within`).
- [ ] **Step 2:** `npm test` → FAIL (gear is in the header, not the nav).
- [ ] **Step 3:** Implement: install font, import weights in `main.jsx`, rewrite tokens in `global.css`, move gear into Tabs, floating pill nav fixed bottom-center, two-column grid at ≥ 960px. Home receives which blocks go left/right via two render slots: Home renders `<div className="col-left">` (hero, QuickAdd, goals) and `<div className="col-right">` (filter, lists); AreaFilter moves from header into Home/Goals right column (prop `area`, `onAreaChange`).
- [ ] **Step 4:** `npm test` → PASS (all).
- [ ] **Step 5:** Commit `style: base visual app suave e navegação flutuante`.

### Task 2: Greeting with name, hero card

**Files:** Modify `src/lib/dates.js`, `src/state/reducer.js` (`initialState.settings.name: ''`), `src/state/storage.js` (keep `name` if string, trimmed to 40 chars), `src/components/Home.jsx`, `src/components/Settings.jsx`; Create `src/components/Hero.jsx`, `src/components/Greeting.jsx`; Test `src/tests/dates.test.js`, `src/tests/hero.test.jsx`

**Interfaces:**
- Produces: `longDate(day) -> 'Segunda, 7 de dezembro'` (dates.js). `initials(name) -> string` (in `Greeting.jsx` module or `src/lib/text.js`): first letters of first and last word, uppercase, max 2; `''`/whitespace → `'MB'`.

- [ ] **Step 1: Tests**
```js
expect(longDate('2026-12-07')).toBe('Segunda, 7 de dezembro')
expect(longDate('2027-03-01')).toBe('Segunda, 1 de março')
expect(initials('Mirela Berto')).toBe('MB'); expect(initials('ana')).toBe('A'); expect(initials('  ')).toBe('MB')
```
UI: with `settings.name = 'Mirela'` greeting shows "Mirela"; with `''` there is no name text; hero with no items shows "0" and "nada para hoje" and no "atrasada" text; with 1 overdue shows "1 atrasada"; validateBackup keeps `name: 'Ana'` and drops `name: 5` → `''`. Settings: typing in "Como quer ser chamada?" updates the greeting.
- [ ] **Step 2:** FAIL. **Step 3:** Implement. **Step 4:** PASS.
- [ ] **Step 5:** Commit `style: saudação com nome e cartão de destaque`.

### Task 3: Lists, items, chat, goals, modals, toast

**Files:** Modify `ItemRow.jsx`, `ItemList.jsx`, `QuickAdd.jsx`, `GoalCard.jsx`, `Goals.jsx`, `Modal.jsx`, `Toast.jsx`, `icons.jsx` (add `BriefcaseIcon`, `UserIcon`, `ArrowUpIcon`), `app.css`, `quickadd.css`, `goals.css`; Test `src/tests/ItemRow.test.jsx`

**Interfaces:** ItemRow markup: `button.item-icon` (the toggle, aria-label unchanged) containing area icon, `!` when overdue, `✓` when done; `.item-text` with title + `.item-sub` ("Trabalho · toda semana"); `.item-when` right, `.pill-dark` when overdue.

- [ ] **Step 1: Test** — overdue item row: toggle button text content is `!` and a `.pill-dark` with "ontem" exists; done item toggle shows the check (has class `done`); sub line reads `Pessoal · toda semana` for a weekly pessoal item.
- [ ] **Step 2:** FAIL. **Step 3:** Implement markup + all CSS per spec (cards, segmented, chips as pills, black goal cards, white "Conquistadas", bottom sheet `< 720px`, toast pill above nav).
- [ ] **Step 4:** `npm test` → PASS (all).
- [ ] **Step 5:** Screenshots at 390×844 and 1280×900 (home with data, metas, edit sheet, settings) — compare to mockup C and the Review Focus list.
- [ ] **Step 6:** Commit `style: listas, metas e janelas no visual app suave`; push.

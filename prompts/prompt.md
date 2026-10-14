# Histórico de Prompts — Sessão de Engenharia Reversa BigBlueButton

Todos os prompts da sessão são registrados neste arquivo único, em ordem cronológica.

---

## Prompt 1 — 2026-09-17

Iniciando sessão de engenharia reversa do BigBlueButton.

As regras de operação estão no seu contexto. Quero que você adote a metodologia de rastreamento contínuo usando o arquivo `REVERSE_ENGINEERING_LOG.md`.

Para o nosso primeiro passo hoje, analise as dependências e o código-fonte da classe `LiveMeeting.scala` (ou `Routing.scala`).
1. Determine o papel arquitetural dela.
2. Atualize o arquivo `REVERSE_ENGINEERING_LOG.md` registrando essa descoberta e criando o primeiro diagrama Mermaid (`classDiagram` ou `flowchart`) mostrando ela e suas conexões principais.
3. Quando terminar de salvar o arquivo, me responda aqui no chat com o resumo do que foi feito e sugira o próximo passo do backlog.

---

## Prompt 2 — 2026-09-17

Act as a Senior Software Architect assiting me with an academic reverse engineering analysis.

We are starting the BigBlueButton reverse engineering session. The operating rules are in you system context. I want you to strictly adopt the continuous tracking methodology using the `REVERSE_ENGINEERING_LOG.md` file and the `prompts/` directory logging.

For our first step today, analyze the dependencies and source code of the `LiveMeeting.scala` class.
1. Determine its architectural role.
2. Update the `REVERSE_ENGINEERING_LOG.md` file, recording this prompt and creating the first Mermaid diagram showing it and its main connections.
3. Once you have saved the file, reply to me here with a brief summary of what was done and suggest the next setp from the backlog.

---

## Prompt 3 — 2026-09-17

Ache um singleton no projeto.
Considere singleton uma classe que disponha de um construtor privado.

---

## Prompt 4 — 2026-09-17

Identifique uma classe exemplo para cada um dos padrões:
1. State: é observado que os métodos foram segregados em classes e a execução do estado atual acontece através de uma instância armazenada.

Detalhe: uma caracteristica que diferência o padrão state do strategy é a possibilidade de as classes de estado instanciem outras classes de estado

---

## Prompt 5 — 2026-09-17

E enquanto ao strategy? Você encontrou algum ao procurar pelo padrão state?

---

## Prompt 6 — 2026-09-17

Encontre usos do padrão chain of responsibility

---

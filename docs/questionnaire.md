# Evaluation questionnaire (Stage 3)

The evaluation of Migraine Compass used an anonymous questionnaire in Google Forms, filled in on the participant's own phone after using the web app. The forms in use were made in Google Forms. The script [`tools/create-questionnaire.gs`](../tools/create-questionnaire.gs) recreates them (Portuguese, English or both) with the same questions, so the study can be repeated from this repository. This file documents them.

## Where it lives

| What | Link |
|---|---|
| Questionnaire in Portuguese (public) | https://docs.google.com/forms/d/e/1FAIpQLScND-Njh00GLtgika9plVlZOSR3kby6mKCc_xpSPN4hRtWqLA/viewform |
| Questionnaire in English (public, copy of the Portuguese one) | https://docs.google.com/forms/d/e/1FAIpQLScO3Cj7A04rDWALV8OhnCKB3oPUq7_54SA0Ae_1rL-p3lbQWw/viewform |
| Results spreadsheet (University of Lisbon accounts only) | https://docs.google.com/spreadsheets/d/1HkFYwpGPPAi-QM-9GYHcIaAOdXdDjIM5D2pAPT6kwIw/edit |

Answers in Portuguese go to the tab **“Questionário dos participantes”**, answers in English to the tab **“Questionnaire (EN)”**. The edit links of the forms are kept by the group and are not published here.

## Recreate the questionnaire with the script

1. Open [script.google.com](https://script.google.com), create a new project and paste `tools/create-questionnaire.gs`.
2. Optional: set `RESULTS_SPREADSHEET_ID` to the id of a spreadsheet where the answers should go.
3. Run `createBoth` (or `createPortuguese` / `createEnglish`) and authorise access to Google Forms the first time.
4. The execution log shows, for each form, the edit link, the public link and the pre-filled link with the code field.

A new form gets new links and new entry ids. To use it in the app, put its public link in `EVAL_BASE` in `app.js` and, if the code field is not `entry.2107248025`, change it in `evalForm()`.

## How the app connects to it

- In `app.js`, `EVAL_BASE` holds the link of the Portuguese form when the app is in Portuguese and of the English form otherwise (language from Settings, `?lang=`, or the phone).
- Both forms use the same question ids. The app pre-fills the code field, `entry.2107248025`, with the participant code (`T1`… from the session page) or, when there is none, an anonymous code made on the phone (`U-XXXX`). Opened from a plain link, the participant writes “sem código” / “no code”.
- Home shows the card “Help us improve the app” twice: after the person's 1st migraine and again after the 3rd (sample data does not count), counting only migraines that have ended (the card is hidden while one is still going on), each time until the form is sent or “I already answered” is tapped. If the first answer is sent with 3 or more migraines logged, both rounds count as done. With no migraine of its own yet (for example after “Delete all”), Home shows no card; the button in Settings stays available with the note “Even better after you log a migraine of your own.” The second answer uses the same code, so the two can be matched by code and date in the results sheet.
- The confirmation message of both forms links to `https://migraine-compass.pages.dev/?inquerito=feito`, which hides the card in the app.

## Introduction and consent

| | Portuguese | English |
|---|---|---|
| Title | Migraine Compass – Avaliação da app | Migraine Compass – App evaluation |
| Introduction | Este questionário faz parte de um trabalho da cadeira de Experiência do Utilizador (Faculdade de Ciências da Universidade de Lisboa) sobre a app Migraine Compass. Responda depois de ter usado a app no seu telemóvel. É anónimo: não escreva o seu nome nem dados pessoais de saúde. A participação é voluntária: pode saltar qualquer pergunta opcional e parar a qualquer momento. Demora cerca de 5 minutos e as respostas servem apenas para este trabalho académico. | This questionnaire is part of a User Experience course project (Faculty of Sciences, University of Lisbon) about the Migraine Compass app. Please answer after using the app on your phone. It is anonymous: do not write your name or personal health details. Taking part is voluntary: you can skip any optional question and stop at any time. It takes about 5 minutes, and the answers are used only for this academic project. |
| Consent (required, checkbox) | Consentimento — Li a informação acima e aceito participar neste estudo. | Consent — I have read the information above and agree to take part in this study. |

No names or email addresses are collected.

## Questions

Required questions are marked with \*. “EQ” refers to the evaluation questions of the Stage 3 document (EQ1 support and control, EQ2 looking back, EQ3 effort and engagement, EQ4 trust in the AI summary, EQ5 unexpected reactions).

### About the participant

| # | Portuguese | English | Answers |
|---|---|---|---|
| 1\* | Código (vem preenchido pela app; se estiver vazio, escreva «sem código») | Code (filled in by the app; if empty, write “no code”) | Short text |
| 2\* | Com que frequência costuma ter enxaquecas ou dores de cabeça fortes? | How often do you have migraines or strong headaches? | Menos de 1 por mês · 1 a 3 por mês · 1 ou mais por semana · Prefiro não dizer / Less than once a month · 1 to 3 times a month · Once a week or more · Prefer not to say |
| 3\* | Há quanto tempo tem enxaquecas ou dores de cabeça fortes? | For how long have you had migraines or strong headaches? | Menos de 2 anos · 2 a 10 anos · Mais de 10 anos · Prefiro não dizer / Less than 2 years · 2 to 10 years · More than 10 years · Prefer not to say |

### Statements (five named points)

Answers: Discordo totalmente · Discordo · Não concordo nem discordo · Concordo · Concordo totalmente / Strongly disagree · Disagree · Neither agree nor disagree · Agree · Strongly agree.

| # | Portuguese | English | EQ |
|---|---|---|---|
| 4\* | Usar a app faz-me sentir com mais controlo sobre as minhas enxaquecas. | Using the app makes me feel more in control of my migraines. | EQ1 |
| 5\* | Ver o meu histórico de enxaquecas na app deixa-me preocupado/a. | Seeing my migraine history in the app makes me worried. | EQ2 |
| 6\* | Confiaria no resumo para o médico feito pela app o suficiente para o mostrar ao meu médico. | I would trust the app’s doctor summary enough to show it to my doctor. | EQ4 |

### UEQ-S (8 items, 1 to 7)

Short version of the User Experience Questionnaire (Schrepp, Hinderks and Thomaschewski, 2017), each item asked as a question about the app with everyday words instead of the official word pairs. Answers are converted to −3…+3 (1 = −3, 7 = +3). Items 1–4 give pragmatic quality, items 5–8 hedonic quality.

| UEQ-S item | Portuguese (1 … 7) | English (1 … 7) | Scale |
|---|---|---|---|
| 1 obstructive / supportive | A app atrapalha ou ajuda? (Atrapalha … Ajuda) | Does the app get in the way or help? (Gets in the way … Helps) | Pragmatic |
| 2 complicated / easy | A app é complicada ou fácil de usar? (Complicada … Fácil) | Is the app complicated or easy to use? (Complicated … Easy) | Pragmatic |
| 3 inefficient / efficient | A app faz-me perder tempo ou poupa-me tempo? (Faz-me perder tempo … Poupa-me tempo) | Does the app waste my time or save me time? (Wastes my time … Saves me time) | Pragmatic |
| 4 confusing / clear | A app é confusa ou clara? (Confusa … Clara) | Is the app confusing or clear? (Confusing … Clear) | Pragmatic |
| 5 boring / exciting | A app é aborrecida ou cativante? (Aborrecida … Cativante) | Is the app boring or engaging? (Boring … Engaging) | Hedonic |
| 6 not interesting / interesting | A app é desinteressante ou interessante? (Desinteressante … Interessante) | Is the app uninteresting or interesting? (Not interesting … Interesting) | Hedonic |
| 7 conventional / inventive | A app é igual a tantas outras ou original? (Igual a tantas outras … Original) | Is the app like many others or original? (Like many others … Original) | Hedonic |
| 8 usual / leading edge | A app parece antiquada ou inovadora? (Antiquada … Inovadora) | Does the app seem old-fashioned or innovative? (Old-fashioned … Innovative) | Hedonic |

All eight are required.

### Open questions (optional)

| # | Portuguese | English | EQ |
|---|---|---|---|
| 15 | Como foi registar a enxaqueca na app? Houve algum momento em que hesitou ou quis saltar alguma coisa? | How did it feel to record the migraine in the app? Was there a moment where you hesitated or wanted to skip something? | EQ3 |
| 16 | Ao registar na app, faltou alguma opção para dizer o que queria? | When logging in the app, was there anything you wanted to say that you could not find an option for? | EQ3 |
| 17 | Quando viu o seu histórico na app, o que pensou e sentiu? | When you looked at your history in the app, what did you think and feel? | EQ2 |
| 18 | O que acha do resumo para o médico feito pela app? O que mudaria antes de o mostrar? O que acha de a IA o poder melhorar? | What do you think of the app’s doctor summary? What would you change before showing it? What do you think of AI being able to improve it? | EQ4 |
| 19 | Usaria esta app depois de uma crise a sério? O que o impediria? | Would you use this app after a real attack? What would stop you? | EQ3 |
| 21 | Experimentou o modo noturno da app? Qual das versões (clara ou noturna) usaria depois de uma crise, e porquê? | Did you try the app’s night mode? Which version (light or night) would you use after an attack, and why? | EQ5 |
| 22 | Houve alguma coisa na app que o fez sentir algo inesperado, bom ou mau? | Did anything in the app make you feel something unexpected, good or bad? | EQ5 |
| 23 | Se pudesse mudar uma coisa na app, qual seria? | If you could change one thing in the app, what would it be? | EQ5 |

### Moment of use (optional, several answers)

| # | Portuguese | English | EQ |
|---|---|---|---|
| 20 | Em que momento usaria a app para registar uma enxaqueca? | When would you use the app to log a migraine? | EQ3, Table 1b |

Answers: Durante a crise · No início, só para guardar a hora, e o resto depois · Logo a seguir à crise passar · No dia seguinte · Só antes de uma consulta · Não usaria / During the attack · At the start, only to save the time, and the rest later · Right after the attack passes · The next day · Only before a doctor's appointment · I would not use it.

This question was added after the first three answers.

## Analysis

With 5 to 10 people the analysis does not use statistics: the statements are reported as counts per answer; the UEQ-S as means of pragmatic quality, hedonic quality and overall (above +0.8 read as positive, −0.8 to +0.8 as neutral), without the benchmark, because the wording is adapted; the open answers are coded by evaluation question and grouped into themes. Results are in section 4 of the Stage 3 document.

## History

| Date | Change |
|---|---|
| 24 Nov 2026 | First answers. |
| Nov 2026 | “When would you use the app…?” added after the first three answers. |
| 15 Dec 2026 | Introduction rewritten (voluntary, can stop at any time) and required consent question added; earlier participants had accepted orally, recorded in the “Consentimento” column. English copy created, answers in the tab “Questionnaire (EN)”. |

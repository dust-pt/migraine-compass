/**
 * Migraine Compass – creates the Stage 3 evaluation questionnaire in Google Forms.
 *
 * Google Apps Script (runs in your Google account, not in the web app).
 * How to use:
 *   1. Open https://script.google.com → New project, and paste this whole file.
 *   2. Optional: put the id of an existing results spreadsheet in RESULTS_SPREADSHEET_ID
 *      (the long id in its URL). Leave it empty to keep the answers only in the form.
 *   3. Choose the function createBoth (or createPortuguese / createEnglish) and press Run.
 *      The first time, Google asks you to authorise access to Forms (and Sheets, if you set a spreadsheet).
 *   4. Open View → Logs (or Execution log): for each form it prints the edit link, the public link and the
 *      pre-filled link with the code field. Put the public link in EVAL_BASE in app.js and, if the code
 *      field's entry id is not entry.2107248025, change it in evalForm() too.
 *
 * The questions are the same as in docs/questionnaire.md. A new form gets new entry ids, so the
 * links in app.js only change if you replace the forms that are in use.
 */

const RESULTS_SPREADSHEET_ID = ''; // e.g. '1HkFYwpGPPAi-QM-9GYHcIaAOdXdDjIM5D2pAPT6kwIw'
const APP_BACK_LINK = 'https://migraine-compass.pages.dev/?inquerito=feito';

const TEXT = {
  pt: {
    title: 'Migraine Compass – Avaliação da app',
    description: 'Este questionário faz parte de um trabalho da cadeira de Experiência do Utilizador (Faculdade de Ciências da Universidade de Lisboa) sobre a app Migraine Compass. Responda depois de ter usado a app no seu telemóvel. É anónimo: não escreva o seu nome nem dados pessoais de saúde. A participação é voluntária: pode saltar qualquer pergunta opcional e parar a qualquer momento. Demora cerca de 5 minutos e as respostas servem apenas para este trabalho académico.',
    consentTitle: 'Consentimento',
    consentOption: 'Li a informação acima e aceito participar neste estudo.',
    code: 'Código (vem preenchido pela app; se estiver vazio, escreva «sem código»)',
    frequency: ['Com que frequência costuma ter enxaquecas ou dores de cabeça fortes?',
      ['Menos de 1 por mês', '1 a 3 por mês', '1 ou mais por semana', 'Prefiro não dizer']],
    years: ['Há quanto tempo tem enxaquecas ou dores de cabeça fortes?',
      ['Menos de 2 anos', '2 a 10 anos', 'Mais de 10 anos', 'Prefiro não dizer']],
    agreement: ['Discordo totalmente', 'Discordo', 'Não concordo nem discordo', 'Concordo', 'Concordo totalmente'],
    statements: [
      'Usar a app faz-me sentir com mais controlo sobre as minhas enxaquecas.',
      'Ver o meu histórico de enxaquecas na app deixa-me preocupado/a.',
      'Confiaria no resumo para o médico feito pela app o suficiente para o mostrar ao meu médico.'
    ],
    // UEQ-S, asked as questions with everyday words: [question, label for 1, label for 7]
    ueq: [
      ['A app atrapalha ou ajuda?', 'Atrapalha', 'Ajuda'],
      ['A app é complicada ou fácil de usar?', 'Complicada', 'Fácil'],
      ['A app faz-me perder tempo ou poupa-me tempo?', 'Faz-me perder tempo', 'Poupa-me tempo'],
      ['A app é confusa ou clara?', 'Confusa', 'Clara'],
      ['A app é aborrecida ou cativante?', 'Aborrecida', 'Cativante'],
      ['A app é desinteressante ou interessante?', 'Desinteressante', 'Interessante'],
      ['A app é igual a tantas outras ou original?', 'Igual a tantas outras', 'Original'],
      ['A app parece antiquada ou inovadora?', 'Antiquada', 'Inovadora']
    ],
    openBefore: [
      'Como foi registar a enxaqueca na app? Houve algum momento em que hesitou ou quis saltar alguma coisa?',
      'Ao registar na app, faltou alguma opção para dizer o que queria?',
      'Quando viu o seu histórico na app, o que pensou e sentiu?',
      'O que acha do resumo para o médico feito pela app? O que mudaria antes de o mostrar? O que acha de a IA o poder melhorar?',
      'Usaria esta app depois de uma crise a sério? O que o impediria?'
    ],
    moment: ['Em que momento usaria a app para registar uma enxaqueca?',
      ['Durante a crise', 'No início, só para guardar a hora, e o resto depois', 'Logo a seguir à crise passar',
        'No dia seguinte', 'Só antes de uma consulta', 'Não usaria']],
    openAfter: [
      'Experimentou o modo noturno da app? Qual das versões (clara ou noturna) usaria depois de uma crise, e porquê?',
      'Houve alguma coisa na app que o fez sentir algo inesperado, bom ou mau?',
      'Se pudesse mudar uma coisa na app, qual seria?'
    ],
    confirmation: 'Obrigado! A sua resposta foi registada. Toque aqui para voltar à app (o cartão do questionário desaparece): '
  },
  en: {
    title: 'Migraine Compass – App evaluation',
    description: 'This questionnaire is part of a User Experience course project (Faculty of Sciences, University of Lisbon) about the Migraine Compass app. Please answer after using the app on your phone. It is anonymous: do not write your name or personal health details. Taking part is voluntary: you can skip any optional question and stop at any time. It takes about 5 minutes, and the answers are used only for this academic project.',
    consentTitle: 'Consent',
    consentOption: 'I have read the information above and agree to take part in this study.',
    code: 'Code (filled in by the app; if empty, write “no code”)',
    frequency: ['How often do you have migraines or strong headaches?',
      ['Less than once a month', '1 to 3 times a month', 'Once a week or more', 'Prefer not to say']],
    years: ['For how long have you had migraines or strong headaches?',
      ['Less than 2 years', '2 to 10 years', 'More than 10 years', 'Prefer not to say']],
    agreement: ['Strongly disagree', 'Disagree', 'Neither agree nor disagree', 'Agree', 'Strongly agree'],
    statements: [
      'Using the app makes me feel more in control of my migraines.',
      'Seeing my migraine history in the app makes me worried.',
      'I would trust the app’s doctor summary enough to show it to my doctor.'
    ],
    ueq: [
      ['Does the app get in the way or help?', 'Gets in the way', 'Helps'],
      ['Is the app complicated or easy to use?', 'Complicated', 'Easy'],
      ['Does the app waste my time or save me time?', 'Wastes my time', 'Saves me time'],
      ['Is the app confusing or clear?', 'Confusing', 'Clear'],
      ['Is the app boring or engaging?', 'Boring', 'Engaging'],
      ['Is the app uninteresting or interesting?', 'Not interesting', 'Interesting'],
      ['Is the app like many others or original?', 'Like many others', 'Original'],
      ['Does the app seem old-fashioned or innovative?', 'Old-fashioned', 'Innovative']
    ],
    openBefore: [
      'How did it feel to record the migraine in the app? Was there a moment where you hesitated or wanted to skip something?',
      'When logging in the app, was there anything you wanted to say that you could not find an option for?',
      'When you looked at your history in the app, what did you think and feel?',
      'What do you think of the app’s doctor summary? What would you change before showing it? What do you think of AI being able to improve it?',
      'Would you use this app after a real attack? What would stop you?'
    ],
    moment: ['When would you use the app to log a migraine?',
      ['During the attack', 'At the start, only to save the time, and the rest later', 'Right after the attack passes',
        'The next day', 'Only before a doctor\'s appointment', 'I would not use it']],
    openAfter: [
      'Did you try the app’s night mode? Which version (light or night) would you use after an attack, and why?',
      'Did anything in the app make you feel something unexpected, good or bad?',
      'If you could change one thing in the app, what would it be?'
    ],
    confirmation: 'Thank you! Your answer has been recorded. Tap here to go back to the app (the questionnaire card disappears): '
  }
};

function createPortuguese() { return createQuestionnaire('pt'); }
function createEnglish() { return createQuestionnaire('en'); }
function createBoth() { createQuestionnaire('pt'); createQuestionnaire('en'); }

/** Builds one questionnaire ('pt' or 'en') and logs its links. */
function createQuestionnaire(lang) {
  const t = TEXT[lang];
  if (!t) throw new Error('Unknown language: ' + lang);

  const form = FormApp.create(t.title)
    .setDescription(t.description)
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setLimitOneResponsePerUser(false)
    .setShowLinkToRespondAgain(true)
    .setProgressBar(false)
    .setConfirmationMessage(t.confirmation + APP_BACK_LINK);
  try { form.setRequireLogin(false); } catch (e) { /* only exists for Google Workspace accounts */ }

  // Consent: one required checkbox
  form.addCheckboxItem().setTitle(t.consentTitle).setChoiceValues([t.consentOption]).setRequired(true);

  // Code, filled in by the app through a pre-filled link
  const code = form.addTextItem().setTitle(t.code).setRequired(true);

  // About the participant
  form.addMultipleChoiceItem().setTitle(t.frequency[0]).setChoiceValues(t.frequency[1]).setRequired(true);
  form.addMultipleChoiceItem().setTitle(t.years[0]).setChoiceValues(t.years[1]).setRequired(true);

  // Three statements, five named points
  t.statements.forEach(s => form.addMultipleChoiceItem().setTitle(s).setChoiceValues(t.agreement).setRequired(true));

  // UEQ-S, 1 to 7
  t.ueq.forEach(([q, low, high]) => form.addScaleItem().setTitle(q).setBounds(1, 7).setLabels(low, high).setRequired(true));

  // Open questions and moment of use (all optional)
  t.openBefore.forEach(q => form.addParagraphTextItem().setTitle(q));
  form.addCheckboxItem().setTitle(t.moment[0]).setChoiceValues(t.moment[1]);
  t.openAfter.forEach(q => form.addParagraphTextItem().setTitle(q));

  if (RESULTS_SPREADSHEET_ID) {
    form.setDestination(FormApp.DestinationType.SPREADSHEET, RESULTS_SPREADSHEET_ID);
  }

  // Pre-filled link with a placeholder code, to read the entry id that app.js uses
  const prefilled = form.createResponse()
    .withItemResponse(code.createResponse('CODE'))
    .toPrefilledUrl();
  const entry = (prefilled.match(/entry\.(\d+)=CODE/) || [])[1];

  Logger.log('[' + lang + '] ' + t.title);
  Logger.log('  edit:      ' + form.getEditUrl());
  Logger.log('  public:    ' + form.getPublishedUrl());
  Logger.log('  pre-filled: ' + prefilled);
  Logger.log('  code field: entry.' + entry + '  (app.js expects entry.2107248025 for the forms in use)');
  return form;
}

import { LifeEvent } from '@/types';

export const lifeEvents: LifeEvent[] = [
  // ============================================================
  // 1. Apartment Hunting (Procura de Apartamento)
  // ============================================================
  {
    id: 'life_apartment_hunting',
    name: 'Procura de Apartamento',
    description:
      'Encontraste um anúncio de arrendamento interessante! Lê com atenção e responde às perguntas para garantir o apartamento.',
    challenges: [
      {
        id: 'life_apt_c1',
        type: 'reading',
        level: 'A2',
        category: 'leitura',
        region: 'lisboa',
        prompt_text:
          'Lê o anúncio: "T1 mobilado em Arroios, renda €650/mês. Inclui água e gás. Sem animais. Fiador obrigatório. Disponível a partir de 1 de março. Contactar Sr. Silva: 912 345 678."\n\nO que está incluído na renda?',
        correct_answer: 'Água e gás',
        wrong_options: [
          'Água, gás e eletricidade',
          'Apenas água',
          'Nada está incluído',
        ],
        hint: 'Procura a palavra "inclui" no anúncio.',
        explanation:
          'O anúncio diz "Inclui água e gás." Em Portugal, é comum que a renda inclua algumas despesas, mas é importante verificar sempre o que está incluído antes de assinar o contrato.',
        timer_seconds: 20,
        points_value: 2,
        euros_value: 0,
        tags: ['habitação', 'arrendamento', 'leitura', 'anúncio'],
      },
      {
        id: 'life_apt_c2',
        type: 'fill_gap',
        level: 'A2',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Para arrendar um apartamento em Portugal, normalmente é preciso apresentar um ___ (pessoa que garante o pagamento da renda).',
        correct_answer: 'fiador',
        wrong_options: ['senhorio', 'inquilino', 'avalista bancário'],
        hint: 'É uma pessoa que se responsabiliza pelo pagamento se o inquilino não pagar.',
        explanation:
          'O "fiador" é uma pessoa que garante o pagamento da renda ao senhorio caso o inquilino não consiga pagar. É um requisito muito comum no mercado de arrendamento português.',
        timer_seconds: 15,
        points_value: 2,
        euros_value: 0,
        tags: ['habitação', 'arrendamento', 'vocabulário'],
      },
      {
        id: 'life_apt_c3',
        type: 'translation',
        level: 'A2',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Traduz para português europeu: "I would like to schedule a visit to the apartment."',
        correct_answer: 'Gostaria de agendar uma visita ao apartamento.',
        wrong_options: [
          'Quero ver o apartamento agora.',
          'Preciso de um apartamento para visitar.',
          'Vou visitar o apartamento amanhã.',
        ],
        hint: 'Usa o condicional "gostaria" para ser mais formal.',
        explanation:
          '"Gostaria de agendar uma visita ao apartamento" é a forma educada e formal de pedir para ver um imóvel. Em Portugal, usa-se o condicional (gostaria) para pedidos formais, em vez do presente do indicativo.',
        timer_seconds: 20,
        points_value: 2,
        euros_value: 0,
        tags: ['habitação', 'formalidade', 'tradução'],
      },
    ],
    reward: {
      description:
        'Parabéns! Impressionaste o senhorio com o teu português. Conseguiste o apartamento!',
      housingUpgrade: true,
      skillPoints: { leitura: 2, vocabulario: 1 },
    },
    penalty: {
      description:
        'O senhorio não ficou convencido. Vais ter de ficar na tua habitação atual durante mais 2 rondas enquanto procuras outro apartamento.',
      skipTurns: 2,
    },
  },

  // ============================================================
  // 2. Job Interview (Entrevista de Emprego)
  // ============================================================
  {
    id: 'life_job_interview',
    name: 'Entrevista de Emprego',
    description:
      'Foste chamado para uma entrevista de emprego! Mostra que dominas o português formal e o vocabulário profissional.',
    challenges: [
      {
        id: 'life_job_c1',
        type: 'translation',
        level: 'A2',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Traduz rapidamente para português: "I have three years of experience."',
        correct_answer: 'Tenho três anos de experiência.',
        wrong_options: [
          'Eu tem três anos de experiência.',
          'Tenho três anos de experimento.',
          'Faço três anos de experiência.',
        ],
        hint: 'O verbo "ter" na primeira pessoa do singular é "tenho".',
        explanation:
          '"Tenho três anos de experiência" usa o verbo "ter" conjugado na 1.ª pessoa do singular. Note que "experiência" leva acento agudo no "e", e não se deve confundir com "experimento" (experiment).',
        timer_seconds: 12,
        points_value: 2,
        euros_value: 0,
        tags: ['emprego', 'tradução', 'formal'],
      },
      {
        id: 'life_job_c2',
        type: 'translation',
        level: 'B1',
        category: 'gramatica',
        region: 'all',
        prompt_text:
          'Traduz para português formal: "I would be available to start next Monday."',
        correct_answer: 'Estaria disponível para começar na próxima segunda-feira.',
        wrong_options: [
          'Estou disponível para começar na próxima segunda-feira.',
          'Posso estar na segunda-feira próxima.',
          'Tenho disponibilidade segunda.',
        ],
        hint: 'Numa entrevista formal, usa-se o condicional (estaria) em vez do presente (estou).',
        explanation:
          'Em contextos formais como entrevistas de emprego, o condicional "estaria" transmite cortesia e profissionalismo. "Disponível" é o adjetivo correto. Em português europeu, diz-se "na próxima segunda-feira" (e não "na segunda-feira que vem", mais comum no Brasil).',
        timer_seconds: 15,
        points_value: 3,
        euros_value: 0,
        tags: ['emprego', 'formal', 'condicional', 'tradução'],
      },
      {
        id: 'life_job_c3',
        type: 'fill_gap',
        level: 'B1',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Na entrevista, o recrutador pergunta: "Quais são os seus pontos ___?" (strengths)\n\nCompleta com a palavra correta.',
        correct_answer: 'fortes',
        wrong_options: ['bons', 'grandes', 'positivos'],
        hint: 'Em português, a expressão idiomática usa a palavra "fortes".',
        explanation:
          '"Pontos fortes" é a expressão correta em português europeu para "strengths". A expressão oposta é "pontos fracos" (weaknesses). Estas são perguntas muito comuns em entrevistas de emprego em Portugal.',
        timer_seconds: 12,
        points_value: 3,
        euros_value: 0,
        tags: ['emprego', 'expressões', 'entrevista'],
      },
    ],
    reward: {
      description:
        'Excelente! A tua fluência impressionou o recrutador. Conseguiste o emprego com um salário de €300 por ronda!',
      jobGain: { name: 'Empregado (Primeiro Emprego)', income: 300 },
      milestoneProgress: 'primeiro_emprego',
      skillPoints: { vocabulario: 1, gramatica: 1 },
    },
    penalty: {
      description:
        'Infelizmente, o teu português ainda não convenceu o recrutador. Continuas à procura de emprego.',
      euros: -50,
    },
  },

  // ============================================================
  // 3. Dinner with Friends (Jantar com Amigos)
  // ============================================================
  {
    id: 'life_dinner_friends',
    name: 'Jantar com Amigos',
    description:
      'Foste convidado para um jantar em casa de amigos portugueses! Mostra que conheces a cultura e as expressões típicas.',
    challenges: [
      {
        id: 'life_dinner_c1',
        type: 'idiom_match',
        level: 'A2',
        category: 'cultura',
        region: 'all',
        prompt_text:
          'O teu amigo cozinhou um prato delicioso e diz: "Isto ficou às mil maravilhas!" O que significa esta expressão?',
        correct_answer: 'Ficou excelente / muito bem feito',
        wrong_options: [
          'Custou mil euros para fazer',
          'Demorou mil horas a preparar',
          'Tem mil ingredientes diferentes',
        ],
        hint: '"Maravilhas" significa wonders — pensa no sentido figurado.',
        explanation:
          '"Às mil maravilhas" é uma expressão idiomática portuguesa que significa "muito bem" ou "excelente". Usa-se frequentemente para descrever algo que correu muito bem ou que ficou delicioso. É uma expressão muito usada no dia a dia em Portugal.',
        timer_seconds: 15,
        points_value: 2,
        euros_value: 0,
        tags: ['expressões', 'idiomática', 'cultura', 'jantar'],
      },
      {
        id: 'life_dinner_c2',
        type: 'situation',
        level: 'A2',
        category: 'cultura',
        region: 'all',
        prompt_text:
          'Chegaste ao jantar em casa dos teus amigos portugueses. Qual é o gesto mais adequado culturalmente?',
        correct_answer: 'Levar uma garrafa de vinho ou uma sobremesa como oferta',
        wrong_options: [
          'Chegar de mãos vazias, é o mais natural',
          'Levar a tua própria comida porque não confias na cozinha',
          'Perguntar quanto deves pagar pela refeição',
        ],
        hint: 'Em Portugal, os convidados costumam trazer algo para partilhar.',
        explanation:
          'Em Portugal, é costume e sinal de boa educação levar algo quando se é convidado para jantar — normalmente uma garrafa de vinho, uma sobremesa ou flores. Chegar de mãos vazias pode ser visto como falta de cortesia. Oferecer dinheiro seria considerado indelicado.',
        timer_seconds: 15,
        points_value: 2,
        euros_value: 0,
        tags: ['cultura', 'etiqueta', 'social', 'jantar'],
      },
      {
        id: 'life_dinner_c3',
        type: 'idiom_match',
        level: 'B1',
        category: 'cultura',
        region: 'all',
        prompt_text:
          'No final do jantar, o teu amigo diz: "Quem não tem cão, caça com gato." O que significa este provérbio português?',
        correct_answer: 'Quando não temos o ideal, adaptamo-nos com o que temos',
        wrong_options: [
          'Os gatos são melhores que os cães para caçar',
          'Devemos ter sempre um animal de estimação',
          'É melhor ter muitos amigos do que poucos',
        ],
        hint: 'Pensa no significado figurado: o que fazemos quando não temos o recurso ideal?',
        explanation:
          '"Quem não tem cão, caça com gato" é um provérbio muito popular em Portugal. Significa que devemos ser criativos e adaptar-nos às circunstâncias, usando os recursos que temos disponíveis, mesmo que não sejam os ideais. É equivalente ao inglês "make do with what you have".',
        timer_seconds: 15,
        points_value: 3,
        euros_value: 0,
        tags: ['provérbio', 'cultura', 'idiomática'],
      },
    ],
    reward: {
      description:
        'Fantástico! Os teus amigos adoraram a tua companhia e conhecimento cultural. Ganhaste um novo amigo!',
      skillPoints: { cultura: 3 },
      friendCard: true,
    },
    penalty: {
      description:
        'Cometeste algumas gaffes culturais e os teus amigos ficaram um pouco desconfortáveis. Perdes uma ronda a refletir sobre etiqueta portuguesa.',
      skipTurns: 1,
    },
  },

  // ============================================================
  // 4. Medical Emergency (Emergência Médica)
  // ============================================================
  {
    id: 'life_medical_emergency',
    name: 'Emergência Médica',
    description:
      'Não te sentes bem e precisas de ir às urgências! Tens de comunicar os teus sintomas em português para receber o tratamento correto.',
    challenges: [
      {
        id: 'life_med_c1',
        type: 'translation',
        level: 'A2',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Traduz para português: "I have a headache and a sore throat since yesterday."',
        correct_answer: 'Tenho dor de cabeça e dor de garganta desde ontem.',
        wrong_options: [
          'Tenho dor na cabeça e na garganta de ontem.',
          'Estou com cabeça doente e garganta doente desde ontem.',
          'Minha cabeça e garganta doem desde ontem.',
        ],
        hint: 'Em português europeu usa-se "dor de cabeça" e "dor de garganta".',
        explanation:
          'Em português europeu, as expressões corretas são "dor de cabeça" (headache) e "dor de garganta" (sore throat). Usa-se a preposição "de" e não "na". "Desde ontem" indica o início dos sintomas. Note que "Minha cabeça" sem artigo é mais brasileiro; em Portugal europeu diríamos "A minha cabeça".',
        timer_seconds: 20,
        points_value: 2,
        euros_value: 0,
        tags: ['saúde', 'vocabulário', 'urgências', 'sintomas'],
      },
      {
        id: 'life_med_c2',
        type: 'fill_gap',
        level: 'A2',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Na receita médica está escrito: "Tomar um comprimido de 8 em 8 ___." Completa a frase.',
        correct_answer: 'horas',
        wrong_options: ['minutos', 'dias', 'vezes'],
        hint: 'A frequência mais comum para tomar medicamentos é medida em unidades de tempo.',
        explanation:
          '"De 8 em 8 horas" é a forma portuguesa de dizer "every 8 hours". Esta é uma expressão muito importante para compreender receitas médicas. Outras frequências comuns: "de 6 em 6 horas", "de 12 em 12 horas". A expressão "de X em X" é usada para indicar intervalos regulares.',
        timer_seconds: 12,
        points_value: 2,
        euros_value: 0,
        tags: ['saúde', 'vocabulário', 'receita', 'medicação'],
      },
      {
        id: 'life_med_c3',
        type: 'situation',
        level: 'B1',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'Na receção das urgências, pedem-te o teu número de utente do SNS. O que é o SNS?',
        correct_answer: 'Serviço Nacional de Saúde — o sistema público de saúde de Portugal',
        wrong_options: [
          'Seguro Nacional Social — o sistema de seguros privados',
          'Sistema Numérico de Saúde — o código do hospital',
          'Serviço de Números Sanitários — o registo de medicamentos',
        ],
        hint: 'É o equivalente português do NHS britânico.',
        explanation:
          'O SNS (Serviço Nacional de Saúde) é o sistema público de saúde de Portugal. Todos os residentes em Portugal têm direito a um número de utente do SNS, que é necessário para aceder aos serviços de saúde públicos. O centro de saúde é onde se obtém o cartão de utente.',
        timer_seconds: 15,
        points_value: 3,
        euros_value: 0,
        tags: ['saúde', 'SNS', 'burocracia', 'cultura'],
      },
    ],
    reward: {
      description:
        'Conseguiste comunicar bem com os médicos e recebeste o tratamento gratuitamente graças ao SNS! Ganhaste conhecimento cultural valioso.',
      skillPoints: { cultura: 2, vocabulario: 2 },
    },
    penalty: {
      description:
        'Não conseguiste explicar os teus sintomas e tiveste de recorrer a uma clínica privada. Paga €500.',
      euros: -500,
    },
  },

  // ============================================================
  // 5. SEF Bureaucracy (Burocracia)
  // ============================================================
  {
    id: 'life_sef_bureaucracy',
    name: 'Burocracia — AIMA',
    description:
      'Chegou a hora de tratar da tua autorização de residência na AIMA (antiga SEF)! Preenche os formulários corretamente em português formal.',
    challenges: [
      {
        id: 'life_sef_c1',
        type: 'fill_gap',
        level: 'B1',
        category: 'vocabulario',
        region: 'all',
        prompt_text:
          'No formulário oficial, tens de preencher:\n\nNome completo: ___\nData de ___: __/__/____\nNacionalidade: ___\nEstado ___: Solteiro(a) / Casado(a) / Divorciado(a)\n\nQual é a palavra que falta no segundo campo?',
        correct_answer: 'nascimento',
        wrong_options: ['aniversário', 'criação', 'origem'],
        hint: 'Não é "aniversário" — é a palavra formal usada em documentos oficiais.',
        explanation:
          '"Data de nascimento" é a expressão formal portuguesa para "date of birth". Em documentos oficiais, nunca se usa "data de aniversário" (que se refere à celebração anual). "Estado civil" é outro campo obrigatório em formulários portugueses.',
        timer_seconds: 12,
        points_value: 3,
        euros_value: 0,
        tags: ['burocracia', 'formulário', 'vocabulário formal'],
      },
      {
        id: 'life_sef_c2',
        type: 'fill_gap',
        level: 'B1',
        category: 'gramatica',
        region: 'all',
        prompt_text:
          'Na carta formal para a AIMA, escreves:\n\n"Exmo. Senhor Diretor,\n\nVenho por este meio ___ a renovação da minha autorização de residência."\n\nQual é o verbo correto?',
        correct_answer: 'solicitar',
        wrong_options: ['pedir', 'querer', 'mandar'],
        hint: 'É o verbo formal para "request" usado em cartas oficiais.',
        explanation:
          '"Solicitar" é o verbo formal correto para pedidos em cartas oficiais e requerimentos em Portugal. "Pedir" é demasiado informal para correspondência oficial. "Venho por este meio solicitar" é a fórmula padrão usada em cartas formais portuguesas para fazer um pedido. "Exmo." é a abreviatura de "Excelentíssimo".',
        timer_seconds: 15,
        points_value: 3,
        euros_value: 0,
        tags: ['burocracia', 'formal', 'carta', 'gramática'],
      },
      {
        id: 'life_sef_c3',
        type: 'situation',
        level: 'B1',
        category: 'cultura',
        region: 'all',
        prompt_text:
          'No balcão da AIMA, o funcionário diz-te: "Falta o comprovativo de morada e o NIF." O que precisas de apresentar?',
        correct_answer: 'Um documento que prove onde moras e o teu Número de Identificação Fiscal',
        wrong_options: [
          'O teu passaporte e uma fotografia',
          'Uma carta do teu patrão e o número de telefone',
          'O comprovativo de voo e o número do hotel',
        ],
        hint: 'NIF é o número de contribuinte português — toda a gente precisa de um.',
        explanation:
          'O "comprovativo de morada" é um documento que prova onde resides (pode ser um contrato de arrendamento ou uma fatura de serviços). O NIF (Número de Identificação Fiscal) é o número de contribuinte, essencial para qualquer procedimento oficial em Portugal. É um dos primeiros documentos que qualquer imigrante deve tratar ao chegar a Portugal.',
        timer_seconds: 15,
        points_value: 3,
        euros_value: 0,
        tags: ['burocracia', 'documentos', 'AIMA', 'NIF', 'cultura'],
      },
    ],
    reward: {
      description:
        'Sucesso! O teu português formal impressionou o funcionário e o processo foi aprovado rapidamente. Avanças 3 casas e ficas mais perto da cidadania!',
      advanceTiles: 3,
      milestoneProgress: 'alma_portuguesa',
      skillPoints: { gramatica: 2, cultura: 1 },
    },
    penalty: {
      description:
        'O teu formulário tinha erros e o processo foi adiado. Perdes 2 rondas enquanto corriges a documentação.',
      skipTurns: 2,
    },
  },
];

export default lifeEvents;

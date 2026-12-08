export const SAMPLE_QUESTIONS = [
  {
    id: 'sus',
    area: 'Legislação SUS',
    banca: 'Estilo EBSERH · Saúde Pública',
    enunciado:
      'De acordo com a Lei nº 8.080/1990, qual princípio doutrinário do SUS assegura o acesso às ações e serviços de saúde a todos os cidadãos, sem discriminação?',
    alternativas: [
      'Equidade',
      'Universalidade',
      'Descentralização',
      'Participação da comunidade',
    ],
    correta: 1,
    explicacao:
      'A Universalidade garante o acesso de todas as pessoas às ações e serviços de saúde. Equidade trata da redução de desigualdades; Descentralização e Participação são princípios organizativos.',
  },
  {
    id: 'anatomia',
    area: 'Anatomia',
    banca: 'Estilo Residência · Clínica',
    enunciado:
      'Na circulação pulmonar (pequena circulação), qual câmara cardíaca ejeta sangue venoso em direção aos pulmões pelo tronco pulmonar?',
    alternativas: [
      'Átrio direito',
      'Átrio esquerdo',
      'Ventrículo direito',
      'Ventrículo esquerdo',
    ],
    correta: 2,
    explicacao:
      'O ventrículo direito impulsiona o sangue pobre em oxigênio pelo tronco e artérias pulmonares até os pulmões, onde ocorre a hematose.',
  },
  {
    id: 'farmacologia',
    area: 'Farmacologia',
    banca: 'Estilo Concurso · Terapêutica',
    enunciado:
      'Qual via de administração evita o efeito de primeira passagem hepática e proporciona biodisponibilidade imediata de 100%?',
    alternativas: [
      'Via oral',
      'Via retal',
      'Via intramuscular',
      'Via intravenosa',
    ],
    correta: 3,
    explicacao:
      'Pela via intravenosa, o fármaco alcança diretamente a circulação sistêmica, sem etapa de absorção gastrintestinal nem metabolismo hepático pré-sistêmico.',
  },
];

export const AREA_CATEGORIES = [
  { id: 'todas', label: 'Todas as áreas' },
  { id: 'sus', label: 'SUS & Saúde Pública' },
  { id: 'clinica', label: 'Enfermagem & Clínica' },
  { id: 'farmaco', label: 'Farmacologia & Bio' },
];

export const HEALTH_AREAS = [
  {
    id: 'legislacao-sus',
    categoria: 'sus',
    titulo: 'Legislação do SUS',
    resumo: 'Leis 8.080/90 e 8.142/90, princípios, diretrizes, financiamento e controle social.',
    destaque: 'Presente em 95% das provas',
    peso: 'Peso Alto',
    topicos: [
      'Princípios doutrinários e organizativos do SUS',
      'Política Nacional de Atenção Básica (PNAB)',
      'Conselhos e Conferências de Saúde (Lei 8.142/90)',
      'Redes de Atenção à Saúde e Decreto 7.508/11',
    ],
    dica: 'Compare sempre o texto literal da Lei 8.080/90 com pegadinhas clássicas de banca que trocam "princípios" por "diretrizes".',
  },
  {
    id: 'anatomia-fisiologia',
    categoria: 'farmaco',
    titulo: 'Anatomia e Fisiologia',
    resumo: 'Sistemas cardiovascular, respiratório, neurológico e homeostase aplicados à prática clínica.',
    destaque: 'Base clínica essencial',
    peso: 'Peso Médio-Alto',
    topicos: [
      'Circulação pulmonar, sistêmica e débito cardíaco',
      'Mecânica ventilatória e trocas gasosas (hematose)',
      'Regulação renal e equilíbrio ácido-básico',
      'Neuroanatomia funcional e sinais vitais',
    ],
    dica: 'Relacione a estrutura anatômica com a alteração fisiopatológica cobrada em casos clínicos.',
  },
  {
    id: 'farmacologia-clinica',
    categoria: 'farmaco',
    titulo: 'Farmacologia Aplicada',
    resumo: 'Farmacocinética, farmacodinâmica, cálculo de dosagem, antimicrobianos e interações.',
    destaque: 'Alta incidência em editais',
    peso: 'Peso Alto',
    topicos: [
      'Biodisponibilidade, meia-vida e metabolismo hepático',
      'Anti-hipertensivos, diuréticos e drogas vasoativas',
      'Uso racional de antimicrobianos e resistência bacteriana',
      'Segurança na administração e cálculo de gotejamento',
    ],
    dica: 'Revise mecanismos de ação por classe terapêutica e os principais efeitos adversos monitorados na assistência.',
  },
  {
    id: 'enfermagem-clinica',
    categoria: 'clinica',
    titulo: 'Enfermagem & Cuidados Críticos',
    resumo: 'SAE, biossegurança, controle de infecção, curativos e assistência ao paciente grave.',
    destaque: 'Foco em casos clínicos',
    peso: 'Peso Alto',
    topicos: [
      'Sistematização da Assistência de Enfermagem (SAE)',
      'Precauções padrão, contato, gotículas e aerossóis',
      'Prevenção de IRAS e protocolos de segurança do paciente',
      'Monitorização hemodinâmica e suporte ventilatório',
    ],
    dica: 'Nas questões de SAE, diferencie com clareza histórico, diagnóstico, planejamento, implementação e avaliação.',
  },
  {
    id: 'urgencia-emergencia',
    categoria: 'clinica',
    titulo: 'Urgência e Emergência',
    resumo: 'Protocolos de RCP, classificação de risco, trauma, choque e atendimento pré-hospitalar.',
    destaque: 'Atualização constante',
    peso: 'Peso Alto',
    topicos: [
      'Suporte Básico e Avançado de Vida (BLS/ACLS)',
      'Protocolo XABCDE no atendimento ao politraumatizado',
      'Classificação de risco (Protocolo de Manchester)',
      'Manejo inicial de sepse, IAM e AVC',
    ],
    dica: 'Memorize sequências prioritárias de atendimento e valores de referência usados nas diretrizes atuais.',
  },
  {
    id: 'saude-coletiva',
    categoria: 'sus',
    titulo: 'Saúde Coletiva & Epidemiologia',
    resumo: 'Indicadores epidemiológicos, vigilância em saúde, imunizações e doenças de notificação.',
    destaque: 'Decisivo na nota final',
    peso: 'Peso Médio',
    topicos: [
      'Coeficientes de incidência, prevalência e letalidade',
      'Calendário Nacional de Vacinação e rede de frio',
      'Vigilância epidemiológica e notificação compulsória',
      'Estratégia Saúde da Família e atenção integral',
    ],
    dica: 'Treine interpretação rápida de fórmulas epidemiológicas (incidência vs. prevalência) para ganhar pontos sem hesitar.',
  },
];

export const HOW_IT_WORKS_STEPS = [
  {
    numero: '01',
    titulo: 'Faça o simulado cronometrado',
    resumo: 'Questões inéditas e de bancas da saúde, com navegador de questões e controle de tempo real.',
    detalhe: 'Você vivencia o ritmo da prova sem distrações, marcando suas respostas e revisando pendências antes de finalizar.',
    meta: '1 simulado gratuito · Sem compromisso',
  },
  {
    numero: '02',
    titulo: 'Receba sua nota e diagnóstico',
    resumo: 'Correção imediata com percentual de acertos geral e gráfico comparativo por disciplina.',
    detalhe: 'Identifique exatamente quais temas sustentam sua nota e quais conteúdos estão derrubando sua pontuação.',
    meta: 'Resultado na hora · Visão por tema',
  },
  {
    numero: '03',
    titulo: 'Siga seu plano direcionado',
    resumo: 'Indicação automática de cursos e apostilas alinhados aos temas em que você precisa evoluir.',
    detalhe: 'Troque horas de estudo aleatório por trilhas objetivas focadas no que mais gera ganho de pontuação.',
    meta: 'Estudo inteligente · Foco no edital',
  },
];

export const DIFFERENTIALS = [
  {
    id: 'estrategia',
    titulo: 'Método orientado por diagnóstico',
    descricao: 'Em vez de revisar todo o edital às cegas, você parte dos dados reais do seu desempenho por tema.',
  },
  {
    id: 'saude',
    titulo: 'Conteúdo específico da área da saúde',
    descricao: 'Simulados estruturados para concursos, residências e seleções de Enfermagem, SUS, Farmácia e Clínica.',
  },
  {
    id: 'especialistas',
    titulo: 'Professores que vivem a prática',
    descricao: 'Questões e materiais elaborados por especialistas em saúde pública, assistência e bancas organizadoras.',
  },
  {
    id: 'usabilidade',
    titulo: 'Experiência limpa e sem atritos',
    descricao: 'Interface pensada para leitura confortável, alto contraste e foco total durante a resolução de provas.',
  },
];

export const FAQS = [
  {
    id: 'regra-gratuito',
    pergunta: 'Como funciona o simulado gratuito da PreparaPro?',
    resposta:
      'Cada usuário cadastrado tem direito a 1 simulado gratuito completo. Ao finalizar, o sistema registra sua tentativa e gera imediatamente a nota final e o diagnóstico por disciplina.',
  },
  {
    id: 'acesso-atual',
    pergunta: 'Quem pode acessar os simulados neste momento?',
    resposta:
      'A plataforma está em fase piloto de validação e, por enquanto, o login está liberado apenas para administradores. Em breve, abriremos o cadastro diretamente para estudantes e profissionais de saúde.',
  },
  {
    id: 'diagnostico-tema',
    pergunta: 'O que recebo após concluir o simulado?',
    resposta:
      'Você visualiza sua nota de 0 a 10, o total de acertos, uma barra de desempenho por tema (como Anatomia, Legislação SUS e Farmacologia) e recomendações personalizadas de cursos e apostilas.',
  },
  {
    id: 'materiais-pagos',
    pergunta: 'As apostilas e cursos fazem parte do teste gratuito?',
    resposta:
      'O simulado diagnóstico é 100% gratuito. Já os cursos e apostilas indicados ao final fazem parte das trilhas de aprofundamento para quem deseja acelerar a preparação nos pontos de melhoria.',
  },
];

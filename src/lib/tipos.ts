// Formato do plano gerado pelo motor (gerarMesociclo em src/prescricao.js).
// Mantenha alinhado com o motor: se o motor mudar a saída, mude aqui também.

export type Faixa = [number, number];

export type ExercicioBase = {
  ordem: number;
  id: string;
  nome: string;
  tipo: string;
  padrao_substituido: string | null;
  execucao: string;
  demo_muscleandstrength: string | null;
};

export type ItemAquecimento = ExercicioBase & {
  formato: 'tempo' | 'reps';
  series: number;
  reps: Faixa | null;
  tempo_s: Faixa | null;
  descanso_s: number;
};

export type ItemPrincipal = ExercicioBase & {
  regiao: 'inferior' | 'superior';
  ajuste_do_coach: boolean;
  series: number;
  reps: Faixa;
  rir: number;
  descanso_s: number;
  cadencia: string;
  carga_kg: number | null;
  orientacao_carga: string | null;
};

export type ItemCircuito = ExercicioBase & {
  formato: 'tempo' | 'reps';
  series: number; // rodadas
  tempo_s: Faixa | null;
  reps: Faixa | null;
  orientacao_carga: string | null;
};

export type Sessao = {
  id: string;
  nome: string;
  foco: 'inferior' | 'superior' | 'completo' | null;
  tipo_sessao: string | null;
  aquecimento: ItemAquecimento[];
  principal: ItemPrincipal[];
  circuito: {
    rodadas: number;
    descanso_entre_exercicios_s: number;
    pausa_entre_rodadas_s: Faixa;
    exercicios: ItemCircuito[];
  };
};

export type Semana = {
  semana: number;
  fase: string;
  descarga: boolean;
  sessoes: Sessao[];
};

export type ConteudoPlano = {
  id: string;
  perfil: { nome: string; objetivo: string; nivel: string; dias_semana: number };
  status: 'aguardando_aprovacao_coach' | 'aprovado';
  periodizacao: { tipo: string; descricao: string; duracao_semanas: number };
  semanas: Semana[];
  // Texto interno para o coach. visaoDoAluno (src/publicar.js) remove este campo antes de publicar.
  aviso: string;
};

export type PlanoAprovado = {
  id: string;
  perfil_id: string; // necessário para gravar o registro das séries (sessoes_realizadas.perfil_id)
  conteudo: ConteudoPlano;
  aprovado_em: string;
};

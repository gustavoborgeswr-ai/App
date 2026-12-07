import type { PlanoAprovado, Sessao } from './tipos';

// Regras de apresentação do app do aluno. Não mexem no plano: só leem e rotulam.

const OBJETIVOS: Record<string, string> = {
  saude: 'Saúde',
  hipertrofia: 'Hipertrofia',
  forca: 'Força',
  emagrecimento: 'Emagrecimento',
};

const NIVEIS: Record<string, string> = {
  iniciante: 'Iniciante',
  intermediario: 'Intermediário',
  avancado: 'Avançado',
};

const FOCOS: Record<string, string> = {
  inferior: 'Membros inferiores',
  superior: 'Membros superiores',
  completo: 'Corpo inteiro',
};

const capitalizar = (texto: string) => (texto ? texto.charAt(0).toUpperCase() + texto.slice(1) : texto);

export const rotuloObjetivo = (chave: string) => OBJETIVOS[chave] ?? capitalizar(chave);
export const rotuloNivel = (chave: string) => NIVEIS[chave] ?? capitalizar(chave);
export const rotuloFoco = (chave: string | null) => (chave ? (FOCOS[chave] ?? capitalizar(chave)) : null);

// Nome do aluno no cumprimento: só o primeiro nome.
export function primeiroNome(nome: string | undefined): string {
  return String(nome ?? '').trim().split(/\s+/)[0] ?? '';
}

export function saudacao(hora: number): string {
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// Todas as sessões do plano, na ordem das semanas.
export type SessaoNaSemana = { semana: number; descarga: boolean; sessao: Sessao };

export function sessoesDoPlano(plano: PlanoAprovado): SessaoNaSemana[] {
  return plano.conteudo.semanas.flatMap((s) =>
    s.sessoes.map((sessao) => ({ semana: s.semana, descarga: s.descarga, sessao })),
  );
}

// Número de exercícios que o aluno vai executar na sessão, nos três blocos.
export function totalExercicios(sessao: Sessao): number {
  return sessao.aquecimento.length + sessao.principal.length + sessao.circuito.exercicios.length;
}

// Ainda não há registro de conclusão: o "próximo" é a primeira sessão do plano mais recente.
export function proximaSessao(planos: PlanoAprovado[]): (SessaoNaSemana & { planoId: string }) | null {
  const plano = planos[0];
  if (!plano) return null;
  const primeira = sessoesDoPlano(plano)[0];
  return primeira ? { ...primeira, planoId: plano.id } : null;
}

// Data em formato brasileiro, sem depender de Intl (que varia entre navegadores e o Hermes).
export function dataBr(iso: string): string {
  const [ano, mes, dia] = iso.slice(0, 10).split('-');
  return ano && mes && dia ? `${dia}/${mes}/${ano}` : '';
}

// Hora no formato hh:mm, no fuso do aparelho.
export function horaBr(iso: string): string {
  const d = new Date(iso);
  const duas = (n: number) => String(n).padStart(2, '0');
  return `${duas(d.getHours())}:${duas(d.getMinutes())}`;
}

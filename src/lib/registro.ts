import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useSyncExternalStore } from 'react';
import { supabase } from './supabase';

// Registro das séries. O aluno anota durante o treino; cada alteração vai para o aparelho na hora
// e entra na fila de envio. Só sai da fila quando o servidor confirma essa versão exata.
// Sem conexão, nada se perde: o registro fica no aparelho até o próximo envio bem-sucedido.

export type Bloco = 'aquecimento' | 'principal' | 'circuito'; // mesmos valores do check de series_registradas.bloco
export type CampoSerie = 'cargaKg' | 'reps' | 'tempoS' | 'rir' | 'dorEva';

type Sincronizavel = { versao: number; enviadaVersao: number };

export type SessaoRegistrada = Sincronizavel & {
  id: string;
  perfilId: string;
  planoId: string;
  semana: number;
  sessaoId: string;
  iniciadaEm: string;
  concluidaEm: string | null;
};

export type SerieRegistrada = Sincronizavel & {
  id: string;
  sessaoRealizadaId: string;
  bloco: Bloco;
  exercicioId: string;
  ordem: number;
  serie: number;
  cargaKg: number | null;
  reps: number | null;
  tempoS: number | null;
  rir: number | null;
  dorEva: number | null;
  registradoEm: string;
};

// Onde o aluno está: plano, semana e sessão. A chave local da sessão sai daqui.
export type Posicao = { perfilId: string; planoId: string; semana: number; sessaoId: string };
// Qual série dentro da sessão.
export type Lugar = { bloco: Bloco; exercicioId: string; ordem: number; serie: number };

export type Estado = {
  perfilId: string;
  sessoes: Record<string, SessaoRegistrada>;
  series: Record<string, SerieRegistrada>;
};

export type Instantanea = {
  estado: Estado | null;
  aparelhoOk: boolean; // false se o aparelho recusou a gravação local
  enviando: boolean;
  erroEnvio: string | null;
};

export type ResultadoEnvio = { ok: boolean; pendentes: number; erro: string | null };

const CHAVE_BASE = 'borges.registro.v1';

let instantanea: Instantanea = { estado: null, aparelhoOk: true, enviando: false, erroEnvio: null };
let carregamento: Promise<void> | null = null;
let carregadoPara: string | null = null;
let gravacao: Promise<void> = Promise.resolve();
let envioEmCurso: Promise<ResultadoEnvio> | null = null;
let envioAgendado: ReturnType<typeof setTimeout> | null = null;
const ouvintes = new Set<() => void>();

const agora = () => new Date().toISOString();

function publicar(parcial: Partial<Instantanea>) {
  instantanea = { ...instantanea, ...parcial };
  ouvintes.forEach((avisar) => avisar());
}

function vazio(perfilId: string): Estado {
  return { perfilId, sessoes: {}, series: {} };
}

function chaveDoAparelho(perfilId: string) {
  return `${CHAVE_BASE}.${perfilId}`;
}

// Toda alteração passa aqui: atualiza a tela, grava no aparelho e, se for do aluno, agenda o envio.
// A confirmação do servidor não agenda outro envio (senão repetiria para sempre).
function alterarEstado(fn: (e: Estado) => Estado, agendar = true) {
  const atual = instantanea.estado;
  if (!atual) return;
  const novo = fn(atual);
  if (novo === atual) return;
  publicar({ estado: novo });
  gravar();
  if (agendar) agendarEnvio();
}

// Gravações entram em fila: a última a sair é sempre a versão mais nova.
function gravar() {
  const estado = instantanea.estado;
  if (!estado) return;
  const chave = chaveDoAparelho(estado.perfilId);
  gravacao = gravacao
    .then(() => AsyncStorage.setItem(chave, JSON.stringify(estado)))
    .then(() => {
      if (!instantanea.aparelhoOk) publicar({ aparelhoOk: true });
    })
    .catch(() => publicar({ aparelhoOk: false }));
}

async function lerDoAparelho(perfilId: string): Promise<{ estado: Estado; aparelhoOk: boolean }> {
  const chave = chaveDoAparelho(perfilId);
  try {
    const bruto = await AsyncStorage.getItem(chave);
    if (!bruto) return { estado: vazio(perfilId), aparelhoOk: true };
    try {
      const lido = JSON.parse(bruto) as Estado;
      if (lido && typeof lido.sessoes === 'object' && typeof lido.series === 'object') {
        return { estado: { ...lido, perfilId }, aparelhoOk: true };
      }
      throw new Error('formato desconhecido');
    } catch {
      // Conteúdo ilegível: guarda uma cópia ao lado e começa limpo, sem apagar o que estava lá.
      await AsyncStorage.setItem(`${chave}.ilegivel.${Date.now()}`, bruto);
      return { estado: vazio(perfilId), aparelhoOk: true };
    }
  } catch {
    return { estado: vazio(perfilId), aparelhoOk: false };
  }
}

// Carrega o registro do aluno deste aparelho. Chamado ao abrir uma tela que usa o registro.
export function abrirRegistro(perfilId: string): Promise<void> {
  if (carregadoPara === perfilId && carregamento) return carregamento;
  carregadoPara = perfilId;
  // Outro aluno neste aparelho: o registro anterior sai da memória (continua salvo no aparelho).
  if (instantanea.estado && instantanea.estado.perfilId !== perfilId) publicar({ estado: null });
  carregamento = lerDoAparelho(perfilId).then(({ estado, aparelhoOk }) => {
    if (carregadoPara !== perfilId) return; // outro aluno abriu depois
    publicar({ estado, aparelhoOk, erroEnvio: null });
  });
  return carregamento;
}

function assinar(avisar: () => void) {
  ouvintes.add(avisar);
  return () => {
    ouvintes.delete(avisar);
  };
}

// Hook para as telas: devolve o registro do aluno, ou null enquanto não há perfil ou ainda carrega.
export function useRegistro(perfilId: string | null): Instantanea & { estado: Estado | null } {
  useEffect(() => {
    if (perfilId) void abrirRegistro(perfilId);
  }, [perfilId]);
  const snap = useSyncExternalStore(assinar, () => instantanea, () => instantanea);
  const estado = perfilId && snap.estado?.perfilId === perfilId ? snap.estado : null;
  return { ...snap, estado };
}

export function chaveSessao(p: Pick<Posicao, 'planoId' | 'semana' | 'sessaoId'>): string {
  return `${p.planoId}|${p.semana}|${p.sessaoId}`;
}

function chaveSerie(chaveDaSessao: string, l: Lugar): string {
  return `${chaveDaSessao}|${l.bloco}|${l.exercicioId}|${l.ordem}|${l.serie}`;
}

export function sessaoRegistrada(estado: Estado | null, p: Posicao): SessaoRegistrada | undefined {
  return estado?.sessoes[chaveSessao(p)];
}

export function serieRegistrada(estado: Estado | null, p: Posicao, l: Lugar): SerieRegistrada | undefined {
  const sessao = sessaoRegistrada(estado, p);
  if (!estado || !sessao) return undefined;
  return estado.series[chaveSerie(chaveSessao(p), l)];
}

// Quantos registros ainda não foram confirmados pelo servidor (sessões e séries).
export function contarPendentes(estado: Estado | null): number {
  if (!estado) return 0;
  return [...Object.values(estado.sessoes), ...Object.values(estado.series)].filter(
    (r) => r.versao > r.enviadaVersao,
  ).length;
}

function novoId(): string {
  const cripto = (globalThis as { crypto?: { randomUUID?: () => string } }).crypto;
  if (cripto?.randomUUID) return cripto.randomUUID();
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = (Math.random() * 16) | 0;
    return (ch === 'x' ? r : (r & 0x3) | 0x8).toString(16);
  });
}

// Garante a sessão realizada: é criada na primeira série preenchida ou ao concluir.
function comSessao(e: Estado, p: Posicao): { e: Estado; sessao: SessaoRegistrada } {
  const chave = chaveSessao(p);
  const existente = e.sessoes[chave];
  if (existente) return { e, sessao: existente };
  const nova: SessaoRegistrada = {
    id: novoId(),
    perfilId: p.perfilId,
    planoId: p.planoId,
    semana: p.semana,
    sessaoId: p.sessaoId,
    iniciadaEm: agora(),
    concluidaEm: null,
    versao: 1,
    enviadaVersao: 0,
  };
  return { e: { ...e, sessoes: { ...e.sessoes, [chave]: nova } }, sessao: nova };
}

// Grava um campo da série (carga, reps, tempo, RIR ou dor). Os outros campos não mudam.
export function atualizarCampo(p: Posicao, l: Lugar, campo: CampoSerie, valor: number | null): void {
  alterarEstado((e0) => {
    const atual = e0.series[chaveSerie(chaveSessao(p), l)];
    if (!atual && valor === null) return e0; // nada a gravar
    if (atual && atual[campo] === valor) return e0;

    const { e, sessao } = comSessao(e0, p);
    const chave = chaveSerie(chaveSessao(p), l);
    const base: SerieRegistrada = atual ?? {
      id: novoId(),
      sessaoRealizadaId: sessao.id,
      bloco: l.bloco,
      exercicioId: l.exercicioId,
      ordem: l.ordem,
      serie: l.serie,
      cargaKg: null,
      reps: null,
      tempoS: null,
      rir: null,
      dorEva: null,
      registradoEm: agora(),
      versao: 0,
      enviadaVersao: 0,
    };
    const nova: SerieRegistrada = { ...base, [campo]: valor, registradoEm: agora(), versao: base.versao + 1 };
    return { ...e, series: { ...e.series, [chave]: nova } };
  });
}

// Marca a sessão como concluída. Pode ser corrigida depois, por série.
export function concluirSessao(p: Posicao): void {
  alterarEstado((e0) => {
    const { e, sessao } = comSessao(e0, p);
    if (sessao.concluidaEm) return e;
    const concluida: SessaoRegistrada = { ...sessao, concluidaEm: agora(), versao: sessao.versao + 1 };
    return { ...e, sessoes: { ...e.sessoes, [chaveSessao(p)]: concluida } };
  });
}

// Lê o texto digitado no campo. Vírgula ou ponto aceitos; vazio significa "ainda não anotado".
const REGRAS: Record<CampoSerie, { min: number; max: number; inteiro: boolean; erro: string }> = {
  cargaKg: { min: 0, max: 500, inteiro: false, erro: 'Use de 0 a 500 kg, com até uma casa decimal.' },
  reps: { min: 0, max: 500, inteiro: true, erro: 'Use um número inteiro de 0 a 500.' },
  tempoS: { min: 0, max: 3600, inteiro: true, erro: 'Use segundos, de 0 a 3600.' },
  rir: { min: 0, max: 10, inteiro: true, erro: 'Use um número de 0 a 10.' },
  dorEva: { min: 0, max: 10, inteiro: true, erro: 'Use um número de 0 a 10.' },
};

export type Leitura = { valor: number | null; erro: string | null };

export function lerValor(campo: CampoSerie, texto: string): Leitura {
  const regra = REGRAS[campo];
  const limpo = texto.trim().replace(',', '.');
  if (limpo === '') return { valor: null, erro: null };
  if (!/^\d+([.]\d*)?$/.test(limpo)) return { valor: null, erro: regra.erro };
  const casas = limpo.split('.')[1]?.length ?? 0;
  const n = Number(limpo);
  if (regra.inteiro && !Number.isInteger(n)) return { valor: null, erro: regra.erro };
  if (!regra.inteiro && casas > 1) return { valor: null, erro: regra.erro };
  if (n < regra.min || n > regra.max) return { valor: null, erro: regra.erro };
  return { valor: n, erro: null };
}

// Texto para mostrar no campo, com vírgula decimal (padrão brasileiro).
export function formatarValor(campo: CampoSerie, valor: number | null | undefined): string {
  if (valor === null || valor === undefined) return '';
  return campo === 'cargaKg' ? String(valor).replace('.', ',') : String(valor);
}

// ---------- Envio ao Supabase ----------

function mensagemDeEnvio(erro: unknown): string {
  const codigo = (erro as { code?: string } | null)?.code;
  if (codigo === '42501') return 'O servidor não aceitou estes dados. Fale com seu coach.';
  return 'Sem conexão ou servidor indisponível. Os dados continuam salvos neste aparelho.';
}

function marcarEnviadas<T extends { id: string } & Sincronizavel>(
  registros: Record<string, T>,
  enviadas: Map<string, number>,
): Record<string, T> {
  let mudou = false;
  const novo: Record<string, T> = {};
  for (const [chave, r] of Object.entries(registros)) {
    const versaoEnviada = enviadas.get(r.id);
    if (versaoEnviada !== undefined && r.enviadaVersao < versaoEnviada) {
      novo[chave] = { ...r, enviadaVersao: versaoEnviada };
      mudou = true;
    } else {
      novo[chave] = r;
    }
  }
  return mudou ? novo : registros;
}

function confirmar(tabela: 'sessoes' | 'series', enviadas: { id: string; versao: number }[]) {
  const mapa = new Map(enviadas.map((r) => [r.id, r.versao]));
  alterarEstado(
    (e) =>
      tabela === 'sessoes'
        ? { ...e, sessoes: marcarEnviadas(e.sessoes, mapa) }
        : { ...e, series: marcarEnviadas(e.series, mapa) },
    false,
  );
}

async function executarEnvio(): Promise<ResultadoEnvio> {
  if (carregamento) await carregamento;
  const inicial = instantanea.estado;
  if (!inicial || contarPendentes(inicial) === 0) {
    return { ok: true, pendentes: 0, erro: null };
  }

  publicar({ enviando: true, erroEnvio: null });
  try {
    // Sessões primeiro: as séries apontam para elas.
    const sessoes = Object.values(inicial.sessoes).filter((s) => s.versao > s.enviadaVersao);
    if (sessoes.length > 0) {
      const { error } = await supabase.from('sessoes_realizadas').upsert(
        sessoes.map((s) => ({
          id: s.id,
          plano_id: s.planoId,
          perfil_id: s.perfilId,
          semana: s.semana,
          sessao_id: s.sessaoId,
          iniciada_em: s.iniciadaEm,
          concluida_em: s.concluidaEm,
        })),
      );
      if (error) throw error;
      confirmar('sessoes', sessoes.map((s) => ({ id: s.id, versao: s.versao })));
    }

    const series = Object.values(inicial.series).filter((r) => r.versao > r.enviadaVersao);
    if (series.length > 0) {
      const { error } = await supabase.from('series_registradas').upsert(
        series.map((r) => ({
          id: r.id,
          sessao_realizada_id: r.sessaoRealizadaId,
          bloco: r.bloco,
          exercicio_id: r.exercicioId,
          ordem: r.ordem,
          serie: r.serie,
          carga_kg: r.cargaKg,
          reps: r.reps,
          tempo_s: r.tempoS,
          rir: r.rir,
          dor_eva: r.dorEva,
          registrado_em: r.registradoEm,
        })),
      );
      if (error) throw error;
      confirmar('series', series.map((r) => ({ id: r.id, versao: r.versao })));
    }

    const pendentes = contarPendentes(instantanea.estado);
    publicar({ enviando: false, erroEnvio: null });
    return { ok: true, pendentes, erro: null };
  } catch (erro) {
    const mensagem = mensagemDeEnvio(erro);
    publicar({ enviando: false, erroEnvio: mensagem });
    return { ok: false, pendentes: contarPendentes(instantanea.estado), erro: mensagem };
  }
}

// Envia o que estiver pendente. Chamadas simultâneas reaproveitam o envio em curso.
export function sincronizar(): Promise<ResultadoEnvio> {
  if (!envioEmCurso) {
    const promessa = executarEnvio();
    envioEmCurso = promessa;
    void promessa.finally(() => {
      if (envioEmCurso === promessa) envioEmCurso = null;
    });
  }
  return envioEmCurso;
}

// Depois de uma alteração, espera o aluno parar de digitar e então envia.
function agendarEnvio(atrasoMs = 1500) {
  if (envioAgendado) clearTimeout(envioAgendado);
  envioAgendado = setTimeout(() => {
    envioAgendado = null;
    void sincronizar();
  }, atrasoMs);
}

// Quando a conexão volta (navegador), tenta enviar de novo. Devolve a função que desliga o ouvinte.
export function ouvirConexao(): () => void {
  const janela = (globalThis as { window?: { addEventListener?: (t: string, f: () => void) => void; removeEventListener?: (t: string, f: () => void) => void } }).window;
  if (!janela?.addEventListener || !janela.removeEventListener) return () => {};
  const aoVoltar = () => void sincronizar();
  janela.addEventListener('online', aoVoltar);
  return () => janela.removeEventListener?.('online', aoVoltar);
}

import type { Faixa, ItemAquecimento, ItemCircuito, ItemPrincipal } from './tipos';

const faixa = ([min, max]: Faixa) => `${min}-${max}`;

// Dose de exercício por tempo ou por repetições, no formato que o aluno lê na tela.
export function doseAquecimento(item: ItemAquecimento): string {
  if (item.formato === 'tempo' && item.tempo_s) return `${item.series} x ${faixa(item.tempo_s)} s`;
  if (item.reps) return `${item.series} x ${faixa(item.reps)} reps`;
  return `${item.series} séries`;
}

export function doseCircuito(item: ItemCircuito): string {
  if (item.formato === 'tempo' && item.tempo_s) return `${faixa(item.tempo_s)} s`;
  if (item.reps) return `${faixa(item.reps)} reps`;
  return '';
}

export function cargaPrincipal(item: ItemPrincipal): string {
  return item.carga_kg !== null ? `${item.carga_kg} kg` : 'carga na 1ª série';
}

// Circuito: tempo de trabalho e pausa entre rodadas, para o cronômetro do app.
export function pausaRodadas(pausa: Faixa): string {
  return `${faixa(pausa)} s`;
}

import type { TextStyle, ViewStyle } from 'react-native';

// Design system BMC (prompt 02, seções 2 e 12). Modo claro fixo.
// Cores: códigos dos arquivos oficiais da marca (lima #B2C244, laranja #FE6E02, preto, cinza #F5F5F5, branco).
// O prompt sugeria valores aproximados (#F6F3EC, #FF6A00, #B5C44A); os oficiais têm prioridade. Confirmar o laranja.
// Laranja: só ação primária e identidade. Lima: progresso. Cada estado (alerta, aviso) tem cor própria.
// Os pares "Suave" e "Texto" existem porque o laranja e o lima puros não têm contraste suficiente como texto.
export const cores = {
  fundo: '#F5F5F5',
  superficie: '#FFFFFF',
  texto: '#000000',
  textoSecundario: '#3D3D3D',
  textoSuave: '#666666',
  linha: '#DADADA',

  laranja: '#FE6E02',
  laranjaSuave: '#FFF0E5',
  laranjaTexto: '#A34400',

  lima: '#B2C244',
  limaSuave: '#F0F4D6',
  limaTexto: '#4D5A0B',

  alerta: '#A8362A',
  alertaSuave: '#F8E6E3',

  aviso: '#8A5A00',
  avisoSuave: '#FBF0D9',

  neutroSuave: '#ECECEC',
} as const;

export const espaco = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;

export const raio = { sm: 8, md: 12, lg: 16, pilula: 999 } as const;

// Tipografia do sistema. Os números usam algarismos tabulares para alinhar métricas.
// Archivo e Inter ainda não estão carregadas: a fonte do sistema é usada até a fase de fontes.
export const tipo: Record<'titulo' | 'secao' | 'corpo' | 'rotulo' | 'numero', TextStyle> = {
  titulo: { fontSize: 28, lineHeight: 34, fontWeight: '700', color: cores.texto },
  secao: { fontSize: 18, lineHeight: 24, fontWeight: '700', color: cores.texto },
  corpo: { fontSize: 15, lineHeight: 22, color: cores.textoSecundario },
  rotulo: { fontSize: 13, lineHeight: 18, fontWeight: '600', color: cores.textoSuave },
  numero: { fontSize: 18, lineHeight: 24, fontWeight: '700', color: cores.texto, fontVariant: ['tabular-nums'] },
};

// Duração das transições, em ms (prompt 02, seção 11): microinterações 120 a 200; componentes 180 a 300.
export const movimento = { micro: 150, componente: 250 } as const;

export const sombra: ViewStyle = {
  shadowColor: '#000000',
  shadowOpacity: 0.05,
  shadowRadius: 6,
  shadowOffset: { width: 0, height: 1 },
  elevation: 1,
};

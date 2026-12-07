import { StyleSheet, Text } from 'react-native';
import { cores, espaco, raio } from '../lib/tema';

// Cada tom tem um significado: o lima não serve para qualquer estado positivo (prompt 02, seção 2.2).
export type TomEtiqueta = 'neutro' | 'lima' | 'laranja' | 'aviso' | 'alerta';

const tons: Record<TomEtiqueta, { fundo: string; texto: string }> = {
  neutro: { fundo: cores.neutroSuave, texto: cores.textoSecundario },
  lima: { fundo: cores.limaSuave, texto: cores.limaTexto },
  laranja: { fundo: cores.laranjaSuave, texto: cores.laranjaTexto },
  aviso: { fundo: cores.avisoSuave, texto: cores.aviso },
  alerta: { fundo: cores.alertaSuave, texto: cores.alerta },
};

type Props = { texto: string; tom?: TomEtiqueta };

export function Etiqueta({ texto, tom = 'neutro' }: Props) {
  return (
    <Text style={[styles.base, { backgroundColor: tons[tom].fundo, color: tons[tom].texto }]}>{texto}</Text>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    overflow: 'hidden',
    borderRadius: raio.pilula,
    paddingHorizontal: espaco.sm + 2,
    paddingVertical: 3,
    fontSize: 12,
    lineHeight: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});

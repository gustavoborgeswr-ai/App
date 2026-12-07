import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Etiqueta, type TomEtiqueta } from './Etiqueta';
import { cores, espaco, tipo } from '../lib/tema';

// Os três blocos do método (prompt 02, seção 6.3). Cada um tem número, nome e cor próprios,
// para o aluno saber em que parte do treino está.
type Props = {
  numero: 1 | 2 | 3;
  nome: string;
  descricao: string;
  tom: TomEtiqueta;
  children: ReactNode;
};

export function BlocoSessao({ numero, nome, descricao, tom, children }: Props) {
  return (
    <View style={styles.bloco} accessibilityLabel={`Bloco ${numero}: ${nome}`}>
      <View style={[styles.faixa, { borderLeftColor: corDoTom[tom] }]}>
        <View style={styles.topo}>
          <Text style={[tipo.rotulo, styles.numero]}>BLOCO {String(numero).padStart(2, '0')}</Text>
          <Etiqueta texto={nome} tom={tom} />
        </View>
        <Text style={tipo.corpo}>{descricao}</Text>
      </View>
      <View style={styles.itens}>{children}</View>
    </View>
  );
}

const corDoTom: Record<TomEtiqueta, string> = {
  neutro: cores.linha,
  lima: cores.lima,
  laranja: cores.laranja,
  aviso: cores.aviso,
  alerta: cores.alerta,
};

const styles = StyleSheet.create({
  bloco: { gap: espaco.md },
  faixa: {
    borderLeftWidth: 4,
    paddingLeft: espaco.md,
    gap: espaco.xs,
  },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco.sm },
  numero: { letterSpacing: 0.8 },
  itens: { gap: espaco.md },
});

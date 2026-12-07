import type { ReactNode } from 'react';
import { Linking, StyleSheet, Text, View } from 'react-native';
import { Botao } from './Botao';
import { Cartao } from './Cartao';
import { Etiqueta, type TomEtiqueta } from './Etiqueta';
import { cores, espaco, raio, tipo } from '../lib/tema';

export type Parametro = { rotulo: string; valor: string };
export type Marcador = { texto: string; tom: TomEtiqueta };

type Props = {
  nome: string;
  parametros: Parametro[];
  marcadores?: Marcador[];
  orientacao?: string | null; // ex.: carga, cadência, execução
  execucao?: string;
  demo?: string | null; // link de demonstração; sem link, a tela avisa em vez de mostrar um botão vazio
  registro?: ReactNode; // linhas para anotar as séries deste exercício
};

// Exercício na sessão: nome em destaque, parâmetros em grade compacta, execução separada (prompt 02, seção 6.4).
export function ExercicioCard({ nome, parametros, marcadores = [], orientacao, execucao, demo, registro }: Props) {
  return (
    <Cartao>
      <Text style={tipo.secao}>{nome}</Text>

      {marcadores.length > 0 ? (
        <View style={styles.linha}>
          {marcadores.map((m) => (
            <Etiqueta key={m.texto} texto={m.texto} tom={m.tom} />
          ))}
        </View>
      ) : null}

      <View style={styles.grade}>
        {parametros.map((p) => (
          <View key={p.rotulo} style={styles.celula}>
            <Text style={tipo.rotulo}>{p.rotulo}</Text>
            <Text style={[tipo.numero, styles.valor]}>{p.valor}</Text>
          </View>
        ))}
      </View>

      {orientacao ? <Text style={[tipo.corpo, styles.orientacao]}>{orientacao}</Text> : null}
      {execucao ? <Text style={[tipo.corpo, styles.execucao]}>{execucao}</Text> : null}

      {registro ? <View style={styles.registro}>{registro}</View> : null}

      {demo ? (
        <Botao titulo="Ver demonstração" variante="texto" onPress={() => Linking.openURL(demo)} estilo={styles.alinhadoEsquerda} />
      ) : (
        <Text style={[tipo.rotulo, styles.semDemo]}>Demonstração ainda não disponível.</Text>
      )}
    </Cartao>
  );
}

const styles = StyleSheet.create({
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.xs },
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: espaco.sm, marginTop: espaco.xs },
  celula: {
    minWidth: '30%',
    flexGrow: 1,
    backgroundColor: cores.fundo,
    borderRadius: raio.sm,
    paddingVertical: espaco.sm,
    paddingHorizontal: espaco.md,
    gap: 2,
  },
  valor: { fontSize: 16, lineHeight: 22 },
  orientacao: { marginTop: espaco.xs },
  execucao: { color: cores.textoSuave, fontSize: 14, lineHeight: 20 },
  registro: { borderTopWidth: 1, borderTopColor: cores.linha, paddingTop: espaco.md, gap: espaco.md },
  semDemo: { marginTop: espaco.xs },
  alinhadoEsquerda: { alignSelf: 'flex-start', paddingHorizontal: 0 },
});

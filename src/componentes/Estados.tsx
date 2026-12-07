import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Botao } from './Botao';
import { cores, espaco, tipo } from '../lib/tema';

// Estados de tela: vazio, erro e carregamento. Toda tela passa por um destes quando não tem conteúdo.

type VazioProps = { titulo: string; texto: string };

export function EstadoVazio({ titulo, texto }: VazioProps) {
  return (
    <View style={styles.centro} accessibilityRole="summary">
      <Text style={[tipo.secao, styles.centralizado]}>{titulo}</Text>
      <Text style={[tipo.corpo, styles.centralizado]}>{texto}</Text>
    </View>
  );
}

type ErroProps = { mensagem: string; onTentar: () => void };

export function EstadoErro({ mensagem, onTentar }: ErroProps) {
  return (
    <View style={styles.centro} accessibilityRole="alert">
      <Text style={[tipo.corpo, styles.erro]}>{mensagem}</Text>
      <Botao titulo="Tentar de novo" variante="secundario" onPress={onTentar} estilo={styles.largura} />
    </View>
  );
}

export function Carregando() {
  return (
    <View style={styles.centro} accessibilityLabel="Carregando">
      <ActivityIndicator color={cores.texto} />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: espaco.xl, gap: espaco.md },
  centralizado: { textAlign: 'center' },
  erro: { color: cores.alerta, textAlign: 'center' },
  largura: { alignSelf: 'stretch' },
});

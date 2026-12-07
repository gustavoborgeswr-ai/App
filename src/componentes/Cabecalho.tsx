import { StyleSheet, Text, View } from 'react-native';
import { espaco, tipo } from '../lib/tema';

// Título de página: nome da tela, descrição curta e um rótulo opcional de seção (prompt 02, seção 3.2).
type Props = { titulo: string; descricao?: string; rotulo?: string };

export function Cabecalho({ titulo, descricao, rotulo }: Props) {
  return (
    <View style={styles.base}>
      {rotulo ? <Text style={[tipo.rotulo, styles.rotulo]}>{rotulo.toUpperCase()}</Text> : null}
      <Text style={tipo.titulo} accessibilityRole="header">
        {titulo}
      </Text>
      {descricao ? <Text style={tipo.corpo}>{descricao}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: { gap: espaco.xs },
  rotulo: { letterSpacing: 0.8 },
});

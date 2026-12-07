import { ActivityIndicator, Pressable, StyleSheet, Text, type ViewStyle } from 'react-native';
import { cores, espaco, raio, tipo } from '../lib/tema';

// Três níveis de ação (prompt 02, seção 13). Só a primária usa laranja.
export type VarianteBotao = 'primario' | 'secundario' | 'texto';

type Props = {
  titulo: string;
  onPress: () => void;
  variante?: VarianteBotao;
  desativado?: boolean;
  carregando?: boolean;
  estilo?: ViewStyle;
};

export function Botao({ titulo, onPress, variante = 'primario', desativado = false, carregando = false, estilo }: Props) {
  const inativo = desativado || carregando;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={titulo}
      accessibilityState={{ disabled: inativo, busy: carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        variantes[variante].fundo,
        pressed && !inativo && styles.pressionado,
        inativo && styles.inativo,
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={cores.texto} />
      ) : (
        <Text style={[styles.texto, variantes[variante].texto]}>{titulo}</Text>
      )}
    </Pressable>
  );
}

const variantes = {
  primario: {
    fundo: { backgroundColor: cores.laranja, borderWidth: 0 },
    texto: { color: cores.texto },
  },
  secundario: {
    fundo: { backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.linha },
    texto: { color: cores.texto },
  },
  texto: {
    fundo: { backgroundColor: 'transparent', borderWidth: 0, minHeight: 44, paddingHorizontal: espaco.sm },
    texto: { color: cores.laranjaTexto },
  },
} as const;

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    borderRadius: raio.md,
    paddingVertical: espaco.md,
    paddingHorizontal: espaco.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texto: { ...tipo.corpo, fontSize: 16, fontWeight: '600', lineHeight: 20 },
  pressionado: { opacity: 0.85 },
  inativo: { opacity: 0.5 },
});

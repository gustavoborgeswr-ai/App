import { useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import { cores, espaco, raio, tipo } from '../lib/tema';

// Campo com rótulo visível (não só placeholder) e borda laranja no foco, como feedback do campo ativo.
type Props = TextInputProps & { rotulo: string };

export function Campo({ rotulo, ...resto }: Props) {
  const [focado, setFocado] = useState(false);
  return (
    <View style={styles.base}>
      <Text style={[tipo.rotulo, { color: cores.textoSecundario }]}>{rotulo}</Text>
      <TextInput
        {...resto}
        accessibilityLabel={rotulo}
        placeholderTextColor={cores.textoSuave}
        onFocus={(e) => {
          setFocado(true);
          resto.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocado(false);
          resto.onBlur?.(e);
        }}
        style={[styles.entrada, focado && styles.focado]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  base: { gap: espaco.xs },
  entrada: {
    backgroundColor: cores.superficie,
    borderWidth: 1,
    borderColor: cores.linha,
    borderRadius: raio.md,
    paddingHorizontal: espaco.lg,
    paddingVertical: espaco.md,
    fontSize: 16,
    color: cores.texto,
    minHeight: 48,
  },
  focado: { borderColor: cores.laranja, borderWidth: 2 },
});

import type { ReactNode } from 'react';
import { Pressable, StyleSheet, View, type ViewStyle } from 'react-native';
import { cores, espaco, raio, sombra } from '../lib/tema';

type Props = {
  children: ReactNode;
  onPress?: () => void;
  rotulo?: string; // rótulo de acessibilidade quando o cartão é clicável
  destaque?: boolean; // borda laranja: usado para o próximo treino
  estilo?: ViewStyle;
};

// Superfície padrão: branco quente, borda discreta, sombra mínima (prompt 02, seção 11.2).
export function Cartao({ children, onPress, rotulo, destaque = false, estilo }: Props) {
  const base = [styles.cartao, destaque && styles.destaque, estilo];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      onPress={onPress}
      style={({ pressed }) => [...base, pressed && styles.pressionado]}
    >
      {children}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  cartao: {
    backgroundColor: cores.superficie,
    borderRadius: raio.lg,
    borderWidth: 1,
    borderColor: cores.linha,
    padding: espaco.lg,
    gap: espaco.sm,
    ...sombra,
  },
  destaque: { borderColor: cores.laranja, borderWidth: 2 },
  pressionado: { opacity: 0.9 },
});

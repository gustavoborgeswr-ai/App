import type { ReactNode } from 'react';
import { ScrollView, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { cores, espaco } from '../lib/tema';

// Página das abas: rolagem vertical, fundo do sistema e recuo abaixo da barra de status do celular.
// As abas não têm barra de título: o título fica no Cabecalho da própria página.
type Props = { children: ReactNode; estilo?: ViewStyle };

export function Pagina({ children, estilo }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ backgroundColor: cores.fundo }}
      contentContainerStyle={[{ gap: espaco.lg, paddingBottom: espaco.xxl, paddingHorizontal: espaco.lg }, estilo, { paddingTop: insets.top + espaco.lg }]}
    >
      {children}
    </ScrollView>
  );
}

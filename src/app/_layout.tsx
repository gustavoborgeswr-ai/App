import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { cores } from '../lib/tema';

export default function RootLayout() {
  // undefined = ainda carregando a sessão salva; null = sem login.
  const [sessao, setSessao] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => setSessao(data.session));
    const { data: assinatura } = supabase.auth.onAuthStateChange((_evento, nova) => {
      setSessao(nova);
    });
    return () => assinatura.subscription.unsubscribe();
  }, []);

  if (sessao === undefined) return null;

  const logado = sessao !== null;

  return (
    <Stack
      screenOptions={{
        headerTintColor: cores.texto,
        headerTitleStyle: { fontWeight: '700', color: cores.texto },
        headerStyle: { backgroundColor: cores.superficie },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: cores.fundo },
        headerBackButtonDisplayMode: 'minimal',
      }}
    >
      <Stack.Protected guard={!logado} redirectTo="/">
        <Stack.Screen name="login" options={{ headerShown: false }} />
      </Stack.Protected>

      <Stack.Protected guard={logado} redirectTo="/login">
        <Stack.Screen name="(abas)" options={{ headerShown: false }} />
        <Stack.Screen name="sessao/[plano]" options={{ title: 'Treino' }} />
      </Stack.Protected>
    </Stack>
  );
}

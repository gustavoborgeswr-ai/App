import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const chaveAnon = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !chaveAnon) {
  throw new Error(
    'Faltam EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY. Copie .env.example para .env e preencha.',
  );
}

// Na exportação para web, o Expo renderiza as telas no Node, sem janela. Ali não há sessão
// guardada, então o armazenamento não faz nada. No navegador e no celular, funciona normal.
const temJanela = typeof window !== 'undefined';
const armazenamento = {
  getItem: (chave: string) => (temJanela ? AsyncStorage.getItem(chave) : Promise.resolve(null)),
  setItem: (chave: string, valor: string) => (temJanela ? AsyncStorage.setItem(chave, valor) : Promise.resolve()),
  removeItem: (chave: string) => (temJanela ? AsyncStorage.removeItem(chave) : Promise.resolve()),
};

// A chave anon é pública por desenho. A segurança dos dados vem das regras de acesso (RLS).
export const supabase = createClient(url, chaveAnon, {
  auth: {
    storage: armazenamento,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

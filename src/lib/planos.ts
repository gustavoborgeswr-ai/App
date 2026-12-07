import { supabase } from './supabase';
import type { PlanoAprovado } from './tipos';

// A RLS já limita a consulta: o aluno só recebe planos aprovados do próprio perfil.
// O filtro abaixo é só para deixar a intenção explícita.
export async function listarPlanosAprovados(): Promise<PlanoAprovado[]> {
  const { data, error } = await supabase
    .from('planos')
    .select('id, perfil_id, conteudo, aprovado_em')
    .eq('status', 'aprovado')
    .order('aprovado_em', { ascending: false });

  if (error) throw error;
  return (data ?? []) as PlanoAprovado[];
}

export async function buscarPlano(id: string): Promise<PlanoAprovado | null> {
  const { data, error } = await supabase
    .from('planos')
    .select('id, perfil_id, conteudo, aprovado_em')
    .eq('id', id)
    .eq('status', 'aprovado')
    .maybeSingle();

  if (error) throw error;
  return (data ?? null) as PlanoAprovado | null;
}

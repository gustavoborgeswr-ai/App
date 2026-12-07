import { StyleSheet, Text, View } from 'react-native';
import { Botao } from '../../componentes/Botao';
import { Cabecalho } from '../../componentes/Cabecalho';
import { Pagina } from '../../componentes/Pagina';
import { Cartao } from '../../componentes/Cartao';
import { Carregando, EstadoErro, EstadoVazio } from '../../componentes/Estados';
import { cores, espaco, tipo } from '../../lib/tema';
import { supabase } from '../../lib/supabase';
import { useTreinos } from '../../lib/useTreinos';
import { dataBr, rotuloNivel, rotuloObjetivo } from '../../lib/visao';

// Perfil: quem é o aluno no plano atual e a saída da conta. Dados sensíveis de saúde não aparecem aqui.
export default function Perfil() {
  const { planos, erro, carregando, tentar } = useTreinos();

  if (carregando) return <Carregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentar={tentar} />;

  const plano = planos?.[0];

  return (
    <Pagina estilo={styles.conteudo}>
      <Cabecalho titulo="Perfil" descricao="Seus dados no acompanhamento." />

      {plano ? (
        <Cartao>
          <Text style={tipo.secao}>{plano.conteudo.perfil.nome}</Text>
          <View style={styles.linhas}>
            <Linha rotulo="Objetivo" valor={rotuloObjetivo(plano.conteudo.perfil.objetivo)} />
            <Linha rotulo="Nível" valor={rotuloNivel(plano.conteudo.perfil.nivel)} />
            <Linha rotulo="Dias por semana" valor={String(plano.conteudo.perfil.dias_semana)} />
            {plano.aprovado_em ? <Linha rotulo="Plano liberado em" valor={dataBr(plano.aprovado_em)} /> : null}
          </View>
        </Cartao>
      ) : (
        <EstadoVazio titulo="Sem plano liberado" texto="Seus dados aparecem aqui quando o coach liberar um plano." />
      )}

      <Botao
        titulo="Sair da conta"
        variante="secundario"
        onPress={() => {
          void supabase.auth.signOut();
        }}
      />
    </Pagina>
  );
}

function Linha({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.linha}>
      <Text style={tipo.rotulo}>{rotulo}</Text>
      <Text style={[tipo.corpo, styles.valor]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.lg, backgroundColor: cores.fundo },
  linhas: { gap: espaco.md, marginTop: espaco.xs },
  linha: { gap: 2 },
  valor: { color: cores.texto, fontWeight: '600' },
});

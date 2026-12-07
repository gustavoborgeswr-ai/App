import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Cabecalho } from '../../componentes/Cabecalho';
import { Pagina } from '../../componentes/Pagina';
import { Cartao } from '../../componentes/Cartao';
import { Etiqueta } from '../../componentes/Etiqueta';
import { Carregando, EstadoErro, EstadoVazio } from '../../componentes/Estados';
import { cores, espaco, tipo } from '../../lib/tema';
import { useTreinos } from '../../lib/useTreinos';
import { dataBr, rotuloFoco, sessoesDoPlano, totalExercicios } from '../../lib/visao';

// Treinos: todas as semanas liberadas, em ordem. Cada sessão abre a tela de execução.
export default function Treinos() {
  const { planos, erro, carregando, tentar } = useTreinos();

  if (carregando) return <Carregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentar={tentar} />;

  const lista = planos ?? [];
  if (lista.length === 0) {
    return (
      <EstadoVazio
        titulo="Nenhum treino liberado"
        texto="Quando seu coach liberar um plano, as semanas e sessões aparecem aqui."
      />
    );
  }

  return (
    <Pagina estilo={styles.conteudo}>
      <Cabecalho titulo="Treinos" descricao="Todas as semanas liberadas pelo seu coach." />

      {lista.map((plano) => {
        const semanas = plano.conteudo.semanas;
        return (
          <View key={plano.id} style={styles.bloco}>
            {plano.aprovado_em ? (
              <Text style={tipo.rotulo}>Liberado em {dataBr(plano.aprovado_em)}</Text>
            ) : null}

            {semanas.map((semana) => (
              <View key={semana.semana} style={styles.bloco}>
                <View style={styles.cabecaSemana}>
                  <Text style={tipo.secao}>Semana {semana.semana}</Text>
                  {semana.descarga ? <Etiqueta texto="Descarga" tom="aviso" /> : null}
                </View>

                {semana.sessoes.map((sessao) => (
                  <Cartao
                    key={sessao.id}
                    rotulo={`Abrir ${sessao.nome}, semana ${semana.semana}`}
                    onPress={() =>
                      router.push({
                        pathname: '/sessao/[plano]',
                        params: { plano: plano.id, semana: String(semana.semana), sessao: sessao.id },
                      })
                    }
                  >
                    <Text style={tipo.secao}>{sessao.nome}</Text>
                    <Text style={tipo.corpo}>
                      {[rotuloFoco(sessao.foco), `${totalExercicios(sessao)} exercícios`].filter(Boolean).join(' · ')}
                    </Text>
                  </Cartao>
                ))}
              </View>
            ))}
            {sessoesDoPlano(plano).length === 0 ? (
              <Text style={tipo.corpo}>Este plano ainda não tem sessões.</Text>
            ) : null}
          </View>
        );
      })}
    </Pagina>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.xl, backgroundColor: cores.fundo },
  bloco: { gap: espaco.md },
  cabecaSemana: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: espaco.sm },
});

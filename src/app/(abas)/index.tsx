import { useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Botao } from '../../componentes/Botao';
import { Cabecalho } from '../../componentes/Cabecalho';
import { Pagina } from '../../componentes/Pagina';
import { Cartao } from '../../componentes/Cartao';
import { Etiqueta } from '../../componentes/Etiqueta';
import { Carregando, EstadoErro, EstadoVazio } from '../../componentes/Estados';
import { contarPendentes, sincronizar, useRegistro } from '../../lib/registro';
import { cores, espaco, tipo } from '../../lib/tema';
import { useTreinos } from '../../lib/useTreinos';
import {
  proximaSessao,
  primeiroNome,
  rotuloFoco,
  rotuloObjetivo,
  saudacao,
  sessoesDoPlano,
  totalExercicios,
} from '../../lib/visao';

// Início: o que fazer agora. Uma ação principal, poucas métricas, nada de dados que o aluno não usa.
export default function Inicio() {
  const { planos, erro, carregando, tentar } = useTreinos();

  // Séries que ficaram no aparelho sem envio: tenta mandar ao abrir o início e mostra o aviso.
  const perfilId = planos?.[0]?.perfil_id ?? null;
  const registro = useRegistro(perfilId);
  const pendentes = contarPendentes(registro.estado);
  useEffect(() => {
    if (perfilId) void sincronizar();
  }, [perfilId]);

  if (carregando) return <Carregando />;
  if (erro) return <EstadoErro mensagem={erro} onTentar={tentar} />;

  const lista = planos ?? [];
  const plano = lista[0];
  const proxima = proximaSessao(lista);

  if (!plano || !proxima) {
    return (
      <Pagina estilo={styles.conteudo}>
        <Cabecalho titulo={`${saudacao(new Date().getHours())}.`} descricao="Hoje é dia de evoluir." />
        <EstadoVazio
          titulo="Ainda não há treino liberado"
          texto="Seu coach libera o treino depois de revisar. Assim que estiver disponível, ele aparece aqui."
        />
      </Pagina>
    );
  }

  const seguintes = sessoesDoPlano(plano).slice(1, 4);
  const nome = primeiroNome(plano.conteudo.perfil.nome);
  const abrir = () =>
    router.push({
      pathname: '/sessao/[plano]',
      params: { plano: proxima.planoId, semana: String(proxima.semana), sessao: proxima.sessao.id },
    });

  return (
    <Pagina estilo={styles.conteudo}>
      <Cabecalho titulo={`${saudacao(new Date().getHours())}, ${nome}.`} descricao="Hoje é dia de evoluir." />

      {pendentes > 0 ? (
        <Cartao>
          <Etiqueta texto="Aguardando envio" tom="aviso" />
          <Text style={tipo.corpo}>
            {pendentes === 1 ? '1 registro de série ainda não foi enviado.' : `${pendentes} registros de séries ainda não foram enviados.`}{' '}
            O app tenta de novo ao abrir um treino ou quando a conexão voltar.
          </Text>
        </Cartao>
      ) : null}

      <Cartao destaque>
        <Etiqueta texto="Próximo treino" tom="laranja" />
        <Text style={tipo.titulo}>{proxima.sessao.nome}</Text>
        <Text style={tipo.corpo}>
          Semana {proxima.semana}
          {proxima.descarga ? ' · semana de descarga' : ''}
          {rotuloFoco(proxima.sessao.foco) ? ` · ${rotuloFoco(proxima.sessao.foco)}` : ''}
        </Text>
        <View style={styles.metricas}>
          <Metrica rotulo="Exercícios" valor={String(totalExercicios(proxima.sessao))} />
          <Metrica rotulo="Objetivo" valor={rotuloObjetivo(plano.conteudo.perfil.objetivo)} />
        </View>
        <Botao titulo="Abrir treino" onPress={abrir} estilo={styles.botaoCheio} />
      </Cartao>

      <Cartao>
        <Text style={tipo.secao}>Seu plano</Text>
        <View style={styles.metricas}>
          <Metrica rotulo="Semanas" valor={String(plano.conteudo.periodizacao.duracao_semanas)} />
          <Metrica rotulo="Dias por semana" valor={String(plano.conteudo.perfil.dias_semana)} />
        </View>
      </Cartao>

      {seguintes.length > 0 ? (
        <View style={styles.secao}>
          <Text style={tipo.secao}>Próximas sessões</Text>
          {seguintes.map((item) => (
            <Cartao
              key={`${item.semana}-${item.sessao.id}`}
              rotulo={`Abrir ${item.sessao.nome}, semana ${item.semana}`}
              onPress={() =>
                router.push({
                  pathname: '/sessao/[plano]',
                  params: { plano: proxima.planoId, semana: String(item.semana), sessao: item.sessao.id },
                })
              }
            >
              <Text style={tipo.rotulo}>Semana {item.semana}</Text>
              <Text style={tipo.secao}>{item.sessao.nome}</Text>
            </Cartao>
          ))}
        </View>
      ) : null}
    </Pagina>
  );
}

function Metrica({ rotulo, valor }: { rotulo: string; valor: string }) {
  return (
    <View style={styles.metrica}>
      <Text style={tipo.rotulo}>{rotulo}</Text>
      <Text style={[tipo.numero, styles.metricaValor]}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.lg, backgroundColor: cores.fundo },
  metricas: { flexDirection: 'row', gap: espaco.md, flexWrap: 'wrap' },
  metrica: { flexGrow: 1, minWidth: 120, backgroundColor: cores.fundo, borderRadius: 8, padding: espaco.md, gap: 2 },
  metricaValor: { fontSize: 18 },
  botaoCheio: { marginTop: espaco.xs },
  secao: { gap: espaco.sm },
});

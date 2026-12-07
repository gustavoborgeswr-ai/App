import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Botao } from '../../componentes/Botao';
import { BlocoSessao } from '../../componentes/BlocoSessao';
import { Cabecalho } from '../../componentes/Cabecalho';
import { Cartao } from '../../componentes/Cartao';
import { Etiqueta } from '../../componentes/Etiqueta';
import { ExercicioCard, type Marcador, type Parametro } from '../../componentes/ExercicioCard';
import { Carregando, EstadoVazio } from '../../componentes/Estados';
import { RegistroExercicio } from '../../componentes/RegistroExercicio';
import { RegistroResumo } from '../../componentes/RegistroResumo';
import { cargaPrincipal, doseAquecimento, doseCircuito, pausaRodadas } from '../../lib/formatar';
import {
  concluirSessao,
  contarPendentes,
  ouvirConexao,
  sessaoRegistrada,
  sincronizar,
  useRegistro,
  type CampoSerie,
  type Posicao,
} from '../../lib/registro';
import { buscarPlano } from '../../lib/planos';
import { cores, espaco, tipo } from '../../lib/tema';
import type { PlanoAprovado, Sessao } from '../../lib/tipos';
import { dataBr, horaBr, rotuloFoco, rotuloObjetivo, totalExercicios } from '../../lib/visao';

export default function TelaSessao() {
  const { plano, semana, sessao } = useLocalSearchParams<{ plano: string; semana: string; sessao: string }>();
  const [dados, setDados] = useState<{ plano: PlanoAprovado | null; sessao: Sessao | null } | null>(null);

  // O registro só existe depois que o plano é carregado (ele traz o perfil do aluno).
  const perfilId = dados?.plano?.perfil_id ?? null;
  const registro = useRegistro(perfilId);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const encontrado = await buscarPlano(plano);
      const semanaNum = Number(semana);
      const sessaoEncontrada =
        encontrado?.conteudo.semanas.find((s) => s.semana === semanaNum)?.sessoes.find((s) => s.id === sessao) ?? null;
      if (!cancelado) setDados({ plano: encontrado, sessao: sessaoEncontrada });
    })();
    return () => {
      cancelado = true;
    };
  }, [plano, semana, sessao]);

  // Ao abrir a sessão, envia o que ficou pendente; e tenta de novo quando a conexão voltar.
  useEffect(() => {
    if (!perfilId) return () => {};
    void sincronizar();
    return ouvirConexao();
  }, [perfilId]);

  if (dados === null) return <Carregando />;

  if (!dados.sessao || !dados.plano) {
    return (
      <EstadoVazio titulo="Treino indisponível" texto="Este treino não está mais liberado. Veja a lista de treinos." />
    );
  }

  const s = dados.sessao;
  const p = dados.plano;
  const semanaNumero = Number(semana);
  const objetivo = rotuloObjetivo(p.conteudo.perfil.objetivo);
  const foco = rotuloFoco(s.foco);
  const pos: Posicao = { perfilId: p.perfil_id, planoId: p.id, semana: semanaNumero, sessaoId: s.id };
  const registrada = sessaoRegistrada(registro.estado, pos);
  const pendentes = contarPendentes(registro.estado);
  const concluidaEm = registrada?.concluidaEm ?? null;
  const camposPorFormato = (formato: 'tempo' | 'reps'): CampoSerie[] =>
    formato === 'tempo' ? ['tempoS', 'dorEva'] : ['reps', 'dorEva'];

  return (
    <ScrollView style={styles.tela} contentContainerStyle={styles.conteudo}>
      <Stack.Screen options={{ title: 'Treino' }} />

      <Cabecalho
        rotulo={`Semana ${semanaNumero}`}
        titulo={s.nome}
        descricao={[objetivo, foco, `${totalExercicios(s)} exercícios`].filter(Boolean).join(' · ')}
      />

      <RegistroResumo
        aparelhoOk={registro.aparelhoOk}
        enviando={registro.enviando}
        pendentes={pendentes}
        erro={registro.erroEnvio}
        temRegistro={registrada !== undefined}
        onTentar={() => void sincronizar()}
      />

      <BlocoSessao numero={1} nome="Preparação" tom="lima" descricao="Ativação, mobilidade e prevenção antes da carga.">
        {s.aquecimento.map((ex) => (
          <ExercicioCard
            key={`${ex.ordem}-${ex.id}`}
            nome={ex.nome}
            parametros={[
              { rotulo: ex.formato === 'tempo' ? 'Tempo' : 'Repetições', valor: doseAquecimento(ex) },
              { rotulo: 'Descanso', valor: `${ex.descanso_s} s` },
            ]}
            execucao={ex.execucao}
            demo={ex.demo_muscleandstrength}
            registro={
              <RegistroExercicio
                pos={pos}
                estado={registro.estado}
                bloco="aquecimento"
                exercicio={{ id: ex.id, ordem: ex.ordem, nome: ex.nome }}
                quantidade={ex.series}
                unidade="Série"
                campos={camposPorFormato(ex.formato)}
              />
            }
          />
        ))}
      </BlocoSessao>

      <BlocoSessao numero={2} nome="Principal" tom="laranja" descricao="Os exercícios de maior carga da sessão.">
        {s.principal.map((ex) => {
          const marcadores: Marcador[] = [
            { texto: ex.regiao === 'inferior' ? 'Inferior' : 'Superior', tom: 'neutro' },
          ];
          if (ex.ajuste_do_coach) marcadores.push({ texto: 'Ajustado pelo coach', tom: 'aviso' });
          const parametros: Parametro[] = [
            { rotulo: 'Séries', valor: String(ex.series) },
            { rotulo: 'Repetições', valor: `${ex.reps[0]}–${ex.reps[1]}` },
            { rotulo: 'RIR', valor: String(ex.rir) },
            { rotulo: 'Descanso', valor: `${ex.descanso_s} s` },
          ];
          if (ex.cadencia) parametros.push({ rotulo: 'Cadência', valor: ex.cadencia });
          return (
            <ExercicioCard
              key={`${ex.ordem}-${ex.id}`}
              nome={ex.nome}
              marcadores={marcadores}
              parametros={parametros}
              orientacao={`Carga: ${cargaPrincipal(ex)}${ex.orientacao_carga ? `. ${ex.orientacao_carga}` : ''}`}
              execucao={ex.execucao}
              demo={ex.demo_muscleandstrength}
              registro={
                <RegistroExercicio
                  pos={pos}
                  estado={registro.estado}
                  bloco="principal"
                  exercicio={{ id: ex.id, ordem: ex.ordem, nome: ex.nome }}
                  quantidade={ex.series}
                  unidade="Série"
                  campos={['cargaKg', 'reps', 'rir', 'dorEva']}
                />
              }
            />
          );
        })}
      </BlocoSessao>

      <BlocoSessao numero={3} nome="Complementar" tom="neutro" descricao={descricaoCircuito(s)}>
        {s.circuito.exercicios.map((ex) => (
          <ExercicioCard
            key={`${ex.ordem}-${ex.id}`}
            nome={ex.nome}
            parametros={[{ rotulo: ex.formato === 'tempo' ? 'Tempo por rodada' : 'Repetições', valor: doseCircuito(ex) }]}
            orientacao={ex.orientacao_carga}
            execucao={ex.execucao}
            demo={ex.demo_muscleandstrength}
            registro={
              <RegistroExercicio
                pos={pos}
                estado={registro.estado}
                bloco="circuito"
                exercicio={{ id: ex.id, ordem: ex.ordem, nome: ex.nome }}
                quantidade={s.circuito.rodadas}
                unidade="Rodada"
                campos={camposPorFormato(ex.formato)}
              />
            }
          />
        ))}
      </BlocoSessao>

      <Cartao>
        {concluidaEm ? (
          <>
            <Etiqueta texto="Concluído" tom="lima" />
            <Text style={tipo.corpo}>
              Treino concluído em {dataBr(concluidaEm)} às {horaBr(concluidaEm)}. Ainda dá para corrigir as séries.
            </Text>
          </>
        ) : (
          <>
            <Text style={tipo.secao}>Terminou o treino?</Text>
            <Text style={tipo.corpo}>
              Ao concluir, a sessão fica marcada como feita. Você ainda pode corrigir as séries depois.
            </Text>
            <Botao
              titulo="Concluir treino"
              onPress={() => {
                concluirSessao(pos);
                void sincronizar();
              }}
              desativado={registro.estado === null}
            />
          </>
        )}
      </Cartao>
    </ScrollView>
  );
}

function descricaoCircuito(s: Sessao): string {
  const pausa = pausaRodadas(s.circuito.pausa_entre_rodadas_s);
  return `${s.circuito.rodadas} rodadas, sem descanso entre os exercícios. Pausa de ${pausa} entre rodadas.`;
}

const styles = StyleSheet.create({
  tela: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: espaco.lg, paddingBottom: espaco.xxl, gap: espaco.xl },
});

import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import {
  atualizarCampo,
  formatarValor,
  lerValor,
  serieRegistrada,
  type Bloco,
  type CampoSerie,
  type Estado,
  type Lugar,
  type Posicao,
} from '../lib/registro';
import { cores, espaco, raio, tipo } from '../lib/tema';

const TITULOS: Record<CampoSerie, string> = {
  cargaKg: 'Carga (kg)',
  reps: 'Reps',
  tempoS: 'Tempo (s)',
  rir: 'RIR',
  dorEva: 'Dor 0–10',
};

const TECLADO: Record<CampoSerie, 'decimal-pad' | 'number-pad'> = {
  cargaKg: 'decimal-pad',
  reps: 'number-pad',
  tempoS: 'number-pad',
  rir: 'number-pad',
  dorEva: 'number-pad',
};

type Props = {
  pos: Posicao;
  estado: Estado | null; // null enquanto o registro carrega: os campos ficam desativados, sem risco de perder texto
  bloco: Bloco;
  exercicio: { id: string; ordem: number; nome: string };
  quantidade: number; // séries (principal, preparação) ou rodadas (complementar)
  unidade: 'Série' | 'Rodada';
  campos: CampoSerie[];
};

// Uma linha por série: o aluno digita e o valor vai para o aparelho na hora (ver src/lib/registro.ts).
export function RegistroExercicio({ pos, estado, bloco, exercicio, quantidade, unidade, campos }: Props) {
  const numeros = Array.from({ length: quantidade }, (_, i) => i + 1);
  return (
    <View style={styles.lista}>
      {numeros.map((numero) => (
        <LinhaSerie
          key={numero}
          pos={pos}
          estado={estado}
          lugar={{ bloco, exercicioId: exercicio.id, ordem: exercicio.ordem, serie: numero }}
          nomeExercicio={exercicio.nome}
          unidade={unidade}
          numero={numero}
          campos={campos}
        />
      ))}
    </View>
  );
}

type LinhaProps = {
  pos: Posicao;
  estado: Estado | null;
  lugar: Lugar;
  nomeExercicio: string;
  unidade: 'Série' | 'Rodada';
  numero: number;
  campos: CampoSerie[];
};

function LinhaSerie({ pos, estado, lugar, nomeExercicio, unidade, numero, campos }: LinhaProps) {
  // Texto digitado ainda não gravado (ex.: "11" no RIR). Sem texto, mostra o valor já guardado.
  const [digitado, setDigitado] = useState<Partial<Record<CampoSerie, string>>>({});
  const [erros, setErros] = useState<Partial<Record<CampoSerie, string>>>({});
  const [focado, setFocado] = useState<CampoSerie | null>(null);

  const registrada = serieRegistrada(estado, pos, lugar);
  const primeiroErro = campos.map((c) => erros[c]).find(Boolean);

  function mudar(campo: CampoSerie, texto: string) {
    setDigitado((d) => ({ ...d, [campo]: texto }));
    const { valor, erro } = lerValor(campo, texto);
    setErros((e) => ({ ...e, [campo]: erro ?? undefined }));
    if (!erro) atualizarCampo(pos, lugar, campo, valor); // valor inválido não entra no registro
  }

  return (
    <View style={styles.linha}>
      <Text style={tipo.rotulo}>
        {unidade} {numero}
      </Text>
      <View style={styles.campos}>
        {campos.map((campo) => {
          const erro = Boolean(erros[campo]);
          const valor = digitado[campo] ?? formatarValor(campo, registrada?.[campo]);
          return (
            <View key={campo} style={styles.campo}>
              <Text style={tipo.rotulo}>{TITULOS[campo]}</Text>
              <TextInput
                value={valor}
                onChangeText={(texto) => mudar(campo, texto)}
                editable={estado !== null}
                keyboardType={TECLADO[campo]}
                selectTextOnFocus
                accessibilityLabel={`${nomeExercicio}, ${unidade.toLowerCase()} ${numero}, ${TITULOS[campo]}`}
                onFocus={() => setFocado(campo)}
                onBlur={() => setFocado(null)}
                style={[styles.input, focado === campo && styles.inputFocado, erro && styles.inputErro]}
              />
            </View>
          );
        })}
      </View>
      {primeiroErro ? (
        <Text style={[tipo.rotulo, styles.erro]} accessibilityRole="alert">
          {primeiroErro}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  lista: { gap: espaco.md },
  linha: { gap: espaco.xs },
  campos: { flexDirection: 'row', gap: espaco.sm },
  campo: { flex: 1, minWidth: 0, gap: 2 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: cores.linha,
    borderRadius: raio.sm,
    backgroundColor: cores.superficie,
    paddingHorizontal: espaco.sm,
    fontSize: 16,
    color: cores.texto,
    fontVariant: ['tabular-nums'],
  },
  inputFocado: { borderColor: cores.laranja, borderWidth: 2 },
  inputErro: { borderColor: cores.alerta },
  erro: { color: cores.alerta },
});

import { StyleSheet, Text } from 'react-native';
import { Botao } from './Botao';
import { Cartao } from './Cartao';
import { Etiqueta } from './Etiqueta';
import { cores, espaco, tipo } from '../lib/tema';

type Props = {
  aparelhoOk: boolean;
  enviando: boolean;
  pendentes: number;
  erro: string | null;
  temRegistro: boolean; // a sessão já tem alguma série anotada
  onTentar: () => void;
};

// Estado do registro, em uma frase: salvo, aguardando envio ou sem como guardar no aparelho.
export function RegistroResumo({ aparelhoOk, enviando, pendentes, erro, temRegistro, onTentar }: Props) {
  if (!aparelhoOk) {
    return (
      <Cartao>
        <Etiqueta texto="Não salvo" tom="alerta" />
        <Text style={tipo.corpo}>
          Não foi possível guardar no aparelho. Deixe o app aberto e envie agora, para não perder as séries.
        </Text>
        <Botao titulo="Tentar enviar agora" variante="secundario" onPress={onTentar} carregando={enviando} />
      </Cartao>
    );
  }

  if (pendentes > 0) {
    return (
      <Cartao>
        <Etiqueta texto="Aguardando envio" tom="aviso" />
        <Text style={tipo.corpo}>
          {pendentes === 1 ? '1 registro' : `${pendentes} registros`} salvo{pendentes === 1 ? '' : 's'} no aparelho,
          ainda não enviado{pendentes === 1 ? '' : 's'}.
        </Text>
        {erro ? <Text style={[tipo.rotulo, styles.erro]}>{erro}</Text> : null}
        <Botao titulo="Tentar enviar de novo" variante="secundario" onPress={onTentar} carregando={enviando} />
      </Cartao>
    );
  }

  return (
    <Cartao>
      {temRegistro ? <Etiqueta texto="Tudo enviado" tom="lima" /> : null}
      <Text style={tipo.corpo}>
        {temRegistro
          ? 'Suas séries estão salvas e enviadas.'
          : 'Anote cada série logo depois de fazê-la. Ao digitar, o registro fica salvo neste aparelho e é enviado sozinho.'}
      </Text>
      <Text style={[tipo.rotulo, styles.ajuda]}>
        Carga em kg. RIR: repetições que ainda sobravam ao fim da série. Dor de 0 (nenhuma) a 10 (a pior).
      </Text>
    </Cartao>
  );
}

const styles = StyleSheet.create({
  erro: { color: cores.alerta },
  ajuda: { color: cores.textoSuave, marginTop: espaco.xs },
});

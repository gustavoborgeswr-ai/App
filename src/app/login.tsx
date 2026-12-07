import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Botao } from '../componentes/Botao';
import { Campo } from '../componentes/Campo';
import { cores, espaco, raio, tipo } from '../lib/tema';
import { supabase } from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const podeEntrar = !!email.trim() && !!senha;

  async function entrar() {
    setErro(null);
    setCarregando(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password: senha });
    setCarregando(false);
    if (error) setErro('E-mail ou senha inválidos. Confira os dados ou fale com seu coach.');
  }

  return (
    <ScrollView contentContainerStyle={styles.tela} keyboardShouldPersistTaps="handled">
      <View style={styles.marca}>
        <Image source={require('../../assets/icon.png')} style={styles.simbolo} accessibilityIgnoresInvertColors />
        <Text style={[tipo.rotulo, styles.nomeMarca]}>BORGES MOVEMENT CLUB</Text>
      </View>

      <View style={styles.cabecalho}>
        <Text style={tipo.titulo} accessibilityRole="header">
          Entrar
        </Text>
        <Text style={tipo.corpo}>Use o e-mail cadastrado pelo seu coach.</Text>
      </View>

      <View style={styles.formulario}>
        <Campo
          rotulo="E-mail"
          placeholder="seuemail@exemplo.com"
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          textContentType="emailAddress"
          value={email}
          onChangeText={setEmail}
        />
        <Campo
          rotulo="Senha"
          placeholder="Sua senha"
          secureTextEntry
          autoComplete="password"
          textContentType="password"
          value={senha}
          onChangeText={setSenha}
          onSubmitEditing={() => podeEntrar && !carregando && entrar()}
          returnKeyType="go"
        />

        {erro ? (
          <Text style={[tipo.corpo, styles.erro]} accessibilityRole="alert">
            {erro}
          </Text>
        ) : null}

        <Botao titulo="Entrar" onPress={entrar} desativado={!podeEntrar} carregando={carregando} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  tela: {
    flexGrow: 1,
    backgroundColor: cores.fundo,
    padding: espaco.xl,
    justifyContent: 'center',
    gap: espaco.xl,
  },
  marca: { alignItems: 'center', gap: espaco.md },
  simbolo: { width: 72, height: 72, borderRadius: raio.lg },
  nomeMarca: { letterSpacing: 1.2, color: cores.texto },
  cabecalho: { gap: espaco.xs },
  formulario: { gap: espaco.md },
  erro: { color: cores.alerta },
});

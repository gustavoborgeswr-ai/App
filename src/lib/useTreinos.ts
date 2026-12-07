import { useEffect, useState } from 'react';
import { listarPlanosAprovados } from './planos';
import type { PlanoAprovado } from './tipos';

// Carrega os planos aprovados do aluno. Usado pelas três abas, então cada aba tem a mesma
// regra de erro e de nova tentativa.
export function useTreinos() {
  const [planos, setPlanos] = useState<PlanoAprovado[] | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  // Cada tentativa é um número novo: "Tentar de novo" só incrementa.
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    let cancelado = false;
    listarPlanosAprovados()
      .then((lista) => {
        if (cancelado) return;
        setErro(null);
        setPlanos(lista);
      })
      .catch(() => {
        if (!cancelado) setErro('Não foi possível carregar seus treinos. Verifique a conexão e tente de novo.');
      });
    return () => {
      cancelado = true;
    };
  }, [tentativa]);

  return {
    planos,
    erro,
    carregando: planos === null && erro === null,
    tentar: () => setTentativa((n) => n + 1),
  };
}

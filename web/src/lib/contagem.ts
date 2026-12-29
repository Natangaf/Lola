export const DATA_CASAMENTO = new Date("2027-11-06T00:00:00");

export interface Contagem {
  dias: number;
  horas: number;
  minutos: number;
  segundos: number;
}

const SEGUNDO = 1000;
const MINUTO = 60 * SEGUNDO;
const HORA = 60 * MINUTO;
const DIA = 24 * HORA;

/** Quanto falta de `agora` ate `alvo`. Depois do alvo, tudo zero. */
export function calcularContagem(alvo: Date, agora: number): Contagem {
  const resta = Math.max(0, alvo.getTime() - agora);
  return {
    dias: Math.floor(resta / DIA),
    horas: Math.floor(resta / HORA) % 24,
    minutos: Math.floor(resta / MINUTO) % 60,
    segundos: Math.floor(resta / SEGUNDO) % 60,
  };
}

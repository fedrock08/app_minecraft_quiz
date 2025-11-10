
export type Difficulty = 'facile' | 'media' | 'difficile';

export interface Domanda {
  testo: string;
  opzioni: string[];
  rispostaCorretta: number;
  difficolta: Difficulty;
}

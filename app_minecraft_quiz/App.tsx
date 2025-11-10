
import React, { useState, useCallback, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { QUESTION_COUNT } from './constants';
import Header from './components/Header';
import QuestionCard from './components/QuestionCard';
import ScoreScreen from './components/ScoreScreen';
import type { Domanda, Difficulty } from './types';

type GameState = 'difficulty' | 'generating' | 'playing' | 'finished' | 'error';

// This is a simple shuffle function for variety, even though questions are from an API
const shuffleArray = (array: Domanda[]): Domanda[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

interface DifficultySelectorProps {
  onSelectDifficulty: (difficulty: Difficulty) => void;
  savedDifficulty: Difficulty | null;
}

const DifficultySelector: React.FC<DifficultySelectorProps> = ({ onSelectDifficulty, savedDifficulty }) => {
  const getButtonClass = (difficulty: Difficulty) => {
    let baseClass = 'font-minecraft text-white py-3 px-8 rounded-lg border-b-4 transform transition-all duration-150 hover:scale-105 active:border-b-2';
    if (difficulty === savedDifficulty) {
      baseClass += ' ring-4 ring-white/50';
    }
    switch (difficulty) {
      case 'facile':
        return `${baseClass} bg-green-600 border-green-800 hover:bg-green-500`;
      case 'media':
        return `${baseClass} bg-yellow-600 border-yellow-800 hover:bg-yellow-500`;
      case 'difficile':
        return `${baseClass} bg-red-600 border-red-800 hover:bg-red-500`;
    }
  };
  
  return (
    <div className="text-center flex flex-col items-center justify-center h-full">
      <h2 className="text-3xl md:text-4xl font-bold text-stone-100 mb-8">
        Scegli la difficoltà
      </h2>
      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={() => onSelectDifficulty('facile')}
          className={getButtonClass('facile')}
        >
          Facile
        </button>
        <button
          onClick={() => onSelectDifficulty('media')}
          className={getButtonClass('media')}
        >
          Medio
        </button>
        <button
          onClick={() => onSelectDifficulty('difficile')}
          className={getButtonClass('difficile')}
        >
          Difficile
        </button>
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [gameState, setGameState] = useState<GameState>('difficulty');
  const [difficulty, setDifficulty] = useState<Difficulty | null>(null);
  const [indiceDomandaCorrente, setIndiceDomandaCorrente] = useState<number>(0);
  const [punteggio, setPunteggio] = useState<number>(0);
  const [rispostaSelezionata, setRispostaSelezionata] = useState<number | null>(null);
  const [domandeSessione, setDomandeSessione] = useState<Domanda[]>([]);
  const [animationClass, setAnimationClass] = useState('animate-fade-in');
  const [error, setError] = useState<string | null>(null);


  useEffect(() => {
    const savedDifficulty = localStorage.getItem('minecraftQuizDifficulty') as Difficulty | null;
    if (savedDifficulty) {
      setDifficulty(savedDifficulty);
    }
  }, []);

  const iniziaNuovoQuiz = useCallback(async (diff: Difficulty) => {
    setAnimationClass('animate-fade-out');
    setTimeout(async () => {
      setDifficulty(diff);
      localStorage.setItem('minecraftQuizDifficulty', diff);
      setGameState('generating');
      setError(null);
      setAnimationClass('animate-fade-in');

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const numeroDomande = QUESTION_COUNT[diff];
        const prompt = `Sei un esperto di Minecraft. Genera un quiz con ${numeroDomande} domande a scelta multipla su meccaniche di gioco, mob, crafting e lore di Minecraft. La difficoltà del quiz deve essere '${diff}'. Fornisci 4 opzioni di risposta per ogni domanda, indicando l'indice della risposta corretta (da 0 a 3). Restituisci il risultato esclusivamente come un array JSON valido, senza testo introduttivo, conclusivo o formattazione markdown.`;

        const response = await ai.models.generateContent({
          model: "gemini-2.5-flash",
          contents: prompt,
          config: {
            responseMimeType: "application/json",
            responseSchema: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  testo: { type: Type.STRING, description: 'Il testo della domanda.' },
                  opzioni: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                    description: 'Un array di 4 possibili risposte.'
                  },
                  rispostaCorretta: {
                    type: Type.INTEGER,
                    description: "L'indice (0-3) della risposta corretta nell'array opzioni."
                  },
                  difficolta: {
                    type: Type.STRING,
                    description: "La difficoltà della domanda ('facile', 'media', 'difficile')."
                  }
                },
                required: ['testo', 'opzioni', 'rispostaCorretta', 'difficolta']
              }
            }
          }
        });
        
        const generatedQuestions = JSON.parse(response.text);

        if (!Array.isArray(generatedQuestions) || generatedQuestions.length === 0) {
            throw new Error("La risposta dell'AI non è un array di domande valido.");
        }

        setDomandeSessione(shuffleArray(generatedQuestions));
        setIndiceDomandaCorrente(0);
        setPunteggio(0);
        setRispostaSelezionata(null);
        setGameState('playing');

      } catch (e) {
        console.error("Errore durante la generazione delle domande:", e);
        setError("Impossibile generare le domande. Assicurati che la tua API key sia configurata correttamente e riprova.");
        setGameState('error');
      }

    }, 400);
  }, []);

  const gestisciClickRisposta = useCallback((indiceRisposta: number) => {
    if (rispostaSelezionata !== null) return;

    setRispostaSelezionata(indiceRisposta);
    if (indiceRisposta === domandeSessione[indiceDomandaCorrente].rispostaCorretta) {
      setPunteggio(p => p + 1);
    }

    setTimeout(() => {
      setAnimationClass('animate-fade-out');
      setTimeout(() => {
        const prossimaDomanda = indiceDomandaCorrente + 1;
        if (prossimaDomanda < domandeSessione.length) {
          setIndiceDomandaCorrente(prossimaDomanda);
          setRispostaSelezionata(null);
          setAnimationClass('animate-fade-in');
        } else {
          setGameState('finished');
          setAnimationClass('animate-fade-in');
        }
      }, 400);
    }, 1100);
  }, [indiceDomandaCorrente, rispostaSelezionata, domandeSessione]);

  const riavviaQuiz = useCallback(() => {
    if (!difficulty) return;
    iniziaNuovoQuiz(difficulty);
  }, [iniziaNuovoQuiz, difficulty]);

  const cambiaDifficolta = useCallback(() => {
    setAnimationClass('animate-fade-out');
    setTimeout(() => {
      setGameState('difficulty');
      setError(null);
      setAnimationClass('animate-fade-in');
    }, 400);
  }, []);

  const renderContent = () => {
    switch (gameState) {
      case 'difficulty':
        return <DifficultySelector onSelectDifficulty={iniziaNuovoQuiz} savedDifficulty={difficulty} />;
      case 'generating':
        return (
            <div className="text-center flex flex-col items-center justify-center h-full">
                <svg className="animate-spin-slow h-16 w-16 text-stone-400 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21 7.5l-2.25-1.313M21 7.5v2.25m0-2.25l-2.25 1.313M3 7.5l2.25-1.313M3 7.5l2.25 1.313M3 7.5v2.25m9 3l2.25-1.313M12 12.75l-2.25-1.313M12 12.75V15m0-2.25l2.25 1.313M4.5 9.313l-2.25-1.313M4.5 9.313v2.25m2.25-1.313l-2.25-1.313m0 0l2.25 1.313m2.25-1.313l2.25 1.313M9 11.25v2.25m2.25-1.313l2.25 1.313M12 15.75l-2.25-1.313M12 15.75l2.25-1.313M12 15.75V18m3.75-6.437l-2.25-1.313M15.75 9.313l2.25-1.313m0 0l-2.25 1.313m-2.25-1.313v2.25m2.25-1.313l-2.25 1.313m0 0l2.25 1.313m-2.25-1.313l2.25-1.313m2.25 1.313l-2.25 1.313M21 12.75l-2.25-1.313m0 0l-2.25 1.313m2.25-1.313v2.25m-2.25-1.313l2.25 1.313M3.75 15.75l2.25-1.313m0 0l2.25 1.313m-2.25-1.313v2.25m2.25-1.313l-2.25 1.313m0 0l2.25-1.313m2.25 1.313l-2.25-1.313" />
                </svg>

                <h2 className="text-2xl font-minecraft text-stone-100">
                    Genero domande con l'AI...
                </h2>
                <p className="text-stone-300 mt-2">Un attimo di pazienza!</p>
            </div>
        );
      case 'error':
        return (
            <div className="text-center flex flex-col items-center justify-center h-full">
                <h2 className="text-3xl font-bold text-red-500 mb-4">Oops! Qualcosa è andato storto.</h2>
                <p className="text-stone-300 mb-8 max-w-md">{error || "Si è verificato un errore sconosciuto."}</p>
                <button
                    onClick={riavviaQuiz}
                    className="font-minecraft bg-emerald-600 text-white py-3 px-8 rounded-lg border-b-4 border-emerald-800 hover:bg-emerald-500 active:border-b-2 transform transition-transform duration-150 hover:scale-105"
                >
                    Riprova
                </button>
                <button
                    onClick={cambiaDifficolta}
                    className="mt-4 text-stone-300 hover:text-white transition-colors underline text-sm"
                >
                    Cambia Difficoltà
                </button>
            </div>
        );
      case 'playing':
        if (domandeSessione.length === 0) return null;
        return (
          <QuestionCard
            question={domandeSessione[indiceDomandaCorrente]}
            onAnswerClick={gestisciClickRisposta}
            questionNumber={indiceDomandaCorrente + 1}
            totalQuestions={domandeSessione.length}
            selectedAnswer={rispostaSelezionata}
          />
        );
      case 'finished':
        return (
          <ScoreScreen
            score={punteggio}
            totalQuestions={domandeSessione.length}
            onRestart={riavviaQuiz}
            onChangeDifficulty={cambiaDifficolta}
          />
        );
      default:
        return null;
    }
  };

  const keyForAnimation = gameState === 'playing' ? indiceDomandaCorrente : gameState;

  return (
    <div
      className="min-h-screen bg-cover bg-center flex flex-col items-center justify-center p-4 text-white"
      style={{ backgroundImage: "url('https://picsum.photos/seed/minecraft/1920/1080')" }}
    >
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm"></div>
      <div className="relative z-10 w-full max-w-3xl flex flex-col items-center">
        <Header />
        <main className="w-full bg-stone-800/80 border-4 border-stone-600 rounded-lg shadow-2xl p-6 mt-6 min-h-[30rem] flex flex-col justify-center overflow-hidden">
          <div 
            key={keyForAnimation} 
            className={animationClass}
          >
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;

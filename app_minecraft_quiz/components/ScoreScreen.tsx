
import React from 'react';

interface ScoreScreenProps {
  score: number;
  totalQuestions: number;
  onRestart: () => void;
  onChangeDifficulty: () => void;
}

const ScoreScreen: React.FC<ScoreScreenProps> = ({ score, totalQuestions, onRestart, onChangeDifficulty }) => {
    const percentage = Math.round((score / totalQuestions) * 100);
    let message = "";
    let emoji = "";

    if (percentage === 100) {
        message = "Impressionante! Un vero esperto di Minecraft!";
        emoji = "💎";
    } else if (percentage >= 70) {
        message = "Ottimo lavoro! Conosci bene il tuo mondo a cubetti.";
        emoji = "⛏️";
    } else if (percentage >= 40) {
        message = "Non male, ma puoi fare di meglio. Continua a scavare!";
        emoji = "🧱";
    } else {
        message = "Forse è ora di tornare a giocare un po'... Buona fortuna la prossima volta!";
        emoji = "🌱";
    }

  return (
    <div className="text-center flex flex-col items-center justify-center h-full">
      <h2 className="text-4xl font-bold text-green-400 mb-4">Quiz Completato!</h2>
      <p className="text-6xl font-minecraft text-white drop-shadow-lg mb-2">
        {score} <span className="text-3xl text-stone-300">/ {totalQuestions}</span>
      </p>
      <p className="text-2xl text-stone-200 mt-6 mb-2">{emoji} {message} {emoji}</p>
      <button
        onClick={onRestart}
        className="mt-8 font-minecraft bg-emerald-600 text-white py-3 px-8 rounded-lg border-b-4 border-emerald-800 hover:bg-emerald-500 active:border-b-2 transform transition-transform duration-150 hover:scale-105"
      >
        Gioca di Nuovo
      </button>
      <button
        onClick={onChangeDifficulty}
        className="mt-4 text-stone-300 hover:text-white transition-colors underline text-sm"
      >
        Cambia Difficoltà
      </button>
    </div>
  );
};

export default ScoreScreen;

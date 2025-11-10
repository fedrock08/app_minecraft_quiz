
import React from 'react';
import type { Domanda } from '../types';
import ProgressBar from './ProgressBar';

interface QuestionCardProps {
  question: Domanda;
  onAnswerClick: (index: number) => void;
  questionNumber: number;
  totalQuestions: number;
  selectedAnswer: number | null;
}

const QuestionCard: React.FC<QuestionCardProps> = ({
  question,
  onAnswerClick,
  questionNumber,
  totalQuestions,
  selectedAnswer,
}) => {
  const getButtonClass = (index: number) => {
    if (selectedAnswer === null) {
      return 'bg-stone-600 border-stone-500 hover:bg-stone-500 active:border-b-2';
    }
    if (index === question.rispostaCorretta) {
      return 'bg-green-600 border-green-500 cursor-not-allowed';
    }
    if (index === selectedAnswer && index !== question.rispostaCorretta) {
      return 'bg-red-600 border-red-500 cursor-not-allowed';
    }
    return 'bg-stone-600 border-stone-500 cursor-not-allowed opacity-60';
  };

  return (
    <div className="flex flex-col items-center justify-between h-full">
      <div className="w-full text-center mb-6">
        <p className="text-lg text-stone-300 mb-2">
          Domanda {questionNumber} di {totalQuestions}
        </p>
        <ProgressBar current={questionNumber} total={totalQuestions} />
        <h2 className="text-2xl md:text-3xl font-bold mt-6 text-stone-100 px-4">
          {question.testo}
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {question.opzioni.map((opzione, index) => (
          <button
            key={index}
            onClick={() => onAnswerClick(index)}
            disabled={selectedAnswer !== null}
            className={`w-full p-4 text-white text-lg font-semibold rounded-lg shadow-md border-b-4 transform transition-all duration-150 ${getButtonClass(index)}`}
          >
            {opzione}
          </button>
        ))}
      </div>
    </div>
  );
};

export default QuestionCard;

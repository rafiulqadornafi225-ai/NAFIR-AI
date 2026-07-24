import React, { useState } from "react";
import { CheckCircle2, XCircle, Award, HelpCircle, Download, RefreshCw, ChevronRight } from "lucide-react";
import confetti from "canvas-confetti";
import { MCQSet } from "../types";
import { exportMcqSetAsTXT } from "../lib/export";

interface McqQuizPlayerProps {
  mcqSet: MCQSet;
  onClose?: () => void;
}

export const McqQuizPlayer: React.FC<McqQuizPlayerProps> = ({ mcqSet, onClose }) => {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [showResults, setShowResults] = useState(false);

  const handleSelect = (qIdx: number, optIdx: number) => {
    if (showResults) return; // locked after submitted
    setSelectedAnswers((prev) => ({
      ...prev,
      [qIdx]: optIdx,
    }));
  };

  const calculateScore = () => {
    let score = 0;
    mcqSet.mcqs.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.answerIndex) {
        score++;
      }
    });
    return score;
  };

  const handleSubmit = () => {
    setShowResults(true);
    const score = calculateScore();
    const total = mcqSet.mcqs.length;
    if (score / total >= 0.6) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
      });
    }
  };

  const handleReset = () => {
    setSelectedAnswers({});
    setShowResults(false);
  };

  const score = calculateScore();
  const total = mcqSet.mcqs.length;
  const percentage = Math.round((score / total) * 100);

  return (
    <div className="bg-slate-900 border border-indigo-500/30 rounded-2xl p-4 md:p-6 shadow-2xl text-slate-100 my-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-800 gap-3">
        <div>
          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 rounded-full">
              Interactive MCQ Quiz
            </span>
            {mcqSet.fileName && <span className="text-xs text-slate-400">from {mcqSet.fileName}</span>}
          </div>
          <h3 className="text-lg md:text-xl font-bold text-white mt-1">{mcqSet.title || "Generated MCQ Quiz"}</h3>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => exportMcqSetAsTXT(mcqSet)}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-lg transition-colors"
            title="Download Answer Key TXT"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Answer Key</span>
          </button>
        </div>
      </div>

      {/* Result Card Banner */}
      {showResults && (
        <div className="mt-4 p-4 rounded-xl bg-gradient-to-r from-indigo-950 via-purple-950 to-slate-900 border border-indigo-500/40 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-indigo-600 text-white font-black text-lg shadow-lg shadow-indigo-600/40">
              {percentage}%
            </div>
            <div>
              <div className="text-sm font-bold text-white">Your Score: {score} out of {total} Correct</div>
              <div className="text-xs text-slate-300">
                {percentage >= 80 ? "🎉 Outstanding Performance! চমৎকার পারফরম্যান্স!" : percentage >= 50 ? "👍 Good Effort! আরো একটু চেষ্টা করুন।" : "📚 Keep practicing to master this concept."}
              </div>
            </div>
          </div>

          <button
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-4 py-2 text-xs font-bold bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Retake Quiz (আবার পরীক্ষা দিন)</span>
          </button>
        </div>
      )}

      {/* MCQs List */}
      <div className="mt-6 space-y-6">
        {mcqSet.mcqs.map((q, qIdx) => {
          const userAns = selectedAnswers[qIdx];

          return (
            <div
              key={qIdx}
              className="p-4 md:p-5 rounded-xl bg-slate-800/60 border border-slate-700/80 hover:border-slate-600 transition-all"
            >
              <div className="flex items-start space-x-3">
                <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 font-bold text-xs shrink-0 mt-0.5">
                  {qIdx + 1}
                </span>
                <div className="text-sm md:text-base font-semibold text-slate-100 flex-1 leading-snug">
                  {q.question}
                </div>
              </div>

              {/* Options */}
              <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {q.options.map((opt, optIdx) => {
                  const isSelected = userAns === optIdx;
                  const isCorrect = q.answerIndex === optIdx;

                  let optStyle = "bg-slate-900/80 border-slate-700 hover:border-slate-500 text-slate-300";

                  if (showResults) {
                    if (isCorrect) {
                      optStyle = "bg-emerald-950/80 border-emerald-500 text-emerald-200 font-medium";
                    } else if (isSelected && !isCorrect) {
                      optStyle = "bg-rose-950/80 border-rose-500 text-rose-200";
                    }
                  } else if (isSelected) {
                    optStyle = "bg-indigo-950 border-indigo-500 text-indigo-200 font-medium shadow-md shadow-indigo-950";
                  }

                  const optionLetter = String.fromCharCode(65 + optIdx);

                  return (
                    <button
                      key={optIdx}
                      onClick={() => handleSelect(qIdx, optIdx)}
                      disabled={showResults}
                      className={`flex items-center space-x-3 p-3 rounded-lg border text-xs md:text-sm text-left transition-all ${optStyle}`}
                    >
                      <span className="w-5 h-5 rounded-md bg-slate-800 flex items-center justify-center font-bold text-[11px] shrink-0">
                        {optionLetter}
                      </span>
                      <span className="flex-1">{opt}</span>

                      {showResults && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                      {showResults && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {/* Explanation section after submission */}
              {showResults && (
                <div className="mt-3.5 p-3 rounded-lg bg-indigo-950/40 border border-indigo-500/30 text-xs text-indigo-200">
                  <div className="font-bold flex items-center space-x-1.5 text-indigo-300 mb-1">
                    <HelpCircle className="w-3.5 h-3.5" />
                    <span>Explanation (ব্যাখ্যা):</span>
                  </div>
                  <div>{q.explanation}</div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Submit Action */}
      {!showResults && (
        <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-800">
          <div className="text-xs text-slate-400">
            {Object.keys(selectedAnswers).length} of {total} Questions Answered
          </div>

          <button
            onClick={handleSubmit}
            disabled={Object.keys(selectedAnswers).length === 0}
            className="flex items-center space-x-2 px-5 py-2.5 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-600/20 disabled:opacity-50 transition-all"
          >
            <span>Submit Quiz (ফলাফল দেখুন)</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

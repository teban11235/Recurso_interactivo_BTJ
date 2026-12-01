import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, RotateCcw, Lightbulb } from 'lucide-react';
import { GuidedStep, PracticeChallenge } from '../data/bjtContent';

interface GuidedPanelProps<T> {
  mode: 'guiada' | 'practica';
  steps: GuidedStep<T>[];
  activeStep: number;
  onSelectStep: (index: number) => void;
  challenges?: PracticeChallenge[];
}

export function GuidedPanel<T>({
  mode,
  steps,
  activeStep,
  onSelectStep,
  challenges = [],
}: GuidedPanelProps<T>) {
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'idle' | 'correct' | 'wrong'>('idle');

  if (mode === 'guiada') {
    const current = steps[activeStep];
    return (
      <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-medium text-cyan-400">Secuencia de clase</span>
          <span className="font-mono tabular-nums">
            Paso {activeStep + 1} / {steps.length}
          </span>
        </div>

        {/* Step progress bar */}
        <div className="flex gap-1.5" role="tablist" aria-label="Pasos de explicación guiada">
          {steps.map((step, idx) => (
            <button
              key={step.title}
              type="button"
              onClick={() => onSelectStep(idx)}
              aria-label={`Ir al paso ${idx + 1}: ${step.title}`}
              className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer ${
                idx === activeStep
                  ? 'bg-cyan-400'
                  : idx < activeStep
                  ? 'bg-cyan-500/40 hover:bg-cyan-400/60'
                  : 'bg-slate-800 hover:bg-slate-700'
              }`}
            />
          ))}
        </div>

        <div>
          <h3 className="text-base font-semibold text-slate-100 leading-snug">
            {activeStep + 1}. {current.title}
          </h3>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed tracking-[0.005em]">
            {current.description}
          </p>
        </div>

        {current.equation && (
          <div className="bg-[#0B1220] border border-slate-800/90 rounded-lg px-3.5 py-2.5 font-mono text-xs text-cyan-300 tabular-nums">
            {current.equation}
          </div>
        )}

        <div className="flex items-center justify-between gap-3 pt-1">
          <button
            type="button"
            onClick={() => onSelectStep(Math.max(0, activeStep - 1))}
            disabled={activeStep === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-700 text-slate-200 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Anterior
          </button>

          <button
            type="button"
            onClick={() => onSelectStep(activeStep < steps.length - 1 ? activeStep + 1 : 0)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {activeStep < steps.length - 1 ? (
              <>
                Siguiente paso
                <ChevronRight className="w-3.5 h-3.5" />
              </>
            ) : (
              <>
                <RotateCcw className="w-3.5 h-3.5" />
                Reiniciar secuencia
              </>
            )}
          </button>
        </div>
      </div>
    );
  }

  if (challenges.length === 0) {
    return null;
  }

  const ch = challenges[challengeIdx];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseFloat(answer.replace(',', '.'));
    if (Number.isNaN(parsed)) {
      setFeedback('wrong');
      return;
    }
    if (Math.abs(parsed - ch.expectedValue) <= ch.tolerance) {
      setFeedback('correct');
    } else {
      setFeedback('wrong');
    }
  };

  const switchChallenge = (nextIdx: number) => {
    setChallengeIdx(nextIdx);
    setAnswer('');
    setShowHint(false);
    setFeedback('idle');
  };

  return (
    <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-amber-400">Verificación práctica</span>
        {challenges.length > 1 && (
          <div className="flex items-center gap-1">
            {challenges.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => switchChallenge(idx)}
                className={`px-2.5 py-1 rounded text-xs font-mono transition-colors cursor-pointer ${
                  idx === challengeIdx
                    ? 'bg-slate-800 text-slate-100'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Ej. {idx + 1}
              </button>
            ))}
          </div>
        )}
      </div>

      <p className="text-sm text-slate-200 leading-relaxed">{ch.prompt}</p>

      <form onSubmit={handleCheck} className="flex items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            inputMode="decimal"
            value={answer}
            onChange={(e) => {
              setAnswer(e.target.value);
              if (feedback !== 'idle') setFeedback('idle');
            }}
            placeholder="Ingresa tu resultado"
            className="w-full bg-[#0B1220] border border-slate-700 rounded-lg px-3 py-2 text-sm font-mono text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-cyan-400 tabular-nums"
          />
          {ch.unit && (
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono text-slate-400">
              {ch.unit}
            </span>
          )}
        </div>
        <button
          type="submit"
          className="px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Comprobar
        </button>
      </form>

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => setShowHint((prev) => !prev)}
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
        >
          <Lightbulb className="w-3.5 h-3.5" />
          {showHint ? 'Ocultar pista' : 'Ver pista'}
        </button>
      </div>

      {showHint && (
        <p className="text-xs text-slate-300 bg-[#0B1220] border border-slate-800 rounded-lg p-3 leading-relaxed">
          {ch.hint}
        </p>
      )}

      {feedback === 'correct' && (
        <div className="flex items-start gap-2 text-xs text-emerald-300 bg-emerald-950/40 border border-emerald-800/60 rounded-lg p-3">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          <div>
            <span className="font-semibold">Correcto. </span>
            {ch.solutionText}
          </div>
        </div>
      )}

      {feedback === 'wrong' && (
        <div className="flex items-start gap-2 text-xs text-rose-300 bg-rose-950/40 border border-rose-800/60 rounded-lg p-3">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <div>
            <span className="font-semibold">Revisa el cálculo. </span>
            Usa la pista o prueba el valor directamente en el simulador.
          </div>
        </div>
      )}
    </div>
  );
}

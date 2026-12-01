import React from 'react';
import { X, BookOpen } from 'lucide-react';
import { BJT_FORMULAS, BJT_KEY_CONCLUSIONS, TEACHER_NAME } from '../data/bjtContent';

interface FormulaDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const FormulaDrawer: React.FC<FormulaDrawerProps> = ({ open, onClose }) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="Formulario rápido de Transistores BJT"
      onClick={onClose}
    >
      <div
        className="w-full max-w-xl bg-[#0D1320] border-l border-slate-800 h-full overflow-y-auto p-6 flex flex-col gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <div className="flex items-center gap-2 text-cyan-400 text-xs font-medium">
              <BookOpen className="w-4 h-4" />
              <span>Referencia de clase</span>
            </div>
            <h2 className="text-xl font-bold text-slate-100 mt-1">
              Formulario y conceptos clave del BJT
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Docente: {TEACHER_NAME} · Transistores de Unión Bipolar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar formulario"
            className="p-2 rounded-lg text-slate-400 hover:text-slate-100 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-semibold text-slate-200">Ecuaciones fundamentales</h3>
          <div className="grid gap-2.5">
            {BJT_FORMULAS.map((item) => (
              <div
                key={item.category}
                className="bg-[#111827] border border-slate-800 rounded-lg p-3.5 flex flex-col gap-1.5"
              >
                <span className="text-xs text-slate-400">{item.category}</span>
                <div className="font-mono text-sm font-semibold text-cyan-300 tabular-nums">
                  {item.formula}
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="flex flex-col gap-3 pb-4">
          <h3 className="text-sm font-semibold text-slate-200">Resumen de operación</h3>
          <ol className="flex flex-col gap-2.5">
            {BJT_KEY_CONCLUSIONS.map((text, idx) => (
              <li
                key={text}
                className="flex gap-3 text-sm text-slate-300 leading-relaxed bg-[#111827] border border-slate-800/80 rounded-lg p-3"
              >
                <span className="font-mono text-xs text-cyan-400 font-semibold mt-0.5 tabular-nums">
                  {String(idx + 1).padStart(2, '0')}.
                </span>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

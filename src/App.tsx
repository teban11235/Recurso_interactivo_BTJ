import React, { useState } from 'react';
import { BookOpen, GraduationCap, Sliders } from 'lucide-react';
import { MODULES, ModuleId, TEACHER_NAME } from './data/bjtContent';
import { ModulePhysics } from './components/ModulePhysics';
import { ModuleConfigurations } from './components/ModuleConfigurations';
import { ModuleAmplification } from './components/ModuleAmplification';
import { ModuleLimits } from './components/ModuleLimits';
import { ModuleTesting } from './components/ModuleTesting';
import { FormulaDrawer } from './components/FormulaDrawer';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('fisica');
  const [teachingMode, setTeachingMode] = useState<'guiada' | 'practica'>('guiada');
  const [formulasOpen, setFormulasOpen] = useState(false);

  const currentMeta = MODULES.find((m) => m.id === activeModule) ?? MODULES[0];

  return (
    <div className="min-h-screen bg-[#090D16] text-slate-100 flex flex-col">
      {/* Strict 3-Zone Top Bar Contract (gap-8, single-line controls, no extra chips) */}
      <header className="sticky top-0 z-30 bg-[#090D16]/95 backdrop-blur border-b border-slate-800/90">
        <div className="max-w-[1440px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveModule('fisica')}
            className="text-lg font-bold tracking-tight text-slate-50 hover:text-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Banco BJT
          </button>

          {/* Zone 2: 5 concise single-line text navigation links */}
          <nav
            className="hidden lg:flex items-center gap-6 text-sm font-medium"
            aria-label="Módulos interactivos BJT"
          >
            {MODULES.map((mod) => {
              const isActive = mod.id === activeModule;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModule(mod.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {mod.shortNav}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => setFormulasOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-cyan-500 text-slate-950 hover:bg-cyan-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="w-3.5 h-3.5" />
              Formulario BJT
            </button>
          </div>
        </div>

        {/* Mobile / Tablet horizontal module bar */}
        <div className="lg:hidden border-t border-slate-800/80 overflow-x-auto">
          <div className="flex items-center gap-4 px-6 py-2.5 text-xs font-medium">
            {MODULES.map((mod) => {
              const isActive = mod.id === activeModule;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => setActiveModule(mod.id)}
                  className={`pb-1 border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'border-cyan-400 text-cyan-300'
                      : 'border-transparent text-slate-400 hover:text-slate-100'
                  }`}
                >
                  {mod.shortNav}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Workbench Area */}
      <main className="flex-1 max-w-[1440px] w-full mx-auto px-6 py-7 flex flex-col gap-6">
        {/* Workspace Title & Didactic Mode Bar */}
        <section className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span className="text-cyan-400 font-medium">Docente: {TEACHER_NAME}</span>
              <span aria-hidden="true">·</span>
              <span>Transistores de Unión Bipolar (BJT)</span>
            </div>
            <h1 className="mt-1.5 text-2xl sm:text-3xl font-bold text-slate-50 tracking-tight">
              {currentMeta.title}
            </h1>
            <p className="mt-1.5 text-sm sm:text-[15px] text-slate-300 leading-relaxed">
              {currentMeta.subtitle}
            </p>
          </div>

          {/* Didactic Mode Switcher: Guided Class vs Free Practice */}
          <div className="flex flex-col gap-1.5 shrink-0">
            <span className="text-[11px] text-slate-400 md:text-right">Modo de sesión</span>
            <div className="inline-flex p-1 bg-[#111827] border border-slate-800 rounded-lg">
              <button
                type="button"
                onClick={() => setTeachingMode('guiada')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  teachingMode === 'guiada'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <GraduationCap className="w-3.5 h-3.5" />
                Explicación guiada
              </button>
              <button
                type="button"
                onClick={() => setTeachingMode('practica')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  teachingMode === 'practica'
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Práctica libre
              </button>
            </div>
          </div>
        </section>

        {/* Active Interactive Module */}
        <section aria-label={currentMeta.title}>
          {activeModule === 'fisica' && <ModulePhysics mode={teachingMode} />}
          {activeModule === 'configuraciones' && <ModuleConfigurations mode={teachingMode} />}
          {activeModule === 'amplificacion' && <ModuleAmplification mode={teachingMode} />}
          {activeModule === 'limites' && <ModuleLimits mode={teachingMode} />}
          {activeModule === 'pruebas' && <ModuleTesting mode={teachingMode} />}
        </section>
      </main>

      {/* Quiet Footer with Teacher Credit */}
      <footer className="border-t border-slate-800/80 mt-8">
        <div className="max-w-[1440px] mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-400">
          <span>
            Recurso didáctico interactivo · Transistores de Unión Bipolar (BJT)
          </span>
          <span>
            Docente: <strong className="text-slate-200 font-medium">{TEACHER_NAME}</strong>
          </span>
        </div>
      </footer>

      <FormulaDrawer open={formulasOpen} onClose={() => setFormulasOpen(false)} />
    </div>
  );
}

import React, { useState } from 'react';
import {
  computeCarrierPhysics,
  JunctionBias,
  TransistorType,
} from '../utils/bjtPhysics';
import {
  PHYSICS_CHALLENGES,
  PHYSICS_STEPS,
  TUBE_VS_BJT,
} from '../data/bjtContent';
import { GuidedPanel } from './GuidedPanel';
import { RotateCcw, History } from 'lucide-react';

interface ModulePhysicsProps {
  mode: 'guiada' | 'practica';
}

export const ModulePhysics: React.FC<ModulePhysicsProps> = ({ mode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [type, setType] = useState<TransistorType>('pnp');
  const [beBias, setBeBias] = useState<JunctionBias>('directa');
  const [cbBias, setCbBias] = useState<JunctionBias>('inversa');
  const [ieMa, setIeMa] = useState(5.0);
  const [icboUa, setIcboUa] = useState(15);
  const [showHistory, setShowHistory] = useState(false);

  const alpha = 0.985;
  const sim = computeCarrierPhysics(type, beBias, cbBias, ieMa, alpha, icboUa);

  const applyStep = (idx: number) => {
    setActiveStep(idx);
    const p = PHYSICS_STEPS[idx].preset;
    setType(p.type);
    setBeBias(p.beBias);
    setCbBias(p.cbBias);
    setIeMa(p.ieMa);
    if (p.showHistory !== undefined) setShowHistory(p.showHistory);
  };

  const resetToActive = () => {
    setType('pnp');
    setBeBias('directa');
    setCbBias('inversa');
    setIeMa(5.0);
    setIcboUa(15);
  };

  const outerLayer = type === 'pnp' ? 'p' : 'n';
  const baseLayer = type === 'pnp' ? 'n' : 'p';
  const majorityName = type === 'pnp' ? 'Huecos (+)' : 'Electrones (−)';
  const minorityName = type === 'pnp' ? 'Minoritarios (ICO)' : 'Minoritarios (ICO)';

  const toneClasses = {
    safe: 'text-emerald-400 border-emerald-800/70 bg-emerald-950/35',
    warn: 'text-amber-400 border-amber-800/70 bg-amber-950/35',
    danger: 'text-rose-400 border-rose-800/70 bg-rose-950/35',
    neutral: 'text-slate-300 border-slate-700 bg-slate-900/70',
  }[sim.regionTone];

  // Battery polarity symbols for B-E and C-B sources
  const beLeftPlus =
    (type === 'pnp' && beBias === 'directa') || (type === 'npn' && beBias === 'inversa');
  const cbRightPlus =
    (type === 'npn' && cbBias === 'inversa') || (type === 'pnp' && cbBias === 'directa');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage (65% -> 8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs text-slate-400">
                Corte transversal semiconductor · Relación grosor total / base = 150:1
              </span>
              <div className="mt-1 flex items-center gap-3">
                <span className={`text-xs font-mono px-2.5 py-1 rounded border ${toneClasses}`}>
                  {sim.regionLabel}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowHistory((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showHistory
                  ? 'bg-cyan-500/15 border-cyan-500/50 text-cyan-300'
                  : 'border-slate-700 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              {showHistory ? 'Ver corte semiconductor' : 'Bulbo vs. Transistor (1947)'}
            </button>
          </div>

          {!showHistory ? (
            <div className="w-full overflow-x-auto">
              <svg
                viewBox="0 0 760 390"
                className="w-full h-auto min-w-[540px]"
                role="img"
                aria-label={`Diagrama interactivo de estructura interna de un transistor ${type.toUpperCase()}`}
              >
                {/* Oscilloscope subtle grid */}
                <defs>
                  <pattern id="grid-phy" width="38" height="38" patternUnits="userSpaceOnUse">
                    <path
                      d="M 38 0 L 0 0 0 38"
                      fill="none"
                      stroke="#1E293B"
                      strokeWidth="0.7"
                      strokeOpacity="0.55"
                    />
                  </pattern>
                  <marker
                    id="arrow-cyan"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#06B6D4" />
                  </marker>
                  <marker
                    id="arrow-amber"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#F59E0B" />
                  </marker>
                  <marker
                    id="arrow-emerald"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="6"
                    markerHeight="6"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
                  </marker>
                </defs>

                <rect x="0" y="0" width="760" height="390" fill="url(#grid-phy)" rx="8" />

                {/* Dimension Callout 150:1 */}
                <line x1="150" y1="36" x2="610" y2="36" stroke="#64748B" strokeWidth="1" />
                <line x1="150" y1="30" x2="150" y2="42" stroke="#64748B" strokeWidth="1" />
                <line x1="610" y1="30" x2="610" y2="42" stroke="#64748B" strokeWidth="1" />
                <text x="380" y="28" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
                  Grosor total ≈ 0.150 pulg. (Relación 150 : 1 respecto a la Base)
                </text>

                {/* Base thin callout */}
                <line x1="352" y1="62" x2="408" y2="62" stroke="#06B6D4" strokeWidth="1.2" />
                <text x="380" y="55" textAnchor="middle" fill="#22D3EE" fontSize="10.5" fontFamily="JetBrains Mono">
                  Base ≈ 0.001 pulg.
                </text>

                {/* Semiconductor Body: Emitter, Base, Collector */}
                {/* Emitter */}
                <rect
                  x="150"
                  y="74"
                  width="202"
                  height="156"
                  fill={outerLayer === 'p' ? '#172554' : '#0F2933'}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                {/* Base */}
                <rect
                  x="352"
                  y="74"
                  width="56"
                  height="156"
                  fill={baseLayer === 'n' ? '#0F2933' : '#172554'}
                  stroke="#334155"
                  strokeWidth="1.5"
                />
                {/* Collector */}
                <rect
                  x="408"
                  y="74"
                  width="202"
                  height="156"
                  fill={outerLayer === 'p' ? '#172554' : '#0F2933'}
                  stroke="#334155"
                  strokeWidth="1.5"
                />

                {/* Depletion region B-E */}
                <rect
                  x={352 - sim.depletionBE / 2}
                  y="75"
                  width={sim.depletionBE}
                  height="154"
                  fill="#F59E0B"
                  fillOpacity="0.22"
                  stroke="#F59E0B"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />
                {/* Depletion region C-B */}
                <rect
                  x={408 - sim.depletionCB / 2}
                  y="75"
                  width={sim.depletionCB}
                  height="154"
                  fill="#F59E0B"
                  fillOpacity="0.22"
                  stroke="#F59E0B"
                  strokeWidth="1"
                  strokeDasharray="4 3"
                />

                {/* Layer Type & Doping Labels */}
                <text x="250" y="102" textAnchor="middle" fill="#E2E8F0" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans">
                  Emisor (tipo {outerLayer})
                </text>
                <text x="250" y="120" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="DM Sans">
                  Muy dopado
                </text>

                <text x="380" y="102" textAnchor="middle" fill="#22D3EE" fontSize="14" fontWeight="700" fontFamily="Plus Jakarta Sans">
                  {baseLayer}
                </text>
                <text x="380" y="118" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="DM Sans">
                  Base
                </text>

                <text x="510" y="102" textAnchor="middle" fill="#E2E8F0" fontSize="15" fontWeight="700" fontFamily="Plus Jakarta Sans">
                  Colector (tipo {outerLayer})
                </text>
                <text x="510" y="120" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="DM Sans">
                  Poco dopado
                </text>

                {/* Depletion Width Labels */}
                <text x="348" y="248" textAnchor="end" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
                  Barrera B-E ({beBias})
                </text>
                <text x="412" y="248" textAnchor="start" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
                  Barrera C-B ({cbBias})
                </text>

                {/* Animated Majority Carrier Flow */}
                {sim.majorityActive && (
                  <>
                    {/* Main stream from Emitter into Base and across to Collector (if active/sat) */}
                    {sim.icMa > 0.1 ? (
                      <>
                        <path
                          d="M 185 152 L 575 152"
                          fill="none"
                          stroke="#06B6D4"
                          strokeWidth={Math.min(7, 2.5 + sim.ieMa * 0.4)}
                          strokeDasharray="10 6"
                          className="animate-flow-right"
                          markerEnd="url(#arrow-cyan)"
                        />
                        <path
                          d="M 185 174 L 575 174"
                          fill="none"
                          stroke="#06B6D4"
                          strokeWidth={Math.min(5, 1.8 + sim.ieMa * 0.3)}
                          strokeOpacity="0.65"
                          strokeDasharray="10 6"
                          className="animate-flow-right"
                        />
                        <text x="265" y="143" textAnchor="middle" fill="#67E8F9" fontSize="11" fontFamily="DM Sans" fontWeight="500">
                          Flujo mayoritario: {majorityName}
                        </text>
                        {/* Small Base recombination branch */}
                        <path
                          d="M 325 186 Q 380 186 380 228"
                          fill="none"
                          stroke="#38BDF8"
                          strokeWidth="2"
                          strokeDasharray="6 6"
                          className="animate-flow-right"
                        />
                      </>
                    ) : (
                      /* Only B-E forward: all flow turns down into Base */
                      <path
                        d="M 185 162 L 364 162 Q 380 162 380 180 L 380 226"
                        fill="none"
                        stroke="#06B6D4"
                        strokeWidth="4"
                        strokeDasharray="10 6"
                        className="animate-flow-right"
                        markerEnd="url(#arrow-cyan)"
                      />
                    )}
                  </>
                )}

                {/* Animated Minority Leakage Current (ICBO) */}
                {sim.minorityActive && (
                  <>
                    <path
                      d="M 384 202 L 555 202"
                      fill="none"
                      stroke="#F59E0B"
                      strokeWidth="2"
                      strokeDasharray="5 7"
                      className="animate-flow-right"
                      markerEnd="url(#arrow-amber)"
                    />
                    <text x="510" y="218" textAnchor="middle" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
                      {minorityName} ≈ {sim.icboUa.toFixed(0)} µA
                    </text>
                  </>
                )}

                {/* External Circuit Wires */}
                {/* Emitter Wire */}
                <path d="M 150 152 L 80 152 L 80 326 L 200 326" fill="none" stroke="#64748B" strokeWidth="2" />
                {/* Base Wire */}
                <path d="M 380 230 L 380 326" fill="none" stroke="#64748B" strokeWidth="2" />
                {/* Collector Wire */}
                <path d="M 610 152 L 680 152 L 680 326 L 560 326" fill="none" stroke="#64748B" strokeWidth="2" />
                {/* Connecting lower bus to base */}
                <path d="M 260 326 L 500 326" fill="none" stroke="#64748B" strokeWidth="2" />

                {/* Terminal labels E, B, C */}
                <circle cx="150" cy="152" r="4.5" fill="#06B6D4" />
                <text x="128" y="142" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
                  E
                </text>

                <circle cx="380" cy="230" r="4.5" fill="#06B6D4" />
                <text x="394" y="274" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
                  B
                </text>

                <circle cx="610" cy="152" r="4.5" fill="#06B6D4" />
                <text x="624" y="142" fill="#E2E8F0" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
                  C
                </text>

                {/* Source VEE */}
                {beBias !== 'abierta' ? (
                  <g transform="translate(200, 304)">
                    <rect x="0" y="0" width="60" height="44" rx="6" fill="#111827" stroke="#334155" />
                    <line x1="22" y1="10" x2="22" y2="34" stroke="#E2E8F0" strokeWidth={beLeftPlus ? 2.5 : 1.5} />
                    <line x1="38" y1={beLeftPlus ? 16 : 10} x2="38" y2={beLeftPlus ? 28 : 34} stroke="#E2E8F0" strokeWidth={beLeftPlus ? 1.5 : 2.5} />
                    <text x="11" y="25" fill="#22D3EE" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      {beLeftPlus ? '+' : '−'}
                    </text>
                    <text x="45" y="25" fill="#94A3B8" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      {beLeftPlus ? '−' : '+'}
                    </text>
                    <text x="30" y="58" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontFamily="JetBrains Mono">
                      VEE ({beBias})
                    </text>
                  </g>
                ) : (
                  <g transform="translate(200, 308)">
                    <line x1="0" y1="18" x2="18" y2="18" stroke="#64748B" strokeWidth="2" />
                    <line x1="42" y1="18" x2="60" y2="18" stroke="#64748B" strokeWidth="2" />
                    <circle cx="18" cy="18" r="3" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                    <circle cx="42" cy="18" r="3" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                    <text x="30" y="42" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
                      VEE abierto
                    </text>
                  </g>
                )}

                {/* Source VCC */}
                {cbBias !== 'abierta' ? (
                  <g transform="translate(500, 304)">
                    <rect x="0" y="0" width="60" height="44" rx="6" fill="#111827" stroke="#334155" />
                    <line x1="22" y1={cbRightPlus ? 16 : 10} x2="22" y2={cbRightPlus ? 28 : 34} stroke="#E2E8F0" strokeWidth={cbRightPlus ? 1.5 : 2.5} />
                    <line x1="38" y1="10" x2="38" y2="34" stroke="#E2E8F0" strokeWidth={cbRightPlus ? 2.5 : 1.5} />
                    <text x="10" y="25" fill="#94A3B8" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      {cbRightPlus ? '−' : '+'}
                    </text>
                    <text x="45" y="25" fill="#22D3EE" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      {cbRightPlus ? '+' : '−'}
                    </text>
                    <text x="30" y="58" textAnchor="middle" fill="#CBD5E1" fontSize="11.5" fontFamily="JetBrains Mono">
                      VCC ({cbBias})
                    </text>
                  </g>
                ) : (
                  <g transform="translate(500, 308)">
                    <line x1="0" y1="18" x2="18" y2="18" stroke="#64748B" strokeWidth="2" />
                    <line x1="42" y1="18" x2="60" y2="18" stroke="#64748B" strokeWidth="2" />
                    <circle cx="18" cy="18" r="3" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                    <circle cx="42" cy="18" r="3" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                    <text x="30" y="42" textAnchor="middle" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
                      VCC abierto
                    </text>
                  </g>
                )}

                {/* Live Current Readout Labels on Wires */}
                <text x="95" y="132" fill="#10B981" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">
                  IE = {sim.ieMa.toFixed(2)} mA
                </text>
                <text x="668" y="132" textAnchor="end" fill="#06B6D4" fontSize="12" fontWeight="600" fontFamily="JetBrains Mono">
                  IC = {sim.icMa.toFixed(2)} mA
                </text>
                <text x="394" y="294" fill="#F59E0B" fontSize="11.5" fontWeight="600" fontFamily="JetBrains Mono">
                  IB = {sim.ibUa.toFixed(1)} µA
                </text>
              </svg>
            </div>
          ) : (
            /* Historical Comparison: Vacuum Tube vs Solid-State Transistor */
            <div className="flex flex-col gap-4 py-2">
              <div className="bg-[#111827] border border-slate-800 rounded-lg p-4">
                <h4 className="text-sm font-semibold text-slate-100">
                  De los tubos de vacío (1904–1947) al transistor de estado sólido
                </h4>
                <p className="mt-1.5 text-sm text-slate-300 leading-relaxed">
                  El 23 de diciembre de 1947, Walter H. Brattain y John Bardeen (junto a William Shockley en los Laboratorios Bell, premios Nobel en 1956) demostraron la acción amplificadora del primer transistor de punto de contacto, inaugurando la era de la electrónica moderna de estado sólido.
                </p>
              </div>
              <div className="overflow-x-auto border border-slate-800 rounded-lg">
                <table className="w-full text-left text-sm">
                  <thead className="bg-[#111827] text-xs text-slate-400 border-b border-slate-800">
                    <tr>
                      <th className="py-2.5 px-4 font-medium">Característica</th>
                      <th className="py-2.5 px-4 font-medium">Tubo de vacío (bulbo)</th>
                      <th className="py-2.5 px-4 font-medium text-cyan-300">Transistor BJT (estado sólido)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/80 text-slate-300">
                    {TUBE_VS_BJT.map((row) => (
                      <tr key={row.criterion} className="bg-[#0B1220]">
                        <td className="py-3 px-4 font-medium text-slate-100">{row.criterion}</td>
                        <td className="py-3 px-4 text-slate-400">{row.tube}</td>
                        <td className="py-3 px-4 text-emerald-300">{row.bjt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Contextual physics interpretation bar */}
          <div className="border-t border-slate-800/80 pt-3.5 text-sm text-slate-300 leading-relaxed">
            {sim.summary}
          </div>
        </div>

        {/* Kirchhoff Live Metrics Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400">Corriente de emisor (IE)</span>
            <div className="mt-1 flex items-baseline">
              <span className="text-2xl font-mono font-semibold text-emerald-400 tabular-nums">
                {sim.ieMa.toFixed(2)}
              </span>
              <span className="text-xs font-mono text-slate-400 ml-1.5">mA</span>
            </div>
            <span className="text-xs text-slate-400 mt-1 block">Siempre es la corriente mayor</span>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400">Corriente de colector (IC)</span>
            <div className="mt-1 flex items-baseline">
              <span className="text-2xl font-mono font-semibold text-cyan-400 tabular-nums">
                {sim.icMa.toFixed(2)}
              </span>
              <span className="text-xs font-mono text-slate-400 ml-1.5">mA</span>
            </div>
            <span className="text-xs text-slate-400 mt-1 block">
              Mayoritarios + ICBO ({sim.icboUa.toFixed(0)} µA)
            </span>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4">
            <span className="text-xs text-slate-400">Corriente de base (IB)</span>
            <div className="mt-1 flex items-baseline">
              <span className="text-2xl font-mono font-semibold text-amber-400 tabular-nums">
                {sim.ibUa.toFixed(1)}
              </span>
              <span className="text-xs font-mono text-slate-400 ml-1.5">µA</span>
            </div>
            <span className="text-xs font-mono text-slate-400 mt-1 block tabular-nums">
              IE = IC + IB verificada
            </span>
          </div>
        </div>
      </div>

      {/* Right Control & Concept Console (35% -> 4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <GuidedPanel
          mode={mode}
          steps={PHYSICS_STEPS}
          activeStep={activeStep}
          onSelectStep={applyStep}
          challenges={PHYSICS_CHALLENGES}
        />

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-100">Controles de polarización</h3>
            <button
              type="button"
              onClick={resetToActive}
              className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Región activa
            </button>
          </div>

          {/* Transistor Type */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Tipo de transistor BJT</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(['pnp', 'npn'] as TransistorType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-2 px-3 rounded-md text-xs font-semibold uppercase tracking-wide transition-colors cursor-pointer ${
                    type === t
                      ? 'bg-cyan-500 text-slate-950'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  {t} ({t === 'pnp' ? 'p-n-p' : 'n-p-n'})
                </button>
              ))}
            </div>
          </div>

          {/* Junction B-E Bias */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Unión Base–Emisor (VEE)</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(['directa', 'abierta', 'inversa'] as JunctionBias[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setBeBias(b)}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                    beBias === b
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Junction C-B Bias */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Unión Colector–Base (VCC)</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(['directa', 'abierta', 'inversa'] as JunctionBias[]).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => setCbBias(b)}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                    cbBias === b
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {b}
                </button>
              ))}
            </div>
          </div>

          {/* Emitter drive slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-ie" className="text-slate-300">
                Inyección en emisor (IE)
              </label>
              <span className="font-mono text-cyan-300 tabular-nums">
                {ieMa.toFixed(1)} mA
              </span>
            </div>
            <input
              id="slider-ie"
              type="range"
              min={1}
              max={10}
              step={0.5}
              value={ieMa}
              onChange={(e) => setIeMa(parseFloat(e.target.value))}
              className="bench-slider"
            />
          </div>

          {/* Thermal Leakage ICBO slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-icbo" className="text-slate-300">
                Corriente de fuga térmica (ICBO)
              </label>
              <span className="font-mono text-amber-300 tabular-nums">
                {icboUa} µA
              </span>
            </div>
            <input
              id="slider-icbo"
              type="range"
              min={1}
              max={80}
              step={1}
              value={icboUa}
              onChange={(e) => setIcboUa(parseInt(e.target.value, 10))}
              className="bench-slider"
            />
            <span className="text-[11px] text-slate-400">
              Aumenta rápidamente al elevarse la temperatura de la unión.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

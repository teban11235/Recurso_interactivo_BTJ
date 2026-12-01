import React, { useState } from 'react';
import {
  computeCECollectorCurrent,
  computeCommonBaseAmp,
} from '../utils/bjtPhysics';
import { AMP_CHALLENGES, AMP_STEPS } from '../data/bjtContent';
import { GuidedPanel } from './GuidedPanel';

interface ModuleAmplificationProps {
  mode: 'guiada' | 'practica';
}

export const ModuleAmplification: React.FC<ModuleAmplificationProps> = ({ mode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [subView, setSubView] = useState<'amplificador' | 'alfa-beta'>('amplificador');

  // Common-base amplification parameters
  const [viMv, setViMv] = useState(200);
  const [riOhm, setRiOhm] = useState(20);
  const [rlKohm, setRlKohm] = useState(5.0);
  const [alphaAc, setAlphaAc] = useState(1.0);

  // Alpha / Beta graphical analyzer parameters
  const [curveIdeal, setCurveIdeal] = useState(false);
  const [qVce, setQVce] = useState(7.5);
  const [qIbUa, setQIbUa] = useState(25);
  const [deltaIbUa, setDeltaIbUa] = useState(10);

  // Quick converter state
  const [convBeta, setConvBeta] = useState(150);

  const applyStep = (idx: number) => {
    setActiveStep(idx);
    const p = AMP_STEPS[idx].preset;
    setSubView(p.subView);
    setViMv(p.viMv);
    setRiOhm(p.riOhm);
    setRlKohm(p.rlKohm);
    setAlphaAc(p.alphaAc);
    setCurveIdeal(p.curveIdeal);
    setQVce(p.qVce);
    setQIbUa(p.qIbUa);
    setDeltaIbUa(p.deltaIbUa);
  };

  const amp = computeCommonBaseAmp(viMv, riOhm, rlKohm, alphaAc);

  // Beta AC / DC graphical calculations at Q point
  const ib1 = Math.max(5, qIbUa - deltaIbUa / 2);
  const ib2 = Math.min(85, qIbUa + deltaIbUa / 2);
  const opts = { ideal: curveIdeal, baseBeta: curveIdeal ? 200 : 102, icboUa: curveIdeal ? 0 : 1.0 };
  const icQ = computeCECollectorCurrent(qVce, qIbUa, opts);
  const ic1 = computeCECollectorCurrent(qVce, ib1, opts);
  const ic2 = computeCECollectorCurrent(qVce, ib2, opts);
  const deltaIcMa = ic2 - ic1;
  const betaCd = qIbUa > 0 ? (icQ * 1000) / qIbUa : 0;
  const betaCa = ib2 > ib1 ? (deltaIcMa * 1000) / (ib2 - ib1) : 0;
  const alphaFromBetaCd = betaCd / (betaCd + 1);

  // Oscilloscope sine paths for Amplifier view
  const buildWave = (ampPx: number, centerY: number) => {
    const pts: string[] = [];
    for (let x = 0; x <= 320; x += 4) {
      const rad = (x / 320) * Math.PI * 4;
      const y = centerY - Math.sin(rad) * ampPx;
      pts.push(`${x === 0 ? 'M' : 'L'} ${x + 30} ${y.toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const viAmpPx = Math.min(28, Math.max(4, (viMv / 500) * 26));
  const vlAmpPx = Math.min(62, Math.max(8, (amp.vlV / 60) * 58));

  // Graph mapping for Beta analyzer
  const W = 640;
  const H = 310;
  const padL = 54;
  const padR = 46;
  const padT = 22;
  const padB = 38;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;
  const maxI = curveIdeal ? 14 : 9;
  const mapX = (v: number) => padL + (v / 25) * plotW;
  const mapY = (iMa: number) => padT + plotH - (Math.min(maxI, Math.max(0, iMa)) / maxI) * plotH;

  const ibFamily = curveIdeal ? [0, 10, 20, 30, 40, 50, 60] : [0, 10, 20, 30, 40, 50, 60, 70];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage (8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        {/* Sub-view switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-[#111827] border border-slate-800 rounded-lg">
            <button
              type="button"
              onClick={() => setSubView('amplificador')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                subView === 'amplificador'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Acción amplificadora (Base Común)
            </button>
            <button
              type="button"
              onClick={() => setSubView('alfa-beta')}
              className={`px-4 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                subView === 'alfa-beta'
                  ? 'bg-cyan-500 text-slate-950'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              Medidor gráfico βcd / βca y α
            </button>
          </div>

          <span className="text-xs font-mono text-slate-400">
            {subView === 'amplificador'
              ? 'transferencia + resistor → transistor'
              : 'hFE = βcd  ·  hfe = βca'}
          </span>
        </div>

        {subView === 'amplificador' ? (
          <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
            {/* AC Small-Signal Circuit + Dual Channel Scope */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* Circuit SVG */}
              <div className="md:col-span-6 bg-[#090D16] border border-slate-800/90 rounded-lg p-3">
                <span className="text-xs font-medium text-slate-300 block mb-2">
                  Modelo de transferencia de impedancia (CA)
                </span>
                <svg viewBox="0 0 360 215" className="w-full h-auto">
                  {/* Low resistance input loop */}
                  <rect x="24" y="34" width="128" height="148" rx="6" fill="#10B981" fillOpacity="0.06" stroke="#10B981" strokeOpacity="0.3" strokeDasharray="4 4" />
                  <text x="88" y="50" textAnchor="middle" fill="#34D399" fontSize="10" fontFamily="JetBrains Mono">
                    Baja R entrada ({riOhm} Ω)
                  </text>

                  {/* High resistance output loop */}
                  <rect x="208" y="34" width="132" height="148" rx="6" fill="#06B6D4" fillOpacity="0.06" stroke="#06B6D4" strokeOpacity="0.3" strokeDasharray="4 4" />
                  <text x="274" y="50" textAnchor="middle" fill="#22D3EE" fontSize="10" fontFamily="JetBrains Mono">
                    Alta R salida ({rlKohm.toFixed(1)} kΩ)
                  </text>

                  {/* Transistor block */}
                  <rect x="158" y="70" width="44" height="32" rx="4" fill="#1E293B" stroke="#06B6D4" strokeWidth="1.5" />
                  <text x="180" y="90" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">
                    BJT
                  </text>

                  {/* Wires */}
                  <path d="M 54 86 L 158 86" fill="none" stroke="#94A3B8" strokeWidth="2" />
                  <path d="M 202 86 L 312 86 L 312 104" fill="none" stroke="#94A3B8" strokeWidth="2" />
                  <path d="M 312 150 L 312 166 L 54 166 L 54 142" fill="none" stroke="#94A3B8" strokeWidth="2" />
                  <path d="M 180 102 L 180 166" fill="none" stroke="#94A3B8" strokeWidth="2" />

                  {/* Source Vi */}
                  <circle cx="54" cy="114" r="18" fill="#111827" stroke="#F59E0B" strokeWidth="1.8" />
                  <path d="M 45 114 Q 50 104 54 114 T 63 114" fill="none" stroke="#F59E0B" strokeWidth="1.8" />
                  <text x="54" y="196" textAnchor="middle" fill="#FBBF24" fontSize="11" fontFamily="JetBrains Mono">
                    Vi = {viMv} mV
                  </text>

                  {/* Resistor RL */}
                  <rect x="302" y="104" width="20" height="46" rx="3" fill="#111827" stroke="#06B6D4" strokeWidth="1.8" />
                  <text x="276" y="132" textAnchor="end" fill="#67E8F9" fontSize="11" fontFamily="JetBrains Mono">
                    RL
                  </text>
                  <text x="305" y="196" textAnchor="middle" fill="#22D3EE" fontSize="11" fontFamily="JetBrains Mono">
                    VL = {amp.vlV.toFixed(1)} V
                  </text>

                  {/* Current flow arrows */}
                  <text x="110" y="78" textAnchor="middle" fill="#10B981" fontSize="10.5" fontFamily="JetBrains Mono">
                    Ii = {amp.iiMa.toFixed(1)} mA →
                  </text>
                  <text x="256" y="78" textAnchor="middle" fill="#22D3EE" fontSize="10.5" fontFamily="JetBrains Mono">
                    IL = {amp.ilMa.toFixed(1)} mA →
                  </text>
                </svg>
              </div>

              {/* Dual-channel Oscilloscope SVG */}
              <div className="md:col-span-6 bg-[#090D16] border border-slate-800/90 rounded-lg p-3">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="font-medium text-slate-300">Osciloscopio doble trazo</span>
                  <span className="font-mono text-emerald-400">En fase (0°)</span>
                </div>
                <svg viewBox="0 0 380 215" className="w-full h-auto">
                  {/* Graticule */}
                  {[40, 80, 120, 160, 200, 240, 280, 320].map((x) => (
                    <line key={x} x1={x} y1="16" x2={x} y2="198" stroke="#1E293B" strokeWidth="0.8" />
                  ))}
                  {[36, 76, 116, 156, 196].map((y) => (
                    <line key={y} x1="24" y1={y} x2="356" y2={y} stroke="#1E293B" strokeWidth="0.8" />
                  ))}
                  {/* Channel 1 Center (Vi) */}
                  <line x1="24" y1="56" x2="356" y2="56" stroke="#334155" strokeDasharray="3 3" />
                  <path d={buildWave(viAmpPx, 56)} fill="none" stroke="#F59E0B" strokeWidth="2.2" />
                  <text x="30" y="28" fill="#FBBF24" fontSize="10.5" fontFamily="JetBrains Mono">
                    CH1 · Entrada Vi = {viMv} mV
                  </text>

                  {/* Channel 2 Center (VL) */}
                  <line x1="24" y1="142" x2="356" y2="142" stroke="#334155" strokeDasharray="3 3" />
                  <path d={buildWave(vlAmpPx, 142)} fill="none" stroke="#06B6D4" strokeWidth="2.5" />
                  <text x="30" y="106" fill="#22D3EE" fontSize="10.5" fontFamily="JetBrains Mono">
                    CH2 · Salida VL = {amp.vlV.toFixed(1)} V (Av = {amp.av.toFixed(1)})
                  </text>
                </svg>
              </div>
            </div>

            {/* Live step-by-step math readout */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
              <div className="bg-[#111827] border border-slate-800 rounded-lg p-3">
                <span className="text-[11px] text-slate-400">Corriente entrada Ii</span>
                <div className="font-mono text-xl font-semibold text-emerald-400 tabular-nums mt-0.5">
                  {amp.iiMa.toFixed(2)} <span className="text-xs text-slate-400">mA</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">Vi / Ri</span>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-lg p-3">
                <span className="text-[11px] text-slate-400">Corriente carga IL</span>
                <div className="font-mono text-xl font-semibold text-cyan-400 tabular-nums mt-0.5">
                  {amp.ilMa.toFixed(2)} <span className="text-xs text-slate-400">mA</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">αca · Ii</span>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-lg p-3">
                <span className="text-[11px] text-slate-400">Voltaje salida VL</span>
                <div className="font-mono text-xl font-semibold text-cyan-300 tabular-nums mt-0.5">
                  {amp.vlV.toFixed(2)} <span className="text-xs text-slate-400">V</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">IL · RL</span>
              </div>
              <div className="bg-[#111827] border border-cyan-500/40 rounded-lg p-3">
                <span className="text-[11px] text-cyan-300">Ganancia de voltaje Av</span>
                <div className="font-mono text-xl font-bold text-amber-300 tabular-nums mt-0.5">
                  {amp.av.toFixed(1)} <span className="text-xs text-slate-400">V/V</span>
                </div>
                <span className="text-[11px] font-mono text-slate-400">VL / Vi (Ai &lt; 1)</span>
              </div>
            </div>
          </div>
        ) : (
          /* Graphical Alpha / Beta Analyzer */
          <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs text-slate-300">
                Determinación de βca (hfe) y βcd (hFE) a VCE = {qVce.toFixed(1)} V constante
              </span>
              <div className="inline-flex p-0.5 bg-[#111827] border border-slate-800 rounded-md">
                <button
                  type="button"
                  onClick={() => setCurveIdeal(false)}
                  className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                    !curveIdeal ? 'bg-slate-800 text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  Curvas reales
                </button>
                <button
                  type="button"
                  onClick={() => setCurveIdeal(true)}
                  className={`px-3 py-1 rounded text-xs font-medium cursor-pointer ${
                    curveIdeal ? 'bg-slate-800 text-cyan-300' : 'text-slate-400'
                  }`}
                >
                  Curvas ideales (βca = βcd)
                </button>
              </div>
            </div>

            <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto bg-[#090D16] rounded-lg border border-slate-800/80">
              {/* Grid */}
              {[0, 5, 10, 15, 20, 25].map((v) => (
                <g key={v}>
                  <line x1={mapX(v)} y1={padT} x2={mapX(v)} y2={padT + plotH} stroke="#1E293B" strokeWidth="0.8" />
                  <text x={mapX(v)} y={H - 14} textAnchor="middle" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono">
                    {v}
                  </text>
                </g>
              ))}
              {Array.from({ length: Math.floor(maxI / 2) + 1 }, (_, k) => k * 2).map((val) => (
                <g key={val}>
                  <line x1={padL} y1={mapY(val)} x2={W - padR} y2={mapY(val)} stroke="#1E293B" strokeWidth="0.8" />
                  <text x={padL - 8} y={mapY(val) + 3} textAnchor="end" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono">
                    {val}
                  </text>
                </g>
              ))}
              <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
              <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
              <text x={padL + 6} y={15} fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
                IC (mA)
              </text>
              <text x={W - padR} y={H - 2} textAnchor="end" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
                VCE (V)
              </text>

              {/* Curve family */}
              {ibFamily.map((ib) => {
                const pts: string[] = [];
                for (let s = 0; s <= 55; s++) {
                  const v = (s / 55) * 25;
                  const yVal = computeCECollectorCurrent(v, ib, opts);
                  pts.push(`${s === 0 ? 'M' : 'L'} ${mapX(v).toFixed(1)} ${mapY(yVal).toFixed(1)}`);
                }
                const endY = mapY(computeCECollectorCurrent(25, ib, opts));
                return (
                  <g key={ib}>
                    <path d={pts.join(' ')} fill="none" stroke="#06B6D4" strokeOpacity="0.55" strokeWidth="1.4" />
                    {endY > padT + 6 && (
                      <text x={W - padR + 4} y={endY + 3} fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono">
                        {ib}µA
                      </text>
                    )}
                  </g>
                );
              })}

              {/* Vertical constant VCE line */}
              <line
                x1={mapX(qVce)}
                y1={padT}
                x2={mapX(qVce)}
                y2={padT + plotH}
                stroke="#F59E0B"
                strokeWidth="1.5"
                strokeDasharray="5 4"
              />

              {/* Horizontal projections for IC1 and IC2 */}
              <line x1={padL} y1={mapY(ic1)} x2={mapX(qVce)} y2={mapY(ic1)} stroke="#10B981" strokeDasharray="3 3" />
              <line x1={padL} y1={mapY(ic2)} x2={mapX(qVce)} y2={mapY(ic2)} stroke="#10B981" strokeDasharray="3 3" />

              {/* Highlighted Delta IC bracket */}
              <line
                x1={mapX(qVce)}
                y1={mapY(ic1)}
                x2={mapX(qVce)}
                y2={mapY(ic2)}
                stroke="#10B981"
                strokeWidth="4"
              />

              {/* Points IC1, Q, IC2 */}
              <circle cx={mapX(qVce)} cy={mapY(ic1)} r="4" fill="#10B981" />
              <circle cx={mapX(qVce)} cy={mapY(ic2)} r="4" fill="#10B981" />
              <circle cx={mapX(qVce)} cy={mapY(icQ)} r="5.5" fill="#F59E0B" stroke="#090D16" strokeWidth="1.5" />

              {/* Labels */}
              <text x={mapX(qVce) + 8} y={mapY(icQ) + 4} fill="#FDE68A" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
                Punto Q (IB = {qIbUa} µA)
              </text>
              <text x={padL + 8} y={(mapY(ic1) + mapY(ic2)) / 2 + 4} fill="#34D399" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono">
                ΔIC = {deltaIcMa.toFixed(2)} mA
              </text>
            </svg>

            {/* Beta CA vs Beta CD comparison cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="bg-[#111827] border border-emerald-800/60 rounded-lg p-3.5">
                <span className="text-xs text-emerald-300">Beta de CA (βca = hfe)</span>
                <div className="font-mono text-2xl font-bold text-emerald-400 tabular-nums mt-1">
                  {betaCa.toFixed(1)}
                </div>
                <span className="text-[11px] font-mono text-slate-400 block mt-1 tabular-nums">
                  ({ic2.toFixed(2)} − {ic1.toFixed(2)}) mA / {ib2 - ib1} µA
                </span>
              </div>
              <div className="bg-[#111827] border border-amber-800/60 rounded-lg p-3.5">
                <span className="text-xs text-amber-300">Beta de CD (βcd = hFE)</span>
                <div className="font-mono text-2xl font-bold text-amber-400 tabular-nums mt-1">
                  {betaCd.toFixed(1)}
                </div>
                <span className="text-[11px] font-mono text-slate-400 block mt-1 tabular-nums">
                  {icQ.toFixed(2)} mA / {qIbUa} µA
                </span>
              </div>
              <div className="bg-[#111827] border border-slate-800 rounded-lg p-3.5">
                <span className="text-xs text-cyan-300">Alfa equivalente (αcd)</span>
                <div className="font-mono text-2xl font-bold text-cyan-400 tabular-nums mt-1">
                  {alphaFromBetaCd.toFixed(4)}
                </div>
                <span className="text-[11px] font-mono text-slate-400 block mt-1">
                  β / (β + 1)
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Interactive Alpha <-> Beta Converter Bar */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-col gap-1 min-w-[200px] flex-1">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="conv-beta" className="text-slate-300 font-medium">
                Conversor rápido α ↔ β (ajusta β)
              </label>
              <span className="font-mono text-cyan-300 tabular-nums">β = {convBeta}</span>
            </div>
            <input
              id="conv-beta"
              type="range"
              min={20}
              max={400}
              step={5}
              value={convBeta}
              onChange={(e) => setConvBeta(parseInt(e.target.value, 10))}
              className="bench-slider"
            />
          </div>
          <div className="flex items-center gap-6 font-mono text-sm tabular-nums">
            <div>
              <span className="text-xs text-slate-400 block">α = β / (β + 1)</span>
              <span className="text-cyan-300 font-semibold">
                {(convBeta / (convBeta + 1)).toFixed(4)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">Si IB = 20 µA → IC</span>
              <span className="text-emerald-400 font-semibold">
                {((convBeta * 20) / 1000).toFixed(2)} mA
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-400 block">IE = (β + 1)·IB</span>
              <span className="text-amber-300 font-semibold">
                {(((convBeta + 1) * 20) / 1000).toFixed(2)} mA
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Console (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <GuidedPanel
          mode={mode}
          steps={AMP_STEPS}
          activeStep={activeStep}
          onSelectStep={applyStep}
          challenges={AMP_CHALLENGES}
        />

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-slate-100">
            {subView === 'amplificador' ? 'Parámetros de la etapa amplificadora' : 'Posición del punto Q y barrido ΔIB'}
          </h3>

          {subView === 'amplificador' ? (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-vi" className="text-slate-300">Voltaje señal de entrada (Vi)</label>
                  <span className="font-mono text-amber-300 tabular-nums">{viMv} mV</span>
                </div>
                <input
                  id="s-vi"
                  type="range"
                  min={50}
                  max={500}
                  step={10}
                  value={viMv}
                  onChange={(e) => setViMv(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-ri" className="text-slate-300">Resistencia de entrada (Ri)</label>
                  <span className="font-mono text-emerald-300 tabular-nums">{riOhm} Ω</span>
                </div>
                <input
                  id="s-ri"
                  type="range"
                  min={10}
                  max={120}
                  step={5}
                  value={riOhm}
                  onChange={(e) => setRiOhm(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-rl" className="text-slate-300">Resistor de carga (RL)</label>
                  <span className="font-mono text-cyan-300 tabular-nums">{rlKohm.toFixed(1)} kΩ</span>
                </div>
                <input
                  id="s-rl"
                  type="range"
                  min={0.5}
                  max={10}
                  step={0.5}
                  value={rlKohm}
                  onChange={(e) => setRlKohm(parseFloat(e.target.value))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-alpha" className="text-slate-300">Factor de transferencia (αca)</label>
                  <span className="font-mono text-slate-200 tabular-nums">{alphaAc.toFixed(3)}</span>
                </div>
                <input
                  id="s-alpha"
                  type="range"
                  min={0.9}
                  max={1.0}
                  step={0.005}
                  value={alphaAc}
                  onChange={(e) => setAlphaAc(parseFloat(e.target.value))}
                  className="bench-slider"
                />
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-qvce" className="text-slate-300">Voltaje fijo VCE del punto Q</label>
                  <span className="font-mono text-amber-300 tabular-nums">{qVce.toFixed(1)} V</span>
                </div>
                <input
                  id="s-qvce"
                  type="range"
                  min={3}
                  max={22}
                  step={0.5}
                  value={qVce}
                  onChange={(e) => setQVce(parseFloat(e.target.value))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-qib" className="text-slate-300">Corriente de base en Q (IB)</label>
                  <span className="font-mono text-cyan-300 tabular-nums">{qIbUa} µA</span>
                </div>
                <input
                  id="s-qib"
                  type="range"
                  min={15}
                  max={curveIdeal ? 50 : 60}
                  step={5}
                  value={qIbUa}
                  onChange={(e) => setQIbUa(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="s-dib" className="text-slate-300">Ventana incremental ΔIB</label>
                  <span className="font-mono text-emerald-300 tabular-nums">{deltaIbUa} µA</span>
                </div>
                <input
                  id="s-dib"
                  type="range"
                  min={5}
                  max={20}
                  step={5}
                  value={deltaIbUa}
                  onChange={(e) => setDeltaIbUa(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

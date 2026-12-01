import React, { useRef, useState } from 'react';
import {
  computeCBCollectorCurrent,
  computeCECollectorCurrent,
  computeInputCurrent,
  ConfigurationType,
  evaluateConfigRegion,
  InputModelMode,
  TransistorType,
} from '../utils/bjtPhysics';
import { CONFIG_CHALLENGES, CONFIG_STEPS } from '../data/bjtContent';
import { GuidedPanel } from './GuidedPanel';

interface ModuleConfigurationsProps {
  mode: 'guiada' | 'practica';
}

export const ModuleConfigurations: React.FC<ModuleConfigurationsProps> = ({ mode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [config, setConfig] = useState<ConfigurationType>('ec');
  const [type, setType] = useState<TransistorType>('npn');
  const [inputMode, setInputMode] = useState<InputModelMode>('real');
  const [vOut, setVOut] = useState(10); // VCB (-1..20) for BC, VCE (0..20) for EC/CC
  const [driveInput, setDriveInput] = useState(30); // IE (0..7 mA) for BC, IB (0..80 uA) for EC/CC
  const [dragging, setDragging] = useState(false);

  const outputSvgRef = useRef<SVGSVGElement | null>(null);

  const applyStep = (idx: number) => {
    setActiveStep(idx);
    const p = CONFIG_STEPS[idx].preset;
    setConfig(p.config);
    setType(p.type);
    setInputMode(p.inputMode);
    setVOut(p.vOut);
    setDriveInput(p.driveInput);
  };

  const handleConfigChange = (next: ConfigurationType) => {
    setConfig(next);
    if (next === 'bc') {
      setVOut(10);
      setDriveInput(4);
    } else {
      setVOut(10);
      setDriveInput(30);
    }
  };

  const regionInfo = evaluateConfigRegion(config, vOut, driveInput);

  // Output current at Q-point
  const qOutputMa =
    config === 'bc'
      ? computeCBCollectorCurrent(vOut, driveInput, 0.99)
      : computeCECollectorCurrent(vOut, driveInput, { baseBeta: 105, icboUa: 1.0 }) *
        (config === 'cc' ? 1.01 : 1.0);

  // Compute approximate VBE for current drive level
  const approxVbe =
    driveInput <= 0.05
      ? 0.0
      : inputMode === 'ideal'
      ? 0.7
      : inputMode === 'piecewise'
      ? 0.7 + (driveInput / (config === 'bc' ? 8 : 100)) * 0.1
      : 0.68 + Math.log(1 + driveInput) * 0.022;

  /* ---------- OUTPUT SVG COORDINATE MAPPING ---------- */
  const padL = 52;
  const padR = 26;
  const padT = 22;
  const padB = 38;
  const W = 470;
  const H = 290;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const vMin = config === 'bc' ? -1.5 : 0;
  const vMax = 20;
  const iMax = config === 'bc' ? 8 : 9;

  const mapX = (v: number) => padL + ((v - vMin) / (vMax - vMin)) * plotW;
  const mapY = (iMa: number) => padT + plotH - (Math.min(iMax, Math.max(0, iMa)) / iMax) * plotH;

  const updateFromPointer = (clientX: number, clientY: number) => {
    const svg = outputSvgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const xSvg = ((clientX - rect.left) / rect.width) * W;
    const ySvg = ((clientY - rect.top) / rect.height) * H;
    const vRaw = vMin + ((xSvg - padL) / plotW) * (vMax - vMin);
    const iRaw = iMax - ((ySvg - padT) / plotH) * iMax;

    const clampedV = Math.max(vMin + 0.1, Math.min(vMax, vRaw));
    setVOut(Number(clampedV.toFixed(2)));

    if (config === 'bc') {
      const nextIe = Math.max(0, Math.min(7, iRaw));
      setDriveInput(Number(nextIe.toFixed(1)));
    } else {
      // Invert approx IC ~ 0.105 * IB (mA)
      const approxIb = Math.max(0, Math.min(80, (iRaw / 0.108)));
      setDriveInput(Math.round(approxIb));
    }
  };

  // Build curve family paths for Output Chart
  const curveSteps = config === 'bc' ? [0, 1, 2, 3, 4, 5, 6, 7] : [0, 10, 20, 30, 40, 50, 60, 70];
  const outputCurves = curveSteps.map((level) => {
    const pts: string[] = [];
    const samples = 60;
    for (let s = 0; s <= samples; s++) {
      const v = vMin + (s / samples) * (vMax - vMin);
      const val =
        config === 'bc'
          ? computeCBCollectorCurrent(v, level, 0.99)
          : computeCECollectorCurrent(v, level, { baseBeta: 105, icboUa: 1.0 }) *
            (config === 'cc' ? 1.01 : 1.0);
      pts.push(`${s === 0 ? 'M' : 'L'} ${mapX(v).toFixed(1)} ${mapY(val).toFixed(1)}`);
    }
    return { level, d: pts.join(' '), endY: mapY(config === 'bc' ? computeCBCollectorCurrent(vMax, level, 0.99) : computeCECollectorCurrent(vMax, level, { baseBeta: 105, icboUa: 1.0 })) };
  });

  // Build Input Curve paths (VBE 0..1.0 V)
  const inW = 300;
  const inH = 290;
  const inPadL = 46;
  const inPadR = 18;
  const inPlotW = inW - inPadL - inPadR;
  const inMaxI = config === 'bc' ? 8 : 100;
  const mapInX = (vbe: number) => inPadL + (vbe / 1.0) * inPlotW;
  const mapInY = (curr: number) => padT + plotH - (Math.min(inMaxI, Math.max(0, curr)) / inMaxI) * plotH;

  const inputCurvePath = (() => {
    if (inputMode === 'ideal') {
      const x07 = mapInX(0.7);
      return `M ${mapInX(0)} ${mapInY(0)} L ${x07} ${mapInY(0)} L ${x07} ${mapInY(inMaxI)}`;
    }
    const pts: string[] = [];
    for (let s = 0; s <= 60; s++) {
      const v = s / 60;
      const cur = computeInputCurrent(v, inputMode, inMaxI, vOut);
      pts.push(`${s === 0 ? 'M' : 'L'} ${mapInX(v).toFixed(1)} ${mapInY(cur).toFixed(1)}`);
    }
    return pts.join(' ');
  })();

  const qX = mapX(vOut);
  const qY = mapY(qOutputMa);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Stage (8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        {/* Top Row: Schematic + Live Region Banner */}
        <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span
                className={`text-xs font-mono px-2.5 py-1 rounded border ${
                  regionInfo.tone === 'safe'
                    ? 'text-emerald-400 border-emerald-800/70 bg-emerald-950/35'
                    : 'text-amber-400 border-amber-800/70 bg-amber-950/35'
                }`}
              >
                {regionInfo.label}
              </span>
              <span className="text-xs text-slate-400">
                Arrastra el punto Q en la curva de salida para explorar regiones
              </span>
            </div>
            <span className="text-xs font-mono text-cyan-300">
              {type === 'npn' ? 'npn: flecha sale del emisor' : 'pnp: flecha entra al emisor'}
            </span>
          </div>

          {/* Synchronized Dual Oscilloscope Graphs */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            {/* Input Characteristics (5 cols) */}
            <div className="md:col-span-5 bg-[#090D16] border border-slate-800/90 rounded-lg p-3 flex flex-col">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-200">Características de entrada</span>
                <span className="font-mono text-slate-400">
                  {config === 'bc' ? 'IE vs VBE' : 'IB vs VBE'}
                </span>
              </div>
              <svg viewBox={`0 0 ${inW} ${inH}`} className="w-full h-auto">
                {/* Grid */}
                {[0.2, 0.4, 0.6, 0.8, 1.0].map((v) => (
                  <g key={v}>
                    <line
                      x1={mapInX(v)}
                      y1={padT}
                      x2={mapInX(v)}
                      y2={padT + plotH}
                      stroke="#1E293B"
                      strokeWidth="0.8"
                    />
                    <text
                      x={mapInX(v)}
                      y={H - 16}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {v.toFixed(1)}
                    </text>
                  </g>
                ))}
                {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
                  const val = inMaxI * frac;
                  const y = mapInY(val);
                  return (
                    <g key={frac}>
                      <line x1={inPadL} y1={y} x2={inW - inPadR} y2={y} stroke="#1E293B" strokeWidth="0.8" />
                      <text
                        x={inPadL - 6}
                        y={y + 3}
                        textAnchor="end"
                        fill="#64748B"
                        fontSize="10"
                        fontFamily="JetBrains Mono"
                      >
                        {val.toFixed(0)}
                      </text>
                    </g>
                  );
                })}
                {/* Axes */}
                <line x1={inPadL} y1={padT} x2={inPadL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
                <line x1={inPadL} y1={padT + plotH} x2={inW - inPadR} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
                <text x={inPadL + 4} y={14} fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
                  {config === 'bc' ? 'IE (mA)' : 'IB (µA)'}
                </text>
                <text x={inW - inPadR} y={H - 3} textAnchor="end" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
                  VBE (V)
                </text>

                {/* 0.7 V Reference Dashed Line */}
                <line
                  x1={mapInX(0.7)}
                  y1={padT}
                  x2={mapInX(0.7)}
                  y2={padT + plotH}
                  stroke="#F59E0B"
                  strokeOpacity="0.45"
                  strokeDasharray="4 4"
                />
                <text x={mapInX(0.7) + 4} y={padT + 14} fill="#FBBF24" fontSize="9.5" fontFamily="JetBrains Mono">
                  0.7 V
                </text>

                {/* Active Input Curve */}
                <path d={inputCurvePath} fill="none" stroke="#06B6D4" strokeWidth="2.4" />

                {/* Operating point on Input Curve */}
                <circle cx={mapInX(approxVbe)} cy={mapInY(driveInput)} r="5" fill="#F59E0B" stroke="#090D16" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Output Characteristics (7 cols) - Draggable Q Point */}
            <div className="md:col-span-7 bg-[#090D16] border border-slate-800/90 rounded-lg p-3 flex flex-col">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="font-medium text-slate-200">Características de salida (interactiva)</span>
                <span className="font-mono text-slate-400">
                  {config === 'bc' ? 'IC vs VCB' : config === 'ec' ? 'IC vs VCE' : 'IE vs VCE'}
                </span>
              </div>
              <svg
                ref={outputSvgRef}
                viewBox={`0 0 ${W} ${H}`}
                className="w-full h-auto cursor-crosshair select-none touch-none"
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDragging(true);
                  updateFromPointer(e.clientX, e.clientY);
                }}
                onPointerMove={(e) => {
                  if (dragging) updateFromPointer(e.clientX, e.clientY);
                }}
                onPointerUp={() => setDragging(false)}
              >
                {/* Shaded Saturation Region */}
                <rect
                  x={padL}
                  y={padT}
                  width={Math.max(4, mapX(config === 'bc' ? 0 : 0.7) - padL)}
                  height={plotH}
                  fill="#F59E0B"
                  fillOpacity="0.13"
                />
                {/* Shaded Cutoff Region */}
                <rect
                  x={padL}
                  y={mapY(config === 'bc' ? 0.25 : 0.45)}
                  width={plotW}
                  height={padT + plotH - mapY(config === 'bc' ? 0.25 : 0.45)}
                  fill="#F43F5E"
                  fillOpacity="0.12"
                />

                {/* Vertical Grid */}
                {(config === 'bc' ? [0, 5, 10, 15, 20] : [0, 5, 10, 15, 20]).map((v) => (
                  <g key={v}>
                    <line x1={mapX(v)} y1={padT} x2={mapX(v)} y2={padT + plotH} stroke="#1E293B" strokeWidth="0.8" />
                    <text
                      x={mapX(v)}
                      y={H - 16}
                      textAnchor="middle"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {v}
                    </text>
                  </g>
                ))}
                {/* Horizontal Grid */}
                {[0, 2, 4, 6, 8].map((val) => (
                  <g key={val}>
                    <line x1={padL} y1={mapY(val)} x2={W - padR} y2={mapY(val)} stroke="#1E293B" strokeWidth="0.8" />
                    <text
                      x={padL - 8}
                      y={mapY(val) + 3}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="JetBrains Mono"
                    >
                      {val}
                    </text>
                  </g>
                ))}

                {/* Axes */}
                <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
                <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#64748B" strokeWidth="1.3" />
                <text x={padL + 6} y={14} fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
                  {config === 'cc' ? 'IE (mA)' : 'IC (mA)'}
                </text>
                <text x={W - padR} y={H - 3} textAnchor="end" fill="#94A3B8" fontSize="10.5" fontFamily="JetBrains Mono">
                  {config === 'bc' ? 'VCB (V)' : 'VCE (V)'}
                </text>

                {/* Region Annotations */}
                <text x={mapX(11.5)} y={padT + 18} textAnchor="middle" fill="#10B981" fillOpacity="0.85" fontSize="10.5" fontFamily="DM Sans" fontWeight="600">
                  Región activa
                </text>
                <text x={mapX(12)} y={padT + plotH - 5} textAnchor="middle" fill="#FDA4AF" fontSize="9.5" fontFamily="JetBrains Mono">
                  Corte ({config === 'bc' ? 'IE = 0 mA' : 'IB = 0 µA · ICEO'})
                </text>

                {/* Curve Family */}
                {outputCurves.map((c) => {
                  const isNearest =
                    Math.abs(c.level - driveInput) <= (config === 'bc' ? 0.5 : 5);
                  return (
                    <g key={c.level}>
                      <path
                        d={c.d}
                        fill="none"
                        stroke={isNearest ? '#22D3EE' : '#06B6D4'}
                        strokeOpacity={isNearest ? 1 : 0.45}
                        strokeWidth={isNearest ? 2.2 : 1.3}
                      />
                      {c.level > 0 && c.endY > padT + 10 && (
                        <text
                          x={W - padR - 4}
                          y={c.endY - 3}
                          textAnchor="end"
                          fill={isNearest ? '#67E8F9' : '#64748B'}
                          fontSize="9"
                          fontFamily="JetBrains Mono"
                        >
                          {c.level} {config === 'bc' ? 'mA' : 'µA'}
                        </text>
                      )}
                    </g>
                  );
                })}

                {/* Crosshair to Q-point */}
                <line x1={qX} y1={padT} x2={qX} y2={padT + plotH} stroke="#F59E0B" strokeOpacity="0.45" strokeDasharray="3 3" />
                <line x1={padL} y1={qY} x2={W - padR} y2={qY} stroke="#F59E0B" strokeOpacity="0.45" strokeDasharray="3 3" />

                {/* Draggable Q-Point */}
                <circle cx={qX} cy={qY} r="10" fill="#F59E0B" fillOpacity="0.22" />
                <circle cx={qX} cy={qY} r="5.5" fill="#F59E0B" stroke="#090D16" strokeWidth="1.5" />
                <text
                  x={Math.min(W - 88, qX + 10)}
                  y={Math.max(padT + 16, qY - 10)}
                  fill="#FDE68A"
                  fontSize="10.5"
                  fontWeight="600"
                  fontFamily="JetBrains Mono"
                >
                  Q ({vOut.toFixed(1)}V, {qOutputMa.toFixed(2)}mA)
                </text>
              </svg>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
            {regionInfo.explanation}
          </p>
        </div>

        {/* Schematic & Conventional Current Bar */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-5 flex justify-center">
            <svg viewBox="0 0 260 155" className="w-full max-w-[260px] h-auto" aria-label="Símbolo del transistor y flujo convencional">
              {/* Circle body */}
              <circle cx="130" cy="76" r="34" fill="#0B1220" stroke="#334155" strokeWidth="1.5" />

              {config === 'bc' ? (
                /* Common Base Symbol (Horizontal base bar) */
                <>
                  <line x1="106" y1="86" x2="154" y2="86" stroke="#E2E8F0" strokeWidth="3.2" />
                  <line x1="130" y1="86" x2="130" y2="136" stroke="#64748B" strokeWidth="2" />
                  {/* Emitter leg left */}
                  <line x1="60" y1="54" x2="100" y2="54" stroke="#64748B" strokeWidth="2" />
                  <line x1="100" y1="54" x2="118" y2="86" stroke="#E2E8F0" strokeWidth="2.2" />
                  {/* Collector leg right */}
                  <line x1="142" y1="86" x2="160" y2="54" stroke="#E2E8F0" strokeWidth="2.2" />
                  <line x1="160" y1="54" x2="205" y2="54" stroke="#64748B" strokeWidth="2" />
                  {/* Emitter arrow */}
                  {type === 'pnp' ? (
                    <polygon points="116,82 103,72 112,67" fill="#06B6D4" />
                  ) : (
                    <polygon points="101,56 114,66 105,71" fill="#06B6D4" />
                  )}
                  <text x="52" y="46" fill="#10B981" fontSize="11.5" fontFamily="JetBrains Mono">E (IE)</text>
                  <text x="176" y="46" fill="#06B6D4" fontSize="11.5" fontFamily="JetBrains Mono">C (IC)</text>
                  <text x="138" y="138" fill="#F59E0B" fontSize="11.5" fontFamily="JetBrains Mono">B (común)</text>
                </>
              ) : (
                /* Common Emitter / Common Collector Vertical Base Bar */
                <>
                  <line x1="118" y1="52" x2="118" y2="100" stroke="#E2E8F0" strokeWidth="3.2" />
                  <line x1="48" y1="76" x2="118" y2="76" stroke="#64748B" strokeWidth="2" />
                  {/* Top leg */}
                  <line x1="118" y1="64" x2="152" y2="42" stroke="#E2E8F0" strokeWidth="2.2" />
                  <line x1="152" y1="42" x2="152" y2="18" stroke="#64748B" strokeWidth="2" />
                  {/* Bottom leg */}
                  <line x1="118" y1="88" x2="152" y2="110" stroke="#E2E8F0" strokeWidth="2.2" />
                  <line x1="152" y1="110" x2="152" y2="138" stroke="#64748B" strokeWidth="2" />
                  {/* Emitter arrow on bottom leg */}
                  {type === 'npn' ? (
                    <polygon points="149,108 135,105 140,96" fill="#06B6D4" />
                  ) : (
                    <polygon points="122,90 136,93 131,102" fill="#06B6D4" />
                  )}
                  <text x="20" y="70" fill="#F59E0B" fontSize="11.5" fontFamily="JetBrains Mono">B (IB)</text>
                  <text x="162" y="28" fill="#06B6D4" fontSize="11.5" fontFamily="JetBrains Mono">
                    C {config === 'cc' ? '(tierra CA)' : '(salida)'}
                  </text>
                  <text x="162" y="136" fill="#10B981" fontSize="11.5" fontFamily="JetBrains Mono">
                    E {config === 'ec' ? '(común)' : '(carga RL)'}
                  </text>
                </>
              )}
            </svg>
          </div>

          <div className="md:col-span-7 grid grid-cols-3 gap-3">
            <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3">
              <span className="text-[11px] text-slate-400">Entrada</span>
              <div className="font-mono text-lg font-semibold text-amber-400 tabular-nums mt-0.5">
                {driveInput.toFixed(config === 'bc' ? 1 : 0)}{' '}
                <span className="text-xs text-slate-400">{config === 'bc' ? 'mA' : 'µA'}</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">VBE ≈ {approxVbe.toFixed(2)} V</span>
            </div>
            <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3">
              <span className="text-[11px] text-slate-400">
                Salida ({config === 'cc' ? 'IE' : 'IC'})
              </span>
              <div className="font-mono text-lg font-semibold text-cyan-400 tabular-nums mt-0.5">
                {qOutputMa.toFixed(2)}{' '}
                <span className="text-xs text-slate-400">mA</span>
              </div>
              <span className="text-[11px] text-slate-400 font-mono">
                {config === 'bc' ? `VCB = ${vOut.toFixed(1)} V` : `VCE = ${vOut.toFixed(1)} V`}
              </span>
            </div>
            <div className="bg-[#0B1220] border border-slate-800 rounded-lg p-3">
              <span className="text-[11px] text-slate-400">Impedancias</span>
              <div className="text-xs font-medium text-slate-200 mt-1">
                {config === 'bc'
                  ? 'Zin baja · Zout muy alta'
                  : config === 'ec'
                  ? 'Zin media · Ganancia alta'
                  : 'Zin muy alta · Zout baja'}
              </div>
              <span className="text-[11px] text-slate-400 mt-0.5 block">
                {config === 'cc' ? 'Igualación de impedancias' : 'Amplificación lineal'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Right Control Console (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <GuidedPanel
          mode={mode}
          steps={CONFIG_STEPS}
          activeStep={activeStep}
          onSelectStep={applyStep}
          challenges={CONFIG_CHALLENGES}
        />

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
          <h3 className="text-sm font-semibold text-slate-100">Parámetros de la configuración</h3>

          {/* Configuration selector */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Configuración del amplificador</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'bc', label: 'Base Común' },
                  { id: 'ec', label: 'Emisor Común' },
                  { id: 'cc', label: 'Colector Común' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleConfigChange(item.id)}
                  className={`py-2 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    config === item.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:bg-slate-800/80'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          {/* NPN / PNP */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Polaridad del dispositivo</label>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(['npn', 'pnp'] as TransistorType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setType(t)}
                  className={`py-1.5 px-3 rounded-md text-xs font-semibold uppercase transition-colors cursor-pointer ${
                    type === t
                      ? 'bg-slate-800 text-cyan-300 border border-cyan-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          {/* Input model simplification */}
          <div className="flex flex-col gap-2">
            <label className="text-xs text-slate-400">Modelo equivalente de entrada (VBE)</label>
            <div className="grid grid-cols-3 gap-1 p-1 bg-[#0B1220] border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'real', label: 'Real' },
                  { id: 'piecewise', label: 'Segmentos' },
                  { id: 'ideal', label: 'CD 0.7 V' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setInputMode(m.id)}
                  className={`py-1.5 px-2 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    inputMode === m.id
                      ? 'bg-slate-800 text-amber-300 border border-amber-500/40'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          {/* Drive slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-drive" className="text-slate-300">
                {config === 'bc' ? 'Corriente de entrada IE' : 'Corriente de base IB'}
              </label>
              <span className="font-mono text-cyan-300 tabular-nums">
                {driveInput.toFixed(config === 'bc' ? 1 : 0)} {config === 'bc' ? 'mA' : 'µA'}
              </span>
            </div>
            <input
              id="slider-drive"
              type="range"
              min={0}
              max={config === 'bc' ? 7 : 80}
              step={config === 'bc' ? 0.5 : 5}
              value={driveInput}
              onChange={(e) => setDriveInput(parseFloat(e.target.value))}
              className="bench-slider"
            />
          </div>

          {/* Output Voltage slider */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="slider-vout" className="text-slate-300">
                {config === 'bc' ? 'Voltaje salida VCB' : 'Voltaje salida VCE'}
              </label>
              <span className="font-mono text-amber-300 tabular-nums">
                {vOut.toFixed(2)} V
              </span>
            </div>
            <input
              id="slider-vout"
              type="range"
              min={config === 'bc' ? -1.2 : 0.1}
              max={20}
              step={0.1}
              value={vOut}
              onChange={(e) => setVOut(parseFloat(e.target.value))}
              className="bench-slider"
            />
          </div>
        </div>
      </div>
    </div>
  );
};

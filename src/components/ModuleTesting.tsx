import React, { useState } from 'react';
import {
  computeMeterReading,
  MeterMode,
  PinTerminal,
  TestDeviceFault,
} from '../utils/bjtPhysics';
import { PACKAGES, TESTING_STEPS } from '../data/bjtContent';
import { GuidedPanel } from './GuidedPanel';
import { ArrowLeftRight, Shuffle, CheckCircle2, AlertCircle } from 'lucide-react';

interface ModuleTestingProps {
  mode: 'guiada' | 'practica';
}

const DEVICE_LABELS: Record<TestDeviceFault, string> = {
  'npn-ok': 'Transistor NPN en buen estado',
  'pnp-ok': 'Transistor PNP en buen estado',
  'open-be': 'Falla: Unión Base–Emisor abierta',
  'short-bc': 'Falla: Unión Base–Colector en corto',
};

export const ModuleTesting: React.FC<ModuleTestingProps> = ({ mode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [tool, setTool] = useState<'multimetro' | 'trazador' | 'encapsulados'>('multimetro');

  // Multimeter state
  const [device, setDevice] = useState<TestDeviceFault>('npn-ok');
  const [mysteryMode, setMysteryMode] = useState(false);
  const [mysteryGuess, setMysteryGuess] = useState<TestDeviceFault | null>(null);
  const [meterMode, setMeterMode] = useState<MeterMode>('diode');
  const [redPin, setRedPin] = useState<PinTerminal>('B');
  const [blackPin, setBlackPin] = useState<PinTerminal>('E');

  // Curve tracer state (2N3904)
  const [maPerDiv, setMaPerDiv] = useState(2);
  const [vPerDiv, setVPerDiv] = useState(1);
  const [stepUa, setStepUa] = useState(10);
  const [tracerStepIdx, setTracerStepIdx] = useState(3); // between 30uA and 40uA

  // Package explorer state
  const [packageId, setPackageId] = useState<'to92' | 'to220' | 'to3' | 'dip14'>('to92');
  const [to92Cutaway, setTo92Cutaway] = useState(false);
  const [selectedPinId, setSelectedPinId] = useState<string>('1');

  const applyStep = (idx: number) => {
    setActiveStep(idx);
    const p = TESTING_STEPS[idx].preset;
    setTool(p.tool);
    setMysteryMode(false);
    setDevice(p.device);
    setMeterMode(p.meterMode);
    setRedPin(p.redPin);
    setBlackPin(p.blackPin);
    setPackageId(p.packageId);
  };

  const reading = computeMeterReading(device, meterMode, redPin, blackPin);

  const swapProbes = () => {
    setRedPin(blackPin);
    setBlackPin(redPin);
  };

  const startMysteryChallenge = () => {
    const options: TestDeviceFault[] = ['npn-ok', 'pnp-ok', 'open-be', 'short-bc'];
    const next = options[Math.floor(Math.random() * options.length)];
    setDevice(next);
    setMysteryMode(true);
    setMysteryGuess(null);
  };

  // Curve tracer math (authentic 2N3904 style: beta_per_div = (mA/div * 1000) / stepUa)
  const betaPerDiv = (maPerDiv * 1000) / stepUa;
  // Realistic 2N3904 curve heights at VCE = 5V (slight compression at high currents)
  const curveIcAt5V = (n: number) => {
    if (n === 0) return 0.05;
    const baseGain = 195 - n * 3.5; // ~180 around n=3..4
    return (n * stepUa * baseGain) / 1000;
  };
  const icLow = curveIcAt5V(tracerStepIdx);
  const icHigh = curveIcAt5V(tracerStepIdx + 1);
  const deltaIc = icHigh - icLow;
  const divisionsBetween = deltaIc / maPerDiv;
  const measuredBetaCa = divisionsBetween * betaPerDiv;

  const activePackage = PACKAGES.find((p) => p.id === packageId) ?? PACKAGES[0];
  const activePinInfo =
    activePackage.pins.find((p) => p.id === selectedPinId) ?? activePackage.pins[0];

  const pinCoords: Record<PinTerminal, { x: number; y: number }> = {
    B: { x: 88, y: 120 },
    C: { x: 205, y: 58 },
    E: { x: 205, y: 182 },
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive Bench (8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        {/* Sub-tool Selector */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex p-1 bg-[#111827] border border-slate-800 rounded-lg">
            {(
              [
                { id: 'multimetro', label: 'Multímetro / Óhmetro' },
                { id: 'trazador', label: 'Trazador de curvas' },
                { id: 'encapsulados', label: 'Encapsulados y pines' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTool(item.id)}
                className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  tool === item.id
                    ? 'bg-cyan-500 text-slate-950'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* TOOL 1: VIRTUAL MULTIMETER / OHMMETER */}
        {tool === 'multimetro' && (
          <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span
                className={`text-xs font-mono px-2.5 py-1 rounded border ${
                  reading.conduction === 'short' || (reading.conduction === 'open' && device === 'open-be' && (redPin === 'B' || blackPin === 'B'))
                    ? 'text-rose-400 border-rose-800/70 bg-rose-950/35'
                    : reading.conduction === 'forward'
                    ? 'text-emerald-400 border-emerald-800/70 bg-emerald-950/35'
                    : 'text-cyan-300 border-cyan-800/60 bg-cyan-950/30'
                }`}
              >
                {reading.statusLabel}
              </span>

              <button
                type="button"
                onClick={swapProbes}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border border-slate-700 text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
                Invertir puntas (+ ↔ −)
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Digital Multimeter LCD Instrument */}
              <div className="md:col-span-5 bg-[#111827] border border-slate-700 rounded-xl p-4 flex flex-col gap-4">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono">DMM Digital</span>
                  <span className="font-mono text-cyan-300">
                    {meterMode === 'diode' ? 'Prueba Diodo (V)' : 'Óhmetro (Ω)'}
                  </span>
                </div>

                {/* LCD Screen */}
                <div className="bg-[#070B12] border border-slate-800 rounded-lg px-4 py-5 flex items-baseline justify-between">
                  <span className="text-xs font-mono text-slate-500">
                    {redPin}(+) → {blackPin}(−)
                  </span>
                  <div className="flex items-baseline">
                    <span className="font-mono text-4xl font-bold text-emerald-400 tabular-nums tracking-tight">
                      {reading.display}
                    </span>
                    <span className="font-mono text-sm text-emerald-300/80 ml-2">
                      {reading.unit}
                    </span>
                  </div>
                </div>

                {/* Mode buttons */}
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setMeterMode('diode')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      meterMode === 'diode'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                        : 'bg-[#0B1220] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Diodo (V)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMeterMode('ohm')}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                      meterMode === 'ohm'
                        ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                        : 'bg-[#0B1220] border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    Óhmetro (Ω)
                  </button>
                </div>

                {/* Probe Jacks Indicator */}
                <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-800">
                  <span className="text-rose-400 font-mono font-semibold">Roja (+): {redPin}</span>
                  <span className="text-slate-300 font-mono font-semibold">Negra (−): {blackPin}</span>
                </div>
              </div>

              {/* Transistor Under Test SVG with Live Probe Leads */}
              <div className="md:col-span-7 bg-[#090D16] border border-slate-800/90 rounded-xl p-4">
                <div className="flex items-center justify-between text-xs text-slate-400 mb-2">
                  <span>Dispositivo bajo prueba (sin alimentación externa)</span>
                  <span className="font-mono text-amber-300">
                    {mysteryMode ? 'Transistor incógnita (?)' : DEVICE_LABELS[device]}
                  </span>
                </div>

                <svg viewBox="0 0 340 230" className="w-full h-auto">
                  {/* Transistor Body */}
                  <circle cx="150" cy="120" r="46" fill="#111827" stroke="#334155" strokeWidth="1.8" />
                  <line x1="136" y1="90" x2="136" y2="150" stroke="#E2E8F0" strokeWidth="4" />
                  <line x1="88" y1="120" x2="136" y2="120" stroke="#94A3B8" strokeWidth="2.4" />
                  <line x1="136" y1="104" x2="178" y2="74" stroke="#E2E8F0" strokeWidth="2.4" />
                  <line x1="178" y1="74" x2="205" y2="58" stroke="#94A3B8" strokeWidth="2.4" />
                  <line x1="136" y1="136" x2="178" y2="166" stroke="#E2E8F0" strokeWidth="2.4" />
                  <line x1="178" y1="166" x2="205" y2="182" stroke="#94A3B8" strokeWidth="2.4" />

                  {/* Hide arrow if mysteryMode */}
                  {!mysteryMode ? (
                    device === 'pnp-ok' ? (
                      <polygon points="140,139 156,141 149,152" fill="#06B6D4" />
                    ) : (
                      <polygon points="175,164 159,161 166,151" fill="#06B6D4" />
                    )
                  ) : (
                    <text x="158" y="125" textAnchor="middle" fill="#F59E0B" fontSize="18" fontWeight="700" fontFamily="JetBrains Mono">
                      ?
                    </text>
                  )}

                  {/* Terminal pads */}
                  {(['B', 'C', 'E'] as PinTerminal[]).map((pin) => {
                    const pt = pinCoords[pin];
                    const isRed = redPin === pin;
                    const isBlack = blackPin === pin;
                    return (
                      <g key={pin}>
                        <circle
                          cx={pt.x}
                          cy={pt.y}
                          r="11"
                          fill="#0B1220"
                          stroke={isRed ? '#F43F5E' : isBlack ? '#CBD5E1' : '#475569'}
                          strokeWidth={isRed || isBlack ? 2.5 : 1.5}
                        />
                        <text
                          x={pt.x}
                          y={pt.y + 4}
                          textAnchor="middle"
                          fill="#F8FAFC"
                          fontSize="12"
                          fontWeight="700"
                          fontFamily="JetBrains Mono"
                        >
                          {pin}
                        </text>
                      </g>
                    );
                  })}

                  {/* Red Probe Lead (+) */}
                  <path
                    d={`M 300 54 Q 260 54 ${pinCoords[redPin].x + 14} ${pinCoords[redPin].y - 6}`}
                    fill="none"
                    stroke="#F43F5E"
                    strokeWidth="3"
                  />
                  <text x="304" y="58" fill="#FB7185" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                    + Roja
                  </text>

                  {/* Black Probe Lead (-) */}
                  <path
                    d={`M 300 186 Q 260 186 ${pinCoords[blackPin].x + 14} ${pinCoords[blackPin].y + 8}`}
                    fill="none"
                    stroke="#94A3B8"
                    strokeWidth="3"
                  />
                  <text x="304" y="190" fill="#CBD5E1" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                    − Negra
                  </text>
                </svg>

                {/* Probe placement buttons */}
                <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-slate-800/80">
                  <div>
                    <span className="text-[11px] text-rose-300 block mb-1.5">Conectar punta Roja (+)</span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['B', 'C', 'E'] as PinTerminal[]).map((pin) => (
                        <button
                          key={pin}
                          type="button"
                          onClick={() => setRedPin(pin)}
                          className={`py-1.5 rounded text-xs font-mono font-semibold cursor-pointer ${
                            redPin === pin
                              ? 'bg-rose-500 text-slate-950'
                              : 'bg-[#111827] text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {pin}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-300 block mb-1.5">Conectar punta Negra (−)</span>
                    <div className="grid grid-cols-3 gap-1">
                      {(['B', 'C', 'E'] as PinTerminal[]).map((pin) => (
                        <button
                          key={pin}
                          type="button"
                          onClick={() => setBlackPin(pin)}
                          className={`py-1.5 rounded text-xs font-mono font-semibold cursor-pointer ${
                            blackPin === pin
                              ? 'bg-slate-200 text-slate-950'
                              : 'bg-[#111827] text-slate-300 hover:bg-slate-800'
                          }`}
                        >
                          {pin}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
              {reading.explanation}
            </p>

            {/* Mystery diagnosis prompt when active */}
            {mysteryMode && (
              <div className="bg-[#111827] border border-amber-800/60 rounded-lg p-4 flex flex-col gap-3">
                <span className="text-xs font-semibold text-amber-300">
                  Diagnóstico del transistor incógnita: mide B-E, B-C y C-E en ambos sentidos y selecciona tu conclusión
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(Object.keys(DEVICE_LABELS) as TestDeviceFault[]).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setMysteryGuess(opt)}
                      className={`px-3 py-2 rounded-lg text-xs font-medium border text-left transition-colors cursor-pointer ${
                        mysteryGuess === opt
                          ? opt === device
                            ? 'bg-emerald-950/60 border-emerald-500 text-emerald-200'
                            : 'bg-rose-950/60 border-rose-500 text-rose-200'
                          : 'bg-[#0B1220] border-slate-700 text-slate-300 hover:border-slate-500'
                      }`}
                    >
                      {opt === 'npn-ok'
                        ? 'NPN sano'
                        : opt === 'pnp-ok'
                        ? 'PNP sano'
                        : opt === 'open-be'
                        ? 'B-E abierta'
                        : 'B-C en corto'}
                    </button>
                  ))}
                </div>
                {mysteryGuess && (
                  <div className="flex items-center gap-2 text-xs">
                    {mysteryGuess === device ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span className="text-emerald-300">
                          Diagnóstico correcto: {DEVICE_LABELS[device]}.
                        </span>
                      </>
                    ) : (
                      <>
                        <AlertCircle className="w-4 h-4 text-rose-400" />
                        <span className="text-rose-300">
                          Aún no coincide; invierte las puntas en B-E y B-C para verificar la polaridad de conducción.
                        </span>
                      </>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* TOOL 2: CURVE TRACER (2N3904) */}
        {tool === 'trazador' && (
          <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs text-slate-400">
                  Pantalla de trazador de curvas · Transistor NPN 2N3904
                </span>
                <div className="text-sm font-mono text-cyan-300 mt-0.5 tabular-nums">
                  βca = {divisionsBetween.toFixed(2)} div × ({betaPerDiv.toFixed(0)} / div) ={' '}
                  <span className="font-bold text-emerald-400">{measuredBetaCa.toFixed(0)}</span>
                </div>
              </div>
              <span className="text-xs font-mono text-amber-300 tabular-nums">
                ΔIC / ΔIB = {deltaIc.toFixed(2)} mA / {stepUa} µA = {measuredBetaCa.toFixed(0)}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
              {/* 10x10 Reticle Screen */}
              <div className="md:col-span-9 bg-[#070B12] border border-slate-700 rounded-xl p-3">
                <svg viewBox="0 0 460 320" className="w-full h-auto">
                  {/* 10x10 Grid */}
                  {Array.from({ length: 11 }, (_, i) => {
                    const x = 44 + i * 39;
                    const y = 18 + i * 26;
                    return (
                      <g key={i}>
                        <line x1={x} y1="18" x2={x} y2="278" stroke="#1E293B" strokeWidth={i === 5 ? 1.5 : 0.8} />
                        <line x1="44" y1={y} x2="434" y2={y} stroke="#1E293B" strokeWidth={i === 5 ? 1.5 : 0.8} />
                        {i % 2 === 0 && (
                          <>
                            <text x={x} y="296" textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono">
                              {i * vPerDiv}V
                            </text>
                            <text x="38" y={278 - i * 26 + 3} textAnchor="end" fill="#64748B" fontSize="9.5" fontFamily="JetBrains Mono">
                              {i * maPerDiv}
                            </text>
                          </>
                        )}
                      </g>
                    );
                  })}

                  {/* Step curves 0..8 */}
                  {Array.from({ length: 9 }, (_, n) => {
                    const pts: string[] = [];
                    const maxV = 10 * vPerDiv;
                    const maxI = 10 * maPerDiv;
                    for (let s = 0; s <= 40; s++) {
                      const v = (s / 40) * maxV;
                      const sat = 1 - Math.exp((-v / 0.55) * 3);
                      const icVal = curveIcAt5V(n) * (0.94 + 0.012 * v) * sat;
                      const x = 44 + (v / maxV) * 390;
                      const y = 278 - Math.min(1, icVal / maxI) * 260;
                      pts.push(`${s === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
                    }
                    const isBracket = n === tracerStepIdx || n === tracerStepIdx + 1;
                    return (
                      <path
                        key={n}
                        d={pts.join(' ')}
                        fill="none"
                        stroke={isBracket ? '#22D3EE' : '#06B6D4'}
                        strokeOpacity={isBracket ? 1 : 0.45}
                        strokeWidth={isBracket ? 2.4 : 1.3}
                      />
                    );
                  })}

                  {/* Caliper at VCE = 5 divs */}
                  {(() => {
                    const xCal = 44 + 5 * 39;
                    const maxI = 10 * maPerDiv;
                    const y1 = 278 - Math.min(1, icLow / maxI) * 260;
                    const y2 = 278 - Math.min(1, icHigh / maxI) * 260;
                    return (
                      <g>
                        <line x1={xCal} y1={y1} x2={xCal} y2={y2} stroke="#F59E0B" strokeWidth="3.5" />
                        <circle cx={xCal} cy={(y1 + y2) / 2} r="4.5" fill="#F59E0B" stroke="#090D16" strokeWidth="1.2" />
                        <text x={xCal + 10} y={(y1 + y2) / 2 + 4} fill="#FDE68A" fontSize="10.5" fontWeight="700" fontFamily="JetBrains Mono">
                          {divisionsBetween.toFixed(2)} div ({tracerStepIdx * stepUa}→{(tracerStepIdx + 1) * stepUa} µA)
                        </text>
                      </g>
                    );
                  })()}
                </svg>
              </div>

              {/* Instrument Scale Readout Displays */}
              <div className="md:col-span-3 flex flex-col gap-2.5">
                <div className="bg-[#111827] border border-slate-800 rounded-lg p-3 text-center">
                  <span className="text-[11px] text-slate-400 block">Vertical / div</span>
                  <span className="font-mono text-lg font-bold text-cyan-300 tabular-nums">{maPerDiv} mA</span>
                </div>
                <div className="bg-[#111827] border border-slate-800 rounded-lg p-3 text-center">
                  <span className="text-[11px] text-slate-400 block">Horizontal / div</span>
                  <span className="font-mono text-lg font-bold text-slate-100 tabular-nums">{vPerDiv} V</span>
                </div>
                <div className="bg-[#111827] border border-slate-800 rounded-lg p-3 text-center">
                  <span className="text-[11px] text-slate-400 block">Por escalón</span>
                  <span className="font-mono text-lg font-bold text-amber-300 tabular-nums">{stepUa} µA</span>
                </div>
                <div className="bg-[#111827] border border-cyan-500/40 rounded-lg p-3 text-center">
                  <span className="text-[11px] text-cyan-300 block">β / división</span>
                  <span className="font-mono text-lg font-bold text-emerald-400 tabular-nums">
                    {betaPerDiv.toFixed(0)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TOOL 3: PACKAGES & PINOUT EXPLORER */}
        {tool === 'encapsulados' && (
          <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h4 className="text-base font-semibold text-slate-100">{activePackage.name}</h4>
                <span className="text-xs text-slate-400">{activePackage.powerClass}</span>
              </div>
              {packageId === 'to92' && (
                <button
                  type="button"
                  onClick={() => setTo92Cutaway((v) => !v)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                    to92Cutaway
                      ? 'bg-cyan-500/20 border-cyan-500 text-cyan-200'
                      : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {to92Cutaway ? 'Ver vista externa' : 'Ver corte interno TO-92'}
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
              {/* Precision Vector Package Drawing */}
              <div className="md:col-span-7 bg-[#090D16] border border-slate-800/90 rounded-xl p-4 flex justify-center">
                {packageId === 'to92' && (
                  <svg viewBox="0 0 320 230" className="w-full max-w-[320px] h-auto">
                    {/* TO-92 Epoxy Body */}
                    <path
                      d="M 100 45 C 100 22, 220 22, 220 45 L 220 112 L 100 112 Z"
                      fill={to92Cutaway ? '#1E293B' : '#0F172A'}
                      fillOpacity={to92Cutaway ? 0.45 : 1}
                      stroke="#475569"
                      strokeWidth="2"
                    />
                    {/* Internal Cutaway Details */}
                    {to92Cutaway ? (
                      <>
                        <rect x="142" y="54" width="36" height="34" rx="2" fill="#B45309" stroke="#F59E0B" strokeWidth="1.2" />
                        <rect x="152" y="64" width="16" height="14" fill="#06B6D4" />
                        <line x1="130" y1="95" x2="154" y2="71" stroke="#FDE047" strokeWidth="1.5" />
                        <line x1="160" y1="95" x2="160" y2="78" stroke="#FDE047" strokeWidth="1.5" />
                        <text x="230" y="52" fill="#FBBF24" fontSize="9.5" fontFamily="DM Sans">Armazón de cobre</text>
                        <text x="230" y="70" fill="#67E8F9" fontSize="9.5" fontFamily="DM Sans">Sustrato silicio</text>
                        <text x="230" y="88" fill="#94A3B8" fontSize="9.5" fontFamily="DM Sans">Cápsula epóxica</text>
                      </>
                    ) : (
                      <>
                        <text x="160" y="72" textAnchor="middle" fill="#CBD5E1" fontSize="13" fontWeight="700" fontFamily="JetBrains Mono">
                          2N4123
                        </text>
                        <text x="160" y="90" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="DM Sans">
                          Cara plana frontal
                        </text>
                      </>
                    )}

                    {/* 3 Leads Clickable */}
                    {[
                      { id: '1', x: 126, lbl: '1 (E)' },
                      { id: '2', x: 160, lbl: '2 (B)' },
                      { id: '3', x: 194, lbl: '3 (C)' },
                    ].map((pin) => {
                      const active = selectedPinId === pin.id;
                      return (
                        <g
                          key={pin.id}
                          onClick={() => setSelectedPinId(pin.id)}
                          className="cursor-pointer"
                        >
                          <rect
                            x={pin.x - 4}
                            y="112"
                            width="8"
                            height="78"
                            rx="2"
                            fill={active ? '#06B6D4' : '#94A3B8'}
                          />
                          <text
                            x={pin.x}
                            y="210"
                            textAnchor="middle"
                            fill={active ? '#22D3EE' : '#CBD5E1'}
                            fontSize="11.5"
                            fontWeight="700"
                            fontFamily="JetBrains Mono"
                          >
                            {pin.lbl}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {packageId === 'to220' && (
                  <svg viewBox="0 0 320 230" className="w-full max-w-[320px] h-auto">
                    {/* Metal Heat Tab */}
                    <rect x="108" y="18" width="104" height="44" rx="4" fill="#475569" stroke="#94A3B8" strokeWidth="1.5" />
                    <circle cx="160" cy="40" r="12" fill="#090D16" stroke="#94A3B8" strokeWidth="1.5" />
                    {/* Plastic Body */}
                    <rect x="104" y="62" width="112" height="68" rx="3" fill="#0F172A" stroke="#334155" strokeWidth="2" />
                    <text x="160" y="96" textAnchor="middle" fill="#CBD5E1" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      TO-220
                    </text>
                    <text x="160" y="114" textAnchor="middle" fill="#64748B" fontSize="9.5" fontFamily="DM Sans">
                      Aleta = Colector
                    </text>
                    {[
                      { id: '1', x: 124, lbl: '1 (B)' },
                      { id: '2', x: 160, lbl: '2 (C)' },
                      { id: '3', x: 196, lbl: '3 (E)' },
                    ].map((pin) => {
                      const active = selectedPinId === pin.id;
                      return (
                        <g key={pin.id} onClick={() => setSelectedPinId(pin.id)} className="cursor-pointer">
                          <rect x={pin.x - 5} y="130" width="10" height="66" rx="2" fill={active ? '#06B6D4' : '#94A3B8'} />
                          <text x={pin.x} y="214" textAnchor="middle" fill={active ? '#22D3EE' : '#CBD5E1'} fontSize="11.5" fontWeight="700" fontFamily="JetBrains Mono">
                            {pin.lbl}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}

                {packageId === 'to3' && (
                  <svg viewBox="0 0 320 230" className="w-full max-w-[320px] h-auto">
                    {/* Diamond Metal Flange (Collector) */}
                    <path
                      d="M 48 115 Q 48 92 75 78 L 135 46 Q 160 34 185 46 L 245 78 Q 272 92 272 115 Q 272 138 245 152 L 185 184 Q 160 196 135 184 L 75 152 Q 48 138 48 115 Z"
                      fill={selectedPinId === 'C' ? '#164E63' : '#1E293B'}
                      stroke={selectedPinId === 'C' ? '#06B6D4' : '#64748B'}
                      strokeWidth="2.2"
                      onClick={() => setSelectedPinId('C')}
                      className="cursor-pointer"
                    />
                    {/* Mounting holes */}
                    <circle cx="80" cy="115" r="10" fill="#090D16" stroke="#64748B" strokeWidth="1.5" />
                    <circle cx="240" cy="115" r="10" fill="#090D16" stroke="#64748B" strokeWidth="1.5" />
                    {/* Center cap (bottom view) */}
                    <circle cx="160" cy="115" r="48" fill="#0F172A" stroke="#475569" strokeWidth="1.8" />
                    {/* Offset B and E pins */}
                    <g onClick={() => setSelectedPinId('B')} className="cursor-pointer">
                      <circle cx="138" cy="98" r="10" fill={selectedPinId === 'B' ? '#06B6D4' : '#94A3B8'} stroke="#090D16" strokeWidth="2" />
                      <text x="138" y="102" textAnchor="middle" fill="#090D16" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">B</text>
                    </g>
                    <g onClick={() => setSelectedPinId('E')} className="cursor-pointer">
                      <circle cx="182" cy="98" r="10" fill={selectedPinId === 'E' ? '#06B6D4' : '#94A3B8'} stroke="#090D16" strokeWidth="2" />
                      <text x="182" y="102" textAnchor="middle" fill="#090D16" fontSize="11" fontWeight="700" fontFamily="JetBrains Mono">E</text>
                    </g>
                    <text x="160" y="145" textAnchor="middle" fill="#94A3B8" fontSize="10" fontFamily="DM Sans">
                      Vista inferior (pines arriba)
                    </text>
                    <text x="160" y="214" textAnchor="middle" fill="#22D3EE" fontSize="11" fontFamily="JetBrains Mono">
                      Cápsula metálica = Colector (C)
                    </text>
                  </svg>
                )}

                {packageId === 'dip14' && (
                  <svg viewBox="0 0 340 220" className="w-full max-w-[340px] h-auto">
                    {/* DIP-14 IC Package Top View */}
                    <rect x="36" y="54" width="268" height="112" rx="6" fill="#0F172A" stroke="#475569" strokeWidth="2" />
                    {/* Left Notch */}
                    <path d="M 36 96 A 14 14 0 0 1 36 124" fill="#090D16" stroke="#06B6D4" strokeWidth="2" />
                    <text x="170" y="106" textAnchor="middle" fill="#E2E8F0" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono">
                      Q2T2905 (4× PNP)
                    </text>
                    <text x="170" y="124" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="DM Sans">
                      Vista superior · Pines 4 y 11 = NC
                    </text>

                    {/* Top pins 14..8 */}
                    {['14 C', '13 B', '12 C', '11 NC', '10 E', '9 B', '8 C'].map((lbl, idx) => {
                      const x = 58 + idx * 37;
                      const isNc = lbl.includes('NC');
                      return (
                        <g key={lbl}>
                          <rect x={x - 9} y="34" width="18" height="20" rx="2" fill={isNc ? '#334155' : '#06B6D4'} fillOpacity={isNc ? 0.6 : 0.75} />
                          <text x={x} y="26" textAnchor="middle" fill={isNc ? '#64748B' : '#CBD5E1'} fontSize="9.5" fontFamily="JetBrains Mono">
                            {lbl}
                          </text>
                        </g>
                      );
                    })}

                    {/* Bottom pins 1..7 */}
                    {['1 C', '2 B', '3 E', '4 NC', '5 E', '6 B', '7 C'].map((lbl, idx) => {
                      const x = 58 + idx * 37;
                      const isNc = lbl.includes('NC');
                      return (
                        <g key={lbl}>
                          <rect x={x - 9} y="166" width="18" height="20" rx="2" fill={isNc ? '#334155' : '#06B6D4'} fillOpacity={isNc ? 0.6 : 0.75} />
                          <text x={x} y="202" textAnchor="middle" fill={isNc ? '#64748B' : '#CBD5E1'} fontSize="9.5" fontFamily="JetBrains Mono">
                            {lbl}
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                )}
              </div>

              {/* Pinout & Reference Details */}
              <div className="md:col-span-5 flex flex-col gap-3">
                <div className="bg-[#111827] border border-slate-800 rounded-lg p-3.5">
                  <span className="text-[11px] text-cyan-300 font-medium">Marca de orientación</span>
                  <p className="text-xs text-slate-200 mt-1 leading-relaxed">{activePackage.referenceMark}</p>
                </div>

                <div className="flex flex-col gap-1.5">
                  {activePackage.pins.map((pin) => (
                    <button
                      key={pin.id}
                      type="button"
                      onClick={() => setSelectedPinId(pin.id)}
                      className={`text-left p-3 rounded-lg border transition-colors cursor-pointer ${
                        activePinInfo.id === pin.id
                          ? 'bg-cyan-950/35 border-cyan-500/60 text-slate-100'
                          : 'bg-[#111827] border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="text-xs font-mono font-semibold text-cyan-300">{pin.label}</div>
                      <div className="text-xs text-slate-300 mt-0.5 leading-relaxed">{pin.detail}</div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
              {activePackage.description}
            </p>
          </div>
        )}
      </div>

      {/* Right Console (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <GuidedPanel
          mode={mode}
          steps={TESTING_STEPS}
          activeStep={activeStep}
          onSelectStep={applyStep}
        />

        {/* Contextual Controls per Active Testing Tool */}
        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          {tool === 'multimetro' && (
            <>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-slate-100">Transistor de prueba</h3>
                <button
                  type="button"
                  onClick={startMysteryChallenge}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25 transition-colors cursor-pointer"
                >
                  <Shuffle className="w-3.5 h-3.5" />
                  Reto incógnita
                </button>
              </div>
              <div className="flex flex-col gap-1.5">
                {(Object.keys(DEVICE_LABELS) as TestDeviceFault[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => {
                      setMysteryMode(false);
                      setDevice(key);
                    }}
                    className={`px-3 py-2.5 rounded-lg text-xs font-medium text-left border transition-colors cursor-pointer ${
                      !mysteryMode && device === key
                        ? 'bg-slate-800 border-cyan-500/50 text-cyan-200'
                        : 'bg-[#0B1220] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {DEVICE_LABELS[key]}
                  </button>
                ))}
              </div>
            </>
          )}

          {tool === 'trazador' && (
            <>
              <h3 className="text-sm font-semibold text-slate-100">Controles del trazador de curvas</h3>
              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="tr-ma" className="text-slate-300">Sensibilidad vertical (mA/div)</label>
                  <span className="font-mono text-cyan-300 tabular-nums">{maPerDiv} mA/div</span>
                </div>
                <input
                  id="tr-ma"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={maPerDiv}
                  onChange={(e) => setMaPerDiv(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="tr-v" className="text-slate-300">Sensibilidad horizontal (V/div)</label>
                  <span className="font-mono text-slate-200 tabular-nums">{vPerDiv} V/div</span>
                </div>
                <input
                  id="tr-v"
                  type="range"
                  min={1}
                  max={5}
                  step={1}
                  value={vPerDiv}
                  onChange={(e) => setVPerDiv(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="tr-step" className="text-slate-300">Escalón de corriente base (ΔIB)</label>
                  <span className="font-mono text-amber-300 tabular-nums">{stepUa} µA</span>
                </div>
                <input
                  id="tr-step"
                  type="range"
                  min={5}
                  max={20}
                  step={5}
                  value={stepUa}
                  onChange={(e) => setStepUa(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <div className="flex justify-between text-xs">
                  <label htmlFor="tr-q" className="text-slate-300">Par de curvas a medir (Punto Q)</label>
                  <span className="font-mono text-emerald-300 tabular-nums">
                    {tracerStepIdx * stepUa}–{(tracerStepIdx + 1) * stepUa} µA
                  </span>
                </div>
                <input
                  id="tr-q"
                  type="range"
                  min={1}
                  max={7}
                  step={1}
                  value={tracerStepIdx}
                  onChange={(e) => setTracerStepIdx(parseInt(e.target.value, 10))}
                  className="bench-slider"
                />
              </div>
            </>
          )}

          {tool === 'encapsulados' && (
            <>
              <h3 className="text-sm font-semibold text-slate-100">Seleccionar encapsulado</h3>
              <div className="flex flex-col gap-2">
                {PACKAGES.map((pkg) => (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      setPackageId(pkg.id);
                      setSelectedPinId(pkg.pins[0].id);
                    }}
                    className={`p-3 rounded-lg border text-left transition-colors cursor-pointer ${
                      packageId === pkg.id
                        ? 'bg-slate-800 border-cyan-500/50 text-cyan-200'
                        : 'bg-[#0B1220] border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-xs font-semibold">{pkg.name}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{pkg.powerClass}</div>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

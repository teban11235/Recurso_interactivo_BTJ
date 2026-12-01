import React, { useRef, useState } from 'react';
import { evaluateSOALimits, SOALimits } from '../utils/bjtPhysics';
import { LIMITS_CHALLENGES, LIMITS_STEPS } from '../data/bjtContent';
import { GuidedPanel } from './GuidedPanel';
import { CheckCircle2, XCircle, AlertTriangle } from 'lucide-react';

interface ModuleLimitsProps {
  mode: 'guiada' | 'practica';
}

export const ModuleLimits: React.FC<ModuleLimitsProps> = ({ mode }) => {
  const [activeStep, setActiveStep] = useState(0);
  const [presetId, setPresetId] = useState<'ejemplo300' | '2n4123' | 'base-comun'>('ejemplo300');
  const [icMaxMa, setIcMaxMa] = useState(50);
  const [vceMaxV, setVceMaxV] = useState(20);
  const [pcMaxMw, setPcMaxMw] = useState(300);
  const [vceSatV, setVceSatV] = useState(0.3);
  const [iceoMa, setIceoMa] = useState(1.0);
  const [qVce, setQVce] = useState(10);
  const [qIcMa, setQIcMa] = useState(20);
  const [dragging, setDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);

  const applyPreset = (id: 'ejemplo300' | '2n4123' | 'base-comun') => {
    setPresetId(id);
    if (id === 'ejemplo300') {
      setIcMaxMa(50);
      setVceMaxV(20);
      setPcMaxMw(300);
      setVceSatV(0.3);
      setIceoMa(1.0);
      setQVce(10);
      setQIcMa(20);
    } else if (id === '2n4123') {
      setIcMaxMa(200);
      setVceMaxV(30);
      setPcMaxMw(625);
      setVceSatV(0.3);
      setIceoMa(0.01);
      setQVce(12);
      setQIcMa(35);
    } else {
      setIcMaxMa(10);
      setVceMaxV(15);
      setPcMaxMw(60);
      setVceSatV(0.0);
      setIceoMa(0.05);
      setQVce(6);
      setQIcMa(6);
    }
  };

  const applyStep = (idx: number) => {
    setActiveStep(idx);
    const p = LIMITS_STEPS[idx].preset;
    setPresetId(p.presetId);
    setIcMaxMa(p.icMaxMa);
    setVceMaxV(p.vceMaxV);
    setPcMaxMw(p.pcMaxMw);
    setVceSatV(p.vceSatV);
    setIceoMa(p.iceoMa);
    setQVce(p.qVce);
    setQIcMa(p.qIcMa);
  };

  const limits: SOALimits = { icMaxMa, vceMaxV, pcMaxMw, vceSatV, iceoMa };
  const check = evaluateSOALimits(qVce, qIcMa, limits);

  // Coordinate space (20% headroom above ICmax and VCEmax so overload can be tested visually)
  const W = 680;
  const H = 370;
  const padL = 60;
  const padR = 28;
  const padT = 26;
  const padB = 44;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const axisVMax = Math.ceil((vceMaxV * 1.2) / 5) * 5;
  const axisIMax = Math.ceil((icMaxMa * 1.2) / 5) * 5;

  const mapX = (v: number) => padL + (Math.min(axisVMax, Math.max(0, v)) / axisVMax) * plotW;
  const mapY = (i: number) => padT + plotH - (Math.min(axisIMax, Math.max(0, i)) / axisIMax) * plotH;

  const updatePointer = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const xSvg = ((clientX - rect.left) / rect.width) * W;
    const ySvg = ((clientY - rect.top) / rect.height) * H;
    const vVal = ((xSvg - padL) / plotW) * axisVMax;
    const iVal = axisIMax - ((ySvg - padT) / plotH) * axisIMax;
    setQVce(Number(Math.max(0.05, Math.min(axisVMax, vVal)).toFixed(2)));
    setQIcMa(Number(Math.max(0, Math.min(axisIMax, iVal)).toFixed(1)));
  };

  // Build safe operating area polygon (under ICmax, left of VCEmax, right of VCEsat, above ICEO, under PCmax hyperbola)
  const soaPath = (() => {
    const pts: string[] = [];
    const vStart = Math.max(vceSatV, 0.05);
    const vEnd = vceMaxV;
    const steps = 70;
    pts.push(`M ${mapX(vStart).toFixed(1)} ${mapY(iceoMa).toFixed(1)}`);
    for (let s = 0; s <= steps; s++) {
      const v = vStart + (s / steps) * (vEnd - vStart);
      const iPowerCap = pcMaxMw / Math.max(0.05, v);
      const iTop = Math.max(iceoMa, Math.min(icMaxMa, iPowerCap));
      pts.push(`L ${mapX(v).toFixed(1)} ${mapY(iTop).toFixed(1)}`);
    }
    pts.push(`L ${mapX(vEnd).toFixed(1)} ${mapY(iceoMa).toFixed(1)} Z`);
    return pts.join(' ');
  })();

  // Build visible hyperbola curve
  const hyperbolaPath = (() => {
    const pts: string[] = [];
    const vMinCurve = Math.max(0.2, pcMaxMw / axisIMax);
    const vMaxCurve = axisVMax;
    const steps = 80;
    for (let s = 0; s <= steps; s++) {
      const v = vMinCurve + (s / steps) * (vMaxCurve - vMinCurve);
      const i = pcMaxMw / v;
      if (i <= axisIMax) {
        pts.push(`${pts.length === 0 ? 'M' : 'L'} ${mapX(v).toFixed(1)} ${mapY(i).toFixed(1)}`);
      }
    }
    return pts.join(' ');
  })();

  // Key 3 reference points on the hyperbola (as taught in textbook)
  const p1 = { v: pcMaxMw / icMaxMa, i: icMaxMa, label: `(${(pcMaxMw / icMaxMa).toFixed(1)}V, ${icMaxMa}mA)` };
  const p2 = { v: pcMaxMw / (icMaxMa / 2), i: icMaxMa / 2, label: `(${(pcMaxMw / (icMaxMa / 2)).toFixed(1)}V, ${(icMaxMa / 2).toFixed(0)}mA)` };
  const p3 = { v: vceMaxV, i: pcMaxMw / vceMaxV, label: `(${vceMaxV}V, ${(pcMaxMw / vceMaxV).toFixed(1)}mA)` };

  const statusTone =
    check.status === 'safe'
      ? 'text-emerald-400 border-emerald-800/70 bg-emerald-950/35'
      : check.status === 'distortion'
      ? 'text-amber-400 border-amber-800/70 bg-amber-950/35'
      : 'text-rose-400 border-rose-800/70 bg-rose-950/35';

  const vLabel = presetId === 'base-comun' ? 'VCB' : 'VCE';

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Interactive SOA Graph (8 cols) */}
      <div className="lg:col-span-8 flex flex-col gap-5">
        <div className="bg-[#0B1220] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className={`text-xs font-mono px-2.5 py-1 rounded border ${statusTone}`}>
              {check.statusLabel}
            </span>
            <div className="inline-flex p-0.5 bg-[#111827] border border-slate-800 rounded-lg">
              {(
                [
                  { id: 'ejemplo300', label: 'Caso 300 mW' },
                  { id: '2n4123', label: '2N4123 (625 mW)' },
                  { id: 'base-comun', label: 'Base Común' },
                ] as const
              ).map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => applyPreset(p.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    presetId === p.id
                      ? 'bg-cyan-500 text-slate-950 font-semibold'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <svg
            ref={svgRef}
            viewBox={`0 0 ${W} ${H}`}
            className="w-full h-auto bg-[#090D16] rounded-lg border border-slate-800/90 cursor-crosshair select-none touch-none"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              setDragging(true);
              updatePointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (dragging) updatePointer(e.clientX, e.clientY);
            }}
            onPointerUp={() => setDragging(false)}
          >
            {/* Grid */}
            {[0, 0.2, 0.4, 0.6, 0.8, 1].map((frac) => {
              const v = axisVMax * frac;
              const i = axisIMax * frac;
              return (
                <g key={frac}>
                  <line x1={mapX(v)} y1={padT} x2={mapX(v)} y2={padT + plotH} stroke="#1E293B" strokeWidth="0.8" />
                  <text x={mapX(v)} y={H - 18} textAnchor="middle" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono">
                    {v.toFixed(0)}
                  </text>
                  <line x1={padL} y1={mapY(i)} x2={W - padR} y2={mapY(i)} stroke="#1E293B" strokeWidth="0.8" />
                  <text x={padL - 8} y={mapY(i) + 3} textAnchor="end" fill="#64748B" fontSize="10.5" fontFamily="JetBrains Mono">
                    {i.toFixed(0)}
                  </text>
                </g>
              );
            })}

            {/* Safe Operating Area Polygon */}
            <path d={soaPath} fill="#10B981" fillOpacity="0.14" stroke="#10B981" strokeOpacity="0.45" strokeWidth="1" />

            {/* Saturation strip */}
            {vceSatV > 0 && (
              <rect
                x={padL}
                y={padT}
                width={Math.max(4, mapX(vceSatV) - padL)}
                height={plotH}
                fill="#F59E0B"
                fillOpacity="0.22"
              />
            )}

            {/* ICmax Horizontal Limit Line */}
            <line
              x1={padL}
              y1={mapY(icMaxMa)}
              x2={mapX(vceMaxV)}
              y2={mapY(icMaxMa)}
              stroke="#F43F5E"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
            <text x={padL + 8} y={mapY(icMaxMa) - 6} fill="#FDA4AF" fontSize="10.5" fontFamily="JetBrains Mono">
              ICmáx = {icMaxMa} mA
            </text>

            {/* VCEmax Vertical Limit Line */}
            <line
              x1={mapX(vceMaxV)}
              y1={padT}
              x2={mapX(vceMaxV)}
              y2={padT + plotH}
              stroke="#F43F5E"
              strokeWidth="1.8"
              strokeDasharray="6 4"
            />
            <text x={mapX(vceMaxV) - 6} y={padT + 14} textAnchor="end" fill="#FDA4AF" fontSize="10.5" fontFamily="JetBrains Mono">
              {vLabel}máx = {vceMaxV} V
            </text>

            {/* Hyperbola PCmax */}
            <path d={hyperbolaPath} fill="none" stroke="#06B6D4" strokeWidth="2.6" />

            {/* 3 Reference Anchor Points on Hyperbola */}
            {[p1, p2, p3].map((pt) =>
              pt.v <= axisVMax && pt.i <= axisIMax ? (
                <g key={pt.label}>
                  <circle cx={mapX(pt.v)} cy={mapY(pt.i)} r="3.8" fill="#22D3EE" stroke="#090D16" strokeWidth="1.2" />
                  <text
                    x={Math.min(W - 115, mapX(pt.v) + 7)}
                    y={Math.max(padT + 16, mapY(pt.i) - 6)}
                    fill="#67E8F9"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono"
                  >
                    {pt.label}
                  </text>
                </g>
              ) : null
            )}

            {/* Safe region label */}
            <text x={mapX(vceMaxV * 0.36)} y={mapY(icMaxMa * 0.32)} textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="600" fontFamily="Plus Jakarta Sans">
              Región lineal segura (sin distorsión)
            </text>

            {/* Axes */}
            <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#64748B" strokeWidth="1.4" />
            <line x1={padL} y1={padT + plotH} x2={W - padR} y2={padT + plotH} stroke="#64748B" strokeWidth="1.4" />
            <text x={padL + 6} y={16} fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
              IC (mA)
            </text>
            <text x={W - padR} y={H - 4} textAnchor="end" fill="#94A3B8" fontSize="11" fontFamily="JetBrains Mono">
              {vLabel} (V)
            </text>

            {/* Draggable Q-Point Crosshair */}
            <line x1={mapX(qVce)} y1={padT} x2={mapX(qVce)} y2={padT + plotH} stroke="#F59E0B" strokeOpacity="0.45" strokeDasharray="3 3" />
            <line x1={padL} y1={mapY(qIcMa)} x2={W - padR} y2={mapY(qIcMa)} stroke="#F59E0B" strokeOpacity="0.45" strokeDasharray="3 3" />

            <circle
              cx={mapX(qVce)}
              cy={mapY(qIcMa)}
              r="11"
              fill={check.status === 'safe' ? '#10B981' : check.status === 'distortion' ? '#F59E0B' : '#F43F5E'}
              fillOpacity="0.25"
            />
            <circle
              cx={mapX(qVce)}
              cy={mapY(qIcMa)}
              r="6"
              fill={check.status === 'safe' ? '#10B981' : check.status === 'distortion' ? '#F59E0B' : '#F43F5E'}
              stroke="#090D16"
              strokeWidth="1.6"
            />
            <text
              x={Math.min(W - 140, mapX(qVce) + 12)}
              y={Math.max(padT + 20, mapY(qIcMa) + 18)}
              fill="#F8FAFC"
              fontSize="11"
              fontWeight="700"
              fontFamily="JetBrains Mono"
            >
              Q ({qVce.toFixed(1)}V · {qIcMa.toFixed(1)}mA)
            </text>
          </svg>

          <p className="text-sm text-slate-300 leading-relaxed border-t border-slate-800/80 pt-3">
            {check.diagnostic}
          </p>
        </div>

        {/* 3 Inequalities Verification Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Condición de corriente</span>
              {check.inCurrentRange ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : check.inCutoff ? (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>
            <div className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
              {iceoMa} ≤ <span className="text-cyan-300">{qIcMa.toFixed(1)}</span> ≤ {icMaxMa} mA
            </div>
            <span className="text-xs text-slate-400">
              {check.inCurrentRange ? 'Dentro de rango nominal' : check.inCutoff ? 'En zona de corte' : 'Supera ICmáx'}
            </span>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Condición de voltaje</span>
              {check.inVoltageRange ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : check.inSaturation ? (
                <AlertTriangle className="w-4 h-4 text-amber-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>
            <div className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
              {vceSatV} ≤ <span className="text-cyan-300">{qVce.toFixed(1)}</span> ≤ {vceMaxV} V
            </div>
            <span className="text-xs text-slate-400">
              {check.inVoltageRange ? 'Dentro de rango nominal' : check.inSaturation ? 'En zona de saturación' : `Supera ${vLabel}máx`}
            </span>
          </div>

          <div className="bg-[#111827] border border-slate-800 rounded-xl p-4 flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">Disipación térmica ({vLabel}·IC)</span>
              {check.inPowerRange ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              ) : (
                <XCircle className="w-4 h-4 text-rose-400" />
              )}
            </div>
            <div className="font-mono text-sm font-semibold text-slate-100 tabular-nums">
              <span className={check.inPowerRange ? 'text-emerald-400' : 'text-rose-400'}>
                {check.powerMw.toFixed(0)} mW
              </span>{' '}
              / {pcMaxMw} mW
            </div>
            <span className="text-xs text-slate-400">
              {check.inPowerRange ? 'Debajo de la hipérbola' : 'Excede potencia máxima'}
            </span>
          </div>
        </div>
      </div>

      {/* Right Control Console (4 cols) */}
      <div className="lg:col-span-4 flex flex-col gap-5">
        <GuidedPanel
          mode={mode}
          steps={LIMITS_STEPS}
          activeStep={activeStep}
          onSelectStep={applyStep}
          challenges={LIMITS_CHALLENGES}
        />

        <div className="bg-[#111827] border border-slate-800 rounded-xl p-5 flex flex-col gap-4">
          <h3 className="text-sm font-semibold text-slate-100">Punto Q y límites del dispositivo</h3>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="lim-vce" className="text-slate-300">Voltaje del punto Q ({vLabel})</label>
              <span className="font-mono text-amber-300 tabular-nums">{qVce.toFixed(2)} V</span>
            </div>
            <input
              id="lim-vce"
              type="range"
              min={0.1}
              max={axisVMax}
              step={0.1}
              value={qVce}
              onChange={(e) => setQVce(parseFloat(e.target.value))}
              className="bench-slider"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <div className="flex justify-between text-xs">
              <label htmlFor="lim-ic" className="text-slate-300">Corriente del punto Q (IC)</label>
              <span className="font-mono text-cyan-300 tabular-nums">{qIcMa.toFixed(1)} mA</span>
            </div>
            <input
              id="lim-ic"
              type="range"
              min={0}
              max={axisIMax}
              step={0.5}
              value={qIcMa}
              onChange={(e) => setQIcMa(parseFloat(e.target.value))}
              className="bench-slider"
            />
          </div>

          <div className="border-t border-slate-800 pt-3 flex flex-col gap-3.5">
            <span className="text-xs text-slate-400">Capacidades nominales de hoja técnica</span>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="lim-pc" className="text-slate-300">Potencia máxima (PCmáx)</label>
                <span className="font-mono text-cyan-300 tabular-nums">{pcMaxMw} mW</span>
              </div>
              <input
                id="lim-pc"
                type="range"
                min={30}
                max={800}
                step={10}
                value={pcMaxMw}
                onChange={(e) => setPcMaxMw(parseInt(e.target.value, 10))}
                className="bench-slider"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="lim-icmax" className="text-slate-300">Corriente máxima (ICmáx)</label>
                <span className="font-mono text-rose-300 tabular-nums">{icMaxMa} mA</span>
              </div>
              <input
                id="lim-icmax"
                type="range"
                min={10}
                max={220}
                step={5}
                value={icMaxMa}
                onChange={(e) => setIcMaxMa(parseInt(e.target.value, 10))}
                className="bench-slider"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-xs">
                <label htmlFor="lim-vcemax" className="text-slate-300">Voltaje máximo ({vLabel}máx)</label>
                <span className="font-mono text-rose-300 tabular-nums">{vceMaxV} V</span>
              </div>
              <input
                id="lim-vcemax"
                type="range"
                min={10}
                max={40}
                step={1}
                value={vceMaxV}
                onChange={(e) => setVceMaxV(parseInt(e.target.value, 10))}
                className="bench-slider"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

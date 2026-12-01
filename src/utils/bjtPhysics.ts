export type TransistorType = 'npn' | 'pnp';
export type JunctionBias = 'directa' | 'abierta' | 'inversa';
export type ConfigurationType = 'bc' | 'ec' | 'cc';
export type InputModelMode = 'real' | 'piecewise' | 'ideal';
export type OperatingRegion = 'activa' | 'saturacion' | 'corte';

export interface CarrierSimulationResult {
  region: OperatingRegion | 'inversa-activa' | 'reposo';
  regionLabel: string;
  regionTone: 'safe' | 'warn' | 'danger' | 'neutral';
  depletionBE: number; // width in px for SVG
  depletionCB: number; // width in px for SVG
  ieMa: number;
  icMa: number;
  ibUa: number;
  icboUa: number;
  majorityActive: boolean;
  minorityActive: boolean;
  summary: string;
}

/**
 * Computes junction depletion widths and carrier currents for Module 1.
 */
export function computeCarrierPhysics(
  type: TransistorType,
  beBias: JunctionBias,
  cbBias: JunctionBias,
  driveIeMa: number,
  alpha: number,
  icboUa: number
): CarrierSimulationResult {
  const depletionBE = beBias === 'directa' ? 8 : beBias === 'abierta' ? 18 : 34;
  const depletionCB = cbBias === 'directa' ? 8 : cbBias === 'abierta' ? 18 : 34;

  // Active region: B-E forward, C-B reverse
  if (beBias === 'directa' && cbBias === 'inversa') {
    const icMajMa = alpha * driveIeMa;
    const icMa = icMajMa + icboUa / 1000;
    const ibMa = Math.max(0.001, driveIeMa - icMa);
    return {
      region: 'activa',
      regionLabel: '● Región activa (amplificación)',
      regionTone: 'safe',
      depletionBE,
      depletionCB,
      ieMa: driveIeMa,
      icMa,
      ibUa: ibMa * 1000,
      icboUa,
      majorityActive: true,
      minorityActive: true,
      summary:
        type === 'pnp'
          ? 'Unión B-E en directa inyecta huecos mayoritarios a la base delgada tipo n; casi todos cruzan la unión C-B en inversa hacia el colector.'
          : 'Unión B-E en directa inyecta electrones mayoritarios a la base delgada tipo p; casi todos cruzan la unión C-B en inversa hacia el colector.',
    };
  }

  // Only B-E forward (like Fig 3.3)
  if (beBias === 'directa' && cbBias === 'abierta') {
    return {
      region: 'saturacion',
      regionLabel: '▲ Solo unión B-E polarizada en directa',
      regionTone: 'warn',
      depletionBE,
      depletionCB,
      ieMa: driveIeMa,
      icMa: 0,
      ibUa: driveIeMa * 1000,
      icboUa: 0,
      majorityActive: true,
      minorityActive: false,
      summary:
        'Se comporta como un diodo en directa entre emisor y base: la barrera B-E se estrecha y toda la corriente inyectada sale por la base.',
    };
  }

  // Only C-B reverse (like Fig 3.4)
  if (beBias === 'abierta' && cbBias === 'inversa') {
    return {
      region: 'corte',
      regionLabel: '▲ Solo unión C-B en inversa (corriente de fuga ICO)',
      regionTone: 'warn',
      depletionBE,
      depletionCB,
      ieMa: 0,
      icMa: icboUa / 1000,
      ibUa: icboUa,
      icboUa,
      majorityActive: false,
      minorityActive: true,
      summary:
        'Con emisor abierto, el flujo mayoritario es nulo y únicamente circula la corriente minoritaria de fuga ICBO sensible a la temperatura.',
    };
  }

  // Cutoff: both reverse
  if (beBias === 'inversa' && cbBias === 'inversa') {
    return {
      region: 'corte',
      regionLabel: '▲ Región de corte (interruptor abierto)',
      regionTone: 'warn',
      depletionBE,
      depletionCB,
      ieMa: 0,
      icMa: icboUa / 1000,
      ibUa: icboUa,
      icboUa,
      majorityActive: false,
      minorityActive: true,
      summary:
        'Ambas uniones están polarizadas en inversa. Las regiones de empobrecimiento se ensanchan y bloquean los portadores mayoritarios.',
    };
  }

  // Saturation: both forward
  if (beBias === 'directa' && cbBias === 'directa') {
    const icMa = driveIeMa * 0.86;
    const ibUa = (driveIeMa - icMa) * 1000;
    return {
      region: 'saturacion',
      regionLabel: '▲ Región de saturación (interruptor cerrado)',
      regionTone: 'warn',
      depletionBE,
      depletionCB,
      ieMa: driveIeMa,
      icMa,
      ibUa,
      icboUa: 0,
      majorityActive: true,
      minorityActive: false,
      summary:
        'Ambas uniones están en directa y sus barreras se reducen al mínimo. La corriente del colector alcanza su techo limitado por la red externa.',
    };
  }

  // Reverse active or rest
  if (beBias === 'abierta' && cbBias === 'abierta') {
    return {
      region: 'reposo',
      regionLabel: '○ Equilibrio térmico sin polarización',
      regionTone: 'neutral',
      depletionBE,
      depletionCB,
      ieMa: 0,
      icMa: 0,
      ibUa: 0,
      icboUa: 0,
      majorityActive: false,
      minorityActive: false,
      summary:
        'Sin fuentes externas aplicadas, las uniones p-n mantienen su barrera de equilibrio y no existe corriente neta en las terminales.',
    };
  }

  return {
    region: 'inversa-activa',
    regionLabel: '▲ Polarización inversa-activa (poco usual)',
    regionTone: 'danger',
    depletionBE,
    depletionCB,
    ieMa: driveIeMa * 0.25,
    icMa: driveIeMa * 0.35,
    ibUa: driveIeMa * 100,
    icboUa,
    majorityActive: true,
    minorityActive: true,
    summary:
      'La unión colector-base está en directa y base-emisor en inversa; debido al menor dopado del colector, la ganancia es muy baja.',
  };
}

/**
 * Input curve VBE -> IE (mA) or IB (uA) for silicon BJT
 */
export function computeInputCurrent(
  vbe: number,
  mode: InputModelMode,
  maxCurrent: number,
  vOutShift = 0
): number {
  if (mode === 'ideal') {
    return vbe >= 0.7 ? maxCurrent : 0;
  }
  if (mode === 'piecewise') {
    if (vbe < 0.7) return 0;
    // Linear slope rising to maxCurrent over ~0.12V
    return Math.min(maxCurrent, ((vbe - 0.7) / 0.12) * maxCurrent);
  }
  // Real exponential diode-like curve with mild Vout feedback shift
  const knee = 0.66 + vOutShift * 0.0025;
  if (vbe <= 0.4) return 0;
  const normalized = Math.exp((vbe - knee) * 14.5) - Math.exp((0.4 - knee) * 14.5);
  return Math.max(0, Math.min(maxCurrent, normalized * (maxCurrent * 0.11)));
}

/**
 * Common-Base collector characteristic IC (mA) for a given VCB (V) and IE (mA)
 */
export function computeCBCollectorCurrent(vcb: number, ieMa: number, alpha = 0.99): number {
  if (ieMa <= 0.01) {
    // Virtually IC = ICBO ~ 0.02 mA on mA scale
    return vcb < -0.5 ? 0 : 0.02;
  }
  if (vcb < -0.75) return 0;
  if (vcb < 0) {
    // Exponential rise in saturation region from -0.75V to 0V
    const t = (vcb + 0.75) / 0.75;
    return alpha * ieMa * Math.pow(t, 0.38);
  }
  // Nearly flat active region
  return alpha * ieMa * (1 + 0.0015 * vcb);
}

/**
 * Common-Emitter collector characteristic IC (mA) for a given VCE (V) and IB (uA).
 * Includes finite Early-like slope for realistic curves or perfectly flat curves for ideal comparison.
 */
export function computeCECollectorCurrent(
  vce: number,
  ibUa: number,
  options?: { ideal?: boolean; baseBeta?: number; icboUa?: number }
): number {
  const ideal = options?.ideal ?? false;
  const baseBeta = options?.baseBeta ?? (ideal ? 200 : 102);
  const icboUa = options?.icboUa ?? (ideal ? 0 : 1.0);
  const iceoMa = ideal ? 0 : (baseBeta * icboUa) / 1000;

  if (vce <= 0) return 0;

  // Saturation knee around VCEsat = 0.3V - 0.8V
  const knee = ideal ? 0.3 : 0.6 + ibUa * 0.004;
  const satFactor = 1 - Math.exp((-vce / Math.max(0.15, knee)) * 3.1);

  if (ibUa <= 0.01) {
    return iceoMa * satFactor;
  }

  // Realistic slight beta variation with IB and Early voltage Va ~ 75V
  const earlyFactor = ideal ? 1 : 1 + vce / 75;
  const betaSpread = ideal ? baseBeta : baseBeta * (1 - 0.0018 * (ibUa - 25));
  const icActiveMa = (betaSpread * ibUa) / 1000 * earlyFactor + iceoMa;

  return Math.max(0, icActiveMa * satFactor);
}

/**
 * Evaluate operating region for Module 2
 */
export function evaluateConfigRegion(
  config: ConfigurationType,
  vOut: number,
  inputControl: number // IE (mA) for BC, IB (uA) for EC/CC
): { region: OperatingRegion; label: string; tone: 'safe' | 'warn'; explanation: string } {
  if (config === 'bc') {
    if (inputControl <= 0.05) {
      return {
        region: 'corte',
        label: '▲ Región de corte',
        tone: 'warn',
        explanation:
          'Con IE = 0 mA ambas uniones se polarizan en inversa; solo circula la pequeña corriente de fuga ICBO.',
      };
    }
    if (vOut < 0) {
      return {
        region: 'saturacion',
        label: '▲ Región de saturación',
        tone: 'warn',
        explanation:
          'A la izquierda de VCB = 0 V ambas uniones quedan en directa y la corriente IC cae abruptamente hacia cero.',
      };
    }
    return {
      region: 'activa',
      label: '● Región activa',
      tone: 'safe',
      explanation:
        'Unión B-E en directa y C-B en inversa. IC permanece casi constante e igual a α·IE sin depender de VCB.',
    };
  }

  // EC or CC
  if (inputControl <= 0.5) {
    return {
      region: 'corte',
      label: '▲ Región de corte',
      tone: 'warn',
      explanation:
        'Con IB = 0 µA la corriente del colector se reduce a ICEO ≈ β·ICBO. En amplificación lineal debe evitarse esta zona.',
    };
  }
  if (vOut <= 0.7) {
    return {
      region: 'saturacion',
      label: '▲ Región de saturación',
      tone: 'warn',
      explanation:
        'Por debajo de VCEsat ambas uniones se polarizan en directa; el transistor actúa como interruptor cerrado y pierde linealidad.',
    };
  }
  return {
    region: 'activa',
    label: '● Región activa',
    tone: 'safe',
    explanation:
      config === 'ec'
        ? 'Zona lineal para amplificación sin distorsión: unión B-E en directa (VBE ≈ 0.7 V) y unión C-B en inversa.'
        : 'En colector común el emisor sigue el voltaje de entrada con alta impedancia de entrada y baja impedancia de salida.',
  };
}

/**
 * Common-Base AC Voltage Amplification model (Section 3.5)
 */
export interface AmpCalculation {
  iiMa: number;
  ilMa: number;
  vlV: number;
  av: number;
  ai: number;
}

export function computeCommonBaseAmp(
  viMv: number,
  riOhm: number,
  rlKohm: number,
  alphaAc: number
): AmpCalculation {
  const iiMa = viMv / Math.max(1, riOhm); // mV / Ohm = mA
  const ilMa = alphaAc * iiMa;
  const vlV = (ilMa * rlKohm * 1000) / 1000; // mA * kOhm = V
  const av = viMv > 0 ? (vlV * 1000) / viMv : 0;
  return {
    iiMa,
    ilMa,
    vlV,
    av,
    ai: alphaAc,
  };
}

/**
 * Safe Operating Area (SOA) checker for Module 4
 */
export interface SOALimits {
  icMaxMa: number;
  vceMaxV: number;
  pcMaxMw: number;
  vceSatV: number;
  iceoMa: number;
}

export interface SOACheckResult {
  powerMw: number;
  inCurrentRange: boolean;
  inVoltageRange: boolean;
  inPowerRange: boolean;
  inSaturation: boolean;
  inCutoff: boolean;
  status: 'safe' | 'distortion' | 'overload';
  statusLabel: string;
  diagnostic: string;
}

export function evaluateSOALimits(vce: number, icMa: number, limits: SOALimits): SOACheckResult {
  const powerMw = vce * icMa; // V * mA = mW
  const inSaturation = vce < limits.vceSatV;
  const inCutoff = icMa < limits.iceoMa;
  const overCurrent = icMa > limits.icMaxMa;
  const overVoltage = vce > limits.vceMaxV;
  const overPower = powerMw > limits.pcMaxMw;

  const inCurrentRange = !inCutoff && !overCurrent;
  const inVoltageRange = !inSaturation && !overVoltage;
  const inPowerRange = !overPower;

  if (overCurrent || overVoltage || overPower) {
    const reasons: string[] = [];
    if (overPower) reasons.push(`potencia (${powerMw.toFixed(0)} mW > ${limits.pcMaxMw} mW)`);
    if (overCurrent) reasons.push(`corriente (${icMa.toFixed(1)} mA > ${limits.icMaxMa} mA)`);
    if (overVoltage) reasons.push(`voltaje (${vce.toFixed(1)} V > ${limits.vceMaxV} V)`);
    return {
      powerMw,
      inCurrentRange,
      inVoltageRange,
      inPowerRange,
      inSaturation,
      inCutoff,
      status: 'overload',
      statusLabel: '✖ Límite nominal excedido',
      diagnostic: `Riesgo de daño al dispositivo: se supera ${reasons.join(' y ')}.`,
    };
  }

  if (inSaturation || inCutoff) {
    return {
      powerMw,
      inCurrentRange,
      inVoltageRange,
      inPowerRange,
      inSaturation,
      inCutoff,
      status: 'distortion',
      statusLabel: inSaturation ? '▲ Distorsión por saturación' : '▲ Distorsión por corte',
      diagnostic: inSaturation
        ? `El voltaje VCE (${vce.toFixed(2)} V) cae por debajo de VCEsat (${limits.vceSatV} V); la salida se recorta.`
        : `La corriente IC (${icMa.toFixed(2)} mA) está debajo del umbral de corte ICEO (${limits.iceoMa.toFixed(2)} mA).`,
    };
  }

  return {
    powerMw,
    inCurrentRange,
    inVoltageRange,
    inPowerRange,
    inSaturation,
    inCutoff,
    status: 'safe',
    statusLabel: '● Operación lineal segura',
    diagnostic: `Punto Q dentro de la región lineal sin distorsión y con ${(
      ((limits.pcMaxMw - powerMw) / limits.pcMaxMw) *
      100
    ).toFixed(0)}% de margen térmico.`,
  };
}

/**
 * Virtual Multimeter / Ohmmeter measurement engine for Module 5
 */
export type PinTerminal = 'E' | 'B' | 'C';
export type MeterMode = 'diode' | 'ohm';
export type TestDeviceFault = 'npn-ok' | 'pnp-ok' | 'open-be' | 'short-bc';

export interface MeterReading {
  display: string;
  unit: string;
  conduction: 'forward' | 'reverse' | 'short' | 'open' | 'same-pin';
  statusLabel: string;
  explanation: string;
}

export function computeMeterReading(
  device: TestDeviceFault,
  mode: MeterMode,
  redPin: PinTerminal,
  blackPin: PinTerminal
): MeterReading {
  if (redPin === blackPin) {
    return {
      display: mode === 'diode' ? '0.00' : '0.2',
      unit: mode === 'diode' ? 'V' : 'Ω',
      conduction: 'same-pin',
      statusLabel: '▲ Misma terminal',
      explanation: 'Ambas puntas tocan la misma terminal. Separa las puntas para evaluar una unión.',
    };
  }

  const pair = `${redPin}-${blackPin}`;
  const isNpn = device === 'npn-ok' || device === 'open-be' || device === 'short-bc';

  // Collector-Emitter path (never conducts in a healthy BJT)
  if ((redPin === 'C' && blackPin === 'E') || (redPin === 'E' && blackPin === 'C')) {
    return {
      display: 'OL',
      unit: mode === 'diode' ? 'V' : 'MΩ',
      conduction: 'open',
      statusLabel: '● Circuito abierto (C-E)',
      explanation:
        'Entre colector y emisor hay dos uniones opuestas en serie; un transistor sano siempre marca OL / alta resistencia en ambos sentidos.',
    };
  }

  // Fault: Open Base-Emitter junction
  if (device === 'open-be' && (pair === 'B-E' || pair === 'E-B')) {
    return {
      display: 'OL',
      unit: mode === 'diode' ? 'V' : 'MΩ',
      conduction: 'open',
      statusLabel: '✖ Unión B-E abierta (defecto)',
      explanation:
        'Alta resistencia (OL) en ambas polaridades entre Base y Emisor confirma una unión abierta internamente.',
    };
  }

  // Fault: Shorted Base-Collector junction
  if (device === 'short-bc' && (pair === 'B-C' || pair === 'C-B')) {
    return {
      display: mode === 'diode' ? '0.02' : '4.5',
      unit: mode === 'diode' ? 'V' : 'Ω',
      conduction: 'short',
      statusLabel: '✖ Unión B-C en cortocircuito',
      explanation:
        'Baja resistencia / casi 0 V en ambas direcciones al invertir las puntas indica una unión dañada en cortocircuito.',
    };
  }

  // Forward bias detection: NPN conducts with Red(+) on Base; PNP conducts with Black(-) on Base
  const isForward = isNpn ? redPin === 'B' : blackPin === 'B';
  const isBE = pair === 'B-E' || pair === 'E-B';

  if (isForward) {
    return {
      display: mode === 'diode' ? (isBE ? '0.71' : '0.68') : isBE ? '480' : '440',
      unit: mode === 'diode' ? 'V' : 'Ω',
      conduction: 'forward',
      statusLabel: '● Polarización en directa (Baja R)',
      explanation: isNpn
        ? `Punta positiva (+) en la Base tipo p y negativa (−) en ${isBE ? 'Emisor' : 'Colector'} tipo n: la unión conduce (~0.7 V / baja R).`
        : `Punta negativa (−) en la Base tipo n y positiva (+) en ${isBE ? 'Emisor' : 'Colector'} tipo p: la unión conduce (~0.7 V / baja R).`,
    };
  }

  return {
    display: mode === 'diode' ? 'OL' : '> 200',
    unit: mode === 'diode' ? 'V' : 'kΩ',
    conduction: 'reverse',
    statusLabel: '● Polarización en inversa (Alta R)',
    explanation:
      'La fuente interna del medidor polariza la unión en inversa: la resistencia es muy alta (> 100 kΩ) y el probador de diodos indica OL.',
  };
}

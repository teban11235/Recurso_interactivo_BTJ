import { ConfigurationType, JunctionBias, TransistorType } from '../utils/bjtPhysics';

export const TEACHER_NAME = 'Esteban Briceño Sánchez';

export type ModuleId = 'fisica' | 'configuraciones' | 'amplificacion' | 'limites' | 'pruebas';

export interface ModuleMeta {
  id: ModuleId;
  shortNav: string;
  title: string;
  subtitle: string;
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'fisica',
    shortNav: 'Física NPN/PNP',
    title: 'Construcción física y flujo de portadores',
    subtitle: 'Capas semiconductoras, dopado relativo, regiones de empobrecimiento y ley de corrientes de Kirchhoff.',
  },
  {
    id: 'configuraciones',
    shortNav: 'Configuraciones',
    title: 'Configuraciones Base, Emisor y Colector Común',
    subtitle: 'Símbolos normalizados, flujo convencional de corriente y trazador interactivo de curvas de entrada y salida.',
  },
  {
    id: 'amplificacion',
    shortNav: 'Amplificación α/β',
    title: 'Acción amplificadora y parámetros α y β',
    subtitle: 'Transferencia de corriente de baja a alta impedancia y determinación gráfica de βcd y βca en el punto Q.',
  },
  {
    id: 'limites',
    shortNav: 'Límites PCmáx',
    title: 'Límites de operación y curva de potencia máxima',
    subtitle: 'Envolvente de operación lineal sin distorsión y verificación de la hipérbola de disipación térmica.',
  },
  {
    id: 'pruebas',
    shortNav: 'Pruebas y Cápsulas',
    title: 'Laboratorio de prueba, trazador y encapsulados',
    subtitle: 'Verificación de uniones con multímetro/óhmetro, lectura de βca en trazador de curvas e identificación de pines.',
  },
];

export interface GuidedStep<T> {
  title: string;
  description: string;
  equation?: string;
  preset: T;
}

export interface PracticeChallenge {
  id: string;
  prompt: string;
  hint: string;
  expectedValue: number;
  tolerance: number;
  unit: string;
  solutionText: string;
}

/* ---------------- MODULE 1 GUIDED STEPS & CHALLENGES ---------------- */

export interface PhysicsPreset {
  type: TransistorType;
  beBias: JunctionBias;
  cbBias: JunctionBias;
  ieMa: number;
  showHistory?: boolean;
}

export const PHYSICS_STEPS: GuidedStep<PhysicsPreset>[] = [
  {
    title: 'Arquitectura de tres capas (150:1)',
    description:
      'El BJT combina tres capas semiconductoras: Emisor muy dopado, Base sumamente delgada y poco dopada (relación 150:1 respecto al grosor total), y Colector poco dopado. Sin polarización, ambas uniones están en equilibrio.',
    equation: 'Estructura p-n-p o n-p-n · Dispositivo bipolar (huecos y electrones)',
    preset: { type: 'pnp', beBias: 'abierta', cbBias: 'abierta', ieMa: 4.0, showHistory: false },
  },
  {
    title: 'Unión Base-Emisor en directa',
    description:
      'Al polarizar únicamente la unión B-E en directa, la región de empobrecimiento se estrecha y provoca un intenso flujo de portadores mayoritarios desde el emisor hacia la base, igual que en un diodo.',
    equation: 'Unión B-E directa → Barrera estrecha · Flujo mayoritario alto',
    preset: { type: 'pnp', beBias: 'directa', cbBias: 'abierta', ieMa: 5.0, showHistory: false },
  },
  {
    title: 'Unión Colector-Base en inversa y corriente de fuga',
    description:
      'Al retirar la polarización B-E y polarizar C-B en inversa, la barrera se ensancha. El flujo mayoritario es cero y solo circula la diminuta corriente de portadores minoritarios ICO (ICBO), sensible a la temperatura.',
    equation: 'IC = ICBO (emisor abierto, orden de µA o nA)',
    preset: { type: 'pnp', beBias: 'abierta', cbBias: 'inversa', ieMa: 5.0, showHistory: false },
  },
  {
    title: 'Operación activa completa e inversión NPN',
    description:
      'Con B-E en directa y C-B en inversa, la base es tan delgada y de tan alta resistencia que casi todos los portadores inyectados cruzan al colector. En NPN los roles de electrones y huecos se intercambian.',
    equation: 'IE = IC + IB   ·   IC = IC(mayoritarios) + ICO(minoritarios)',
    preset: { type: 'npn', beBias: 'directa', cbBias: 'inversa', ieMa: 6.0, showHistory: false },
  },
];

export const TUBE_VS_BJT = [
  { criterion: 'Tamaño y peso', tube: 'Voluminoso y frágil (ampolla de vidrio)', bjt: 'Compacto, liviano y miniaturizable' },
  { criterion: 'Calentamiento', tube: 'Requiere filamento calefactor y tiempo de arranque', bjt: 'Encendido instantáneo sin pérdida por calefactor' },
  { criterion: 'Eficiencia y voltaje', tube: 'Alto consumo de potencia y altos voltajes de placa', bjt: 'Alta eficiencia y voltajes de operación bajos' },
  { criterion: 'Robustez mecánica', tube: 'Sensible a golpes y vibraciones', bjt: 'Estado sólido robusto y larga vida útil' },
];

export const PHYSICS_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'phy-1',
    prompt: 'Si la corriente en el emisor es IE = 8 mA y la corriente de base es 1/100 de IC, determina la magnitud de IC (en mA).',
    hint: 'Usa IE = IC + IB = IC + 0.01·IC = 1.01·IC.',
    expectedValue: 7.92,
    tolerance: 0.08,
    unit: 'mA',
    solutionText: 'IC = 8 mA / 1.01 ≈ 7.92 mA, y la corriente de base resulta IB ≈ 79.2 µA.',
  },
  {
    id: 'phy-2',
    prompt: 'Un transistor activo tiene IE = 5.0 mA e IB = 50 µA (0.05 mA). Calcula la corriente del colector IC.',
    hint: 'Aplica la ley de corrientes de Kirchhoff: IC = IE − IB.',
    expectedValue: 4.95,
    tolerance: 0.05,
    unit: 'mA',
    solutionText: 'IC = 5.0 mA − 0.05 mA = 4.95 mA.',
  },
];

/* ---------------- MODULE 2 GUIDED STEPS & CHALLENGES ---------------- */

export interface ConfigPreset {
  config: ConfigurationType;
  type: TransistorType;
  inputMode: 'real' | 'piecewise' | 'ideal';
  vOut: number;
  driveInput: number; // IE (mA) for BC, IB (uA) for EC/CC
}

export const CONFIG_STEPS: GuidedStep<ConfigPreset>[] = [
  {
    title: 'Base Común y dirección convencional',
    description:
      'La base sirve de referencia común para entrada y salida. La flecha en el emisor indica el flujo convencional de IE: en PNP apunta hacia dentro y en NPN no apunta hacia dentro. En región activa, IC ≈ IE.',
    equation: 'IC ≈ IE   ·   αcd = IC / IE',
    preset: { config: 'bc', type: 'pnp', inputMode: 'real', vOut: 10, driveInput: 3 },
  },
  {
    title: 'Modelo simplificado de entrada: VBE = 0.7 V',
    description:
      'El voltaje de salida apenas desplaza la curva de entrada. Al aplicar la aproximación lineal por segmentos y luego ignorar la pendiente, adoptamos VBE = 0.7 V para todo transistor de silicio encendido.',
    equation: 'VBE = 0.7 V (silicio en región activa de CD)',
    preset: { config: 'bc', type: 'npn', inputMode: 'ideal', vOut: 10, driveInput: 4 },
  },
  {
    title: 'Emisor Común: región activa y control por IB',
    description:
      'Es la configuración más utilizada. Una corriente de entrada pequeña IB (en µA) controla una corriente de colector IC mucho mayor (en mA). Observa que las curvas tienen ligera pendiente respecto a VCE.',
    equation: 'IC = β·IB   ·   IE = (β + 1)·IB',
    preset: { config: 'ec', type: 'npn', inputMode: 'real', vOut: 10, driveInput: 30 },
  },
  {
    title: 'Saturación y corte en Emisor Común',
    description:
      'A la izquierda de VCEsat el dispositivo entra en saturación (ambas uniones en directa). Debajo de IB = 0 µA está la región de corte, donde persiste ICEO = ICBO / (1 − α) ≈ β·ICBO.',
    equation: 'ICEO = ICBO / (1 − α) ≈ β·ICBO',
    preset: { config: 'ec', type: 'npn', inputMode: 'ideal', vOut: 0.35, driveInput: 50 },
  },
  {
    title: 'Colector Común (igualación de impedancias)',
    description:
      'El colector se referencia a tierra para la señal y la carga se conecta al emisor. Ofrece alta impedancia de entrada y baja impedancia de salida; sus curvas de salida usan IE ≈ IC frente a VCE.',
    equation: 'IE ≈ IC   ·   Alta Zin / Baja Zout',
    preset: { config: 'cc', type: 'npn', inputMode: 'ideal', vOut: 8, driveInput: 40 },
  },
];

export const CONFIG_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'cfg-1',
    prompt: 'En Base Común con αcd = 0.998 e IE = 4.0 mA, determina la corriente de colector IC.',
    hint: 'Multiplica αcd por IE (IC = α·IE).',
    expectedValue: 3.992,
    tolerance: 0.02,
    unit: 'mA',
    solutionText: 'IC = 0.998 × 4.0 mA = 3.992 mA (prácticamente igual a 4 mA).',
  },
  {
    id: 'cfg-2',
    prompt: 'Si un transistor en Emisor Común tiene α = 0.996 e ICBO = 1 µA, calcula ICEO en mA cuando IB = 0 µA.',
    hint: 'Usa ICEO = ICBO / (1 − α) y convierte µA a mA dividiendo entre 1000.',
    expectedValue: 0.25,
    tolerance: 0.02,
    unit: 'mA',
    solutionText: 'ICEO = 1 µA / (1 − 0.996) = 1 µA / 0.004 = 250 µA = 0.25 mA.',
  },
];

/* ---------------- MODULE 3 GUIDED STEPS & CHALLENGES ---------------- */

export interface AmpPreset {
  subView: 'amplificador' | 'alfa-beta';
  viMv: number;
  riOhm: number;
  rlKohm: number;
  alphaAc: number;
  curveIdeal: boolean;
  qVce: number;
  qIbUa: number;
  deltaIbUa: number;
}

export const AMP_STEPS: GuidedStep<AmpPreset>[] = [
  {
    title: 'Origen del nombre: transferencia + resistor',
    description:
      'La unión de entrada en directa presenta baja resistencia (Ri ≈ 20 Ω), mientras la salida en inversa soporta una carga alta (RL = 5 kΩ). Al transferir la misma corriente (10 mA) de baja a alta resistencia, el voltaje pasa de 200 mV a 50 V.',
    equation: 'Av = VL / Vi = 50 V / 200 mV = 250',
    preset: {
      subView: 'amplificador',
      viMv: 200,
      riOhm: 20,
      rlKohm: 5,
      alphaAc: 1.0,
      curveIdeal: false,
      qVce: 7.5,
      qIbUa: 25,
      deltaIbUa: 10,
    },
  },
  {
    title: 'Efecto de la carga y resistencia de entrada',
    description:
      'Si la resistencia de entrada aumenta (por ejemplo, al sumar una resistencia interna de la fuente) o se reduce el resistor de carga RL, la ganancia de voltaje disminuye proporcionalmente: Av ≈ α·RL / Ri.',
    equation: 'Ii = Vi / Ri   ·   VL = (α·Ii)·RL',
    preset: {
      subView: 'amplificador',
      viMv: 200,
      riOhm: 60,
      rlKohm: 3,
      alphaAc: 0.99,
      curveIdeal: false,
      qVce: 7.5,
      qIbUa: 25,
      deltaIbUa: 10,
    },
  },
  {
    title: 'Determinación gráfica de βca y βcd en curvas reales',
    description:
      'Traza una línea vertical en VCE constante por el punto Q. Selecciona dos curvas de IB simétricas alrededor de Q para hallar ΔIC / ΔIB (βca o hfe) y compárala con el cociente estático IC / IB (βcd o hFE).',
    equation: 'βca = ΔIC / ΔIB | VCE=const   ·   βcd = IC / IB',
    preset: {
      subView: 'alfa-beta',
      viMv: 200,
      riOhm: 20,
      rlKohm: 5,
      alphaAc: 0.99,
      curveIdeal: false,
      qVce: 7.5,
      qIbUa: 25,
      deltaIbUa: 10,
    },
  },
  {
    title: 'Curvas ideales: cuándo βca coincide con βcd',
    description:
      'Cuando las curvas son horizontales, equidistantes y con ICEO = 0 µA, la ganancia incremental βca y la ganancia estática βcd son idénticas en cualquier punto Q de la región activa.',
    equation: 'α = β / (β + 1)   ↔   β = α / (1 − α)',
    preset: {
      subView: 'alfa-beta',
      viMv: 200,
      riOhm: 20,
      rlKohm: 5,
      alphaAc: 0.995,
      curveIdeal: true,
      qVce: 10,
      qIbUa: 40,
      deltaIbUa: 10,
    },
  },
];

export const AMP_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'amp-1',
    prompt: 'En la red amplificadora de Base Común con Ri = 20 Ω, RL = 1 kΩ, Vi = 500 mV y α = 1, calcula la ganancia de voltaje Av.',
    hint: 'Calcula Ii = 500 mV / 20 Ω = 25 mA, luego VL = Ii·RL y divide VL / Vi.',
    expectedValue: 50,
    tolerance: 0.5,
    unit: 'V/V',
    solutionText: 'Ii = 25 mA, VL = 25 mA × 1 kΩ = 25 V, por tanto Av = 25 V / 0.5 V = 50.',
  },
  {
    id: 'amp-2',
    prompt: 'Dado un transistor con αcd = 0.987, determina el valor correspondiente de βcd.',
    hint: 'Emplea la relación β = α / (1 − α).',
    expectedValue: 75.92,
    tolerance: 0.5,
    unit: '',
    solutionText: 'βcd = 0.987 / (1 − 0.987) = 0.987 / 0.013 ≈ 75.92.',
  },
];

/* ---------------- MODULE 4 GUIDED STEPS & CHALLENGES ---------------- */

export interface LimitsPreset {
  presetId: 'ejemplo300' | '2n4123' | 'base-comun';
  icMaxMa: number;
  vceMaxV: number;
  pcMaxMw: number;
  vceSatV: number;
  iceoMa: number;
  qVce: number;
  qIcMa: number;
}

export const LIMITS_STEPS: GuidedStep<LimitsPreset>[] = [
  {
    title: 'Fronteras de corriente, voltaje y saturación',
    description:
      'Para operar sin daño ni distorsión se establecen cuatro fronteras rectas: corriente máxima ICmáx, voltaje máximo VCEmáx (VCEO), voltaje mínimo VCEsat (saturación) y corriente mínima ICEO (corte).',
    equation: 'ICEO ≤ IC ≤ ICmáx   ·   VCEsat ≤ VCE ≤ VCEmáx',
    preset: {
      presetId: 'ejemplo300',
      icMaxMa: 50,
      vceMaxV: 20,
      pcMaxMw: 300,
      vceSatV: 0.3,
      iceoMa: 1.0,
      qVce: 8,
      qIcMa: 20,
    },
  },
  {
    title: 'Construcción de la hipérbola PCmáx = 300 mW',
    description:
      'Para graficar VCE·IC = 300 mW bastan tres puntos clave: con IC = 50 mA → VCE = 6 V; en el punto medio IC = 25 mA → VCE = 12 V; y en VCE = 20 V → IC = 15 mA.',
    equation: 'PCmáx = VCE · IC = 300 mW',
    preset: {
      presetId: 'ejemplo300',
      icMaxMa: 50,
      vceMaxV: 20,
      pcMaxMw: 300,
      vceSatV: 0.3,
      iceoMa: 1.0,
      qVce: 12,
      qIcMa: 25,
    },
  },
  {
    title: 'Sobrecarga térmica fuera de la hipérbola',
    description:
      'Incluso si VCE está debajo de VCEmáx e IC debajo de ICmáx individualmente, su producto puede superar PCmáx (por ejemplo 14 V × 35 mA = 490 mW > 300 mW), dañando la unión por exceso de calor.',
    equation: 'VCE · IC > PCmáx → Zona prohibida (daño térmico)',
    preset: {
      presetId: 'ejemplo300',
      icMaxMa: 50,
      vceMaxV: 20,
      pcMaxMw: 300,
      vceSatV: 0.3,
      iceoMa: 1.0,
      qVce: 14,
      qIcMa: 35,
    },
  },
  {
    title: 'Límites reales del transistor 2N4123',
    description:
      'Según la hoja técnica del 2N4123 a 25 °C: ICmáx = 200 mA, VCEO = 30 V, VCEsat = 0.3 V, PD = 625 mW y ICEO ≈ 7.5 µA. Arriba de 25 °C la potencia máxima debe reducirse 5 mW por cada °C adicional.',
    equation: '0.3 V ≤ VCE ≤ 30 V  ·  7.5 µA ≤ IC ≤ 200 mA  ·  VCE·IC ≤ 625 mW',
    preset: {
      presetId: '2n4123',
      icMaxMa: 200,
      vceMaxV: 30,
      pcMaxMw: 625,
      vceSatV: 0.3,
      iceoMa: 0.01,
      qVce: 10,
      qIcMa: 40,
    },
  },
];

export const LIMITS_CHALLENGES: PracticeChallenge[] = [
  {
    id: 'lim-1',
    prompt: 'Para un transistor con PCmáx = 300 mW e ICmáx = 50 mA, ¿qué voltaje VCE máximo (en V) puede soportar operando justo a IC = 50 mA?',
    hint: 'Despeja VCE = PCmáx / IC.',
    expectedValue: 6,
    tolerance: 0.1,
    unit: 'V',
    solutionText: 'VCE = 300 mW / 50 mA = 6 V.',
  },
  {
    id: 'lim-2',
    prompt: 'Si un transistor opera en VCE = 15 V con PCmáx = 300 mW, ¿cuál es la corriente máxima IC permitida (en mA)?',
    hint: 'Divide PCmáx entre VCE (mW / V = mA).',
    expectedValue: 20,
    tolerance: 0.2,
    unit: 'mA',
    solutionText: 'IC = 300 mW / 15 V = 20 mA.',
  },
];

/* ---------------- MODULE 5 GUIDED STEPS & PACKAGE DATA ---------------- */

export interface TestingPreset {
  tool: 'multimetro' | 'trazador' | 'encapsulados';
  device: 'npn-ok' | 'pnp-ok' | 'open-be' | 'short-bc';
  meterMode: 'diode' | 'ohm';
  redPin: 'E' | 'B' | 'C';
  blackPin: 'E' | 'B' | 'C';
  packageId: 'to92' | 'to220' | 'to3' | 'dip14';
}

export const TESTING_STEPS: GuidedStep<TestingPreset>[] = [
  {
    title: 'Verificación de unión B-E en directa (NPN)',
    description:
      'En modo prueba de diodos o resistencia, conecta la punta roja (+) en la Base y la negra (−) en el Emisor. Un transistor NPN sano conduce con una caída cercana a 0.7 V (o baja resistencia de cientos de Ω).',
    equation: 'NPN: Roja (+) en B, Negra (−) en E → ~0.7 V / Baja R',
    preset: {
      tool: 'multimetro',
      device: 'npn-ok',
      meterMode: 'diode',
      redPin: 'B',
      blackPin: 'E',
      packageId: 'to92',
    },
  },
  {
    title: 'Polarización inversa y detección de fallas',
    description:
      'Al invertir las puntas en cualquier unión sana, el medidor debe marcar OL (o > 100 kΩ). Una lectura baja en ambos sentidos revela cortocircuito; OL en ambos sentidos indica una unión abierta.',
    equation: 'Directa: Baja R (~0.7 V)  ·  Inversa: Alta R (OL)',
    preset: {
      tool: 'multimetro',
      device: 'npn-ok',
      meterMode: 'ohm',
      redPin: 'C',
      blackPin: 'B',
      packageId: 'to92',
    },
  },
  {
    title: 'Lectura rápida de βca en el trazador de curvas',
    description:
      'En el trazador de curvas (como el del 2N3904), mide cuántas divisiones verticales separan dos curvas consecutivas de IB en el punto Q y multiplica por el factor β/div mostrado en pantalla.',
    equation: 'βca = (9/10 div) × (200 / div) = 180',
    preset: {
      tool: 'trazador',
      device: 'npn-ok',
      meterMode: 'diode',
      redPin: 'B',
      blackPin: 'E',
      packageId: 'to92',
    },
  },
  {
    title: 'Encapsulados e identificación física de terminales',
    description:
      'Según la disipación de potencia se usan cápsulas plásticas TO-92 (baja potencia), encapsulados de mediana potencia, cajas metálicas TO-3 (alta potencia, cápsula = Colector) o arreglos cuádruples DIP-14.',
    equation: 'Siempre verifica la muesca, cara plana o punto de referencia',
    preset: {
      tool: 'encapsulados',
      device: 'npn-ok',
      meterMode: 'diode',
      redPin: 'B',
      blackPin: 'E',
      packageId: 'to92',
    },
  },
];

export interface PackageInfo {
  id: 'to92' | 'to220' | 'to3' | 'dip14';
  name: string;
  powerClass: string;
  referenceMark: string;
  description: string;
  pins: { id: string; label: string; role: string; detail: string }[];
}

export const PACKAGES: PackageInfo[] = [
  {
    id: 'to92',
    name: 'Cápsula TO-92 (ej. 2N4123 / 2N3904)',
    powerClass: 'Baja potencia · Cuerpo epóxico',
    referenceMark: 'Cara plana frontal hacia el observador (pines hacia abajo)',
    description:
      'Encapsulado plástico de propósito general. Internamente aloja un sustrato semiconductor minúsculo montado sobre armazón de cobre, uñas de bloqueo y compuesto epóxico moldeado.',
    pins: [
      { id: '1', label: 'Pin 1 — Emisor (E)', role: 'E', detail: 'Terminal izquierda mirando la cara plana de frente.' },
      { id: '2', label: 'Pin 2 — Base (B)', role: 'B', detail: 'Terminal central conectada a la capa delgada de control.' },
      { id: '3', label: 'Pin 3 — Colector (C)', role: 'C', detail: 'Terminal derecha unida al armazón principal del sustrato.' },
    ],
  },
  {
    id: 'to220',
    name: 'Encapsulado de mediana potencia (TO-220 / aleta)',
    powerClass: 'Mediana potencia · Disipación con aleta metálica',
    referenceMark: 'Cara frontal rotulada visible, aleta metálica atrás',
    description:
      'Diseñado para disipar mayor potencia térmica con o sin disipador externo. La aleta metálica superior suele estar conectada eléctricamente al colector.',
    pins: [
      { id: '1', label: 'Pin 1 — Base (B)', role: 'B', detail: 'Terminal de control en el extremo izquierdo (en configuraciones BCE).' },
      { id: '2', label: 'Pin 2 — Colector (C) + Aleta', role: 'C', detail: 'Terminal central unida internamente a la lengüeta metálica trasera.' },
      { id: '3', label: 'Pin 3 — Emisor (E)', role: 'E', detail: 'Terminal derecha para retorno o salida de emisor.' },
    ],
  },
  {
    id: 'to3',
    name: 'Cápsula metálica TO-3 (alta potencia)',
    powerClass: 'Mediana a alta potencia · Construcción metálica robusta',
    referenceMark: 'Pines desplazados respecto al eje central; la caja metálica es el Colector',
    description:
      'Construcción para trabajo pesado con dos terminales inferiores rígidas (Base y Emisor) situadas asimétricamente; toda la carcasa metálica externa actúa como terminal de Colector.',
    pins: [
      { id: 'B', label: 'Base (B)', role: 'B', detail: 'Pin izquierdo al observar desde abajo con los pines desplazados hacia arriba.' },
      { id: 'E', label: 'Emisor (E)', role: 'E', detail: 'Pin derecho aislado de la carcasa mediante sellos vidrio-metal.' },
      { id: 'C', label: 'Cápsula metálica — Colector (C)', role: 'C', detail: 'Toda la envolvente metálica disipa calor y conduce la corriente de colector.' },
    ],
  },
  {
    id: 'dip14',
    name: 'Transistor cuádruple DIP-14 (Q2T2905)',
    powerClass: 'Arreglo integrado · 4 transistores PNP de silicio',
    referenceMark: 'Muesca semicircular en el extremo izquierdo indica pines 1 y 14',
    description:
      'Cuatro transistores PNP independientes alojados en una cápsula doble en línea de 14 terminales. Los pines 4 y 11 no tienen conexión interna (NC).',
    pins: [
      { id: 'Q1', label: 'Q1: Pines 1(C), 2(B), 3(E)', role: 'C/B/E', detail: 'Primer transistor PNP inferior izquierdo junto a la muesca.' },
      { id: 'Q2', label: 'Q2: Pines 5(E), 6(B), 7(C)', role: 'E/B/C', detail: 'Segundo transistor PNP inferior derecho (pin 4 es NC).' },
      { id: 'Q3', label: 'Q3: Pines 8(C), 9(B), 10(E)', role: 'C/B/E', detail: 'Tercer transistor PNP superior derecho.' },
      { id: 'Q4', label: 'Q4: Pines 12(C), 13(B), 14(C/E)', role: 'C/B/E', detail: 'Cuarto transistor PNP superior izquierdo (pin 11 es NC).' },
    ],
  },
];

/* ---------------- FORMULA REFERENCE SHEET ---------------- */

export interface FormulaItem {
  category: string;
  formula: string;
  description: string;
}

export const BJT_FORMULAS: FormulaItem[] = [
  { category: 'Corrientes fundamentales', formula: 'IE = IC + IB', description: 'Ley de corrientes de Kirchhoff aplicada al transistor; IE siempre es la mayor e IB la menor.' },
  { category: 'Corriente del colector', formula: 'IC = IC(mayoritarios) + ICO(minoritarios)', description: 'Incluye el aporte mayoritario inyectado y la corriente de fuga térmica ICBO.' },
  { category: 'Modelo CD Base-Emisor', formula: 'VBE = 0.7 V', description: 'Aproximación estándar en región activa para transistores de silicio encendidos.' },
  { category: 'Alfa en CD y CA', formula: 'αcd = IC / IE   ·   αca = ΔIC / ΔIE | VCB = cte', description: 'Relación de corriente en Base Común (valores típicos entre 0.90 y 0.998).' },
  { category: 'Corriente con emisor abierto', formula: 'IC = α·IE + ICBO', description: 'Expresión completa de IC en Base Común incluyendo la fuga ICBO.' },
  { category: 'Corriente de corte en EC', formula: 'ICEO = ICBO / (1 − α) ≈ β·ICBO', description: 'Corriente residual de colector en Emisor Común cuando IB = 0 µA.' },
  { category: 'Beta en CD y CA', formula: 'βcd = IC / IB (hFE)   ·   βca = ΔIC / ΔIB | VCE = cte (hfe)', description: 'Ganancia de corriente en Emisor Común (típicamente entre 50 y 400).' },
  { category: 'Equivalencias α y β', formula: 'α = β / (β + 1)   ·   β = α / (1 − α)', description: 'Conversión directa entre los parámetros de Base Común y Emisor Común.' },
  { category: 'Vínculo entrada-salida EC', formula: 'IC = β·IB   ·   IE = (β + 1)·IB', description: 'Relaciones esenciales para el análisis de polarización en CD.' },
  { category: 'Disipación máxima de potencia', formula: 'PCmáx = VCE·IC   (en BC: VCB·IC)', description: 'Define la hipérbola límite que evita el daño térmico del transistor.' },
];

export const BJT_KEY_CONCLUSIONS: string[] = [
  'En la región activa, la unión base-emisor se polariza en directa y la unión colector-base en inversa.',
  'En la región de corte, ambas uniones (base-emisor y colector-base) se polarizan en inversa.',
  'En la región de saturación, ambas uniones se polarizan en directa.',
  'La flecha en el símbolo gráfico define el flujo convencional de IE: npn apunta hacia fuera; pnp apunta hacia dentro.',
  'La acción amplificadora surge al transferir corriente desde una resistencia de entrada baja hacia una resistencia de carga alta.',
  'Para garantizar operación lineal y segura, deben cumplirse simultáneamente ICEO ≤ IC ≤ ICmáx, VCEsat ≤ VCE ≤ VCEmáx y VCE·IC ≤ PCmáx.',
];

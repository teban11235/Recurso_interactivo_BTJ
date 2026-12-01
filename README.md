# Banco BJT — Laboratorio Interactivo de Transistores

Recurso didáctico interactivo tipo banco de pruebas y osciloscopio para la enseñanza de **Transistores de Unión Bipolar (BJT)**, elaborado para las clases del docente **Esteban Briceño Sánchez**.

## Módulos incluidos

1. **Física y Polarización** — Estructura NPN/PNP, uniones base-emisor y colector-base, regiones de operación y flujo de portadores.
2. **Configuraciones** — Análisis interactivo de Base Común (BC), Emisor Común (EC) y Colector Común (CC).
3. **Amplificación** — Comportamiento del punto Q, recta de carga y amplificación de señal.
4. **Límites (SOA)** — Área de operación segura, potencia máxima disipada y límites de voltaje/corriente.
5. **Pruebas de Banco** — Identificación de encapsulados y pruebas prácticas con multímetro.

Incluye modos de **Explicación guiada** y **Práctica libre**, además de un **Formulario BJT** interactivo.

## Requisitos previos

- [Node.js](https://nodejs.org/) v18 o superior (probado con Node.js v22)
- npm

## Ejecución local

1. Instalar dependencias:
   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:
   ```bash
   npm run dev
   ```

3. Abrir en el navegador la URL indicada en la terminal (por defecto `http://localhost:5173`).

## Comandos disponibles

| Comando | Descripción |
| --- | --- |
| `npm run dev` | Inicia el servidor de desarrollo local con Vite |
| `npm run build` | Genera la compilación de producción en `dist/` |
| `npm run preview` | Previsualiza localmente la compilación de producción |
| `npm run typecheck` | Verifica los tipos de TypeScript (`tsc --noEmit`) |

## Tecnologías

- React 19 + TypeScript
- Vite
- Tailwind CSS v4
- Lucide React


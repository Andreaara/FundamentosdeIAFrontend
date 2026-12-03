import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
  Upload,
  FileJson,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Play,
  RotateCcw,
  Sliders,
  Activity,
  GitBranch,
  Table as TableIcon,
  BarChart3,
  ChevronRight,
  ChevronLeft,
  Download,
  HelpCircle,
  Eye,
  Layers,
  Cpu,
  Sun,
  Moon,
  Search,
  SkipBack,
  SkipForward,
  Pause,
  Sparkles,
  Check,
  Info,
  ArrowRight,
  Clock,
  Compass,
  Route,
  Terminal
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area
} from 'recharts';


const SAMPLE_DATASETS = {
  logistica: {
    label: 'Red Logística (Óptimo)',
    badge: 'Válido',
    data: {
      experimento: 'Optimización de Rutas Logísticas - Zona Centro',
      descripcion: 'Grafo ponderado con heurísticas de distancia euclidiana estimada hacia el centro de distribución G.',
      dirigido: false,
      inicioPorDefecto: 'A',
      objetivoPorDefecto: 'G',
      nodos: [
        { id: 'A', etiqueta: 'Almacén A', x: 90, y: 180, heuristica: 14 },
        { id: 'B', etiqueta: 'Nodo B', x: 220, y: 80, heuristica: 10 },
        { id: 'C', etiqueta: 'Nodo C', x: 220, y: 280, heuristica: 11 },
        { id: 'D', etiqueta: 'Hub D', x: 370, y: 120, heuristica: 6 },
        { id: 'E', etiqueta: 'Hub E', x: 370, y: 250, heuristica: 7 },
        { id: 'F', etiqueta: 'Terminal F', x: 510, y: 90, heuristica: 3 },
        { id: 'G', etiqueta: 'Destino G', x: 610, y: 185, heuristica: 0 }
      ],
      aristas: [
        { origen: 'A', destino: 'B', costo: 4 },
        { origen: 'A', destino: 'C', costo: 3 },
        { origen: 'B', destino: 'D', costo: 5 },
        { origen: 'B', destino: 'E', costo: 8 },
        { origen: 'C', destino: 'E', costo: 4 },
        { origen: 'C', destino: 'D', costo: 7 },
        { origen: 'D', destino: 'F', costo: 4 },
        { origen: 'D', destino: 'G', costo: 9 },
        { origen: 'E', destino: 'G', costo: 6 },
        { origen: 'F', destino: 'G', costo: 3 }
      ]
    }
  },
  laberinto: {
    label: 'Red Dirigida Compleja',
    badge: 'Dirigido',
    data: {
      experimento: 'Exploración en Red Dirigida con Trampas Heurísticas',
      descripcion: 'Red dirigida diseñada para contrastar búsqueda voraz frente a A* y costo uniforme.',
      dirigido: true,
      inicioPorDefecto: 'S',
      objetivoPorDefecto: 'T',
      nodos: [
        { id: 'S', etiqueta: 'Inicio S', x: 80, y: 180, heuristica: 12 },
        { id: 'N1', etiqueta: 'Ruta Norte', x: 210, y: 75, heuristica: 4 },
        { id: 'N2', etiqueta: 'Ruta Centro', x: 220, y: 185, heuristica: 9 },
        { id: 'N3', etiqueta: 'Ruta Sur', x: 210, y: 295, heuristica: 10 },
        { id: 'N4', etiqueta: 'Atajo N4', x: 380, y: 75, heuristica: 8 },
        { id: 'N5', etiqueta: 'Enlace N5', x: 380, y: 205, heuristica: 4 },
        { id: 'N6', etiqueta: 'Enlace N6', x: 490, y: 295, heuristica: 3 },
        { id: 'T', etiqueta: 'Meta T', x: 610, y: 180, heuristica: 0 }
      ],
      aristas: [
        { origen: 'S', destino: 'N1', costo: 2 },
        { origen: 'S', destino: 'N2', costo: 5 },
        { origen: 'S', destino: 'N3', costo: 4 },
        { origen: 'N1', destino: 'N4', costo: 9 },
        { origen: 'N4', destino: 'T', costo: 8 },
        { origen: 'N2', destino: 'N5', costo: 3 },
        { origen: 'N3', destino: 'N5', costo: 4 },
        { origen: 'N3', destino: 'N6', costo: 6 },
        { origen: 'N5', destino: 'T', costo: 4 },
        { origen: 'N6', destino: 'T', costo: 3 }
      ]
    }
  },
  conErrores: {
    label: 'JSON con Errores (Prueba)',
    badge: 'Inválido',
    data: {
      experimento: 'Archivo de Prueba con Inconsistencias',
      dirigido: false,
      inicioPorDefecto: 'A',
      objetivoPorDefecto: 'Z',
      nodos: [
        { id: 'A', etiqueta: 'Nodo A', heuristica: 5 },
        { id: 'A', etiqueta: 'Duplicado A', heuristica: -2 },
        { id: 'B', etiqueta: 'Nodo B', heuristica: 3 }
      ],
      aristas: [
        { origen: 'A', destino: 'B', costo: -4 },
        { origen: 'B', destino: 'X', costo: 5 }
      ]
    }
  }
};


const ALGORITHMS_META = [
  {
    id: 'bfs',
    nombre: 'Búsqueda en Anchura (BFS)',
    sigla: 'BFS',
    tipo: 'No Informada',
    color: '#3b82f6',
    descripcion: 'Explora nivel por nivel garantizando el menor número de saltos en grafos no ponderados.',
    defaultConfig: { maxIteraciones: 200, evitarCiclos: true }
  },
  {
    id: 'dfs',
    nombre: 'Búsqueda en Profundidad (DFS)',
    sigla: 'DFS',
    tipo: 'No Informada',
    color: '#8b5cf6',
    descripcion: 'Avanza por una rama hasta el límite de profundidad antes de retroceder.',
    defaultConfig: { maxIteraciones: 200, profundidadMaxima: 10, evitarCiclos: true }
  },
  {
    id: 'ucs',
    nombre: 'Costo Uniforme (UCS)',
    sigla: 'UCS',
    tipo: 'Óptima en Costo',
    color: '#10b981',
    descripcion: 'Expande siempre el nodo con menor costo acumulado g(n), asegurando optimalidad con costos positivos.',
    defaultConfig: { maxIteraciones: 200, evitarCiclos: true }
  },
  {
    id: 'greedy',
    nombre: 'Búsqueda Voraz (Greedy)',
    sigla: 'Greedy',
    tipo: 'Informada',
    color: '#f59e0b',
    descripcion: 'Prioriza los nodos con menor valor heurístico h(n); rápida pero no garantiza costo óptimo.',
    defaultConfig: { maxIteraciones: 200, evitarCiclos: true }
  },
  {
    id: 'astar',
    nombre: 'Algoritmo A* (A-Estrella)',
    sigla: 'A*',
    tipo: 'Informada Óptima',
    color: '#ec4899',
    descripcion: 'Combina costo real y heurística mediante f(n) = g(n) + w·h(n) para equilibrio óptimo.',
    defaultConfig: { maxIteraciones: 200, pesoHeuristica: 1.0, evitarCiclos: true }
  }
];

function validateAndNormalizeJSON(rawInput) {
  const errores = [];
  const advertencias = [];
  let parsed = null;

  try {
    parsed = typeof rawInput === 'string' ? JSON.parse(rawInput) : structuredClone(rawInput);
  } catch (err) {
    return {
      valido: false,
      errores: [{ campo: 'Sintaxis JSON', mensaje: `Error de formato JSON: ${err.message}` }],
      advertencias: [],
      resumen: null,
      datosNormalizados: null
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      valido: false,
      errores: [{ campo: 'Raíz', mensaje: 'El archivo JSON debe contener un objeto raíz válido.' }],
      advertencias: [],
      resumen: null,
      datosNormalizados: null
    };
  }

  if (!Array.isArray(parsed.nodos) || parsed.nodos.length < 2) {
    errores.push({
      campo: 'nodos',
      mensaje: 'Debe existir un arreglo "nodos" con al menos 2 elementos.'
    });
  }

  if (!Array.isArray(parsed.aristas) || parsed.aristas.length < 1) {
    errores.push({
      campo: 'aristas',
      mensaje: 'Debe existir un arreglo "aristas" con al menos 1 conexión.'
    });
  }

  const nodeIds = new Set();
  const normalizedNodes = [];
  let missingCoords = false;
  let missingHeuristic = false;

  if (Array.isArray(parsed.nodos)) {
    parsed.nodos.forEach((n, idx) => {
      if (!n || typeof n.id !== 'string' || !n.id.trim()) {
        errores.push({ campo: `nodos[${idx}].id`, mensaje: 'Cada nodo debe tener un "id" de texto no vacío.' });
        return;
      }
      if (nodeIds.has(n.id)) {
        errores.push({ campo: `nodos[${idx}].id`, mensaje: `El identificador de nodo "${n.id}" está duplicado.` });
        return;
      }
      nodeIds.add(n.id);

      let heur = typeof n.heuristica === 'number' ? n.heuristica : 0;
      if (typeof n.heuristica !== 'number') {
        missingHeuristic = true;
      } else if (n.heuristica < 0) {
        errores.push({
          campo: `nodos[${idx}].heuristica`,
          mensaje: `El nodo "${n.id}" tiene una heurística negativa (${n.heuristica}).`
        });
      }

      if (typeof n.x !== 'number' || typeof n.y !== 'number') {
        missingCoords = true;
      }

      normalizedNodes.push({
        id: n.id,
        etiqueta: n.etiqueta || `Nodo ${n.id}`,
        x: typeof n.x === 'number' ? n.x : null,
        y: typeof n.y === 'number' ? n.y : null,
        heuristica: heur
      });
    });
  }

  if (missingCoords && normalizedNodes.length > 0) {
    advertencias.push({
      campo: 'Coordenadas (x, y)',
      mensaje: 'Algunos nodos no incluyen coordenadas gráficas. Se asignará una disposición circular automática.'
    });
    const cx = 350;
    const cy = 185;
    const radius = 135;
    normalizedNodes.forEach((n, i) => {
      if (n.x === null || n.y === null) {
        const angle = (2 * Math.PI * i) / normalizedNodes.length - Math.PI / 2;
        n.x = Math.round(cx + radius * Math.cos(angle));
        n.y = Math.round(cy + radius * Math.sin(angle));
      }
    });
  }

  if (missingHeuristic) {
    advertencias.push({
      campo: 'heuristica',
      mensaje: 'Algunos nodos no especifican valor heurístico h(n); se asumirá 0 por defecto.'
    });
  }

  const normalizedEdges = [];
  if (Array.isArray(parsed.aristas)) {
    parsed.aristas.forEach((e, idx) => {
      if (!e || !nodeIds.has(e.origen) || !nodeIds.has(e.destino)) {
        errores.push({
          campo: `aristas[${idx}]`,
          mensaje: `La arista (${e?.origen || '?'} → ${e?.destino || '?'}) hace referencia a un nodo inexistente.`
        });
        return;
      }
      if (typeof e.costo !== 'number' || Number.isNaN(e.costo)) {
        errores.push({
          campo: `aristas[${idx}].costo`,
          mensaje: `El costo de la arista (${e.origen} → ${e.destino}) debe ser numérico.`
        });
        return;
      }
      if (e.costo < 0) {
        errores.push({
          campo: `aristas[${idx}].costo`,
          mensaje: `La arista (${e.origen} → ${e.destino}) tiene costo negativo (${e.costo}), incompatible con UCS y A*.`
        });
      }
      normalizedEdges.push({
        origen: e.origen,
        destino: e.destino,
        costo: e.costo
      });
    });
  }

  if (parsed.inicioPorDefecto && !nodeIds.has(parsed.inicioPorDefecto)) {
    advertencias.push({
      campo: 'inicioPorDefecto',
      mensaje: `El nodo inicial "${parsed.inicioPorDefecto}" no existe. Se seleccionará el primer nodo disponible.`
    });
  }
  if (parsed.objetivoPorDefecto && !nodeIds.has(parsed.objetivoPorDefecto)) {
    errores.push({
      campo: 'objetivoPorDefecto',
      mensaje: `El nodo objetivo por defecto "${parsed.objetivoPorDefecto}" no se encuentra en la lista de nodos.`
    });
  }

  const valido = errores.length === 0;
  const inicioValido = nodeIds.has(parsed.inicioPorDefecto)
    ? parsed.inicioPorDefecto
    : normalizedNodes[0]?.id || '';
  const objetivoValido = nodeIds.has(parsed.objetivoPorDefecto)
    ? parsed.objetivoPorDefecto
    : normalizedNodes[normalizedNodes.length - 1]?.id || '';

  return {
    valido,
    errores,
    advertencias,
    resumen: {
      experimento: parsed.experimento || 'Experimento sin título',
      descripcion: parsed.descripcion || 'Sin descripción proporcionada en el JSON.',
      totalNodos: normalizedNodes.length,
      totalAristas: normalizedEdges.length,
      dirigido: Boolean(parsed.dirigido),
      inicioSugerido: inicioValido,
      objetivoSugerido: objetivoValido
    },
    datosNormalizados: valido
      ? {
          experimento: parsed.experimento || 'Experimento sin título',
          descripcion: parsed.descripcion || '',
          dirigido: Boolean(parsed.dirigido),
          inicioPorDefecto: inicioValido,
          objetivoPorDefecto: objetivoValido,
          nodos: normalizedNodes,
          aristas: normalizedEdges
        }
      : null
  };
}


function buildAdjacency(data, directedOverride) {
  const adj = {};
  data.nodos.forEach((n) => {
    adj[n.id] = [];
  });
  const isDirected = directedOverride !== undefined ? directedOverride : data.dirigido;
  data.aristas.forEach((e) => {
    adj[e.origen].push({ destino: e.destino, costo: e.costo });
    if (!isDirected) {
      adj[e.destino].push({ destino: e.origen, costo: e.costo });
    }
  });
  return adj;
}

function runAlgorithm(algoId, data, dynamicAnswers, algoConfig) {
  const t0 = performance.now();
  const start = dynamicAnswers.nodoInicio;
  const goal = dynamicAnswers.nodoObjetivo;
  const tieBreak = dynamicAnswers.desempate;
  const usarHeuristica = dynamicAnswers.usarHeuristica;
  const directed = dynamicAnswers.tipoGrafo === 'dirigido';
  const maxIter = Number(algoConfig.maxIteraciones) || 200;
  const evitarCiclos = algoConfig.evitarCiclos !== false;
  const maxDepth = Number(algoConfig.profundidadMaxima) || 10;
  const weight = Number(algoConfig.pesoHeuristica ?? 1.0);

  const adj = buildAdjacency(data, directed);
  const heuristicMap = {};
  data.nodos.forEach((n) => {
    heuristicMap[n.id] = usarHeuristica ? n.heuristica : 0;
  });

  const getH = (id) => (heuristicMap[id] ?? 0);

  const sortNeighbors = (neighbors) => {
    const copy = [...neighbors];
    if (tieBreak === 'alfabetico') {
      copy.sort((a, b) => a.destino.localeCompare(b.destino));
    } else if (tieBreak === 'inverso') {
      copy.sort((a, b) => b.destino.localeCompare(a.destino));
    } else if (tieBreak === 'costo') {
      copy.sort((a, b) => a.costo - b.costo || a.destino.localeCompare(b.destino));
    }
    return copy;
  };

  const startH = getH(start);
  const startF = algoId === 'greedy' ? startH : algoId === 'astar' ? weight * startH : 0;

  let frontier = [
    {
      id: start,
      camino: [start],
      g: 0,
      h: startH,
      f: Number(startF.toFixed(2)),
      profundidad: 0
    }
  ];

  const explored = new Set();
  const bestCost = { [start]: 0 };
  const iteraciones = [];
  const secuenciaBusqueda = [];

  let solucion = null;
  let estadoFinal = 'Sin solución';
  let iterCount = 0;

  while (frontier.length > 0 && iterCount < maxIter) {
    iterCount++;

    let current;
    if (algoId === 'bfs') {
      current = frontier.shift();
    } else if (algoId === 'dfs') {
      current = frontier.pop();
    } else {
      frontier.sort((a, b) => {
        if (a.f !== b.f) return a.f - b.f;
        if (tieBreak === 'inverso') return b.id.localeCompare(a.id);
        return a.id.localeCompare(b.id);
      });
      current = frontier.shift();
    }

    // Evitar re-expansión innecesaria si ya fue explorado con mejor costo
    if (evitarCiclos && explored.has(current.id)) {
      if (algoId !== 'ucs' && algoId !== 'astar') {
        iterCount--;
        continue;
      }
      if (current.g > (bestCost[current.id] ?? Infinity)) {
        iterCount--;
        continue;
      }
    }

    explored.add(current.id);
    secuenciaBusqueda.push(current.id);

    if (current.id === goal) {
      iteraciones.push({
        iteracion: iterCount,
        nodoActual: current.id,
        caminoActual: [...current.camino],
        g: Number(current.g.toFixed(2)),
        h: Number(current.h.toFixed(2)),
        f: Number(current.f.toFixed(2)),
        tamanoFrontera: frontier.length,
        frontera: frontier.map((item) => ({ id: item.id, f: item.f, g: item.g, h: item.h })),
        explorados: Array.from(explored),
        accion: `Objetivo "${goal}" alcanzado con costo total ${current.g.toFixed(2)}.`
      });
      solucion = {
        camino: [...current.camino],
        costoTotal: Number(current.g.toFixed(2)),
        saltos: current.camino.length - 1
      };
      estadoFinal = 'Solución encontrada';
      break;
    }

    let vecinos = sortNeighbors(adj[current.id] || []);
    if (algoId === 'dfs') {
      vecinos = vecinos.reverse();
    }

    const agregados = [];
    let podadoPorProfundidad = false;

    if (algoId === 'dfs' && current.profundidad >= maxDepth) {
      podadoPorProfundidad = true;
    } else {
      for (const edge of vecinos) {
        const nextId = edge.destino;
        const newG = current.g + edge.costo;

        if (evitarCiclos && current.camino.includes(nextId)) {
          continue;
        }

        const nextH = getH(nextId);
        let nextF = newG;
        if (algoId === 'bfs' || algoId === 'dfs') {
          nextF = current.profundidad + 1;
        } else if (algoId === 'ucs') {
          nextF = newG;
        } else if (algoId === 'greedy') {
          nextF = nextH;
        } else if (algoId === 'astar') {
          nextF = newG + weight * nextH;
        }

        const shouldAdd =
          algoId === 'ucs' || algoId === 'astar'
            ? newG < (bestCost[nextId] ?? Infinity)
            : !explored.has(nextId) && !frontier.some((fItem) => fItem.id === nextId);

        if (shouldAdd || !evitarCiclos) {
          if (newG < (bestCost[nextId] ?? Infinity)) {
            bestCost[nextId] = newG;
          }
          frontier.push({
            id: nextId,
            camino: [...current.camino, nextId],
            g: Number(newG.toFixed(2)),
            h: Number(nextH.toFixed(2)),
            f: Number(nextF.toFixed(2)),
            profundidad: current.profundidad + 1
          });
          agregados.push(nextId);
        }
      }
    }

    let accionDesc = '';
    if (podadoPorProfundidad) {
      accionDesc = `Límite de profundidad (${maxDepth}) alcanzado en "${current.id}".`;
    } else if (agregados.length > 0) {
      accionDesc = `Expandido "${current.id}" → añadidos a frontera: ${agregados.join(', ')}.`;
    } else {
      accionDesc = `Expandido "${current.id}" sin nuevos vecinos elegibles.`;
    }

    iteraciones.push({
      iteracion: iterCount,
      nodoActual: current.id,
      caminoActual: [...current.camino],
      g: Number(current.g.toFixed(2)),
      h: Number(current.h.toFixed(2)),
      f: Number(current.f.toFixed(2)),
      tamanoFrontera: frontier.length,
      frontera: frontier.map((item) => ({ id: item.id, f: item.f, g: item.g, h: item.h })),
      explorados: Array.from(explored),
      accion: accionDesc
    });
  }

  if (!solucion && iterCount >= maxIter) {
    estadoFinal = 'Límite de iteraciones alcanzado';
  }

  const t1 = performance.now();
  const meta = ALGORITHMS_META.find((a) => a.id === algoId);

  return {
    algoId,
    nombre: meta.nombre,
    sigla: meta.sigla,
    color: meta.color,
    configUsada: { ...algoConfig },
    estadoFinal,
    solucion,
    iteraciones,
    secuenciaBusqueda,
    metricas: {
      nodosExpandidos: secuenciaBusqueda.length,
      totalIteraciones: iteraciones.length,
      maxFrontera: iteraciones.reduce((max, it) => Math.max(max, it.tamanoFrontera), 0),
      tiempoMs: Number(Math.max(0.12, t1 - t0).toFixed(2)),
      costoFinal: solucion ? solucion.costoTotal : null
    }
  };
}


function GraphVisualizer({ data, directed, activeIteration, solution, darkMode }) {
  if (!data) return null;

  const exploredSet = new Set(activeIteration ? activeIteration.explorados : []);
  const frontierSet = new Set(activeIteration ? activeIteration.frontera.map((f) => f.id) : []);
  const currentNode = activeIteration ? activeIteration.nodoActual : null;
  const activePath = activeIteration
    ? activeIteration.caminoActual
    : solution
    ? solution.camino
    : [];

  const isEdgeInPath = (u, v) => {
    for (let i = 0; i < activePath.length - 1; i++) {
      if (activePath[i] === u && activePath[i + 1] === v) return true;
      if (!directed && activePath[i] === v && activePath[i + 1] === u) return true;
    }
    return false;
  };

  const nodeMap = {};
  data.nodos.forEach((n) => {
    nodeMap[n.id] = n;
  });

  const xs = data.nodos.map((n) => n.x);
  const ys = data.nodos.map((n) => n.y);
  const minX = Math.min(...xs) - 70;
  const maxX = Math.max(...xs) + 70;
  const minY = Math.min(...ys) - 65;
  const maxY = Math.max(...ys) + 65;
  const width = Math.max(400, maxX - minX);
  const height = Math.max(260, maxY - minY);

  return (
    <div
      className={`w-full rounded-xl border overflow-hidden ${
        darkMode ? 'bg-slate-950/70 border-slate-800' : 'bg-slate-50 border-slate-200'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-xs border-b ${
          darkMode ? 'bg-slate-900/80 border-slate-800 text-slate-300' : 'bg-white border-slate-200 text-slate-600'
        }`}
      >
        <span className="font-semibold flex items-center gap-1.5">
          <Compass className="w-3.5 h-3.5 text-indigo-500" />
          Representación Gráfica del Espacio de Búsqueda
        </span>
        <div className="flex flex-wrap items-center gap-3">
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-500 inline-block ring-2 ring-indigo-300" />
            Actual
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
            Ruta / Solución
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-400 inline-block" />
            Frontera
          </span>
          <span className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500/70 inline-block" />
            Explorado
          </span>
        </div>
      </div>

      {/* Lienzo SVG */}
      <div className="w-full h-72 sm:h-80 flex items-center justify-center p-2">
        <svg viewBox={`${minX} ${minY} ${width} ${height}`} className="w-full h-full max-h-full">
          <defs>
            <marker
              id="arrow-default"
              viewBox="0 0 10 10"
              refX="24"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill={darkMode ? '#475569' : '#94a3b8'} />
            </marker>
            <marker
              id="arrow-active"
              viewBox="0 0 10 10"
              refX="24"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 0 1 L 10 5 L 0 9 z" fill="#10b981" />
            </marker>
          </defs>

          {data.aristas.map((edge, idx) => {
            const u = nodeMap[edge.origen];
            const v = nodeMap[edge.destino];
            if (!u || !v) return null;
            const inPath = isEdgeInPath(edge.origen, edge.destino);
            const midX = (u.x + v.x) / 2;
            const midY = (u.y + v.y) / 2;

            return (
              <g key={`${edge.origen}-${edge.destino}-${idx}`}>
                <line
                  x1={u.x}
                  y1={u.y}
                  x2={v.x}
                  y2={v.y}
                  stroke={inPath ? '#10b981' : darkMode ? '#334155' : '#cbd5e1'}
                  strokeWidth={inPath ? 4 : 2}
                  strokeLinecap="round"
                  markerEnd={directed ? (inPath ? 'url(#arrow-active)' : 'url(#arrow-default)') : undefined}
                  className="transition-all duration-300"
                />
                <rect
                  x={midX - 13}
                  y={midY - 10}
                  width="26"
                  height="20"
                  rx="6"
                  fill={inPath ? '#059669' : darkMode ? '#1e293b' : '#ffffff'}
                  stroke={inPath ? '#10b981' : darkMode ? '#334155' : '#cbd5e1'}
                  strokeWidth="1"
                />
                <text
                  x={midX}
                  y={midY + 4}
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="600"
                  fill={inPath ? '#ffffff' : darkMode ? '#cbd5e1' : '#475569'}
                >
                  {edge.costo}
                </text>
              </g>
            );
          })}

          {/* Nodos */}
          {data.nodos.map((node) => {
            const isCurrent = currentNode === node.id;
            const isInPath = activePath.includes(node.id);
            const isFrontier = frontierSet.has(node.id);
            const isExplored = exploredSet.has(node.id);

            let fill = darkMode ? '#1e293b' : '#ffffff';
            let stroke = darkMode ? '#475569' : '#94a3b8';
            let textFill = darkMode ? '#e2e8f0' : '#1e293b';

            if (isCurrent) {
              fill = '#4f46e5';
              stroke = '#a5b4fc';
              textFill = '#ffffff';
            } else if (isInPath) {
              fill = '#10b981';
              stroke = '#6ee7b7';
              textFill = '#ffffff';
            } else if (isFrontier) {
              fill = darkMode ? '#78350f' : '#fef3c7';
              stroke = '#f59e0b';
              textFill = darkMode ? '#fde68a' : '#92400e';
            } else if (isExplored) {
              fill = darkMode ? '#0c4a6e' : '#e0f2fe';
              stroke = '#0ea5e9';
              textFill = darkMode ? '#bae6fd' : '#0369a1';
            }

            return (
              <g key={node.id} className="transition-all duration-300">
                {isCurrent && (
                  <circle
                    cx={node.x}
                    cy={node.y}
                    r="28"
                    fill="none"
                    stroke="#6366f1"
                    strokeWidth="2.5"
                    strokeDasharray="4 3"
                    opacity="0.85"
                  />
                )}
                <circle
                  cx={node.x}
                  cy={node.y}
                  r="20"
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isCurrent || isInPath ? 3 : 2}
                />
                <text
                  x={node.x}
                  y={node.y + 4}
                  textAnchor="middle"
                  fontSize="13"
                  fontWeight="700"
                  fill={textFill}
                >
                  {node.id}
                </text>
                <text
                  x={node.x}
                  y={node.y + 34}
                  textAnchor="middle"
                  fontSize="10"
                  fontWeight="500"
                  fill={darkMode ? '#94a3b8' : '#64748b'}
                >
                  h={node.heuristica}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}


export default function App() {
 
  const [darkMode, setDarkMode] = useState(false);

  // Flujos: 1 = Carga/Validación, 2 = Preguntas Dinámicas, 3 = Algoritmos, 4 = Resultados
  const [activeStep, setActiveStep] = useState(1);

  const [fileName, setFileName] = useState('');
  const [rawJsonText, setRawJsonText] = useState('');
  const [validation, setValidation] = useState(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const [dynamicAnswers, setDynamicAnswers] = useState({
    nodoInicio: '',
    nodoObjetivo: '',
    tipoGrafo: 'no-dirigido',
    desempate: 'alfabetico',
    usarHeuristica: true,
    notasExperimento: ''
  });

  const [selectedAlgos, setSelectedAlgos] = useState(['bfs', 'ucs', 'greedy', 'astar']);
  const [algoConfigs, setAlgoConfigs] = useState(() => {
    const initial = {};
    ALGORITHMS_META.forEach((a) => {
      initial[a.id] = { ...a.defaultConfig };
    });
    return initial;
  });

  const [results, setResults] = useState([]);
  const [activeResultTab, setActiveResultTab] = useState('comparativa');
  const [selectedIterIndex, setSelectedIterIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [iterSearchQuery, setIterSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  const showToast = (message, type = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3800);
  };

  const processJSONContent = (content, name) => {
    setFileName(name);
    const text = typeof content === 'string' ? content : JSON.stringify(content, null, 2);
    setRawJsonText(text);

    const report = validateAndNormalizeJSON(content);
    setValidation(report);
    setResults([]);
    setActiveResultTab('comparativa');

    if (report.valido && report.datosNormalizados) {
      const d = report.datosNormalizados;
      setDynamicAnswers({
        nodoInicio: d.inicioPorDefecto,
        nodoObjetivo: d.objetivoPorDefecto,
        tipoGrafo: d.dirigido ? 'dirigido' : 'no-dirigido',
        desempate: 'alfabetico',
        usarHeuristica: true,
        notasExperimento: ''
      });
      showToast(`Archivo "${name}" validado correctamente.`, 'success');
    } else {
      showToast(`Se detectaron ${report.errores.length} errores de validación en "${name}".`, 'error');
    }
  };

  const handleFileUpload = (file) => {
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.json') && file.type !== 'application/json') {
      setValidation({
        valido: false,
        errores: [{ campo: 'Tipo de archivo', mensaje: `El archivo "${file.name}" no tiene extensión .json.` }],
        advertencias: [],
        resumen: null,
        datosNormalizados: null
      });
      setFileName(file.name);
      showToast('Solo se permiten archivos en formato JSON (.json).', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      processJSONContent(e.target.result, file.name);
    };
    reader.onerror = () => {
      showToast('No se pudo leer el archivo seleccionado.', 'error');
    };
    reader.readAsText(file);
  };

  const handleDownloadSample = () => {
    const blob = new Blob([JSON.stringify(SAMPLE_DATASETS.logistica.data, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'experimento_plantilla.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Plantilla JSON descargada.', 'info');
  };

  const handleResetAll = () => {
    setFileName('');
    setRawJsonText('');
    setValidation(null);
    setResults([]);
    setActiveStep(1);
    setActiveResultTab('comparativa');
    setSelectedIterIndex(0);
    setIsPlaying(false);
    setIterSearchQuery('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    showToast('Sesión reiniciada. Listo para cargar un nuevo archivo JSON.', 'info');
  };

  const toggleAlgorithm = (algoId) => {
    setSelectedAlgos((prev) =>
      prev.includes(algoId) ? prev.filter((id) => id !== algoId) : [...prev, algoId]
    );
  };

  const updateAlgoConfig = (algoId, field, value) => {
    setAlgoConfigs((prev) => ({
      ...prev,
      [algoId]: {
        ...prev[algoId],
        [field]: value
      }
    }));
  };

  const handleRunExperiments = () => {
    if (!validation?.valido || !validation?.datosNormalizados) {
      showToast('Carga y valida un archivo JSON antes de ejecutar.', 'error');
      return;
    }
    if (selectedAlgos.length === 0) {
      showToast('Selecciona al menos un algoritmo para ejecutar.', 'error');
      return;
    }
    if (dynamicAnswers.nodoInicio === dynamicAnswers.nodoObjetivo) {
      showToast('El nodo de inicio y el objetivo son iguales; la solución será trivial (costo 0).', 'info');
    }

    try {
      const executed = selectedAlgos.map((algoId) =>
        runAlgorithm(algoId, validation.datosNormalizados, dynamicAnswers, algoConfigs[algoId])
      );
      setResults(executed);
      setActiveResultTab(executed[0].algoId);
      setSelectedIterIndex(executed[0].iteraciones.length - 1);
      setIsPlaying(false);
      setActiveStep(4);
      showToast(`Se ejecutaron ${executed.length} algoritmo(s) con éxito.`, 'success');
    } catch (err) {
      showToast(`Error inesperado durante la ejecución: ${err.message}`, 'error');
    }
  };

  const currentAlgoResult = useMemo(() => {
    return results.find((r) => r.algoId === activeResultTab) || null;
  }, [results, activeResultTab]);

  useEffect(() => {
    if (currentAlgoResult) {
      setSelectedIterIndex(Math.max(0, currentAlgoResult.iteraciones.length - 1));
      setIsPlaying(false);
      setIterSearchQuery('');
    }
  }, [activeResultTab]);

  useEffect(() => {
    if (!isPlaying || !currentAlgoResult) return;
    const total = currentAlgoResult.iteraciones.length;
    if (selectedIterIndex >= total - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = setTimeout(() => {
      setSelectedIterIndex((prev) => Math.min(total - 1, prev + 1));
    }, 850);
    return () => clearTimeout(timer);
  }, [isPlaying, selectedIterIndex, currentAlgoResult]);

  const comparativeChartData = useMemo(() => {
    return results.map((r) => ({
      algoritmo: r.sigla,
      Iteraciones: r.metricas.totalIteraciones,
      'Nodos Expandidos': r.metricas.nodosExpandidos,
      'Costo Solución': r.metricas.costoFinal ?? 0,
      'Frontera Máx.': r.metricas.maxFrontera
    }));
  }, [results]);

  const filteredIterations = useMemo(() => {
    if (!currentAlgoResult) return [];
    if (!iterSearchQuery.trim()) return currentAlgoResult.iteraciones;
    const q = iterSearchQuery.toLowerCase();
    return currentAlgoResult.iteraciones.filter(
      (it) =>
        it.nodoActual.toLowerCase().includes(q) ||
        it.accion.toLowerCase().includes(q) ||
        String(it.iteracion).includes(q)
    );
  }, [currentAlgoResult, iterSearchQuery]);

  const cardBg = darkMode
    ? 'bg-slate-900 border-slate-800 text-slate-100'
    : 'bg-white border-slate-200/90 text-slate-900';
  const subtleBg = darkMode ? 'bg-slate-800/60 border-slate-700/70' : 'bg-slate-50 border-slate-200/80';
  const mutedText = darkMode ? 'text-slate-400' : 'text-slate-500';

  const steps = [
    { num: 1, title: 'Carga y Validación', icon: FileJson, enabled: true },
    { num: 2, title: 'Preguntas Dinámicas', icon: HelpCircle, enabled: Boolean(validation?.valido) },
    { num: 3, title: 'Algoritmos', icon: Cpu, enabled: Boolean(validation?.valido) },
    { num: 4, title: 'Resultados y Trazabilidad', icon: Activity, enabled: results.length > 0 }
  ];

  return (
    <div
      className={`min-h-screen transition-colors duration-200 font-sans ${
        darkMode ? 'bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'
      }`}
    >
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md animate-fade-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-xl shadow-lg border text-sm font-medium ${
              toast.type === 'success'
                ? 'bg-emerald-600 text-white border-emerald-500'
                : toast.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : darkMode
                ? 'bg-slate-800 text-slate-100 border-slate-700'
                : 'bg-slate-900 text-white border-slate-800'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : toast.type === 'error' ? (
              <XCircle className="w-4 h-4 shrink-0" />
            ) : (
              <Info className="w-4 h-4 shrink-0" />
            )}
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <header
        className={`sticky top-0 z-30 border-b backdrop-blur-md ${
          darkMode ? 'bg-slate-900/85 border-slate-800' : 'bg-white/85 border-slate-200'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 flex items-center justify-center text-white shadow-sm shrink-0">
              <GitBranch className="w-5 h-5" />
            </div>
            <div className="truncate">
              <h1 className="text-base sm:text-lg font-bold tracking-tight truncate">
                AlgoTrace Lab
              </h1>
              <p className={`text-xs hidden sm:block ${mutedText}`}>
                Módulo 5 · Interfaz Gráfica, Ejecución y Trazabilidad
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {fileName && (
              <div
                className={`hidden md:flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium border ${
                  validation?.valido
                    ? darkMode
                      ? 'bg-emerald-950/60 border-emerald-800 text-emerald-300'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : darkMode
                    ? 'bg-rose-950/60 border-rose-800 text-rose-300'
                    : 'bg-rose-50 border-rose-200 text-rose-700'
                }`}
              >
                <FileJson className="w-3.5 h-3.5" />
                <span className="max-w-[160px] truncate">{fileName}</span>
              </div>
            )}

            <button
              onClick={handleResetAll}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs sm:text-sm font-medium border transition-colors cursor-pointer ${
                darkMode
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-slate-200'
                  : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-700'
              }`}
              title="Reiniciar proceso y cargar un nuevo archivo"
            >
              <RotateCcw className="w-4 h-4" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>

            <button
              onClick={() => setDarkMode(!darkMode)}
              className={`p-2 rounded-lg border transition-colors cursor-pointer ${
                darkMode
                  ? 'border-slate-700 bg-slate-800 hover:bg-slate-700 text-amber-300'
                  : 'border-slate-200 bg-white hover:bg-slate-100 text-slate-600'
              }`}
              aria-label="Cambiar tema"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      <div className={`border-b ${darkMode ? 'bg-slate-900/50 border-slate-800' : 'bg-white border-slate-200'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <nav className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {steps.map((s) => {
              const Icon = s.icon;
              const isActive = activeStep === s.num;
              const isDone =
                (s.num === 1 && validation?.valido) ||
                (s.num === 2 && validation?.valido && activeStep > 2) ||
                (s.num === 3 && results.length > 0);

              return (
                <button
                  key={s.num}
                  disabled={!s.enabled}
                  onClick={() => s.enabled && setActiveStep(s.num)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all border ${
                    isActive
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : s.enabled
                      ? darkMode
                        ? 'bg-slate-800/50 border-slate-800 hover:border-slate-700 text-slate-200 cursor-pointer'
                        : 'bg-slate-50 border-slate-200/70 hover:bg-slate-100 text-slate-700 cursor-pointer'
                      : darkMode
                      ? 'bg-slate-900/30 border-slate-800/50 text-slate-600 cursor-not-allowed'
                      : 'bg-slate-50/50 border-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold shrink-0 ${
                      isActive
                        ? 'bg-white/20 text-white'
                        : isDone
                        ? 'bg-emerald-500/15 text-emerald-500'
                        : darkMode
                        ? 'bg-slate-800 text-slate-400'
                        : 'bg-slate-200/70 text-slate-500'
                    }`}
                  >
                    {isDone && !isActive ? <Check className="w-4 h-4" /> : s.num}
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs sm:text-sm font-semibold truncate">{s.title}</div>
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeStep === 1 && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
             
              <div className={`lg:col-span-7 rounded-2xl border p-6 shadow-sm ${cardBg}`}>
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div>
                    <h2 className="text-lg font-bold flex items-center gap-2">
                      <Upload className="w-5 h-5 text-indigo-500" />
                      Cargar Archivo de Experimento (JSON)
                    </h2>
                    <p className={`text-sm mt-1 ${mutedText}`}>
                      Sube un archivo JSON desde tu equipo o selecciona un conjunto de pruebas para comenzar.
                    </p>
                  </div>
                  <button
                    onClick={handleDownloadSample}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border shrink-0 cursor-pointer ${
                      darkMode
                        ? 'border-slate-700 hover:bg-slate-800 text-slate-300'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-600'
                    }`}
                  >
                    <Download className="w-3.5 h-3.5" />
                    Plantilla JSON
                  </button>
                </div>

                {/* Dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setDragActive(true);
                  }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    if (e.dataTransfer.files?.[0]) {
                      handleFileUpload(e.dataTransfer.files[0]);
                    }
                  }}
                  onClick={() => fileInputRef.current?.click()}
                  className={`relative border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all ${
                    dragActive
                      ? 'border-indigo-500 bg-indigo-500/10'
                      : darkMode
                      ? 'border-slate-700 hover:border-indigo-500/70 bg-slate-800/30'
                      : 'border-slate-300 hover:border-indigo-400 bg-slate-50/70'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    className="hidden"
                    onChange={(e) => handleFileUpload(e.target.files?.[0])}
                  />
                  <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center mx-auto mb-3">
                    <FileJson className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-semibold">
                    Arrastra y suelta tu archivo <span className="text-indigo-500">.json</span> aquí
                  </p>
                  <p className={`text-xs mt-1 ${mutedText}`}>
                    o haz clic para explorar en tu computadora · Validación automática segura
                  </p>
                </div>

                <div className="mt-6">
                  <p className={`text-xs font-semibold uppercase tracking-wider mb-3 ${mutedText}`}>
                    Cargar escenarios de ejemplo integrados
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {Object.entries(SAMPLE_DATASETS).map(([key, sample]) => (
                      <button
                        key={key}
                        onClick={() => processJSONContent(sample.data, `${key}.json`)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          darkMode
                            ? 'border-slate-800 bg-slate-800/40 hover:border-indigo-500/60'
                            : 'border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              sample.badge === 'Inválido'
                                ? 'bg-rose-500/15 text-rose-500'
                                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            }`}
                          >
                            {sample.badge}
                          </span>
                        </div>
                        <div className="text-xs font-semibold">{sample.label}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className={`lg:col-span-5 rounded-2xl border p-6 shadow-sm flex flex-col ${cardBg}`}>
                <h2 className="text-lg font-bold flex items-center gap-2 mb-4">
                  <CheckCircle2 className="w-5 h-5 text-indigo-500" />
                  Resumen de Validación
                </h2>

                {!validation ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center py-10">
                    <div
                      className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
                        darkMode ? 'bg-slate-800 text-slate-500' : 'bg-slate-100 text-slate-400'
                      }`}
                    >
                      <Eye className="w-6 h-6" />
                    </div>
                    <p className="text-sm font-medium">Aún no se ha cargado ningún archivo</p>
                    <p className={`text-xs mt-1 max-w-xs ${mutedText}`}>
                      Aquí verás el diagnóstico estructural, advertencias y errores de entrada sin interrumpir la sesión.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4 flex-1 flex flex-col">
                    <div
                      className={`p-4 rounded-xl border flex items-start gap-3 ${
                        validation.valido
                          ? darkMode
                            ? 'bg-emerald-950/40 border-emerald-800/70 text-emerald-200'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                          : darkMode
                          ? 'bg-rose-950/40 border-rose-800/70 text-rose-200'
                          : 'bg-rose-50 border-rose-200 text-rose-900'
                      }`}
                    >
                      {validation.valido ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                      ) : (
                        <XCircle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <div className="font-bold text-sm">
                          {validation.valido
                            ? 'Validación Exitosa'
                            : `Validación Fallida (${validation.errores.length} error/es)`}
                        </div>
                        <p className="text-xs opacity-85 mt-0.5">
                          {validation.valido
                            ? 'El archivo cumple con la estructura requerida y está listo para configurar el experimento.'
                            : 'Corrige los errores señalados o carga un archivo diferente. La sesión sigue activa.'}
                        </p>
                      </div>
                    </div>

                    {validation.resumen && (
                      <div className={`p-3.5 rounded-xl border space-y-2 ${subtleBg}`}>
                        <div className="text-xs font-bold">{validation.resumen.experimento}</div>
                        <p className={`text-xs ${mutedText}`}>{validation.resumen.descripcion}</p>
                        <div className="grid grid-cols-3 gap-2 pt-2">
                          <div className={`p-2 rounded-lg text-center ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                            <div className="text-base font-bold text-indigo-500">
                              {validation.resumen.totalNodos}
                            </div>
                            <div className={`text-[10px] ${mutedText}`}>Nodos</div>
                          </div>
                          <div className={`p-2 rounded-lg text-center ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                            <div className="text-base font-bold text-indigo-500">
                              {validation.resumen.totalAristas}
                            </div>
                            <div className={`text-[10px] ${mutedText}`}>Aristas</div>
                          </div>
                          <div className={`p-2 rounded-lg text-center ${darkMode ? 'bg-slate-900' : 'bg-white'}`}>
                            <div className="text-xs font-bold text-indigo-500 pt-1">
                              {validation.resumen.dirigido ? 'Dirigido' : 'No Dirigido'}
                            </div>
                            <div className={`text-[10px] ${mutedText}`}>Tipo</div>
                          </div>
                        </div>
                      </div>
                    )}

                    {validation.errores.length > 0 && (
                      <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                        <div className="text-xs font-bold text-rose-500 uppercase tracking-wider">
                          Errores detectados
                        </div>
                        {validation.errores.map((err, i) => (
                          <div
                            key={i}
                            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
                              darkMode
                                ? 'bg-rose-950/30 border-rose-900/60 text-rose-200'
                                : 'bg-rose-50/70 border-rose-200 text-rose-800'
                            }`}
                          >
                            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold">{err.campo}:</span> {err.mensaje}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {validation.advertencias.length > 0 && (
                      <div className="space-y-2">
                        <div className="text-xs font-bold text-amber-500 uppercase tracking-wider">
                          Advertencias
                        </div>
                        {validation.advertencias.map((warn, i) => (
                          <div
                            key={i}
                            className={`p-2.5 rounded-lg border text-xs flex items-start gap-2 ${
                              darkMode
                                ? 'bg-amber-950/30 border-amber-900/60 text-amber-200'
                                : 'bg-amber-50 border-amber-200 text-amber-800'
                            }`}
                          >
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-semibold">{warn.campo}:</span> {warn.mensaje}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-auto pt-3 flex items-center justify-between gap-2">
                      <button
                        onClick={() => setShowRawJson(!showRawJson)}
                        className={`text-xs font-medium underline cursor-pointer ${mutedText}`}
                      >
                        {showRawJson ? 'Ocultar JSON crudo' : 'Inspeccionar JSON crudo'}
                      </button>

                      {validation.valido && (
                        <button
                          onClick={() => setActiveStep(2)}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                        >
                          Continuar
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {showRawJson && rawJsonText && (
              <div className={`rounded-2xl border p-5 ${cardBg}`}>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-bold flex items-center gap-2">
                    <Terminal className="w-4 h-4 text-indigo-500" />
                    Contenido del archivo JSON ({fileName})
                  </span>
                </div>
                <pre
                  className={`p-4 rounded-xl text-xs overflow-x-auto max-h-64 font-mono ${
                    darkMode ? 'bg-slate-950 text-indigo-300' : 'bg-slate-900 text-emerald-300'
                  }`}
                >
                  {rawJsonText}
                </pre>
              </div>
            )}

            {validation?.valido && validation?.datosNormalizados && (
              <GraphVisualizer
                data={validation.datosNormalizados}
                directed={dynamicAnswers.tipoGrafo === 'dirigido'}
                activeIteration={null}
                solution={null}
                darkMode={darkMode}
              />
            )}
          </div>
        )}

        {activeStep === 2 && validation?.datosNormalizados && (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className={`rounded-2xl border p-6 sm:p-8 shadow-sm ${cardBg}`}>
              <div className="mb-6">
                <span className="text-xs font-bold uppercase tracking-wider text-indigo-500">
                  Configuración Contextual
                </span>
                <h2 className="text-xl font-bold mt-1">Preguntas Dinámicas del Experimento</h2>
                <p className={`text-sm mt-1 ${mutedText}`}>
                  Las opciones se han generado dinámicamente a partir de los{' '}
                  <strong>{validation.datosNormalizados.nodos.length} nodos</strong> y{' '}
                  <strong>{validation.datosNormalizados.aristas.length} aristas</strong> cargados en{' '}
                  <em>{fileName}</em>.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                
                <div className={`p-4 rounded-xl border ${subtleBg}`}>
                  <label className="block text-sm font-semibold mb-1.5">
                    1. ¿Desde qué nodo iniciará la búsqueda?
                  </label>
                  <p className={`text-xs mb-3 ${mutedText}`}>
                    Define el estado raíz del árbol o grafo de exploración.
                  </p>
                  <select
                    value={dynamicAnswers.nodoInicio}
                    onChange={(e) =>
                      setDynamicAnswers((prev) => ({ ...prev, nodoInicio: e.target.value }))
                    }
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    {validation.datosNormalizados.nodos.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.id} — {n.etiqueta} (h={n.heuristica})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`p-4 rounded-xl border ${subtleBg}`}>
                  <label className="block text-sm font-semibold mb-1.5">
                    2. ¿Cuál es el nodo objetivo o meta?
                  </label>
                  <p className={`text-xs mb-3 ${mutedText}`}>
                    Criterio de parada exitoso para todos los algoritmos seleccionados.
                  </p>
                  <select
                    value={dynamicAnswers.nodoObjetivo}
                    onChange={(e) =>
                      setDynamicAnswers((prev) => ({ ...prev, nodoObjetivo: e.target.value }))
                    }
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    {validation.datosNormalizados.nodos.map((n) => (
                      <option key={n.id} value={n.id}>
                        {n.id} — {n.etiqueta} (h={n.heuristica})
                      </option>
                    ))}
                  </select>
                </div>

                <div className={`p-4 rounded-xl border ${subtleBg}`}>
                  <label className="block text-sm font-semibold mb-1.5">
                    3. ¿Cómo deben interpretarse las conexiones?
                  </label>
                  <p className={`text-xs mb-3 ${mutedText}`}>
                    El JSON indica "{validation.datosNormalizados.dirigido ? 'Dirigido' : 'No dirigido'}", puedes ajustarlo aquí.
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: 'no-dirigido', label: 'Bidireccional' },
                      { id: 'dirigido', label: 'Dirigido (→)' }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setDynamicAnswers((prev) => ({ ...prev, tipoGrafo: opt.id }))}
                        className={`py-2 px-3 rounded-lg text-xs font-semibold border transition-colors cursor-pointer ${
                          dynamicAnswers.tipoGrafo === opt.id
                            ? 'bg-indigo-600 text-white border-indigo-600'
                            : darkMode
                            ? 'bg-slate-900 border-slate-700 text-slate-300'
                            : 'bg-white border-slate-300 text-slate-700'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className={`p-4 rounded-xl border ${subtleBg}`}>
                  <label className="block text-sm font-semibold mb-1.5">
                    4. ¿Qué criterio de desempate deseas aplicar?
                  </label>
                  <p className={`text-xs mb-3 ${mutedText}`}>
                    Determina el orden de expansión ante igualdad de prioridad.
                  </p>
                  <select
                    value={dynamicAnswers.desempate}
                    onChange={(e) =>
                      setDynamicAnswers((prev) => ({ ...prev, desempate: e.target.value }))
                    }
                    className={`w-full px-3 py-2.5 rounded-lg border text-sm font-medium focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  >
                    <option value="alfabetico">Orden alfabético ascendente (A → Z)</option>
                    <option value="inverso">Orden alfabético inverso (Z → A)</option>
                    <option value="costo">Menor costo de arista saliente</option>
                  </select>
                </div>

                <div className={`p-4 rounded-xl border md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${subtleBg}`}>
                  <div>
                    <div className="text-sm font-semibold">
                      5. ¿Habilitar valores heurísticos h(n) del archivo JSON?
                    </div>
                    <p className={`text-xs mt-0.5 ${mutedText}`}>
                      Si se desactiva, h(n) será 0 para todos los nodos (A* se comportará como UCS).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDynamicAnswers((prev) => ({ ...prev, usarHeuristica: !prev.usarHeuristica }))
                    }
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-colors shrink-0 cursor-pointer ${
                      dynamicAnswers.usarHeuristica
                        ? 'bg-emerald-600 text-white'
                        : darkMode
                        ? 'bg-slate-700 text-slate-300'
                        : 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {dynamicAnswers.usarHeuristica ? 'Heurística Activada' : 'Heurística Desactivada'}
                  </button>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold mb-1.5">
                    6. Hipótesis o notas de trazabilidad (opcional)
                  </label>
                  <input
                    type="text"
                    placeholder="Ej. Evaluar si A* expande menos nodos que UCS manteniendo el costo óptimo..."
                    value={dynamicAnswers.notasExperimento}
                    onChange={(e) =>
                      setDynamicAnswers((prev) => ({ ...prev, notasExperimento: e.target.value }))
                    }
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                      darkMode ? 'bg-slate-900 border-slate-700 text-white' : 'bg-white border-slate-300'
                    }`}
                  />
                </div>
              </div>

              <div className="mt-8 flex items-center justify-between pt-5 border-t border-slate-200/60 dark:border-slate-800">
                <button
                  onClick={() => setActiveStep(1)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer ${
                    darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <ChevronLeft className="w-4 h-4" />
                  Volver
                </button>
                <button
                  onClick={() => setActiveStep(3)}
                  className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
                >
                  Configurar Algoritmos
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}

        {activeStep === 3 && validation?.datosNormalizados && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold flex items-center gap-2">
                  <Sliders className="w-5 h-5 text-indigo-500" />
                  Selección y Configuración de Algoritmos
                </h2>
                <p className={`text-sm mt-0.5 ${mutedText}`}>
                  Elige los algoritmos a ejecutar para el trayecto{' '}
                  <span className="font-bold text-indigo-500">
                    {dynamicAnswers.nodoInicio} → {dynamicAnswers.nodoObjetivo}
                  </span>{' '}
                  y ajusta sus hiperparámetros individuales.
                </p>
              </div>

              <button
                onClick={handleRunExperiments}
                disabled={selectedAlgos.length === 0}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-semibold text-sm shadow-md transition-all cursor-pointer"
              >
                <Play className="w-4 h-4 fill-current" />
                Ejecutar Experimento ({selectedAlgos.length})
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {ALGORITHMS_META.map((algo) => {
                const isSelected = selectedAlgos.includes(algo.id);
                const cfg = algoConfigs[algo.id];

                return (
                  <div
                    key={algo.id}
                    className={`rounded-2xl border p-5 transition-all flex flex-col ${
                      isSelected
                        ? darkMode
                          ? 'bg-slate-900 border-indigo-500 ring-1 ring-indigo-500/40'
                          : 'bg-white border-indigo-500 ring-1 ring-indigo-500/20 shadow-md'
                        : darkMode
                        ? 'bg-slate-900/50 border-slate-800 opacity-75'
                        : 'bg-white/70 border-slate-200 opacity-80'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <span
                          className="inline-block text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full mb-1.5"
                          style={{ backgroundColor: `${algo.color}20`, color: algo.color }}
                        >
                          {algo.tipo}
                        </span>
                        <h3 className="font-bold text-sm">{algo.nombre}</h3>
                      </div>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleAlgorithm(algo.id)}
                        className="w-5 h-5 accent-indigo-600 rounded cursor-pointer mt-1"
                      />
                    </div>

                    <p className={`text-xs mb-4 leading-relaxed ${mutedText}`}>{algo.descripcion}</p>

                    {/* Parámetros individuales */}
                    <div
                      className={`mt-auto pt-3 border-t space-y-3 ${
                        darkMode ? 'border-slate-800' : 'border-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <label className={mutedText}>Límite de iteraciones</label>
                        <input
                          type="number"
                          min="5"
                          max="1000"
                          disabled={!isSelected}
                          value={cfg.maxIteraciones}
                          onChange={(e) => updateAlgoConfig(algo.id, 'maxIteraciones', Number(e.target.value))}
                          className={`w-20 px-2 py-1 rounded-lg border text-right font-mono ${
                            darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-200'
                          }`}
                        />
                      </div>

                      {algo.id === 'dfs' && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <label className={mutedText}>Profundidad máxima</label>
                          <input
                            type="number"
                            min="1"
                            max="50"
                            disabled={!isSelected}
                            value={cfg.profundidadMaxima}
                            onChange={(e) =>
                              updateAlgoConfig(algo.id, 'profundidadMaxima', Number(e.target.value))
                            }
                            className={`w-20 px-2 py-1 rounded-lg border text-right font-mono ${
                              darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-200'
                            }`}
                          />
                        </div>
                      )}

                      {algo.id === 'astar' && (
                        <div className="flex items-center justify-between gap-2 text-xs">
                          <label className={mutedText}>Peso heurístico (w)</label>
                          <input
                            type="number"
                            step="0.1"
                            min="0"
                            max="5"
                            disabled={!isSelected}
                            value={cfg.pesoHeuristica}
                            onChange={(e) =>
                              updateAlgoConfig(algo.id, 'pesoHeuristica', Number(e.target.value))
                            }
                            className={`w-20 px-2 py-1 rounded-lg border text-right font-mono ${
                              darkMode ? 'bg-slate-950 border-slate-700' : 'bg-slate-50 border-slate-200'
                            }`}
                          />
                        </div>
                      )}

                      <div className="flex items-center justify-between gap-2 text-xs">
                        <label className={mutedText}>Evitar ciclos / re-expansión</label>
                        <input
                          type="checkbox"
                          disabled={!isSelected}
                          checked={cfg.evitarCiclos}
                          onChange={(e) => updateAlgoConfig(algo.id, 'evitarCiclos', e.target.checked)}
                          className="accent-indigo-600 cursor-pointer"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex items-center justify-between pt-2">
              <button
                onClick={() => setActiveStep(2)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium border cursor-pointer ${
                  darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <ChevronLeft className="w-4 h-4" />
                Preguntas Dinámicas
              </button>
            </div>
          </div>
        )}

        {activeStep === 4 && results.length > 0 && (
          <div className="space-y-6">
            {/* Selector de pestañas: Cada algoritmo individual + Comparativa */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {results.map((res) => {
                  const isActive = activeResultTab === res.algoId;
                  return (
                    <button
                      key={res.algoId}
                      onClick={() => setActiveResultTab(res.algoId)}
                      className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : darkMode
                          ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: isActive ? '#ffffff' : res.color }}
                      />
                      {res.sigla}
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded-md ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : res.solucion
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-500'
                        }`}
                      >
                        {res.solucion ? `c=${res.solucion.costoTotal}` : 'N/A'}
                      </span>
                    </button>
                  );
                })}

                <button
                  onClick={() => setActiveResultTab('comparativa')}
                  className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                    activeResultTab === 'comparativa'
                      ? 'bg-slate-900 text-white border-slate-900 dark:bg-indigo-500 dark:border-indigo-500'
                      : darkMode
                      ? 'bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <BarChart3 className="w-4 h-4" />
                  Resumen Comparativo
                </button>
              </div>

              <button
                onClick={() => setActiveStep(3)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold border cursor-pointer ${
                  darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <Sliders className="w-3.5 h-3.5" />
                Ajustar Algoritmos
              </button>
            </div>
            {activeResultTab === 'comparativa' && (
              <div className="space-y-6">
                <div className={`rounded-2xl border p-6 shadow-sm ${cardBg}`}>
                  <h3 className="text-base font-bold mb-1">Tabla Comparativa de Ejecuciones</h3>
                  <p className={`text-xs mb-4 ${mutedText}`}>
                    Trayecto evaluado: <strong>{dynamicAnswers.nodoInicio} → {dynamicAnswers.nodoObjetivo}</strong> ·{' '}
                    {dynamicAnswers.notasExperimento || 'Sin notas adicionales.'}
                  </p>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs sm:text-sm">
                      <thead>
                        <tr
                          className={`border-b ${
                            darkMode ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-500'
                          }`}
                        >
                          <th className="py-3 px-3 font-semibold">Algoritmo</th>
                          <th className="py-3 px-3 font-semibold">Estado</th>
                          <th className="py-3 px-3 font-semibold">Ruta Solución</th>
                          <th className="py-3 px-3 font-semibold text-right">Costo</th>
                          <th className="py-3 px-3 font-semibold text-right">Iteraciones</th>
                          <th className="py-3 px-3 font-semibold text-right">Frontera Máx.</th>
                          <th className="py-3 px-3 font-semibold text-right">Tiempo (ms)</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                        {results.map((r) => (
                          <tr
                            key={r.algoId}
                            onClick={() => setActiveResultTab(r.algoId)}
                            className={`cursor-pointer transition-colors ${
                              darkMode ? 'hover:bg-slate-800/50' : 'hover:bg-slate-50'
                            }`}
                          >
                            <td className="py-3 px-3 font-semibold flex items-center gap-2">
                              <span
                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                style={{ backgroundColor: r.color }}
                              />
                              {r.nombre}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`inline-flex px-2 py-0.5 rounded-full text-xs font-medium ${
                                  r.solucion
                                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                                    : 'bg-rose-500/15 text-rose-500'
                                }`}
                              >
                                {r.estadoFinal}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono text-xs">
                              {r.solucion ? r.solucion.camino.join(' → ') : '—'}
                            </td>
                            <td className="py-3 px-3 text-right font-bold">
                              {r.solucion ? r.solucion.costoTotal : '—'}
                            </td>
                            <td className="py-3 px-3 text-right">{r.metricas.totalIteraciones}</td>
                            <td className="py-3 px-3 text-right">{r.metricas.maxFrontera}</td>
                            <td className="py-3 px-3 text-right">{r.metricas.tiempoMs}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className={`rounded-2xl border p-6 shadow-sm ${cardBg}`}>
                  <h3 className="text-base font-bold mb-4">Comparativa Gráfica de Desempeño</h3>
                  <div className="w-full h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={comparativeChartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#e2e8f0'} />
                        <XAxis dataKey="algoritmo" stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} />
                        <YAxis stroke={darkMode ? '#94a3b8' : '#64748b'} fontSize={12} />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                            borderColor: darkMode ? '#334155' : '#e2e8f0',
                            borderRadius: '12px',
                            fontSize: '12px'
                          }}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px' }} />
                        <Bar dataKey="Iteraciones" fill="#6366f1" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Costo Solución" fill="#10b981" radius={[6, 6, 0, 0]} />
                        <Bar dataKey="Frontera Máx." fill="#f59e0b" radius={[6, 6, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            )}

            {currentAlgoResult && (
              <div className="space-y-6">
                {/* Tarjetas KPI de resultado individual */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className={`text-xs font-medium flex items-center gap-1.5 ${mutedText}`}>
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      Estado Final
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-1">
                      {currentAlgoResult.estadoFinal}
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className={`text-xs font-medium flex items-center gap-1.5 ${mutedText}`}>
                      <Route className="w-3.5 h-3.5 text-indigo-500" />
                      Costo Total Solución
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-1 text-indigo-500">
                      {currentAlgoResult.solucion ? currentAlgoResult.solucion.costoTotal : 'Sin solución'}
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className={`text-xs font-medium flex items-center gap-1.5 ${mutedText}`}>
                      <Layers className="w-3.5 h-3.5 text-amber-500" />
                      Iteraciones / Expandidos
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-1">
                      {currentAlgoResult.metricas.totalIteraciones} iter. /{' '}
                      {currentAlgoResult.metricas.nodosExpandidos} nodos
                    </div>
                  </div>
                  <div className={`rounded-2xl border p-4 ${cardBg}`}>
                    <div className={`text-xs font-medium flex items-center gap-1.5 ${mutedText}`}>
                      <Clock className="w-3.5 h-3.5 text-sky-500" />
                      Tiempo de Ejecución
                    </div>
                    <div className="text-base sm:text-lg font-bold mt-1">
                      {currentAlgoResult.metricas.tiempoMs} ms
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className={`rounded-2xl border p-5 ${cardBg}`}>
                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                      <Route className="w-4 h-4 text-emerald-500" />
                      Solución Encontrada ({currentAlgoResult.sigla})
                    </h3>
                    {currentAlgoResult.solucion ? (
                      <div className="flex flex-wrap items-center gap-2">
                        {currentAlgoResult.solucion.camino.map((nodeId, i) => (
                          <React.Fragment key={`${nodeId}-${i}`}>
                            <span className="px-3 py-1.5 rounded-lg bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-500/30">
                              {nodeId}
                            </span>
                            {i < currentAlgoResult.solucion.camino.length - 1 && (
                              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
                            )}
                          </React.Fragment>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-rose-500">
                        No se encontró una ruta válida hacia el nodo objetivo con la configuración actual.
                      </p>
                    )}
                  </div>

                  <div className={`rounded-2xl border p-5 ${cardBg}`}>
                    <h3 className="text-sm font-bold mb-3 flex items-center gap-2">
                      <Activity className="w-4 h-4 text-indigo-500" />
                      Secuencia de Búsqueda (Orden de Expansión)
                    </h3>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {currentAlgoResult.secuenciaBusqueda.map((nodeId, idx) => (
                        <button
                          key={`${nodeId}-${idx}`}
                          onClick={() => {
                            setSelectedIterIndex(idx);
                            setIsPlaying(false);
                          }}
                          className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                            selectedIterIndex === idx
                              ? 'bg-indigo-600 text-white border-indigo-600 scale-105'
                              : darkMode
                              ? 'bg-slate-800 border-slate-700 text-slate-300 hover:border-indigo-500'
                              : 'bg-slate-100 border-slate-200 text-slate-700 hover:border-indigo-400'
                          }`}
                          title={`Ir a iteración ${idx + 1}`}
                        >
                          <span className="opacity-60 mr-1">{idx + 1}.</span>
                          {nodeId}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
                <div className={`rounded-2xl border p-5 space-y-4 ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold">
                        Inspección Visual Paso a Paso — Iteración{' '}
                        <span className="text-indigo-500">
                          #{currentAlgoResult.iteraciones[selectedIterIndex]?.iteracion}
                        </span>{' '}
                        de {currentAlgoResult.iteraciones.length}
                      </h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        {currentAlgoResult.iteraciones[selectedIterIndex]?.accion}
                      </p>
                    </div>

                    {/* Controles de reproducción */}
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => {
                          setIsPlaying(false);
                          setSelectedIterIndex(0);
                        }}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                        }`}
                        title="Primera iteración"
                      >
                        <SkipBack className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setIsPlaying(false);
                          setSelectedIterIndex((p) => Math.max(0, p - 1));
                        }}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                        }`}
                        title="Iteración anterior"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (selectedIterIndex >= currentAlgoResult.iteraciones.length - 1) {
                            setSelectedIterIndex(0);
                          }
                          setIsPlaying(!isPlaying);
                        }}
                        className="px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        {isPlaying ? 'Pausar' : 'Reproducir'}
                      </button>
                      <button
                        onClick={() => {
                          setIsPlaying(false);
                          setSelectedIterIndex((p) =>
                            Math.min(currentAlgoResult.iteraciones.length - 1, p + 1)
                          );
                        }}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                        }`}
                        title="Siguiente iteración"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          setIsPlaying(false);
                          setSelectedIterIndex(currentAlgoResult.iteraciones.length - 1);
                        }}
                        className={`p-2 rounded-lg border cursor-pointer ${
                          darkMode ? 'border-slate-700 hover:bg-slate-800' : 'border-slate-200 hover:bg-slate-100'
                        }`}
                        title="Última iteración"
                      >
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7">
                      <GraphVisualizer
                        data={validation.datosNormalizados}
                        directed={dynamicAnswers.tipoGrafo === 'dirigido'}
                        activeIteration={currentAlgoResult.iteraciones[selectedIterIndex]}
                        solution={currentAlgoResult.solucion}
                        darkMode={darkMode}
                      />
                    </div>

                    <div
                      className={`lg:col-span-5 rounded-xl border p-4 flex flex-col ${
                        darkMode ? 'bg-slate-950/60 border-slate-800' : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="text-xs font-semibold mb-3 flex items-center gap-1.5">
                        <BarChart3 className="w-3.5 h-3.5 text-indigo-500" />
                        Evolución de Costo g(n), f(n) y Frontera
                      </div>
                      <div className="flex-1 min-h-[240px]">
                        <ResponsiveContainer width="100%" height="100%">
                          <AreaChart
                            data={currentAlgoResult.iteraciones}
                            margin={{ top: 5, right: 10, left: -15, bottom: 0 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" stroke={darkMode ? '#1e293b' : '#e2e8f0'} />
                            <XAxis dataKey="iteracion" fontSize={11} stroke={darkMode ? '#94a3b8' : '#64748b'} />
                            <YAxis fontSize={11} stroke={darkMode ? '#94a3b8' : '#64748b'} />
                            <Tooltip
                              contentStyle={{
                                backgroundColor: darkMode ? '#0f172a' : '#ffffff',
                                borderColor: darkMode ? '#334155' : '#e2e8f0',
                                borderRadius: '10px',
                                fontSize: '11px'
                              }}
                            />
                            <Legend wrapperStyle={{ fontSize: '11px' }} />
                            <Area
                              type="monotone"
                              dataKey="g"
                              name="Costo g(n)"
                              stroke="#10b981"
                              fill="#10b981"
                              fillOpacity={0.18}
                            />
                            <Area
                              type="monotone"
                              dataKey="f"
                              name="Evaluación f(n)"
                              stroke="#6366f1"
                              fill="#6366f1"
                              fillOpacity={0.15}
                            />
                            <Line
                              type="monotone"
                              dataKey="tamanoFrontera"
                              name="Tamaño Frontera"
                              stroke="#f59e0b"
                              strokeWidth={2}
                              dot={{ r: 3 }}
                            />
                          </AreaChart>
                        </ResponsiveContainer>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Tabla Completa de Iteraciones */}
                <div className={`rounded-2xl border p-5 shadow-sm ${cardBg}`}>
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-sm font-bold flex items-center gap-2">
                        <TableIcon className="w-4 h-4 text-indigo-500" />
                        Tabla de Iteraciones y Trazabilidad ({currentAlgoResult.nombre})
                      </h3>
                      <p className={`text-xs mt-0.5 ${mutedText}`}>
                        Haz clic en cualquier fila para inspeccionar ese instante exacto en el grafo superior.
                      </p>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Filtrar nodo o acción..."
                        value={iterSearchQuery}
                        onChange={(e) => setIterSearchQuery(e.target.value)}
                        className={`w-full pl-8 pr-3 py-1.5 rounded-lg border text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500 ${
                          darkMode ? 'bg-slate-950 border-slate-700 text-white' : 'bg-slate-50 border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="overflow-x-auto max-h-96 overflow-y-auto rounded-xl border border-slate-200/70 dark:border-slate-800">
                    <table className="w-full text-left text-xs">
                      <thead
                        className={`sticky top-0 z-10 ${
                          darkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        <tr>
                          <th className="py-2.5 px-3 font-semibold">#</th>
                          <th className="py-2.5 px-3 font-semibold">Nodo</th>
                          <th className="py-2.5 px-3 font-semibold">g(n)</th>
                          <th className="py-2.5 px-3 font-semibold">h(n)</th>
                          <th className="py-2.5 px-3 font-semibold">f(n)</th>
                          <th className="py-2.5 px-3 font-semibold">Frontera (Abiertos)</th>
                          <th className="py-2.5 px-3 font-semibold">Explorados</th>
                          <th className="py-2.5 px-3 font-semibold">Detalle / Acción</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200/50 dark:divide-slate-800">
                        {filteredIterations.map((it) => {
                          const realIdx = it.iteracion - 1;
                          const isSelectedRow = selectedIterIndex === realIdx;
                          return (
                            <tr
                              key={it.iteracion}
                              onClick={() => {
                                setSelectedIterIndex(realIdx);
                                setIsPlaying(false);
                              }}
                              className={`cursor-pointer transition-colors ${
                                isSelectedRow
                                  ? darkMode
                                    ? 'bg-indigo-950/70 text-indigo-100'
                                    : 'bg-indigo-50 text-indigo-950'
                                  : darkMode
                                  ? 'hover:bg-slate-800/50'
                                  : 'hover:bg-slate-50'
                              }`}
                            >
                              <td className="py-2.5 px-3 font-bold">{it.iteracion}</td>
                              <td className="py-2.5 px-3">
                                <span className="px-2 py-0.5 rounded bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 font-bold">
                                  {it.nodoActual}
                                </span>
                              </td>
                              <td className="py-2.5 px-3 font-mono">{it.g}</td>
                              <td className="py-2.5 px-3 font-mono">{it.h}</td>
                              <td className="py-2.5 px-3 font-mono font-semibold">{it.f}</td>
                              <td className="py-2.5 px-3 font-mono text-[11px]">
                                {it.frontera.length > 0
                                  ? it.frontera.map((f) => `${f.id}(${f.f})`).join(', ')
                                  : '∅'}
                              </td>
                              <td className="py-2.5 px-3 font-mono text-[11px]">
                                {it.explorados.join(', ')}
                              </td>
                              <td className="py-2.5 px-3 max-w-xs">{it.accion}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
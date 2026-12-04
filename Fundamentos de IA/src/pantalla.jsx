import React, { useState, useMemo } from 'react';
import {
  Upload, CheckCircle2, AlertTriangle, Play, RotateCcw,
  Cpu, GitBranch, BarChart3, FileJson, HelpCircle,
  Layers, Activity, Award, Info
} from 'lucide-react';
import { CASOS_EJEMPLO, validarArchivoJSON, ejecutarAlgoritmos } from './algoritmos';
import './estilos.css';

function VisualizadorSolucion({ problemInfo, algoResult }) {
  const { type, nodes, adj, grid, valoresObjetivo } = problemInfo;
  const { path = [], expandedOrder = [], found } = algoResult;

  if (type === 'optimizacion') {
    const maxVal = Math.max(...valoresObjetivo, 1);
    return (
      <div className="visual-container">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px', paddingTop: '1rem' }}>
          {valoresObjetivo.map((val, idx) => {
            const isSelected = path.some((p) => p.includes(`x=${idx}`) || p === String(idx));
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <small style={{ fontSize: '0.7rem', color: isSelected ? '#10b981' : '#94a3b8' }}>{val}</small>
                <div
                  style={{
                    width: '24px',
                    height: `${(val / maxVal) * 110}px`,
                    background: isSelected ? '#10b981' : '#6366f1',
                    borderRadius: '4px 4px 0 0',
                    transition: '0.3s'
                  }}
                />
                <small style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>x={idx}</small>
              </div>
            );
          })}
        </div>
        <small style={{ color: '#94a3b8', marginTop: '0.75rem' }}>
          Barra verde indica la mejor solución encontrada en el dominio discreto.
        </small>
      </div>
    );
  }

  if (type === 'laberinto') {
    const start = path[0];
    const goal = path[path.length - 1];
    return (
      <div className="visual-container">
        <div className="maze-grid" style={{ gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` }}>
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const coord = `${r},${c}`;
              const expIdx = expandedOrder.indexOf(coord);
              let cls = 'maze-cell';
              if (cell === 1) cls += ' wall';
              else if (coord === start) cls += ' start';
              else if (found && coord === goal) cls += ' goal';
              else if (path.includes(coord)) cls += ' path';
              else if (expIdx !== -1) cls += ' visited';

              return (
                <div key={coord} className={cls}>
                  <span>{cell === 1 ? 'Muro' : `(${r},${c})`}</span>
                  {cell === 0 && expIdx !== -1 && <small>#{expIdx + 1}</small>}
                </div>
              );
            })
          )}
        </div>
        <div className="legend">
          <span className="legend-item"><i className="dot" style={{ background: '#10b981' }}></i> Inicio</span>
          <span className="legend-item"><i className="dot" style={{ background: '#ef4444' }}></i> Objetivo</span>
          <span className="legend-item"><i className="dot" style={{ background: '#6366f1' }}></i> Ruta</span>
          <span className="legend-item"><i className="dot" style={{ background: '#f59e0b' }}></i> Visitado</span>
        </div>
      </div>
    );
  }

  const width = 420, height = 260, cx = width / 2, cy = height / 2, radius = 95;
  const coords = {};
  nodes.forEach((n, idx) => {
    const angle = (2 * Math.PI * idx) / nodes.length - Math.PI / 2;
    coords[n] = { x: cx + radius * Math.cos(angle), y: cy + radius * Math.sin(angle) };
  });

  const isEdgeActive = (u, v) => {
    for (let i = 0; i < path.length - 1; i++) {
      if (path[i] === u && path[i + 1] === v) return true;
    }
    return false;
  };

  return (
    <div className="visual-container">
      <svg width={width} height={height}>
        <defs>
          <marker id="arrow" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748b" />
          </marker>
          <marker id="arrow-active" viewBox="0 0 10 10" refX="22" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 1 L 10 5 L 0 9 z" fill="#6366f1" />
          </marker>
        </defs>

        {nodes.map((u) =>
          (adj[u] || []).map(({ node: v, cost }) => {
            if (!coords[u] || !coords[v]) return null;
            const active = isEdgeActive(u, v);
            const mx = (coords[u].x + coords[v].x) / 2;
            const my = (coords[u].y + coords[v].y) / 2;
            return (
              <g key={`${u}-${v}`}>
                <line
                  x1={coords[u].x} y1={coords[u].y}
                  x2={coords[v].x} y2={coords[v].y}
                  stroke={active ? '#6366f1' : '#475569'}
                  strokeWidth={active ? 3 : 1.5}
                  markerEnd={active ? 'url(#arrow-active)' : 'url(#arrow)'}
                />
                <rect x={mx - 10} y={my - 8} width="20" height="15" rx="4" fill="#0b1120" />
                <text x={mx} y={my + 3} textAnchor="middle" fill={active ? '#a5b4fc' : '#94a3b8'} fontSize="11">
                  {cost}
                </text>
              </g>
            );
          })
        )}

        {nodes.map((n) => {
          const isStart = path[0] === n;
          const isGoal = found && path[path.length - 1] === n;
          const inPath = path.includes(n);
          const expIdx = expandedOrder.indexOf(n);

          let fill = '#1e293b', stroke = '#64748b';
          if (isStart) { fill = '#10b981'; stroke = '#34d399'; }
          else if (isGoal) { fill = '#ef4444'; stroke = '#f87171'; }
          else if (inPath) { fill = '#6366f1'; stroke = '#818cf8'; }
          else if (expIdx !== -1) { fill = '#78350f'; stroke = '#f59e0b'; }

          return (
            <g key={n}>
              <circle cx={coords[n].x} cy={coords[n].y} r="17" fill={fill} stroke={stroke} strokeWidth="2.5" />
              <text x={coords[n].x} y={coords[n].y + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">
                {n}
              </text>
              {expIdx !== -1 && (
                <text x={coords[n].x + 15} y={coords[n].y - 12} fill="#fbbf24" fontSize="10" fontWeight="bold">
                  #{expIdx + 1}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

export default function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [fileName, setFileName] = useState('');
  const [validation, setValidation] = useState(null);

  const [startNode, setStartNode] = useState('');
  const [goalNode, setGoalNode] = useState('');
  const [goalType, setGoalType] = useState('costo_minimo');
  const [isUndirected, setIsUndirected] = useState(false);

  const [hcDirection, setHcDirection] = useState('minimizar');
  const [hcAllowLateral, setHcAllowLateral] = useState(true);
  const [hcMaxSteps, setHcMaxSteps] = useState(15);
  const [hcRestarts, setHcRestarts] = useState(0);

  const [gaDirection, setGaDirection] = useState('maximizar');
  const [gaPopSize, setGaPopSize] = useState(8);
  const [gaGenerations, setGaGenerations] = useState(10);
  const [gaMutationRate, setGaMutationRate] = useState(0.2);

  const [selectedAlgos, setSelectedAlgos] = useState([]);
  const [results, setResults] = useState(null);
  const [activeAlgoTab, setActiveAlgoTab] = useState('');

  const handleReset = () => {
    setActiveStep(1);
    setFileName('');
    setValidation(null);
    setSelectedAlgos([]);
    setResults(null);
    setActiveAlgoTab('');
  };

  const cargarDatos = (nombre, data) => {
    setFileName(nombre);
    setResults(null);
    try {
      const res = validarArchivoJSON(data);
      setValidation(res);
      setStartNode(res.nodes[0]);
      setGoalNode(res.nodes[res.nodes.length - 1]);
      setIsUndirected(false);

      if (res.type === 'optimizacion') {
        setGoalType('optimizacion_evolutiva');
        setHcDirection('maximizar');
        setGaDirection('maximizar');
        setSelectedAlgos(['Hill Climbing', 'Algoritmo Genético']);
      } else {
        setGoalType(res.hasHeuristic ? 'heuristica' : res.hasCosts ? 'costo_minimo' : 'pasos_minimos');
        setHcDirection('minimizar');
        setSelectedAlgos(res.hasHeuristic ? ['UCS', 'Greedy', 'A*'] : res.hasCosts ? ['BFS', 'UCS'] : ['BFS', 'DFS']);
      }
      setActiveStep(2);
    } catch (err) {
      setValidation({ valid: false, error: err.message });
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        cargarDatos(file.name, JSON.parse(ev.target.result));
      } catch (err) {
        setFileName(file.name);
        setValidation({ valid: false, error: `Error de sintaxis JSON: ${err.message}` });
      }
    };
    reader.readAsText(file);
  };

  const inferencia = useMemo(() => {
    if (!validation?.valid) return null;

    if (validation.type === 'optimizacion') {
      return {
        regla: 'SI tipo = "optimizacion" Y dominio_discreto ENTONCES recomendar Algoritmo Genético y contrastar con Hill Climbing',
        hipotesis: 'El Algoritmo Genético explorará múltiples regiones mediante población y mutación evitando quedar atrapado en óptimos locales donde Hill Climbing puede detenerse.',
        descartados: 'BFS, DFS, UCS, Greedy y A* (diseñados para búsqueda de rutas entre nodo inicial y objetivo, no para paisajes de optimización).',
        recomendados: ['Algoritmo Genético', 'Hill Climbing']
      };
    }
    if (goalType === 'heuristica' && validation.hasHeuristic) {
      return {
        regla: 'SI objetivo = "heuristica" Y pesos >= 0 Y h(n)_disponible ENTONCES recomendar A*, contrastar con UCS y Greedy',
        hipotesis: 'A* hallará la ruta óptima expandiendo menos nodos que UCS al combinar g(n)+h(n); Greedy será veloz pero no garantiza optimalidad.',
        descartados: 'Algoritmo Genético (no aplica a búsqueda determinista puntual con heurística).',
        recomendados: ['A*', 'UCS', 'Greedy']
      };
    }
    if (goalType === 'costo_minimo') {
      return {
        regla: 'SI objetivo = "costo_minimo" Y pesos >= 0 ENTONCES recomendar UCS, contrastar con BFS',
        hipotesis: 'UCS minimizará el costo acumulado g(n), mientras BFS minimizará pasos ignorando pesos de arista.',
        descartados: validation.hasHeuristic ? 'Algoritmo Genético' : 'Greedy, A* (sin h(n)) y Algoritmo Genético.',
        recomendados: ['UCS', 'BFS']
      };
    }
    if (goalType === 'optimizacion_local') {
      return {
        regla: 'SI objetivo = "optimizacion_local" ENTONCES recomendar Hill Climbing con laterales y reinicios',
        hipotesis: 'Hill Climbing tomará decisiones locales según la evaluación inmediata de transiciones f(A,B), sujeto a mesetas u óptimos locales.',
        descartados: 'UCS / A* (orientados a costo acumulado global).',
        recomendados: ['Hill Climbing', 'BFS']
      };
    }
    return {
      regla: 'SI objetivo = "pasos_minimos" ENTONCES recomendar BFS, contrastar con DFS',
      hipotesis: 'BFS garantizará la ruta con menor número de aristas; DFS puede hallar rutas subóptimas al profundizar.',
      descartados: validation.hasHeuristic ? 'Algoritmo Genético' : 'A* y Greedy (sin heurística h(n)).',
      recomendados: ['BFS', 'DFS']
    };
  }, [validation, goalType]);

  const conclusionAutomatica = useMemo(() => {
    if (!results) return null;
    const validos = Object.values(results).filter((r) => r.found);
    if (validos.length === 0) {
      return {
        criterio: goalType,
        ganador: 'Ninguno (Sin solución)',
        metricas: '0 rutas válidas encontradas',
        justificacion: 'Ningún algoritmo logró alcanzar el destino bajo las restricciones del grafo/laberinto.',
        limitaciones: 'Verifique que exista conectividad entre el nodo inicial y el objetivo.'
      };
    }

    const isOpt = validation.type === 'optimizacion' || goalType === 'optimizacion_local';
    const isMax = validation.type === 'optimizacion' ? gaDirection === 'maximizar' : hcDirection === 'maximizar';

    const ordenados = [...validos].sort((a, b) => {
      if (isOpt) return isMax ? b.cost - a.cost : a.cost - b.cost;
      if (goalType === 'pasos_minimos') return a.stepsCount - b.stepsCount || a.expandedCount - b.expandedCount;
      return a.cost - b.cost || a.expandedCount - b.expandedCount;
    });

    const mejor = ordenados[0];
    const empates = ordenados.filter((r) =>
      isOpt
        ? r.cost === mejor.cost
        : goalType === 'pasos_minimos'
        ? r.stepsCount === mejor.stepsCount && r.expandedCount === mejor.expandedCount
        : r.cost === mejor.cost && r.expandedCount === mejor.expandedCount
    );

    const criterioTexto = isOpt
      ? `Optimización de función objetivo (${isMax ? 'Maximizar' : 'Minimizar'})`
      : goalType === 'pasos_minimos'
      ? 'Menor longitud de camino (pasos)'
      : 'Menor costo acumulado g(n) y eficiencia en nodos expandidos';

    return {
      criterio: criterioTexto,
      ganador: empates.length > 1 ? `Empate técnico entre ${empates.map((e) => e.name).join(' y ')}` : mejor.name,
      metricas: `Valor/Costo: ${mejor.cost} | Pasos/Gen: ${mejor.stepsCount} | Nodos/Eval: ${mejor.expandedCount}`,
      justificacion: isOpt
        ? `Alcanzó el mejor valor objetivo (${mejor.cost}) con ${mejor.expandedCount} evaluaciones registradas.`
        : `Obtuvo la solución más favorable bajo el criterio seleccionado expandiendo ${mejor.expandedCount} nodos.`,
      limitaciones: 'Los tiempos en milisegundos en instancias pequeñas son referenciales; la optimalidad de A* depende de que h(n) sea admisible y Hill Climbing puede variar según reinicios.'
    };
  }, [results, goalType, validation, gaDirection, hcDirection]);

  const handleRun = () => {
    if (!validation?.valid || selectedAlgos.length === 0) return;
    const res = ejecutarAlgoritmos(validation, {
      start: startNode,
      goal: goalNode,
      selectedAlgos,
      isUndirected,
      hcDirection,
      hcMaxSteps,
      hcAllowLateral,
      hcRestarts,
      gaDirection,
      gaPopSize,
      gaGenerations,
      gaMutationRate
    });
    setResults(res);
    setActiveAlgoTab(selectedAlgos[0]);
    setActiveStep(4);
  };

  const listaAlgoritmos = [
    { id: 'BFS', label: 'BFS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'DFS', label: 'DFS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'UCS', label: 'UCS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'Greedy', label: 'Greedy', reqH: true, onlyOpt: false, noOpt: true },
    { id: 'A*', label: 'A*', reqH: true, onlyOpt: false, noOpt: true },
    { id: 'Hill Climbing', label: 'Hill Climbing', reqH: false, onlyOpt: false, noOpt: false },
    { id: 'Algoritmo Genético', label: 'Algoritmo Genético', reqH: false, onlyOpt: true, noOpt: false }
  ];

  return (
    <div>
      <header className="topbar">
        <div className="topbar-title">
          <div className="logo-box"><Cpu size={20} color="white" /></div>
          <div>
            <h1>Sistema Experto de Búsqueda y Optimización</h1>
            <p>Módulo 5: Interfaz Gráfica, Ejecución y Trazabilidad</p>
          </div>
        </div>
        <button className="btn" onClick={handleReset}>
          <RotateCcw size={15} /> Reiniciar Proceso
        </button>
      </header>

      <main className="container">
        <nav className="stepper">
          {[
            { num: 1, title: '1. Carga y Validación', icon: FileJson },
            { num: 2, title: '2. Preguntas e Inferencia', icon: HelpCircle },
            { num: 3, title: '3. Ejecución y Trazas', icon: Activity },
            { num: 4, title: '4. Comparativa', icon: BarChart3 }
          ].map((s) => {
            const Icon = s.icon;
            return (
              <button
                key={s.num}
                className={`step-btn ${activeStep === s.num ? 'active' : ''}`}
                disabled={s.num > 1 && !validation?.valid}
                onClick={() => setActiveStep(s.num)}
              >
                <Icon size={16} /> {s.title}
              </button>
            );
          })}
        </nav>

        <section className="card">
          <div className="card-header">
            <h2><Upload size={18} /> Módulos 1 y 2: Carga de Problema (JSON) y Validación</h2>
            <div className="btn-group">
              <button className="btn" onClick={() => cargarDatos(CASOS_EJEMPLO.grafo_heuristica.nombre, CASOS_EJEMPLO.grafo_heuristica.data)}>
                Grafo + Heurística
              </button>
              <button className="btn" onClick={() => cargarDatos(CASOS_EJEMPLO.laberinto_estandar.nombre, CASOS_EJEMPLO.laberinto_estandar.data)}>
                Laberinto 4x4
              </button>
              <button className="btn" onClick={() => cargarDatos(CASOS_EJEMPLO.optimizacion_genetico.nombre, CASOS_EJEMPLO.optimizacion_genetico.data)}>
                Optimización (AG / HC)
              </button>
              <button className="btn" onClick={() => cargarDatos(CASOS_EJEMPLO.json_defectuoso.nombre, CASOS_EJEMPLO.json_defectuoso.data)}>
                JSON Inválido
              </button>
            </div>
          </div>

          <div className="grid-2">
            <label className="dropzone">
              <FileJson size={34} color="#6366f1" />
              <strong>Haz clic para subir tu archivo .json</strong>
              <small style={{ color: '#94a3b8' }}>
                {fileName ? `Archivo cargado: ${fileName}` : 'Soporta grafos, listas ponderadas, heurísticas, laberintos y optimización'}
              </small>
              <input type="file" accept=".json" onChange={handleFileUpload} />
            </label>

            <div className="status-box">
              {!validation ? (
                <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                  <Info size={26} style={{ marginBottom: '0.4rem' }} />
                  <p>Sube un archivo JSON o usa un caso de ejemplo arriba.</p>
                </div>
              ) : !validation.valid ? (
                <div className="alert-error">
                  <strong><AlertTriangle size={16} /> Error de Validación ({fileName})</strong>
                  <p style={{ marginTop: '0.4rem', fontSize: '0.85rem' }}>{validation.error}</p>
                </div>
              ) : (
                <div className="alert-success">
                  <strong><CheckCircle2 size={16} /> Archivo Válido: {fileName}</strong>
                  <div className="info-grid">
                    <div className="info-pill"><span>Estructura</span>{validation.label}</div>
                    <div className="info-pill"><span>Elementos</span>{validation.nodes.length} nodos/estados</div>
                    <div className="info-pill" style={{ gridColumn: 'span 2' }}>
                      <span>Heurística / Dominio</span>{validation.heuristicNote}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {validation?.valid && (
          <section className="grid-2">
            <div className="card">
              <div className="card-header">
                <h3><HelpCircle size={18} /> Módulo 3: Preguntas Contextuales</h3>
              </div>

              {validation.type === 'grafo' && validation.isAmbiguousDir && (
                <div className="form-group">
                  <label>Las aristas no son simétricas. ¿Cómo interpretar el grafo?</label>
                  <select value={isUndirected ? 'no_dirigido' : 'dirigido'} onChange={(e) => setIsUndirected(e.target.value === 'no_dirigido')}>
                    <option value="dirigido">Grafo Dirigido (respetar sentido de flechas)</option>
                    <option value="no_dirigido">Grafo No Dirigido (conexiones bidireccionales)</option>
                  </select>
                </div>
              )}

              {validation.type !== 'optimizacion' ? (
                <>
                  <div className="grid-2">
                    <div className="form-group">
                      <label>{validation.type === 'laberinto' ? 'Coordenada Inicio' : 'Nodo Inicial'}</label>
                      <select value={startNode} onChange={(e) => setStartNode(e.target.value)}>
                        {validation.nodes.map((n) => (
                          <option key={n} value={n}>{validation.type === 'laberinto' ? `(${n})` : n}</option>
                        ))}
                      </select>
                    </div>
                    <div className="form-group">
                      <label>{validation.type === 'laberinto' ? 'Coordenada Destino' : 'Nodo Objetivo'}</label>
                      <select value={goalNode} onChange={(e) => setGoalNode(e.target.value)}>
                        {validation.nodes.map((n) => (
                          <option key={n} value={n}>{validation.type === 'laberinto' ? `(${n})` : n}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label>¿Qué criterio deseas priorizar en el experimento?</label>
                    <select value={goalType} onChange={(e) => setGoalType(e.target.value)}>
                      <option value="pasos_minimos">Menor número de pasos (aristas)</option>
                      <option value="costo_minimo">Menor costo acumulado g(n)</option>
                      {validation.hasHeuristic && <option value="heuristica">Evaluar heurística h(n) (A* vs Greedy)</option>}
                      <option value="optimizacion_local">Optimización local sobre transiciones (Hill Climbing)</option>
                    </select>
                  </div>
                </>
              ) : (
                <div className="form-group">
                  <label>Estado inicial (x) para Hill Climbing en el dominio:</label>
                  <select value={startNode} onChange={(e) => setStartNode(e.target.value)}>
                    {validation.nodes.map((n) => (
                      <option key={n} value={n}>x = {n} (valor = {validation.valoresObjetivo[Number(n)]})</option>
                    ))}
                  </select>
                </div>
              )}

              {selectedAlgos.includes('Hill Climbing') && (
                <div style={{ padding: '0.85rem', background: '#0b1120', borderRadius: '8px', border: '1px solid #334155', marginBottom: '0.75rem' }}>
                  <strong style={{ fontSize: '0.8rem', color: '#fbbf24', display: 'block', marginBottom: '0.5rem' }}>
                    Parámetros de Hill Climbing
                  </strong>
                  <div className="grid-2" style={{ gap: '0.5rem', marginBottom: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Criterio de evaluación:</label>
                      <select value={hcDirection} onChange={(e) => setHcDirection(e.target.value)}>
                        <option value="minimizar">Minimizar valor</option>
                        <option value="maximizar">Maximizar valor</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Reinicios aleatorios:</label>
                      <input type="number" min="0" max="10" value={hcRestarts} onChange={(e) => setHcRestarts(Number(e.target.value))} />
                    </div>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <input type="checkbox" checked={hcAllowLateral} onChange={(e) => setHcAllowLateral(e.target.checked)} />
                      Permitir laterales
                    </label>
                    <span>
                      Máx. pasos: <input type="number" style={{ width: '55px' }} value={hcMaxSteps} onChange={(e) => setHcMaxSteps(Number(e.target.value))} />
                    </span>
                  </div>
                </div>
              )}

              {selectedAlgos.includes('Algoritmo Genético') && (
                <div style={{ padding: '0.85rem', background: '#0b1120', borderRadius: '8px', border: '1px solid #334155' }}>
                  <strong style={{ fontSize: '0.8rem', color: '#34d399', display: 'block', marginBottom: '0.5rem' }}>
                    Parámetros de Algoritmo Genético
                  </strong>
                  <div className="grid-2" style={{ gap: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Objetivo evolutivo:</label>
                      <select value={gaDirection} onChange={(e) => setGaDirection(e.target.value)}>
                        <option value="maximizar">Maximizar fitness</option>
                        <option value="minimizar">Minimizar fitness</option>
                      </select>
                    </div>
                    <div>
                      <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Población / Generaciones:</label>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        <input type="number" min="4" max="50" value={gaPopSize} onChange={(e) => setGaPopSize(Number(e.target.value))} title="Población" />
                        <input type="number" min="2" max="50" value={gaGenerations} onChange={(e) => setGaGenerations(Number(e.target.value))} title="Generaciones" />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div className="card-header">
                  <h3><GitBranch size={18} /> Módulo 4: Inferencia Simbólica</h3>
                </div>

                {inferencia && (
                  <div className="inference-box">
                    <p><strong>Regla IF-THEN:</strong> <code>{inferencia.regla}</code></p>
                    <p style={{ marginTop: '0.4rem' }}><strong>Hipótesis:</strong> {inferencia.hipotesis}</p>
                    <p style={{ marginTop: '0.4rem', color: '#94a3b8' }}><strong>Descartados:</strong> {inferencia.descartados}</p>
                  </div>
                )}

                <label style={{ display: 'block', fontSize: '0.8rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
                  Selecciona los algoritmos a ejecutar y contrastar:
                </label>
                <div className="btn-group">
                  {listaAlgoritmos.map((a) => {
                    const isOpt = validation.type === 'optimizacion';
                    const disabled = (a.reqH && !validation.hasHeuristic) || (a.onlyOpt && !isOpt) || (a.noOpt && isOpt);
                    const active = selectedAlgos.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        disabled={disabled}
                        className={`algo-chip ${active ? 'selected' : ''}`}
                        onClick={() =>
                          setSelectedAlgos((prev) =>
                            prev.includes(a.id) ? prev.filter((x) => x !== a.id) : [...prev, a.id]
                          )
                        }
                      >
                        {a.label} {inferencia?.recomendados.includes(a.id) && !disabled ? '★' : ''}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
                <button className="btn btn-primary" onClick={handleRun} disabled={selectedAlgos.length === 0}>
                  <Play size={16} /> Ejecutar Experimento ({selectedAlgos.length})
                </button>
              </div>
            </div>
          </section>
        )}

        {results && (
          <section className="card">
            <div className="card-header">
              <h2><Layers size={18} /> Módulo 5: Resultados Individuales y Trazabilidad</h2>
              <div className="btn-group">
                {Object.keys(results).map((key) => (
                  <button
                    key={key}
                    className={`algo-chip ${activeAlgoTab === key ? 'selected' : ''}`}
                    onClick={() => setActiveAlgoTab(key)}
                  >
                    {key}
                  </button>
                ))}
              </div>
            </div>

            {results[activeAlgoTab] && (() => {
              const cur = results[activeAlgoTab];
              return (
                <div>
                  <div className="metrics-row">
                    <div className="metric-card"><span>Estado</span><strong style={{ color: cur.found ? '#10b981' : '#ef4444' }}>{cur.found ? 'Éxito' : 'Sin camino'}</strong></div>
                    <div className="metric-card"><span>Costo / Valor Obj.</span><strong>{cur.found ? cur.cost : 'N/A'}</strong></div>
                    <div className="metric-card"><span>Pasos / Gen.</span><strong>{cur.stepsCount}</strong></div>
                    <div className="metric-card"><span>Expandidos / Eval.</span><strong>{cur.expandedCount}</strong></div>
                    <div className="metric-card"><span>Tiempo</span><strong>{cur.timeMs} ms</strong></div>
                  </div>

                  <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                    <VisualizadorSolucion problemInfo={validation} algoResult={cur} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#a5b4fc', marginBottom: '0.4rem' }}>Ruta Objetivo / Mejor Solución:</strong>
                        <div>
                          {cur.found
                            ? cur.path.map((n, i) => <span key={i} className="path-badge">{validation.type === 'laberinto' ? `(${n})` : n}</span>)
                            : 'Sin camino encontrado'}
                        </div>
                      </div>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#fcd34d', marginBottom: '0.4rem' }}>Secuencia de Expansión / Estados:</strong>
                        <p style={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>
                          {cur.expandedOrder.map((n) => (validation.type === 'laberinto' ? `(${n})` : n)).join(' → ')}
                        </p>
                      </div>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Condición de Terminación:</strong>
                        <p style={{ fontSize: '0.85rem' }}>{cur.termination}</p>
                      </div>
                    </div>
                  </div>

                  <h4 style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: '#94a3b8' }}>
                    Tabla de Iteraciones ({cur.name})
                  </h4>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>{cur.columns.map((c, i) => <th key={i}>{c}</th>)}</tr>
                      </thead>
                      <tbody>
                        {cur.trace.map((row, rIdx) => (
                          <tr key={rIdx}>{row.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}</tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {results && conclusionAutomatica && (
          <section className="card">
            <div className="card-header">
              <h2><Award size={18} /> Módulo 6: Tabla Comparativa y Conclusión Automática</h2>
            </div>

            <div className="table-wrapper" style={{ marginBottom: '1.25rem' }}>
              <table>
                <thead>
                  <tr>
                    <th>Algoritmo</th>
                    <th>Éxito</th>
                    <th>Costo / Valor</th>
                    <th>Pasos / Gen.</th>
                    <th>Expandidos / Eval.</th>
                    <th>Tiempo (ms)</th>
                    <th>Solución</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(results).map((r) => (
                    <tr key={r.name}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.found ? 'Sí' : 'No'}</td>
                      <td>{r.found ? r.cost : '-'}</td>
                      <td>{r.found ? r.stepsCount : '-'}</td>
                      <td>{r.expandedCount}</td>
                      <td>{r.timeMs}</td>
                      <td>{r.found ? r.path.join(' → ') : 'Sin camino'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="inference-box" style={{ marginBottom: 0 }}>
              <strong style={{ fontSize: '0.9rem', color: '#a5b4fc', display: 'block', marginBottom: '0.4rem' }}>
                Conclusión Basada en Evidencia
              </strong>
              <p><strong>Criterio prioritario:</strong> {conclusionAutomatica.criterio}</p>
              <p><strong>Algoritmo favorecido:</strong> <span style={{ color: '#34d399', fontWeight: 'bold' }}>{conclusionAutomatica.ganador}</span> ({conclusionAutomatica.metricas})</p>
              <p><strong>Justificación:</strong> {conclusionAutomatica.justificacion}</p>
              <p style={{ color: '#94a3b8', marginTop: '0.35rem' }}><strong>Limitaciones:</strong> {conclusionAutomatica.limitaciones}</p>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
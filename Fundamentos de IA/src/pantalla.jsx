import React, { useState, useMemo } from 'react';
import {
  Upload, CheckCircle2, AlertTriangle, Play, RotateCcw,
  Cpu, GitBranch, BarChart3, FileJson, HelpCircle,
  Layers, Activity, Award, Info, ShieldCheck, ArrowRight
} from 'lucide-react';
import './estilos.css';

const MODULOS = [
  { num: 1, title: '1. Carga JSON', icon: Upload },
  { num: 2, title: '2. Validación', icon: ShieldCheck },
  { num: 3, title: '3. Preguntas', icon: HelpCircle },
  { num: 4, title: '4. Inferencia', icon: GitBranch },
  { num: 5, title: '5. Ejecución y Trazas', icon: Activity },
  { num: 6, title: '6. Comparación', icon: BarChart3 }
];

const EXPERIMENTOS_MANUAL = [
  {
    id: 'exp_no_informada',
    titulo: 'Experimento 1: Búsqueda sin heurística (BFS, DFS, UCS)',
    pregunta: '¿Qué diferencia existe entre minimizar pasos frente a minimizar costo acumulado g(n)?',
    hipotesis: 'BFS minimiza pasos con costo unitario; UCS minimiza costo acumulado g(n); DFS varía según el orden de expansión.',
    metricas: 'Costo total g(n), longitud de camino, nodos expandidos y tiempo (ms).',
    algoritmos: ['BFS', 'DFS', 'UCS']
  },
  {
    id: 'exp_heuristica',
    titulo: 'Experimento 2: Búsqueda con heurística h(n) (A*, Greedy, UCS)',
    pregunta: '¿Reduce h(n) los nodos expandidos conservando el costo óptimo?',
    hipotesis: 'A* mantiene el costo óptimo expandiendo menos nodos con f(n)=g(n)+h(n); Greedy prioriza h(n) sin garantizar optimalidad.',
    metricas: 'Nodos expandidos, costo total g(n), longitud y éxito bajo misma heurística.',
    algoritmos: ['A*', 'UCS', 'Greedy']
  },
  {
    id: 'exp_optimizacion',
    titulo: 'Experimento 3: Optimización local y evolutiva (Hill Climbing / Genético)',
    pregunta: '¿Cómo influyen laterales, reinicios y población en la solución encontrada?',
    hipotesis: 'Hill Climbing puede detenerse en óptimos locales o mesetas; los reinicios o el Algoritmo Genético amplían la exploración.',
    metricas: 'Valor objetivo (fitness), evaluaciones acumuladas, iteraciones/generaciones y terminación.',
    algoritmos: ['Hill Climbing', 'Algoritmo Genético']
  }
];

function VisualizadorSolucion({ problemInfo, algoResult, isUndirected }) {
  if (!problemInfo || !algoResult) return null;

  const { type, nodes = [], adj = {}, grid = [], valoresObjetivo = [] } = problemInfo;
  const { path = [], expandedOrder = [], found = false } = algoResult;

  if (type === 'optimizacion') {
    const maxVal = Math.max(...valoresObjetivo, 1);
    return (
      <div className="visual-container">
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px', paddingTop: '1rem' }}>
          {valoresObjetivo.map((val, idx) => {
            const xVal = nodes[idx] ?? idx;
            const isSelected = path.includes(`x=${xVal}`) || path.includes(String(xVal));
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                <small style={{ fontSize: '0.7rem', color: isSelected ? '#10b981' : '#94a3b8' }}>{val}</small>
                <div
                  style={{
                    width: '24px',
                    height: `${Math.max((val / maxVal) * 110, 8)}px`,
                    background: isSelected ? '#10b981' : '#6366f1',
                    borderRadius: '4px 4px 0 0'
                  }}
                />
                <small style={{ fontSize: '0.7rem', color: '#cbd5e1' }}>x={xVal}</small>
              </div>
            );
          })}
        </div>
        <small style={{ color: '#94a3b8', marginTop: '0.75rem' }}>
          Representación del paisaje discreto.
        </small>
      </div>
    );
  }

  if (type === 'laberinto' && grid.length > 0) {
    const start = path[0];
    const goal = path[path.length - 1];
    return (
      <div className="visual-container">
        {!found && (
          <div style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            Sin camino
          </div>
        )}
        <div className="maze-grid" style={{ gridTemplateColumns: `repeat(${grid[0].length}, 1fr)` }}>
          {grid.map((row, r) =>
            row.map((cell, c) => {
              const coord = `${r},${c}`;
              const expIdx = expandedOrder.indexOf(coord);
              let cls = 'maze-cell';
              if (cell === 1) cls += ' wall';
              else if (found && coord === start) cls += ' start';
              else if (found && coord === goal) cls += ' goal';
              else if (found && path.includes(coord)) cls += ' path';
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
          <span className="legend-item"><i className="dot" style={{ background: '#f59e0b' }}></i> Expandido</span>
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
    if (!found) return false;
    for (let i = 0; i < path.length - 1; i++) {
      if (path[i] === u && path[i + 1] === v) return true;
      if (isUndirected && path[i] === v && path[i + 1] === u) return true;
    }
    return false;
  };

  return (
    <div className="visual-container">
      {!found && (
        <div style={{ color: '#ef4444', fontWeight: 'bold', marginBottom: '0.4rem' }}>
          Sin camino
        </div>
      )}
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
                  markerEnd={isUndirected ? undefined : (active ? 'url(#arrow-active)' : 'url(#arrow)')}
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
          if (!coords[n]) return null;
          const isStart = found && path[0] === n;
          const isGoal = found && path[path.length - 1] === n;
          const inPath = found && path.includes(n);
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
  const [rawJsonText, setRawJsonText] = useState('');
  const [parsedJson, setParsedJson] = useState(null);
  const [validation, setValidation] = useState(null);

  const [startNode, setStartNode] = useState('');
  const [goalNode, setGoalNode] = useState('');
  const [goalType, setGoalType] = useState('costo_minimo');
  const [isUndirected, setIsUndirected] = useState(false);
  const [useHeuristicSearch, setUseHeuristicSearch] = useState(false);
  const [mazeAllowDiagonal, setMazeAllowDiagonal] = useState(false);
  const [mazeStepCost, setMazeStepCost] = useState(1);

  const [hcDirection, setHcDirection] = useState('minimizar');
  const [hcAllowLateral, setHcAllowLateral] = useState(true);
  const [hcMaxSteps, setHcMaxSteps] = useState(15);
  const [hcRestarts, setHcRestarts] = useState(1);

  const [gaDirection, setGaDirection] = useState('maximizar');
  const [gaPopSize, setGaPopSize] = useState(8);
  const [gaGenerations, setGaGenerations] = useState(10);
  const [gaMutationRate, setGaMutationRate] = useState(0.2);

  const [selectedExpId, setSelectedExpId] = useState('exp_no_informada');
  const [selectedAlgos, setSelectedAlgos] = useState([]);

  const [results, setResults] = useState(null);
  const [conclusionData, setConclusionData] = useState(null);
  const [activeAlgoTab, setActiveAlgoTab] = useState('');

  const handleReset = () => {
    setActiveStep(1);
    setFileName('');
    setRawJsonText('');
    setParsedJson(null);
    setValidation(null);
    setSelectedAlgos([]);
    setResults(null);
    setConclusionData(null);
    setActiveAlgoTab('');
  };

  const prepararEstructuraDesdeJSON = (data) => {
    if (data?.tipo === 'optimizacion' && Array.isArray(data.valores_objetivo)) {
      const min = data.dominio?.min ?? 0;
      const paso = data.dominio?.paso ?? 1;
      const nodes = data.valores_objetivo.map((_, idx) => String(min + idx * paso));
      setStartNode(nodes[0] || '0');
      setGoalNode('');
      setSelectedExpId('exp_optimizacion');
      setSelectedAlgos(['Hill Climbing', 'Algoritmo Genético']);
      return {
        valid: true,
        type: 'optimizacion',
        label: 'Optimización Discreta',
        nodes,
        valoresObjetivo: data.valores_objetivo,
        hasCosts: true,
        hasHeuristic: false,
        isAmbiguousDir: false,
        heuristicNote: 'Definida en Python según esquema de optimización'
      };
    }

    if (data && Array.isArray(data.laberinto) && Array.isArray(data.laberinto[0])) {
      const libres = [];
      data.laberinto.forEach((row, r) => {
        row.forEach((cell, c) => {
          if (cell === 0) libres.push(`${r},${c}`);
        });
      });
      setStartNode(libres[0] || '0,0');
      setGoalNode(libres[libres.length - 1] || '0,0');
      setSelectedExpId('exp_no_informada');
      setSelectedAlgos(['BFS', 'DFS']);
      return {
        valid: true,
        type: 'laberinto',
        label: `Laberinto (${data.laberinto.length}x${data.laberinto[0].length})`,
        grid: data.laberinto,
        nodes: libres,
        adj: {},
        hasCosts: false,
        hasHeuristic: true,
        isAmbiguousDir: false,
        heuristicNote: 'Heurística disponible para búsqueda informada'
      };
    }

    const grafoObj = data?.grafo && typeof data.grafo === 'object' ? data.grafo : data;
    if (grafoObj && typeof grafoObj === 'object' && !Array.isArray(grafoObj)) {
      const nodes = Object.keys(grafoObj);
      const hasHeuristic = Boolean(data?.heuristica && typeof data.heuristica === 'object');
      setStartNode(nodes[0] || '');
      setGoalNode(nodes[nodes.length - 1] || '');
      setUseHeuristicSearch(hasHeuristic);
      setSelectedExpId(hasHeuristic ? 'exp_heuristica' : 'exp_no_informada');
      setSelectedAlgos(hasHeuristic ? ['A*', 'UCS', 'Greedy'] : ['BFS', 'DFS', 'UCS']);
      return {
        valid: true,
        type: 'grafo',
        label: hasHeuristic ? 'Grafo con Heurística' : 'Grafo / Estructura en JSON',
        nodes,
        adj: {},
        hasCosts: true,
        hasHeuristic,
        isAmbiguousDir: true,
        heuristicNote: hasHeuristic ? 'Contiene bloque heuristica' : 'Sin bloque heuristica en JSON'
      };
    }

    return {
      valid: false,
      error: 'JSON sin estructura válida reconocida.'
    };
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = ev.target.result;
      setFileName(file.name);
      setRawJsonText(text);
      setResults(null);
      setConclusionData(null);

      try {
        const json = JSON.parse(text);
        setParsedJson(json);
        setValidation(prepararEstructuraDesdeJSON(json));
        setActiveStep(2);
      } catch (err) {
        setParsedJson(null);
        setValidation({ valid: false, error: `JSON mal formado: ${err.message}` });
        setActiveStep(2);
      }
    };
    reader.readAsText(file);
  };

  const expActual = useMemo(
    () => EXPERIMENTOS_MANUAL.find((x) => x.id === selectedExpId) || EXPERIMENTOS_MANUAL[0],
    [selectedExpId]
  );

  // Punto de enlace listo para conectar con tu carpeta de Python dentro del proyecto
  const handleEjecutarConPython = async () => {
    if (!parsedJson || selectedAlgos.length === 0) return;

    const payload = {
      archivo: fileName,
      datos: parsedJson,
      experimento: expActual.id,
      configuracion: {
        inicio: startNode,
        objetivo: goalNode,
        criterio: goalType,
        no_dirigido: isUndirected,
        usar_heuristica: useHeuristicSearch,
        laberinto: {
          permitir_diagonales: mazeAllowDiagonal,
          costo_movimiento: mazeStepCost
        },
        hill_climbing: {
          direccion: hcDirection,
          permitir_laterales: hcAllowLateral,
          max_pasos: hcMaxSteps,
          reinicios: hcRestarts
        },
        algoritmo_genetico: {
          direccion: gaDirection,
          poblacion: gaPopSize,
          generaciones: gaGenerations,
          mutacion: gaMutationRate
        },
        algoritmos: selectedAlgos
      }
    };

    // Aquí conectas tu puente hacia la carpeta de Python del proyecto
    // y guardas el diccionario por algoritmo en `setResults(...)` y la conclusión en `setConclusionData(...)`
    console.log('Configuración lista para enviar a Python:', payload);
    setActiveStep(5);
  };

  const listaAlgoritmos = [
    { id: 'BFS', label: 'BFS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'DFS', label: 'DFS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'UCS', label: 'UCS', reqH: false, onlyOpt: false, noOpt: true },
    { id: 'Greedy', label: 'Greedy Best-First', reqH: true, onlyOpt: false, noOpt: true },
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
            <p>Interfaz Gráfica · Carpeta de Algoritmos en Python</p>
          </div>
        </div>
        <button className="btn" onClick={handleReset}>
          <RotateCcw size={15} /> Reiniciar Proceso
        </button>
      </header>

      <main className="container">
        <nav className="stepper">
          {MODULOS.map((m) => {
            const Icon = m.icon;
            const disabled =
              (m.num === 2 && !fileName) ||
              ((m.num === 3 || m.num === 4) && !validation?.valid) ||
              ((m.num === 5 || m.num === 6) && !results);
            return (
              <button
                key={m.num}
                className={`step-btn ${activeStep === m.num ? 'active' : ''}`}
                disabled={disabled}
                onClick={() => setActiveStep(m.num)}
              >
                <Icon size={15} /> {m.title}
              </button>
            );
          })}
        </nav>

        {activeStep === 1 && (
          <section className="card">
            <div className="card-header">
              <h2><Upload size={18} /> Módulo 1: Carga de Datos (.json)</h2>
            </div>

            <div className="grid-2">
              <label className="dropzone">
                <FileJson size={36} color="#6366f1" />
                <strong>Sube tu archivo .json</strong>
                <small style={{ color: '#94a3b8' }}>
                  Grafos, árboles, laberintos o esquemas de optimización.
                </small>
                <input type="file" accept=".json" onChange={handleFileUpload} />
              </label>

              <div className="status-box">
                {!fileName ? (
                  <div style={{ textAlign: 'center', color: '#94a3b8' }}>
                    <Info size={26} style={{ marginBottom: '0.4rem' }} />
                    <p>Selecciona un archivo <code>.json</code> para comenzar.</p>
                  </div>
                ) : (
                  <div>
                    <strong>Archivo recibido: {fileName}</strong>
                    <pre style={{ marginTop: '0.5rem', maxHeight: '160px', overflow: 'auto', fontSize: '0.78rem', background: '#0b1120', padding: '0.6rem', borderRadius: '6px' }}>
                      {rawJsonText}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          </section>
        )}

        {activeStep === 2 && validation && (
          <section className="card">
            <div className="card-header">
              <h2><ShieldCheck size={18} /> Módulo 2: Resumen de Validación</h2>
              <label className="btn" style={{ cursor: 'pointer' }}>
                <Upload size={14} /> Cambiar archivo .json
                <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>

            {!validation.valid ? (
              <div className="alert-error">
                <strong><AlertTriangle size={16} /> Error en {fileName}</strong>
                <p style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>{validation.error}</p>
              </div>
            ) : (
              <div>
                <div className="alert-success">
                  <strong><CheckCircle2 size={16} /> Archivo cargado: {fileName}</strong>
                  <div className="info-grid">
                    <div className="info-pill"><span>Tipo</span>{validation.label}</div>
                    <div className="info-pill"><span>Elementos</span>{validation.nodes?.length ?? 0}</div>
                    <div className="info-pill" style={{ gridColumn: 'span 2' }}>
                      <span>Heurística / Dominio</span>{validation.heuristicNote}
                    </div>
                  </div>
                </div>

                <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
                  <button className="btn btn-primary" onClick={() => setActiveStep(3)}>
                    Continuar a Preguntas <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            )}
          </section>
        )}

        {activeStep === 3 && validation?.valid && (
          <section className="card">
            <div className="card-header">
              <h2><HelpCircle size={18} /> Módulo 3: Preguntas Contextuales</h2>
            </div>

            {validation.type === 'grafo' && validation.isAmbiguousDir && (
              <div className="form-group">
                <label>Interpretación de dirección del grafo</label>
                <select value={isUndirected ? 'no_dirigido' : 'dirigido'} onChange={(e) => setIsUndirected(e.target.value === 'no_dirigido')}>
                  <option value="dirigido">Dirigido</option>
                  <option value="no_dirigido">No dirigido</option>
                </select>
              </div>
            )}

            {validation.type === 'laberinto' && (
              <div className="grid-2" style={{ marginBottom: '0.75rem' }}>
                <div className="form-group">
                  <label>Movimientos autorizados</label>
                  <select value={mazeAllowDiagonal ? '8' : '4'} onChange={(e) => setMazeAllowDiagonal(e.target.value === '8')}>
                    <option value="4">4 direcciones</option>
                    <option value="8">8 direcciones</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Costo por movimiento</label>
                  <input type="number" min="1" value={mazeStepCost} onChange={(e) => setMazeStepCost(Number(e.target.value))} />
                </div>
              </div>
            )}

            {validation.type !== 'optimizacion' ? (
              <>
                <div className="grid-2">
                  <div className="form-group">
                    <label>{validation.type === 'laberinto' ? 'Inicio (fila, columna)' : 'Nodo inicial'}</label>
                    <select value={startNode} onChange={(e) => setStartNode(e.target.value)}>
                      {(validation.nodes || []).map((n) => (
                        <option key={n} value={n}>{validation.type === 'laberinto' ? `(${n})` : n}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{validation.type === 'laberinto' ? 'Destino (fila, columna)' : 'Nodo objetivo'}</label>
                    <select value={goalNode} onChange={(e) => setGoalNode(e.target.value)}>
                      {(validation.nodes || []).map((n) => (
                        <option key={n} value={n}>{validation.type === 'laberinto' ? `(${n})` : n}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>Criterio del problema</label>
                  <select value={goalType} onChange={(e) => setGoalType(e.target.value)}>
                    <option value="pasos_minimos">Menor número de pasos</option>
                    <option value="costo_minimo">Menor costo acumulado g(n)</option>
                    <option value="optimizacion_local">Optimización local (Hill Climbing)</option>
                  </select>
                </div>

                {validation.hasHeuristic && goalType !== 'optimizacion_local' && (
                  <div className="form-group">
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <input
                        type="checkbox"
                        checked={useHeuristicSearch}
                        onChange={(e) => setUseHeuristicSearch(e.target.checked)}
                      />
                      Usar heurística h(n) para búsqueda informada
                    </label>
                  </div>
                )}
              </>
            ) : (
              <div className="form-group">
                <label>Estado inicial (x)</label>
                <select value={startNode} onChange={(e) => setStartNode(e.target.value)}>
                  {(validation.nodes || []).map((n) => (
                    <option key={n} value={n}>x = {n}</option>
                  ))}
                </select>
              </div>
            )}

            {(goalType === 'optimizacion_local' || validation.type === 'optimizacion' || selectedAlgos.includes('Hill Climbing')) && (
              <div style={{ padding: '0.85rem', background: '#0b1120', borderRadius: '8px', border: '1px solid #334155', marginBottom: '0.75rem' }}>
                <strong style={{ fontSize: '0.82rem', color: '#fbbf24', display: 'block', marginBottom: '0.5rem' }}>
                  Parámetros de Hill Climbing
                </strong>
                <div className="grid-2" style={{ gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Sentido</label>
                    <select value={hcDirection} onChange={(e) => setHcDirection(e.target.value)}>
                      <option value="minimizar">Minimizar</option>
                      <option value="maximizar">Maximizar</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Reinicios</label>
                    <input type="number" min="0" max="20" value={hcRestarts} onChange={(e) => setHcRestarts(Number(e.target.value))} />
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.78rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input type="checkbox" checked={hcAllowLateral} onChange={(e) => setHcAllowLateral(e.target.checked)} />
                    Permitir laterales
                  </label>
                  <span>
                    Máx. pasos: <input type="number" style={{ width: '60px' }} value={hcMaxSteps} onChange={(e) => setHcMaxSteps(Number(e.target.value))} />
                  </span>
                </div>
              </div>
            )}

            {validation.type === 'optimizacion' && (
              <div style={{ padding: '0.85rem', background: '#0b1120', borderRadius: '8px', border: '1px solid #334155' }}>
                <strong style={{ fontSize: '0.82rem', color: '#34d399', display: 'block', marginBottom: '0.5rem' }}>
                  Parámetros de Algoritmo Genético
                </strong>
                <div className="grid-2" style={{ gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Objetivo</label>
                    <select value={gaDirection} onChange={(e) => setGaDirection(e.target.value)}>
                      <option value="maximizar">Maximizar fitness</option>
                      <option value="minimizar">Minimizar fitness</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.75rem', color: '#94a3b8' }}>Población / Gen. / Mutación</label>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <input type="number" min="4" max="100" value={gaPopSize} onChange={(e) => setGaPopSize(Number(e.target.value))} title="Población" />
                      <input type="number" min="1" max="100" value={gaGenerations} onChange={(e) => setGaGenerations(Number(e.target.value))} title="Generaciones" />
                      <input type="number" step="0.05" min="0" max="1" value={gaMutationRate} onChange={(e) => setGaMutationRate(Number(e.target.value))} title="Mutación" />
                    </div>
                  </div>
                </div>
              </div>
            )}

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={() => setActiveStep(4)}>
                Continuar a Inferencia <ArrowRight size={15} />
              </button>
            </div>
          </section>
        )}

        {activeStep === 4 && validation?.valid && (
          <section className="card">
            <div className="card-header">
              <h2><GitBranch size={18} /> Módulo 4: Experimento y Algoritmos</h2>
            </div>

            <div className="form-group">
              <label>Experimento</label>
              <select value={selectedExpId} onChange={(e) => setSelectedExpId(e.target.value)}>
                {EXPERIMENTOS_MANUAL.map((exp) => (
                  <option key={exp.id} value={exp.id}>{exp.titulo}</option>
                ))}
              </select>
            </div>

            <div className="inference-box" style={{ marginBottom: '1rem' }}>
              <p><strong>Pregunta:</strong> {expActual.pregunta}</p>
              <p style={{ marginTop: '0.35rem' }}><strong>Hipótesis:</strong> {expActual.hipotesis}</p>
              <p style={{ marginTop: '0.35rem' }}><strong>Métricas:</strong> {expActual.metricas}</p>
            </div>

            <label style={{ display: 'block', fontSize: '0.82rem', color: '#94a3b8', marginBottom: '0.5rem' }}>
              Algoritmos seleccionados:
            </label>
            <div className="btn-group" style={{ flexWrap: 'wrap' }}>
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
                    {a.label}
                  </button>
                );
              })}
            </div>

            <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
              <button className="btn btn-primary" onClick={handleEjecutarConPython} disabled={selectedAlgos.length === 0}>
                <Play size={16} /> Ejecutar ({selectedAlgos.length})
              </button>
            </div>
          </section>
        )}

        {activeStep === 5 && results && (
          <section className="card">
            <div className="card-header">
              <h2><Layers size={18} /> Módulo 5: Resultados y Trazabilidad</h2>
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
                    <div className="metric-card"><span>Costo / Valor</span><strong>{cur.found ? cur.cost : 'N/A'}</strong></div>
                    <div className="metric-card"><span>Pasos / Gen.</span><strong>{cur.stepsCount ?? 0}</strong></div>
                    <div className="metric-card"><span>Expandidos / Eval.</span><strong>{cur.expandedCount ?? 0}</strong></div>
                    <div className="metric-card"><span>Tiempo</span><strong>{cur.timeMs ?? 0} ms</strong></div>
                  </div>

                  <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                    <VisualizadorSolucion problemInfo={validation} algoResult={cur} isUndirected={isUndirected} />
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#a5b4fc', marginBottom: '0.4rem' }}>Ruta / Solución:</strong>
                        <div>
                          {cur.found && (cur.path || []).length > 0
                            ? cur.path.map((n, i) => <span key={i} className="path-badge">{n}</span>)
                            : 'Sin camino'}
                        </div>
                      </div>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#fcd34d', marginBottom: '0.4rem' }}>Secuencia de Búsqueda / Estados:</strong>
                        <p style={{ fontSize: '0.82rem', fontFamily: 'monospace' }}>
                          {(cur.expandedOrder || []).join(' → ') || 'Ninguno'}
                        </p>
                      </div>
                      <div className="status-box">
                        <strong style={{ fontSize: '0.82rem', color: '#94a3b8' }}>Condición de Terminación:</strong>
                        <p style={{ fontSize: '0.85rem' }}>{cur.termination || '-'}</p>
                      </div>
                    </div>
                  </div>

                  <h4 style={{ fontSize: '0.85rem', marginBottom: '0.5rem', color: '#94a3b8' }}>
                    Tabla de Iteraciones ({cur.name || activeAlgoTab})
                  </h4>
                  <div className="table-wrapper">
                    <table>
                      <thead>
                        <tr>
                          {(cur.columns || []).map((col, i) => (
                            <th key={i}>{col}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {(cur.trace || []).map((row, rIdx) => (
                          <tr key={rIdx}>
                            {(Array.isArray(row) ? row : Object.values(row)).map((cell, cIdx) => (
                              <td key={cIdx}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <div style={{ marginTop: '1.25rem', textAlign: 'right' }}>
                    <button className="btn btn-primary" onClick={() => setActiveStep(6)}>
                      Ver Comparación <ArrowRight size={15} />
                    </button>
                  </div>
                </div>
              );
            })()}
          </section>
        )}

        {activeStep === 6 && results && (
          <section className="card">
            <div className="card-header">
              <h2><Award size={18} /> Módulo 6: Comparación de Resultados</h2>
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
                    <th>Terminación</th>
                  </tr>
                </thead>
                <tbody>
                  {Object.values(results).map((r) => (
                    <tr key={r.name}>
                      <td><strong>{r.name}</strong></td>
                      <td>{r.found ? 'Sí' : 'No'}</td>
                      <td>{r.found ? r.cost : 'N/A'}</td>
                      <td>{r.stepsCount ?? 0}</td>
                      <td>{r.expandedCount ?? 0}</td>
                      <td>{r.timeMs ?? 0}</td>
                      <td>{r.termination || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {conclusionData && (
              <div className="inference-box">
                <p><strong>Criterio prioritario:</strong> {conclusionData.criterio}</p>
                <p style={{ marginTop: '0.35rem' }}><strong>Resultados medidos:</strong> {conclusionData.resultadosMedidos}</p>
                <p style={{ marginTop: '0.35rem' }}><strong>Algoritmo favorecido:</strong> {conclusionData.favorecido}</p>
                <p style={{ marginTop: '0.35rem' }}><strong>Justificación:</strong> {conclusionData.justificacion}</p>
                <p style={{ marginTop: '0.35rem', color: '#94a3b8' }}><strong>Limitaciones:</strong> {conclusionData.limitaciones}</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
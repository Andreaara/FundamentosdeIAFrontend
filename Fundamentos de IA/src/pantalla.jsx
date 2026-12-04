import React, { useState } from 'react';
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

const API = 'http://127.0.0.1:8000';
const NOMBRES = {
  bfs: 'BFS', dfs: 'DFS', ucs: 'UCS', greedy: 'Greedy Best-First', astar: 'A*',
  hc: 'Hill Climbing', hc_simple: 'Hill Climbing simple', ga: 'Algoritmo Genético'
};
const PARAMS_BASE = { gaPopSize: 8, gaGenerations: 10, gaMutationRate: 0.1, hcMaxLateral: 4, seed: 42 };
const CRITERIOS = ['costo', 'pasos', 'expansiones', 'tiempo', 'memoria', 'valor'];

async function api(ruta, cuerpo) {
  let res;
  try {
    res = await fetch(API + ruta, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(cuerpo)
    });
  } catch {
    throw new Error('No hay conexión con Python. ¿Está encendido el servidor (uvicorn)?');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(typeof data.detail === 'string' ? data.detail : JSON.stringify(data.detail ?? res.status));
  }
  return data;
}

function texto(v) {
  if (v === null || v === undefined || v === '') return '-';
  if (typeof v === 'boolean') return v ? 'Sí' : 'No';
  if (typeof v === 'number') return Number.isInteger(v) ? v : Number(v.toFixed(4));
  if (Array.isArray(v)) return v.length ? v.map(texto).join(' | ') : '-';
  if (typeof v === 'object') return Object.entries(v).map(([k, x]) => `${k}: ${texto(x)}`).join(', ');
  return v;
}

function Tabla({ filas }) {
  if (!filas?.length) return null;
  const columnas = [...new Set(filas.flatMap((f) => Object.keys(f)))];
  return (
      <div className="table-wrapper" style={{ marginBottom: '1.25rem', maxHeight: '380px', overflow: 'auto' }}>
        <table>
          <thead><tr>{columnas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
          {filas.map((f, i) => (
              <tr key={i}>{columnas.map((c) => <td key={c}>{c === 'algoritmo' ? NOMBRES[f[c]] : texto(f[c])}</td>)}</tr>
          ))}
          </tbody>
        </table>
      </div>
  );
}

function Convergencia({ series }) {
  const entradas = Object.entries(series);
  const todos = entradas.flatMap(([, v]) => v).filter((v) => v !== null);
  if (!todos.length) return null;
  const min = Math.min(...todos), rango = Math.max(...todos) - min || 1;
  const largo = Math.max(...entradas.map(([, v]) => v.length));
  const colores = ['#6366f1', '#f59e0b', '#10b981'];
  const x = (i) => 30 + (i * 370) / Math.max(largo - 1, 1);
  const y = (v) => 130 - ((v - min) * 110) / rango;
  return (
      <div className="status-box" style={{ marginBottom: '1rem' }}>
        <strong>Convergencia (mejor valor por iteración)</strong>
        <svg viewBox="0 0 420 150" width="100%" style={{ maxWidth: '520px' }}>
          <text x="2" y="24" fill="#94a3b8" fontSize="10">{texto(min + rango)}</text>
          <text x="2" y="133" fill="#94a3b8" fontSize="10">{texto(min)}</text>
          {entradas.map(([nombre, valores], k) => (
              <g key={nombre}>
                <polyline fill="none" stroke={colores[k % 3]} strokeWidth="2"
                          points={valores.map((v, i) => (v === null ? '' : `${x(i)},${y(v)}`)).join(' ')} />
                {valores.map((v, i) => v !== null && <circle key={i} cx={x(i)} cy={y(v)} r="3" fill={colores[k % 3]} />)}
                <text x={40 + k * 140} y="147" fill={colores[k % 3]} fontSize="10">{NOMBRES[nombre]}</text>
              </g>
          ))}
        </svg>
      </div>
  );
}

function Barras({ titulo, datos }) {
  const max = Math.max(...Object.values(datos).map(Math.abs), 0) || 1;
  return (
      <div className="status-box">
        <strong>{titulo}</strong>
        {Object.entries(datos).map(([a, v]) => (
            <div key={a} style={{ marginTop: '0.4rem', fontSize: '0.78rem' }}>
              <span>{NOMBRES[a]}: {texto(v)}</span>
              <div style={{ height: '8px', width: `${(Math.abs(v) / max) * 100}%`, background: '#6366f1', borderRadius: '4px' }} />
            </div>
        ))}
      </div>
  );
}

function VisualizadorSolucion({ info, res, inicio, objetivo }) {
  if (info.tipo === 'optimizacion') {
    const max = Math.max(...info.valores.map(Math.abs), 1);
    return (
        <div className="visual-container">
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '160px', overflowX: 'auto' }}>
            {info.valores.map((val, i) => {
              const elegido = info.dominio[i] === res.mejorSolucion;
              return (
                  <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                    <small>{val}</small>
                    <div style={{ width: '24px', height: `${Math.max((Math.abs(val) / max) * 100, 6)}px`, background: elegido ? '#10b981' : '#6366f1' }} />
                    <small>x={info.dominio[i]}</small>
                  </div>
              );
            })}
          </div>
          <small>En verde: mejor solución encontrada.</small>
        </div>
    );
  }

  const ruta = res.ruta || [];
  const orden = res.ordenBusqueda || [];
  const sinCamino = !res.exito && <div style={{ color: '#ef4444', fontWeight: 'bold' }}>Sin camino</div>;
  const color = (n) => {
    if (n === inicio) return '#10b981';
    if (n === objetivo) return '#ef4444';
    if (ruta.includes(n)) return '#6366f1';
    if (orden.includes(n)) return '#b45309';
    return '#1e293b';
  };

  if (info.tipo === 'laberinto') {
    return (
        <div className="visual-container">
          {sinCamino}
          <div className="maze-grid" style={{ gridTemplateColumns: `repeat(${info.matriz[0].length}, 1fr)` }}>
            {info.matriz.map((fila, r) => fila.map((celda, c) => {
              const id = `${r},${c}`;
              const i = orden.indexOf(id);
              return (
                  <div key={id} className={`maze-cell${celda === 1 ? ' wall' : ''}`}
                       style={celda === 0 ? { background: color(id) } : undefined}>
                    <span>{celda === 1 ? 'Muro' : `(${id})`}</span>
                    {i !== -1 && <small>#{i + 1}</small>}
                  </div>
              );
            }))}
          </div>
          <small>Verde: inicio · Rojo: objetivo · Morado: ruta · Naranja: explorado</small>
        </div>
    );
  }

  const R = Math.max(110, info.nodos.length * 11);
  const lado = 2 * R + 70;
  const pos = {};
  info.nodos.forEach((n, i) => {
    const a = (2 * Math.PI * i) / info.nodos.length - Math.PI / 2;
    pos[n] = { x: lado / 2 + R * Math.cos(a), y: lado / 2 + R * Math.sin(a) };
  });
  const enRuta = (u, v) => ruta.some((n, i) => (n === u && ruta[i + 1] === v) || (info.noDirigido && n === v && ruta[i + 1] === u));

  return (
      <div className="visual-container">
        {sinCamino}
        <svg viewBox={`0 0 ${lado} ${lado}`} width="100%" style={{ maxWidth: '480px' }}>
          <defs>
            {['#64748b', '#818cf8'].map((c, i) => (
                <marker key={c} id={`flecha${i}`} viewBox="0 0 10 10" refX="23" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 1 L 10 5 L 0 9 z" fill={c} />
                </marker>
            ))}
          </defs>
          {[...info.aristas].sort((a, b) => enRuta(a.de, a.a) - enRuta(b.de, b.a)).map(({ de, a, costo }) => {
            const activa = enRuta(de, a);
            return (
                <g key={`${de}>${a}`}>
                  <line x1={pos[de].x} y1={pos[de].y} x2={pos[a].x} y2={pos[a].y}
                        stroke={activa ? '#818cf8' : '#475569'} strokeWidth={activa ? 3 : 1.5}
                        markerEnd={info.noDirigido ? undefined : `url(#flecha${activa ? 1 : 0})`} />
                  <text x={pos[de].x * 0.6 + pos[a].x * 0.4} y={pos[de].y * 0.6 + pos[a].y * 0.4}
                        fill="#cbd5e1" fontSize="11" textAnchor="middle" stroke="#0b1120" strokeWidth="3" paintOrder="stroke">{costo}</text>
                </g>
            );
          })}
          {info.nodos.map((n) => (
              <g key={n}>
                <circle cx={pos[n].x} cy={pos[n].y} r="17" fill={color(n)} stroke="#94a3b8" strokeWidth="2" />
                <text x={pos[n].x} y={pos[n].y + 4} textAnchor="middle" fill="#fff" fontSize="12" fontWeight="bold">{n}</text>
                {orden.includes(n) && <text x={pos[n].x + 16} y={pos[n].y - 14} fill="#fbbf24" fontSize="11">#{orden.indexOf(n) + 1}</text>}
                {info.evaluacion?.[n] !== undefined && <text x={pos[n].x} y={pos[n].y + 30} textAnchor="middle" fill="#34d399" fontSize="10">f={info.evaluacion[n]}</text>}
                {info.heuristica?.[n] !== undefined && <text x={pos[n].x} y={pos[n].y - 22} textAnchor="middle" fill="#a5b4fc" fontSize="10">h={info.heuristica[n]}</text>}
              </g>
          ))}
        </svg>
        <small>Verde: inicio · Rojo: objetivo · Morado: ruta · Naranja: explorado · #: orden</small>
      </div>
  );
}

function CampoPregunta({ q, valor, onChange, info }) {
  const nodos = info?.nodos || [];
  if (q.id === 'start' || q.id === 'goal') {
    return (
        <select value={valor ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">{q.porDefecto === '' ? 'Sin objetivo' : 'Selecciona…'}</option>
          {nodos.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
    );
  }
  if (q.tipo === 'opcion') {
    return (
        <select value={valor ?? ''} onChange={(e) => onChange(e.target.value)}>
          <option value="">Selecciona…</option>
          {q.opciones.map((o) => <option key={o.valor ?? o} value={o.valor ?? o}>{o.texto ?? o}</option>)}
        </select>
    );
  }
  if (q.tipo === 'booleano') {
    return (
        <select value={valor === undefined ? '' : String(valor)} onChange={(e) => onChange(e.target.value === '' ? undefined : e.target.value === 'true')}>
          <option value="">Selecciona…</option>
          <option value="true">Sí</option>
          <option value="false">No</option>
        </select>
    );
  }
  if (q.tipo === 'numero') {
    return <input type="number" min="0" value={valor ?? ''} onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))} />;
  }
  if (q.tipo === 'costos') {
    return (
        <div className="grid-2">
          {Object.keys(q.porDefecto).map((mov) => (
              <label key={mov} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input type="checkbox" checked={valor?.[mov] !== undefined}
                       onChange={(e) => {
                         const nuevo = { ...valor };
                         if (e.target.checked) nuevo[mov] = 1; else delete nuevo[mov];
                         onChange(nuevo);
                       }} />
                {mov}
                <input type="number" min="0" style={{ width: '80px' }} disabled={valor?.[mov] === undefined}
                       value={valor?.[mov] ?? ''} onChange={(e) => onChange({ ...valor, [mov]: Number(e.target.value) })} />
              </label>
          ))}
        </div>
    );
  }
  return (
      <div className="grid-2">
        {nodos.map((n) => (
            <label key={n}>h({n})
              <input type="number" min="0" value={valor?.[n] ?? ''}
                     onChange={(e) => {
                       const nuevo = { ...valor };
                       if (e.target.value === '') delete nuevo[n]; else nuevo[n] = Number(e.target.value);
                       onChange(nuevo);
                     }} />
            </label>
        ))}
      </div>
  );
}

export default function App() {
  const [activeStep, setActiveStep] = useState(1);
  const [fileName, setFileName] = useState('');
  const [rawJsonText, setRawJsonText] = useState('');
  const [problema, setProblema] = useState(null);
  const [info, setInfo] = useState(null);
  const [respuestas, setRespuestas] = useState({});
  const [borrador, setBorrador] = useState({});
  const [consulta, setConsulta] = useState(null);
  const [expIdx, setExpIdx] = useState(0);
  const [selectedAlgos, setSelectedAlgos] = useState([]);
  const [params, setParams] = useState(PARAMS_BASE);
  const [criterio, setCriterio] = useState('costo');
  const [salida, setSalida] = useState(null);
  const [activeAlgoTab, setActiveAlgoTab] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);

  const handleReset = () => {
    setActiveStep(1); setFileName(''); setRawJsonText(''); setProblema(null); setInfo(null);
    setRespuestas({}); setBorrador({}); setConsulta(null); setSelectedAlgos([]);
    setParams(PARAMS_BASE); setSalida(null); setError('');
  };

  const intentar = async (accion) => {
    setError(''); setCargando(true);
    try { await accion(); } catch (e) { setError(e.message); }
    setCargando(false);
  };

  // Valida el archivo y pide al sistema experto lo que falte
  const consultar = async (datos, nuevas) => {
    const analisis = await api('/api/analizar', {
      problemInfo: datos, isUndirected: Boolean(nuevas.isUndirected), moveCosts: nuevas.moveCosts ?? null
    });
    const c = await api('/api/sistema-experto', { problemInfo: datos, respuestas: nuevas });
    setInfo({ ...analisis, noDirigido: Boolean(nuevas.isUndirected) || analisis.reciproco });
    setRespuestas(nuevas);
    setConsulta(c);
    setSalida(null);
    setBorrador(Object.fromEntries(c.preguntas.filter((q) => q.porDefecto !== null).map((q) => [q.id, q.porDefecto])));
    if (c.listo) {
      elegirExperimento(c, 0);
      setActiveStep(4);
    }
  };

  const elegirExperimento = (c, i) => {
    const exp = c.experimentos[i];
    setExpIdx(i);
    setSelectedAlgos(exp?.peticion.selectedAlgos ?? []);
    setCriterio(exp?.peticion.criterio ?? 'costo');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const contenido = ev.target.result;
      handleReset();
      setFileName(file.name);
      setRawJsonText(contenido);
      setActiveStep(2);
      intentar(async () => {
        let json;
        try { json = JSON.parse(contenido); } catch (err) { throw new Error(`JSON mal formado: ${err.message}`); }
        await consultar(json, {});
        setProblema(json);
        setActiveStep(2);
      });
    };
    reader.readAsText(file);
  };

  const responder = () => intentar(() => {
    const faltan = consulta.preguntas.filter((q) => {
      const v = borrador[q.id];
      if (q.id === 'goal' && q.porDefecto === '') return false;
      if (q.tipo === 'tabla') return Object.keys(v ?? {}).length < info.nodos.length;
      return v === undefined || v === '';
    });
    if (faltan.length) throw new Error(`Falta contestar: ${faltan.map((q) => q.texto).join(' ')}`);
    return consultar(problema, { ...respuestas, ...borrador });
  });

  const cambiarRespuestas = () => intentar(async () => {
    await consultar(problema, {});
    setActiveStep(3);
  });

  const ejecutar = () => intentar(async () => {
    const exp = consulta.experimentos[expIdx];
    const data = await api('/api/experimento', {
      ...exp.peticion, ...params, criterio, selectedAlgos, problemInfo: problema
    });
    setSalida({ ...data, experimento: exp });
    setActiveAlgoTab(selectedAlgos[0]);
    setActiveStep(5);
  });

  const descargarReporte = () => {
    const { experimento: exp } = salida;
    const encabezado = [
      `Pregunta: ${exp.preguntaExperimental}`, `Hipótesis: ${exp.hipotesis}`,
      ...exp.reglasActivadas.map((r) => `Regla ${r.id}: SI ${r.si} ENTONCES ${r.entonces}. ${r.justificacion}`)
    ].join('\n\n');
    const url = URL.createObjectURL(new Blob([`${encabezado}\n\n${salida.comparacion.reporteMarkdown}`], { type: 'text/markdown' }));
    const a = document.createElement('a');
    a.href = url; a.download = `reporte_${fileName.replace('.json', '')}.md`; a.click();
    URL.revokeObjectURL(url);
  };

  const exp = consulta?.experimentos?.[expIdx];
  const cur = salida?.resultados?.[activeAlgoTab];
  const comp = salida?.comparacion;
  const opcionesAlgos = consulta?.listo
      ? [...new Set([...(exp?.algoritmos.map((a) => a.nombre) ?? []), ...consulta.descartados.filter((d) => d.compatible).map((d) => d.algoritmo)])]
      : [];

  return (
      <div>
        <header className="topbar">
          <div className="topbar-title">
            <div className="logo-box"><Cpu size={20} color="white" /></div>
            <div>
              <h1>Sistema Experto de Búsqueda y Optimización</h1>
              <p>Interfaz Gráfica · Algoritmos en Python</p>
            </div>
          </div>
          <button className="btn" onClick={handleReset}><RotateCcw size={15} /> Reiniciar Proceso</button>
        </header>

        <main className="container">
          <nav className="stepper">
            {MODULOS.map((m) => {
              const Icon = m.icon;
              const disabled =
                  (m.num === 2 && !fileName) ||
                  (m.num === 3 && !problema) ||
                  (m.num === 4 && !(problema && consulta?.listo)) ||
                  (m.num >= 5 && !salida);
              return (
                  <button key={m.num} className={`step-btn ${activeStep === m.num ? 'active' : ''}`}
                          disabled={disabled} onClick={() => setActiveStep(m.num)}>
                    <Icon size={15} /> {m.title}
                  </button>
              );
            })}
          </nav>

          {error && <div className="alert-error" style={{ marginBottom: '1rem' }}><strong><AlertTriangle size={16} /> {error}</strong></div>}
          {cargando && <p>Procesando…</p>}

          {activeStep === 1 && (
              <section className="card">
                <div className="card-header"><h2><Upload size={18} /> Módulo 1: Carga de Datos (.json)</h2></div>
                <label className="dropzone">
                  <FileJson size={36} color="#6366f1" />
                  <strong>Sube tu archivo .json</strong>
                  <small style={{ color: '#94a3b8' }}>Grafos, árboles, laberintos o esquemas de optimización.</small>
                  <input type="file" accept=".json" onChange={handleFileUpload} />
                </label>
              </section>
          )}

          {activeStep === 2 && (
              <section className="card">
                <div className="card-header">
                  <h2><ShieldCheck size={18} /> Módulo 2: Resumen de Validación</h2>
                  <label className="btn" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Cambiar archivo .json
                    <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
                  </label>
                </div>
                {problema && info && (
                    <div className="alert-success">
                      <strong><CheckCircle2 size={16} /> Archivo válido: {fileName}</strong>
                      <div className="info-grid">
                        <div className="info-pill"><span>Tipo</span>{info.tipo}</div>
                        <div className="info-pill"><span>Elementos</span>{info.nodos?.length ?? info.valores?.length}</div>
                        {info.tipo === 'grafo' && (
                            <>
                              <div className="info-pill"><span>Ponderado</span>{texto(info.ponderado)}</div>
                              <div className="info-pill"><span>Conexiones recíprocas</span>{texto(info.reciproco)}</div>
                              <div className="info-pill"><span>Es árbol</span>{texto(info.es_arbol)}</div>
                              <div className="info-pill"><span>Heurística</span>{info.heuristica ? 'Incluida' : 'No incluida'}</div>
                            </>
                        )}
                      </div>
                      {info.avisos.map((a) => <p key={a}><Info size={14} /> {a}</p>)}
                    </div>
                )}
                <pre style={{ maxHeight: '180px', overflow: 'auto', fontSize: '0.78rem', background: '#0b1120', padding: '0.6rem', borderRadius: '6px' }}>{rawJsonText}</pre>
                {problema && (
                    <div style={{ textAlign: 'right' }}>
                      <button className="btn btn-primary" onClick={() => setActiveStep(consulta.listo ? 4 : 3)}>Continuar <ArrowRight size={15} /></button>
                    </div>
                )}
              </section>
          )}

          {activeStep === 3 && consulta && (
              <section className="card">
                <div className="card-header">
                  <h2><HelpCircle size={18} /> Módulo 3: Preguntas Contextuales</h2>
                  <button className="btn" onClick={cambiarRespuestas}>Empezar preguntas de nuevo</button>
                </div>
                {consulta.preguntas.map((q) => (
                    <div className="form-group" key={q.id}>
                      <label>{q.texto}</label>
                      <CampoPregunta q={q} info={info} valor={borrador[q.id]}
                                     onChange={(v) => setBorrador((b) => ({ ...b, [q.id]: v }))} />
                    </div>
                ))}
                {consulta.listo ? <p>Todas las preguntas están contestadas.</p> : (
                    <div style={{ textAlign: 'right' }}>
                      <button className="btn btn-primary" disabled={cargando} onClick={responder}>Responder <ArrowRight size={15} /></button>
                    </div>
                )}
              </section>
          )}

          {activeStep === 4 && consulta?.listo && (
              <section className="card">
                <div className="card-header">
                  <h2><GitBranch size={18} /> Módulo 4: Inferencia y Experimento</h2>
                  <button className="btn" onClick={cambiarRespuestas}>Diseñar otro experimento</button>
                </div>
                {consulta.datosRequeridos.map((d) => <div key={d} className="alert-error">{d}</div>)}
                {exp && (
                    <>
                      <div className="inference-box" style={{ marginBottom: '1rem' }}>
                        <p><strong>Pregunta:</strong> {exp.preguntaExperimental}</p>
                        <p><strong>Hipótesis:</strong> {exp.hipotesis}</p>
                        {exp.reglasActivadas.map((r) => (
                            <p key={r.id}><strong>Regla {r.id}:</strong> SI {r.si} ENTONCES {r.entonces}. {r.justificacion}</p>
                        ))}
                        <ul>{exp.algoritmos.map((a) => <li key={a.nombre}><strong>{NOMBRES[a.nombre]}:</strong> {a.utilidad}</li>)}</ul>
                        <p><strong>Métricas:</strong> {exp.metricas.join(', ')}</p>
                        <p><strong>Condiciones comunes:</strong> {exp.condicionesComunes}</p>
                      </div>
                      <details style={{ marginBottom: '1rem' }}>
                        <summary>Algoritmos descartados</summary>
                        <ul>{consulta.descartados.map((d) => <li key={d.algoritmo}>{NOMBRES[d.algoritmo]}: {d.motivo}</li>)}</ul>
                      </details>
                      <div className="btn-group" style={{ flexWrap: 'wrap', marginBottom: '1rem' }}>
                        {opcionesAlgos.map((a) => (
                            <button key={a} className={`algo-chip ${selectedAlgos.includes(a) ? 'selected' : ''}`}
                                    onClick={() => setSelectedAlgos((p) => (p.includes(a) ? p.filter((x) => x !== a) : [...p, a]))}>
                              {NOMBRES[a]}
                            </button>
                        ))}
                      </div>
                      <div className="grid-2">
                        <div className="form-group">
                          <label>Criterio de comparación</label>
                          <select value={criterio} onChange={(e) => setCriterio(e.target.value)}>
                            {CRITERIOS.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                        </div>
                        {[['seed', 'Semilla'],
                          ...(selectedAlgos.includes('hc') ? [['hcMaxLateral', 'Límite de laterales']] : []),
                          ...(selectedAlgos.includes('ga') ? [['gaPopSize', 'Población'], ['gaGenerations', 'Generaciones'], ['gaMutationRate', 'Mutación (0 a 1)']] : [])
                        ].map(([k, t]) => (
                            <div className="form-group" key={k}>
                              <label>{t}</label>
                              <input type="number" step={k === 'gaMutationRate' ? 0.05 : 1} value={params[k]}
                                     onChange={(e) => setParams((p) => ({ ...p, [k]: Number(e.target.value) }))} />
                            </div>
                        ))}
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <button className="btn btn-primary" onClick={ejecutar} disabled={cargando || !selectedAlgos.length}>
                          <Play size={16} /> Ejecutar ({selectedAlgos.length})
                        </button>
                      </div>
                    </>
                )}
              </section>
          )}

          {activeStep === 5 && salida && (
              <section className="card">
                <div className="card-header">
                  <h2><Layers size={18} /> Módulo 5: Resultados y Trazabilidad</h2>
                  <div className="btn-group">
                    {Object.keys(salida.resultados).map((k) => (
                        <button key={k} className={`algo-chip ${activeAlgoTab === k ? 'selected' : ''}`} onClick={() => setActiveAlgoTab(k)}>{NOMBRES[k]}</button>
                    ))}
                  </div>
                </div>
                {cur?.noEjecutado && <div className="alert-error">No se ejecutó: {cur.motivo}</div>}
                {cur && !cur.noEjecutado && (
                    <div>
                      <div className="metrics-row">
                        {(activeAlgoTab === 'ga'
                                ? [['Mejor solución', cur.mejorSolucion], ['Fitness', cur.mejorValor], ['Generaciones', cur.iteraciones], ['Evaluaciones', cur.evaluaciones]]
                                : [['Estado', cur.exito ? 'Éxito' : 'Sin camino'], ['Costo total', cur.costoTotal], ['Longitud', cur.longitud], ['Expandidos', cur.nodosExpandidos], ['Iteraciones', cur.iteraciones],
                                  ...(cur.evaluaciones !== undefined ? [['Mejor valor', cur.mejorValor], ['Evaluaciones', cur.evaluaciones], ['Reinicios', cur.reinicios]] : [])]
                        ).concat([['Tiempo (ms)', cur.tiempoMs], ['Memoria (KB)', cur.memoriaKb]]).map(([t, v]) => (
                            <div className="metric-card" key={t}><span>{t}</span><strong>{texto(v)}</strong></div>
                        ))}
                      </div>
                      <div className="grid-2" style={{ marginBottom: '1.25rem' }}>
                        <VisualizadorSolucion info={info} res={cur} inicio={salida.configuracion.start} objetivo={salida.configuracion.goal} />
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                          {cur.ruta && (
                              <div className="status-box">
                                <strong>Ruta / Solución:</strong>
                                <div>{cur.exito ? cur.ruta.map((n, i) => <span key={i} className="path-badge">{n}</span>) : 'Sin camino'}</div>
                              </div>
                          )}
                          {cur.ordenBusqueda && (
                              <div className="status-box">
                                <strong>Orden de búsqueda ({cur.criterioOrden}):</strong>
                                <p style={{ fontFamily: 'monospace' }}>{cur.ordenBusqueda.join(' → ')}</p>
                              </div>
                          )}
                          <div className="status-box"><strong>Condición de terminación:</strong><p>{cur.terminacion}</p></div>
                        </div>
                      </div>
                      {cur.convergencia && <Convergencia series={{ [activeAlgoTab]: cur.convergencia }} />}
                      <h4>Tabla de iteraciones ({NOMBRES[activeAlgoTab]})</h4>
                      <Tabla filas={cur.traza} />
                    </div>
                )}
                <div style={{ textAlign: 'right' }}>
                  <button className="btn btn-primary" onClick={() => setActiveStep(6)}>Ver Comparación <ArrowRight size={15} /></button>
                </div>
              </section>
          )}

          {activeStep === 6 && comp && (
              <section className="card">
                <div className="card-header">
                  <h2><Award size={18} /> Módulo 6: Comparación de Resultados</h2>
                  {comp.reporteMarkdown && <button className="btn" onClick={descargarReporte}>Descargar reporte</button>}
                </div>
                {!comp.conclusion ? <div className="alert-error">{comp.motivo}</div> : (
                    <>
                      <Tabla filas={comp.tabla} />
                      <div className="grid-2" style={{ marginBottom: '1rem' }}>
                        {Object.entries(comp.graficas).filter(([k]) => k !== 'convergencia').map(([k, v]) => <Barras key={k} titulo={k} datos={v} />)}
                      </div>
                      {comp.graficas.convergencia && <Convergencia series={comp.graficas.convergencia} />}
                      <div className="inference-box">
                        <p><strong>Criterio prioritario:</strong> {comp.conclusion.criterioPrioritario}</p>
                        <p><strong>Resultados medidos:</strong> {comp.conclusion.resultadosMedidos}</p>
                        <p><strong>Algoritmo favorecido:</strong> {comp.conclusion.algoritmoFavorecido}</p>
                        <p><strong>Justificación:</strong> {comp.conclusion.justificacion}</p>
                        <p><strong>Limitaciones:</strong> {comp.conclusion.limitaciones.join(' ')}</p>
                      </div>
                    </>
                )}
                <div style={{ marginTop: '1rem', textAlign: 'right' }}>
                  <button className="btn btn-primary" onClick={cambiarRespuestas}>Diseñar otro experimento</button>
                </div>
              </section>
          )}
        </main>
      </div>
  );
}

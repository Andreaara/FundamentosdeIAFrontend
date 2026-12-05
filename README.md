# Sistema experto de búsqueda y optimización

Proyecto integrador de Fundamentos de Inteligencia Artificial.

**Integrantes:** 
- Aragón Márquez Andrea
- Chacón Ayala Angel Daniel
- Cruz Millán Getsemaní
- Mojica Quintana Evelin Itzel

La aplicación recibe un problema en JSON (grafo, árbol, laberinto u optimización), lo valida, hace preguntas según el caso, aplica reglas IF-THEN para recomendar un experimento, ejecuta los algoritmos y compara los resultados.

- **Interfaz:** React con Vite
- **Backend:** Python con FastAPI
- **Algoritmos:** BFS, DFS, UCS, Greedy Best-First, A*, Hill Climbing y algoritmo genético

## 1. Estructura

```
FundamentosdeIAFrontend/
├── Backend/
│   ├── main.py            API
│   ├── carga.py           Módulos 1 y 2: identificación y validación
│   ├── experto.py         Módulos 3 y 4: preguntas y reglas IF-THEN
│   ├── algoritmos.py      Módulo 5: algoritmos y trazas
│   ├── servicio.py        Compatibilidad, tiempo y memoria
│   ├── comparador.py      Módulo 6: comparación y conclusión
│   ├── requirements.txt
│   └── ejemplos_json/     Casos de prueba
├── Fundamentos de IA/
│   ├── package.json
│   └── src/               Interfaz (pantalla.jsx, main.jsx, estilos.css)
└── README.md
```

## 2. Requisitos

- Python 3 (en Windows, comando `py`)
- Node.js con npm
- Conexión a internet para la primera instalación

## 3. Instalación (solo la primera vez)

Los comandos son para PowerShell en Windows y parten de la carpeta raíz del proyecto.

Backend:

```
cd Backend
py -m venv .venv
.venv\Scripts\python -m pip install -r requirements.txt
cd ..
```

Interfaz:

```
cd "Fundamentos de IA"
npm install
npm install lucide-react
cd ..
```

## 4. Ejecución

Se necesitan dos terminales abiertas al mismo tiempo.

Terminal 1 (backend):

```
cd Backend
.venv\Scripts\python -m uvicorn main:app --reload
```

Terminal 2 (interfaz):

```
cd "Fundamentos de IA"
npm run dev
```

Abrir la dirección que muestre la terminal 2 (normalmente `http://localhost:5173`). La documentación de la API está en `http://127.0.0.1:8000/docs`. Para detener cada servidor: `Ctrl + C`.

## 5. Uso

1. **Carga:** subir un archivo `.json`.
2. **Validación:** revisar tipo, propiedades, avisos o errores.
3. **Preguntas:** contestar lo que falte.
4. **Inferencia:** revisar pregunta experimental, hipótesis, regla activada y descartes; ejecutar.
5. **Trazas:** consultar por algoritmo el dibujo, la ruta, el orden y la tabla de iteraciones.
6. **Comparación:** revisar tabla, gráficas y conclusión; descargar el reporte.

## 6. Formatos JSON

Grafo sin costos:

```json
{"A": ["B", "C"], "B": ["A"], "C": ["A"]}
```

Grafo ponderado:

```json
{"A": {"B": 2}, "B": {"A": 2}}
```

Laberinto (0 libre, 1 obstáculo; movimientos: arriba, abajo, izquierda, derecha):

```json
{"laberinto": [[0, 0], [1, 0]]}
```

Grafo con heurística:

```json
{"grafo": {"S": [["H", 2]], "H": []}, "heuristica": {"S": 2, "H": 0}}
```

Hill Climbing con evaluación por nodo:

```json
{"grafo": {"x0": ["x1"], "x1": []}, "evaluacion": {"x0": 10, "x1": 8}}
```

Si no hay `evaluacion` y el grafo es ponderado, Hill Climbing interpreta el número de cada arista como evaluación del movimiento.

Algoritmo genético:

```json
{"tipo": "optimizacion", "problema": "paisaje_discreto",
 "dominio": {"min": 0, "max": 2, "paso": 1},
 "valores_objetivo": [1, 3, 7]}
```

## 7. Reglas del sistema experto

| Regla | Si | Entonces |
|---|---|---|
| R1 | Es un problema de optimización con dominio | Genético |
| R2 | Se buscan pocos pasos | BFS, contraste con DFS |
| R3 | Costo mínimo, costos no negativos, sin heurística utilizable | UCS, contraste con BFS y DFS |
| R4 | Costo mínimo con heurística admisible | A*, contraste con UCS y Greedy |
| R5 | Costo mínimo con heurística no admisible | UCS, contraste con A* |
| R6 | Evaluar una heurística utilizable | Greedy, contraste con A* |
| R7 | Exploración | BFS y DFS |
| R8 | Optimización con valores de evaluación | Hill Climbing, contraste con la versión sin laterales ni reinicios |
| R9 | Hay costos negativos | No ejecutar UCS ni A*; pedir corrección |
| R10 | Se pide heurística y falta o no es válida | Avisar y proponer UCS |
| R11 | Optimización sin evaluación ni valores en aristas | Pedir `evaluacion` |

## 8. Experimentos

| Experimento | Objetivo elegido | Algoritmos | Criterio | Archivo sugerido |
|---|---|---|---|---|
| 1 | Menor número de pasos | BFS, DFS | pasos | `grafo_simple.json` |
| 2 | Menor costo | A*, UCS, Greedy | costo | `grafo_heuristica.json` |
| 3 | Optimización local | Hill Climbing con y sin laterales y reinicios | valor | `arbol_hill_climbing.json` |

## 9. Casos de prueba (`Backend/ejemplos_json/`)

| Propósito | Archivo | Inicio → objetivo | Resultado esperado |
|---|---|---|---|
| Sin costos, no dirigido | `grafo_simple.json` | A → D | Costo unitario declarado |
| Sin costos, dirigido | `dirigido_con_ciclo.json` | A → D | Respeta direcciones |
| Ponderado, no dirigido | `grafo_ponderado.json` | A → D | Distingue costo y longitud |
| Ponderado, dirigido | `grafo_ponderado_dirigido.json` | A → D | UCS: costo 5; BFS: costo 9 |
| Dirigido con ciclo | `dirigido_con_ciclo.json` | A → D | Termina sin ciclos infinitos |
| Laberinto con salida | `laberinto_con_salida.json` | 0,0 → 3,3 | Muestra la ruta |
| Laberinto sin salida | `laberinto_sin_salida.json` | 0,0 → 2,2 | "Sin camino" |
| Heurística | `grafo_heuristica.json` | S → H | Ejecuta Greedy y A* |
| Árbol dirigido | `arbol_hill_climbing.json` | x0 → x4 | Minimizar o maximizar, laterales, reinicios |
| Árbol no dirigido | `arbol_no_dirigido.json` | A → E | Minimizar o maximizar, laterales, reinicios |
| Archivo defectuoso | `invalido_nodo_inexistente.json` | no aplica | Explica el nodo inexistente |
| Extra: árbol sin costos | `arbol_dirigido.json` | A → E | BFS y DFS |
| Extra: genético | `optimizacion.json` | no aplica | Evolución del fitness |

## 10. Reproducibilidad y limitaciones

- Hill Climbing y el genético usan una semilla (42 por defecto).
- Los laberintos admiten cuatro direcciones.
- El tiempo y la memoria varían entre equipos y son poco representativos en problemas pequeños.
- Hill Climbing y el genético no garantizan el óptimo global.
- Con reinicios, la ruta de Hill Climbing corresponde al intento exitoso y puede comenzar en otro nodo.

## 11. Problemas frecuentes

| Problema | Solución |
|---|---|
| "No hay conexión con Python" | Encender el backend (terminal 1) |
| `python` no se reconoce | Usar `py` |
| No se encuentra `lucide-react` | `npm install lucide-react` |
| Errores rojos en archivos `.py` | Asignar `Backend\.venv` como SDK del módulo en IntelliJ |

## 12. Apoyos de IA

Se usó Gemini (Google) para las primeras versiones de la pantalla de la aplicación. Se usó Claude (Anthropic) como apoyo para reescribir y ampliar los algoritmos recopilados a partir del notebook de Colab, crear el algoritmo genético, el sistema experto, el comparador, la conexión de la interfaz, los casos de prueba y este README.

Debido al apoyo de IA, se tuvo que verificar, modificar y probar el código generado. En la siguiente tabla se desglosan las actividades que cada integrante realizó durante este proceso.

| Integrante                   | Acción                                                                      |
|------------------------------|-----------------------------------------------------------------------------|
| Aragón Márquez Andrea        | Modificó el frontend (React)                                                |
| Chacón Ayala Angel Daniel    | Probó los archivos `.json` para verificar el funcionamiento de la aplicación |
| Cruz Millán Getsemaní        | Modificó el frontend (React)                                                |
| Mojica Quintana Evelin Itzel | Modificó el backend (Python)                                                |

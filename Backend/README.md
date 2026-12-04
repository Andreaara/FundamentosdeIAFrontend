# Backend

    python -m venv .venv
    .venv\Scripts\activate
    pip install -r requirements.txt
    uvicorn main:app --reload

Pruebas en http://localhost:8000/docs
- POST /api/analizar    -> {"problemInfo": <JSON>, "isUndirected": false}
- POST /api/experimento -> agrega "start", "goal", "selectedAlgos": ["bfs","dfs","ucs","greedy","astar","hc","ga"]

## ejemplos_json
| Archivo | Prueba | Inicio -> objetivo |
|---|---|---|
| grafo_simple | sin costos (probar con y sin isUndirected) | A -> D |
| grafo_ponderado | ponderado (probar con y sin isUndirected) | A -> D |
| dirigido_con_ciclo | respeta direcciones, sin ciclos infinitos | A -> D |
| arbol_dirigido | árbol (con isUndirected para la versión no dirigida) | A -> E |
| laberinto_con_salida | laberinto resoluble | 0,0 -> 3,3 |
| laberinto_sin_salida | "Sin camino" | 0,0 -> 2,2 |
| grafo_heuristica | Greedy y A* | S -> H |
| arbol_hill_climbing | laterales y reinicios | x0 -> x4 |
| optimizacion | genético | no aplica |
| invalido_nodo_inexistente | archivo defectuoso | no aplica |

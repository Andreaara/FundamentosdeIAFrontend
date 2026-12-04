"""Módulos 3 y 4: preguntas dinámicas y sistema experto con reglas IF-THEN."""
import heapq
from types import SimpleNamespace

import carga
import servicio

OBJETIVOS = {"pocos_pasos": "Camino con el menor número de pasos",
             "costo_minimo": "Camino de menor costo",
             "exploracion": "Explorar y comparar estrategias",
             "heuristica": "Evaluar una heurística",
             "optimizacion": "Mejorar una solución (optimización local)"}
METRICAS_BUSQUEDA = ["exito", "costoTotal", "longitud", "nodosExpandidos", "tiempoMs", "memoriaKb"]
METRICAS_OPT = ["mejorValor", "evaluaciones", "iteraciones", "reinicios", "tiempoMs", "convergencia"]


def _p(id_, texto, tipo="texto", opciones=None, defecto=None):
    return {"id": id_, "texto": texto, "tipo": tipo, "opciones": opciones, "porDefecto": defecto}


def _usa_heuristica(r):
    return r.get("objetivo") == "heuristica" or (
        r.get("objetivo") == "costo_minimo" and r.get("tieneHeuristica") is not False)


def preguntas(p, r):
    """Devuelve solo el siguiente grupo de preguntas pendientes (progresivas)."""
    if p["tipo"] == "optimizacion":
        if "gaDirection" not in r:
            return [_p("gaDirection", "¿Maximizar o minimizar la función objetivo?", "opcion",
                       ["maximizar", "minimizar"], "maximizar")]
        return []
    q = []
    if p["tipo"] == "grafo" and not p["reciproco"] and "isUndirected" not in r:
        q.append(_p("isUndirected", "Hay conexiones sin regreso. ¿Se deben tratar como no dirigidas?",
                    "booleano", defecto=False))
    if p["tipo"] == "laberinto" and "moveCosts" not in r:
        q.append(_p("moveCosts", "¿Qué movimientos se permiten y cuánto cuesta cada uno?", "costos",
                    defecto=dict.fromkeys(["Arriba", "Abajo", "Izquierda", "Derecha"], 1)))
    if r.get("objetivo") not in OBJETIVOS:
        opciones = [{"valor": k, "texto": v} for k, v in OBJETIVOS.items()]
        return q + [_p("objetivo", "¿Qué buscas?", "opcion", opciones)]
    if not r.get("start"):
        q.append(_p("start", "¿Cuál es el inicio? (en laberinto: fila,columna)"))
    if r["objetivo"] != "optimizacion" and not r.get("goal"):
        q.append(_p("goal", "¿Cuál es el objetivo?"))
    if r["objetivo"] == "optimizacion":
        if p["tipo"] == "laberinto":
            if not r.get("goal"):
                q.append(_p("goal", "¿Cuál es el objetivo?"))
        else:
            if "hcDirection" not in r:
                q.append(_p("hcDirection", "¿Maximizar o minimizar?", "opcion",
                            ["minimizar", "maximizar"], "minimizar"))
            if "goal" not in r:
                q.append(_p("goal", "¿Hay un nodo objetivo? (puede quedar vacío)", defecto=""))
        if "hcAllowLateral" not in r:
            q.append(_p("hcAllowLateral", "¿Permitir movimientos laterales?", "booleano", defecto=True))
        if "hcRestarts" not in r:
            q.append(_p("hcRestarts", "¿Cuántos reinicios como máximo?", "numero", defecto=5))
        if "hcMaxSteps" not in r:
            q.append(_p("hcMaxSteps", "¿Límite de iteraciones por intento?", "numero", defecto=15))
    if p["tipo"] == "grafo" and _usa_heuristica(r) and not p["heuristica"] and not r.get("heuristic"):
        if "tieneHeuristica" not in r:
            q.append(_p("tieneHeuristica", "¿Dispones de h(n) hacia el destino?", "booleano", defecto=False))
        elif r["tieneHeuristica"]:
            q.append(_p("heuristic", "Carga h(n) para cada nodo", "tabla"))
    return q


def _revisar_heuristica(grafo, h, objetivo):
    """Compara h(n) con el costo real al objetivo (Dijkstra sobre el grafo invertido)."""
    inverso = {n: [] for n in grafo}
    for a, vs in grafo.items():
        for b, c in vs:
            inverso[b].append((a, c))
    real, cola = {objetivo: 0}, [(0, objetivo)]
    while cola:
        d, n = heapq.heappop(cola)
        if d > real[n]:
            continue
        for v, c in inverso[n]:
            if d + c < real.get(v, float("inf")):
                real[v] = d + c
                heapq.heappush(cola, (d + c, v))
    admisible = all(h[n] <= real[n] + 1e-9 for n in real)
    consistente = all(h[a] <= c + h[b] + 1e-9 for a, vs in grafo.items() for b, c in vs)
    return admisible, consistente


def hechos(p, r):
    f = {"tipo": p["tipo"], "objetivo": r.get("objetivo")}
    if p["tipo"] == "optimizacion":
        return f
    costos = [c for vs in p["grafo"].values() for _, c in vs]
    f.update(pesos_no_negativos=all(c >= 0 for c in costos),
             costos_uniformes=len(set(costos)) <= 1,
             tiene_evaluacion=p["tipo"] == "laberinto" or p["evaluacion"] is not None or p["ponderado"],
             heuristica_usable=False, heuristica_admisible=False, heuristica_consistente=False,
             motivo_heuristica=None)
    inicio = servicio._nodo(p, r.get("start"), "inicio")
    if r.get("goal"):
        meta = servicio._nodo(p, r.get("goal"), "objetivo")
        try:
            h = servicio._heuristica(p, meta, r.get("heuristic"))
            f["heuristica_usable"] = True
            if f["pesos_no_negativos"]:
                f["heuristica_admisible"], f["heuristica_consistente"] = _revisar_heuristica(p["grafo"], h, meta)
        except ValueError as e:
            f["motivo_heuristica"] = str(e)
    f["inicio"] = servicio.alg.txt(inicio)
    return f


# Cada regla: id, SI (texto), condición, ENTONCES (algoritmos con su papel), pregunta, hipótesis, justificación
REGLAS = [
    ("R1", "tipo = optimizacion", lambda f: f["tipo"] == "optimizacion",
     {"ga": "Optimiza con una población de soluciones candidatas"},
     "¿Qué solución encuentra una población evolutiva en este dominio?",
     "El mejor fitness no empeorará entre generaciones, porque se conserva el mejor individuo.",
     "Los datos definen un dominio y una función objetivo, no rutas."),
    ("R2", "objetivo = pocos_pasos", lambda f: f["objetivo"] == "pocos_pasos",
     {"bfs": "Recomendado: explora por niveles", "dfs": "Contraste: efecto del orden de exploración"},
     "¿BFS obtiene una ruta con menos pasos que DFS?",
     "La longitud de la ruta de BFS será menor o igual que la de DFS.",
     "BFS garantiza el mínimo número de aristas; esto no implica costo mínimo."),
    ("R3", "objetivo = costo_minimo Y pesos_no_negativos Y NO heuristica_usable",
     lambda f: f["objetivo"] == "costo_minimo" and f["pesos_no_negativos"] and not f["heuristica_usable"],
     {"ucs": "Recomendado: expande por menor g(n)", "bfs": "Contraste: ignora los pesos",
      "dfs": "Contraste: ignora pesos y niveles"},
     "¿Cuánto afecta ignorar los pesos al costo de la ruta?",
     "El costo de la ruta de UCS será menor o igual que el de BFS y DFS.",
     "Con pesos no negativos, UCS garantiza el costo mínimo sin necesitar heurística."),
    ("R4", "objetivo = costo_minimo Y pesos_no_negativos Y heuristica_admisible",
     lambda f: f["objetivo"] == "costo_minimo" and f["heuristica_admisible"],
     {"astar": "Recomendado: ordena por g(n)+h(n)", "ucs": "Contraste: mismo costo sin h(n)",
      "greedy": "Contraste: usa solo h(n)"},
     "¿A* logra el costo de UCS expandiendo menos nodos?",
     "A* igualará el costo de UCS sin expandir más nodos; Greedy podría obtener una ruta más cara.",
     "h(n) es admisible y A* reabre nodos si mejora g(n), por lo que garantiza costo mínimo."),
    ("R5", "objetivo = costo_minimo Y heuristica_usable Y NO heuristica_admisible Y pesos_no_negativos",
     lambda f: f["objetivo"] == "costo_minimo" and f["pesos_no_negativos"]
     and f["heuristica_usable"] and not f["heuristica_admisible"],
     {"ucs": "Recomendado: garantiza costo mínimo", "astar": "Contraste: efecto de una h(n) no admisible"},
     "¿Una heurística no admisible degrada el resultado de A*?",
     "El costo de A* será mayor o igual que el de UCS.",
     "h(n) sobreestima en algún nodo: A* no garantiza optimalidad."),
    ("R6", "objetivo = heuristica Y heuristica_usable",
     lambda f: f["objetivo"] == "heuristica" and f["heuristica_usable"] and f["pesos_no_negativos"],
     {"greedy": "Recomendado: explora primero la menor h(n)", "astar": "Contraste: combina g(n) y h(n)"},
     "¿Cómo cambia la ruta al considerar también el costo acumulado?",
     "A* y Greedy diferirán en costo o expansiones, o empatarán si h(n) guía a ambos igual.",
     "Permite medir la influencia de h(n) sobre calidad y esfuerzo."),
    ("R7", "objetivo = exploracion", lambda f: f["objetivo"] == "exploracion",
     {"bfs": "Exploración por amplitud", "dfs": "Exploración en profundidad"},
     "¿Qué estrategia llega al objetivo con menos expansiones?",
     "BFS y DFS tendrán distinto orden de expansión; BFS no usará más pasos que DFS.",
     "Ambas son búsquedas no informadas y comparables con las mismas entradas."),
    ("R8", "objetivo = optimizacion Y tiene_evaluacion",
     lambda f: f["objetivo"] == "optimizacion" and f.get("tiene_evaluacion"),
     {"hc": "Recomendado: mejora local con laterales y reinicios",
      "hc_simple": "Contraste: efecto de quitar laterales y reinicios"},
     "¿Los laterales y reinicios mejoran el resultado de Hill Climbing?",
     "Con laterales y reinicios se obtendrá un valor igual o mejor, con más evaluaciones.",
     "Hay valores de evaluación. El resultado no demuestra un óptimo global."),
]


def recomendar(p, r):
    f = hechos(p, r)
    activas = [x for x in REGLAS if x[2](f)]
    requeridos = []
    # Reglas de datos insuficientes: alternativa válida o aclaración
    if not activas:
        if f["objetivo"] in ("costo_minimo", "heuristica") and not f.get("pesos_no_negativos", True):
            requeridos.append("R9: SI hay costos negativos ENTONCES no ejecutar UCS ni A*; corregir los costos.")
        elif f["objetivo"] == "heuristica":
            requeridos.append("R10: SI falta h(n) ENTONCES pedirla y proponer UCS como alternativa. "
                              + (f.get("motivo_heuristica") or ""))
            alternativa = next(x for x in REGLAS if x[0] == "R3")
            activas = [alternativa]
        elif f["objetivo"] == "optimizacion":
            requeridos.append("R11: SI no hay evaluación ni valores en aristas ENTONCES pedir 'evaluacion'.")
        else:
            requeridos.append("Falta declarar un objetivo compatible con los datos.")

    experimentos = []
    for id_, si, _, algos, pregunta, hipotesis, motivo in activas:
        peticion = {k: v for k, v in r.items() if k not in ("objetivo", "tieneHeuristica")}
        peticion["selectedAlgos"] = list(algos)
        opt = id_ in ("R1", "R8")
        criterio = {"R1": "valor", "R8": "valor", "R2": "pasos", "R7": "expansiones"}.get(id_, "costo")
        peticion["criterio"] = criterio
        experimentos.append({
            "preguntaExperimental": pregunta, "hipotesis": hipotesis,
            "algoritmos": [{"nombre": a, "utilidad": u} for a, u in algos.items()],
            "reglasActivadas": [{"id": id_, "si": si, "entonces": "ejecutar " + ", ".join(algos),
                                 "justificacion": motivo}],
            "metricas": METRICAS_OPT if opt else METRICAS_BUSQUEDA,
            "condicionesComunes": "Mismo JSON, inicio, objetivo, dirección, costos y semilla.",
            "peticion": peticion,
        })

    elegidos = {a for e in experimentos for a in (x["nombre"] for x in e["algoritmos"])}
    descartados = []
    prueba = SimpleNamespace(**{**dict(start=None, goal=None, heuristic=None, hcDirection="minimizar",
                                       hcMaxSteps=15, hcAllowLateral=True, hcMaxLateral=4, hcRestarts=0,
                                       gaDirection="maximizar", gaPopSize=8, gaGenerations=10,
                                       gaMutationRate=0.1, seed=42), **r})
    for a in ("bfs", "dfs", "ucs", "greedy", "astar", "hc", "ga"):
        if a in elegidos:
            continue
        try:
            servicio.preparar(p, a, prueba)
            descartados.append({"algoritmo": a, "compatible": True,
                                "motivo": "Compatible, pero no aporta al contraste de este objetivo."})
        except ValueError as e:
            descartados.append({"algoritmo": a, "compatible": False, "motivo": str(e)})
    return {"hechos": f, "experimentos": experimentos, "descartados": descartados,
            "datosRequeridos": requeridos}


def consultar(datos, r):
    p = carga.analizar(datos, bool(r.get("isUndirected")), r.get("moveCosts"))
    pendientes = preguntas(p, r)
    base = {"avisos": p["avisos"], "preguntas": pendientes, "listo": not pendientes}
    if not pendientes:
        base.update(recomendar(p, r))
    return base

"""Ejecuta un algoritmo sobre un problema ya analizado, comprobando compatibilidad."""
import time
import tracemalloc

import algoritmos as alg

BUSQUEDA = ("bfs", "dfs", "ucs", "greedy", "astar")


def _nodo(p, valor, nombre):
    if valor is None or str(valor).strip() == "":
        raise ValueError(f"Falta el {nombre}")
    if p["tipo"] == "laberinto":
        try:
            r, c = (int(x) for x in str(valor).strip("() ").split(","))
        except ValueError:
            raise ValueError(f"El {nombre} debe tener la forma fila,columna")
        valor = (r, c)
    if valor not in p["grafo"]:
        raise ValueError(f"El {nombre} no existe o es una pared")
    return valor


def _heuristica(p, objetivo, dada):
    if p["tipo"] == "laberinto":
        minimo = min(p["costos_mov"].values())  # Manhattan escalado: admisible
        return {n: minimo * (abs(n[0] - objetivo[0]) + abs(n[1] - objetivo[1])) for n in p["grafo"]}
    h = dada or p["heuristica"]
    if not h or any(n not in h for n in p["grafo"]):
        raise ValueError("Falta h(n) para uno o más nodos; Greedy y A* no pueden ejecutarse")
    if any(h[n] < 0 for n in p["grafo"]) or h[objetivo] != 0:
        raise ValueError("h(n) debe ser >= 0 y valer 0 en el objetivo elegido")
    return h


def preparar(p, nombre, o):
    """Devuelve una función sin argumentos que ejecuta el algoritmo."""
    if nombre == "ga":
        if p["tipo"] != "optimizacion":
            raise ValueError("El genético requiere un JSON de tipo 'optimizacion'")
        return lambda: alg.genetico(p["dominio"], p["valores"], o.gaDirection, o.gaPopSize,
                                    o.gaGenerations, o.gaMutationRate, o.seed)
    if nombre not in BUSQUEDA + ("hc", "hc_simple"):
        raise ValueError(f"Algoritmo desconocido: {nombre}")
    if p["tipo"] == "optimizacion":
        raise ValueError("Este algoritmo requiere un grafo o un laberinto")
    g = p["grafo"]
    inicio = _nodo(p, o.start, "inicio")
    objetivo = _nodo(p, o.goal, "objetivo") if o.goal or nombre in BUSQUEDA else None

    if nombre in ("hc", "hc_simple"):
        simple = nombre == "hc_simple"  # contraste: sin laterales ni reinicios
        evaluacion, direccion = p["evaluacion"], o.hcDirection
        if p["tipo"] == "laberinto":
            if objetivo is None:
                raise ValueError("En laberinto, Hill Climbing necesita un objetivo")
            evaluacion, direccion = _heuristica(p, objetivo, None), "minimizar"
        elif evaluacion is None and not p["ponderado"]:
            raise ValueError("Hill Climbing necesita 'evaluacion' o valores en las aristas")
        if evaluacion is not None and any(n not in evaluacion for n in g):
            raise ValueError("'evaluacion' debe incluir todos los nodos")
        return lambda: alg.hill_climbing(g, inicio, objetivo, evaluacion, direccion, o.hcMaxSteps,
                                         o.hcMaxLateral if o.hcAllowLateral and not simple else 0,
                                         0 if simple else o.hcRestarts, o.seed)

    if nombre in ("ucs", "astar") and any(c < 0 for vs in g.values() for _, c in vs):
        raise ValueError("UCS y A* requieren costos no negativos")
    if nombre in ("greedy", "astar"):
        h = _heuristica(p, objetivo, o.heuristic)
        return lambda: getattr(alg, nombre)(g, inicio, objetivo, h)
    return lambda: getattr(alg, nombre)(g, inicio, objetivo)


def ejecutar(p, nombre, o):
    f = preparar(p, nombre, o)
    t0 = time.perf_counter()
    res = f()
    ms = (time.perf_counter() - t0) * 1000
    tracemalloc.start()  # segunda corrida (misma semilla) para no alterar el tiempo
    f()
    pico = tracemalloc.get_traced_memory()[1]
    tracemalloc.stop()
    res.update(tiempoMs=ms, memoriaKb=pico / 1024)
    return res

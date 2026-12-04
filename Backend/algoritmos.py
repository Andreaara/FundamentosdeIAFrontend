"""Módulo 5: algoritmos con trazas. Adaptados del notebook 'Integradora IA'.

Todos reciben grafo = {nodo: [(vecino, costo), ...]}.
"""
import heapq
import random
from collections import deque


def txt(n):
    return f"{n[0]},{n[1]}" if isinstance(n, tuple) else n


def costo_ruta(grafo, ruta):
    return sum(dict(grafo[a])[b] for a, b in zip(ruta, ruta[1:]))


def _reconstruir(padre, objetivo):
    ruta, n = [], objetivo
    while n is not None:
        ruta.append(n)
        n = padre[n]
    return ruta[::-1]


def _resultado(grafo, ruta, orden, traza, exito, motivo, criterio="nodos extraídos de la frontera"):
    return {
        "exito": exito,
        "ruta": [txt(n) for n in ruta],
        "mensajeRuta": None if exito else "Sin camino",
        "costoTotal": costo_ruta(grafo, ruta) if exito else None,
        "longitud": len(ruta) - 1 if exito else None,
        "ordenBusqueda": [txt(n) for n in orden],
        "criterioOrden": criterio,
        "nodosExpandidos": len(orden),
        "iteraciones": len(traza),
        "terminacion": motivo,
        "traza": traza,
    }


def _no_informada(grafo, inicio, objetivo, es_pila):
    frontera = deque([inicio])
    padre = {inicio: None}  # un nodo se marca como visitado al entrar a la frontera
    orden, traza = [], []
    while frontera:
        actual = frontera.pop() if es_pila else frontera.popleft()
        orden.append(actual)
        if actual != objetivo:
            vecinos = [v for v, _ in grafo[actual]]
            if es_pila:
                vecinos.reverse()  # para que salga primero el primer vecino declarado
            for v in vecinos:
                if v not in padre:
                    padre[v] = actual
                    frontera.append(v)
        traza.append({
            "paso": len(orden), "extraido": txt(actual),
            "frontera": [txt(n) for n in frontera],
            "visitados": [txt(n) for n in padre],
            "padre": None if padre[actual] is None else txt(padre[actual]),
        })
        if actual == objetivo:
            return _resultado(grafo, _reconstruir(padre, objetivo), orden, traza, True, "objetivo alcanzado")
    return _resultado(grafo, [], orden, traza, False, "ausencia de ruta")


def bfs(grafo, inicio, objetivo):
    return _no_informada(grafo, inicio, objetivo, es_pila=False)


def dfs(grafo, inicio, objetivo):
    return _no_informada(grafo, inicio, objetivo, es_pila=True)


def _ucs_astar(grafo, inicio, objetivo, h):
    """UCS si h es None; en caso contrario A*."""
    est = (lambda n: h[n]) if h is not None else (lambda n: 0)
    g, padre = {inicio: 0}, {inicio: None}
    frontera = [(est(inicio), est(inicio), inicio, 0)]
    orden, traza = [], []
    while frontera:
        _, _, actual, g_entrada = heapq.heappop(frontera)
        if g_entrada > g[actual]:
            continue  # entrada antigua: ya hay un camino más barato
        orden.append(actual)
        cambios = []
        if actual != objetivo:
            for v, c in grafo[actual]:
                nuevo = g[actual] + c
                if v not in g or nuevo < g[v]:
                    cambios.append({"nodo": txt(v), "gAnterior": g.get(v), "gNuevo": nuevo, "padre": txt(actual)})
                    g[v], padre[v] = nuevo, actual
                    # Si v ya se había expandido, se reabre
                    heapq.heappush(frontera, (nuevo + est(v), est(v), v, nuevo))
        fila = {"paso": len(orden), "expandido": txt(actual), "g": g[actual],
                "padre": None if padre[actual] is None else txt(padre[actual]),
                "actualizaciones": cambios,
                "frontera": [{"nodo": txt(n), "g": gn, **({"h": hn, "f": f} if h is not None else {})}
                             for f, hn, n, gn in sorted(frontera) if gn == g[n]]}
        if h is not None:
            fila.update(h=est(actual), f=g[actual] + est(actual))
        traza.append(fila)
        if actual == objetivo:
            return _resultado(grafo, _reconstruir(padre, objetivo), orden, traza, True, "objetivo alcanzado")
    return _resultado(grafo, [], orden, traza, False, "ausencia de ruta")


def ucs(grafo, inicio, objetivo):
    return _ucs_astar(grafo, inicio, objetivo, None)


def astar(grafo, inicio, objetivo, h):
    return _ucs_astar(grafo, inicio, objetivo, h)


def greedy(grafo, inicio, objetivo, h):
    frontera = [(h[inicio], inicio)]
    padre = {inicio: None}
    orden, traza = [], []
    while frontera:
        _, actual = heapq.heappop(frontera)
        orden.append(actual)
        if actual != objetivo:
            for v, _ in grafo[actual]:
                if v not in padre:
                    padre[v] = actual
                    heapq.heappush(frontera, (h[v], v))
        traza.append({"paso": len(orden), "expandido": txt(actual), "h": h[actual],
                      "padre": None if padre[actual] is None else txt(padre[actual]),
                      "frontera": [{"nodo": txt(n), "h": x} for x, n in sorted(frontera)]})
        if actual == objetivo:
            return _resultado(grafo, _reconstruir(padre, objetivo), orden, traza, True, "objetivo alcanzado")
    return _resultado(grafo, [], orden, traza, False, "ausencia de ruta")


def hill_climbing(grafo, inicio, objetivo=None, evaluacion=None, direccion="minimizar",
                  max_pasos=100, limite_laterales=4, reinicios=0, semilla=42):
    """Con 'evaluacion' se puntúan los nodos (como en el Colab).
    Sin ella, el número de cada arista es la evaluación del movimiento."""
    azar = random.Random(semilla)
    signo = 1 if direccion == "maximizar" else -1
    otros = [n for n in grafo if n != inicio]
    azar.shuffle(otros)
    inicios = [inicio] + otros[:reinicios]
    orden, traza, evaluaciones = [], [], 0
    mejor, mejor_ruta, motivo, exito = None, [inicio], "", False

    for intento, origen in enumerate(inicios, 1):
        actual, ruta, laterales, pasos = origen, [origen], 0, 0
        valor = evaluacion[origen] if evaluacion else None
        while True:
            orden.append(actual)
            vecinos = [(v, evaluacion[v] if evaluacion else c) for v, c in grafo[actual]]
            evaluaciones += len(vecinos)
            if valor is not None and (mejor is None or signo * valor > signo * mejor):
                mejor = valor
                if objetivo is None:
                    mejor_ruta = list(ruta)
            elegido = max(vecinos, key=lambda p: signo * p[1]) if vecinos else None
            siguiente = None
            if objetivo is not None and actual == objetivo:
                motivo = "objetivo alcanzado"
            elif elegido is None:
                motivo = "sin vecinos"
            elif pasos >= max_pasos:
                motivo = "límite de iteraciones"
            elif valor is None or signo * elegido[1] > signo * valor:
                motivo, siguiente, laterales = "mejora", elegido, 0
            elif elegido[1] == valor:
                if laterales < limite_laterales:
                    laterales += 1
                    motivo, siguiente = "movimiento lateral", elegido
                else:
                    motivo = "meseta: límite de laterales"
            else:
                motivo = "óptimo local"
            if siguiente and not evaluacion and (mejor is None or signo * siguiente[1] > signo * mejor):
                mejor = siguiente[1]
                if objetivo is None:
                    mejor_ruta = ruta + [siguiente[0]]
            traza.append({"paso": len(traza) + 1, "intento": intento, "estado": txt(actual), "valor": valor,
                          "vecinos": [{"nodo": txt(v), "valor": x} for v, x in vecinos],
                          "elegido": txt(siguiente[0]) if siguiente else None,
                          "decision": motivo, "laterales": laterales, "mejorValor": mejor})
            if not siguiente:
                break
            actual, valor = siguiente
            ruta.append(actual)
            pasos += 1
        if objetivo is None:
            exito = True
        elif actual == objetivo:
            exito, mejor_ruta = True, ruta
            break
        else:
            mejor_ruta = ruta  # último recorrido, solo informativo

    if objetivo is not None and not exito and reinicios:
        motivo = f"reinicios agotados (último: {motivo})"
    res = _resultado(grafo, mejor_ruta if exito else [], orden, traza, exito, motivo, "estados visitados")
    res.update(mejorValor=mejor, evaluaciones=evaluaciones, reinicios=intento - 1,
               ultimoRecorrido=[txt(n) for n in mejor_ruta], semilla=semilla,
               convergencia=[f["mejorValor"] for f in traza])
    return res


def genetico(dominio, valores, direccion="maximizar", poblacion=8, generaciones=10,
             prob_mutacion=0.1, semilla=42):
    """Cromosoma: índice del punto del dominio, en binario."""
    azar = random.Random(semilla)
    n, bits = len(valores), max(1, (len(valores) - 1).bit_length())
    signo = 1 if direccion == "maximizar" else -1
    apt = lambda i: signo * valores[i]
    pob = [azar.randrange(n) for _ in range(poblacion)]
    mejor, traza = max(pob, key=apt), []
    for gen in range(generaciones + 1):
        if gen:
            nueva = [mejor]  # elitismo
            while len(nueva) < poblacion:
                p1, p2 = (max(azar.choices(pob, k=3), key=apt) for _ in range(2))  # torneo
                mascara = (1 << azar.randint(0, bits)) - 1  # cruce de un punto
                hijo = (p1 & mascara) | (p2 & ~mascara)
                for b in range(bits):
                    if azar.random() < prob_mutacion:
                        hijo ^= 1 << b
                nueva.append(hijo % n)  # reparación: mantiene el dominio
            pob = nueva
            mejor = max(pob, key=apt)
        traza.append({"generacion": gen, "mejorFitness": valores[mejor],
                      "fitnessPromedio": sum(valores[i] for i in pob) / poblacion,
                      "poblacion": poblacion, "evaluaciones": poblacion * (gen + 1)})
    return {"exito": True, "mejorSolucion": dominio[mejor], "mejorValor": valores[mejor],
            "iteraciones": generaciones, "evaluaciones": traza[-1]["evaluaciones"],
            "terminacion": "límite de generaciones", "semilla": semilla,
            "convergencia": [f["mejorFitness"] for f in traza], "traza": traza}

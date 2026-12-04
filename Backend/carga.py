"""Módulos 1 y 2: identificación y validación del JSON."""


def _es_numero(x):
    return isinstance(x, (int, float)) and not isinstance(x, bool) and x == x and abs(x) != float("inf")


def analizar(datos, no_dirigido=False, costos_mov=None):
    """Convierte el JSON a una estructura común. Lanza ValueError con un mensaje claro."""
    if not isinstance(datos, dict) or not datos:
        raise ValueError("El JSON debe ser un objeto no vacío")
    if "laberinto" in datos:
        return _laberinto(datos["laberinto"], costos_mov)
    if datos.get("tipo") == "optimizacion":
        return _optimizacion(datos)
    return _grafo(datos, no_dirigido)


def _laberinto(m, costos_mov):
    if not isinstance(m, list) or not m or not all(isinstance(f, list) and f for f in m):
        raise ValueError("'laberinto' debe ser una matriz no vacía")
    if len({len(f) for f in m}) != 1:
        raise ValueError("Todas las filas del laberinto deben tener el mismo tamaño")
    if any(type(x) is not int or x not in (0, 1) for f in m for x in f):
        raise ValueError("El laberinto solo admite 0 (libre) y 1 (obstáculo)")
    # Mismo orden que en el Colab: Arriba, Abajo, Izquierda, Derecha
    movs = {"Arriba": (-1, 0), "Abajo": (1, 0), "Izquierda": (0, -1), "Derecha": (0, 1)}
    costos = costos_mov if costos_mov is not None else dict.fromkeys(movs, 1)
    if not costos or any(k not in movs or not _es_numero(v) or v < 0 for k, v in costos.items()):
        raise ValueError("Movimientos válidos: Arriba, Abajo, Izquierda, Derecha, con costo >= 0")
    libres = {(r, c) for r, f in enumerate(m) for c, x in enumerate(f) if x == 0}
    grafo = {}
    for r, c in sorted(libres):
        grafo[(r, c)] = [((r + dr, c + dc), costos[k]) for k, (dr, dc) in movs.items()
                         if k in costos and (r + dr, c + dc) in libres]
    return {"tipo": "laberinto", "grafo": grafo, "matriz": m, "costos_mov": costos,
            "heuristica": None, "evaluacion": None, "ponderado": len(set(costos.values())) > 1,
            "avisos": []}


def _optimizacion(d):
    dom, vals = d.get("dominio"), d.get("valores_objetivo")
    if not isinstance(dom, dict) or not all(_es_numero(dom.get(k)) for k in ("min", "max", "paso")):
        raise ValueError("'dominio' necesita min, max y paso numéricos")
    if dom["paso"] <= 0 or dom["max"] < dom["min"]:
        raise ValueError("El dominio requiere paso > 0 y max >= min")
    if not isinstance(vals, list) or not all(map(_es_numero, vals)):
        raise ValueError("'valores_objetivo' debe ser una lista de números")
    n = int(round((dom["max"] - dom["min"]) / dom["paso"])) + 1
    if len(vals) != n:
        raise ValueError(f"El dominio tiene {n} puntos pero hay {len(vals)} valores")
    return {"tipo": "optimizacion", "valores": vals,
            "dominio": [dom["min"] + i * dom["paso"] for i in range(n)], "avisos": []}


def _grafo(datos, no_dirigido):
    crudo = datos.get("grafo", datos)
    if not isinstance(crudo, dict) or not crudo:
        raise ValueError("'grafo' debe ser un objeto no vacío")
    grafo, formas, avisos = {}, set(), []
    for nodo, vecinos in crudo.items():
        if isinstance(vecinos, dict):
            pares = list(vecinos.items())
            formas.add("ponderado")
        elif isinstance(vecinos, list):
            pares = []
            for v in vecinos:
                if isinstance(v, str):
                    pares.append((v, 1))
                    formas.add("simple")
                elif isinstance(v, list) and len(v) == 2 and isinstance(v[0], str):
                    pares.append((v[0], v[1]))
                    formas.add("ponderado")
                else:
                    raise ValueError(f"Vecino inválido en '{nodo}': {v}")
        else:
            raise ValueError(f"Los vecinos de '{nodo}' deben ser una lista o un objeto")
        for v, c in pares:
            if v not in crudo:
                raise ValueError(f"'{nodo}' apunta a '{v}', que no existe como nodo")
            if not _es_numero(c):
                raise ValueError(f"Costo no numérico en {nodo}->{v}: {c}")
        if len({v for v, _ in pares}) != len(pares):
            raise ValueError(f"'{nodo}' tiene vecinos repetidos")
        grafo[nodo] = pares
    if len(formas) > 1:
        raise ValueError("No se pueden mezclar vecinos con y sin costo")
    ponderado = "ponderado" in formas

    aristas = {(a, b): c for a, vs in grafo.items() for b, c in vs}
    reciproco = all(aristas.get((b, a)) == c for (a, b), c in aristas.items())
    if no_dirigido:
        for (a, b), c in aristas.items():
            if (b, a) in aristas and aristas[(b, a)] != c:
                raise ValueError(f"No puede ser no dirigido: {a}-{b} tiene dos costos distintos")
            if (b, a) not in aristas:
                grafo[b].append((a, c))
    if not ponderado:
        avisos.append("Sin costos explícitos: se asume costo unitario 1 por conexión.")

    extra = {}
    for clave in ("heuristica", "evaluacion"):
        t = datos.get(clave) if "grafo" in datos else None
        if t is not None:
            if not isinstance(t, dict) or any(k not in grafo or not _es_numero(v) for k, v in t.items()):
                raise ValueError(f"'{clave}' debe asignar un número a nodos existentes")
        extra[clave] = t
    return {"tipo": "grafo", "grafo": grafo, "ponderado": ponderado, "reciproco": reciproco,
            "es_arbol": _es_arbol(grafo, no_dirigido or reciproco), "avisos": avisos,
            "configuracion": datos.get("configuracion", {}) if "grafo" in datos else {}, **extra}


def _es_arbol(grafo, no_dirigido):
    arcos = sum(len(v) for v in grafo.values())
    if no_dirigido:
        if arcos != 2 * (len(grafo) - 1):
            return False
        raices = [next(iter(grafo))]
    else:
        hijos = [v for vs in grafo.values() for v, _ in vs]
        raices = [n for n in grafo if n not in hijos]
        if len(raices) != 1 or arcos != len(grafo) - 1:
            return False
    vistos, pila = set(), raices
    while pila:
        n = pila.pop()
        if n not in vistos:
            vistos.add(n)
            pila.extend(v for v, _ in grafo[n])
    return len(vistos) == len(grafo)

"""Módulo 6: comparación de resultados y conclusión automática."""

OPTIMIZADORES = ("hc", "hc_simple", "ga")
# criterio: (clave del resultado, texto, ¿gana el menor?)
CRITERIOS = {
    "costo": ("costoTotal", "costo total del camino", True),
    "pasos": ("longitud", "número de pasos", True),
    "expansiones": ("nodosExpandidos", "nodos expandidos", True),
    "tiempo": ("tiempoMs", "tiempo de ejecución (ms)", True),
    "memoria": ("memoriaKb", "memoria máxima (KB)", True),
    "valor": ("mejorValor", "valor de la función objetivo", None),
}
RAZONES = {
    "bfs": "BFS explora por niveles, así que encuentra rutas de pocos pasos pero ignora los costos.",
    "dfs": "DFS avanza en profundidad; su resultado depende del orden de los vecinos y no garantiza la mejor ruta.",
    "ucs": "UCS expande por menor costo acumulado g(n).",
    "greedy": "Greedy se guía solo por h(n) y no considera el costo ya recorrido.",
    "astar": "A* combina el costo acumulado g(n) con la estimación h(n).",
    "hc": "Hill Climbing mejora localmente; los laterales y reinicios le permiten salir de mesetas u óptimos locales.",
    "hc_simple": "Sin laterales ni reinicios, Hill Climbing se detiene en la primera meseta u óptimo local.",
    "ga": "El genético mantiene una población de soluciones y las combina.",
}
METRICAS_BUSQUEDA = ("exito", "ruta", "longitud", "costoTotal", "nodosExpandidos", "tiempoMs", "memoriaKb")
METRICAS_OPT = ("mejorValor", "mejorSolucion", "ruta", "iteraciones", "evaluaciones", "reinicios",
                "tiempoMs", "memoriaKb", "terminacion")


def comparar(resultados, config, criterio=None):
    ok = {a: r for a, r in resultados.items() if not r.get("noEjecutado")}
    excluidos = {a: r["motivo"] for a, r in resultados.items() if r.get("noEjecutado")}
    if not ok:
        return {"comparable": False, "motivo": "Ningún algoritmo pudo ejecutarse", "excluidos": excluidos}
    opt = all(a in OPTIMIZADORES for a in ok)
    if "ga" in ok and len(ok) > 1 and not opt:
        return {"comparable": False, "excluidos": excluidos,
                "motivo": "El genético no resuelve el mismo problema que la búsqueda de caminos"}
    criterio = criterio or ("valor" if opt else "costo")
    if criterio not in CRITERIOS or (criterio == "valor") != opt and criterio not in ("tiempo", "memoria"):
        return {"comparable": False, "excluidos": excluidos,
                "motivo": f"El criterio '{criterio}' no aplica a estos algoritmos"}

    clave, texto, menor = CRITERIOS[criterio]
    if menor is None:
        direccion = config.get("gaDirection" if "ga" in ok else "hcDirection")
        if config.get("tipoProblema") == "laberinto":
            direccion = "minimizar"
        menor = direccion == "minimizar"
        texto += f" ({direccion})"

    nombres = METRICAS_OPT if opt else METRICAS_BUSQUEDA
    tabla = [{"algoritmo": a, **{m: r[m] for m in nombres if m in r}} for a, r in ok.items()]
    validos = {a: r[clave] for a, r in ok.items()
               if r.get(clave) is not None and (opt or r["exito"])}

    limitaciones = ["Resultados válidos solo para esta instancia y configuración."]
    if validos:
        extremo = min(validos.values()) if menor else max(validos.values())
        ganadores = [a for a, v in validos.items() if abs(v - extremo) < 1e-9]
    else:
        extremo, ganadores = None, []

    medidos = ", ".join(f"{a} = {round(v, 4)}" for a, v in validos.items()) or "sin soluciones válidas"
    if len(ok) < 2:
        favorecido, justificacion = "No aplica", "Solo se ejecutó un algoritmo: no hay contraste."
        ganadores = []
    elif not ganadores:
        favorecido, justificacion = "Sin ganador", "Ningún algoritmo encontró una solución válida."
    else:
        if len(ganadores) == len(validos) > 1:
            favorecido = "Empate entre " + ", ".join(ganadores)
        elif len(ganadores) > 1:
            favorecido = "Empate en primer lugar: " + ", ".join(ganadores)
        else:
            favorecido = ganadores[0]
        justificacion = (f"Obtuvo el {'menor' if menor else 'mayor'} {CRITERIOS[criterio][1]} "
                         f"({round(extremo, 4)}). " + " ".join(RAZONES[a] for a in ganadores))

    fallidos = [a for a, r in ok.items() if not opt and not r["exito"]]
    if fallidos:
        limitaciones.append("Sin camino con: " + ", ".join(fallidos) + ".")
    if excluidos:
        limitaciones.append("No ejecutados: " + "; ".join(f"{a} ({m})" for a, m in excluidos.items()) + ".")
    if criterio in ("tiempo", "memoria"):
        limitaciones.append("En problemas pequeños el tiempo y la memoria varían por factores externos.")
    if opt:
        limitaciones.append("La optimización no demuestra haber alcanzado el óptimo global.")
        if "ga" in ok:
            limitaciones.append(f"El genético depende de la semilla ({config.get('seed')}).")
    else:
        ucs = ok.get("ucs")
        if ucs and ucs["exito"]:
            limitaciones.append(f"Costo óptimo demostrado por UCS: {ucs['costoTotal']}.")
        elif ucs:
            limitaciones.append("UCS agotó la frontera: no existe camino entre el inicio y el objetivo.")
        else:
            limitaciones.append("Sin una ejecución de UCS no se demuestra aquí que algún costo sea óptimo.")
        limitaciones.append("Menos pasos no implica menor costo.")

    conclusion = {"criterioPrioritario": texto, "resultadosMedidos": medidos,
                  "algoritmoFavorecido": favorecido, "justificacion": justificacion,
                  "limitaciones": limitaciones}
    graficas = {m: {a: r[m] for a, r in ok.items() if r.get(m) is not None}
                for m in ("costoTotal", "longitud", "nodosExpandidos", "tiempoMs", "memoriaKb",
                          "mejorValor", "evaluaciones")}
    graficas = {m: v for m, v in graficas.items() if v}
    if opt:
        graficas["convergencia"] = {a: r["convergencia"] for a, r in ok.items()}
    return {"comparable": len(ok) > 1, "grupo": "optimizacion" if opt else "busqueda",
            "tabla": tabla, "graficas": graficas, "ganadores": ganadores, "excluidos": excluidos,
            "conclusion": conclusion, "condiciones": config,
            "reporteMarkdown": _reporte(tabla, conclusion, config)}


def _reporte(tabla, c, config):
    columnas = list(dict.fromkeys(k for fila in tabla for k in fila))
    celda = lambda v: " > ".join(v) if isinstance(v, list) else ("-" if v is None else str(round(v, 4) if isinstance(v, float) else v))
    lineas = ["# Reporte comparativo", "", "| " + " | ".join(columnas) + " |", "|" + "---|" * len(columnas)]
    lineas += ["| " + " | ".join(celda(f.get(k)) for k in columnas) + " |" for f in tabla]
    lineas += ["", "## Conclusión",
               f"- Criterio prioritario: {c['criterioPrioritario']}",
               f"- Resultados medidos: {c['resultadosMedidos']}",
               f"- Algoritmo favorecido: {c['algoritmoFavorecido']}",
               f"- Justificación: {c['justificacion']}",
               "- Limitaciones: " + " ".join(c["limitaciones"]),
               "", "## Condiciones experimentales"]
    lineas += [f"- {k}: {v}" for k, v in config.items() if v is not None]
    return "\n".join(lineas)

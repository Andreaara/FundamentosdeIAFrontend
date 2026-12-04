from typing import Any, Dict, List, Literal, Optional

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

import algoritmos as alg
import carga
import comparador
import experto
import servicio

app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])


class AnalisisRequest(BaseModel):
    problemInfo: Dict[str, Any]          # el contenido del archivo JSON, tal cual
    isUndirected: bool = False
    moveCosts: Optional[Dict[str, float]] = None


class ExperimentoRequest(AnalisisRequest):
    start: Optional[str] = None
    goal: Optional[str] = None
    selectedAlgos: List[str] = Field(min_length=1)
    heuristic: Optional[Dict[str, float]] = None
    hcDirection: Literal["minimizar", "maximizar"] = "minimizar"
    hcMaxSteps: int = Field(15, ge=1, le=1000)
    hcAllowLateral: bool = True
    hcMaxLateral: int = Field(4, ge=0, le=100)
    hcRestarts: int = Field(0, ge=0, le=100)
    gaDirection: Literal["minimizar", "maximizar"] = "maximizar"
    gaPopSize: int = Field(8, ge=2, le=500)
    gaGenerations: int = Field(10, ge=1, le=1000)
    gaMutationRate: float = Field(0.1, ge=0, le=1)
    seed: int = 42
    criterio: Optional[Literal["costo", "pasos", "expansiones", "tiempo", "memoria", "valor"]] = None


def _analizar(r):
    try:
        return carga.analizar(r.problemInfo, r.isUndirected, r.moveCosts)
    except ValueError as e:
        raise HTTPException(400, str(e))


@app.post("/api/analizar")
def analizar(r: AnalisisRequest):
    p = _analizar(r)
    res = {k: p[k] for k in ("tipo", "avisos", "ponderado", "reciproco", "es_arbol",
                             "heuristica", "evaluacion", "matriz", "dominio", "valores") if k in p}
    if "grafo" in p:
        res["nodos"] = [alg.txt(n) for n in p["grafo"]]
        res["aristas"] = [{"de": alg.txt(a), "a": alg.txt(b), "costo": c}
                          for a, vs in p["grafo"].items() for b, c in vs]
    return res


@app.post("/api/experimento")
def experimento(r: ExperimentoRequest):
    p = _analizar(r)
    resultados = {}
    for nombre in r.selectedAlgos:
        try:
            resultados[nombre] = servicio.ejecutar(p, nombre.lower(), r)
        except ValueError as e:  # un algoritmo incompatible no detiene a los demás
            resultados[nombre] = {"noEjecutado": True, "motivo": str(e)}
    config = r.model_dump(exclude={"problemInfo"})
    config["tipoProblema"] = p["tipo"]
    return {"avisos": p["avisos"], "resultados": resultados, "configuracion": config,
            "comparacion": comparador.comparar(resultados, config, r.criterio)}


class ExpertoRequest(BaseModel):
    problemInfo: Dict[str, Any]
    respuestas: Dict[str, Any] = {}      # se van acumulando conforme se contesta


@app.post("/api/sistema-experto")
def sistema_experto(r: ExpertoRequest):
    try:
        return experto.consultar(r.problemInfo, r.respuestas)
    except (ValueError, TypeError, KeyError, AttributeError) as e:
        raise HTTPException(400, str(e))

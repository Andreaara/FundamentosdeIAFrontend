export const CASOS_EJEMPLO = {
  grafo_heuristica: {
    nombre: "grafo_heuristica_ruta.json",
    data: {
      grafo: {
        S: [["A", 2], ["B", 4]],
        A: [["C", 2], ["D", 5]],
        B: [["D", 1], ["E", 5]],
        C: [["H", 8]],
        D: [["H", 4]],
        E: [["H", 2]],
        H: []
      },
      heuristica: { S: 7, A: 6, B: 4, C: 6, D: 3, E: 1, H: 0 }
    }
  },
  laberinto_estandar: {
    nombre: "laberinto_4x4.json",
    data: {
      laberinto: [
        [0, 0, 1, 0],
        [1, 0, 1, 0],
        [0, 0, 0, 0],
        [0, 1, 1, 0]
      ]
    }
  },
  optimizacion_genetico: {
    nombre: "paisaje_optimizacion_ag.json",
    data: {
      tipo: "optimizacion",
      problema: "paisaje_discreto",
      dominio: { min: 0, max: 10, paso: 1 },
      valores_objetivo: [1, 3, 7, 9, 6, 4, 5, 8, 12, 10, 7]
    }
  },
  json_defectuoso: {
    nombre: "error_costos_negativos.json",
    data: {
      A: { B: -5, C: 3 },
      B: { D: 2 },
      C: { D: 1 },
      D: {}
    }
  }
};

export function validarArchivoJSON(parsed) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error('La raíz del archivo JSON debe ser un objeto válido.');
  }

  if (parsed.tipo === 'optimizacion' || Array.isArray(parsed.valores_objetivo)) {
    if (!Array.isArray(parsed.valores_objetivo) || parsed.valores_objetivo.length === 0) {
      throw new Error('El esquema de optimización requiere un arreglo "valores_objetivo" no vacío.');
    }
    const min = parsed.dominio?.min ?? 0;
    const max = parsed.dominio?.max ?? parsed.valores_objetivo.length - 1;
    const paso = parsed.dominio?.paso ?? 1;

    return {
      valid: true,
      type: 'optimizacion',
      label: `Optimización Discreta (${parsed.problema || 'Paisaje'})`,
      hasCosts: false,
      hasHeuristic: false,
      isAmbiguousDir: false,
      heuristicNote: 'No aplica (Optimización sobre función objetivo)',
      dominio: { min, max, paso },
      valoresObjetivo: parsed.valores_objetivo,
      nodes: parsed.valores_objetivo.map((_, idx) => String(min + idx * paso))
    };
  }

  if (parsed.laberinto) {
    if (!Array.isArray(parsed.laberinto) || parsed.laberinto.length === 0) {
      throw new Error('El campo "laberinto" debe ser una matriz bidimensional no vacía.');
    }
    const cols = parsed.laberinto[0].length;
    for (let r = 0; r < parsed.laberinto.length; r++) {
      if (!Array.isArray(parsed.laberinto[r]) || parsed.laberinto[r].length !== cols) {
        throw new Error(`Fila ${r} irregular: todas las filas deben tener ${cols} columnas.`);
      }
      for (let c = 0; c < cols; c++) {
        if (parsed.laberinto[r][c] !== 0 && parsed.laberinto[r][c] !== 1) {
          throw new Error(`Valor inválido en (${r},${c}): solo se permite 0 (libre) o 1 (muro).`);
        }
      }
    }
    const freeCells = [];
    parsed.laberinto.forEach((row, r) =>
      row.forEach((val, c) => {
        if (val === 0) freeCells.push(`${r},${c}`);
      })
    );
    if (freeCells.length < 2) {
      throw new Error('El laberinto debe contener al menos dos celdas libres (0).');
    }

    return {
      valid: true,
      type: 'laberinto',
      label: `Laberinto (${parsed.laberinto.length}x${cols})`,
      hasCosts: true,
      hasHeuristic: true,
      isAmbiguousDir: false,
      heuristicNote: 'Distancia Manhattan calculada automáticamente',
      grid: parsed.laberinto,
      nodes: freeCells
    };
  }

  const graphObj = parsed.grafo ? parsed.grafo : parsed;
  const heuristicObj = parsed.heuristica || null;
  const nodes = Object.keys(graphObj);

  if (nodes.length === 0) throw new Error('El grafo no contiene nodos definidos.');

  const adj = {};
  let hasCosts = false;

  for (const u of nodes) {
    const neighbors = graphObj[u];
    adj[u] = [];

    if (Array.isArray(neighbors)) {
      for (const item of neighbors) {
        if (typeof item === 'string') {
          if (!nodes.includes(item)) throw new Error(`Nodo "${u}" apunta al nodo inexistente "${item}".`);
          adj[u].push({ node: item, cost: 1 });
        } else if (Array.isArray(item) && item.length === 2) {
          const [v, cost] = item;
          if (!nodes.includes(v)) throw new Error(`Nodo "${u}" apunta al nodo inexistente "${v}".`);
          if (typeof cost !== 'number') throw new Error(`Costo no numérico en ${u} -> ${v}.`);
          if (cost < 0) throw new Error(`Costo negativo (${cost}) en ${u} -> ${v}. UCS y A* requieren pesos ≥ 0.`);
          hasCosts = true;
          adj[u].push({ node: v, cost });
        } else {
          throw new Error(`Formato de vecinos inválido en el nodo "${u}".`);
        }
      }
    } else if (typeof neighbors === 'object' && neighbors !== null) {
      hasCosts = true;
      for (const [v, cost] of Object.entries(neighbors)) {
        if (!nodes.includes(v)) throw new Error(`Nodo "${u}" apunta al nodo inexistente "${v}".`);
        if (typeof cost !== 'number') throw new Error(`Costo inválido en ${u} -> ${v}.`);
        if (cost < 0) throw new Error(`Costo negativo (${cost}) en ${u} -> ${v}. UCS y A* requieren pesos ≥ 0.`);
        adj[u].push({ node: v, cost });
      }
    } else {
      throw new Error(`Estructura no reconocida para el nodo "${u}".`);
    }
  }

  let allReciprocal = true;
  for (const u of nodes) {
    for (const edge of adj[u]) {
      const back = adj[edge.node]?.find((e) => e.node === u && e.cost === edge.cost);
      if (!back) {
        allReciprocal = false;
        break;
      }
    }
  }

  if (heuristicObj) {
    for (const n of nodes) {
      if (typeof heuristicObj[n] !== 'number') {
        throw new Error(`Falta valor heurístico h(${n}) o no es numérico.`);
      }
    }
  }

  return {
    valid: true,
    type: 'grafo',
    label: hasCosts ? 'Grafo Ponderado' : 'Grafo Sin Costos (Unitario = 1)',
    hasCosts,
    hasHeuristic: Boolean(heuristicObj),
    isAmbiguousDir: !allReciprocal,
    heuristicNote: heuristicObj ? 'Heurística h(n) cargada y validada' : 'Sin heurística h(n)',
    adj,
    heuristic: heuristicObj,
    nodes
  };
}

export function ejecutarAlgoritmos(problemInfo, config) {
  const { type, adj, heuristic, grid, nodes, valoresObjetivo, dominio } = problemInfo;
  const {
    start, goal, selectedAlgos, isUndirected,
    hcDirection, hcMaxSteps, hcAllowLateral, hcRestarts,
    gaDirection, gaPopSize, gaGenerations, gaMutationRate
  } = config;

  const results = {};

  const effectiveAdj = {};
  if (type === 'grafo') {
    nodes.forEach((n) => (effectiveAdj[n] = [...(adj[n] || [])]));
    if (isUndirected) {
      nodes.forEach((u) => {
        (adj[u] || []).forEach(({ node: v, cost }) => {
          if (!effectiveAdj[v].some((e) => e.node === u)) {
            effectiveAdj[v].push({ node: u, cost });
          }
        });
      });
    }
  }

  const getNeighbors = (node) => {
    if (type === 'laberinto') {
      const [r, c] = node.split(',').map(Number);
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      const neighbors = [];
      for (const [dr, dc] of dirs) {
        const nr = r + dr, nc = c + dc;
        if (nr >= 0 && nr < grid.length && nc >= 0 && nc < grid[0].length && grid[nr][nc] === 0) {
          neighbors.push({ node: `${nr},${nc}`, cost: 1 });
        }
      }
      return neighbors;
    }
    return effectiveAdj[node] || [];
  };

  const getH = (node) => {
    if (type === 'laberinto') {
      const [r1, c1] = node.split(',').map(Number);
      const [r2, c2] = goal.split(',').map(Number);
      return Math.abs(r1 - r2) + Math.abs(c1 - c2);
    }
    return heuristic && heuristic[node] !== undefined ? heuristic[node] : 0;
  };

  const reconstructPath = (parents, endNode) => {
    const path = [];
    let curr = endNode;
    while (curr !== null && curr !== undefined) {
      path.unshift(curr);
      curr = parents[curr];
    }
    return path;
  };

  const calcPathCost = (path) =>
    path.slice(0, -1).reduce((acc, n, i) => {
      const edge = getNeighbors(n).find((e) => e.node === path[i + 1]);
      return acc + (edge ? edge.cost : 1);
    }, 0);

  if (selectedAlgos.includes('BFS')) {
    const t0 = performance.now();
    const queue = [start];
    const visited = new Set([start]);
    const parents = { [start]: null };
    const expandedOrder = [];
    const trace = [];
    let step = 1, found = false;

    while (queue.length > 0) {
      const curr = queue.shift();
      expandedOrder.push(curr);
      if (curr === goal) {
        trace.push([step++, curr, `[${queue.join(', ')}]`, Array.from(visited).join(', '), parents[curr] || 'Inicio']);
        found = true;
        break;
      }
      for (const { node: next } of getNeighbors(curr)) {
        if (!visited.has(next)) {
          visited.add(next);
          parents[next] = curr;
          queue.push(next);
        }
      }
      trace.push([step++, curr, `[${queue.join(', ')}]`, Array.from(visited).join(', '), parents[curr] || 'Inicio']);
    }
    const path = found ? reconstructPath(parents, goal) : [];
    results['BFS'] = {
      name: 'BFS (Búsqueda en Anchura)',
      found, path,
      cost: found ? calcPathCost(path) : 0,
      stepsCount: found ? path.length - 1 : 0,
      expandedCount: expandedOrder.length,
      expandedOrder,
      timeMs: (performance.now() - t0).toFixed(3),
      termination: found ? 'Objetivo alcanzado' : 'Sin camino',
      columns: ['Paso', 'Nodo Extraído', 'Frontera (Cola)', 'Nodos Visitados', 'Padre'],
      trace
    };
  }

  if (selectedAlgos.includes('DFS')) {
    const t0 = performance.now();
    const stack = [start];
    const visited = new Set();
    const parents = { [start]: null };
    const expandedOrder = [];
    const trace = [];
    let step = 1, found = false;

    while (stack.length > 0) {
      const curr = stack.pop();
      if (visited.has(curr)) continue;
      visited.add(curr);
      expandedOrder.push(curr);

      if (curr === goal) {
        trace.push([step++, curr, `[${stack.join(', ')}]`, Array.from(visited).join(', '), parents[curr] || 'Inicio']);
        found = true;
        break;
      }
      const neighbors = [...getNeighbors(curr)].reverse();
      for (const { node: next } of neighbors) {
        if (!visited.has(next)) {
          if (parents[next] === undefined) parents[next] = curr;
          stack.push(next);
        }
      }
      trace.push([step++, curr, `[${stack.join(', ')}]`, Array.from(visited).join(', '), parents[curr] || 'Inicio']);
    }
    const path = found ? reconstructPath(parents, goal) : [];
    results['DFS'] = {
      name: 'DFS (Búsqueda en Profundidad)',
      found, path,
      cost: found ? calcPathCost(path) : 0,
      stepsCount: found ? path.length - 1 : 0,
      expandedCount: expandedOrder.length,
      expandedOrder,
      timeMs: (performance.now() - t0).toFixed(3),
      termination: found ? 'Objetivo alcanzado' : 'Sin camino',
      columns: ['Paso', 'Nodo Extraído', 'Frontera (Pila)', 'Nodos Visitados', 'Padre'],
      trace
    };
  }

  if (selectedAlgos.includes('UCS')) {
    const t0 = performance.now();
    const pq = [{ node: start, g: 0 }];
    const bestG = { [start]: 0 };
    const parents = { [start]: null };
    const expandedOrder = [];
    const trace = [];
    let step = 1, found = false;

    while (pq.length > 0) {
      pq.sort((a, b) => a.g - b.g);
      const { node: curr, g } = pq.shift();
      if (g > bestG[curr]) continue;
      expandedOrder.push(curr);

      if (curr === goal) {
        trace.push([step++, curr, '[]', g, parents[curr] || 'Inicio']);
        found = true;
        break;
      }
      for (const { node: next, cost } of getNeighbors(curr)) {
        const newG = g + cost;
        if (bestG[next] === undefined || newG < bestG[next]) {
          bestG[next] = newG;
          parents[next] = curr;
          pq.push({ node: next, g: newG });
        }
      }
      trace.push([step++, curr, `[${pq.map((i) => `${i.node}(g=${i.g})`).join(', ')}]`, g, parents[curr] || 'Inicio']);
    }
    const path = found ? reconstructPath(parents, goal) : [];
    results['UCS'] = {
      name: 'UCS (Costo Uniforme)',
      found, path,
      cost: found ? bestG[goal] : 0,
      stepsCount: found ? path.length - 1 : 0,
      expandedCount: expandedOrder.length,
      expandedOrder,
      timeMs: (performance.now() - t0).toFixed(3),
      termination: found ? 'Objetivo alcanzado (costo mínimo)' : 'Sin camino',
      columns: ['Paso', 'Nodo Extraído', 'Frontera Priorizada', 'g(n)', 'Padre'],
      trace
    };
  }

  if (selectedAlgos.includes('Greedy')) {
    const t0 = performance.now();
    const pq = [{ node: start, h: getH(start) }];
    const visited = new Set([start]);
    const parents = { [start]: null };
    const expandedOrder = [];
    const trace = [];
    let step = 1, found = false;

    while (pq.length > 0) {
      pq.sort((a, b) => a.h - b.h);
      const { node: curr, h } = pq.shift();
      expandedOrder.push(curr);

      if (curr === goal) {
        trace.push([step++, curr, '[]', h, parents[curr] || 'Inicio']);
        found = true;
        break;
      }
      for (const { node: next } of getNeighbors(curr)) {
        if (!visited.has(next)) {
          visited.add(next);
          parents[next] = curr;
          pq.push({ node: next, h: getH(next) });
        }
      }
      trace.push([step++, curr, `[${pq.map((i) => `${i.node}(h=${i.h})`).join(', ')}]`, h, parents[curr] || 'Inicio']);
    }
    const path = found ? reconstructPath(parents, goal) : [];
    results['Greedy'] = {
      name: 'Greedy Best-First Search',
      found, path,
      cost: found ? calcPathCost(path) : 0,
      stepsCount: found ? path.length - 1 : 0,
      expandedCount: expandedOrder.length,
      expandedOrder,
      timeMs: (performance.now() - t0).toFixed(3),
      termination: found ? 'Objetivo alcanzado' : 'Sin camino',
      columns: ['Paso', 'Nodo Expandido', 'Frontera Priorizada', 'h(n)', 'Padre'],
      trace
    };
  }

  if (selectedAlgos.includes('A*')) {
    const t0 = performance.now();
    const pq = [{ node: start, g: 0, h: getH(start), f: getH(start) }];
    const bestG = { [start]: 0 };
    const parents = { [start]: null };
    const expandedOrder = [];
    const trace = [];
    let step = 1, found = false;

    while (pq.length > 0) {
      pq.sort((a, b) => a.f - b.f);
      const { node: curr, g, h, f } = pq.shift();
      if (g > bestG[curr]) continue;
      expandedOrder.push(curr);

      if (curr === goal) {
        trace.push([step++, curr, '[]', g, h, f, parents[curr] || 'Inicio']);
        found = true;
        break;
      }
      for (const { node: next, cost } of getNeighbors(curr)) {
        const newG = g + cost;
        if (bestG[next] === undefined || newG < bestG[next]) {
          bestG[next] = newG;
          parents[next] = curr;
          const nextH = getH(next);
          pq.push({ node: next, g: newG, h: nextH, f: newG + nextH });
        }
      }
      trace.push([step++, curr, `[${pq.map((i) => `${i.node}(f=${i.f})`).join(', ')}]`, g, h, f, parents[curr] || 'Inicio']);
    }
    const path = found ? reconstructPath(parents, goal) : [];
    results['A*'] = {
      name: 'A* (A Estrella)',
      found, path,
      cost: found ? bestG[goal] : 0,
      stepsCount: found ? path.length - 1 : 0,
      expandedCount: expandedOrder.length,
      expandedOrder,
      timeMs: (performance.now() - t0).toFixed(3),
      termination: found ? 'Objetivo alcanzado (óptimo con h admisible)' : 'Sin camino',
      columns: ['Paso', 'Nodo Expandido', 'Frontera', 'g(n)', 'h(n)', 'f(n)', 'Padre'],
      trace
    };
  }

  if (selectedAlgos.includes('Hill Climbing')) {
    const t0 = performance.now();
    const isMax = hcDirection === 'maximizar';
    const maxRestarts = hcRestarts ?? 0;
    const maxSteps = hcMaxSteps || 15;

    let globalBestPath = [];
    let globalBestVal = isMax ? -Infinity : Infinity;
    let globalExpanded = [];
    const trace = [];
    let step = 1;
    let termination = 'Límite de iteraciones alcanzado';
    let reachedGoal = false;

    for (let restart = 0; restart <= maxRestarts; restart++) {
      let curr = restart === 0 ? start : nodes[Math.floor(Math.random() * nodes.length)];
      const localPath = [curr];
      globalExpanded.push(curr);
      let currVal = type === 'optimizacion'
        ? valoresObjetivo[Number(curr)] ?? 0
        : type === 'laberinto'
        ? getH(curr)
        : 0;

      if (restart > 0) {
        trace.push([step++, curr, '-', curr, `Reinicio #${restart}`, currVal]);
      }

      for (let iter = 0; iter < maxSteps; iter++) {
        if (type !== 'optimizacion' && curr === goal) {
          reachedGoal = true;
          termination = 'Objetivo alcanzado';
          break;
        }

        let neighbors = [];
        if (type === 'optimizacion') {
          const idx = Number(curr);
          if (idx - 1 >= 0) neighbors.push({ node: String(idx - 1), val: valoresObjetivo[idx - 1] });
          if (idx + 1 < valoresObjetivo.length) neighbors.push({ node: String(idx + 1), val: valoresObjetivo[idx + 1] });
        } else {
          neighbors = getNeighbors(curr).map((n) => ({
            node: n.node,
            val: type === 'laberinto' ? getH(n.node) : n.cost
          }));
        }

        if (neighbors.length === 0) {
          termination = 'Callejón sin salida / Sin transiciones';
          break;
        }

        neighbors.sort((a, b) => (isMax ? b.val - a.val : a.val - b.val));
        const bestN = neighbors[0];
        const evalStr = neighbors.map((e) => `${e.node}(${e.val})`).join(', ');

        const isFirstStepInGraph = type === 'grafo' && iter === 0;
        const isBetter = isFirstStepInGraph || (isMax ? bestN.val > currVal : bestN.val < currVal);
        const isEqual = !isFirstStepInGraph && bestN.val === currVal;

        if (isBetter) {
          curr = bestN.node;
          currVal = bestN.val;
          localPath.push(curr);
          globalExpanded.push(curr);
          trace.push([step++, localPath[localPath.length - 2], evalStr, curr, 'Mejora', currVal]);
        } else if (isEqual && hcAllowLateral) {
          curr = bestN.node;
          localPath.push(curr);
          globalExpanded.push(curr);
          trace.push([step++, localPath[localPath.length - 2], evalStr, curr, 'Movimiento lateral', currVal]);
        } else {
          termination = isEqual ? 'Meseta alcanzada (laterales desactivados)' : 'Óptimo local alcanzado';
          trace.push([step++, curr, evalStr, 'Ninguno', termination, currVal]);
          break;
        }
      }

      const isGlobalBetter = isMax ? currVal > globalBestVal : currVal < globalBestVal;
      if (globalBestPath.length === 0 || isGlobalBetter || reachedGoal) {
        globalBestVal = currVal;
        globalBestPath = localPath;
      }
      if (reachedGoal) break;
    }

    results['Hill Climbing'] = {
      name: `Hill Climbing (${isMax ? 'Maximizar' : 'Minimizar'})`,
      found: type === 'optimizacion' ? true : reachedGoal,
      path: globalBestPath,
      cost: globalBestVal,
      stepsCount: globalBestPath.length - 1,
      expandedCount: globalExpanded.length,
      expandedOrder: globalExpanded,
      timeMs: (performance.now() - t0).toFixed(3),
      termination,
      columns: ['Paso', 'Estado', 'Vecinos Evaluados', 'Movimiento Elegido', 'Tipo / Reinicio', 'Mejor Valor'],
      trace
    };
  }

  if (selectedAlgos.includes('Algoritmo Genético') && type === 'optimizacion') {
    const t0 = performance.now();
    const isMax = gaDirection === 'maximizar';
    const popSize = gaPopSize || 8;
    const gens = gaGenerations || 10;
    const mutRate = gaMutationRate ?? 0.2;
    const len = valoresObjetivo.length;

    const evalFitness = (idx) => valoresObjetivo[idx];
    let pop = Array.from({ length: popSize }, () => Math.floor(Math.random() * len));
    let evals = 0;
    const trace = [];
    let bestInd = pop[0];
    let bestFit = evalFitness(bestInd);

    for (let g = 1; g <= gens; g++) {
      const scored = pop.map((ind) => {
        evals++;
        return { ind, fit: evalFitness(ind) };
      });
      scored.sort((a, b) => (isMax ? b.fit - a.fit : a.fit - b.fit));

      if (isMax ? scored[0].fit > bestFit : scored[0].fit < bestFit) {
        bestFit = scored[0].fit;
        bestInd = scored[0].ind;
      }

      const avgFit = (scored.reduce((s, x) => s + x.fit, 0) / popSize).toFixed(2);
      trace.push([g, `${bestFit} (x=${bestInd})`, avgFit, popSize, evals]);

      const parents = scored.slice(0, Math.max(2, Math.floor(popSize / 2))).map((s) => s.ind);
      const nextPop = [scored[0].ind];
      while (nextPop.length < popSize) {
        const p1 = parents[Math.floor(Math.random() * parents.length)];
        const p2 = parents[Math.floor(Math.random() * parents.length)];
        let child = Math.round((p1 + p2) / 2);
        if (Math.random() < mutRate) {
          child = Math.min(len - 1, Math.max(0, child + (Math.random() < 0.5 ? -1 : 1)));
        }
        nextPop.push(child);
      }
      pop = nextPop;
    }

    results['Algoritmo Genético'] = {
      name: `Algoritmo Genético (${isMax ? 'Maximizar' : 'Minimizar'})`,
      found: true,
      path: [`x=${bestInd} (valor=${bestFit})`],
      cost: bestFit,
      stepsCount: gens,
      expandedCount: evals,
      expandedOrder: [`x=${bestInd}`],
      timeMs: (performance.now() - t0).toFixed(3),
      termination: `Completadas ${gens} generaciones`,
      columns: ['Generación', 'Mejor Fitness', 'Fitness Promedio', 'Tamaño Población', 'Evaluaciones Acumuladas'],
      trace
    };
  }

  return results;
}
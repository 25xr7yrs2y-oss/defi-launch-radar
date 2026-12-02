export interface FitRow {
  x: number[];
  y: number;
}

export const mean = (values: number[]) => values.reduce((sum, x) => sum + x, 0) / Math.max(1, values.length);

export function quantile(values: number[], q: number): number {
  if (!values.length) return 0;
  const order = [...values].sort((a, b) => a - b);
  const slot = (order.length - 1) * q;
  const low = Math.floor(slot);
  return order[low] + (order[Math.ceil(slot)] - order[low]) * (slot - low);
}

export function sigmoid(x: number): number {
  return 1 / (1 + Math.exp(-x));
}

export function dot(a: number[], b: number[]): number {
  return a.reduce((sum, x, i) => sum + x * b[i], 0);
}

export function logit(p: number): number {
  const rate = Math.max(0.001, Math.min(0.999, p));
  return Math.log(rate / (1 - rate));
}

function solve(matrix: number[][], rhs: number[]): number[] {
  const size = rhs.length;
  for (let i = 0; i < size; i++) {
    const pivot = matrix[i][i];
    for (let j = i + 1; j < size; j++) {
      const ratio = matrix[j][i] / pivot;
      if (ratio === 0) continue;
      for (let k = i + 1; k < size; k++) matrix[j][k] -= ratio * matrix[i][k];
      rhs[j] -= ratio * rhs[i];
    }
  }
  const result = new Array<number>(size).fill(0);
  for (let i = size - 1; i >= 0; i--) {
    let total = rhs[i];
    for (let j = i + 1; j < size; j++) total -= matrix[i][j] * result[j];
    result[i] = total / matrix[i][i];
  }
  return result;
}

/** IRLS with Huber residual weights for multiples, and Bernoulli weights for recording. */
export function regress(rows: FitRow[], penalties: number[], mode: 'value' | 'frequency', huber: number): number[] {
  let weights = penalties.map(() => 0);
  const targets = rows.map(row => row.y);
  weights[0] = mode === 'frequency' ? logit(mean(targets)) : quantile(targets, 0.5);
  const size = weights.length;
  const sparse = rows.map(({x, y}) => ({x, y, active: x.flatMap((v, i) => v === 0 ? [] : [i])}));
  for (let iteration = 0; iteration < 20; iteration++) {
    const matrix = penalties.map((penalty, i) => penalties.map((_, j) => i === j ? penalty : 0));
    const rhs = penalties.map(() => 0);
    for (const {x, y, active} of sparse) {
      let current = 0;
      for (const col of active) current += weights[col] * x[col];
      let observation = y;
      let weight = Math.min(1, huber / (Math.abs(y - current) || 1));
      if (mode === 'frequency') {
        const probability = sigmoid(current);
        weight = Math.max(0.00001, probability * (1 - probability));
        observation = current + (y - probability) / weight;
      }
      for (const col of active) {
        const column = x[col] * weight;
        rhs[col] += column * observation;
        for (const other of active) matrix[col][other] += column * x[other];
      }
    }
    const next = solve(matrix, rhs);
    const change = Math.max(...weights.map((v, i) => Math.abs(next[i] - v)));
    weights = next;
    if (change < 0.000005) break;
  }
  return weights;
}

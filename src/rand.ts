export function rand(a: number, b?: number): number {
  if (b === undefined) {
    return Math.floor(Math.random() * a);
  } else {
    return Math.floor(Math.random() * (b - a + 1)) + a;
  }
}

export function pick<T>(a: T[]) {
  return a[rand(a.length)];
}

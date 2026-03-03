type Listener = (count: number) => void;

let count = 0;
const listeners = new Set<Listener>();

export function addGlobalRequest() {
  count += 1;
  listeners.forEach((l) => l(count));
}

export function removeGlobalRequest() {
  count = Math.max(0, count - 1);
  listeners.forEach((l) => l(count));
}

export function subscribe(fn: Listener) {
  listeners.add(fn);
  fn(count);
  return () => listeners.delete(fn);
}

export function getCount() {
  return count;
}

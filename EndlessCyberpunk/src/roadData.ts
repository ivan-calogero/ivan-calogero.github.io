export const lengths = [4.14, 6.6, 9, 15.8, 11.4];
export const widths = [1.91, 2.24, 2.46, 2.56, 2.52];
export function random(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export const seed = Number(
  new URLSearchParams(location.search).get("seed") ?? 8817,
);
export const lanes = [-7.6, -3.8, 0, 3.8, 7.6];

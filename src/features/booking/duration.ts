export function formatDuration(min: number, max = min) {
  return min === max ? `${min} хв` : `${min}–${max} хв`;
}

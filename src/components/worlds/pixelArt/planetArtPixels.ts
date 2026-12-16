// How many art pixels a planet shown size CSS pixels across is drawn with.
// Small icons show one art pixel per CSS pixel; larger ones scale each art
// pixel up by half again, so the pixel look stays visible.
export function planetArtPixels(size: number): number {
  return size <= 30 ? size : Math.round((size * 2) / 3);
}

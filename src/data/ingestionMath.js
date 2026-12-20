import { chunks } from './federatedMath.js';
export function daily([docs, percent, tokens, hours]) {
  const changed = Math.round((docs * percent) / 100);
  const [pieces, input] = chunks([tokens, 500, 100]);
  return [
    changed,
    changed * pieces,
    changed * input,
    Math.ceil((changed * input) / (60 * hours)),
  ];
}
export function backfill([millions, quota, util, hours]) {
  const effective = (quota * util) / 100;
  const duration = (millions * 1e6) / effective / 60;
  return [effective, duration, duration / 24, Math.ceil(duration / hours)];
}
export function spend([docs, percent, pages, ocrRate, embeddingRate]) {
  const ocr = ((docs * percent) / 100) * pages * ocrRate;
  const embed = ((docs * 2400) / 1e6) * embeddingRate;
  return [ocr, embed, ocr + embed];
}

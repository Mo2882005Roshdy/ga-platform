export type Inst = { symbol: string; pip: number; contract: number; quote: "USD" | "JPY" };
export const INSTRUMENTS: Inst[] = [
  { symbol: "XAUUSD", pip: 0.1, contract: 100, quote: "USD" },      // 1 pip = 0.10 (broker dependent), 100 oz per lot
  { symbol: "EURUSD", pip: 0.0001, contract: 100000, quote: "USD" },
  { symbol: "GBPUSD", pip: 0.0001, contract: 100000, quote: "USD" },
  { symbol: "USDJPY", pip: 0.01, contract: 100000, quote: "JPY" },
  { symbol: "GBPJPY", pip: 0.01, contract: 100000, quote: "JPY" },
];
export const getInst = (s: string) => INSTRUMENTS.find((i) => i.symbol === s)!;

/** Value of 1 pip for 1 standard lot, in USD. JPY-quoted pairs need the current USDJPY rate (user supplied). */
export function pipValuePerLot(i: Inst, usdjpy: number): number {
  const q = i.pip * i.contract;
  return i.quote === "USD" ? q : usdjpy > 0 ? q / usdjpy : NaN;
}
export const pipsBetween = (i: Inst, a: number, b: number) => Math.abs(a - b) / i.pip;
export const lotsForRisk = (riskUsd: number, slPips: number, pvLot: number) => riskUsd / (slPips * pvLot);
export const floorLots = (l: number) => Math.floor(l * 100) / 100;   // never round risk up
export function rr(side: "BUY" | "SELL", entry: number, sl: number, tp: number) {
  const risk = side === "BUY" ? entry - sl : sl - entry, reward = side === "BUY" ? tp - entry : entry - tp;
  if (risk <= 0 || reward <= 0) return null;
  const ratio = reward / risk; return { ratio, breakEvenWinRate: 100 / (1 + ratio) };
}
export function compound(start: number, monthlyPct: number, months: number, monthlyDeposit: number) {
  const rows: { m: number; balance: number }[] = []; let b = start;
  for (let m = 1; m <= months; m++) { b = b * (1 + monthlyPct / 100) + monthlyDeposit; rows.push({ m, balance: b }); }
  return rows;
}
export const fmt = (n: number, d = 2) => (Number.isFinite(n) ? n.toLocaleString("en-US", { maximumFractionDigits: d }) : "—");

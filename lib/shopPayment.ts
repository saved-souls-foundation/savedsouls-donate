import { fetchPrintifyProduct } from "@/lib/printify";

type Line = { product_id: string; variant_id: number; quantity: number };

/** Reservekoersen, gelijk aan die in CartContext. */
const FALLBACK_RATES: Record<string, number> = { USD: 1, EUR: 0.92, THB: 35 };
/** Ruimte voor koersverschil tussen browser en server. */
const TOLERANCE = 0.03;

/** Totaal in dollarcenten volgens Printify, of null als een product of variant niet bestaat. */
export async function expectedTotalUsdCents(lines: Line[]): Promise<number | null> {
  let total = 0;
  for (const line of lines) {
    const product = await fetchPrintifyProduct(line.product_id);
    const variant = product?.variants.find((v) => v.id === line.variant_id);
    if (!variant || !(variant.price > 0)) return null;
    total += variant.price * line.quantity;
  }
  return total;
}

async function usdRate(currency: string): Promise<number | null> {
  if (!Object.hasOwn(FALLBACK_RATES, currency)) return null;
  if (currency === "USD") return 1;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/USD", {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    const json = (await res.json()) as { rates?: Record<string, number> };
    const rate = json.rates?.[currency];
    if (res.ok && typeof rate === "number" && rate > 0) return rate;
  } catch {
    // reservekoers hieronder
  }
  return FALLBACK_RATES[currency];
}

export async function isAmountSufficient(
  amount: number,
  currency: string | undefined,
  expectedUsdCents: number
): Promise<boolean> {
  if (!Number.isFinite(amount) || amount <= 0 || !currency) return false;
  const rate = await usdRate(currency);
  if (rate === null) return false;
  // De browser kan op de reservekoers zijn teruggevallen; accepteer de laagste van de twee.
  const lowest = Math.min(rate, FALLBACK_RATES[currency]);
  return amount >= (expectedUsdCents / 100) * lowest * (1 - TOLERANCE);
}

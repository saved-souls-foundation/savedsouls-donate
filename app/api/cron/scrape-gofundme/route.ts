/**
 * Cron: scrapet GoFundMe campaign (raised, laatste donaties) en slaat op in campaign_stats.
 * Alleen toegankelijk met CRON_SECRET (Authorization: Bearer <CRON_SECRET>).
 * Schedule: 0 20 1,15 * * (2x per maand, de 1e en 15e om 20:00 UTC; kost geen AI-tokens)
 * Vindt hij geen geldig bedrag, dan blijft het laatst opgeslagen bedrag staan.
 */
import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { CAMPAIGN_STATS_ID } from "@/lib/campaign-stats";

const GOFUNDME_URL =
  "https://www.gofundme.com/f/300-dogs-fighting-to-survive-in-thailand-be-their-hope";
const GOAL_EUR = 120_000;

type DonationEntry = { name: string; amount: number; currency: string };

const UI_LABELS = new Set([
  "skip to content", "share", "read more", "read story", "donate", "see all",
  "see top", "recent donation", "top donation", "organizer", "message", "new",
]);

function parseDonationsFromHtml(html: string): DonationEntry[] {
  const donations: DonationEntry[] = [];
  // Alleen "Name donated €100" — echte donorregels
  const donatedRe = /([A-Za-zÀ-ÿ\s]+)\s+donated\s+€\s*([\d.,]+)/gi;
  let m: RegExpExecArray | null;
  while ((m = donatedRe.exec(html)) !== null) {
    const name = m[1].trim();
    const amount = parseInt(m[2].replace(/[.,\s]/g, ""), 10);
    const nameLower = name.toLowerCase();
    if (
      name.length >= 2 &&
      name.length <= 50 &&
      !Number.isNaN(amount) &&
      amount > 0 &&
      amount < 100_000 &&
      !UI_LABELS.has(nameLower) &&
      !/^\d+$/.test(name)
    ) {
      donations.push({ name, amount, currency: "EUR" });
    }
  }
  // Unieke donaties, laatste 5
  const seen = new Set<string>();
  const unique = donations.filter((d) => {
    const key = `${d.name}-${d.amount}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
  return unique.slice(-5);
}

type GoFundMeFundraiser = {
  slug?: string;
  currentAmount?: { amount?: number };
  goalAmount?: { amount?: number };
};

/** Leest opgehaald bedrag en doel (hele euro's) uit de __NEXT_DATA__ van GoFundMe. */
function parseAmountsFromHtml(html: string): { raised: number; goal: number } | null {
  const match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
  if (!match) return null;
  try {
    const state: Record<string, unknown> =
      JSON.parse(match[1])?.props?.pageProps?.__APOLLO_STATE__ ?? {};
    const slug = GOFUNDME_URL.split("/").pop();
    const fundraiser = Object.entries(state)
      .filter(([key]) => key.startsWith("Fundraiser:"))
      .map(([, value]) => value as GoFundMeFundraiser)
      .find((f) => f.slug === slug);
    const raised = Math.round(Number(fundraiser?.currentAmount?.amount));
    const goal = Math.round(Number(fundraiser?.goalAmount?.amount));
    if (!(raised > 0)) return null;
    return { raised, goal: goal > 0 ? goal : GOAL_EUR };
  } catch (e) {
    console.error("[cron/scrape-gofundme] __NEXT_DATA__ parse error:", e);
    return null;
  }
}

export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const cronSecret = process.env.CRON_SECRET;
  const authHeader = request.headers.get("authorization");
  const token = authHeader?.replace(/^Bearer\s+/i, "").trim() ?? "";
  if (cronSecret && token !== cronSecret) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let html: string;
  try {
    const res = await fetch(GOFUNDME_URL, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    html = await res.text();
  } catch (e) {
    console.error("[cron/scrape-gofundme] fetch error:", e);
    return NextResponse.json(
      { success: false, error: String(e) },
      { status: 502 }
    );
  }

  const amounts = parseAmountsFromHtml(html);
  if (!amounts) {
    // Nooit 0 wegschrijven: het vorige bedrag blijft zichtbaar op de site.
    console.error("[cron/scrape-gofundme] geen bedrag gevonden; opgeslagen bedrag blijft staan");
    return NextResponse.json(
      { success: false, error: "Geen bedrag gevonden op de GoFundMe-pagina" },
      { status: 502 }
    );
  }
  const { raised, goal } = amounts;

  const donations = parseDonationsFromHtml(html);

  const admin = createAdminClient();
  const row = {
    id: CAMPAIGN_STATS_ID,
    raised_eur: raised,
    goal_eur: goal,
    // Geen donaties gevonden? Dan de opgeslagen lijst niet leegmaken.
    ...(donations.length > 0 && {
      donations: donations as unknown as Record<string, unknown>[],
    }),
    gofundme_url: GOFUNDME_URL,
    updated_at: new Date().toISOString(),
  };

  const { error } = await admin.from("campaign_stats").upsert(row, {
    onConflict: "id",
  });

  if (error) {
    console.error("[cron/scrape-gofundme] upsert error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    success: true,
    raised,
    goal,
    donations,
  });
}

import { NextResponse } from "next/server";
import { routing } from "@/i18n/routing";

const BASE_URL = "https://www.savedsouls-foundation.org";
const LOCALES = routing.locales;

const disallow = [
  "/admin",
  "/api/",
  // /go = doorstuurpagina naar Wikipedia; elke ?url= is uniek en ongecachet, dus crawlers kosten hier function-aanroepen
  "/go",
  ...LOCALES.flatMap((l) => [`/${l}/go`, `/${l}/admin`, `/${l}/portal`]),
].map((path) => `Disallow: ${path}`).join("\n");

const body = `# AI Content Signals: vindbaar in zoekmachines en AI-antwoorden, niet voor training
User-agent: *
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
${disallow}

User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: Google-Extended
User-agent: Anthropic-AI
User-agent: Claude-Web
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: Amazonbot
User-agent: DuckAssistBot
User-agent: meta-externalagent
User-agent: MistralAI-User
User-agent: CCBot
User-agent: Cohere-AI
User-agent: Bytespider
Content-Signal: search=yes, ai-input=yes, ai-train=no
Allow: /
${disallow}

Host: ${BASE_URL}
Sitemap: ${BASE_URL}/sitemap.xml
Sitemap: ${BASE_URL}/news-sitemap.xml
`;

export async function GET() {
  return new NextResponse(body, {
    headers: { "Content-Type": "text/plain" },
  });
}

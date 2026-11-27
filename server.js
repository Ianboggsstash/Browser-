import express from "express";
import * as cheerio from "cheerio";

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.static("public", { extensions: ["html"] }));

// Search-only backend: it fetches DuckDuckGo result pages, not arbitrary URLs.
app.get("/api/search", async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 240);
  if (!q) return res.status(400).json({ error: "Enter something to search." });

  try {
    const url = new URL("https://html.duckduckgo.com/html/");
    url.searchParams.set("q", q);
    const response = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; BoogleBrome/1.0)" },
      signal: AbortSignal.timeout(12000)
    });
    if (!response.ok) throw new Error(`DuckDuckGo returned ${response.status}`);

    const html = await response.text();
    const $ = cheerio.load(html);
    const results = [];

    $(".result").each((_, element) => {
      const node = $(element);
      const link = node.find("a.result__a").first();
      const title = link.text().trim();
      let href = link.attr("href") || "";
      const snippet = node.find(".result__snippet").text().trim();

      // DDG may wrap results in a redirect URL. Resolve the actual destination.
      try {
        const parsed = new URL(href, "https://duckduckgo.com");
        const redirect = parsed.searchParams.get("uddg");
        if (redirect) href = decodeURIComponent(redirect);
      } catch {}

      if (title && /^https?:\/\//i.test(href)) {
        results.push({ title, url: href, snippet });
      }
    });

    res.setHeader("Cache-Control", "public, max-age=60");
    res.json({ query: q, results: results.slice(0, 20) });
  } catch (error) {
    res.status(502).json({
      error: "DuckDuckGo search couldn't load right now. Try again in a moment."
    });
  }
});

app.get("*", (req, res) => res.sendFile(new URL("./public/index.html", import.meta.url).pathname));

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Boogle Brome running on port ${PORT}`);
});

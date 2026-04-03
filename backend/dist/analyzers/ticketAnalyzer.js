import fs from "node:fs";
import path from "node:path";
// Load JSON config at runtime (avoids ESM JSON import-attribute issues in tests).
const ticketRulesPath = path.resolve(process.cwd(), "src/config/ticketRules.json");
const rules = JSON.parse(fs.readFileSync(ticketRulesPath, "utf-8"));
function normalize(text) {
    return text.trim().toLowerCase();
}
function findPhraseMatches(text, phrases) {
    const out = [];
    for (const phrase of phrases) {
        const p = phrase.toLowerCase().trim();
        if (!p)
            continue;
        if (text.includes(p))
            out.push(p);
    }
    return out;
}
function clamp01(n) {
    return Math.max(0, Math.min(1, n));
}
// Custom rule (required): security incidents get special prioritization.
function applySecurityCustomRule(message, analysis) {
    const securityPhrases = rules.urgencyKeywords.security ?? [];
    const security = findPhraseMatches(message, securityPhrases);
    if (security.length === 0)
        return analysis;
    return {
        ...analysis,
        category: "Account",
        priority: "P0",
        signals: Array.from(new Set([...analysis.signals, "security", ...security])),
        urgencyKeywords: Array.from(new Set([...analysis.urgencyKeywords, ...security]))
    };
}
export function analyzeTicket(message) {
    const normalized = normalize(message);
    const r = rules;
    // 1) Category classification by keyword matches.
    const categoryScores = {};
    const keywordMatchesByCategory = {};
    for (const category of Object.keys(r.categories)) {
        const phrases = r.categories[category].keywords;
        const matches = findPhraseMatches(normalized, phrases);
        keywordMatchesByCategory[category] = matches;
        categoryScores[category] = matches.length;
    }
    const sortedCats = Object.entries(categoryScores).sort((a, b) => b[1] - a[1]);
    const best = sortedCats[0];
    const second = sortedCats[1];
    let category = r.defaultCategory ?? "Other";
    if (best && best[1] > 0) {
        category = best[0];
    }
    // If tie, prefer category with more specific matches (use phrase length as proxy).
    if (best && second && best[1] === second[1] && best[1] > 0) {
        const bestMatches = keywordMatchesByCategory[best[0]] ?? [];
        const secondMatches = keywordMatchesByCategory[second[0]] ?? [];
        const bestAvg = bestMatches.reduce((s, x) => s + x.length, 0) / bestMatches.length;
        const secondAvg = secondMatches.reduce((s, x) => s + x.length, 0) / secondMatches.length;
        category = (bestAvg >= secondAvg ? best[0] : second[0]);
    }
    // 2) Urgency keywords and priority scoring.
    const urgencyKeywords = new Set();
    const signals = [];
    for (const [_bucket, phrases] of Object.entries(r.urgencyKeywords)) {
        const matches = findPhraseMatches(normalized, phrases);
        matches.forEach((m) => urgencyKeywords.add(m));
    }
    for (const s of r.prioritySignals) {
        const phrase = s.keyword;
        if (normalized.includes(phrase)) {
            signals.push(phrase);
        }
    }
    // Priority derived from signal strengths + category.
    // Base priority: category influences severity, but urgency signals win.
    let priorityScore = 0;
    for (const s of r.prioritySignals) {
        const phrase = s.keyword;
        if (!normalized.includes(phrase))
            continue;
        if (s.priority === "P0")
            priorityScore += 4;
        if (s.priority === "P1")
            priorityScore += 3;
        if (s.priority === "P2")
            priorityScore += 2;
        if (s.priority === "P3")
            priorityScore += 1;
    }
    // Category influence: technical/account problems more severe.
    if (category === "Technical" || category === "Account")
        priorityScore += 1;
    if (category === "Billing")
        priorityScore += 0.5;
    if (category === "Feature Request")
        priorityScore -= 0.25;
    // Map score to priority.
    let priority = "P3";
    if (priorityScore >= 6)
        priority = "P0";
    else if (priorityScore >= 4.5)
        priority = "P1";
    else if (priorityScore >= 3)
        priority = "P2";
    // Extract relevant keywords: union of category keywords + urgency keyword matches.
    const rawKeywords = new Set();
    if (category !== "Other") {
        for (const kw of keywordMatchesByCategory[category] ?? [])
            rawKeywords.add(kw);
    }
    for (const uk of urgencyKeywords)
        rawKeywords.add(uk);
    const keywords = Array.from(rawKeywords).slice(0, r.maxKeywords);
    const urgencyK = Array.from(urgencyKeywords);
    // 3) Confidence:
    // - category confidence from relative best-match count
    // - priority from urgency + signal strength
    const bestScore = best?.[1] ? Number(best[1]) : 0;
    const secondScore = second?.[1] ? Number(second[1]) : 0;
    const categoryConfidence = bestScore === 0 ? 0 : clamp01((bestScore - secondScore * 0.4) / Math.max(1, bestScore));
    const priorityConfidence = clamp01(priorityScore / 10);
    const confidence = clamp01(r.confidenceTuning.base +
        bestScore * r.confidenceTuning.categoryWeight * 0.25 +
        priorityConfidence * r.confidenceTuning.priorityWeight);
    const baseAnalysis = {
        category: category ?? "Other",
        priority,
        signals: Array.from(new Set(signals)).slice(0, 8),
        urgencyKeywords: urgencyK,
        keywords,
        confidence
    };
    // Apply required custom security rule (overrides category/priority).
    return applySecurityCustomRule(normalized, baseAnalysis);
}

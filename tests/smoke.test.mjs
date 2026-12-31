import assert from "node:assert";
import { existsSync, readFileSync } from "node:fs";
const required = [".gitignore","LICENSE","CONTRIBUTING.md","CODE_OF_CONDUCT.md","SECURITY.md","CHANGELOG.md",".env.example",".editorconfig",".prettierrc.json","eslint.config.js",".github/CODEOWNERS",".github/workflows/ci.yml"];
for (const f of required) assert.ok(existsSync(f), `missing ${f}`);
const readme = readFileSync("README.md","utf8");
assert.ok(readme.includes("https://audit.productbyronee.me"), "README must link the individual live app URL");
assert.ok(readme.includes("Full Executive Portfolio"), "README must keep portfolio separate");
assert.ok(!/[A-Za-z0-9._%+-]+\x40[A-Za-z0-9.-]+\.[A-Za-z]{2,}/.test(readme.replace(/[^\s@]+@example\.invalid/g, "")), "no real email-shaped value in README");
const html = readFileSync("index.html", "utf8") + readFileSync("src/styles.css", "utf8") + readFileSync("src/app.js", "utf8");
// Theme regression: redesign variables must follow the active theme, and the
// always-dark hero must keep light-on-teal text in both themes.
assert.ok(html.includes('[data-theme="dark"]{--re-bg:#062b29'), "dark redesign variables scoped to dark theme");
assert.ok(html.includes('<script src="theme.js"></script>'), "external pre-paint theme script");
assert.ok(html.includes(".hero{--re-ink:#f2fbf7"), "hero text stays light on dark teal in both themes");
assert.ok(html.includes("input::placeholder,textarea::placeholder{color:var(--muted);opacity:1}"), "themed placeholder colour");
assert.ok(html.includes('setAttribute("aria-pressed"'), "theme toggle exposes aria-pressed");
console.log("ai-product-audit-scorecard smoke tests passed");

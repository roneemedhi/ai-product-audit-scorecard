import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#12211f", "#f4f6f5"],
  ["#12211f", "#ffffff"],
  ["#42544d", "#f4f6f5"],
  ["#42544d", "#ffffff"],
  ["#0a5a4f", "#f4f6f5"],
  ["#0a5a4f", "#ffffff"],
  ["#a83a22", "#ffffff"],
  ["#166544", "#ffffff"],
  ["#eef4f1", "#0c1514"],
  ["#eef4f1", "#14201e"],
  ["#a7b8b2", "#0c1514"],
  ["#a7b8b2", "#14201e"],
  ["#7fd1c0", "#0c1514"],
  ["#7fd1c0", "#14201e"],
  ["#ff9a7d", "#14201e"],
  ["#6fd3a3", "#14201e"],
  ["#231400", "#e9a13b"],
  ["#06231e", "#2dd4bf"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("ai-product-audit-scorecard theme contrast tests passed");

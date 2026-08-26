import { readFileSync, writeFileSync } from "node:fs";

const stringsXml = readFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/unzipped/xl/sharedStrings.xml",
  "utf8",
);

function decode(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#xA;/g, "\n");
}

const shared = [];
for (const match of stringsXml.matchAll(/<si>([\s\S]*?)<\/si>/g)) {
  const texts = [...match[1].matchAll(/<t[^>]*>([\s\S]*?)<\/t>/g)].map((x) =>
    decode(x[1]),
  );
  shared.push(texts.join(""));
}

writeFileSync(
  "C:/Users/SERAJ/AppData/Local/Temp/mis2-xlsm/shared-strings.txt",
  shared.map((s, i) => `${i}\t${s.replaceAll("\n", "\\n")}`).join("\n"),
  "utf8",
);
console.log("count", shared.length);
for (const [i, s] of shared.entries()) {
  if (
    s.includes("পৃষ্ঠা") ||
    s.includes("ইউনি") ||
    s.includes("খাবার") ||
    s.includes("কনডম") ||
    s.includes("ইনজেক") ||
    s.includes("পুরাতন") ||
    s.includes("নতুন") ||
    s.includes("মোট") ||
    s.includes("সর্বমোট") ||
    s.includes("স্বাভাবিক") ||
    s.includes("প্রসব") ||
    s.includes("এমআইএস") ||
    s.includes("মাস") ||
    s.includes("Report-P1")
  ) {
    console.log(i, JSON.stringify(s));
  }
}

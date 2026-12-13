import { readFileSync, writeFileSync } from "node:fs";
const kb = JSON.parse(readFileSync("data/authorities.json", "utf8"));
writeFileSync(
  "data/authorities.mjs",
  "// Generated from data/authorities.json - edit the JSON, then run: node scripts/build-kb.mjs\n" +
    "export const AUTHORITIES = " + JSON.stringify(kb, null, 2) + ";\n"
);
const discoms = JSON.parse(readFileSync("data/discoms.json", "utf8"));
writeFileSync(
  "data/discoms.mjs",
  "// Generated from data/discoms.json - edit the JSON, then run: node scripts/build-kb.mjs\n" +
    "export const STATES = " + JSON.stringify(discoms.states, null, 2) + ";\n"
);
console.log("built data/authorities.mjs with", kb.length, "authority types and", Object.keys(discoms.states).length, "states");

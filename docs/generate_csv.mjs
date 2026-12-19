import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rows = [
  ["TC-01","Zero integer","toGole / golePairs / goleCount","Boundary","0","\"00\" / [\"00\"] / 1","Pass","Single zero pads to 1 pair"],
  ["TC-02","Zero string","toGole / fromGole","Boundary","\"0\"","\"00\" / 0","Pass","Matches numeric zero"],
  ["TC-03","Single digit odd","toGole / golePairs","Boundary","7","\"07\" / [\"07\"]","Pass","Left-padded with 0"],
  ["TC-04","Upper 1-pair","toGole / golePairs","Boundary","99","\"99\" / [\"99\"]","Pass","Max value in 1 Gole symbol"],
  ["TC-05","Lower 2-pair","toGole / golePairs","Boundary","100","\"0100\" / [\"01\",\"00\"]","Pass","Odd length 3 -> 4 digits"],
  ["TC-06","2-pair boundary +1","toGole / golePairs","Boundary","101","\"0101\" / [\"01\",\"01\"]","Pass",""],
  ["TC-07","Upper 2-pair","toGole / goleCount","Boundary","9999","\"9999\" / 2","Pass","Max value in 2 Gole symbols"],
  ["TC-08","Odd length 3","toGole / golePairs","Boundary","123","\"0123\" / [\"01\",\"23\"]","Pass",""],
  ["TC-09","Even length 6","toGole / goleCount","Functional","123456","\"123456\" / 3","Pass","No extra padding"],
  ["TC-10","minPairs option","toGole(7, {minPairs:2})","Functional","7 (minPairs:2)","\"0007\" / [\"00\",\"07\"]","Pass","Pads to 2 symbols"],
  ["TC-11","Leading zeros ID","toGole / golePairs","Identifier","\"0007\", \"00123\"","\"0007\", \"000123\"","Pass","Preserves leading zeros as string"],
  ["TC-12","minPairs smaller","toGole(123456, {minPairs:2})","Boundary","123456 (minPairs:2)","\"123456\"","Pass","Never truncates"],
  ["TC-13","PUA range constants","GOLE_PUA_BASE / END","Functional","constants","0xE441..0xE4A4 (100 chars)","Pass","Exact 100-symbol span"],
  ["TC-14","PUA encoding","toGolePUA(123)","Functional","123","[U+E442, U+E458]","Pass","0xE441+1, 0xE441+23"],
  ["TC-15","PUA ID round-trip","fromGolePUA(toGolePUA)","Round-trip","\"000012345678901234567890\"","Exact 24-digit string","Pass","Leading zeros kept"],
  ["TC-16","fromGole both builds","fromGole","Round-trip","\"0123\", toGolePUA(12.5)","123, 12.5","Pass","Decodes Ligature & PUA"],
  ["TC-17","50-digit ID string","golePairs / fromGolePUA","Boundary","50-digit string","25 pairs / exact string","Pass","Lossless via strings"],
  ["TC-18","20-digit Number loss","fromGole","Negative / Limit","\"12345678901234567890\"","12345678901234567000","Pass","Documents IEEE-754 precision loss"],
  ["TC-19","BigInt > MAX_SAFE_INT","toGole / goleCount","Boundary","1863486135148634156n","\"01863486135148634156\" / 10","Pass",""],
  ["TC-20","Negative integer","toGole / fromGole","Negative","-123","\"-0123\" / -123","Pass","Minus sign preserved"],
  ["TC-21","Odd fraction & unit","toGole","Functional","12.5, -4.5, \"-4.5 kg\"","\"12.50\", \"-04.50\", \"-04.50 kg\"","Pass","Right-pads fraction"],
  ["TC-22","Fixed decimals rounding","toGole({decimals:2})","Boundary","12747.2, \"1.005\"","\"012747.20\", \"01.01\"","Pass","Half away from zero"],
  ["TC-23","Mixed text & dates","toGole","Functional","\"Due 20/11/2026 at 9:05\"","\"Due 20/11/2026 at 09:05\"","Pass","Per-run padding"],
  ["TC-24","Grouping separator","toGole({grouping:\",\"})","Functional","\"Total 1,234.5 kg\"","\"Total 1234.50 kg\"","Pass","Removes comma in mixed text"],
  ["TC-25","Screen-reader label","goleLabel","Accessibility","123, 12747.2 (decimals:2)","\"123\", \"12747.20\"","Pass","Plain decimal text"],
  ["TC-26","HTML wrapper output","goleHTML","Accessibility","1234.5","role='img' aria-label='1234.5'","Pass","Font scoped to .gole digits only"],
  ["TC-27","INR currency format","goleCurrency","Functional","1234.5, \"INR\", \"en-IN\"","\"₹1234.50\"","Pass","No thousands sep in Gole text"],
  ["TC-28","goleSymbol bounds","goleSymbol","Boundary","0, 99, (0, 'pua')","\"00\", \"99\", U+E441","Pass",""],
  ["TC-29","Empty string","toGole / golePairs","Negative","\"\"","\"\" / []","Pass","Permissive passthrough (does not throw)"],
  ["TC-30","Internal whitespace","toGole","Negative","\"  12 34  \"","\"  1234  \"","Pass","Space grouping collapsed in single-num"],
  ["TC-31","NaN & Infinity","toGole / parseDecimal","Negative","NaN, Infinity","\"NaN\", \"Infinity\", null","Pass","Measured permissive behavior"],
  ["TC-32","Invalid fromGole","fromGole","Negative","\"not-a-number\", \"\"","NaN, NaN","Pass",""],
  ["TC-33","Unicode lookalikes","toGole","Negative","\"١٢٣\", \"１２３\", \"१२३\"","Unchanged passthrough","Pass","Not converted or rejected by core"],
  ["TC-34","Invalid date label","goleDate / goleDateLabel","Negative","\"2026-11-20\", \"not-a-date\"","\"20/11/2026\", \"\"","Pass",""],
  ["TC-35","Property round-trip","fromGole(toGole/PUA)","Property","200 random ints [0..1e12]","=== original n","Pass","fast-check (200 runs)"],
  ["TC-36","Property ID lossless","fromGolePUA(toGolePUA)","Property","200 random 1..60 digit strs","=== padInteger(id)","Pass","fast-check (200 runs)"]
];

const header = ["Test ID","Title","Function(s)","Type","Input","Expected Output","Status","Notes"];
const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
const csv = [header.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n");
const outPath = path.join(__dirname, "Gole_Core_Test_Cases.csv");
fs.writeFileSync(outPath, "\uFEFF" + csv, "utf8");
console.log(`Wrote ${rows.length} test cases to ${outPath}`);

const fc = require("fast-check");
const g = require("@gole-number-system/gole-core");

const FC_RUNS = Number(process.env.FC_NUM_RUNS || 200);

describe("Gole Core v1.0.0 — Boundary & Core Conversion Tests", () => {
  test("TC-01: toGole(0) pads single zero to one pair '00'", () => {
    expect(g.toGole(0)).toBe("00");
    expect(g.golePairs(0)).toEqual(["00"]);
    expect(g.goleCount(0)).toBe(1);
  });

  test("TC-02: toGole('0') matches numeric zero", () => {
    expect(g.toGole("0")).toBe("00");
    expect(g.fromGole("00")).toBe(0);
  });

  test("TC-03: single-digit integer 7 pads left to '07'", () => {
    expect(g.toGole(7)).toBe("07");
    expect(g.golePairs(7)).toEqual(["07"]);
    expect(g.goleCount(7)).toBe(1);
  });

  test("TC-04: upper single-pair boundary 99 stays '99'", () => {
    expect(g.toGole(99)).toBe("99");
    expect(g.golePairs(99)).toEqual(["99"]);
    expect(g.goleCount(99)).toBe(1);
  });

  test("TC-05: two-pair lower boundary 100 pads odd length to '0100'", () => {
    expect(g.toGole(100)).toBe("0100");
    expect(g.golePairs(100)).toEqual(["01", "00"]);
    expect(g.goleCount(100)).toBe(2);
  });

  test("TC-06: boundary 101 yields ['01', '01']", () => {
    expect(g.toGole(101)).toBe("0101");
    expect(g.golePairs(101)).toEqual(["01", "01"]);
  });

  test("TC-07: upper two-pair boundary 9999 stays '9999'", () => {
    expect(g.toGole(9999)).toBe("9999");
    expect(g.golePairs(9999)).toEqual(["99", "99"]);
    expect(g.goleCount(9999)).toBe(2);
  });

  test("TC-08: odd-length 3 digits (123) pads left", () => {
    expect(g.toGole(123)).toBe("0123");
    expect(g.golePairs(123)).toEqual(["01", "23"]);
    expect(g.goleCount(123)).toBe(2);
  });

  test("TC-09: even-length 6 digits (123456) needs no padding", () => {
    expect(g.toGole(123456)).toBe("123456");
    expect(g.golePairs(123456)).toEqual(["12", "34", "56"]);
    expect(g.goleCount(123456)).toBe(3);
  });

  test("TC-10: minPairs=2 forces 7 to '0007' (2 symbols)", () => {
    expect(g.toGole(7, { minPairs: 2 })).toBe("0007");
    expect(g.golePairs(7, { minPairs: 2 })).toEqual(["00", "07"]);
    expect(g.goleCount(7, { minPairs: 2 })).toBe(2);
  });

  test("TC-11: identifier leading zeros preserved in string mode", () => {
    expect(g.toGole("0007")).toBe("0007");
    expect(g.golePairs("0007")).toEqual(["00", "07"]);
    expect(g.toGole("00123")).toBe("000123");
    expect(g.toGole("00123", { minPairs: 3 })).toBe("000123");
  });

  test("TC-12: minPairs smaller than natural width does not truncate", () => {
    expect(g.toGole(123456, { minPairs: 2 })).toBe("123456");
  });
});

describe("Gole Core v1.0.0 — PUA, Round-Trip & Large ID Precision Tests", () => {
  test("TC-13: GOLE_PUA_BASE and GOLE_PUA_END span 100 symbols (U+E441..U+E4A4)", () => {
    expect(g.GOLE_PUA_BASE).toBe(0xe441);
    expect(g.GOLE_PUA_END).toBe(0xe4a4);
    expect(g.GOLE_PUA_END - g.GOLE_PUA_BASE + 1).toBe(100);
  });

  test("TC-14: toGolePUA(123) emits [U+E442, U+E458]", () => {
    const pua = g.toGolePUA(123);
    const codepoints = [...pua].map((c) => c.codePointAt(0));
    expect(codepoints).toEqual([0xe441 + 1, 0xe441 + 23]);
  });

  test("TC-15: fromGolePUA preserves leading zeros in string identifiers", () => {
    const id = "000012345678901234567890";
    expect(g.fromGolePUA(g.toGolePUA(id))).toBe(id);
  });

  test("TC-16: fromGole decodes both Ligature and PUA builds", () => {
    expect(g.fromGole("0123")).toBe(123);
    expect(g.fromGole(g.toGolePUA(12.5))).toBe(12.5);
  });

  test("TC-17: 50-digit ID string handled losslessly via golePairs & fromGolePUA", () => {
    const id50 = "12345678901234567890123456789012345678901234567890";
    expect(g.golePairs(id50)).toHaveLength(25);
    expect(g.goleCount(id50)).toBe(25);
    expect(g.fromGolePUA(g.toGolePUA(id50))).toBe(id50);
  });

  test("TC-18: documents JS Number precision loss in fromGole() for >15 digits", () => {
    const id20 = "12345678901234567890";
    // Measured IEEE-754 double rounding: trailing '890' rounds to '000'.
    expect(g.fromGole(id20)).toBe(12345678901234567000);
    expect(String(g.fromGole(id20))).not.toBe(id20);
  });

  test("TC-19: BigInt input retains full pair count beyond MAX_SAFE_INTEGER", () => {
    const big = 1863486135148634156n;
    expect(g.goleCount(big)).toBe(10);
    expect(g.toGole(big)).toBe("01863486135148634156");
  });
});

describe("Gole Core v1.0.0 — Negatives, Decimals, Mixed Text & DOM/A11y", () => {
  test("TC-20: negative integer preserves minus sign", () => {
    expect(g.toGole(-123)).toBe("-0123");
    expect(g.fromGole("-0123")).toBe(-123);
  });

  test("TC-21: odd-length fraction pads on the right", () => {
    expect(g.toGole(12.5)).toBe("12.50");
    expect(g.toGole(-4.5)).toBe("-04.50");
    expect(g.toGole("-4.5 kg")).toBe("-04.50 kg");
  });

  test("TC-22: decimals option rounds half away from zero", () => {
    expect(g.toGole(12747.2, { decimals: 2 })).toBe("012747.20");
    expect(g.toGole("1.005", { decimals: 2 })).toBe("01.01");
  });

  test("TC-23: mixed text pads each run independently; decimalSeparator:false for dates", () => {
    expect(g.toGole("Due 20/11/2026 at 9:05")).toBe("Due 20/11/2026 at 09:05");
    expect(g.toGole("1.5.2026", { decimalSeparator: false })).toBe("01.05.2026");
  });

  test("TC-24: grouping option strips commas in mixed text", () => {
    expect(g.toGole("Total 1,234.5 kg", { grouping: "," })).toBe("Total 1234.50 kg");
  });

  test("TC-25: goleLabel returns plain decimal string for screen readers", () => {
    expect(g.goleLabel(123)).toBe("123");
    expect(g.goleLabel(12747.2, { decimals: 2 })).toBe("12747.20");
  });

  test("TC-26: goleHTML wraps digits in .gole inside role='img' with aria-label", () => {
    const html = g.goleHTML(1234.5);
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="1234.5"');
    expect(html).toContain('<span class="gole">1234</span>.<span class="gole">50</span>');
  });

  test("TC-27: goleCurrency formats INR cleanly without thousands separators in Gole text", () => {
    expect(g.goleCurrency(1234.5, "INR", { locale: "en-IN" })).toBe("₹1234.50");
  });

  test("TC-28: goleSymbol supports bounds 0 and 99", () => {
    expect(g.goleSymbol(0)).toBe("00");
    expect(g.goleSymbol(99)).toBe("99");
    expect(g.goleSymbol(0, "pua").codePointAt(0)).toBe(0xe441);
  });
});

describe("Gole Core v1.0.0 — Negative & Invalid Input Behavior (Measured)", () => {
  test("TC-29: empty string returns '' (permissive passthrough, does not throw)", () => {
    expect(g.toGole("")).toBe("");
    expect(g.golePairs("")).toEqual([]);
  });

  test("TC-30: single numeric string with internal space collapses grouping ('  12 34  ' -> '  1234  ')", () => {
    expect(g.toGole("  12 34  ")).toBe("  1234  ");
  });

  test("TC-31: NaN and Infinity return literal strings instead of throwing", () => {
    expect(g.toGole(NaN)).toBe("NaN");
    expect(g.toGole(Infinity)).toBe("Infinity");
    expect(g.parseDecimal(NaN)).toBeNull();
    expect(g.parseDecimal(Infinity)).toBeNull();
  });

  test("TC-32: fromGole returns NaN for invalid non-numeric text", () => {
    expect(Number.isNaN(g.fromGole("not-a-number"))).toBe(true);
    expect(Number.isNaN(g.fromGole(""))).toBe(true);
  });

  test("TC-33: Unicode lookalike digits pass through unpadded and unconverted", () => {
    expect(g.toGole("١٢٣")).toBe("١٢٣"); // Arabic-Indic
    expect(g.toGole("１２３")).toBe("１２３"); // Full-width
    expect(g.toGole("१२३")).toBe("१२३"); // Devanagari
  });

  test("TC-34: goleDate handles valid ISO string and returns '' for invalid date", () => {
    expect(g.goleDate("2026-11-20")).toBe("20/11/2026");
    expect(g.goleDateLabel("not-a-date")).toBe("");
  });
});

describe("Gole Core v1.0.0 — Property-Based Tests (fast-check)", () => {
  test("TC-35: round-trip fromGole(toGole(n)) === n for safe non-negative integers", () => {
    fc.assert(
      fc.property(fc.integer({ min: 0, max: 999999999999 }), (n) => {
        expect(g.fromGole(g.toGole(n))).toBe(n);
        expect(g.fromGole(g.toGolePUA(n))).toBe(n);
      }),
      { numRuns: FC_RUNS }
    );
  });

  test("TC-36: lossless identifier round-trip via PUA for 1..60 digit strings", () => {
    const digitString = fc
      .array(fc.constantFrom("0", "1", "2", "3", "4", "5", "6", "7", "8", "9"), {
        minLength: 1,
        maxLength: 60
      })
      .map((arr) => arr.join(""));

    fc.assert(
      fc.property(digitString, (id) => {
        const expected = g.padInteger(id);
        expect(g.fromGolePUA(g.toGolePUA(id))).toBe(expected);
        expect(g.golePairs(id).join("")).toBe(expected);
        expect(g.goleCount(id)).toBe(Math.ceil(id.length / 2));
      }),
      { numRuns: FC_RUNS }
    );
  });
});

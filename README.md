# Gole Core Conversion Library — Test Strategy & Automated Suite

Comprehensive test strategy, 36-case spreadsheet matrix, and automated Jest + `fast-check` property-based tests for **`@gole-number-system/gole-core` (`1.0.0`)**.

> **Attribution:** `Gole Number System™ by eSetu Solutions Pvt. Ltd. – https://esetu.in`

## What Was Built
- **`tests/gole_core.test.js`:** 36 Jest test cases (boundaries `0, 7, 99, 100, 101, 9999`, odd/even lengths, leading zeros, `minPairs`, `BigInt`, 50-digit string IDs, IEEE-754 precision loss documentation for `fromGole()` >15 digits, negatives, decimals, rounding half away from zero, mixed text, `goleLabel`, `goleHTML`, `goleCurrency`, invalid inputs, Unicode lookalike digits, and `fast-check` property-based round-trip tests with 200 runs each).
- **`docs/Gole_Core_Test_Cases.csv`:** Spreadsheet of all 36 test cases (Test ID, Title, Function, Type, Input, Expected Output, Status, Notes).
- **`docs/Gole_Core_Test_Strategy_Report.pdf`:** Full Test Strategy document (Scope, Levels, Environments, Entry/Exit Criteria, 36-Case Matrix, Measured Results, Sources & Assumptions).
- **`docs/jest_results.json`:** Machine-readable Jest execution output.

## Official Packages & Versions Used
| Package | Version | Licence |
| --- | --- | --- |
| `@gole-number-system/gole-core` | `1.0.0` | MIT (code only) |
| `@esetu-solutions/gole-number-system-fonts` | `1.0.2` | Gole Number System Community Licence v1.0 |
| `jest` | `^29.7.0` | MIT |
| `fast-check` | `^3.23.2` | MIT |

## Setup & Run Steps
```bash
npm install
npm run test:csv
npm test
```

## Key Measured Findings (`@gole-number-system/gole-core@1.0.0`)
- **`fromGole()` precision loss (>15 digits):** `fromGole("12345678901234567890")` returns `12345678901234567000` (last 3 digits lost). Keep IDs as strings using `golePairs()` + `fromGolePUA(toGolePUA(id))` (tested up to 60 digits with `fast-check`).
- **Permissive invalid-input handling:** `toGole("")` → `""`, `toGole(NaN)` → `"NaN"`, `toGole(Infinity)` → `"Infinity"`, and Unicode lookalikes (`"١٢٣"`, `"１２３"`, `"१२३"`) pass through unpadded rather than throwing errors.
- **Internal space grouping:** `toGole("  12 34  ")` collapses the space between 2-digit groups and returns `"  1234  "` (consistent with `parseDecimal` doc note about space thousands separators).

## Known Limits
- No official Python package is listed yet on PyPI; this repo tests the official Node/browser package (`@gole-number-system/gole-core@1.0.0`).
- Pure Dart `gole_core` (`dart pub add gole_core`) was not executed locally in this environment.
- AI assistance was used to scaffold test boilerplate and documentation; all package outputs and test pass/fail results were executed and measured locally via Node and Jest.

## Sources
- eSetu Gole Integration Docs: https://www.esetu.in/gole-number-system/technology-integration
- Gole Fonts Repo: https://github.com/esetu-solutions/gole-number-system-fonts
- Community Licence v1.0: https://www.esetu.in/gole-number-system/licence
- Installed package README & TypeScript definitions (`@gole-number-system/gole-core@1.0.0`)

## Licence
Code is licensed under the **MIT License** (see `LICENSE`). The `GoleStandard` font and Gole Number System are licensed under the **Gole Number System Community Licence v1.0** (`https://www.esetu.in/gole-number-system/licence`).

# osprey-fares

Fare calculator for **Osprey Point Ferries**, a fictional island ferry company.
All routes, places and prices in this repository are made up.

## Use it

```bash
node bin/osprey-fares.js routes
node bin/osprey-fares.js quote --route OSP-GUL --adults 2 --children 1 --vehicle car --peak
```

## Test it

```bash
npm test
```

Node.js 20 or newer. No dependencies.

## Files

| Path | What it is |
| --- | --- |
| `src/fares.js` | Fare rules: passengers, vehicles, peak multiplier |
| `bin/osprey-fares.js` | Command line tool |
| `data/routes.json` | 12 routes and the rate table |
| `test/fares.test.js` | Unit tests (built-in `node:test`) |
| `scripts/changelog.mjs` | Writes a CHANGELOG section from commit titles |
| `CHANGELOG.md` | Release history |

## How releases work

Pull request titles follow a simple pattern so the changelog can sort them:

- `feat: ...` for something new (listed under **Added**)
- `fix: ...` for a bug fix (listed under **Fixed**)
- anything else, such as `docs: ...` (listed under **Changed**)

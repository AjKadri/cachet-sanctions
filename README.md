# Cachet Sanctions

A Telegraph Miner for `SANCTIONS_SCREENING_MATCH_GENERAL`: screens a name or wallet address against the
official OFAC SDN, US Consolidated Screening, UK, EU and UN lists, and names the matching entry.

Status: live at https://sanctions.ajkadri.dev and registered on Telegraph as Miner 804211 (27 Nov 2026).

## Run

```bash
npm install
npm run refresh
npm test
npm start
```

```bash
curl -s 'http://localhost:3000/screen?name=Ramsan%20Kadyrow'
```

Needs Node 20+ and about 1.5 GB of memory: about 700 MB once loaded, twice that for the seconds during a
daily refresh while the new copy is loaded beside the old one. Requests are served throughout.

## Answer

The first five keys are the live Intent's response fields (see `schema/`): `name`, `matched`, `matches`,
`lists`, `match_score`. `reason` and `lists_checked` are supplementary. Each item in `matches` is one line:
listed name | list and entry ID | programme | link. Up to five are returned; `lists` carries each list's date.

## Judge page and benchmark

The page at https://sanctions.ajkadri.dev screens a name directly (no payment) and shows recorded receipts of
paid Telegraph requests. It makes no paid calls and holds no wallet.

```bash
python3 -B bench/build_questions.py
node bench/run.mjs
python3 -B bench/grade.py "Cachet=bench/results/cachet-direct.json"
```

Results are in `bench/RESULTS.md`.

## Registration

`deploy/miner.yaml` is served at `/miner.yaml`. Once registered, any change to it needs a registration update
with the new hash.

## Limits

- Screening support, not legal advice. A name match needs an identity check; common names do match.
  A name made only of very common words (a short list in `src/common.js`) scores at most 0.7.
- The live Intent takes only `name`, so there are no entity type, country or date of birth filters.
- Wallet addresses come from the OFAC SDN list only.
- OFAC links open the entry. UK and UN links open the list page, EU links the latest legal act in the file,
  and other US lists their source page.
- The Consolidated Screening List file has no publication date; its date is when the file was last modified
  or fetched.
- Fuzzy matching can still miss unusual spellings.

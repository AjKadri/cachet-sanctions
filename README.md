# Cachet Sanctions

**The sanctions Miner that shows its work:** screen a name or crypto wallet against the OFAC SDN, US Consolidated
Screening, UK, EU and UN lists, and get each match with its listed name, list and entry ID, programme and link.

**Benchmark, 27 Nov 2026: Cachet gave the right verdict on 49 of 50 questions we wrote ourselves, asked as paid requests through Telegraph. All 50 returned a receipt, and all 39 matched answers came back with their evidence lines.**

On the same 50 questions: Cachet 49/50, another Miner asked by ID 46/50, the ranked route 31/50 (Telegraph sent those ranked
requests to other Miners). Details: [bench/RESULTS.md](bench/RESULTS.md).

| Right verdicts by category | Cachet |
| --- | --- |
| Listed aliases | 7/7 |
| Spelling variants | 7/8 |
| US export lists | 5/5 |
| UK list only | 4/4 |
| EU list only | 4/4 |
| UN list | 3/3 |
| Wallet addresses | 7/7 |
| Delisted | 3/3 |
| Decoys | 4/4 |
| Clean controls | 3/3 |
| Common names | 2/2 |

Two expected matches are weak aliases that [OFAC FAQ 124](https://ofac.treasury.gov/faqs/124) says OFAC does not
generally expect firms to screen for; without them it is 47 of 48. Rebuilt from lists downloaded after the run, every
expected answer was the same. Full tables are in [bench/RESULTS.md](bench/RESULTS.md); see also
[limits](#lists-and-limits).

A Telegraph Miner (ID **804211**, Intent `SANCTIONS_SCREENING_MATCH_GENERAL`), testnet, built for the Telegraph
Season II hackathon.

**Glossary**
- **Miner:** a service that answers requests on Telegraph. **Intent:** the kind of question it answers.
- **Signal:** Telegraph's public record of one request and its answer, at `/engine/v1/signal/<hash>`.
- **By-ID request:** the caller names the Miner (`/engine/v1/ask/804211`).
- **Ranked request:** the caller names no Miner and Telegraph chooses one (`/engine/v1/ask`).
- **field_status:** the node's check on each answer field it returns: `ok`, `rejected` or `missing`.

## Try it

**<https://sanctions.ajkadri.dev/app>** shows the recorded paid requests, then a free box with one-click examples:
same engine, called directly, no receipt. No wallet or login. The overview page is <https://sanctions.ajkadri.dev>.

## Check it (about two minutes)

1. **A paid request through Telegraph.** "Ramsan Kadyrow", 2026-11-27:
   - request ID [`0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a)
   - receipt hash `0xbeda0b4ae321b20b05fb7b51e9412cb9302f0ef3301d3b1a4c674dc9dcf702b2`

   All paid requests are in [evidence/requests.md](evidence/requests.md). Receipts settle by epoch and carry no
   transaction hash. In a raw receipt `"miner": "6209"` is Cachet's registration ID; the Telegraph signal shows
   Miner 804211.
2. **The matched entry on the official list.** That answer cites
   [OFAC SDN entry 23343](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23343), Ramzan Akhmadovitch KADYROV.
3. **The benchmark.** [Results](bench/RESULTS.md), [the 50 questions with their official sources](bench/questions.json),
   [saved responses and receipts](bench/results/) and [the grading rubric](bench/grade.py).

## Use cases

Two Telegraph commercial use cases Cachet can serve as one step of. No integration with any company's technology is claimed.

- **#58 Global Trade Profitability & Market Access:** the "commercial restrictions" check before an order. Screen supplier
  and buyer against OFAC SDN, the US Consolidated Screening List (includes the BIS Entity List), UK, EU and UN; each
  match carries its entry ID, and the answer names dated list snapshots. It does not check goods, licences or tariffs.
- **#56 Recurring Intelligence Businesses:** the sanctions step in counterparty monitoring: your app re-screens its
  counterparty list whenever a list snapshot date changes. Cachet does not schedule this or send alerts.

Our own demonstration of #58, not outside use: a paid request for Hikvision returned its Entity List entry
([signal](https://devnode.telegraphprotocol.com/engine/v1/signal/0xdd92232bd01496d5eee711567b344b6c952b4912dc0ff1604e88bc65ea8bff05)). An independent builder has also sent paid requests from
a supplier check and reported plans to pin Cachet there ([evidence](evidence/requests.md)).

## How it works

The five lists are downloaded from their publishers once a day. The new copy is loaded beside the old one and swapped
in, so requests keep being served; if a download fails, the last good copy is served and marked as such. Matching runs
in order: exact wallet address; normalised name and listed aliases; spacing, word order and transliteration; then
fuzzy and phonetic scoring. A name made only of very common words scores at most 0.7.

The first five answer fields are the live Intent's response format (see `schema/`): `name`, `matched`, `matches`,
`lists`, `match_score`. `reason` and `lists_checked` are extra: they are not part of the answer returned through Telegraph, but they are stored,
with the screened name, in the public signal record. Each item in `matches` is one line,
`listed name | list and entry ID | programme | link`, at most five; a fuzzy match has
`similar spelling (score 0.91)` before the link.

## Lists and limits

| List | Publisher file | Date on 27 Nov 2026 |
| --- | --- | --- |
| OFAC SDN | [sdn.xml](https://www.treasury.gov/ofac/downloads/sdn.xml) | 2026-11-23 |
| US Consolidated Screening List | [consolidated.csv](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | 2026-11-26 |
| UK Sanctions List | [UK-Sanctions-List.xml](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | 2026-11-26 |
| EU Financial Sanctions | [data.europa.eu download](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | 2026-11-26 |
| UN Security Council Consolidated List | [consolidated.xml](https://scsanctions.un.org/resources/xml/en/consolidated.xml) | 2026-11-27 |

Current dates: <https://sanctions.ajkadri.dev/health>.

- Screening support, not legal advice. A name match needs an identity check.
- The Intent takes only `name`: no entity type, country or date of birth filters.
- Only these five lists. Wallet addresses come from the OFAC SDN list only.
- OFAC links open the entry. UK and UN links open the list page, EU links the latest legal act in the file, and other
  US lists their source page.
- The Consolidated Screening List file has no publication date; its date is when the file was last modified or fetched.
- Fuzzy matching can miss unusual spellings. "Garantecs Europe" is the benchmark's miss.
- Near-spellings of other listed entities can appear as candidates; these are labelled 'similar spelling' with their score, and each carries its entry ID so it can be checked.
- Input with no letters or digits returns no match; it is not screened.
- Non-Latin names match only listed spellings or what transliteration covers.
- The benchmark questions and the matcher have the same author. The 27 November run used the matcher unchanged. On
  30 November one rule was added (first name and surname for whole-name entries with a Russian patronymic); a free direct
  rerun gave 49/50 with the same verdicts.
- Through Telegraph, our 50 requests by ID took a median 7.2 seconds end to end and at most 25; the node timed this
  service at a median 0.3 seconds. None of our 50 ranked benchmark requests reached this Miner.

## Run it yourself

Needs Node 20 or newer, about 1.5 GB of free memory and network access to the five publishers.

```bash
git clone https://github.com/AjKadri/cachet-sanctions && cd cachet-sanctions
npm install
npm run refresh   # downloads the five lists; takes about 2–3 minutes
npm test
npm start
```

Then, in another terminal:

```bash
curl -s -X POST http://localhost:3000/screen -H 'Content-Type: application/json' -d '{"name":"Ramsan Kadyrow"}'
```

Expected: `"matched": true`, `"match_score": 0.93`, and three matches: EU `EU.226.40`, OFAC `23343` and UK
`RUS0109`. List dates, and so details of the answer, change as the publishers update their files.

To rerun the benchmark against your local server. It writes only to `bench/results/local*`, which git ignores:

```bash
node bench/run.mjs http://localhost:3000/screen bench/results/local.json
python3 -B bench/grade.py "Local=bench/results/local.json"
```

This needs Python 3.9 or newer; results are in `bench/results/local-RESULTS.md`. `bench/build_questions.py` rebuilds the
expected answers from your downloaded lists, and overwrites the tracked `bench/questions.json`.

The paid benchmark through Telegraph spends test USDC from your own escrow (cap in code, at most 2.5 in total) and
skips anything already saved, so move `bench/results/telegraph-*.json` aside first:

```bash
node --env-file=.env bench/telegraph.mjs cachet
```

Responses served by other Miners are published without anything that identifies them (`bench/publish.py`).

## Send one request through Telegraph

Testnet only. Put the key of a test wallet in `.env` (`PRIVATE_KEY=`, see `.env.example`; never commit it) with at least
0.01 test USDC in [Telegraph escrow](https://anjoman.ai/docs/using/escrow-inference). The script signs one payment of at
most 0.01, never retries, and prints the answer, receipt, `field_status` and signal link:

```bash
node --env-file=.env scripts/ask.mjs "Ramsan Kadyrow"
```

A match should show all five fields `ok`. A no-match answer shows `matches` as `missing`, because the list is empty.

## Deployment

`deploy/` holds the systemd unit, the Caddy site block and `miner.yaml`, the registered config. It is served at
`/miner.yaml` and its hash is recorded by Telegraph, so changing it needs a registration update.

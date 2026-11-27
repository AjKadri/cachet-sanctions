# Cachet Sanctions

**The sanctions Miner that shows its work:** screen a name or crypto wallet against the OFAC SDN, US Consolidated
Screening, UK, EU and UN lists, and get each match with its listed name, list and entry ID, programme and link.

**Benchmark, 27 November 2026: 49 of 50 correct**, asked directly (not through Telegraph), on questions we wrote
ourselves. See [limits](#lists-and-limits).

A Telegraph Miner (ID **804211**, Intent `SANCTIONS_SCREENING_MATCH_GENERAL`), testnet, built for the Telegraph
Season II hackathon.

## Try it

**<https://sanctions.ajkadri.dev>** shows the recorded paid requests, then a free box: same engine, called
directly, no receipt. No wallet or login.

## Check it (about two minutes)

1. **A paid request through Telegraph.** "Ramsan Kadyrow", 2026-11-27:
   - request ID `0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a`
   - receipt hash `0xbeda0b4ae321b20b05fb7b51e9412cb9302f0ef3301d3b1a4c674dc9dcf702b2`

   All paid requests are in [evidence/requests.md](evidence/requests.md). Receipts settle by epoch and carry no
   transaction hash.
2. **The matched entry on the official list.** That answer cites
   [OFAC SDN entry 23343](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23343), Ramzan Akhmadovitch KADYROV.
3. **The benchmark.** [Results](bench/RESULTS.md), [the 50 questions with their official sources](bench/questions.json),
   [saved answers](bench/results/) and [the grading rubric](bench/grade.py).

## How it works

The five lists are downloaded from their publishers once a day. The new copy is loaded beside the old one and swapped
in, so requests keep being served; if a download fails, the last good copy is served and marked as such. Matching runs
in order: exact wallet address; normalised name and listed aliases; spacing, word order and transliteration; then
fuzzy and phonetic scoring. A name made only of very common words scores at most 0.7.

The first five answer fields are the live Intent's response format (see `schema/`): `name`, `matched`, `matches`,
`lists`, `match_score`. `reason` and `lists_checked` are extra and are not returned through Telegraph. Each item in
`matches` is one line, `listed name | list and entry ID | programme | link`, at most five.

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
- The benchmark questions and the matcher have the same author. The matcher was not changed after the run.
- Through Telegraph, the two recorded requests took about 23 seconds end to end, about 1 second of it in this service.

## Run it yourself

Needs Node 20 or newer, about 1.5 GB of free memory and network access to the five publishers.

```bash
npm install
npm run refresh
npm test
npm start
```

Then, in another terminal:

```bash
curl -s -X POST http://localhost:3000/screen -H 'Content-Type: application/json' -d '{"name":"Ramsan Kadyrow"}'
```

Expected: `"matched": true`, `"match_score": 0.93`, and three matches: EU `EU.226.40`, OFAC `23343` and UK
`RUS0109`. List dates, and so details of the answer, change as the publishers update their files.

To rerun the benchmark (Python 3.9 or newer):

```bash
python3 -B bench/build_questions.py
node bench/run.mjs http://localhost:3000/screen bench/results/local.json
python3 -B bench/grade.py "Local=bench/results/local.json"
```

The first command rebuilds the questions' sources from your downloaded lists, and the last rewrites `bench/RESULTS.md`.

## Deployment

`deploy/` holds the systemd unit, the Caddy site block and `miner.yaml`, the registered config. It is served at
`/miner.yaml` and its hash is recorded by Telegraph, so changing it needs a registration update.

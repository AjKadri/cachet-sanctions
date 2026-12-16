# Cachet Sanctions

**The sanctions Miner that shows its work:** screen a name or crypto wallet against the OFAC SDN, US Consolidated
Screening, UK, EU and UN lists, and get each match with its listed name, list and entry ID, programme and link.

[Live app](https://sanctions.ajkadri.dev/app) · [Video (2:13)](https://youtu.be/aThRO0X-ljA) · [Evidence](evidence/requests.md) · [Benchmark](bench/RESULTS.md) · [Repo](https://github.com/AjKadri/cachet-sanctions)

## Try it in under a minute

No wallet or login. The free box uses the same engine, called directly, so it has no receipt.

1. Open <https://sanctions.ajkadri.dev/app>. It shows the recorded paid requests first.
2. Click the **Ramsan Kadyrow** example. The card shows a red **MATCH** with three matches, each with its list, entry ID
   and an official-source link.
3. Click **Nestlé S.A.** for a green **CLEAR**, or **Mohammed Ali** for an amber **POSSIBLE MATCH · CHECK IDENTITY**.
4. Where an example has a recorded paid request, "view receipt" opens its Telegraph signal. Or type any name or wallet
   and click **Screen**. The overview page is <https://sanctions.ajkadri.dev>.

## How it works

From the caller's side:

1. Send a name or wallet address as the `name` of the Intent `SANCTIONS_SCREENING_MATCH_GENERAL`, by registration ID (6209), through Telegraph.
2. Telegraph answers with payment terms; sign one escrow payment of 0.01 test USDC and send it.
3. Cachet screens the input against the five lists: exact wallet address, then names and listed aliases, spelling and transliteration variants, then fuzzy scoring. Very common names score at most 0.7.
4. You get a verdict where every match names its list entry, programme and official link, plus a receipt and a public signal record.

## Built on Telegraph

- **Registration 6209**, Intent `SANCTIONS_SCREENING_MATCH_GENERAL`, testnet. Older signal records show 804211 (its YAML
  id) as `subnet_id`; same Miner.
- **`deploy/miner.yaml`**, the registered config, is served at <https://sanctions.ajkadri.dev/miner.yaml>. Telegraph
  records its hash, so changing it needs a registration update. `deploy/` also holds the systemd unit and Caddy block.
- **By-ID request:** the caller names the Miner, at `/engine/v1/ask/6209`; the node rejects `804211` there.
  **Ranked request:** the caller names no Miner and Telegraph chooses one (`/engine/v1/ask`).
- **Receipts and signals:** a receipt settles by epoch and has no transaction hash. The signal is the public record, at
  `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`.
- **Answer format:** the first five fields are the live Intent's response format (see `schema/`): `name`, `matched`,
  `matches`, `lists`, `match_score`. Each item in `matches` is one line, `listed name | list and entry ID | programme |
  link`, at most five; a fuzzy match has `similar spelling (score 0.91)` before the link. `reason` and `lists_checked`
  are extra: they are not part of the answer returned through Telegraph, but they are stored, with the screened name, in
  the public signal record.
- **Request script:** [`scripts/ask.mjs`](scripts/ask.mjs), walked through in [docs/TUTORIAL.md](docs/TUTORIAL.md).
  Testnet only. Put a test wallet's key in `.env` (`PRIVATE_KEY=`, see `.env.example`; never commit it) with at least 0.01
  test USDC in [Telegraph escrow](https://anjoman.ai/docs/using/escrow-inference). It signs one payment of at most 0.01,
  never retries, and prints the answer, receipt, `field_status` and signal link:

```bash
node --env-file=.env scripts/ask.mjs "Ramsan Kadyrow"
```

A match should show all five fields `ok`. A no-match answer shows `matches` as `missing`, because the list is empty.

## Architecture

| Part | What it does | Where |
| --- | --- | --- |
| List refresher | Downloads the five lists from their publishers once a day; the new copy loads beside the old and is swapped in; on failure the last good copy is served and marked | `src/refresh.js`, `src/store.js` |
| Matcher | The ordered matching above | `src/match.js`, `src/normalize.js` |
| `/screen` | Free direct endpoint and the Miner's answer builder; also `/health` and `/miner.yaml` | `src/app.js`, `src/answer.js` |
| Telegraph node | Takes the payment, calls `/screen`, checks the fields | `https://devnode.telegraphprotocol.com` |
| Receipt | Per-request proof and public signal record | `/engine/v1/signal/<hash>` |

## Verify it

- **Tests:** `npm test` passes all 31.
- **A paid request through Telegraph:** "Ramsan Kadyrow", 2026-11-27, request ID
  [`0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a),
  receipt hash `0xbeda0b4ae321b20b05fb7b51e9412cb9302f0ef3301d3b1a4c674dc9dcf702b2`. It cites
  [OFAC SDN entry 23343](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23343), Ramzan Akhmadovitch KADYROV.
- **Paid requests:** evidence/requests.md counts 474 paid requests from 27 November to 16 December 22:19 UTC: 61 from our test wallet and 413 from 17 other wallets; 269 of them named no Miner (174 only the Intent, 95 plain-language questions) and were routed to Cachet by Telegraph, in whole or for their sanctions part. Senders are mostly unknown and not all are verified demand. To 30 November 22:49 UTC the count was 138 (55 ours, 83 from 9 other wallets, 22 Intent only). One independent builder publicly reported checking 11 answers against OFAC, all correct (their report; linked in evidence/requests.md).
- **Benchmark, 27 Nov 2026:** Cachet gave the right verdict on 49 of 50 questions we wrote ourselves, asked as paid
  requests through Telegraph. All 50 returned a receipt, and all 39 matched answers came back with their evidence lines.
  On the same questions: another Miner asked by ID 46/50, the ranked route 31/50 (Telegraph sent those ranked requests to
  other Miners). [Results](bench/RESULTS.md), [the 50 questions with their official sources](bench/questions.json),
  [saved responses and receipts](bench/results/), [the grading rubric](bench/grade.py).
- **Leaderboard:** rank 1 for SANCTIONS_SCREENING_MATCH_GENERAL at epoch 137 (7 Dec 2026), score 0.9958 ([leaderboard](https://devnode.telegraphprotocol.com/leaderboard/miners?intent=SANCTIONS_SCREENING_MATCH_GENERAL)). Some epochs don't list this Intent; ranks change each epoch.
- **Live lists:** <https://sanctions.ajkadri.dev/health> shows the current list dates.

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
expected answer was the same.

## Apps using Cachet

To add Cachet to your app: [integration guide](docs/INTEGRATE.md) (request, response fields, suggested block, review and clear rules).

- **Steady** (Solana wallet safety, https://steady.jdollar.site): its pre-sign check calls Cachet by registration 6209 for every recipient before a transaction is signed, and a match blocks it. Steady reports pinning Cachet since 7 Dec 2026. Verified paid signals: [`0xd4b1f67a…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xd4b1f67a1948545b60e7323c3578b7dde7f5e714e8128a5cbd10599ec8d2c659), [`0xdf9103eb…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xdf9103ebcc49507ccced43f97f215e30d1dd6b29f029f1d4883840cd5a9592bf), [`0xa46bdce5…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xa46bdce5c8e45ca7c344f2afe37a58867209387c0592501935b9e2b686f77b6b) (7 Dec, 0.01 each, payer `0xFaEd…2e2E`; [saved records](evidence/apps/steady/)). Their README credits Cachet: https://github.com/jenzylove/steady#telegraph-integration
- **MONEY OWED** (https://moneyowed.vercel.app): runs Steady's check before each payment its agent makes, so Cachet screens those recipients too. Its public purchases log lists 20 Cachet screenings on 7 Dec, across 10 payments (4 on 2 requests that later failed): [purchases.json](https://moneyowed.vercel.app/purchases.json) ([redacted excerpt](evidence/apps/moneyowed-purchases-2026-12-07.json)).
- **Takar** (https://github.com/PugarHuda/takar): its Trade Assurance screens every supplier with Cachet (registration 6209), alongside other checks. Takar has used Cachet since 28 Nov 2026, and by registration 6209 since 7 Dec 2026. Verified paid signals: [`0x45db3ba4…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x45db3ba4c0e38bc3b49be521ed1ad48c6c7b6f95ca0f427b97fa47748ff91bc6) (Bank Rossiya, OFAC SDN entry 16681), [`0x861a63bb…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x861a63bb5426d63b41a30f05e4584781b612819dde3da50c0d758a98a14df344), [`0x200205af…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x200205af4d739237480cf2f0d6f907f64326d4035fbcb6172423a8e962920497) (7 Dec, 0.01 each, payer `0x39d2…cd7e`; [saved records](evidence/apps/takar/)). Their README credits Cachet: [README line](https://github.com/PugarHuda/takar/blob/main/README.md?plain=1#L49)
- **Touchstone Guard** (https://github.com/miracle352/touchstone): its payout gate buys its sanctions screens from Cachet; a match holds the payout and a clean payee releases it. 36 verified paid asks between 29 Nov and 1 Dec 2026, for example Wagner Group → HOLD ([`0x19d20911…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x19d20911b23983bc5e1972a83fd122cb2c2c41e3d4076878f749da079f677111)) and a clean payee → RELEASE ([`0x15cea8d9…`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x15cea8d93de860bfe4620c593c9f1295fb2e79ab1eaab40b30898bb1213624eb)) (0.01 each, payer `0xbb36…0b63`; [saved records](evidence/apps/touchstone/); their receipts: [results/asks.jsonl](https://github.com/miracle352/touchstone/blob/main/results/asks.jsonl)). Touchstone's public sanctions pick lists Cachet first (16/16 in its benchmark): [pick](https://touchstone-main.vercel.app/api/pick?intent=SANCTIONS_SCREENING_MATCH_GENERAL)

## Use cases

Six Telegraph use cases Cachet can serve as one step of. Cachet is the screening step only: it does not move funds,
enforce restrictions, assess claims or check goods. No integration with any company's technology is claimed.

- **#58 Global Trade Profitability & Market Access:** the "commercial restrictions" check before an order. Screen supplier
  and buyer against OFAC SDN, the US Consolidated Screening List (includes the BIS Entity List), UK, EU and UN; each
  match carries its entry ID, and the answer names dated list snapshots. It does not check goods, licences or tariffs.
- **#56 Recurring Intelligence Businesses:** the sanctions step in counterparty monitoring: your app re-screens its
  counterparty list whenever a list snapshot date changes. Cachet does not schedule this or send alerts.
- **Solana 1, Institutional Transaction Intelligence & Settlement Assurance:** verifying a counterparty before a
  transaction is authorised. OFAC's SDN list carries 4 Solana (SOL) addresses on 3 entries; Cachet matches each by exact
  address and returns the entry ID and list date. An unlisted SOL address comes back clear, so SOL screening is only as
  wide as OFAC's listings. No on-chain tracing, clustering or risk scoring, and it does not authorise or settle the
  transaction. Our own demo: [a listed SOL address](https://devnode.telegraphprotocol.com/engine/v1/signal/0x3dadf418573ca35e3710e4464a21a966a6eb8ad2f5afdcc3ae19b631d58487e5)
  returned SDN entry 58287.
- **Solana 4, Verified Global Trade & Autonomous Commerce:** the supplier check that lets a payment agent hold or
  escalate a payment. Your agent sends the supplier name and decides what a match means; Cachet returns the entry ID,
  list and snapshot date. It does not verify the supplier, invoice or goods, and does not hold or release the payment.
  Our own demo: [Hikvision](https://devnode.telegraphprotocol.com/engine/v1/signal/0xdd92232bd01496d5eee711567b344b6c952b4912dc0ff1604e88bc65ea8bff05) returned its Entity List entry.
- **#52 Tokenised Assets:** screening a recipient wallet before a transfer, one input to a transfer restriction. An ETH
  address on OFAC's list matches by exact address. Cachet does not enforce restrictions on a token, hold an allow-list,
  check investor eligibility or move anything; an unlisted address is only "not listed". Our own demo:
  [a listed ETH address](https://devnode.telegraphprotocol.com/engine/v1/signal/0x445e891ff3f52225852ee4b12f9fa8ab270a95f44a753bcbd69e1023c75609bb) returned SDN entry 27307.
- **#31 Insurance Claims:** screening a claimant or payee before payout. A name match carries its list entry for a
  person to review, and a common name is marked as needing an identity check. Cachet does not assess claims, decide
  coverage, detect fraud or pay anything. Our own demo:
  [a listed individual](https://devnode.telegraphprotocol.com/engine/v1/signal/0x76790eafa521c3b562e74f9dbd8ab75c04ac7075a6297d3e02f6337efb3a85c7) returned SDN entry 57978.

Each demo is one paid request of 0.01 test USDC by registration ID (SOL, ETH and individual on 2 December 2026, Hikvision
on 30 November). Saved responses: [evidence/own/](evidence/own/). Takar's Trade Assurance now screens every supplier through Cachet (see [Apps using Cachet](#apps-using-cachet); [evidence](evidence/requests.md)).

## Evaluation material

On 5 December 2026 we contributed the benchmark to Telegraph's evaluation pool for `SANCTIONS_SCREENING_MATCH_GENERAL`:
[evalpool/sanctions.jsonl](evalpool/sanctions.jsonl), 48 `ground_truth` rows, one upload signed by the Miner's owner wallet.
Each row asks one screening question and gives the right answer in the Intent's shape (`matched`, and for a match the
list and entry ID), with the official entry or list URL as its source. All 48 were admitted. They are the benchmark's
50 questions without the two common-name ones, whose right answer is debatable. They include Garantecs Europe, a
case Cachet gets wrong. No Miner's answers are in the file.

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

Other Miners aren't named in published responses (`bench/publish.py`); their signal hashes are kept, so anyone can look them up.

## Lists and limits

| List | Publisher file | Date used in the 27 Nov benchmark | Latest (read 7 Dec) |
| --- | --- | --- | --- |
| OFAC SDN | [sdn.xml](https://www.treasury.gov/ofac/downloads/sdn.xml) | 2026-11-23 | 2026-12-02 |
| US Consolidated Screening List | [consolidated.csv](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | 2026-11-26 | 2026-12-06 |
| UK Sanctions List | [UK-Sanctions-List.xml](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | 2026-11-26 | 2026-12-02 |
| EU Financial Sanctions | [data.europa.eu download](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | 2026-11-26 | 2026-11-27 |
| UN Security Council Consolidated List | [consolidated.xml](https://scsanctions.un.org/resources/xml/en/consolidated.xml) | 2026-11-27 | 2026-12-06 |

Current dates: <https://sanctions.ajkadri.dev/health>.

- Screening support, not legal advice. A name match needs an identity check.
- The Intent takes only `name`: no entity type, country or date of birth filters.
- Only these five lists. Wallet addresses come from the OFAC SDN list only.
- OFAC links open the entry. UK and UN links open the list page, EU links the latest legal act in the file, and other
  US lists their source page.
- The Consolidated Screening List file has no publication date; its date is when the file was last modified or fetched.
- Fuzzy matching can miss unusual spellings. "Garantecs Europe" is the benchmark's miss.
- Near-spellings of other listed entities can appear as candidates; these are labelled 'similar spelling' with their
  score, and each carries its entry ID so it can be checked.
- Input with no letters or digits returns no match; it is not screened.
- Non-Latin names match only listed spellings or what transliteration covers.
- The benchmark questions and the matcher have the same author. The 27 November run used the matcher unchanged. On
  30 November one rule was added (first name and surname for whole-name entries with a Russian patronymic); a free direct
  rerun gave 49/50 with the same verdicts.
- Through Telegraph, our 50 requests by ID took a median 7.2 seconds end to end and at most 25; the node timed this
  service at a median 0.3 seconds. None of our 50 ranked benchmark requests reached this Miner.

## Glossary

- **Miner:** a service that answers requests on Telegraph. **Intent:** the kind of question it answers.
- **Signal:** Telegraph's public record of one request and its answer.
- **By-ID / ranked request:** the caller names the Miner / Telegraph chooses one.
- **Receipt:** the payment proof; it settles by epoch.
- **field_status:** the node's check on each answer field: `ok`, `rejected` or `missing`.

## About

Cachet Sanctions is a Telegraph Miner (Intent `SANCTIONS_SCREENING_MATCH_GENERAL`), testnet, built for the Telegraph
Season II hackathon. Repo, Miner registry slug and service name: `cachet-sanctions`. License: MIT.

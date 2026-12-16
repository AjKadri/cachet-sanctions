# Integrate Cachet

How an app calls Cachet for a sanctions screen, reads the answer and decides what to do with it. For a first request
from the command line, start with the [tutorial](TUTORIAL.md).

## Request

Pin Cachet by its registration ID, 6209:

```http
POST https://devnode.telegraphprotocol.com/engine/v1/ask/6209
Content-Type: application/json

{"intent":"SANCTIONS_SCREENING_MATCH_GENERAL","params":{"name":"<name or wallet>"}}
```

1. The first, unpaid call answers **HTTP 402** with the payment terms.
2. Sign the escrow payment it describes, **0.01 test USDC**, and send the same request again with the signed payment in
   the `X-PAYMENT` header. Your wallet needs test USDC in
   [Telegraph escrow](https://anjoman.ai/docs/using/escrow-inference).
3. The reply carries the answer and a `signal_hash`. The public record is at
   `https://devnode.telegraphprotocol.com/engine/v1/signal/<signal_hash>`.

[`scripts/ask.mjs`](../scripts/ask.mjs) is a working client for all three steps.

## Response fields

Where each field is:

- **`/ask` reply:** `name`, `matched`, `matches`, `lists` and `match_score` are in `result`. `lists_checked` and `reason`
  are in `payments[0].raw_result`, with the other five.
- **Signal record:** all seven are in `payload.response`.

| Field | Type | Meaning |
| --- | --- | --- |
| `name` | string | The name or wallet address that was screened. |
| `matched` | boolean | `true` if at least one list entry matched, `false` if none did. |
| `match_score` | number, 0 to 1 | Score of the best match; 0 when nothing matched. See the [table](#scores-by-match-type). |
| `matches` | array of strings | Up to 5 matching entries, best first, one line each (format below). With no match this is `null` in `result` and `[]` in `raw_result`. |
| `lists` | array of strings | With a match, the lists that hit, each with its snapshot date: `OFAC SDN (2026-12-02)`. With no match, all the lists checked. |
| `lists_checked` | array of strings | All five lists that were searched, each with its snapshot date. A list whose last refresh failed says so after its date. |
| `reason` | string | One or two sentences for a person to read. Don't parse it. |

`field_status` is in the `/ask` reply only, beside `result`. It is Telegraph's check of each of `name`, `matched`,
`matches`, `lists` and `match_score`: `ok`, `rejected` or `missing`. On a no-match answer `matches` is `missing`, because
there are no lines; that is expected.

Each line in `matches` has this format, with the parts in `[ ]` present only when they apply:

```text
<listed name>[ (listed alias: X)] | <list> entry <ID> | programme <P> | [similar spelling (score S) | ]<link>
```

This is the current format. Some signal records from 30 November 2026 or earlier have the `similar spelling` label after
the link.

## Suggested rules

Apply them in this order. What to do with a payment or an account is your app's decision.

| Outcome | When | Suggested action |
| --- | --- | --- |
| **Block** | `matched` is `true` and `match_score` is `1` | Stop, and show the first match line. |
| **Review** | `matched` is `true` and `match_score` is below `1` | Hold for a person to check the identity against the linked entry. |
| **Review** | Any line says `similar spelling` | Show that line to a person. It may be a different entity. If the answer is already a block, it stays a block. |
| **Clear** | `matched` is `false` | Continue. It means "not on these five lists on those dates". |

An error, a timeout, a missing `matched`, or a `matched` whose `field_status` is not `ok` is none of these. Don't treat
it as clear.

## Scores by match type

From [`src/match.js`](../src/match.js). Names are compared after normalising case, accents, punctuation and legal
suffixes such as "Ltd".

| Match type | `match_score` |
| --- | --- |
| Wallet address, exact | 1.00 |
| Listed primary name, exact | 1.00 |
| Listed alias, exact | 0.98 |
| Spacing variant | 0.97 |
| Word-order variant | 0.96 |
| Name without its bracketed text | at most 0.94 |
| First name and surname, middle name or patronymic left out | at most 0.93 |
| Transliteration variant | 0.92 |
| Similar spelling (fuzzy) | about 0.87 to 0.95 |
| Any match on an alias the list marks as weak | at most 0.90 |
| Any name match on a very common name | at most 0.70 |

Where more than one cap applies, the lowest wins. Only lines from a fuzzy match carry the `similar spelling` label, so
use `match_score`, not the label alone, to tell an exact match from a variant.

## Splitting a match line

```js
function parseMatch(line) {
  const parts = line.split(" | ");
  const link = parts.pop();
  const [who, where, programme, similar] = parts;
  const alias = who.match(/^(.*) \(listed alias: (.*)\)$/);
  const [, list, entryId] = where.match(/^(.*) entry (.+)$/);
  const score = similar?.match(/^similar spelling \(score ([\d.]+)\)$/);
  return {
    name: alias ? alias[1] : who,
    alias: alias ? alias[2] : null,
    list,
    entryId,
    programme: programme.replace(/^programme /, ""),
    similarScore: score ? Number(score[1]) : null,
    link,
  };
}
```

## A real answer

"Bank Rossiya", a paid request of 7 December 2026 from an app using Cachet. Signal:
[`0x45db3ba4c0e38bc3b49be521ed1ad48c6c7b6f95ca0f427b97fa47748ff91bc6`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x45db3ba4c0e38bc3b49be521ed1ad48c6c7b6f95ca0f427b97fa47748ff91bc6)
([saved copy](../evidence/apps/takar/0x45db3ba4c0e38bc3b49be521ed1ad48c6c7b6f95ca0f427b97fa47748ff91bc6.json)). Its
`payload.response`:

```json
{
  "name": "Bank Rossiya",
  "matched": true,
  "match_score": 1,
  "matches": [
    "BANK ROSSIYA | OFAC SDN entry 16681 | programme UKRAINE-EO13661 | https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16681",
    "Bank Rossiya | UK Sanctions List entry RUS0232 | programme The Russia (Sanctions) (EU Exit) Regulations 2019 | https://www.gov.uk/government/publications/the-uk-sanctions-list",
    "Bank Rossija (listed alias: Bank Rossiya) | EU Financial Sanctions entry EU.7394.37 | programme UKR | https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=OJ%3AL_202500527&qid=1742218670627",
    "ROSSITA BANK | OFAC SDN entry 51760 | programme RUSSIA-EO14024 | similar spelling (score 0.92) | https://sanctionssearch.ofac.treas.gov/Details.aspx?id=51760"
  ],
  "lists": [
    "OFAC SDN (2026-12-02)",
    "UK Sanctions List (2026-12-02)",
    "EU Financial Sanctions (2026-11-27)"
  ],
  "lists_checked": [
    "OFAC SDN (2026-12-02)",
    "US Consolidated Screening List (2026-12-06)",
    "UK Sanctions List (2026-12-02)",
    "EU Financial Sanctions (2026-11-27)",
    "UN Security Council Consolidated List (2026-12-06)"
  ],
  "reason": "Match: BANK ROSSIYA on OFAC SDN (entry 16681), primary name, list date 2026-12-02. 4 entries matched in total. A name match needs an identity check."
}
```

By the rules above this is a **block** (`matched` is `true`, `match_score` is 1), on OFAC SDN entry 16681. The fourth
line, ROSSITA BANK, is a similar spelling of a different bank and is the one to show a person for review.

`parseMatch(matches[3])` returns:

```json
{
  "name": "ROSSITA BANK",
  "alias": null,
  "list": "OFAC SDN",
  "entryId": "51760",
  "programme": "RUSSIA-EO14024",
  "similarScore": 0.92,
  "link": "https://sanctionssearch.ofac.treas.gov/Details.aspx?id=51760"
}
```

## Limits

- Name only: one name or wallet address per request, up to 300 characters. No date of birth, country or entity-type
  filters, so a name match needs an identity check.
- Wallet addresses are matched against the OFAC SDN list only. An unlisted address is "not listed", nothing more.
- Testnet. Requests are paid in test USDC.
- Screening support, not legal advice.

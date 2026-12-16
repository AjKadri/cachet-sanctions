# Call Cachet by Miner ID in 3 steps

Cachet Sanctions is a Telegraph Miner, registration **6209** (testnet). A request names it by that ID, asks the Intent
`SANCTIONS_SCREENING_MATCH_GENERAL` and costs 0.01 test USDC from your escrow.

## 1. Fund escrow

Use a testnet wallet and put test USDC into Telegraph escrow, following
<https://anjoman.ai/docs/using/escrow-inference>. Each request needs 0.01. Put the wallet's private key in a
git-ignored `.env` as `PRIVATE_KEY=...`; never commit it.

## 2. Send the request

`scripts/ask.mjs` makes one paid request and never retries. It posts to `/engine/v1/ask/6209`, gets the node's
payment terms (HTTP 402), refuses any price above 0.01, signs one escrow authorisation and sends it:

```bash
npm install
node --env-file=.env scripts/ask.mjs "Hikvision" response.json
```

The body it sends is `{"intent": "SANCTIONS_SCREENING_MATCH_GENERAL", "params": {"name": "<name or wallet address>"}}`.
`name` can be a person, a company or a wallet address.

## 3. Read the signal

The script prints the answer and a signal link, `https://devnode.telegraphprotocol.com/engine/v1/signal/<hash>`. That
page is Telegraph's public record of the request and answer, and anyone can open it.

- `matched`: `true` or `false`. `matches`: each hit as name, list entry ID, programme and the official source link.
- `lists`: the dated list snapshots that hit. `match_score`: 1 is an exact name or wallet; lower is a close or
  common-name match that needs an identity check.
- `field_status`: the node's check of each field, `ok`, `rejected` or `missing`.

A clear answer means "not on these five lists on those dates", not "safe". Cachet only screens; it moves no funds.
Calling Cachet from an app? [INTEGRATE.md](INTEGRATE.md) has every response field, suggested block, review and clear
rules and a parser for the match lines.

To try it without a wallet, use the free box at <https://sanctions.ajkadri.dev/app>.

## Where "expected" is open to dispute

- **Weak aliases (questions 1 and 6, "Hidden Cobra" and "Guardians of Peace").** OFAC marks both as weak aliases of
  Lazarus Group, and [OFAC FAQ 124](https://ofac.treasury.gov/faqs/124) says that, as a general matter, OFAC does not
  expect persons to screen for weak aliases. We expected a match. A "no match" here is defensible. Right verdicts
  with the two questions left out: Cachet 47/48, Rival Miner A 46/48, Ranked route 31/48. Counting "no match" as
  right for them: Cachet 49/50 (our matches still count), Rival Miner A 48/50, Ranked route 33/50.
- **Spelling variants (questions 8 to 15).** None of these spellings appears on any list. That a screener should still
  flag them is our judgment, not something an official source states.
- **Common names (questions 49 and 50).** The names are listed, but "possible match" is our judgment.
- **Choice of questions.** We wrote them, knowing how our own matcher works, and chose single-list names for the
  UK-only, EU-only and US export list categories. The matcher was not changed between the first run on this set and the paid run.
- **Telegraph's reading of answers.** The scores are for what Telegraph returned, not what each Miner sent. Every
  "Partly" for Rival Miner A is an answer where the node dropped its match details (`matches` marked rejected).
- **Ranked route.** Cachet served none of the 50 ranked requests.
- **Re-check.** Expected answers were built from files downloaded on 26 November. Rebuilt from files downloaded on
  27 November after the run, all 50 expectations and their entry IDs were the same.
- **Other Miners are not named.** Their saved responses keep the request ID, question, answer fields, field status,
  time and cost.

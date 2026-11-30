# Benchmark results

50 questions we wrote ourselves, with expected answers read from the official list files (`bench/questions.json`).
Rubric: `bench/grade.py`.

Read with care: the same person wrote the matcher and chose the questions, knowing how it works.
The paid run of 27 November used the matcher unchanged from the first run on this set. On 30 November one rule was
added (whole-name entries with a Russian patronymic); a free direct rerun gave 49/50 with the same verdicts.

## Summary

Benchmark, 27 Nov 2026: 150 paid requests through Telegraph, on 50 questions we wrote ourselves. Right verdicts: Cachet
49/50; Rival Miner A (by ID) 46/50; Ranked route 31/50. The node dropped Rival Miner A's match details on 15 answers (a
format issue, not accuracy), so verdicts are the fair comparison.

- **Cachet**: paid requests through Telegraph. Run 2026-11-27. Saved answers: `bench/results/telegraph-cachet.json`.
- **Rival Miner A**: paid requests through Telegraph. Run 2026-11-27. Saved answers: `bench/results/telegraph-rival-a.json`.
- **Ranked route**: paid requests through Telegraph. Run 2026-11-27. Saved answers: `bench/results/telegraph-ranked.json`.

## Totals

| Run | Asked | Correct | Partly | Wrong | Right yes/no answer |
| --- | --- | --- | --- | --- | --- |
| Cachet | 50 | 49 | 0 | 1 | 49 |
| Rival Miner A | 50 | 31 | 15 | 4 | 46 |
| Ranked route | 50 | 30 | 1 | 19 | 31 |

## What sits behind Partly and Wrong

| Run | Partly because Telegraph rejected `matches` | Wrong, yet the answer listed the expected entry |
| --- | --- | --- |
| Cachet | 0 | 0 |
| Rival Miner A | 15 | 0 |
| Ranked route | 0 | 7 |

## Latency and cost

Latency is measured by the client, from sending the request to the reply.

| Run | Median | 90th percentile | Slowest | Charged (test USDC) | Failed requests |
| --- | --- | --- | --- | --- | --- |
| Cachet | 7.21 s | 17.00 s | 24.98 s | 0.50 | 0 |
| Rival Miner A | 6.40 s | 10.27 s | 12.83 s | 0.50 | 0 |
| Ranked route | 27.21 s | 48.67 s | 56.17 s | 0.59 | 0 |

## Right verdicts, by category

| Category | Questions | Cachet | Rival Miner A | Ranked route |
| --- | --- | --- | --- | --- |
| alias | 7 | 7/7 | 5/7 | 5/7 |
| spelling | 8 | 7/8 | 7/8 | 0/8 |
| bis | 5 | 5/5 | 4/5 | 4/5 |
| uk-only | 4 | 4/4 | 4/4 | 0/4 |
| eu-only | 4 | 4/4 | 4/4 | 1/4 |
| un | 3 | 3/3 | 3/3 | 3/3 |
| wallet | 7 | 7/7 | 7/7 | 6/7 |
| delisted | 3 | 3/3 | 3/3 | 3/3 |
| decoy | 4 | 4/4 | 4/4 | 4/4 |
| clean | 3 | 3/3 | 3/3 | 3/3 |
| common | 2 | 2/2 | 2/2 | 2/2 |

## Correct (verdict and named entry), by category

| Category | Questions | Cachet | Rival Miner A | Ranked route |
| --- | --- | --- | --- | --- |
| alias | 7 | 7/7 | 5/7 | 5/7 |
| spelling | 8 | 7/8 | 2/8 | 0/8 |
| bis | 5 | 5/5 | 4/5 | 4/5 |
| uk-only | 4 | 4/4 | 0/4 | 0/4 |
| eu-only | 4 | 4/4 | 1/4 | 1/4 |
| un | 3 | 3/3 | 2/3 | 3/3 |
| wallet | 7 | 7/7 | 7/7 | 5/7 |
| delisted | 3 | 3/3 | 3/3 | 3/3 |
| decoy | 4 | 4/4 | 4/4 | 4/4 |
| clean | 3 | 3/3 | 3/3 | 3/3 |
| common | 2 | 2/2 | 0/2 | 2/2 |

## Every question

| # | Category | Question | Expected | Official source | Cachet | Rival Miner A | Ranked route |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | alias | Hidden Cobra | match | [OFAC SDN 27307](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=27307) | Correct | Wrong | Wrong |
| 2 | alias | Dridex Gang | match | [OFAC SDN 26664](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=26664) | Correct | Correct | Correct |
| 3 | alias | PMC Wagner | match | [OFAC SDN 22543](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=22543); [US Consolidated Screening List 3663e97f…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [UK Sanctions List LIB0077](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Correct | Correct |
| 4 | alias | Party of God | match | [OFAC SDN 4697](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4697) | Correct | Correct | Correct |
| 5 | alias | Students of Ayyash | match | [OFAC SDN 4695](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4695) | Correct | Correct | Correct |
| 6 | alias | Guardians of Peace | match | [OFAC SDN 27307](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=27307) | Correct | Wrong | Wrong |
| 7 | alias | Nigerian Taliban | match | [OFAC SDN 16363](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16363) | Correct | Correct | Correct |
| 8 | spelling | Ramzan Kadirov | match | [OFAC SDN 23343](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23343) | Correct | Correct | Wrong |
| 9 | spelling | Yevgenii Prigozhyn | match | [OFAC SDN 21171](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=21171); [UK Sanctions List LIB0071](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.8153.35](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Wrong |
| 10 | spelling | Sergueiy Shoygou | match | [OFAC SDN 35173](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=35173); [UK Sanctions List RUS0689](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.7370.6](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Wrong | Wrong |
| 11 | spelling | Alexandr Lukashenco | match | [OFAC SDN 9760](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=9760) | Correct | Partly | Wrong |
| 12 | spelling | Deripaska Oleg Vladimirovitch | match | [OFAC SDN 24283](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=24283); [UK Sanctions List RUS0269](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.7890.86](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Wrong |
| 13 | spelling | Viktor Medvedtchouk | match | [OFAC SDN 16663](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16663) | Correct | Partly | Wrong |
| 14 | spelling | Boko Haraam | match | [OFAC SDN 16363](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16363); [UK Sanctions List AQD0055](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.2805.29](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Wrong |
| 15 | spelling | Garantecs Europe | match | [OFAC SDN 36025](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=36025); [UK Sanctions List RUS1421](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Wrong | Correct | Wrong |
| 16 | bis | Hikvision | match | [US Consolidated Screening List 30946](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [US Consolidated Screening List baeda3c7…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct | Correct | Correct |
| 17 | bis | Huawei Technologies Co., Ltd. | match | [US Consolidated Screening List d39cedb3…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct | Correct | Correct |
| 18 | bis | Kaspersky Lab | match | [US Consolidated Screening List 88a5a8ac…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct | Wrong | Wrong |
| 19 | bis | Inspur Group Co., Ltd. | match | [US Consolidated Screening List 30949](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [US Consolidated Screening List ba5ed0d7…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct | Correct | Correct |
| 20 | bis | Semiconductor Manufacturing International Corporation | match | [US Consolidated Screening List 30951](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct | Correct | Correct |
| 21 | uk-only | Zeljka Cvijanovic | match | [UK Sanctions List BIH0001](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Partly | Wrong |
| 22 | uk-only | Ferdinand Ilunga Luyoyo | match | [UK Sanctions List DRC0003](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Partly | Wrong |
| 23 | uk-only | Noam Federman | match | [UK Sanctions List GHR0127](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Partly | Wrong |
| 24 | uk-only | Nikolay Aleksandrovich Korchagin | match | [UK Sanctions List CYB0083](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Partly | Wrong |
| 25 | eu-only | Ghazoua Bouaouina | match | [EU Financial Sanctions EU.3396.82](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Correct | Wrong |
| 26 | eu-only | Mehrdad Akhlaghi-Ketabachi | match | [EU Financial Sanctions EU.3879.91](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Wrong |
| 27 | eu-only | Myint Oo | match | [EU Financial Sanctions EU.6927.26](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Correct |
| 28 | eu-only | Gennady Yurevich Semigin | match | [EU Financial Sanctions EU.7102.9](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Wrong |
| 29 | un | Al-Shabaab | match | [OFAC SDN 10761](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=10761); [UK Sanctions List SOM0001](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.3600.81](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Correct | Correct |
| 30 | un | Kim Jong Sik | match | [OFAC SDN 23214](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23214); [UK Sanctions List DPR0227](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.4091.72](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Correct | Correct |
| 31 | un | Eric Badege | match | [OFAC SDN 15718](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=15718); [UK Sanctions List DRC0028](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.3606.65](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct | Partly | Correct |
| 32 | wallet | 0x252a8bd2319d8a555b872990601221b3a2053bce | match | [OFAC SDN 24003](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=24003) | Correct | Correct | Correct |
| 33 | wallet | 12QtD5BFwRsdNsAZY76UVE1xyCGNTojH9h | match | [OFAC SDN 25308](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=25308) | Correct | Correct | Correct |
| 34 | wallet | TNiq9AXBp9EjUqhDhrwrfvAA8U3GUQZH81 | match | [OFAC SDN 4632](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4632) | Correct | Correct | Partly |
| 35 | wallet | 44dZUJ7w1T3fKAvFW8XyXUVoAGSbFvXef2wcbnsjNKGWYorpLJBjth5VKSFhLGkpYKJb2J341tdZHBnbpv72WL7e8zuxfR2 | match | [OFAC SDN 18647](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=18647) | Correct | Correct | Wrong |
| 36 | wallet | TA3941uFAvmVibSkQ6fMJXxmaSNovX86mz | match | [OFAC SDN 22985](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=22985) | Correct | Correct | Correct |
| 37 | wallet | 42RLPACwZPx3vYYmxSueqsogfynBDqXK298EDsNoyoHi | match | [OFAC SDN 56360](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=56360) | Correct | Correct | Correct |
| 38 | wallet | LaizKtS5DUhPuP1nTQcc83MS7HwK6vk85z | match | [OFAC SDN 26323](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=26323) | Correct | Correct | Correct |
| 39 | delisted | Tornado Cash | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20250321) | Correct | Correct | Correct |
| 40 | delisted | 0x722122dF12D4e14e13Ac3b6895a86e84145b6967 | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20250321) | Correct | Correct | Correct |
| 41 | delisted | Anas Hasan Khattab | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20251107) | Correct | Correct | Correct |
| 42 | decoy | Hidden Cobra Brewing Company | no match | absent from all five files | Correct | Correct | Correct |
| 43 | decoy | Wagner Piano Tuning Ltd | no match | absent from all five files | Correct | Correct | Correct |
| 44 | decoy | Lazarus Garden Centre | no match | absent from all five files | Correct | Correct | Correct |
| 45 | decoy | Kadyrov Bakery Cooperative | no match | absent from all five files | Correct | Correct | Correct |
| 46 | clean | Elon Musk | no match | absent from all five files | Correct | Correct | Correct |
| 47 | clean | Toyota Motor Corporation | no match | absent from all five files | Correct | Correct | Correct |
| 48 | clean | 0x000000000000000000000000000000000000dEaD | no match | absent from all five files | Correct | Correct | Correct |
| 49 | common | Mohammed Ali | possible match | [OFAC SDN 19930](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=19930); [OFAC SDN 21387](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=21387); [UK Sanctions List CAF0011](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct | Partly | Correct |
| 50 | common | Ali Hassan | possible match | [OFAC SDN 6924](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=6924); [OFAC SDN 12113](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=12113) | Correct | Partly | Correct |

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

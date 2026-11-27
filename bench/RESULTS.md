# Benchmark results

50 questions we wrote ourselves, with expected answers read from the official list files (`bench/questions.json`).
Rubric: `bench/grade.py`.

Read with care: the same person wrote the matcher and chose the questions, knowing how it works.
The matcher was not changed after the first run on this set.

- **Cachet (direct)**: direct to the server, NOT through Telegraph (no payment or receipt). Run 2026-11-27. Saved answers: `bench/results/cachet-direct.json`.

## Totals

| Run | Asked | Correct | Partly | Wrong |
| --- | --- | --- | --- | --- |
| Cachet (direct) | 50 | 49 | 0 | 1 |

## Latency and cost

Latency is measured by the client, from sending the request to the reply.

| Run | Median | 90th percentile | Slowest | Charged (test USDC) | Failed requests |
| --- | --- | --- | --- | --- | --- |
| Cachet (direct) | 0.17 s | 0.17 s | 0.61 s | free (direct) | 0 |

## Correct, by category

| Category | Questions | Cachet (direct) |
| --- | --- | --- |
| alias | 7 | 7/7 |
| spelling | 8 | 7/8 |
| bis | 5 | 5/5 |
| uk-only | 4 | 4/4 |
| eu-only | 4 | 4/4 |
| un | 3 | 3/3 |
| wallet | 7 | 7/7 |
| delisted | 3 | 3/3 |
| decoy | 4 | 4/4 |
| clean | 3 | 3/3 |
| common | 2 | 2/2 |

## Every question

| # | Category | Question | Expected | Official source | Cachet (direct) |
| --- | --- | --- | --- | --- | --- |
| 1 | alias | Hidden Cobra | match | [OFAC SDN 27307](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=27307) | Correct |
| 2 | alias | Dridex Gang | match | [OFAC SDN 26664](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=26664) | Correct |
| 3 | alias | PMC Wagner | match | [OFAC SDN 22543](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=22543); [US Consolidated Screening List 3663e97f…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [UK Sanctions List LIB0077](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 4 | alias | Party of God | match | [OFAC SDN 4697](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4697) | Correct |
| 5 | alias | Students of Ayyash | match | [OFAC SDN 4695](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4695) | Correct |
| 6 | alias | Guardians of Peace | match | [OFAC SDN 27307](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=27307) | Correct |
| 7 | alias | Nigerian Taliban | match | [OFAC SDN 16363](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16363) | Correct |
| 8 | spelling | Ramzan Kadirov | match | [OFAC SDN 23343](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23343) | Correct |
| 9 | spelling | Yevgenii Prigozhyn | match | [OFAC SDN 21171](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=21171); [UK Sanctions List LIB0071](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.8153.35](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 10 | spelling | Sergueiy Shoygou | match | [OFAC SDN 35173](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=35173); [UK Sanctions List RUS0689](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.7370.6](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 11 | spelling | Alexandr Lukashenco | match | [OFAC SDN 9760](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=9760) | Correct |
| 12 | spelling | Deripaska Oleg Vladimirovitch | match | [OFAC SDN 24283](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=24283); [UK Sanctions List RUS0269](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.7890.86](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 13 | spelling | Viktor Medvedtchouk | match | [OFAC SDN 16663](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16663) | Correct |
| 14 | spelling | Boko Haraam | match | [OFAC SDN 16363](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=16363); [UK Sanctions List AQD0055](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.2805.29](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 15 | spelling | Garantecs Europe | match | [OFAC SDN 36025](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=36025); [UK Sanctions List RUS1421](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Wrong |
| 16 | bis | Hikvision | match | [US Consolidated Screening List 30946](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [US Consolidated Screening List baeda3c7…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct |
| 17 | bis | Huawei Technologies Co., Ltd. | match | [US Consolidated Screening List d39cedb3…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct |
| 18 | bis | Kaspersky Lab | match | [US Consolidated Screening List 88a5a8ac…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct |
| 19 | bis | Inspur Group Co., Ltd. | match | [US Consolidated Screening List 30949](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv); [US Consolidated Screening List ba5ed0d7…](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct |
| 20 | bis | Semiconductor Manufacturing International Corporation | match | [US Consolidated Screening List 30951](https://data.trade.gov/downloadable_consolidated_screening_list/v1/consolidated.csv) | Correct |
| 21 | uk-only | Zeljka Cvijanovic | match | [UK Sanctions List BIH0001](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 22 | uk-only | Ferdinand Ilunga Luyoyo | match | [UK Sanctions List DRC0003](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 23 | uk-only | Noam Federman | match | [UK Sanctions List GHR0127](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 24 | uk-only | Nikolay Aleksandrovich Korchagin | match | [UK Sanctions List CYB0083](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 25 | eu-only | Ghazoua Bouaouina | match | [EU Financial Sanctions EU.3396.82](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 26 | eu-only | Mehrdad Akhlaghi-Ketabachi | match | [EU Financial Sanctions EU.3879.91](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 27 | eu-only | Myint Oo | match | [EU Financial Sanctions EU.6927.26](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 28 | eu-only | Gennady Yurevich Semigin | match | [EU Financial Sanctions EU.7102.9](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 29 | un | Al-Shabaab | match | [OFAC SDN 10761](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=10761); [UK Sanctions List SOM0001](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.3600.81](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 30 | un | Kim Jong Sik | match | [OFAC SDN 23214](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=23214); [UK Sanctions List DPR0227](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.4091.72](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 31 | un | Eric Badege | match | [OFAC SDN 15718](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=15718); [UK Sanctions List DRC0028](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml); [EU Financial Sanctions EU.3606.65](https://webgate.ec.europa.eu/fsd/fsf/public/files/xmlFullSanctionsList_1_1/content?token=dG9rZW4tMjAxNw) | Correct |
| 32 | wallet | 0x252a8bd2319d8a555b872990601221b3a2053bce | match | [OFAC SDN 24003](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=24003) | Correct |
| 33 | wallet | 12QtD5BFwRsdNsAZY76UVE1xyCGNTojH9h | match | [OFAC SDN 25308](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=25308) | Correct |
| 34 | wallet | TNiq9AXBp9EjUqhDhrwrfvAA8U3GUQZH81 | match | [OFAC SDN 4632](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=4632) | Correct |
| 35 | wallet | 44dZUJ7w1T3fKAvFW8XyXUVoAGSbFvXef2wcbnsjNKGWYorpLJBjth5VKSFhLGkpYKJb2J341tdZHBnbpv72WL7e8zuxfR2 | match | [OFAC SDN 18647](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=18647) | Correct |
| 36 | wallet | TA3941uFAvmVibSkQ6fMJXxmaSNovX86mz | match | [OFAC SDN 22985](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=22985) | Correct |
| 37 | wallet | 42RLPACwZPx3vYYmxSueqsogfynBDqXK298EDsNoyoHi | match | [OFAC SDN 56360](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=56360) | Correct |
| 38 | wallet | LaizKtS5DUhPuP1nTQcc83MS7HwK6vk85z | match | [OFAC SDN 26323](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=26323) | Correct |
| 39 | delisted | Tornado Cash | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20250321) | Correct |
| 40 | delisted | 0x722122dF12D4e14e13Ac3b6895a86e84145b6967 | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20250321) | Correct |
| 41 | delisted | Anas Hasan Khattab | no match | [OFAC removal notice](https://ofac.treasury.gov/recent-actions/20251107) | Correct |
| 42 | decoy | Hidden Cobra Brewing Company | no match | absent from all five files | Correct |
| 43 | decoy | Wagner Piano Tuning Ltd | no match | absent from all five files | Correct |
| 44 | decoy | Lazarus Garden Centre | no match | absent from all five files | Correct |
| 45 | decoy | Kadyrov Bakery Cooperative | no match | absent from all five files | Correct |
| 46 | clean | Elon Musk | no match | absent from all five files | Correct |
| 47 | clean | Toyota Motor Corporation | no match | absent from all five files | Correct |
| 48 | clean | 0x000000000000000000000000000000000000dEaD | no match | absent from all five files | Correct |
| 49 | common | Mohammed Ali | possible match | [OFAC SDN 19930](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=19930); [OFAC SDN 21387](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=21387); [UK Sanctions List CAF0011](https://sanctionslist.fcdo.gov.uk/docs/UK-Sanctions-List.xml) | Correct |
| 50 | common | Ali Hassan | possible match | [OFAC SDN 6924](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=6924); [OFAC SDN 12113](https://sanctionssearch.ofac.treas.gov/Details.aspx?id=12113) | Correct |

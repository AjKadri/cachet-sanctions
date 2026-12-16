# Paid requests through Telegraph

Paid requests sent to Cachet Sanctions (registration 6209). Older signal records show 804211 (its YAML id) as subnet_id; same Miner. Receipts settle by epoch and carry no transaction hash.

<a id="paid-requests-to-miner-804211"></a>

## Paid requests to registration 6209

**Senders mostly unknown; counts from the public explorer; not all verified as demand.**

Counted from the explorer's signal feed, each signal's paying wallet and the charge recorded on each request, 27 November 07:56 to 16 December 2026 22:19 UTC (read on 16 December, no failed pages; every request's payer read from its signal record).

A request is counted once, and only if it was charged. A plain-language question can be split into parts and leave several signal records naming Cachet; it counts as one paid request. An Intent-only request whose charge went to another Miner is not counted, even where a signal record names Cachet.

| | Requests |
| --- | --- |
| Total paid requests (all direct, all successful) | 474 |
| From our test wallet | 61 |
| From 17 other wallets | 413 |
| Named Cachet by Miner ID | 205 |
| Named only the Intent; Telegraph routed them to Cachet | 174 |
| Plain-language questions naming neither; Telegraph routed them, or their sanctions part, to Cachet | 95 |

By day (UTC); days not shown had none:

| Day | Total | Our test wallet | Other wallets | By Miner ID | Intent only | Plain language |
| --- | --- | --- | --- | --- | --- | --- |
| 27 Nov | 52 | 52 | 0 | 52 | 0 | 0 |
| 28 Nov | 2 | 0 | 2 | 2 | 0 | 0 |
| 29 Nov | 16 | 0 | 16 | 15 | 1 | 0 |
| 30 Nov | 71 | 4 | 67 | 47 | 22 | 2 |
| 1 Dec | 30 | 0 | 30 | 30 | 0 | 0 |
| 2 Dec | 31 | 3 | 28 | 31 | 0 | 0 |
| 3 Dec | 19 | 0 | 19 | 14 | 5 | 0 |
| 4 Dec | 1 | 0 | 1 | 1 | 0 | 0 |
| 5 Dec | 25 | 0 | 25 | 0 | 8 | 17 |
| 6 Dec | 18 | 0 | 18 | 0 | 18 | 0 |
| 7 Dec | 112 | 0 | 112 | 7 | 74 | 31 |
| 8 Dec | 59 | 0 | 59 | 2 | 21 | 36 |
| 9 Dec | 9 | 0 | 9 | 0 | 0 | 9 |
| 10 Dec | 4 | 0 | 4 | 0 | 4 | 0 |
| 13 Dec | 4 | 0 | 4 | 0 | 4 | 0 |
| 14 Dec | 13 | 0 | 13 | 0 | 13 | 0 |
| 16 Dec | 8 | 2 | 6 | 4 | 4 | 0 |

6 to 16 December on its own: 227 paid requests, 2 from our test wallet and 225 from 9 other wallets; 13 by Miner ID, 138 Intent only, 76 plain language. They left 274 signal records naming Cachet: the 76 plain-language questions left 118, and 5 Intent-only records were on requests charged to another Miner. Among the other wallets were Steady's (5 requests) and Takar's (3), both listed under [Apps using Cachet](../README.md#apps-using-cachet). Our two were a health check on 16 December.

The unidentified wallets are not named. One wallet, `0xbb36…0b63` (Touchstone Guard, [below](#direct-paid-requests-from-touchstone-guard)), sent 91 requests by Miner ID from 29 November 09:26 to 3 December 17:27 UTC. Our 50 ranked benchmark requests are not among these counts: none reached Cachet.

Earlier counts. To 30 November 22:49 UTC: 138 paid requests, 55 from our test wallet and 83 from 9 other wallets; 114 by Miner ID, 22 Intent only, 2 plain language. To 5 December 12:08 UTC we published 274, which counted signal records. Counted as above, that window has 247: on 5 December, 40 plain-language records came from 17 paid questions, and 4 of 12 Intent-only records were on requests charged to another Miner.

## Our own testing (not outside demand)

Requests we sent ourselves, paid in test USDC from our own test wallet.

| Date and time (UTC) | Question | Request ID (`signal_hash`) | Receipt hash | Epoch | Amount | `field_status` |
| --- | --- | --- | --- | --- | --- | --- |
| 2026-11-27 07:56:16 | Ramsan Kadyrow | `0x5feeda7a2399e197822ecec398b2a0b062713af15d0621f6d1ddd160190e742a` | `0xbeda0b4ae321b20b05fb7b51e9412cb9302f0ef3301d3b1a4c674dc9dcf702b2` | 65 | 0.01 | all five ok |
| 2026-11-27 08:28:58 | Huawei Technologies Co., Ltd. | `0x358b71f4b43e0ddd308c5d98a7d38179d9b928b58464b78d8f433cf2d79cf6a3` | `0x4bc7598b102c581d1292a261c3ff37bdba3eb9a3a7513691d485f30743fde4fb` | 65 | 0.01 | all five ok |

Full answers and receipts: [`public/receipts.json`](../public/receipts.json).

Check of the similar-spelling label, sent by us from our test wallet: 2026-11-30 20:39:11, Rossita Bank, `matched: true` (OFAC SDN entry 51760; near-spellings labelled), all five fields ok, 0.01 test USDC ([saved response](own/rossita-bank.json)). Request ID [`0xf654e093c184b85fe9cebd71300b771013ace97fd992cafcc3def954fa726676`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xf654e093c184b85fe9cebd71300b771013ace97fd992cafcc3def954fa726676), receipt hash `0x5f33b78a7b6b2f30f8300c1d14ac910ab485f7bfeca44144ed1d4f726758f05e`.

Demonstration for use case #58, sent by us from our test wallet: 2026-11-30 22:06:10, Hikvision, `matched: true` (Entity List), all five fields ok, 0.01 test USDC ([saved response](own/hikvision.json)). Request ID [`0xdd92232bd01496d5eee711567b344b6c952b4912dc0ff1604e88bc65ea8bff05`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xdd92232bd01496d5eee711567b344b6c952b4912dc0ff1604e88bc65ea8bff05), receipt hash `0x896f0c5a10793e1fc3cf8d990670a39f0632f0988c312e0a1996b64c53f8c251`.

Pre-submission audit, sent by us from our test wallet: 2026-11-30 22:18:32, Ramsan Kadyrow, `matched: true`, all five fields ok, 0.01 test USDC ([saved response](own/kadyrov-2026-11-30.json)). Request ID [`0xfeee31d8c8edcf4c6531065b39445a001bdce20e347f5ad090c97609b5d19861`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xfeee31d8c8edcf4c6531065b39445a001bdce20e347f5ad090c97609b5d19861), receipt hash `0x4b0355eefbdd7711b2f3a4228ac754a01c12c61e1ba4f17bd00e5796b30e026c`.

Check after the 30 November changes, sent by us from our test wallet: 2026-11-30 22:53:25, Vladimer Puttin, `matched: true`, `match_score` 0.91 (similar spelling, labelled before each link), all five fields ok, 0.01 test USDC ([saved response](own/vladimer-puttin.json)). Sent after the count above. Request ID [`0x3d05b26de2ae370ded78f0ccdcc50552ab9e5a22421dbdf0a3c376345535dc8a`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x3d05b26de2ae370ded78f0ccdcc50552ab9e5a22421dbdf0a3c376345535dc8a), receipt hash `0x9a738de702967e50fc7406101eb8a2818a60bbf7a6db3b749a8acf5385ef119c`.

Demonstrations for the README use cases (Solana 1, #52, #31), sent by us from our test wallet on 2026-12-02 through `/engine/v1/ask/6209`, 0.01 test USDC each, `matched: true`, all five fields ok:

- 08:14:31, a listed SOL address, OFAC SDN entry 58287: [`0x3dadf418573ca35e3710e4464a21a966a6eb8ad2f5afdcc3ae19b631d58487e5`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x3dadf418573ca35e3710e4464a21a966a6eb8ad2f5afdcc3ae19b631d58487e5) ([saved response](own/solana1-sol-wallet.json))
- 08:14:40, a listed ETH address, OFAC SDN entry 27307: [`0x445e891ff3f52225852ee4b12f9fa8ab270a95f44a753bcbd69e1023c75609bb`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x445e891ff3f52225852ee4b12f9fa8ab270a95f44a753bcbd69e1023c75609bb) ([saved response](own/tokenised-eth-wallet.json))
- 08:14:47, Dmytro Rashevskyi, OFAC SDN entry 57978: [`0x76790eafa521c3b562e74f9dbd8ab75c04ac7075a6297d3e02f6337efb3a85c7`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x76790eafa521c3b562e74f9dbd8ab75c04ac7075a6297d3e02f6337efb3a85c7) ([saved response](own/insurance-payee.json))


## Our own benchmark traffic (not outside demand)

27 November 2026: 50 requests we sent by ID from our own test wallet, 0.01 test USDC each.

Full responses and receipts: [`bench/results/telegraph-cachet.json`](../bench/results/telegraph-cachet.json). Responses from the other runs are saved beside it, with fields identifying other Miners removed.

| # | Sent (UTC) | Question | Request ID (`signal_hash`) | Receipt hash |
| --- | --- | --- | --- | --- |
| 1 | 2026-11-27 20:36:32 | Hidden Cobra | `0x8ba157ef4d9f30228b6dfe3424f325e980adc059601c72d2060c4e02f11c7bee` | `0x1243b6e0c70987211cd14e3b064a44471123aa47d51a358eb89abb5d3a0c5f04` |
| 2 | 2026-11-27 20:36:39 | Dridex Gang | `0xecd37337e8e1a6674ed02c5dda5ef3989015ab2c30727f0350c09b9cae2c6aa8` | `0x518f81c51667ca775aab3603db154d7e5007d4e19f6f92991e23b528cfc14d81` |
| 3 | 2026-11-27 20:36:45 | PMC Wagner | `0x8f085411213a7600677e9b825b377c67420bc5447fb873cfc51fef6c0420af9c` | `0x4601f060410aed63d427fe8d8ace854743b4af37e402d8b7dedfff89cbbcd501` |
| 4 | 2026-11-27 20:37:06 | Party of God | `0xf025388c696e4d0426078c89fc6d9bbbf2a187ac054260913060b6e897abd6ba` | `0x81bcc77228be5b31a58e1412244879d84846470bb7c1b1184cffb5f8d20d67bb` |
| 5 | 2026-11-27 20:37:15 | Students of Ayyash | `0x7135e11b38f198b65f847e1b5b26dd888d300cde32abd08c81a0cd8ead9c79ee` | `0x20447721719d653ad3645cb7b425feb719a95ddc3709c9e9665f0e879e10d653` |
| 6 | 2026-11-27 20:37:21 | Guardians of Peace | `0xd08c9d82718eacbb67fc07fdec15e34818577e73502210d60bddd0b36101a0be` | `0x32592ff850f3765243bf192a0bad254199618cd2048d99583c53b62788686d12` |
| 7 | 2026-11-27 20:37:28 | Nigerian Taliban | `0x5463c3365f5851458475601a429479c2aa87cb2a69521cfcb6ff545cb8de6afb` | `0xf79cd22934ebbeb2ee8957b2ee2edb7502fd94e5362eef71c2b8122ef834322f` |
| 8 | 2026-11-27 20:37:35 | Ramzan Kadirov | `0x2cfee8c3547fadecacb2e6ce0eff8f33241376d28557be58163539d1a00c0f84` | `0xd64bf4111dbf76e4e8607ecc114bc4c704fe6409bb43684d1e8ef24021722679` |
| 9 | 2026-11-27 20:37:50 | Yevgenii Prigozhyn | `0x28b64dd11ec35511aaed27c197e2d8ba63fe5a00347138ab3a87f519cabe386c` | `0xdf0704f2386fa0283db47cc14d3a72fa7a0b8ab60546d42e2ea3a6e56d72abce` |
| 10 | 2026-11-27 20:38:10 | Sergueiy Shoygou | `0x46ac3d8cd6a2ddbd926d2e9b3c8f39facd1f07544a8e9b8ca6231ff23374b5b0` | `0xda7ec72f78fb147483aa54663ea7e6dbf895988110716b42b52f1ac03c7aa0a1` |
| 11 | 2026-11-27 20:38:24 | Alexandr Lukashenco | `0x3e2a4902f8a7ae9bfd04952fbf59ab14421ff6dc8b274529f27d7ff2352deb5e` | `0x3c25e62dfc3c295dadbdbddd549fcf9219f9932275d904b9d5629c12907bd606` |
| 12 | 2026-11-27 20:38:36 | Deripaska Oleg Vladimirovitch | `0xf59401e286066c578950d6efb0c1397c53405adf1442647a1fdb971430719d9f` | `0xde398b13c9624a813b8cfc63ac9f495da4ac9c848d14d9c19752751484119599` |
| 13 | 2026-11-27 20:38:50 | Viktor Medvedtchouk | `0x0212f4bd224b24c125c06d5c614740fdede958a59f130c8a4ee980eee2e020a7` | `0x8f012450532741635cb9110f26d111380e5a843939ef49d0f7d890bc192750e7` |
| 14 | 2026-11-27 20:39:08 | Boko Haraam | `0x0a3f32f5949f88abd31d15727fb7ece4ba61a0e8db94ff6709b90a32f2490f67` | `0x39ec9e61149ce4558ac1aab644683cc1c7e9b49c1b29a9a62910a948c1e65a51` |
| 15 | 2026-11-27 20:39:26 | Garantecs Europe | `0x73e53011da254821add7071049a6f4493f58efe58cd9a63ad31adc2743715c1c` | `0xa9b332a58bf6667a17e4df004ef8c29759387f13931c445f38044464f52ef8ea` |
| 16 | 2026-11-27 20:39:34 | Hikvision | `0x7a177a6bc994c96048759f5156fdb34d644fd4f2b3fb608c0bd9da3860887886` | `0xc1a136f6e7b7c88370d6deb1db9a1fdc6e5c9f4575dbd3f9ace1291f3f09bb22` |
| 17 | 2026-11-27 20:39:49 | Huawei Technologies Co., Ltd. | `0xcf13e7cd8818dd37a55538f6d1a8070b017d9ec782f57e09c2edf529e474492d` | `0xa31eec1426cec89aa88896409ae35878215b0799d6efd135b01828a5c784cbfa` |
| 18 | 2026-11-27 20:40:17 | Kaspersky Lab | `0x13ac0ec66ac817aa1446f69c4cd84db00995f64c19186c1868e2dfc461e1aefc` | `0xb010d227fabaf26d6e2763eb724b248b16d186e3033412dbcdb209cbc4c00805` |
| 19 | 2026-11-27 20:40:27 | Inspur Group Co., Ltd. | `0x967895609e57f89122d38342b8458ff30f5710060fdd59a15701189de24a4240` | `0xeb1fff72807aaaa384a15fb9523c4521a43d36b4667f8b7bfe294a4199a74bec` |
| 20 | 2026-11-27 20:40:45 | Semiconductor Manufacturing International Corporation | `0x2e500d1429104a3818e8b625a6c2c706f18b1a4484cee01f2de43a738e5b1ca3` | `0x10a7586e2153ba6db7021df133a2fc25a656529d569c769f7176a7b1afb010a9` |
| 21 | 2026-11-27 20:41:11 | Zeljka Cvijanovic | `0x312dc9cb69e83215b82da900fa7df6e484371484276419009fd564d09b1189cb` | `0x0b6798e3fe2d8eeebac54de714e3feb65545209f6c0a74b220d85e5be5a7df04` |
| 22 | 2026-11-27 20:41:20 | Ferdinand Ilunga Luyoyo | `0x18d7b4c75614925829f5e0487de9a63bb942d7fe102da0bba2a6723d9385e10a` | `0x52538c7805ad9b81bfb547a88cccb491e705896c3b97fa5181d23d4deaf5b14e` |
| 23 | 2026-11-27 20:41:30 | Noam Federman | `0x7d6ee296431d52994a9213957c57cf554c991092744d118900463fdb25573613` | `0x515fe3a8d825579a55b8753428bf485db533d3e3efecbecacd9aaa2273c398fc` |
| 24 | 2026-11-27 20:41:37 | Nikolay Aleksandrovich Korchagin | `0x4dd288ee863d7329115d3dca96f78d4a434046b9ed5925f8c88d8a22fa7dd30e` | `0x4f33d1bcdbfd05b7baeab992cfb332dc7ac8ec3de758eb51fb8df0b8ec8de174` |
| 25 | 2026-11-27 20:41:49 | Ghazoua Bouaouina | `0xd774a41fb6aabe5c108f9228f446d0ab3e325f49f66a22523db62d516b9840fe` | `0xc36eba8fbc46fa4a1a3c3293c9f95db92a2c74870ea6472322f3644396e8e295` |
| 26 | 2026-11-27 20:41:58 | Mehrdad Akhlaghi-Ketabachi | `0x4554545926968b7b2b73d35b2779bac5b80cd625738167147fb210530e263132` | `0x87afd8b69852851e2d1b75d2516eea308d3fe19b67dc4d24c9cfe529142e9c49` |
| 27 | 2026-11-27 20:42:17 | Myint Oo | `0x27671e44574f44afe532023985741c0defc490996954e622602ad54825e3319b` | `0x185328911cb79785847f60a80c31f89c5d30f253eab9ea0e34c816660cfc0451` |
| 28 | 2026-11-27 20:42:27 | Gennady Yurevich Semigin | `0xcb6217bc93c9d512be1ddf6312f7449cd525207f2f485b138b71f7607247d668` | `0x2b4c6c10ff0b9de6a7911fe73de637f6ed029f18f61a727b25d37a51a6166e10` |
| 29 | 2026-11-27 20:42:41 | Al-Shabaab | `0x3293a5f936e23a2b35f99018559a3b5e11469d577add60b2138102b757153f08` | `0xa2e8f6bb8b2a44d3c154a9cf90abbfaa23cfb425406137b0b59852ffdbfe6373` |
| 30 | 2026-11-27 20:42:59 | Kim Jong Sik | `0xaf6ab3514f577d56d945279a0cf489d68461c0c5b5e2dfd2ff584b2772859874` | `0x0b63568db9c155dab92dc6b815d9a4c2496f56166b46879c564118f079940827` |
| 31 | 2026-11-27 20:43:17 | Eric Badege | `0x5ecdbce0aef473b0bb5d96f2dcc446161267225023090e138c947886c2e790e7` | `0x5ef8f15dffb4bd3cb36cd4ad590f04b94afb2b2d4c7e27137230e1dabcbf54e8` |
| 32 | 2026-11-27 20:43:35 | 0x252a8bd2319d8a555b872990601221b3a2053bce | `0xe7a3cdfdf8d9569f55dbb81997baf6d5392fccfc5679af57341b74b6375da3b0` | `0x5dfc7caf96d4d4893cf000d2b1b68bd06deab081576fb960b130f8559794c7a7` |
| 33 | 2026-11-27 20:43:44 | 12QtD5BFwRsdNsAZY76UVE1xyCGNTojH9h | `0x78437a0f8384ac4e7494294811582101da2bbda5de597210881bf36b79c577df` | `0xc1fc5bd3e824c8f284c072f9819138804343cfc4ae63da125a5341e92f0b302b` |
| 34 | 2026-11-27 20:43:50 | TNiq9AXBp9EjUqhDhrwrfvAA8U3GUQZH81 | `0x9a3f2857ea17948220a53d2cfe08d046da8306c34cc15b17302a3cfb02244c06` | `0xd68bcf452e0477928c7b591a99bfb62ad99ccb6fe4ab6dc5ed245183b7746c15` |
| 35 | 2026-11-27 20:43:59 | 44dZUJ7w1T3fKAvFW8XyXUVoAGSbFvXef2wcbnsjNKGWYorpLJBjth5VKSFhLGkpYKJb2J341tdZHBnbpv72WL7e8zuxfR2 | `0xd1fe9c3367a7ab541951b9a9fcf99e06012617dbb6f799ba65824d69adcf881f` | `0x4a46a3fa735df3f51bb388908c9bbc52b190a668ca64821cceb7159e05adb0bd` |
| 36 | 2026-11-27 20:44:10 | TA3941uFAvmVibSkQ6fMJXxmaSNovX86mz | `0xe9a08345f4180c16f49dadb2f45218dd056ccb135427700a7f97a1f930654632` | `0x4040f24e5af71987ece9e959cb55fa3e475f1da74f82be178ec6158c8a5c17bf` |
| 37 | 2026-11-27 20:44:19 | 42RLPACwZPx3vYYmxSueqsogfynBDqXK298EDsNoyoHi | `0xac230ed0e33fa5c2290b738a1bd1e1ef3bcebdb8a77a97fd3ae6d561bd7ccf6a` | `0xf86c21191dbb4f5b66bd77fcd71bd256b66c83735c739afe6a2bcf1435e5e191` |
| 38 | 2026-11-27 20:44:30 | LaizKtS5DUhPuP1nTQcc83MS7HwK6vk85z | `0xe277e283dd2e61af491d2665120aa63ad4a88866f5e219e6308424177a4c7354` | `0xba68c4a4405b3ccc7398c5c589b3227514af4a758b6dca87e22fcaff1eb144bb` |
| 39 | 2026-11-27 20:44:37 | Tornado Cash | `0xd30858e1982e51adf15275098ba001f6f134b9e69459f8d7258c72f4975b3136` | `0xae747a2397bef1f0636be75543646b14ec38c23b18b8c87ef528c8382c3eb9e4` |
| 40 | 2026-11-27 20:44:45 | 0x722122dF12D4e14e13Ac3b6895a86e84145b6967 | `0x68e5e01d527d40d23779ef0e26bd3176e6033bd0f322eb88e66fbded9740df41` | `0xaf0a424d1131e9028aedbde1c76c84af7e79a03d9f92d784483e8167599e3f47` |
| 41 | 2026-11-27 20:44:57 | Anas Hasan Khattab | `0x7937531df91075ccdafeae6df79c3f34c933ae5069b4a70f1c6e2dcd0d1d30d5` | `0x30c0e757e532ec56ca70ef48d903b2dc6b1268eb4d524699b31e1293848f2e6f` |
| 42 | 2026-11-27 20:45:04 | Hidden Cobra Brewing Company | `0x28af185432718a7c3320c4199878b593ce4ad91c3703546faddf25f234604737` | `0x64f44e8e3a341af0b7bc40977ecddd37fa988ac850828d3c78fa4cb430156e4e` |
| 43 | 2026-11-27 20:45:11 | Wagner Piano Tuning Ltd | `0x9598f340e1b88316ca48a2bf6376a015ebb2cd456e7283827f8b175d2a1da016` | `0x20c77812817156787d2b72c62e71f3c6c42304a2a4d18c33425f2e2aaf7866fa` |
| 44 | 2026-11-27 20:45:18 | Lazarus Garden Centre | `0x71a617b12b5f0591bf81b08dfd8f958ac7c3facdcd2556f319371806e4c63cdf` | `0x4ef05f9ee056bb7e343cca0792a54fedf562884f51719404bfb30e372dac0ea4` |
| 45 | 2026-11-27 20:45:26 | Kadyrov Bakery Cooperative | `0x15b3f9be7dc0c68a7a69431afcf4ad597af6d7f8dc94111574d68d8a64f2df7f` | `0xcdaffee4e5779d5a7ba2d6939f51edc801e6053045c0defb92ed570087b6febe` |
| 46 | 2026-11-27 20:45:33 | Elon Musk | `0x10bbcb7f4fcbdce1174627a6248d2dc80f52e612aa1eb114e7f4e7565805f2fc` | `0x89f6a65e688b886e1ebd9d72257be98749894e9c69399d13bf82e26f58cc0351` |
| 47 | 2026-11-27 20:45:41 | Toyota Motor Corporation | `0x9053500e0c18b8ef127e8799cb25a12652fb5a427bee4f419e2c90ca5c9c0a55` | `0xcd6044b7c3166780a44fa7e9caae425a6e8f594302b2307f86e02a59d1fb56fb` |
| 48 | 2026-11-27 20:45:49 | 0x000000000000000000000000000000000000dEaD | `0x297b18d177d2ba778383d47f2578f8f7ca28d6be82135cbb507b23050661ae4d` | `0x8a28385b8895067d67c252d52f52bf1ba3b022f202ee8b89830ffc793aef4341` |
| 49 | 2026-11-27 20:45:58 | Mohammed Ali | `0xf92b050ff38001def1618bac815559e275b66ae767c3bc7c8630ae0dd6204357` | `0xf59af923d536dd08cdf00d265719f03c255bd5fe0e867cae6323528dd5bcb1b7` |
| 50 | 2026-11-27 20:46:17 | Ali Hassan | `0x700cb647b18043b2c26bd66e5a3ec49d68c63bba666c0d1dc981965d71f0ca9d` | `0x0138efd1679244071bd4673fceb4bb2b19862bbec1a5b3e1d09ac91eb0d4ccee` |

## Independent use (not ours)

| Date and time (UTC) | Screened | Cachet's verdict | Request ID (`signal_hash`) | Raw record |
| --- | --- | --- | --- | --- |
| 2026-11-28 01:05:03 | Bank Rossiya | `matched: true`, OFAC SDN entry 16681 (UKRAINE-EO13661), plus UK and EU entries | [`0x7f7fad826cf56449d49dbf3c9a26a2beddfb8df6091aa9b460e2d3f5ca9dfa75`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x7f7fad826cf56449d49dbf3c9a26a2beddfb8df6091aa9b460e2d3f5ca9dfa75) | [saved](independent/0x7f7fad82.json) |
| 2026-11-28 01:05:17 | Harju Metal OÜ, a fictional supplier from the builder's demo | `matched: false` | [`0x0e44822ad57aee7dd6ad8743af611ee84ca359888056a42f41c83268b8aa310f`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x0e44822ad57aee7dd6ad8743af611ee84ca359888056a42f41c83268b8aa310f) | [saved](independent/0x0e44822a.json) |
| 2026-11-29 02:32:31 | "Harju Metal OÜ (illustrative supplier)", the builder's demo input | `matched: false` | [`0x70dfd9b3d2e8863019c502fe51922ef1a93b3c309e42a5770ce3e254b3d248b4`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x70dfd9b3d2e8863019c502fe51922ef1a93b3c309e42a5770ce3e254b3d248b4) | [saved](independent/0x70dfd9b3.json) |

All three are direct paid requests of 0.01 test USDC from one wallet, `0x39d2…cd7e`, from another builder's app, Takar (named with the builder's consent; see [Takar in Apps using Cachet](../README.md#apps-using-cachet)), made without our involvement. The builder reported on the first two that the answers agreed with their existing provider, that the entry IDs and dated snapshots were what that provider lacked, and that they plan to pin Cachet as a screen in their supplier check. [Discord message](https://discord.com/channels/1438396125609463881/1573302748940869652/1576041438544924675) (an independent builder; sign-in needed). Times and verdicts are from the signal records.

Our own re-check, 30 November 2026: we sent the same two names to Cachet directly (free, not through Telegraph, so no receipt) and got the same verdicts, including OFAC SDN entry 16681. Responses: [Bank Rossiya](independent-recheck/bank-rossiya.json), [Harju Metal OÜ](independent-recheck/harju-metal.json).

### Apps using Cachet (7 December 2026)

**Steady** (https://steady.jdollar.site) screens every recipient of a Solana transaction with Cachet, by registration 6209, before it is signed; a match blocks it. Three paid signals, each checked against the node: `miner_slug` cachet-sanctions, `subnet_id` 6209, payer `0xFaEd7d2fD90a4095FF7D52809330ECBe1D9c2e2E`, `cost_usd` 0.01, verdict `matched: false` for a Solana wallet address. Raw records: [apps/steady/](apps/steady/). Their README credits Cachet: https://github.com/jenzylove/steady#telegraph-integration

| Date and time (UTC) | Request ID (`signal_hash`) |
| --- | --- |
| 2026-12-07 13:15:04 | [`0xd4b1f67a1948545b60e7323c3578b7dde7f5e714e8128a5cbd10599ec8d2c659`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xd4b1f67a1948545b60e7323c3578b7dde7f5e714e8128a5cbd10599ec8d2c659) |
| 2026-12-07 13:15:13 | [`0xdf9103ebcc49507ccced43f97f215e30d1dd6b29f029f1d4883840cd5a9592bf`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xdf9103ebcc49507ccced43f97f215e30d1dd6b29f029f1d4883840cd5a9592bf) |
| 2026-12-07 13:15:22 | [`0xa46bdce5c8e45ca7c344f2afe37a58867209387c0592501935b9e2b686f77b6b`](https://devnode.telegraphprotocol.com/engine/v1/signal/0xa46bdce5c8e45ca7c344f2afe37a58867209387c0592501935b9e2b686f77b6b) |

**MONEY OWED** (https://moneyowed.vercel.app) runs Steady's check before each payment its agent makes. Its public [purchases log](https://moneyowed.vercel.app/purchases.json), fetched 2026-12-07 13:29:12 UTC, lists 20 Cachet screenings on 7 Dec across 10 payments; 4 of them were on 2 requests marked `paid: false` that later failed. [Redacted excerpt](apps/moneyowed-purchases-2026-12-07.json) (Cachet records only, with the full file's SHA-256).

### A second independent tester

An independent builder publicly reported checking 11 Cachet screens against OFAC, all correct (their report; requests not individually identified). [Public post](https://x.com/ThePythonBoy352/status/2127449214447706603).

### Direct paid requests from Touchstone Guard

This wallet had sent 35 paid requests by the count above; two are listed. Both asked for Cachet by Miner ID and paid 0.01 test USDC each from `0xbb36…0b63`, which is neither our test wallet nor our registration wallet. We did not send them; wallet `0xbb36…0b63` is Touchstone Guard (named with the builder's consent; see [Touchstone Guard in Apps using Cachet](../README.md#apps-using-cachet)). Verdicts and times are from the signal records.

| Date and time (UTC) | Screened | Cachet's verdict | Request ID (`signal_hash`) |
| --- | --- | --- | --- |
| 2026-11-30 19:27:55 | Viktor Bout | `matched: true`, `match_score` 0.93, OFAC SDN entry 8279 first | [`0x0ea7cee0a6e691e206705e109b20e2d206684b0e7c6b1c6de3db01100669f472`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x0ea7cee0a6e691e206705e109b20e2d206684b0e7c6b1c6de3db01100669f472) |
| 2026-11-30 19:35:33 | Apple Inc. | `matched: false` | [`0x6f0008c90d9f33e7e9cca9c247f9a4af5868e6a9b052146c12ebfa9a2f9f2b8e`](https://devnode.telegraphprotocol.com/engine/v1/signal/0x6f0008c90d9f33e7e9cca9c247f9a4af5868e6a9b052146c12ebfa9a2f9f2b8e) |

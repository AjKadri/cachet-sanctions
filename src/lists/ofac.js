import { parseXml, join, clean, required } from "./xml.js";

const TYPES = { Individual: "individual", Entity: "entity", Vessel: "vessel", Aircraft: "aircraft" };

export function parseOfac(text) {
  const doc = parseXml(text, ["sdnEntry", "program", "aka", "id"]);
  const root = required(doc.sdnList, "sdnList");
  const [m, d, y] = required(root.publshInformation?.Publish_Date, "Publish_Date").split("/");
  const entries = required(root.sdnEntry, "sdnEntry").map((e) => {
    const uid = required(e.uid, "uid");
    const ids = e.idList?.id ?? [];
    return {
      entryId: uid,
      entityType: TYPES[e.sdnType] ?? "unknown",
      primary: required(join(e.firstName, e.lastName), "name"),
      given: clean(e.firstName),
      surname: clean(e.lastName),
      aliases: (e.akaList?.aka ?? []).map((a) => ({
        name: join(a.firstName, a.lastName),
        given: clean(a.firstName),
        surname: clean(a.lastName),
        weak: a.category === "weak",
      })),
      programmes: e.programList?.program ?? [],
      wallets: ids
        .filter((i) => i.idType?.startsWith("Digital Currency Address"))
        .map((i) => ({ chain: i.idType.split("-").pop().trim(), address: clean(i.idNumber) })),
      url: `https://sanctionssearch.ofac.treas.gov/Details.aspx?id=${uid}`,
    };
  });
  return { listDate: `${y}-${m}-${d}`, entries };
}

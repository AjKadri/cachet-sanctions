import { parseXml, join, clean, required } from "./xml.js";

const TYPES = { Individual: "individual", Entity: "entity", Ship: "vessel" };

export function parseUk(text) {
  const doc = parseXml(text, ["Designation", "Name", "NonLatinName"]);
  const root = required(doc.Designations, "Designations");
  const [d, m, y] = required(root.DateGenerated, "DateGenerated").split("/");
  const entries = required(root.Designation, "Designation").map((e) => {
    const id = required(e.UniqueID, "UniqueID");
    const names = required(e.Names?.Name, `names for ${id}`).map((n) => {
      const given = join(n.Name1, n.Name2, n.Name3, n.Name4, n.Name5);
      return { name: join(given, n.Name6), given, surname: clean(n.Name6), type: clean(n.NameType).toLowerCase() };
    });
    const primary = names.find((n) => n.type === "primary name") ?? names[0];
    const nonLatin = (e.NonLatinNames?.NonLatinName ?? []).map((n) => ({ name: clean(n.NameNonLatinScript) }));
    return {
      entryId: id,
      entityType: TYPES[e.IndividualEntityShip] ?? "unknown",
      primary: primary.name,
      given: primary.given,
      surname: primary.surname,
      aliases: [...names.filter((n) => n !== primary), ...nonLatin],
      programmes: [clean(e.RegimeName)].filter(Boolean),
      wallets: [],
      url: "https://www.gov.uk/government/publications/the-uk-sanctions-list",
    };
  });
  return { listDate: `${y}-${m}-${d}`, entries };
}

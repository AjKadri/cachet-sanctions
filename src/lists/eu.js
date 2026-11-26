import { parseXml, join, clean, required } from "./xml.js";

export function parseEu(text) {
  const doc = parseXml(text, ["sanctionEntity", "nameAlias", "regulation"]);
  const root = required(doc.export, "export");
  const entries = required(root.sanctionEntity, "sanctionEntity").map((e) => {
    const id = required(e["@euReferenceNumber"] || e["@logicalId"], "entity reference");
    const names = required(e.nameAlias, `names for ${id}`)
      .map((n) => ({
        name: clean(n["@wholeName"]) || join(n["@firstName"], n["@middleName"], n["@lastName"]),
        given: join(n["@firstName"], n["@middleName"]),
        surname: clean(n["@lastName"]),
        weak: n["@strong"] === "false",
      }))
      .filter((n) => n.name);
    const [primary, ...aliases] = required(names.length ? names : null, `names for ${id}`);
    const regulations = e.regulation ?? [];
    return {
      entryId: id,
      entityType: e.subjectType?.["@code"] === "person" ? "individual" : "entity",
      primary: primary.name,
      given: primary.given,
      surname: primary.surname,
      aliases,
      programmes: [...new Set(regulations.map((r) => clean(r["@programme"])).filter(Boolean))],
      wallets: [],
      url: clean(regulations.at(-1)?.publicationUrl) || "https://data.europa.eu/data/datasets/consolidated-list-of-persons-groups-and-entities-subject-to-eu-financial-sanctions",
    };
  });
  return { listDate: required(root["@generationDate"], "generationDate").slice(0, 10), entries };
}

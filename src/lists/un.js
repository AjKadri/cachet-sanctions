import { parseXml, join, clean, required } from "./xml.js";

export function parseUn(text) {
  const doc = parseXml(text, ["INDIVIDUAL", "ENTITY", "INDIVIDUAL_ALIAS", "ENTITY_ALIAS", "VALUE"]);
  const root = required(doc.CONSOLIDATED_LIST, "CONSOLIDATED_LIST");
  const entry = (e, entityType, aliasTag) => {
    const words = [e.FIRST_NAME, e.SECOND_NAME, e.THIRD_NAME, e.FOURTH_NAME].map(clean).filter(Boolean);
    const person = entityType === "individual" && words.length > 1;
    return {
      entryId: required(e.REFERENCE_NUMBER, "REFERENCE_NUMBER"),
      entityType,
      primary: required(words.join(" "), "name"),
      given: person ? words.slice(0, -1).join(" ") : "",
      surname: person ? words.at(-1) : "",
      aliases: (e[aliasTag] ?? [])
        .map((a) => ({ name: join(a.ALIAS_NAME), weak: a.QUALITY === "Low" }))
        .concat([{ name: clean(e.NAME_ORIGINAL_SCRIPT) }]),
      programmes: [clean(e.UN_LIST_TYPE)].filter(Boolean),
      wallets: [],
      url: "https://main.un.org/securitycouncil/en/content/un-sc-consolidated-list",
    };
  };
  return {
    listDate: required(root["@dateGenerated"], "dateGenerated").slice(0, 10),
    entries: [
      ...required(root.INDIVIDUALS?.INDIVIDUAL, "INDIVIDUAL").map((e) => entry(e, "individual", "INDIVIDUAL_ALIAS")),
      ...required(root.ENTITIES?.ENTITY, "ENTITY").map((e) => entry(e, "entity", "ENTITY_ALIAS")),
    ],
  };
}

// US Consolidated Screening List. SDN rows are skipped: they come from sdn.xml directly.
import { parse } from "csv-parse/sync";
import { clean } from "./xml.js";

const TYPES = { Individual: "individual", Entity: "entity", Vessel: "vessel", Aircraft: "aircraft" };
const NEEDED = ["_id", "source", "name", "alt_names", "programs", "source_list_url"];

export function parseCsl(text, { fetchedDate }) {
  const rows = parse(text, { columns: true, skip_empty_lines: true, relax_quotes: true, bom: true });
  for (const col of NEEDED) {
    if (!rows.length || !(col in rows[0])) throw new Error(`list format changed: missing column ${col}`);
  }
  const entries = rows
    .filter((r) => !r.source.startsWith("Specially Designated Nationals"))
    .map((r) => {
      const name = clean(r.name);
      const [surname, given] = r.type === "Individual" && name.includes(",") ? name.split(/,(.*)/s) : ["", ""];
      return {
        entryId: r.entity_number || r._id,
        entityType: TYPES[r.type] ?? "unknown",
        sublist: clean(r.source),
        primary: given ? `${clean(given)} ${clean(surname)}` : name,
        given: clean(given),
        surname: clean(surname),
        aliases: r.alt_names.split(";").map((a) => ({ name: clean(a) })),
        programmes: r.programs.split(";").map(clean).filter(Boolean),
        wallets: [],
        url: clean(r.source_list_url) || clean(r.source_information_url),
      };
    });
  // The CSV carries no publication date, so this is the date the file was last modified or fetched.
  return { listDate: fetchedDate, entries };
}

import { XMLParser } from "fast-xml-parser";

export function parseXml(text, arrayTags) {
  const arrays = new Set(arrayTags);
  return new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: "@",
    removeNSPrefix: true,
    parseTagValue: false,
    parseAttributeValue: false,
    processEntities: { enabled: true, maxTotalExpansions: 5_000_000, maxExpandedLength: 50_000_000 },
    isArray: (name) => arrays.has(name),
  }).parse(text);
}

export const clean = (v) => (typeof v === "string" ? v.replace(/\s+/g, " ").trim() : "");
export const join = (...parts) => parts.map(clean).filter(Boolean).join(" ");

export function required(value, what) {
  if (value === undefined || value === null || value === "") throw new Error(`list format changed: missing ${what}`);
  return value;
}

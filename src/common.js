// Very common names. A name made only of these words is shared by many unrelated people, so a name
// match alone says little. A short hand-written list: frequency inside sanctions lists would be skewed.
import { tokenize, skeleton } from "./normalize.js";

export const COMMON_NAME_SCORE = 0.7;

const PARTS = new Set(
  (
    "mohammed mohammad mohamed mohamad muhammad muhammed ahmed ahmad ali hassan hasan hussein husain hussain " +
    "abdullah abdallah ibrahim omar umar yusuf yousef mahmoud mustafa khan " +
    "john james david michael robert william smith johnson brown jones " +
    "jose maria juan carlos garcia rodriguez martinez hernandez lopez " +
    "li wang zhang liu chen yang kim lee park nguyen tran singh kumar " +
    "ivan sergey ivanov smirnov petrov"
  )
    .split(" ")
    .map(skeleton),
);

export function isCommonName(name) {
  const tokens = tokenize(name);
  return tokens.length > 0 && tokens.length <= 3 && tokens.every((t) => PARTS.has(skeleton(t)));
}

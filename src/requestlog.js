// One line per /screen request, so we can tell later where traffic came from. The screened name is
// never written: the judge page says we do not store what people type.
import { appendFile, mkdirSync } from "node:fs";
import path from "node:path";

const HASH = /0x[0-9a-fA-F]{64}/;
// Header values worth keeping; every other header is recorded by name only.
const KEEP = /signal|telegraph|request-id|trace/i;

// The first 32-byte hash found in a header or a body field other than the screened name.
function signalHash(req) {
  const { name: _screened, ...body } = req.body ?? {};
  return JSON.stringify([req.headers, body]).match(HASH)?.[0] ?? null;
}

export function requestLogger(file) {
  mkdirSync(path.dirname(file), { recursive: true });
  return (req, answer, status) => {
    const entry = {
      time: new Date().toISOString(),
      method: req.method,
      status,
      signal_hash: signalHash(req),
      matched: answer?.matched ?? null,
      match_score: answer?.match_score ?? null,
      // The proxy appends the real client address last.
      ip: req.get("x-forwarded-for")?.split(",").at(-1).trim() ?? req.socket.remoteAddress,
      user_agent: req.get("user-agent") ?? null,
      header_names: Object.keys(req.headers),
      kept_headers: Object.fromEntries(Object.entries(req.headers).filter(([k]) => KEEP.test(k))),
    };
    appendFile(file, `${JSON.stringify(entry)}\n`, (e) => e && console.error(`request log: ${e.code ?? e.message}`));
  };
}

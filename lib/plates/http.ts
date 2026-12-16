import { BUCKET_LUT } from "@/lib/sim/palette";
import { rgb, type PlateProgram } from "./types";

/**
 * A request read one byte at a time by a small state machine (written here in
 * TypeScript to illustrate the approach; it is not the C server's code).
 * Colour is how recently the parser consumed each byte.
 */

type State = "method" | "target" | "version" | "header name" | "header value" | "line end" | "body";

const REQUESTS = [
  "GET /index.html HTTP/1.1\r\nHost: localhost:8080\r\nUser-Agent: ApacheBench/2.3\r\nAccept: */*\r\n\r\n",
  "POST /echo HTTP/1.1\r\nHost: localhost:8080\r\nContent-Type: text/plain\r\nContent-Length: 13\r\n\r\nhello, world!",
  "GET / HTTP/1.1\r\nHost localhost:8080\r\n\r\n",
];

interface Parsed {
  bytes: string;
  states: State[];
  /** Index of the byte at which parsing ends (exclusive). */
  end: number;
  verdict: string;
}

function parse(req: string): Parsed {
  const states: State[] = new Array<State>(req.length).fill("body");
  const mark = (from: number, to: number, st: State) => {
    for (let k = from; k < to; k++) states[k] = st;
  };
  // Request line: METHOD SP TARGET SP VERSION CRLF
  const rl = req.indexOf("\r\n");
  const [method = "", target = ""] = req.slice(0, rl).split(" ");
  mark(0, method.length + 1, "method");
  mark(method.length + 1, method.length + target.length + 2, "target");
  mark(method.length + target.length + 2, rl, "version");
  mark(rl, rl + 2, "line end");
  let i = rl + 2;
  let headers = 0;
  let contentLength = 0;
  for (;;) {
    const e = req.indexOf("\r\n", i);
    if (e === i) {
      mark(i, i + 2, "line end");
      i += 2;
      break;
    }
    const line = req.slice(i, e);
    const colon = line.indexOf(":");
    if (colon < 0) {
      mark(i, e, "header name");
      mark(e, e + 2, "line end");
      return { bytes: req, states, end: e + 2, verdict: `rejected at byte ${e + 2}: 400, header line without ":"` };
    }
    mark(i, i + colon + 1, "header name");
    mark(i + colon + 1, e, "header value");
    mark(e, e + 2, "line end");
    headers++;
    if (line.slice(0, colon).toLowerCase() === "content-length") contentLength = Number(line.slice(colon + 1).trim());
    i = e + 2;
  }
  const end = i + contentLength;
  const body = contentLength ? ` · ${contentLength}-byte body` : "";
  return { bytes: req, states, end, verdict: `complete: ${method} ${target} · ${headers} headers${body} · ${end} bytes` };
}

const PARSED = REQUESTS.map(parse);

const glyph = (c: string) => (c === "\r" ? "␍" : c === "\n" ? "␊" : c);
const hex = (c: string) => c.charCodeAt(0).toString(16).padStart(2, "0");

export function httpPlate(): PlateProgram {
  const BYTE_MS = 55;
  let PER_ROW = 16;
  let which = 0;
  let cursor = 0; // bytes consumed
  let hold = 0;
  let acc = 0;
  let w = 1;
  let h = 1;
  let dpr = 1;

  const cur = () => PARSED[which]!;

  const tick = () => {
    const p = cur();
    if (cursor < p.end) {
      cursor++;
      if (cursor === p.end) hold = 40;
      return;
    }
    if (--hold <= 0) {
      which = (which + 1) % PARSED.length;
      cursor = 0;
    }
  };

  cursor = 38; // start part-way through the first request

  return {
    resize(cw, ch, d) {
      PER_ROW = cw < 520 ? 8 : 16;
      w = cw;
      h = ch;
      dpr = d;
    },
    update(dt) {
      acc += dt;
      let dirty = false;
      while (acc >= BYTE_MS) {
        acc -= BYTE_MS;
        tick();
        dirty = true;
      }
      return dirty;
    },
    settle() {
      which = 1;
      cursor = cur().end;
      hold = Infinity;
    },
    draw(ctx, t) {
      const p = cur();
      const W = w * dpr;
      const H = h * dpr;
      ctx.fillStyle = t.ground;
      ctx.fillRect(0, 0, W, H);
      const pad = 14 * dpr;
      // Layout: offset | 16 hex cells | 16 ascii cells
      const units = 5 + PER_ROW * 2.4 + 1.5 + PER_ROW * 1.15;
      const u = (W - pad * 2) / units;
      const rows = Math.ceil(p.bytes.length / PER_ROW);
      const lh = Math.min(u * 2.4, (H - pad * 2) / Math.max(rows, 6));
      const fs = Math.round(Math.min(u * 1.45, lh * 0.62));
      ctx.font = `${fs}px ${t.mono}`;
      ctx.textBaseline = "middle";
      const hexX = pad + u * 5;
      const ascX = hexX + PER_ROW * 2.4 * u + u * 1.5;
      const top = Math.max(pad, (H - rows * lh) / 2);
      for (let r = 0; r < rows; r++) {
        const y = top + r * lh;
        ctx.fillStyle = t.ink3;
        ctx.textAlign = "left";
        ctx.fillText((r * PER_ROW).toString(16).padStart(4, "0"), pad, y + lh / 2);
        for (let k = 0; k < PER_ROW; k++) {
          const i = r * PER_ROW + k;
          if (i >= p.bytes.length) break;
          const c = p.bytes[i]!;
          const consumed = i < cursor;
          const beyond = i >= p.end;
          const age = consumed ? cursor - i : 0;
          const step = consumed ? BUCKET_LUT[Math.min(age, 65535)]! : -1;
          const hot = consumed && step <= 2;
          const hx = hexX + k * 2.4 * u;
          const ax = ascX + k * 1.15 * u;
          if (hot) {
            ctx.fillStyle = rgb(t.ramp.steps[step]!);
            ctx.fillRect(Math.round(hx - u * 0.25), Math.round(y + lh * 0.12), Math.round(u * 2.3), Math.round(lh * 0.76));
            ctx.fillRect(Math.round(ax - u * 0.05), Math.round(y + lh * 0.12), Math.round(u * 1.1), Math.round(lh * 0.76));
          }
          ctx.fillStyle = hot ? t.ground : beyond ? t.rule : consumed ? t.ink : t.ink3;
          ctx.textAlign = "left";
          ctx.fillText(hex(c), hx, y + lh / 2);
          ctx.textAlign = "center";
          ctx.fillText(glyph(c), ax + u * 0.5, y + lh / 2);
        }
      }
    },
    caption() {
      const p = cur();
      if (cursor >= p.end) return p.verdict;
      const s = p.states[Math.max(0, cursor - 1)] ?? "method";
      return `state: ${s} · byte ${cursor} of ${p.bytes.length}`;
    },
  };
}

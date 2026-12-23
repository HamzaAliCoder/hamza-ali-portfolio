import roc from "./roc.ts?raw";

// The Python below is copied from github.com/HamzaAliCoder/verileak (Apache-2.0).
const matching = `def iter_matches(self, text: str) -> Iterator[tuple[int, int, int]]:
    goto, fail, own, out_link, lengths = (
        self._goto,
        self._fail,
        self._own,
        self._out_link,
        self._lengths,
    )
    node = 0
    for i, ch in enumerate(text):
        while node and ch not in goto[node]:
            node = fail[node]
        node = goto[node].get(ch, 0)
        hit = node if own[node] else out_link[node]
        while hit > 0:
            end = i + 1
            for pid in own[hit]:
                yield end - lengths[pid], end, pid
            hit = out_link[hit]`;

const model = `class Status(StrEnum):
    """Result state of a target or a whole run.

    There is deliberately no CLEAN or SAFE state. The best possible result is
    \`\`NO_FINDINGS_WITHIN_SCOPE\`\`, which is only meaningful together with the
    coverage record.
    """

    LEAK_DETECTED = "LEAK_DETECTED"
    ERROR = "ERROR"
    INCOMPLETE = "INCOMPLETE"
    UNSUPPORTED = "UNSUPPORTED"
    NO_FINDINGS_WITHIN_SCOPE = "NO_FINDINGS_WITHIN_SCOPE"


def combine(statuses: list[Status] | tuple[Status, ...]) -> Status:
    """Combine statuses by precedence. An empty sequence cannot succeed."""
    if not statuses:
        return Status.INCOMPLETE
    return max(statuses, key=lambda s: s.precedence)`;

const VL = "https://github.com/HamzaAliCoder/verileak/blob/main/src/verileak/";
export const FILES = [
  { name: "matching.py", code: matching, url: VL + "matching.py", note: "VeriLeak’s Aho-Corasick matcher, stepping through a line of text." },
  { name: "model.py", code: model, url: VL + "model.py", note: "VeriLeak has no “clean” status, on purpose." },
  {
    name: "roc.ts",
    code: roc.replace(/\r/g, "").trim(),
    url: "https://github.com/HamzaAliCoder/hamza-ali-portfolio/blob/main/src/roc.ts",
    note: "The code that draws the ROC chart further down this page.",
  },
];

export type Token = [kind: string, text: string];
const RULES =
  /("""[\s\S]*?"""|\/\*\*[\s\S]*?\*\/|\/\/.*|#.*)|("(?:[^"\\\n]|\\.)*"|``)|\b(def|class|return|for|while|if|else|in|and|not|yield|lambda|export|function|const|let|import|from)\b|\b(self|Status|StrEnum|Math|Array|Iterator|tuple|list|int|str|number)\b|\b(\d+(?:\.\d+)?)\b|([A-Za-z_]\w*)(?=\()/g;
const KINDS = ["", "com", "str", "key", "typ", "num", "fun"];

/** Small highlighter: enough for the three files above. */
export function highlight(code: string): Token[][] {
  const lines: Token[][] = [[]];
  const push = (kind: string, text: string) =>
    text.split("\n").forEach((part, i) => {
      if (i) lines.push([]);
      if (part) lines[lines.length - 1].push([kind, part]);
    });
  let last = 0;
  for (const m of code.matchAll(RULES)) {
    push("", code.slice(last, m.index));
    push(KINDS[m.findIndex((g, i) => i > 0 && g !== undefined)], m[0]);
    last = m.index + m[0].length;
  }
  push("", code.slice(last));
  return lines;
}

const OLLAMA_URL = (process.env.OLLAMA_HOST ?? "http://127.0.0.1:11434").replace(
  /\/$/,
  "",
);

export const PRIMARY_MODEL = "qwen2.5:1.5b-instruct-q4_K_M";
export const FALLBACK_MODEL = "llama3.2:1b";
export const EMBED_MODEL = "qwen3-embedding:0.6b";

let activeModel = PRIMARY_MODEL;

export function clusterModelName(): string {
  return activeModel;
}

export type JsonSchema = Record<string, unknown>;

type GenerateResponse = {
  response?: string;
  error?: string;
};

function isMemoryError(message: string): boolean {
  return /out of memory|not enough memory|requires more|model requires more/i.test(
    message,
  );
}

async function generate(
  model: string,
  prompt: string,
  schema: JsonSchema,
  opts: { numPredict: number; numCtx: number; timeoutMs: number },
): Promise<string> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), opts.timeoutMs);
  try {
    const res = await fetch(`${OLLAMA_URL}/api/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: ctrl.signal,
      body: JSON.stringify({
        model,
        prompt,
        stream: false,
        format: schema,
        keep_alive: "30m",
        options: {
          temperature: 0,
          num_ctx: opts.numCtx,
          num_predict: opts.numPredict,
        },
      }),
    });
    const text = await res.text();
    let data: GenerateResponse = {};
    try {
      data = JSON.parse(text) as GenerateResponse;
    } catch {
      throw new Error(`ollama non-json ${res.status}: ${text.slice(0, 180)}`);
    }
    if (!res.ok || data.error) {
      throw new Error(data.error || `ollama ${res.status}: ${text.slice(0, 180)}`);
    }
    if (!data.response?.trim()) throw new Error("ollama empty response");
    return data.response;
  } finally {
    clearTimeout(timer);
  }
}

function parseJsonObject(raw: string): unknown {
  const trimmed = raw.trim().replace(/^```(?:json)?\s*/i, "").replace(/```$/, "");
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("ollama response had no JSON object");
  return JSON.parse(trimmed.slice(start, end + 1));
}

export async function ollamaJson<T>(
  prompt: string,
  schema: JsonSchema,
  opts?: { numPredict?: number; numCtx?: number; timeoutMs?: number },
): Promise<T> {
  const settings = {
    numPredict: opts?.numPredict ?? 64,
    numCtx: opts?.numCtx ?? 1024,
    timeoutMs: opts?.timeoutMs ?? 40_000,
  };

  const run = (model: string) => generate(model, prompt, schema, settings);

  try {
    return parseJsonObject(await run(activeModel)) as T;
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    if (activeModel !== FALLBACK_MODEL && isMemoryError(message)) {
      activeModel = FALLBACK_MODEL;
      return parseJsonObject(await run(activeModel)) as T;
    }
    throw err;
  }
}

function l2normalize(vec: number[]): number[] {
  let n = 0;
  for (const x of vec) n += x * x;
  const den = Math.sqrt(n) || 1;
  return vec.map((x) => x / den);
}

export async function embedTexts(texts: string[]): Promise<number[][]> {
  if (!texts.length) return [];
  const out: number[][] = [];
  const chunk = 24;
  for (let i = 0; i < texts.length; i += chunk) {
    const slice = texts.slice(i, i + chunk);
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60_000);
    try {
      const res = await fetch(`${OLLAMA_URL}/api/embed`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: ctrl.signal,
        body: JSON.stringify({ model: EMBED_MODEL, input: slice }),
      });
      const data = (await res.json()) as {
        embeddings?: number[][];
        error?: string;
      };
      if (!res.ok || data.error || !data.embeddings?.length) {
        throw new Error(data.error || `embed ${res.status}`);
      }
      if (data.embeddings.length !== slice.length) {
        throw new Error(
          `embed count ${data.embeddings.length} != ${slice.length}`,
        );
      }
      for (const vec of data.embeddings) out.push(l2normalize(vec));
    } finally {
      clearTimeout(timer);
    }
  }
  return out;
}

export function cosine(a: number[], b: number[]): number {
  let s = 0;
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) s += a[i] * b[i];
  return s;
}

export async function runnerRamMb(): Promise<number> {
  try {
    const res = await fetch(`${OLLAMA_URL}/api/ps`);
    if (res.ok) {
      const data = (await res.json()) as {
        models?: { size?: number; name?: string }[];
      };
      const hit = data.models?.find((m) => m.name === activeModel) ?? data.models?.[0];
      if (hit?.size) return Math.round(hit.size / (1024 * 1024));
    }
  } catch {
    /* fall through */
  }
  return 0;
}

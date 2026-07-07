type PostJsonOptions = {
  signal?: AbortSignal;
};

type ErrorPayload = {
  error?: string;
  code?: string;
};

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

async function readPayload(response: Response) {
  const contentType = response.headers.get("content-type") ?? "";

  if (contentType.includes("application/json")) {
    try {
      return await response.json();
    } catch {
      return null;
    }
  }

  try {
    return await response.text();
  } catch {
    return null;
  }
}

export async function postJson<T>(
  url: string,
  body: unknown,
  options: PostJsonOptions = {},
): Promise<T> {
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
    signal: options.signal,
  });

  const payload = await readPayload(response);

  if (!response.ok) {
    if (payload && typeof payload === "object" && "error" in payload) {
      const parsed = payload as ErrorPayload;
      throw new ApiError(
        String(parsed.error ?? "Request failed."),
        response.status,
        parsed.code,
      );
    }

    if (typeof payload === "string" && payload.trim()) {
      throw new ApiError(payload, response.status);
    }

    throw new ApiError("Request failed.", response.status);
  }

  return payload as T;
}

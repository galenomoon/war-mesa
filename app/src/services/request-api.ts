const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? ''

export class ApiResponseError extends Error {
  readonly status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

type ApiRequestOptions = { method?: 'GET' | 'POST'; body?: unknown; token?: string }

export async function requestApi<ResponseBody>(path: string, options: ApiRequestOptions = {}) {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['content-type'] = 'application/json'
  if (options.token) headers.authorization = `Bearer ${options.token}`
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? 'GET',
    headers,
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) throw new ApiResponseError(payload.error ?? `O servidor respondeu ${response.status}.`, response.status)
  return payload as ResponseBody
}

export function isRejectedByServer(error: unknown) {
  return error instanceof ApiResponseError && error.status >= 400 && error.status < 500
}

export type Customer = { code: string; name: string };
export type Credentials = Customer & { key: string };
export type Receipt = {
  id: number; name: string; customer: string; items: string[];
  grams: number; rate: number; total: number; created: number;
};
export type History = { owner: Customer | null; receipts: Receipt[]; more: boolean };

export class OfficeError extends Error {
  constructor(message: string, public status: number) { super(message); }
}

export async function request<T>(path: string, body?: object): Promise<T> {
  const abort = new AbortController();
  const timer = window.setTimeout(() => abort.abort(), 18000);
  try {
    const res = await fetch('/api/' + path, {
      method: body ? 'POST' : 'GET', cache: 'no-store', credentials: 'same-origin',
      headers: { 'X-City-Client': '1', ...(body && { 'Content-Type': 'application/json' }) },
      body: body ? JSON.stringify(body) : undefined, signal: abort.signal,
    });
    if (!res.headers.get('Content-Type')?.includes('application/json')) throw new Error();
    const data = await res.json();
    if (!res.ok) throw new OfficeError(data.message || 'Запрос не выполнен.', res.status);
    return data as T;
  } catch (e) {
    if (e instanceof OfficeError) throw e;
    throw new OfficeError('Нет связи с сервером. Проверьте интернет и повторите попытку.', 0);
  } finally { clearTimeout(timer); }
}
export const message = (e: unknown) => e instanceof OfficeError ? e.message : 'Повторите попытку.';

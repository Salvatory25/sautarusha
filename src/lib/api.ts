let csrfTokenStore: string | null = null;

export function setCsrfToken(token: string | null) {
  csrfTokenStore = token;
}

export function getCsrfToken(): string | null {
  return csrfTokenStore;
}

export async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers = new Headers(options.headers || {});
  const isFormData = options.body instanceof FormData;
  if (!isFormData && !headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (csrfTokenStore && options.method && !['GET', 'HEAD', 'OPTIONS'].includes(options.method.toUpperCase())) {
    headers.set('X-CSRF-Token', csrfTokenStore);
  }

  const res = await fetch(path, {
    ...options,
    headers,
    credentials: 'include',
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export function formatTsh(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '—';
  return `TSh ${amount.toLocaleString('en-US')}`;
}

export function formatUsd(amount: number | null | undefined): string {
  if (amount === null || amount === undefined) return '—';
  return `USD ${amount.toLocaleString('en-US')}`;
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function levelLabel(level: string): string {
  switch (level) {
    case 'certificate':
      return 'Certificate';
    case 'diploma':
      return 'Diploma';
    case 'undergraduate':
      return 'Undergraduate Degree';
    case 'postgraduate':
      return 'Postgraduate';
    default:
      return level;
  }
}

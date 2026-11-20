/**
 * Strict XSS sanitization & magic-byte upload validation for SAUT Arusha CMS.
 */

const ALLOWED_TAGS = new Set([
  'p',
  'br',
  'hr',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'strong',
  'b',
  'em',
  'i',
  'blockquote',
  'a',
]);

export function sanitizeHtml(input: string): string {
  if (!input) return '';

  // Remove dangerous block elements completely including their contents
  let cleaned = input
    .replace(/<(script|style|iframe|object|embed|form|svg|math)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  // Filter every HTML tag against the strict allowlist
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)([^>]*)>/g, (match, rawTag: string, rawAttrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_TAGS.has(tag)) return '';
    if (match.startsWith('</')) return `</${tag}>`;

    if (tag === 'a') {
      const hrefMatch = rawAttrs.match(/href\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = (hrefMatch?.[1] || hrefMatch?.[2] || hrefMatch?.[3] || '').trim();
      const safeHref =
        href.startsWith('https://') ||
        href.startsWith('http://') ||
        href.startsWith('/') ||
        href.startsWith('mailto:') ||
        href.startsWith('tel:')
          ? href.replace(/"/g, '&quot;')
          : '#';
      const isExternal = safeHref.startsWith('http://') || safeHref.startsWith('https://');
      return isExternal
        ? `<a href="${safeHref}" target="_blank" rel="noopener noreferrer">`
        : `<a href="${safeHref}">`;
    }

    if (tag === 'br' || tag === 'hr') return `<${tag} />`;
    return `<${tag}>`;
  });

  return cleaned.trim();
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 110);
}

export interface MagicCheckResult {
  valid: boolean;
  detectedMime?: string;
  extension?: string;
}

/**
 * Validates file content using binary magic bytes rather than trusting client headers/extensions.
 */
export function validateFileMagicBytes(buffer: Buffer, allowedKinds: 'image' | 'document' | 'both' = 'both'): MagicCheckResult {
  if (buffer.length < 12) return { valid: false };

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    if (allowedKinds === 'document') return { valid: false };
    return { valid: true, detectedMime: 'image/png', extension: '.png' };
  }

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    if (allowedKinds === 'document') return { valid: false };
    return { valid: true, detectedMime: 'image/jpeg', extension: '.jpg' };
  }

  // WebP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    if (allowedKinds === 'document') return { valid: false };
    return { valid: true, detectedMime: 'image/webp', extension: '.webp' };
  }

  // PDF: %PDF-
  if (buffer.subarray(0, 5).toString('ascii') === '%PDF-') {
    if (allowedKinds === 'image') return { valid: false };
    return { valid: true, detectedMime: 'application/pdf', extension: '.pdf' };
  }

  return { valid: false };
}

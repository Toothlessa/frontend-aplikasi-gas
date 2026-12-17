export type PendingCategory = 'titip' | 'kirim' | 'lainnya';

export interface PendingClassifiable {
  type?: string | null;
  description?: string | null;
  catatan?: string | null;
}

export interface SplitPendingResult<T> {
  titip: T[];
  kirim: T[];
  lainnya: T[];
}

/**
 * Mengklasifikasikan item pending menjadi 'titip' | 'kirim' | 'lainnya'.
 * Catatan: Aturan berbasis teks bebas (description/catatan) ini bersifat sementara
 * dan akan diganti sepenuhnya oleh data penyerahan (fulfillment) terstruktur.
 */
export function classifyPending(item: PendingClassifiable | null | undefined): PendingCategory {
  if (!item) return 'lainnya';

  const explicitType = typeof item.type === 'string' ? item.type.trim().toUpperCase() : '';
  if (explicitType === 'TITIP') return 'titip';
  if (explicitType === 'KIRIM') return 'kirim';

  const rawText = item.description ?? item.catatan ?? '';
  const normalized = String(rawText).trim().toUpperCase();

  if (!normalized) return 'lainnya';
  if (normalized.startsWith('TITIP')) return 'titip';
  if (normalized.startsWith('KIRIM')) return 'kirim';

  return 'lainnya';
}

/**
 * Memecah daftar item pending menjadi { titip, kirim, lainnya } tanpa menghilangkan baris apa pun.
 */
export function splitPending<T extends PendingClassifiable>(items: T[]): SplitPendingResult<T> {
  const titip: T[] = [];
  const kirim: T[] = [];
  const lainnya: T[] = [];

  for (const item of items) {
    const category = classifyPending(item);
    if (category === 'titip') {
      titip.push(item);
    } else if (category === 'kirim') {
      kirim.push(item);
    } else {
      lainnya.push(item);
    }
  }

  return { titip, kirim, lainnya };
}

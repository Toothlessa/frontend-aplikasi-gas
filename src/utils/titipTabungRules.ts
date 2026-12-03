import type { TitipTabungFieldErrors, TitipTabungStatus } from '@/types';

export type TitipTabungAction =
  | 'detail'
  | 'ubah'
  | 'catat_pengambilan'
  | 'batalkan'
  | 'hapus';

export interface TitipTabungActionSubject {
  status: TitipTabungStatus | string;
  jumlah_diambil?: number;
}

const STATUS_CHIP_COLOR: Record<TitipTabungStatus, string> = {
  dititipkan: 'amber-darken-2',
  sebagian: 'light-blue-darken-1',
  selesai: 'teal-darken-1',
  dibatalkan: 'red-darken-1',
};

const STATUS_ICON: Record<TitipTabungStatus, string> = {
  dititipkan: 'mdi-package-variant',
  sebagian: 'mdi-progress-clock',
  selesai: 'mdi-check-circle-outline',
  dibatalkan: 'mdi-close-circle-outline',
};

const STATUS_DEFAULT_LABEL: Record<TitipTabungStatus, string> = {
  dititipkan: 'Dititipkan',
  sebagian: 'Diambil Sebagian',
  selesai: 'Selesai',
  dibatalkan: 'Dibatalkan',
};

export function getAllowedTitipTabungActions(item: TitipTabungActionSubject): TitipTabungAction[] {
  const jumlahDiambil = Number(item.jumlah_diambil ?? 0);

  switch (item.status) {
    case 'dititipkan': {
      const actions: TitipTabungAction[] = ['detail', 'ubah', 'catat_pengambilan'];
      if (jumlahDiambil === 0) {
        actions.push('batalkan', 'hapus');
      }
      return actions;
    }
    case 'sebagian':
      return ['detail', 'ubah', 'catat_pengambilan'];
    case 'selesai':
      return ['detail'];
    case 'dibatalkan':
      return ['detail', 'hapus'];
    default:
      return ['detail'];
  }
}

export function isTitipTabungActionAllowed(
  item: TitipTabungActionSubject,
  action: TitipTabungAction
): boolean {
  return getAllowedTitipTabungActions(item).includes(action);
}

export function getTitipTabungStatusColor(status: TitipTabungStatus | string): string {
  if (status in STATUS_CHIP_COLOR) {
    return STATUS_CHIP_COLOR[status as TitipTabungStatus];
  }
  return 'grey';
}

export function getTitipTabungStatusIcon(status: TitipTabungStatus | string): string {
  if (status in STATUS_ICON) {
    return STATUS_ICON[status as TitipTabungStatus];
  }
  return 'mdi-help-circle-outline';
}

export function getTitipTabungStatusLabel(
  status: TitipTabungStatus | string,
  statusLabel?: string
): string {
  if (statusLabel && statusLabel.trim() !== '') {
    return statusLabel;
  }
  if (status in STATUS_DEFAULT_LABEL) {
    return STATUS_DEFAULT_LABEL[status as TitipTabungStatus];
  }
  return status || '-';
}

/**
 * Memisahkan map errors 422 menjadi fieldErrors (untuk field input yang dikenal)
 * dan nonFieldErrors (kunci tanpa input seperti status, jumlah_diambil, pengambilan).
 */
export function splitValidationErrors(
  errors: TitipTabungFieldErrors | undefined,
  knownFields: readonly string[],
  fallbackMessage?: string
): {
  fieldErrors: TitipTabungFieldErrors;
  nonFieldErrors: string[];
} {
  const fieldErrors: TitipTabungFieldErrors = {};
  const nonFieldErrors: string[] = [];

  if (errors && typeof errors === 'object') {
    for (const [key, messages] of Object.entries(errors)) {
      if (!Array.isArray(messages) || messages.length === 0) continue;
      if (knownFields.includes(key)) {
        fieldErrors[key] = messages;
      } else {
        nonFieldErrors.push(...messages);
      }
    }
  }

  if (
    Object.keys(fieldErrors).length === 0 &&
    nonFieldErrors.length === 0 &&
    fallbackMessage
  ) {
    nonFieldErrors.push(fallbackMessage);
  }

  return { fieldErrors, nonFieldErrors };
}

/**
 * Mengisi jumlah pengambilan agar sama dengan sisa yang tersedia.
 */
export function fillAmbilSemuaSisa(sisa: number | undefined | null): number {
  const numericSisa = Number(sisa ?? 0);
  return numericSisa > 0 ? numericSisa : 0;
}

/**
 * Format YYYY-MM-DD (atau ISO string) ke dd/mm/yyyy
 */
export function formatTanggalDDMMYYYY(dateStr?: string | null): string {
  if (!dateStr) return '-';
  const datePart = dateStr.split('T')[0];
  const parts = datePart.split('-');
  if (parts.length === 3 && parts[0].length === 4) {
    return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
  }
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return dateStr;
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Mengembalikan tanggal hari ini berdasarkan waktu LOKAL (bukan UTC/toISOString) dalam format YYYY-MM-DD.
 */
export function getTodayYYYYMMDD(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

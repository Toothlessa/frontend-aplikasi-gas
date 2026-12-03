import { describe, it, expect, vi, beforeEach } from 'vitest';
import AxiosInstance from '@/api/AxiosInstance';
import { TitipTabungService, TitipTabungServiceError } from '@/services/TitipTabungService';
import { useTitipTabung } from '@/composables/useTitipTabung';
import type { TitipTabung } from '@/types';
import {
  fillAmbilSemuaSisa,
  formatTanggalDDMMYYYY,
  getAllowedTitipTabungActions,
  getTitipTabungStatusColor,
  getTitipTabungStatusIcon,
  getTitipTabungStatusLabel,
  getTodayYYYYMMDD,
  isTitipTabungActionAllowed,
  splitValidationErrors,
} from '@/utils/titipTabungRules';

vi.mock('@/api/AxiosInstance', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
    put: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe('titipTabungRules', () => {
  it('mengembalikan aksi untuk status dititipkan dengan jumlah_diambil = 0', () => {
    const item = { status: 'dititipkan', jumlah_diambil: 0 };
    expect(getAllowedTitipTabungActions(item)).toEqual([
      'detail',
      'ubah',
      'catat_pengambilan',
      'batalkan',
      'hapus',
    ]);
    expect(isTitipTabungActionAllowed(item, 'batalkan')).toBe(true);
    expect(isTitipTabungActionAllowed(item, 'hapus')).toBe(true);
    expect(isTitipTabungActionAllowed(item, 'catat_pengambilan')).toBe(true);
  });

  it('melarang batalkan dan hapus untuk dititipkan jika jumlah_diambil > 0', () => {
    const item = { status: 'dititipkan', jumlah_diambil: 5 };
    expect(getAllowedTitipTabungActions(item)).toEqual([
      'detail',
      'ubah',
      'catat_pengambilan',
    ]);
    expect(isTitipTabungActionAllowed(item, 'batalkan')).toBe(false);
    expect(isTitipTabungActionAllowed(item, 'hapus')).toBe(false);
  });

  it('mengembalikan aksi yang diizinkan untuk status sebagian', () => {
    const item = { status: 'sebagian', jumlah_diambil: 10 };
    expect(getAllowedTitipTabungActions(item)).toEqual([
      'detail',
      'ubah',
      'catat_pengambilan',
    ]);
    expect(isTitipTabungActionAllowed(item, 'ubah')).toBe(true);
    expect(isTitipTabungActionAllowed(item, 'catat_pengambilan')).toBe(true);
    expect(isTitipTabungActionAllowed(item, 'batalkan')).toBe(false);
    expect(isTitipTabungActionAllowed(item, 'hapus')).toBe(false);
  });

  it('mengembalikan aksi hanya detail untuk status selesai', () => {
    const item = { status: 'selesai', jumlah_diambil: 40 };
    expect(getAllowedTitipTabungActions(item)).toEqual(['detail']);
    expect(isTitipTabungActionAllowed(item, 'ubah')).toBe(false);
    expect(isTitipTabungActionAllowed(item, 'catat_pengambilan')).toBe(false);
    expect(isTitipTabungActionAllowed(item, 'hapus')).toBe(false);
  });

  it('mengembalikan aksi detail dan hapus untuk status dibatalkan', () => {
    const item = { status: 'dibatalkan', jumlah_diambil: 0 };
    expect(getAllowedTitipTabungActions(item)).toEqual(['detail', 'hapus']);
    expect(isTitipTabungActionAllowed(item, 'hapus')).toBe(true);
    expect(isTitipTabungActionAllowed(item, 'ubah')).toBe(false);
    expect(isTitipTabungActionAllowed(item, 'catat_pengambilan')).toBe(false);
  });

  it('memetakan warna chip, ikon, dan label untuk semua status baru', () => {
    expect(getTitipTabungStatusColor('dititipkan')).toBe('amber-darken-2');
    expect(getTitipTabungStatusColor('sebagian')).toBe('light-blue-darken-1');
    expect(getTitipTabungStatusColor('selesai')).toBe('teal-darken-1');
    expect(getTitipTabungStatusColor('dibatalkan')).toBe('red-darken-1');

    expect(getTitipTabungStatusIcon('dititipkan')).toBe('mdi-package-variant');
    expect(getTitipTabungStatusIcon('sebagian')).toBe('mdi-progress-clock');
    expect(getTitipTabungStatusIcon('selesai')).toBe('mdi-check-circle-outline');
    expect(getTitipTabungStatusIcon('dibatalkan')).toBe('mdi-close-circle-outline');

    expect(getTitipTabungStatusLabel('dititipkan')).toBe('Dititipkan');
    expect(getTitipTabungStatusLabel('sebagian')).toBe('Diambil Sebagian');
    expect(getTitipTabungStatusLabel('selesai')).toBe('Selesai');
    expect(getTitipTabungStatusLabel('dibatalkan')).toBe('Dibatalkan');
  });

  it('getTodayYYYYMMDD menggunakan komponen tanggal lokal bukan toISOString', () => {
    // 2026-12-03 pukul 01:00 lokal -> memastikan menggunakan tanggal lokal (getFullYear, getMonth, getDate)
    const fakeLocalMorning = new Date(2026, 11, 3, 1, 0, 0);
    expect(getTodayYYYYMMDD(fakeLocalMorning)).toBe('2026-12-03');
  });

  it('memformat tanggal YYYY-MM-DD ke dd/mm/yyyy', () => {
    expect(formatTanggalDDMMYYYY('2026-12-03')).toBe('03/12/2026');
    expect(formatTanggalDDMMYYYY('2026-12-03T10:20:00Z')).toBe('03/12/2026');
    expect(formatTanggalDDMMYYYY(null)).toBe('-');
  });

  it('memisahkan error field dan error non-field dengan benar', () => {
    const errors = {
      jumlah: ['Jumlah melebihi sisa.'],
      status: ['Status tidak valid untuk aksi ini.'],
      pengambilan: ['Pengambilan sudah di-void.'],
    };

    const result = splitValidationErrors(
      errors,
      ['jumlah', 'tanggal_ambil', 'catatan'],
      'Data tidak valid'
    );

    expect(result.fieldErrors).toEqual({
      jumlah: ['Jumlah melebihi sisa.'],
    });
    expect(result.nonFieldErrors).toEqual([
      'Status tidak valid untuk aksi ini.',
      'Pengambilan sudah di-void.',
    ]);
  });

  it('menggunakan fallbackMessage jika errors kosong pada splitValidationErrors', () => {
    const result = splitValidationErrors(undefined, ['jumlah'], 'Pelanggaran aturan bisnis');
    expect(result.fieldErrors).toEqual({});
    expect(result.nonFieldErrors).toEqual(['Pelanggaran aturan bisnis']);
  });

  it('fillAmbilSemuaSisa dan onFillSemuaSisa mengisi jumlah sama dengan sisa', () => {
    expect(fillAmbilSemuaSisa(15)).toBe(15);
    expect(fillAmbilSemuaSisa(0)).toBe(0);

    const { openPengambilanDialog, onFillSemuaSisa, pengambilanForm } = useTitipTabung();
    const sampleItem: TitipTabung = {
      id: 1,
      customer_id: 2,
      item_id: 3,
      jumlah: 40,
      jumlah_diambil: 15,
      sisa: 25,
      tanggal_titip: '2026-12-01',
      status: 'sebagian',
      biaya: 0,
      catatan: null,
    };

    openPengambilanDialog(sampleItem);
    expect(pengambilanForm.jumlah).toBe(1);

    onFillSemuaSisa();
    expect(pengambilanForm.jumlah).toBe(25);
  });
});

describe('TitipTabungService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('memanggil GET /titip-tabung dengan query params yang bersih', async () => {
    vi.mocked(AxiosInstance.get).mockResolvedValueOnce({
      data: {
        data: [],
        meta: { current_page: 2, last_page: 3, per_page: 15, total: 35 },
      },
    });

    const result = await TitipTabungService.list({
      page: 2,
      per_page: 15,
      status: 'sebagian',
      tanggal_dari: '2026-12-01',
      tanggal_sampai: '',
      search: ' Budi ',
    });

    expect(AxiosInstance.get).toHaveBeenCalledWith('/titip-tabung', {
      params: {
        page: 2,
        per_page: 15,
        status: 'sebagian',
        tanggal_dari: '2026-12-01',
        search: 'Budi',
      },
    });
    expect(result.meta.total).toBe(35);
  });

  it('memanggil GET /titip-tabung/ringkasan dengan total_sisa dan total_jumlah', async () => {
    vi.mocked(AxiosInstance.get).mockResolvedValueOnce({
      data: {
        data: [
          {
            item_id: 1,
            item_name: 'Gas 3kg',
            total_jumlah: 40,
            total_sisa: 25,
            total_transaksi: 3,
          },
        ],
      },
    });

    const result = await TitipTabungService.ringkasan();
    expect(AxiosInstance.get).toHaveBeenCalledWith('/titip-tabung/ringkasan');
    expect(result[0].total_sisa).toBe(25);
    expect(result[0].total_jumlah).toBe(40);
  });

  it('memanggil POST /titip-tabung/{id}/pengambilan untuk catatPengambilan', async () => {
    const payload = {
      jumlah: 5,
      tanggal_ambil: '2026-12-03',
      catatan: 'Ambil tahap 1',
    };
    vi.mocked(AxiosInstance.post).mockResolvedValueOnce({
      data: { data: { id: 10, jumlah: 40, jumlah_diambil: 5, sisa: 35, status: 'sebagian' } },
    });

    const res = await TitipTabungService.catatPengambilan(10, payload);
    expect(AxiosInstance.post).toHaveBeenCalledWith('/titip-tabung/10/pengambilan', payload);
    expect(res.status).toBe('sebagian');
  });

  it('memanggil POST /titip-tabung/{id}/pengambilan/{pengambilanId}/void untuk voidPengambilan', async () => {
    vi.mocked(AxiosInstance.post).mockResolvedValueOnce({
      data: { data: { id: 10, jumlah: 40, jumlah_diambil: 0, sisa: 40, status: 'dititipkan' } },
    });

    const res = await TitipTabungService.voidPengambilan(10, 99, 'Salah input jumlah');
    expect(AxiosInstance.post).toHaveBeenCalledWith(
      '/titip-tabung/10/pengambilan/99/void',
      { alasan: 'Salah input jumlah' }
    );
    expect(res.status).toBe('dititipkan');
  });

  it('memanggil POST /titip-tabung/{id}/batalkan tanpa body untuk batalkan', async () => {
    vi.mocked(AxiosInstance.post).mockResolvedValueOnce({
      data: { data: { id: 10, status: 'dibatalkan' } },
    });

    const res = await TitipTabungService.batalkan(10);
    expect(AxiosInstance.post).toHaveBeenCalledWith('/titip-tabung/10/batalkan');
    expect(res.status).toBe('dibatalkan');
  });

  it('memanggil DELETE /titip-tabung/{id} dan mengembalikan message response', async () => {
    vi.mocked(AxiosInstance.delete).mockResolvedValueOnce({
      data: { message: 'Data titip tabung berhasil dihapus.', data: true },
    });

    const res = await TitipTabungService.hapus(10);
    expect(AxiosInstance.delete).toHaveBeenCalledWith('/titip-tabung/10');
    expect(res.message).toBe('Data titip tabung berhasil dihapus.');
  });

  it('mempertahankan kunci non-field dalam errors pada error 422', async () => {
    vi.mocked(AxiosInstance.post).mockRejectedValueOnce({
      response: {
        status: 422,
        data: {
          message: 'Pengambilan melebihi sisa.',
          errors: {
            jumlah_diambil: ['Total pengambilan melebihi jumlah titip.'],
            status: ['Status sudah selesai.'],
          },
        },
      },
    });

    try {
      await TitipTabungService.catatPengambilan(10, { jumlah: 99 });
      expect.unreachable('Seharusnya melempar error 422');
    } catch (err) {
      expect(err).toBeInstanceOf(TitipTabungServiceError);
      const serviceErr = err as TitipTabungServiceError;
      expect(serviceErr.status).toBe(422);
      expect(serviceErr.errors?.jumlah_diambil).toEqual([
        'Total pengambilan melebihi jumlah titip.',
      ]);
      expect(serviceErr.errors?.status).toEqual(['Status sudah selesai.']);
    }
  });
});

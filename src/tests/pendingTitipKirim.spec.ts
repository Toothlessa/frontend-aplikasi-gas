import { describe, expect, it } from 'vitest';
import { classifyPending, splitPending } from '@/utils/pendingTitipKirim';

describe('classifyPending', () => {
  it('mengklasifikasikan TITIP dan KIRIM dengan huruf besar/kecil dan spasi di awal', () => {
    expect(classifyPending({ description: 'TITIP BLM BAYAR' })).toBe('titip');
    expect(classifyPending({ description: 'titip sdh bayar' })).toBe('titip');
    expect(classifyPending({ description: '   TiTiP di teras' })).toBe('titip');

    expect(classifyPending({ description: 'KIRIM BLM BAYAR' })).toBe('kirim');
    expect(classifyPending({ description: 'kirim sdh bayar' })).toBe('kirim');
    expect(classifyPending({ description: '  kirim sore' })).toBe('kirim');
  });

  it('mengklasifikasikan type eksplisit jika tersedia', () => {
    expect(classifyPending({ type: 'TITIP', description: 'teks bebas' })).toBe('titip');
    expect(classifyPending({ type: 'KIRIM', description: 'teks bebas' })).toBe('kirim');
  });

  it('mengembalikan lainnya untuk null, kosong, atau teks lain', () => {
    expect(classifyPending(null)).toBe('lainnya');
    expect(classifyPending(undefined)).toBe('lainnya');
    expect(classifyPending({ description: null })).toBe('lainnya');
    expect(classifyPending({ description: '' })).toBe('lainnya');
    expect(classifyPending({ description: '   ' })).toBe('lainnya');
    expect(classifyPending({ description: 'PISAH' })).toBe('lainnya');
    expect(classifyPending({ description: 'DONE' })).toBe('lainnya');
  });
});

describe('splitPending', () => {
  it('memecah item menjadi titip, kirim, dan lainnya dengan jumlah total baris tetap sama', () => {
    const items = [
      { id: 1, description: 'TITIP BLM BAYAR' },
      { id: 2, description: '  kirim sdh bayar' },
      { id: 3, description: 'titip 2 tabung' },
      { id: 4, description: null },
      { id: 5, description: '' },
      { id: 6, description: 'UANG KURANG' },
      { id: 7, type: 'KIRIM', description: 'catatan bebas' },
    ];

    const result = splitPending(items);

    expect(result.titip.map((i) => i.id)).toEqual([1, 3]);
    expect(result.kirim.map((i) => i.id)).toEqual([2, 7]);
    expect(result.lainnya.map((i) => i.id)).toEqual([4, 5, 6]);

    const totalAfter = result.titip.length + result.kirim.length + result.lainnya.length;
    expect(totalAfter).toBe(items.length);
  });
});

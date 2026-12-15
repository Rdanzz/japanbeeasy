import minna1CsvText from './minna_no_nihongo_1_kotoba.csv?raw';
import {
  parseVocabularyCSV,
  groupVocabularyByBookAndChapter,
} from '../utils/csvParser.js';

export const minna1Book = {
  id: 'minna-1',
  title: 'Minna no Nihongo I',
  japaneseTitle: 'みんなの日本語 初級 I',
  level: 'Beginner Level',
  chapterRange: [1, 25],
  description:
    'Fondasi kosakata dan ungkapan dasar bahasa Jepang untuk pemula, mencakup Bab 1 hingga Bab 25.',
  chapters: Array.from({ length: 25 }, (_, index) => {
    const chapter = index + 1;
    const topics = {
      1: 'Perkenalan & Profesi',
      2: 'Benda di Sekitar',
      3: 'Tempat & Lokasi',
      4: 'Waktu & Aktivitas Harian',
      5: 'Transportasi & Perjalanan',
      6: 'Makanan & Minuman',
      7: 'Memberi & Menerima',
      8: 'Kata Sifat & Kesan',
      9: 'Hobi & Kemampuan',
      10: 'Keberadaan Benda & Orang',
      11: 'Jumlah & Durasi',
      12: 'Musim & Cuaca',
      13: 'Keinginan & Tujuan',
      14: 'Bentuk Te & Permintaan',
      15: 'Izin & Larangan',
      16: 'Urutan Kegiatan',
      17: 'Kewajiban & Larangan',
      18: 'Bentuk Kamus & Hobi',
      19: 'Pengalaman (Bentuk Ta)',
      20: 'Bahasa Informal',
      21: 'Pendapat & Kutipan',
      22: 'Modifikasi Kata Benda',
      23: 'Kondisi & Arah Jalan',
      24: 'Bantuan & Pertolongan',
      25: 'Pengandaian',
    };

    return {
      chapter,
      title: `Bab ${chapter}`,
      topic: topics[chapter],
    };
  }),
};

const parsedMinna1 = parseVocabularyCSV(minna1CsvText).filter(
  (item) => item.book === 'minna-1'
);

export const minna1ByChapter =
  groupVocabularyByBookAndChapter(parsedMinna1)['minna-1'] || {};

export const minna1Vocabulary = parsedMinna1;

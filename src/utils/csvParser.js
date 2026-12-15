export function parseCSV(csvText) {
  if (typeof csvText !== 'string' || !csvText.trim()) return [];

  const cleanText = csvText.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < cleanText.length; i += 1) {
    const ch = cleanText[i];
    const next = cleanText[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        field += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r' && next === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
      i += 1;
    } else if (ch === '\n' || ch === '\r') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows.filter((r) => r.some((cell) => cell.trim() !== ''));
}

export function parseVocabularyCSV(csvText) {
  const rows = parseCSV(csvText);
  if (rows.length < 2) return [];

  const [headerRow, ...dataRows] = rows;
  const headers = headerRow.map((h) => h.trim());
  const colIndex = Object.fromEntries(headers.map((h, idx) => [h, idx]));

  const requiredCols = [
    'id',
    'book',
    'chapter',
    'japanese',
    'hiragana',
    'romaji',
    'meaning',
    'category',
  ];
  const hasAllCols = requiredCols.every((col) => col in colIndex);
  if (!hasAllCols) return [];

  const seenIds = new Set();
  const seenKeys = new Set();
  const items = [];

  for (const cols of dataRows) {
    const id = (cols[colIndex.id] || '').trim();
    const book = (cols[colIndex.book] || '').trim();
    const chapter = Number((cols[colIndex.chapter] || '').trim());
    const japanese = (cols[colIndex.japanese] || '').trim();
    const hiragana = (cols[colIndex.hiragana] || '').trim();
    const romaji = (cols[colIndex.romaji] || '').trim();
    const meaning = (cols[colIndex.meaning] || '').trim();
    const category = (cols[colIndex.category] || '').trim();

    if (!id || !book || !Number.isFinite(chapter) || !japanese || !meaning) {
      continue;
    }

    const dedupeKey = `${book}:${chapter}:${japanese}:${hiragana}:${meaning}`;
    if (seenIds.has(id) || seenKeys.has(dedupeKey)) {
      continue;
    }

    seenIds.add(id);
    seenKeys.add(dedupeKey);

    items.push({
      id,
      book,
      chapter,
      japanese,
      hiragana,
      romaji,
      meaning,
      category,
    });
  }

  return items;
}

export function groupVocabularyByBookAndChapter(items) {
  const grouped = {};
  for (const item of items) {
    if (!grouped[item.book]) {
      grouped[item.book] = {};
    }
    if (!grouped[item.book][item.chapter]) {
      grouped[item.book][item.chapter] = [];
    }
    grouped[item.book][item.chapter].push(item);
  }
  return grouped;
}

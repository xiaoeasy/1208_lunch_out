/*
 * xlsx-export.js — 純 JavaScript 產生真正的 .xlsx（Office Open XML）檔案
 * 不需任何外部函式庫 / CDN，可在 file:// 離線環境使用。
 *
 * 做法：自行組出 OOXML 各部件（[Content_Types].xml、_rels/.rels、xl/workbook.xml、
 * xl/_rels/workbook.xml.rels、xl/styles.xml、xl/worksheets/sheetN.xml），
 * 再以 ZIP「STORE（不壓縮）」方式打包（含 CRC32、UTF-8 檔名旗標）成 Blob。
 *
 * API：
 *   XlsxExport.build(spec)            -> Uint8Array（xlsx 檔案位元組）
 *   XlsxExport.toBlob(spec)           -> Blob
 *   XlsxExport.download(filename, spec)
 *
 * spec = {
 *   sheets: [{
 *     name: '工作表名稱',
 *     cols: [8, 14, ...],               // 欄寬（字元數），可省略
 *     rows: [ [cell, cell, ...], ... ], // cell 見下方
 *     merges: ['A1:F1'],                // 合併儲存格，可省略
 *     rowHeights: { 1: 28 }             // 列高（1-based 列號 -> pt），可省略
 *   }]
 * }
 * cell 可為：
 *   字串 -> 文字（inline string）；數字 -> 數值；null/undefined -> 空白
 *   物件 { v: 值, s: 樣式名稱或索引, f: 公式(不含=) }
 *
 * 內建樣式名稱（STYLE）：
 *   'default','title','subtitle','header','text','center','number',
 *   'totalLabel','totalNumber','totalText'
 */
(function (global) {
  'use strict';

  /* ---------------- UTF-8 ---------------- */
  function utf8(str) {
    str = String(str);
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(str);
    var bin = unescape(encodeURIComponent(str));
    var out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }

  /* ---------------- CRC32 ---------------- */
  var CRC_TABLE = (function () {
    var t = new Array(256);
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t[n] = c >>> 0;
    }
    return t;
  })();

  function crc32(bytes) {
    var crc = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) {
      crc = CRC_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
  }

  /* ---------------- ZIP (STORE) ---------------- */
  function dosDateTime(d) {
    var year = d.getFullYear();
    if (year < 1980) year = 1980;
    var time = (d.getHours() << 11) | (d.getMinutes() << 5) | Math.floor(d.getSeconds() / 2);
    var date = ((year - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    return { time: time & 0xFFFF, date: date & 0xFFFF };
  }

  /** files: [{ name: 'path/in/zip', data: Uint8Array }] -> Uint8Array */
  function zipStore(files) {
    var now = dosDateTime(new Date());
    var FLAG_UTF8 = 0x0800;
    var locals = [];
    var centrals = [];
    var offset = 0;

    files.forEach(function (f) {
      var nameBytes = utf8(f.name);
      var data = f.data;
      var crc = crc32(data);
      var size = data.length;

      // Local file header (30 bytes + name)
      var lh = new Uint8Array(30 + nameBytes.length);
      var lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);          // version needed
      lv.setUint16(6, FLAG_UTF8, true);   // general purpose flag (UTF-8 names)
      lv.setUint16(8, 0, true);           // method: STORE
      lv.setUint16(10, now.time, true);
      lv.setUint16(12, now.date, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);       // compressed size
      lv.setUint32(22, size, true);       // uncompressed size
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);          // extra length
      lh.set(nameBytes, 30);

      // Central directory header (46 bytes + name)
      var ch = new Uint8Array(46 + nameBytes.length);
      var cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);          // version made by
      cv.setUint16(6, 20, true);          // version needed
      cv.setUint16(8, FLAG_UTF8, true);
      cv.setUint16(10, 0, true);          // STORE
      cv.setUint16(12, now.time, true);
      cv.setUint16(14, now.date, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);          // extra
      cv.setUint16(32, 0, true);          // comment
      cv.setUint16(34, 0, true);          // disk number start
      cv.setUint16(36, 0, true);          // internal attrs
      cv.setUint32(38, 0, true);          // external attrs
      cv.setUint32(42, offset, true);     // local header offset
      ch.set(nameBytes, 46);

      locals.push(lh, data);
      centrals.push(ch);
      offset += lh.length + size;
    });

    var cdSize = 0;
    centrals.forEach(function (c) { cdSize += c.length; });

    var eocd = new Uint8Array(22);
    var ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, files.length, true);
    ev.setUint16(10, files.length, true);
    ev.setUint32(12, cdSize, true);
    ev.setUint32(16, offset, true);       // central directory offset
    ev.setUint16(20, 0, true);

    var parts = locals.concat(centrals, [eocd]);
    var total = 0;
    parts.forEach(function (p) { total += p.length; });
    var out = new Uint8Array(total);
    var pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  /* ---------------- XML helpers ---------------- */
  function xmlEscape(s) {
    return String(s)
      // 移除 XML 1.0 不允許的控制字元
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function colName(idx) { // 0 -> A
    var s = '';
    idx += 1;
    while (idx > 0) {
      var m = (idx - 1) % 26;
      s = String.fromCharCode(65 + m) + s;
      idx = Math.floor((idx - 1) / 26);
    }
    return s;
  }

  // 工作表名稱：最多 31 字，不可含 : \ / ? * [ ]，且首尾不可為單引號
  function safeSheetName(name, i) {
    var n = String(name || ('Sheet' + (i + 1)))
      .replace(/[:\\\/\?\*\[\]]/g, ' ')
      .replace(/^'+|'+$/g, '')
      .trim()
      .slice(0, 31);
    return n || ('Sheet' + (i + 1));
  }

  /* ---------------- Styles ---------------- */
  // cellXfs 索引對應
  var STYLE = {
    'default': 0,
    'title': 1,
    'header': 2,
    'text': 3,
    'center': 4,
    'number': 5,
    'totalLabel': 6,
    'totalNumber': 7,
    'subtitle': 8,
    'totalText': 9
  };

  var FONT = '<name val="Microsoft JhengHei"/><family val="2"/><charset val="136"/>';
  var STYLES_XML =
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<numFmts count="1"><numFmt numFmtId="164" formatCode="&quot;$&quot;#,##0"/></numFmts>' +
      '<fonts count="4">' +
        '<font><sz val="11"/>' + FONT + '</font>' +                       // 0 一般
        '<font><b/><sz val="11"/>' + FONT + '</font>' +                   // 1 粗體
        '<font><b/><sz val="16"/>' + FONT + '</font>' +                   // 2 標題
        '<font><sz val="10"/><color rgb="FF555555"/>' + FONT + '</font>' + // 3 副標
      '</fonts>' +
      '<fills count="4">' +
        '<fill><patternFill patternType="none"/></fill>' +
        '<fill><patternFill patternType="gray125"/></fill>' +
        '<fill><patternFill patternType="solid"><fgColor rgb="FFD9E2F3"/><bgColor indexed="64"/></patternFill></fill>' + // 2 表頭
        '<fill><patternFill patternType="solid"><fgColor rgb="FFFFF2CC"/><bgColor indexed="64"/></patternFill></fill>' + // 3 合計
      '</fills>' +
      '<borders count="2">' +
        '<border><left/><right/><top/><bottom/><diagonal/></border>' +
        '<border>' +
          '<left style="thin"><color auto="1"/></left>' +
          '<right style="thin"><color auto="1"/></right>' +
          '<top style="thin"><color auto="1"/></top>' +
          '<bottom style="thin"><color auto="1"/></bottom>' +
          '<diagonal/>' +
        '</border>' +
      '</borders>' +
      '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
      '<cellXfs count="10">' +
        // 0 default
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
        // 1 title
        '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
        // 2 header
        '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
        // 3 text
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>' +
        // 4 center text
        '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
        // 5 number (金額)
        '<xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
        // 6 total label
        '<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
        // 7 total number
        '<xf numFmtId="164" fontId="1" fillId="3" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="right" vertical="center"/></xf>' +
        // 8 subtitle
        '<xf numFmtId="0" fontId="3" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
        // 9 total text (center)
        '<xf numFmtId="0" fontId="1" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center"/></xf>' +
      '</cellXfs>' +
      '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
    '</styleSheet>';

  function styleIndex(s) {
    if (s == null) return 0;
    if (typeof s === 'number') return s;
    return STYLE.hasOwnProperty(s) ? STYLE[s] : 0;
  }

  /* ---------------- Sheet ---------------- */
  function sheetXml(sheet, sheetIdx) {
    var rows = sheet.rows || [];
    var maxCol = 0;
    rows.forEach(function (r) { if (r && r.length > maxCol) maxCol = r.length; });
    if (sheet.cols && sheet.cols.length > maxCol) maxCol = sheet.cols.length;
    var dim = 'A1' + (rows.length && maxCol ? ':' + colName(maxCol - 1) + rows.length : '');

    var x = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' +
      '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>' +
      '<dimension ref="' + dim + '"/>' +
      '<sheetViews><sheetView' + (sheetIdx === 0 ? ' tabSelected="1"' : '') + ' workbookViewId="0"/></sheetViews>' +
      '<sheetFormatPr defaultRowHeight="18"/>';

    if (sheet.cols && sheet.cols.length) {
      x += '<cols>';
      sheet.cols.forEach(function (w, i) {
        if (w) x += '<col min="' + (i + 1) + '" max="' + (i + 1) + '" width="' + Number(w) + '" customWidth="1"/>';
      });
      x += '</cols>';
    }

    x += '<sheetData>';
    rows.forEach(function (row, ri) {
      var rn = ri + 1;
      var h = sheet.rowHeights && sheet.rowHeights[rn];
      x += '<row r="' + rn + '"' + (h ? ' ht="' + Number(h) + '" customHeight="1"' : '') + '>';
      (row || []).forEach(function (cell, ci) {
        if (cell === undefined || cell === null) return;
        var ref = colName(ci) + rn;
        var v = cell, s = 0, f = null;
        if (typeof cell === 'object') { v = cell.v; s = styleIndex(cell.s); f = cell.f || null; }
        var sAttr = s ? ' s="' + s + '"' : '';
        if (f) {
          x += '<c r="' + ref + '"' + sAttr + '><f>' + xmlEscape(f) + '</f>' +
               (typeof v === 'number' && isFinite(v) ? '<v>' + v + '</v>' : '') + '</c>';
        } else if (typeof v === 'number' && isFinite(v)) {
          x += '<c r="' + ref + '"' + sAttr + '><v>' + v + '</v></c>';
        } else if (v === undefined || v === null || v === '') {
          x += '<c r="' + ref + '"' + sAttr + '/>';
        } else {
          x += '<c r="' + ref + '"' + sAttr + ' t="inlineStr"><is><t xml:space="preserve">' +
               xmlEscape(v) + '</t></is></c>';
        }
      });
      x += '</row>';
    });
    x += '</sheetData>';

    if (sheet.merges && sheet.merges.length) {
      x += '<mergeCells count="' + sheet.merges.length + '">';
      sheet.merges.forEach(function (m) { x += '<mergeCell ref="' + xmlEscape(m) + '"/>'; });
      x += '</mergeCells>';
    }

    x += '<printOptions horizontalCentered="1"/>' +
         '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>' +
         '<pageSetup paperSize="9" orientation="portrait" fitToWidth="1" fitToHeight="0"/>' +
         '</worksheet>';
    return x;
  }

  /* ---------------- Workbook ---------------- */
  function build(spec) {
    var sheets = (spec && spec.sheets && spec.sheets.length) ? spec.sheets : [{ name: 'Sheet1', rows: [] }];
    var XML_HEAD = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

    var contentTypes = XML_HEAD +
      '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
      sheets.map(function (s, i) {
        return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>';
      }).join('') +
      '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/>' +
      '</Types>';

    var rootRels = XML_HEAD +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
      '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>' +
      '<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties" Target="docProps/app.xml"/>' +
      '</Relationships>';

    var usedNames = {};
    var names = sheets.map(function (s, i) {
      var n = safeSheetName(s.name, i), base = n, k = 2;
      while (usedNames[n.toLowerCase()]) { n = base.slice(0, 28) + '(' + (k++) + ')'; }
      usedNames[n.toLowerCase()] = true;
      return n;
    });

    var workbook = XML_HEAD +
      '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" ' +
      'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
      '<bookViews><workbookView/></bookViews>' +
      '<sheets>' +
      names.map(function (n, i) {
        return '<sheet name="' + xmlEscape(n) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>';
      }).join('') +
      '</sheets></workbook>';

    var wbRels = XML_HEAD +
      '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      sheets.map(function (s, i) {
        return '<Relationship Id="rId' + (i + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>';
      }).join('') +
      '<Relationship Id="rId' + (sheets.length + 1) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '</Relationships>';

    var iso = new Date().toISOString().replace(/\.\d{3}Z$/, 'Z');
    var core = XML_HEAD +
      '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
      'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" ' +
      'xmlns:dcmitype="http://purl.org/dc/dcmitype/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
      '<dc:title>' + xmlEscape((spec && spec.title) || names[0]) + '</dc:title>' +
      '<dc:creator>聚餐點餐系統</dc:creator>' +
      '<dcterms:created xsi:type="dcterms:W3CDTF">' + iso + '</dcterms:created>' +
      '<dcterms:modified xsi:type="dcterms:W3CDTF">' + iso + '</dcterms:modified>' +
      '</cp:coreProperties>';

    var app = XML_HEAD +
      '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties" ' +
      'xmlns:vt="http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes">' +
      '<Application>Microsoft Excel</Application></Properties>';

    var files = [
      { name: '[Content_Types].xml', data: utf8(contentTypes) },
      { name: '_rels/.rels', data: utf8(rootRels) },
      { name: 'docProps/core.xml', data: utf8(core) },
      { name: 'docProps/app.xml', data: utf8(app) },
      { name: 'xl/workbook.xml', data: utf8(workbook) },
      { name: 'xl/_rels/workbook.xml.rels', data: utf8(wbRels) },
      { name: 'xl/styles.xml', data: utf8(STYLES_XML) }
    ];
    sheets.forEach(function (s, i) {
      files.push({ name: 'xl/worksheets/sheet' + (i + 1) + '.xml', data: utf8(sheetXml(s, i)) });
    });

    return zipStore(files);
  }

  var MIME = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

  function toBlob(spec) {
    return new Blob([build(spec)], { type: MIME });
  }

  function download(filename, spec) {
    var blob = toBlob(spec);
    filename = filename || 'export.xlsx';
    if (window.navigator && window.navigator.msSaveOrOpenBlob) { // 舊版 Edge / IE
      window.navigator.msSaveOrOpenBlob(blob, filename);
      return blob;
    }
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 1000);
    return blob;
  }

  global.XlsxExport = {
    build: build,
    toBlob: toBlob,
    download: download,
    STYLE: STYLE,
    // 供測試用
    _crc32: crc32,
    _utf8: utf8,
    _zipStore: zipStore,
    _xmlEscape: xmlEscape,
    _colName: colName
  };
})(typeof window !== 'undefined' ? window : this);

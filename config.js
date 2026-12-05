/* 員工聚餐 12/08 — 雲端同步設定（Google 試算表 + Google Apps Script）
 *
 * 使用說明：
 * 1. 依「雲端同步部署說明.md」部署 google_apps_script/Code.gs 為網頁應用程式。
 * 2. 將產生的 Web App URL（https://script.google.com/macros/s/.../exec）貼到下方 apiUrl 引號內。
 * 3. 若 apiUrl 留空，系統會自動以單機模式（localStorage）運作。
 */
window.ORDER_CONFIG = {
  apiUrl: 'https://script.google.com/macros/s/AKfycbyLy6T7XmoCQ1J9fqHdNrxqQF8ZlBtod0Nw6tFMw3Zs5Qa9KZhr3c_kNFOBRqKMPNri/exec',
  pollIntervalMs: 5000
};

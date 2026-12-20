/**
 * 樣式檔在測試裡的替身：CSS Modules 的 class 名稱直接回傳 key
 */
module.exports = new Proxy({}, {
    get: (_target, key) => (key === '__esModule' ? false : key),
});

// ============================================================================
// data/i18n-dict-v13.js — Bản dịch đợt 11b (sửa lỗi nhãn liên kết bị văng xa do né nhãn ghi đè)
// Nạp SAU data/i18n-dict-v12.js. Khóa = chuỗi tiếng Việt gốc; đủ 9 ngôn ngữ: en, lo, th, km, zh, fr, de, pt, es.
// ============================================================================
(function () {
  const V13 = {
    "↺ Nhãn về đường": { "en": "↺ Label to line", "lo": "↺ ປ້າຍກັບເສັ້ນ", "th": "↺ ป้ายกลับสู่เส้น", "km": "↺ ស្លាកត្រឡប់ទៅបន្ទាត់", "zh": "↺ 标签回连线", "fr": "↺ Étiquette sur la ligne", "de": "↺ Beschriftung zur Linie", "pt": "↺ Rótulo na linha", "es": "↺ Etiqueta a la línea" },
    "Đặt nhãn về đúng điểm giữa đường liên kết": { "en": "Place the label back at the link's midpoint", "lo": "ວາງປ້າຍກັບໄປຈຸດກາງການເຊື່ອມໂຍງ", "th": "วางป้ายกลับที่จุดกลางของลิงก์", "km": "ដាក់ស្លាកត្រឡប់ទៅចំណុចកណ្តាលនៃតំណ", "zh": "将标签放回链接中点", "fr": "Replacer l'étiquette au milieu du lien", "de": "Beschriftung zur Linienmitte zurücksetzen", "pt": "Recolocar o rótulo no ponto médio da ligação", "es": "Restablecer la etiqueta al punto medio del enlace" },
    "Đặt lại nhãn liên kết": { "en": "Reset link labels", "lo": "ຕັ້ງປ້າຍການເຊື່ອມໂຍງຄືນ", "th": "รีเซ็ตป้ายลิงก์", "km": "កំណត់ស្លាកតំណឡើងវិញ", "zh": "重置链接标签", "fr": "Réinitialiser les étiquettes de lien", "de": "Verbindungsbeschriftungen zurücksetzen", "pt": "Redefinir rótulos de ligação", "es": "Restablecer etiquetas de enlace" },
    "Đưa mọi nhãn liên kết về đúng điểm giữa đường dây của nó": { "en": "Return every link label to its line's midpoint", "lo": "ນຳທຸກປ້າຍການເຊື່ອມໂຍງກັບໄປຈຸດກາງເສັ້ນຂອງມັນ", "th": "นำป้ายลิงก์ทุกป้ายกลับไปยังจุดกลางเส้นของมัน", "km": "នាំស្លាកតំណទាំងអស់ត្រឡប់ទៅចំណុចកណ្តាលបន្ទាត់របស់វា", "zh": "将每个链接标签返回到其连线中点", "fr": "Ramener chaque étiquette de lien au milieu de sa ligne", "de": "Jede Verbindungsbeschriftung zur Linienmitte zurücksetzen", "pt": "Retornar todos os rótulos ao ponto médio de suas linhas", "es": "Devolver cada etiqueta de enlace al punto medio de su línea" },
    "Đã đặt nhãn về đường liên kết.": { "en": "Label returned to the link line.", "lo": "ນຳປ້າຍກັບເສັ້ນການເຊື່ອມໂຍງແລ້ວ.", "th": "นำป้ายกลับสู่เส้นลิงก์แล้ว", "km": "បាននាំស្លាកត្រឡប់ទៅបន្ទាត់តំណ។", "zh": "标签已返回链接线。", "fr": "Étiquette ramenée sur la ligne du lien.", "de": "Beschriftung zur Verbindungslinie zurückgesetzt.", "pt": "Rótulo retornado à linha de ligação.", "es": "Etiqueta devuelta a la línea del enlace." },
    "Đã đặt lại toàn bộ nhãn liên kết về đường dây.": { "en": "All link labels reset onto their lines.", "lo": "ຕັ້ງປ້າຍການເຊື່ອມໂຍງທັງໝົດຄືນໃສ່ເສັ້ນແລ້ວ.", "th": "รีเซ็ตป้ายลิงก์ทั้งหมดกลับสู่เส้นแล้ว", "km": "បានកំណត់ស្លាកតំណទាំងអស់ឡើងវិញទៅបន្ទាត់។", "zh": "已将所有链接标签重置到连线上。", "fr": "Toutes les étiquettes de lien ont été ramenées sur leurs lignes.", "de": "Alle Verbindungsbeschriftungen auf ihre Linien zurückgesetzt.", "pt": "Todos os rótulos foram redefinidos nas linhas.", "es": "Todas las etiquetas de enlace restablecidas en sus líneas." }
  };
  const dict = window.MLAS_I18N_DICT = window.MLAS_I18N_DICT || {};
  Object.keys(V13).forEach(k => { dict[k] = Object.assign({}, V13[k], dict[k] || {}); });
})();

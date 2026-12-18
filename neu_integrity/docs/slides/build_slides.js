// Bộ slide NEU-AIP 10 trang (16:9), số liệu đọc từ kết quả pipeline:
//   python docs/slides/slide_data.py            -> docs/slides/slide_data.json
//   outputs/tables/evaluation_new_class*.csv     (neu-aip evaluate new-class)
// Chạy (từ thư mục neu_integrity): npm i pptxgenjs && node docs/slides/build_slides.js
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
// Ghi màu theme vào tệp (tuỳ chọn): đặt PPTX_SKILL_DIR tới thư mục có scripts/apply_theme.js.
let applyTheme = async () => console.warn("Bỏ qua applyTheme: màu dùng bảng mặc định của Office.");
if (process.env.PPTX_SKILL_DIR) ({ applyTheme } = require(path.join(process.env.PPTX_SKILL_DIR, "scripts/apply_theme.js")));

const ROOT = path.resolve(__dirname, "../..");
const D = JSON.parse(fs.readFileSync(path.join(__dirname, "slide_data.json"), "utf8"));
const csv = f => {
  const [h, ...rows] = fs.readFileSync(path.join(ROOT, "outputs/tables", f), "utf8")
    .replace(/^\uFEFF/, "").trim().split("\n").map(l => l.split(","));
  return rows.map(r => Object.fromEntries(h.map((k, i) => [k, isNaN(+r[i]) ? r[i] : +r[i]])));
};
const SUM = Object.fromEntries(csv("evaluation_new_class_summary.csv").map(r => [r.bo_phat_hien, r]));
const BY = csv("evaluation_new_class.csv");
const sys = SUM.he_thong_v2, z = SUM.z_score_ngay_tho, old = SUM.he_thong_v2_nguong_cu;
const vi = (v, d = 2) => v.toFixed(d).replace(".", ",");
const pct = (v, d = 0) => vi(100 * v, d) + "%";
const num = v => v.toLocaleString("de-DE");          // 38.342
const at = (kind, det) => BY.find(r => r.kich_ban === kind && r.cuong_do === 1 && r.bo_phat_hien === det);

const THEME = {
  name: "NEU-AIP", headFontFace: "Cambria", bodyFontFace: "Calibri",
  colors: { dk1: "1B2726", lt1: "FFFFFF", dk2: "1F4E4A", lt2: "EEF4F3",
    accent1: "1A7A6C", accent2: "9AA0A6", accent3: "C08A12", accent4: "C0392B",
    accent5: "3A7BBF", accent6: "5F6672", hlink: "1A7A6C", folHlink: "5F6672" },
};
const HEX = THEME.colors;

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13,33 x 7,5 in
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = "NEU-AIP — FIT Innovation 2026";
  const C = pres.SchemeColor;

  pres.defineSlideMaster({
    title: "TITLE_DARK", background: { color: C.text2 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 1.7, w: 11.73, h: 1.3,
        fontSize: 60, bold: true, color: C.background1, align: "left", valign: "bottom" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 3.1, w: 11.73, h: 1.0,
        fontSize: 24, color: C.background2, align: "left", valign: "top" }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "TITLE_ONLY", background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.3, w: 12.13, h: 0.85,
        fontSize: 30, bold: true, color: C.text2, align: "center", valign: "middle" }, text: "" } },
      { text: { text: "FIT Innovation 2026 · NEU-AIP", options: { x: 0.6, y: 7.02, w: 6, h: 0.3,
        fontSize: 10, color: C.accent6, isTextBox: true, margin: 0 } } },
    ],
    slideNumber: { x: 12.23, y: 7.02, w: 0.5, h: 0.3, fontSize: 10, color: C.accent6, align: "right" },
  });

  let section = "";
  const S = (master = "TITLE_ONLY") => pres.addSlide({ masterName: master, sectionTitle: section });
  const sec = t => { section = t; pres.addSection({ title: t }); };
  const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, ...o });
  const card = (s, x, y, w, h, name, fill = C.background2) => s.addShape(pres.shapes.ROUNDED_RECTANGLE,
    { x, y, w, h, rectRadius: 0.1, fill: { color: fill }, line: { type: "none" }, objectName: name });
  const dot = (s, x, y, label, d = 0.56, fill = C.accent1) => {
    s.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color: fill }, line: { type: "none" } });
    T(s, label, { x, y, w: d, h: d, fontSize: d > 0.5 ? 20 : 15, bold: true, color: C.background1,
      align: "center", valign: "middle", fontFace: "Cambria" });
  };
  const stat = (s, x, y, w, v, l, size = 40) => {
    T(s, v, { x, y, w, h: size / 55, fontSize: size, bold: true, color: C.accent3, fontFace: "Cambria" });
    T(s, l, { x, y: y + size / 55 + 0.02, w, h: 0.5, fontSize: 14, color: C.text1 });
  };
  const chartText = { titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt",
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt",
    dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt", catGridLine: { style: "none" } };

  // ============================================================ 1. Tiêu đề
  sec("Mở đầu");
  let s = S("TITLE_DARK");
  s.addText("NEU-AIP", { placeholder: "title" });
  s.addText("Nền tảng Liêm chính học thuật & Năng lực thực chất cho Smart Campus NEU", { placeholder: "body" });
  T(s, [{ text: "Phát hiện điểm bất thường ", options: { color: C.background1 } },
        { text: "ngay khi giảng viên nộp điểm", options: { color: C.accent3, bold: true } }],
    { x: 0.8, y: 4.3, w: 11.73, h: 0.6, fontSize: 26, fontFace: "Cambria" });
  const du = D.du_lieu;
  T(s, `${num(du.tong_luot_diem)} lượt điểm · ${num(du.so_sinh_vien)} sinh viên · ${du.so_lop_hoc_phan} lớp học phần · ${du.so_mon} môn · ${du.nam_hoc.length} năm học`,
    { x: 0.8, y: 5.4, w: 11.73, h: 0.4, fontSize: 16, color: C.background2 });
  T(s, "FIT Innovation 2026", { x: 0.8, y: 6.6, w: 8, h: 0.35, fontSize: 14, color: C.accent2 });

  // ============================================================ 2. Bài toán
  s = S();
  s.addText("Lớp có điểm TB 9,2: sinh viên giỏi hay chấm dễ?", { placeholder: "title" });
  [["Lớp quy tụ sinh viên giỏi", "Chính đáng — không được phạt", C.accent1],
   ["Lớp chấm dễ / đề dễ", "Lạm phát điểm — cần rà soát", C.accent4]].forEach(([h, d, col], i) => {
    const x = 0.6 + i * 3.35;
    card(s, x, 1.45, 3.1, 2.2, `nguyen-nhan-${i + 1}`);
    dot(s, x + 0.25, 1.7, i ? "b" : "a", 0.56, col);
    T(s, h, { x: x + 0.25, y: 2.45, w: 2.6, h: 0.5, fontSize: 18, bold: true, color: C.text2 });
    T(s, d, { x: x + 0.25, y: 2.95, w: 2.6, h: 0.5, fontSize: 15, color: col, bold: true });
  });
  T(s, [{ text: "Z-score của điểm TB lớp không phân biệt được (a) và (b).", options: { bold: true, breakLine: true } },
        { text: "NEU-AIP so điểm của lớp với điểm mà chính các sinh viên đó đạt được ở những môn khác, và với các lớp cũ của cùng môn.", options: {} }],
    { x: 0.6, y: 3.95, w: 6.45, h: 1.3, fontSize: 16, color: C.text1, paraSpaceAfter: 6 });
  T(s, "Đề bài: phát hiện “sự bất tương quan giữa điểm học phần với năng lực nền tảng của sinh viên trong lớp”.",
    { x: 0.6, y: 5.5, w: 6.45, h: 0.8, fontSize: 14, italic: true, color: C.accent6 });
  s.addChart(pres.charts.LINE, [
    { name: "Điểm TB gốc", labels: D.nam.labels.map(l => l.slice(0, 4)), values: D.nam.goc },
    { name: "Sau khử lạm phát (liên khoá)", labels: D.nam.labels.map(l => l.slice(0, 4)), values: D.nam.hieu_chinh },
  ], { x: 7.4, y: 1.4, w: 5.33, h: 4.4, chartColors: [HEX.accent2, HEX.accent1], lineSize: 3, lineDataSymbolSize: 7,
    showTitle: true, title: "Điểm TB toàn khoa theo năm học", ...chartText, catAxisLabelFontSize: 12,
    valAxisMinVal: 6.5, valAxisMaxVal: 8.5, valAxisLabelFontSize: 12, valAxisLabelColor: HEX.accent6,
    valAxisLabelFormatCode: "0.0", valGridLine: { color: "E3E6EA", size: 0.5 },
    showLegend: true, legendPos: "b", legendFontSize: 12, legendFontFace: "+mn-lt", objectName: "bieu-do-nam" });
  stat(s, 7.5, 5.95, 5.2, `${vi(D.nam.goc[0])} → ${vi(D.nam.goc.at(-1))}`, "điểm TB 2019 → 2025: phần lớn là lạm phát, không phải SV giỏi hơn", 28);
  s.addNotes("Mở bằng câu hỏi: hai lớp cùng điểm 9,2 có thể vì hai lý do trái ngược. Mọi thứ phía sau dựa trên việc tách hai lý do này.");

  // ============================================================ 3. Mô hình lõi
  sec("Mô hình");
  s = S();
  s.addText("Lõi dùng chung: tách năng lực sinh viên khỏi độ dễ của lớp", { placeholder: "title" });
  card(s, 0.6, 1.45, 7.6, 1.25, "cong-thuc-1");
  T(s, "Điểm(SV, lớp) = mặt bằng + năng lực SV θ + độ dễ lớp δ + nhiễu",
    { x: 0.85, y: 1.45, w: 7.2, h: 1.25, fontSize: 20, bold: true, color: C.text2, valign: "middle", fontFace: "Cambria" });
  T(s, "↓", { x: 0.6, y: 2.75, w: 7.6, h: 0.45, fontSize: 24, color: C.accent1, align: "center" });
  card(s, 0.6, 3.25, 7.6, 1.25, "cong-thuc-2");
  T(s, [{ text: "δ = xu thế năm + học kỳ + độ khó của môn + ", options: { color: C.text2 } },
        { text: "r (độ dễ bất thường)", options: { color: C.accent4 } }],
    { x: 0.85, y: 3.25, w: 7.2, h: 1.25, fontSize: 20, bold: true, valign: "middle", fontFace: "Cambria" });
  T(s, "Chỉ r mới là tín hiệu bất thường — đúng khuyến nghị của BTC: so sánh với chính môn đó qua các năm.",
    { x: 0.6, y: 4.65, w: 7.6, h: 0.6, fontSize: 15, color: C.text1 });
  [["1", "Phát hiện lớp bất thường"], ["2", "Hiệu chỉnh điểm"], ["3", "Năng lực thực chất (TCI)"]].forEach(([n, t], i) => {
    const x = 0.6 + i * 2.6;
    dot(s, x, 5.55, n, 0.5);
    T(s, t, { x: x + 0.6, y: 5.5, w: 1.9, h: 0.6, fontSize: 14, bold: true, color: C.text2, valign: "middle" });
  });
  const mh = D.mo_hinh;
  stat(s, 8.9, 1.45, 3.8, vi(mh.r_binh_phuong, 3), "R² — mô hình giải thích 57% biến thiên điểm");
  stat(s, 8.9, 3.0, 3.8, `${vi(mh.lambda_sinh_vien_em)} / ${vi(mh.lambda_lop_em)}`, "hệ số co ngót SV / lớp ước lượng bằng EM, không đặt tay");
  stat(s, 8.9, 4.55, 3.8, "O(n)", "backfitting mỗi vòng, bền với ngoại lai (Huber)");
  s.addNotes("Mô hình hiệu ứng chéo cùng họ Achievement Index (Johnson 1997) và Many-Facet Rasch. Cả ba giải pháp dựa trên cùng một mô hình.");

  // ============================================================ 4. Giải pháp 1
  sec("Giải pháp 1 & Chấm lớp mới");
  s = S();
  s.addText("Giải pháp 1: sáu tiêu chí, mỗi kết luận có bằng chứng", { placeholder: "title" });
  const crit = [["Lệch mức điểm", "so với kỳ vọng của môn + năng lực SV"], ["Độ phân tán σ", "σ bị nén → cho điểm đồng loạt"],
    ["Tỷ lệ A / trượt", "vượt ngưỡng 60% của đề bài"], ["Bất tương quan năng lực", "điểm không theo năng lực SV"],
    ["Hình dạng phân phối", "dồn trần / sàn, ít giá trị điểm"], ["Quá trình vs thi", "điểm GV tự chấm lệch điểm thi"]];
  crit.forEach(([h, d], i) => {
    const x = 0.6 + (i % 2) * 3.55, y = 1.45 + Math.floor(i / 2) * 1.5;
    card(s, x, y, 3.35, 1.3, `tieu-chi-${i + 1}`);
    dot(s, x + 0.2, y + 0.4, String(i + 1), 0.5);
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
          { text: d, options: { fontSize: 13, color: C.text1 } }],
      { x: x + 0.85, y: y + 0.1, w: 2.4, h: 1.1, valign: "middle" });
  });
  T(s, "Một tiêu chí vượt giới hạn kiểm soát |z| ≥ 3,09 (Shewhart) là đủ để rà soát · null Monte Carlo có điều chỉnh rủi ro",
    { x: 0.6, y: 6.0, w: 6.9, h: 0.7, fontSize: 13, italic: true, color: C.accent6 });
  const g1 = D.gp1;
  stat(s, 8.0, 1.45, 4.7, `${g1.so_lop_gan_co} / ${g1.so_lop_cham_diem} lớp`, `gắn cờ (${vi(g1.ty_le_gan_co_pct, 1)}%) · ${g1.so_lop_critical} ưu tiên rà soát — bản 1.0: 28 lớp`);
  const lb = g1.phan_bo_nhan;
  s.addChart(pres.charts.BAR, [{ name: "Số lớp", labels: ["Lạm phát điểm", "Phân phối bất thường", "Chấm quá chặt"],
    values: [lb.HIGH_INFLATION, lb.SUSPICIOUS_DISTRIBUTION, lb.UNUSUALLY_STEEP] }], {
    x: 8.0, y: 2.75, w: 4.73, h: 1.9, barDir: "bar", barGapWidthPct: 50, chartColors: [HEX.accent1],
    showLegend: false, showValue: true, dataLabelPosition: "outEnd", dataLabelFontSize: 14, dataLabelFontBold: true,
    valAxisHidden: true, valAxisMinVal: 0, valGridLine: { style: "none" }, ...chartText,
    catAxisOrientation: "maxMin", objectName: "bieu-do-nhan" });
  card(s, 8.0, 4.85, 4.73, 1.85, "vi-du-L0170");
  T(s, [{ text: "L0170 · M057 · 50 SV", options: { bold: true, fontSize: 15, color: C.text2, breakLine: true } },
        { text: "σ = 0,21 (kỳ vọng 0,92), 100% điểm A (kỳ vọng 48%), 96% điểm ≥ 9,5; nguồn lệch: cả điểm quá trình và điểm thi", options: { fontSize: 13, color: C.text1 } }],
    { x: 8.2, y: 4.95, w: 4.35, h: 1.65, valign: "top", paraSpaceAfter: 4 });
  s.addNotes("Mỗi lớp bị gắn cờ có chuỗi bằng chứng truy ngược được về số liệu gốc. Số lớp gắn cờ chỉ bằng một nửa bản 1.0 vì p-value đã được hiệu chỉnh phân tán quá mức.");

  // ============================================================ 5. Chấm lớp mới
  s = S();
  s.addText("★ Chấm lớp mới: cảnh báo trước khi điểm được công bố", { placeholder: "title" });
  [["Giảng viên nộp bảng điểm", "Hệ thống đào tạo gọi POST /api/v1/classes/score"],
   ["Mô hình đã hiệu chuẩn chấm", "So với mặt bằng của chính môn và năng lực từng SV ở các môn khác · ~0,3 giây/lớp"],
   ["Kết quả trước khi công bố", "Kết luận, bằng chứng từng tiêu chí, điểm đề xuất — điểm gốc không bị ghi đè"]].forEach(([h, d], i) => {
    const y = 1.45 + i * 1.42;
    card(s, 0.6, y, 4.35, 1.2, `buoc-${i + 1}`);
    dot(s, 0.8, y + 0.32, String(i + 1));
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
          { text: d, options: { fontSize: 14, color: C.text1 } }],
      { x: 1.55, y: y + 0.1, w: 3.25, h: 1.0, valign: "middle" });
  });
  const ih = 7.43 * 1238 / 2266;
  s.addImage({ path: path.join(__dirname, "demo_cham_lop_moi.png"), x: 5.3, y: 1.45, w: 7.43, h: ih,
    altText: "Dashboard tab Chấm lớp mới: lớp bị cấy cho điểm đồng loạt bị gắn cờ" });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.3, y: 1.45, w: 7.43, h: ih, fill: { type: "none" }, line: { color: HEX.accent2, width: 0.75 } });
  T(s, "Demo: lớp 76 SV bị cấy “cho điểm đồng loạt” (+1 điểm, nén σ) → gắn cờ HIGH_INFLATION kèm bằng chứng, trong 0,3 giây",
    { x: 5.3, y: 5.6, w: 7.43, h: 0.45, fontSize: 12, italic: true, color: C.accent6 });
  T(s, [{ text: "Từ rà soát hồi tố ", options: { color: C.text1 } },
        { text: "→ kiểm soát ngay tại thời điểm nộp điểm", options: { color: C.accent3, bold: true } }],
    { x: 0.6, y: 6.2, w: 12.13, h: 0.55, fontSize: 20, fontFace: "Cambria" });
  s.addNotes("Tính năng giá trị nhất. Lớp mới không tham gia ước lượng mô hình. Demo trực tiếp ở tab ★ Chấm lớp mới trên dashboard.");

  // ============================================================ 6. Đánh giá
  s = S();
  s.addText("Đánh giá khách quan: cấy bất thường vào lớp mới", { placeholder: "title" });
  [`Rút 120 lớp khỏi dữ liệu\n(4 lần · ${sys.so_lop_moi_goc} lớp mới)`, "Học + hiệu chuẩn mô hình\ntrên phần còn lại",
   "Cấy 5 kiểu bất thường × 3 cường độ\n(đáp án biết trước)", "Chấm như lớp mới nộp điểm\nqua /classes/score"].forEach((t, i) => {
    const x = 0.6 + i * 3.1;
    card(s, x, 1.35, 2.75, 0.95, `quy-trinh-${i + 1}`, i === 3 ? C.accent1 : C.background2);
    T(s, t, { x: x + 0.1, y: 1.35, w: 2.55, h: 0.95, fontSize: 14, align: "center", valign: "middle",
      color: i === 3 ? C.background1 : C.text2, bold: i === 3 });
    if (i < 3) T(s, "→", { x: x + 2.75, y: 1.35, w: 0.35, h: 0.95, fontSize: 20, align: "center", valign: "middle", color: C.accent1 });
  });
  s.addChart(pres.charts.BAR, [{ name: "Bắt được", labels: ["NEU-AIP", "Z-score (đề bài gợi ý)"],
    values: [sys.recall_cung_bao_nham, z.recall_cung_bao_nham] }], {
    x: 0.6, y: 2.65, w: 6.3, h: 4.15, barDir: "col", barGapWidthPct: 70, chartColors: [HEX.accent1, HEX.accent2],
    showLegend: false, showTitle: true, title: "Lớp bất thường bắt được — cùng tỷ lệ báo nhầm 2%", ...chartText,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", dataLabelFontSize: 20, dataLabelFontBold: true,
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.45, valGridLine: { style: "none" }, objectName: "bieu-do-recall" });
  [[`${vi(sys.recall_cung_bao_nham / z.recall_cung_bao_nham, 1)}×`, "lớp bất thường bắt được nhiều hơn z-score ở cùng mức báo nhầm"],
   [`${pct(sys.ty_le_gan_co_lop_moi_goc, 1)} vs ${pct(z.ty_le_gan_co_lop_moi_goc, 1)}`, "lớp mới nguyên bản bị gắn cờ nhầm (NEU-AIP vs z-score)"],
   [`${vi(sys.auc)} vs ${vi(z.auc)}`, "AUC: xếp hạng lớp bị cấy trên lớp nguyên bản"]].forEach(([v, l], i) => stat(s, 7.4, 2.75 + i * 1.35, 5.33, v, l));
  s.addNotes("Không có nhãn gian lận thật nên đánh giá bằng cấy bất thường có đáp án. Lớp bị cấy được tách hẳn khỏi dữ liệu học mô hình, đúng như lớp mới nộp điểm. So sánh ở cùng tỷ lệ báo nhầm 2% để công bằng.");

  // ============================================================ 7. Theo kịch bản
  s = S();
  s.addText("Mạnh ở đâu, giới hạn ở đâu — theo từng kiểu bất thường", { placeholder: "title" });
  const kinds = [["lenient_compress", "Cho điểm đồng loạt"], ["decouple", "Xáo trộn điểm"],
    ["level_down", "Chấm quá chặt (−1)"], ["level_up", "Chấm dễ (+1)"], ["process_inflation", "Nâng điểm quá trình"]];
  s.addChart(pres.charts.BAR, [
    { name: "NEU-AIP", labels: kinds.map(k => k[1]), values: kinds.map(k => at(k[0], "he_thong_v2").recall_cung_bao_nham) },
    { name: "Z-score", labels: kinds.map(k => k[1]), values: kinds.map(k => at(k[0], "z_score_ngay_tho").recall_cung_bao_nham) },
  ], { x: 0.6, y: 1.35, w: 6.9, h: 5.45, barDir: "bar", barGapWidthPct: 45, catAxisOrientation: "maxMin",
    chartColors: [HEX.accent1, HEX.accent2], showLegend: true, legendPos: "b", legendFontSize: 14, legendFontFace: "+mn-lt",
    legendColor: HEX.dk1, showTitle: true, title: "Tỷ lệ bắt được ở cùng mức báo nhầm 2% (cường độ m = 1)", ...chartText,
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", dataLabelFontSize: 12,
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.85, valGridLine: { style: "none" }, objectName: "bieu-do-kich-ban" });
  [["Cải tiến nhờ chính đánh giá này", `Ngưỡng một tiêu chí đặt đúng giới hạn kiểm soát Shewhart |z| = 3,09: bắt được ở ngưỡng gắn cờ ${pct(old.recall)} → ${pct(sys.recall)}; báo nhầm ${pct(old.ty_le_gan_co_lop_moi_goc, 1)} → ${pct(sys.ty_le_gan_co_lop_moi_goc, 1)}.`],
   ["Vì sao vượt z-score", "Z-score chỉ nhìn điểm TB: mù với nén σ, xáo trộn điểm; và báo nhầm lớp có nhiều SV giỏi."],
   ["Giới hạn nói thẳng", "Dịch cả lớp ±0,5 điểm nằm trong dao động bình thường giữa các lớp cùng môn (τ ≈ 0,43): không phương pháp nào tách được (AUC ≈ 0,53–0,61)."]].forEach(([h, d], i) => {
    const y = 1.35 + i * 1.85;
    card(s, 7.85, y, 4.88, 1.65, `the-${i + 1}`);
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: i === 2 ? C.accent4 : C.text2, breakLine: true } },
          { text: d, options: { fontSize: 15, color: C.text1 } }],
      { x: 8.05, y: y + 0.12, w: 4.5, h: 1.42, valign: "top", paraSpaceAfter: 4 });
  });
  s.addNotes("Cho điểm đồng loạt và xáo trộn điểm là hai kiểu z-score gần như không thấy. Benchmark này đã phát hiện ngưỡng cũ quá bảo thủ (phải tới |z| ≈ 3,8) và đã sửa.");

  // ============================================================ 8. Giải pháp 2
  sec("Giải pháp 2 & 3");
  s = S();
  s.addText("Giải pháp 2: hiệu chỉnh có cổng tin cậy, không ghi đè điểm gốc", { placeholder: "title" });
  [["Tầng 1 — mức", "Trừ đúng phần độ dễ bất thường r, không trừ độ khó chính đáng của môn"],
   ["Tầng 2 — độ phân tán", "Giãn lại lớp bị nén σ về mức thường thấy của chính môn đó"],
   ["Cổng tin cậy γ", "γ = 0 khi Anomaly Score ≤ 0,40 → lớp bình thường không bị chạm tới"]].forEach(([h, d], i) => {
    const y = 1.45 + i * 1.3;
    card(s, 0.6, y, 6.0, 1.1, `tang-${i + 1}`);
    dot(s, 0.8, y + 0.28, String(i + 1), 0.54);
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
          { text: d, options: { fontSize: 14, color: C.text1 } }], { x: 1.55, y: y + 0.08, w: 4.9, h: 0.95, valign: "middle" });
  });
  const kc = D.gp2.kiem_chung_tinh_chat;
  T(s, [{ text: "Bảo đảm, kiểm chứng trên dữ liệu thật mỗi lần chạy", options: { bold: true, color: C.text2, breakLine: true } },
        { text: "✓ Điểm luôn trong [0; 10]", options: { color: C.accent1, breakLine: true } },
        { text: `✓ ${kc.so_cap_bi_dao_thu_tu} cặp đảo thứ hạng trong lớp, trên ${kc.so_lop_kiem_thu_thu_hang} lớp`, options: { color: C.accent1, breakLine: true } },
        { text: `✓ ${num(kc.so_luot_lop_sach)} lượt điểm ở lớp bình thường giữ nguyên`, options: { color: C.accent1 } }],
    { x: 0.6, y: 5.4, w: 6.0, h: 1.4, fontSize: 14, paraSpaceAfter: 2 });
  card(s, 7.1, 1.45, 5.63, 5.05, "vi-du-hieu-chinh");
  T(s, "Ví dụ L0170 — trước → sau (shadow grade)", { x: 7.35, y: 1.6, w: 5.2, h: 0.45, fontSize: 16, bold: true, color: C.text2 });
  const L = D.l0170;
  [[`${vi(L.tb[0])} → ${vi(L.tb[1])}`, "điểm TB lớp"], [`${vi(L.sd[0])} → ${vi(L.sd[1])}`, "độ lệch chuẩn σ"],
   [`${pct(L.a[0])} → ${pct(L.a[1])}`, "tỷ lệ điểm A"]].forEach(([v, l], i) => stat(s, 7.35, 2.2 + i * 1.3, 5.1, v, l, 34));
  T(s, `Toàn khoa: ${D.gp2.so_lop_hieu_chinh} lớp được hiệu chỉnh, ${num(D.gp2.luot_diem_thay_doi)} lượt điểm (${vi(D.gp2.ty_le_luot_thay_doi_pct)}%)`,
    { x: 7.35, y: 6.0, w: 5.2, h: 0.4, fontSize: 13, italic: true, color: C.accent6 });
  s.addNotes("Theo lưu ý của BTC, hiệu chỉnh là công cụ phân tích vĩ mô để Khoa tham khảo: hệ thống xuất điểm song song, không ghi đè điểm gốc. Không dùng z-score thuần vì sẽ phạt lớp giỏi thật và nổ phương sai khi σ → 0.");

  // ============================================================ 9. Giải pháp 3
  s = S();
  s.addText("Giải pháp 3: năng lực thực chất và công bằng giữa các khoá", { placeholder: "title" });
  s.addChart(pres.charts.LINE, [
    { name: "GPA danh nghĩa", labels: D.khoa.labels, values: D.khoa.gpa },
    { name: "TCI liên khoá", labels: D.khoa.labels, values: D.khoa.tci },
  ], { x: 0.6, y: 1.35, w: 7.3, h: 5.4, chartColors: [HEX.accent2, HEX.accent1], lineSize: 3, lineDataSymbolSize: 8,
    showTitle: true, title: "GPA trung bình theo khoá tuyển sinh (thang 4)", ...chartText,
    valAxisMinVal: 2.4, valAxisMaxVal: 3.6, valAxisLabelFontSize: 12, valAxisLabelColor: HEX.accent6, valAxisLabelFormatCode: "0.0",
    valGridLine: { color: "E3E6EA", size: 0.5 }, showLegend: true, legendPos: "b", legendFontSize: 14, legendFontFace: "+mn-lt",
    objectName: "bieu-do-khoa" });
  stat(s, 8.4, 1.45, 4.33, `${vi(D.khoa.chenh_gpa)} → ${vi(D.khoa.chenh_tci)}`, "chênh lệch giữa khoá cao nhất và thấp nhất sau khử lạm phát");
  const mn = D.muc.nominal_band, mt = D.muc.tci_band;
  stat(s, 8.4, 2.95, 4.33, `${vi(mn.Advanced, 1)}% → ${vi(mt.Advanced, 1)}%`, "sinh viên Advanced: bớt “giỏi do chấm dễ”");
  stat(s, 8.4, 4.45, 4.33, `${vi(mn["At-Risk"], 1)}% → ${vi(mt["At-Risk"], 1)}%`, "sinh viên At-Risk: cảnh báo học vụ sớm hơn");
  T(s, "Mỗi SV có TCI, khoảng tin cậy 95%, xác suất từng mức và báo cáo chẩn đoán học phần nào gây chênh lệch.",
    { x: 8.4, y: 5.85, w: 4.33, h: 0.9, fontSize: 13, italic: true, color: C.accent6 });
  s.addNotes("TCI = trung bình có trọng số tín chỉ × độ tin cậy của học phần × độ gần thời gian. Không co ngót TCI về trung bình để không che mất SV At-Risk ít môn.");

  // ============================================================ 10. Tích hợp
  sec("Tích hợp");
  s = S();
  s.addText("Sẵn sàng tích hợp Smart Campus", { placeholder: "title" });
  const eps = [["POST /classes/score", "★ chấm lớp mới khi giảng viên nộp điểm", true],
    ["POST /classify · /classify/batch", "nhận điểm → trả TCI và xếp loại (yêu cầu đề bài)"],
    ["GET /anomalies · /adjustment-plan", "danh sách lớp nghi vấn, kế hoạch hiệu chỉnh để Khoa duyệt"],
    ["GET /students/{id}", "báo cáo chẩn đoán từng sinh viên (Explainable AI)"],
    ["GET /data-quality · /model", "chất lượng dữ liệu, thẻ mô hình"]];
  eps.forEach(([e, d, hi], i) => {
    const y = 1.45 + i * 0.98;
    card(s, 0.6, y, 6.6, 0.82, `api-${i + 1}`, hi ? C.accent1 : C.background2);
    T(s, [{ text: e, options: { bold: true, fontSize: 15, fontFace: "Courier New", color: hi ? C.background1 : C.text2, breakLine: true } },
          { text: d, options: { fontSize: 13, color: hi ? C.background1 : C.text1 } }],
      { x: 0.85, y: y + 0.06, w: 6.2, h: 0.7, valign: "middle" });
  });
  const hdr = o => ({ text: o, options: { bold: true, color: HEX.lt1, fill: { color: HEX.dk2 }, fontSize: 14 } });
  const rows = [[hdr("Lượt điểm"), hdr("Toàn pipeline"), hdr("Bộ nhớ đỉnh")],
    ...D.quy_mo.map(r => [num(Math.round(r.so_dong / 1000) * 1000), `${Math.round(r.giay)} giây`, `${vi(r.bo_nho_dinh_mb / 1024, 1)} GB`])
      .map(r => r.map(t => ({ text: t, options: { fontSize: 14, color: HEX.dk1 } })))];
  T(s, "Quy mô lớn (dữ liệu tổng hợp cùng cấu trúc)", { x: 7.7, y: 1.45, w: 5.03, h: 0.4, fontSize: 16, bold: true, color: C.text2 });
  s.addTable(rows, { x: 7.7, y: 1.95, w: 5.03, colW: [1.8, 1.65, 1.58], rowH: 0.42, border: { type: "solid", color: "E3E6EA", pt: 0.75 }, align: "left", valign: "middle" });
  stat(s, 7.7, 3.95, 5.03, "< 0,1 giây", "API khởi động (nạp mô hình đã hiệu chuẩn, không tính lại)", 32);
  stat(s, 7.7, 5.2, 5.03, "100 kiểm thử", "mọi số liệu tái lập bằng một lệnh: neu-aip run", 32);
  s.addNotes("Pipeline O(n): 1 triệu lượt điểm khoảng 5 phút. API dùng đúng hàm của pipeline (một nguồn sự thật). Dữ liệu chạy hoàn toàn cục bộ, không gửi ra ngoài.");

  const out = path.join(__dirname, "NEU_AIP_v3.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();

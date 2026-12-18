// 3 slide "Chấm lớp mới" để chèn vào deck NEU_AIP_v2.
// Số liệu đọc trực tiếp từ outputs/tables/evaluation_new_class*.csv (neu-aip evaluate new-class).
// Chạy: npm i pptxgenjs && node docs/slides/build_slides.js   (từ thư mục neu_integrity)
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
// Ghi màu theme vào tệp (tuỳ chọn): đặt PPTX_SKILL_DIR tới thư mục có scripts/apply_theme.js.
let applyTheme = async () => console.warn("Bỏ qua applyTheme: màu dùng bảng mặc định của Office.");
if (process.env.PPTX_SKILL_DIR) ({ applyTheme } = require(path.join(process.env.PPTX_SKILL_DIR, "scripts/apply_theme.js")));

const ROOT = path.resolve(__dirname, "../..");
const csv = f => {
  const [h, ...rows] = fs.readFileSync(path.join(ROOT, "outputs/tables", f), "utf8")
    .replace(/^\uFEFF/, "").trim().split("\n").map(l => l.split(","));
  return rows.map(r => Object.fromEntries(h.map((k, i) => [k, isNaN(+r[i]) ? r[i] : +r[i]])));
};
const SUM = Object.fromEntries(csv("evaluation_new_class_summary.csv").map(r => [r.bo_phat_hien, r]));
const BY = csv("evaluation_new_class.csv");
const sys = SUM.he_thong_v2, z = SUM.z_score_ngay_tho, old = SUM.he_thong_v2_nguong_cu;
const pct = (v, d = 0) => (100 * v).toFixed(d).replace(".", ",") + "%";
const dec = (v, d = 2) => v.toFixed(d).replace(".", ",");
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
  pres.title = "NEU-AIP — Chấm lớp mới";
  const C = pres.SchemeColor;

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
  pres.addSection({ title: "Chấm lớp mới" });
  const S = () => pres.addSlide({ masterName: "TITLE_ONLY", sectionTitle: "Chấm lớp mới" });
  const T = (s, text, o) => s.addText(text, { isTextBox: true, margin: 0, ...o });

  // ------------------------------------------------------------------ Slide 1
  let s = S();
  s.addText("Chấm lớp mới: cảnh báo trước khi điểm được công bố", { placeholder: "title" });
  const steps = [
    ["Giảng viên nộp bảng điểm", "Hệ thống đào tạo gọi POST /api/v1/classes/score"],
    ["Mô hình đã hiệu chuẩn chấm", "So với mặt bằng của chính môn và năng lực từng SV ở các môn khác · ~0,3 giây/lớp"],
    ["Kết quả trước khi công bố", "Kết luận, bằng chứng từng tiêu chí, điểm đề xuất — điểm gốc không bị ghi đè"],
  ];
  steps.forEach(([h, d], i) => {
    const y = 1.45 + i * 1.42;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y, w: 4.35, h: 1.2, rectRadius: 0.12,
      fill: { color: C.background2 }, line: { type: "none" }, objectName: `buoc-${i + 1}` });
    s.addShape(pres.shapes.OVAL, { x: 0.8, y: y + 0.32, w: 0.56, h: 0.56, fill: { color: C.accent1 },
      line: { type: "none" } });
    T(s, String(i + 1), { x: 0.8, y: y + 0.32, w: 0.56, h: 0.56, fontSize: 20, bold: true,
      color: C.background1, align: "center", valign: "middle", fontFace: "Cambria" });
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: C.text2, breakLine: true } },
          { text: d, options: { fontSize: 14, color: C.text1 } }],
      { x: 1.55, y: y + 0.1, w: 3.25, h: 1.0, valign: "middle" });
  });
  s.addImage({ path: path.join(__dirname, "demo_cham_lop_moi.png"), x: 5.3, y: 1.45, w: 7.43,
    h: 7.43 * 1238 / 2266, altText: "Dashboard tab Chấm lớp mới: lớp bị cấy cho điểm đồng loạt bị gắn cờ" });
  s.addShape(pres.shapes.RECTANGLE, { x: 5.3, y: 1.45, w: 7.43, h: 7.43 * 1238 / 2266,
    fill: { type: "none" }, line: { color: HEX.accent2, width: 0.75 } });
  T(s, "Demo: lớp 76 SV bị cấy “cho điểm đồng loạt” (+1 điểm, nén σ) → gắn cờ HIGH_INFLATION kèm bằng chứng, trong 0,3 giây",
    { x: 5.3, y: 5.6, w: 7.43, h: 0.45, fontSize: 12, italic: true, color: C.accent6 });
  T(s, [{ text: "Từ rà soát hồi tố ", options: { color: C.text1 } },
        { text: "→ kiểm soát ngay tại thời điểm nộp điểm", options: { color: C.accent3, bold: true } }],
    { x: 0.6, y: 6.2, w: 12.13, h: 0.55, fontSize: 20, fontFace: "Cambria" });
  s.addNotes("Đây là tính năng giá trị nhất: không phải chờ cuối năm rà soát. Lớp mới không tham gia ước lượng mô hình; "
    + "hệ thống so điểm của lớp với điểm mà chính các SV đó đạt được ở các môn khác và với các lớp cũ cùng môn.");

  // ------------------------------------------------------------------ Slide 2
  s = S();
  s.addText("Đánh giá khách quan: cấy bất thường vào lớp mới", { placeholder: "title" });
  const flow = [`Rút 120 lớp khỏi dữ liệu\n(4 lần · ${sys.so_lop_moi_goc} lớp mới)`,
    "Học + hiệu chuẩn mô hình\ntrên phần còn lại",
    "Cấy 5 kiểu bất thường × 3 cường độ\n(đáp án biết trước)",
    "Chấm như lớp mới nộp điểm\nqua /classes/score"];
  flow.forEach((t, i) => {
    const x = 0.6 + i * 3.1;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.35, w: 2.75, h: 0.95, rectRadius: 0.1,
      fill: { color: i === 3 ? C.accent1 : C.background2 }, line: { type: "none" }, objectName: `quy-trinh-${i + 1}` });
    T(s, t, { x: x + 0.1, y: 1.35, w: 2.55, h: 0.95, fontSize: 14, align: "center", valign: "middle",
      color: i === 3 ? C.background1 : C.text2, bold: i === 3 });
    if (i < 3) T(s, "→", { x: x + 2.75, y: 1.35, w: 0.35, h: 0.95, fontSize: 20, align: "center",
      valign: "middle", color: C.accent1 });
  });
  s.addChart(pres.charts.BAR, [{ name: "Bắt được", labels: ["NEU-AIP", "Z-score (đề bài gợi ý)"],
    values: [sys.recall_cung_bao_nham, z.recall_cung_bao_nham] }], {
    x: 0.6, y: 2.65, w: 6.3, h: 4.15, barDir: "col", barGapWidthPct: 70,
    chartColors: [HEX.accent1, HEX.accent2], showLegend: false,
    showTitle: true, title: "Lớp bất thường bắt được — cùng tỷ lệ báo nhầm 2%",
    titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", dataLabelFontSize: 20,
    dataLabelFontBold: true, dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.45, valGridLine: { style: "none" },
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt",
    catGridLine: { style: "none" }, objectName: "bieu-do-recall",
  });
  const stats = [
    [`${dec(sys.recall_cung_bao_nham / z.recall_cung_bao_nham, 1)}×`, "lớp bất thường bắt được nhiều hơn z-score ở cùng mức báo nhầm"],
    [`${pct(sys.ty_le_gan_co_lop_moi_goc, 1)} vs ${pct(z.ty_le_gan_co_lop_moi_goc, 1)}`, "lớp mới nguyên bản bị gắn cờ nhầm (NEU-AIP vs z-score)"],
    [`${dec(sys.auc)} vs ${dec(z.auc)}`, "AUC: xếp hạng lớp bị cấy trên lớp nguyên bản"],
  ];
  stats.forEach(([v, l], i) => {
    const y = 2.75 + i * 1.35;
    T(s, v, { x: 7.4, y, w: 5.33, h: 0.7, fontSize: 40, bold: true, color: C.accent3, fontFace: "Cambria" });
    T(s, l, { x: 7.4, y: y + 0.7, w: 5.33, h: 0.45, fontSize: 14, color: C.text1 });
  });
  s.addNotes("Không có nhãn gian lận thật, nên đánh giá bằng cấy bất thường có đáp án. Khác bản trước: lớp bị cấy "
    + "được tách hẳn khỏi dữ liệu học mô hình, đúng như một lớp mới nộp điểm. So sánh ở cùng tỷ lệ báo nhầm 2% để công bằng: "
    + "z-score có thể bắt nhiều hơn nếu hạ ngưỡng, nhưng khi đó báo nhầm tới 7,9% lớp bình thường.");

  // ------------------------------------------------------------------ Slide 3
  s = S();
  s.addText("Mạnh ở đâu, giới hạn ở đâu — theo từng kiểu bất thường", { placeholder: "title" });
  const kinds = [["lenient_compress", "Cho điểm đồng loạt"], ["decouple", "Xáo trộn điểm"],
    ["level_down", "Chấm quá chặt (−1)"], ["level_up", "Chấm dễ (+1)"], ["process_inflation", "Nâng điểm quá trình"]];
  s.addChart(pres.charts.BAR, [
    { name: "NEU-AIP", labels: kinds.map(k => k[1]), values: kinds.map(k => at(k[0], "he_thong_v2").recall_cung_bao_nham) },
    { name: "Z-score", labels: kinds.map(k => k[1]), values: kinds.map(k => at(k[0], "z_score_ngay_tho").recall_cung_bao_nham) },
  ], {
    x: 0.6, y: 1.35, w: 6.9, h: 5.45, barDir: "bar", barGapWidthPct: 45, catAxisOrientation: "maxMin",
    chartColors: [HEX.accent1, HEX.accent2], showLegend: true, legendPos: "b", legendFontSize: 14,
    legendFontFace: "+mn-lt", legendColor: HEX.dk1,
    showTitle: true, title: "Tỷ lệ bắt được ở cùng mức báo nhầm 2% (cường độ m = 1)",
    titleFontSize: 14, titleColor: HEX.dk2, titleFontFace: "+mn-lt",
    showValue: true, dataLabelPosition: "outEnd", dataLabelFormatCode: "0%", dataLabelFontSize: 12,
    dataLabelColor: HEX.dk1, dataLabelFontFace: "+mn-lt",
    valAxisHidden: true, valAxisMinVal: 0, valAxisMaxVal: 0.85, valGridLine: { style: "none" },
    catAxisLabelColor: HEX.dk1, catAxisLabelFontSize: 14, catAxisLabelFontFace: "+mn-lt",
    catGridLine: { style: "none" }, objectName: "bieu-do-kich-ban",
  });
  const cards = [
    ["Cải tiến nhờ chính đánh giá này", `Ngưỡng một tiêu chí đặt đúng giới hạn kiểm soát Shewhart |z| = 3,09: bắt được ở ngưỡng gắn cờ ${pct(old.recall)} → ${pct(sys.recall)}; báo nhầm ${pct(old.ty_le_gan_co_lop_moi_goc, 1)} → ${pct(sys.ty_le_gan_co_lop_moi_goc, 1)}.`],
    ["Vì sao vượt z-score", "Z-score chỉ nhìn điểm TB: mù với nén σ, xáo trộn điểm; và báo nhầm lớp có nhiều SV giỏi."],
    ["Giới hạn nói thẳng", "Dịch cả lớp ±0,5 điểm nằm trong dao động bình thường giữa các lớp cùng môn (τ ≈ 0,43): không phương pháp nào tách được (AUC ≈ 0,53–0,61)."],
  ];
  cards.forEach(([h, d], i) => {
    const y = 1.35 + i * 1.85;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 7.85, y, w: 4.88, h: 1.65, rectRadius: 0.1,
      fill: { color: C.background2 }, line: { type: "none" }, objectName: `the-${i + 1}` });
    T(s, [{ text: h, options: { bold: true, fontSize: 16, color: i === 2 ? C.accent4 : C.text2, breakLine: true } },
          { text: d, options: { fontSize: 15, color: C.text1 } }],
      { x: 8.05, y: y + 0.12, w: 4.5, h: 1.42, valign: "top", paraSpaceAfter: 4 });
  });
  s.addNotes("Cho điểm đồng loạt và xáo trộn điểm là hai kiểu hay gặp mà z-score gần như không thấy. "
    + "Chính benchmark này đã phát hiện ngưỡng cũ quá bảo thủ (một tiêu chí phải tới |z| ≈ 3,8 mới gắn cờ) và đã sửa.");

  const out = path.join(__dirname, "NEU_AIP_cham_lop_moi.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();

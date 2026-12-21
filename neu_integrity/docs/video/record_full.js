// Video demo ĐẦY ĐỦ NEU-AIP (1920x1080, phụ đề tiếng Việt): chụp từng khung hình rồi ghép bằng ffmpeg.
// 1) neu-aip serve (hoặc: uvicorn web.api:app --port 8000)
// 2) node docs/video/record_full.js            (cần playwright + chromium)
// 3) ffmpeg -f concat -safe 0 -i docs/video/frames_full/list.txt -vf "fps=30,format=yuv420p" \
//      -c:v libx264 -crf 18 -movflags +faststart docs/video/demo_NEU_AIP_day_du.mp4
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const DIR = path.join(__dirname, 'frames_full');
fs.rmSync(DIR, { recursive: true, force: true }); fs.mkdirSync(DIR, { recursive: true });
const URL = process.env.NEU_AIP_URL || 'http://localhost:8000/';
let n = 0; const list = [];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.goto(URL); await p.waitForTimeout(3000);
  await p.addStyleTag({ content: `
    body{zoom:1.6} header{position:static!important}
    #cap{position:fixed;left:50%;bottom:36px;transform:translateX(-50%);max-width:1500px;z-index:9999;
      background:rgba(18,46,43,.93);color:#fff;font:600 30px/1.35 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;
      padding:16px 30px;border-radius:14px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.25)}
    #cap b{color:#f3c04f} #cap:empty{display:none}
    #cap .ch{font-size:18px;font-weight:700;color:#8fd3c6;letter-spacing:1px;text-transform:uppercase;margin-bottom:4px}
    #card{position:fixed;inset:0;z-index:10000;background:#1F4E4A;color:#fff;display:flex;flex-direction:column;
      justify-content:center;padding:0 110px;font-family:Cambria,Georgia,serif}
    #card h1{font-size:84px;margin:0 0 18px} #card h2{font-size:42px;font-weight:400;margin:0 0 26px;color:#e6efee}
    #card p,#card li{font:28px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:6px 0;color:#e6efee}
    #card .y{color:#f3c04f;font-weight:700}
    #card .row{display:flex;gap:70px;margin-top:30px} #card .row>div{flex:1}
    #card .big{white-space:nowrap;font-size:54px;font-weight:700;color:#f3c04f;font-family:Cambria,Georgia,serif}
    #card .box{background:rgba(255,255,255,.08);border-radius:16px;padding:22px 28px}
    .hl{outline:5px solid #f3c04f!important;outline-offset:4px;border-radius:8px}` });
  await p.evaluate(() => { for (const id of ['cap']) { const d = document.createElement('div'); d.id = id; document.body.append(d); } });

  // ---------------- công cụ
  const frame = async (sec) => {
    const f = path.join(DIR, `f${String(n++).padStart(4, '0')}.jpg`);
    await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
    list.push(`file '${f}'\nduration ${sec}`);
  };
  let CH = '';
  const cap = h => p.evaluate(([x, c]) => { document.getElementById('cap').innerHTML = x && c ? `<div class="ch">${c}</div>${x}` : x; }, [h, CH]);
  const chap = async h => { CH = h; };
  const card = h => p.evaluate(x => {
    let c = document.getElementById('card'); if (!x) { c && c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'card'; document.body.append(c); } c.innerHTML = x; }, h);
  const hl = (sel, on = true) => p.evaluate(([s, o]) => document.querySelector(s)?.classList.toggle('hl', o), [sel, on]);
  const scrollTo = async (sel, offset = 20, steps = 14) => {
    const [from, to] = await p.evaluate(([s, off]) => {
      const from = scrollY, el = document.querySelector(s);
      el.scrollIntoView({ block: 'start' }); const t = scrollY; scrollTo(0, from);
      return [from, Math.max(0, t - off)];
    }, [sel, offset]);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      await p.evaluate(y => window.scrollTo(0, y), from + (to - from) * e); await frame(1 / 25);
    }
  };
  const say = async (h, sec) => { await cap(h); await frame(sec); };
  const tab = async (panel, label) => {
    await scrollTo('.tabs', 20, 10);
    await hl(`.tab[data-panel=${panel}]`); await say(label, 2.2);
    await p.click(`.tab[data-panel=${panel}]`); await p.waitForTimeout(1800);
    await hl(`.tab[data-panel=${panel}]`, false);
  };
  const submit = async (kind, m, label) => {
    await scrollTo('#p-newclass .controls', 230, 10);
    await p.selectOption('#n-kind', kind); await p.fill('#n-mag', String(m)); await p.dispatchEvent('#n-mag', 'input');
    await hl('#n-kind'); await say(label, 2.6); await hl('#n-kind', false);
    await hl('#n-go'); await frame(0.7);
    await p.click('#n-go'); await p.waitForSelector('#n-out .kpis'); await p.waitForTimeout(400);
    await hl('#n-go', false);
    await scrollTo('#n-out', 10, 14);
  };

  // ================= 0. Bìa
  await card(`<h1>NEU-AIP</h1><h2>Nền tảng Liêm chính học thuật &amp; Năng lực thực chất cho Smart Campus NEU</h2>
    <p>Phát hiện điểm bất thường <span class="y">ngay khi giảng viên nộp điểm</span></p>
    <p style="margin-top:34px;color:#9fb8b4">Dữ liệu BTC: 38.342 lượt điểm · 5.067 sinh viên · 877 lớp · 93 môn · 7 năm học · FIT Innovation 2026</p>`);
  await frame(5);
  // ================= 1. Bài toán
  await card(`<h2>Bài toán: lớp có điểm TB <span class="y">9,2</span> — sinh viên giỏi hay chấm dễ?</h2>
    <div class="row"><div class="box"><p class="y">(a) Lớp quy tụ sinh viên giỏi</p><p>Chính đáng — không được phạt</p></div>
    <div class="box"><p class="y">(b) Lớp chấm dễ / đề dễ</p><p>Lạm phát điểm — cần rà soát</p></div></div>
    <p style="margin-top:34px">Z-score điểm TB lớp không phân biệt được (a) và (b).</p>
    <p><span class="y">NEU-AIP</span> so điểm của lớp với điểm mà <span class="y">chính các sinh viên đó</span> đạt ở các môn khác,
       và với các lớp cũ cùng môn: <i>Điểm = mặt bằng + năng lực SV + độ dễ lớp + nhiễu</i>.</p>`);
  await frame(9); await card('');

  // ================= 2. Tổng quan
  await chap('Tổng quan');
  await say('Dashboard chạy hoàn toàn cục bộ — dữ liệu không gửi ra ngoài. Mô hình giải thích <b>57%</b> biến thiên điểm (R² = 0,566)', 5.5);
  await hl('#kpis'); await say('Kết quả chính: <b>14/773 lớp</b> bị gắn cờ · 19 lớp được đề xuất hiệu chỉnh · 1.447 lượt điểm cần rà soát', 5.5); await hl('#kpis', false);
  await scrollTo('#chart-hist', 200, 16);
  await say('Phân phối GPA danh nghĩa (xám) và năng lực thực chất TCI (xanh), cùng phân bố 4 mức học lực trước / sau', 5.5);
  await scrollTo('#chart-years', 200, 16);
  await say('Điểm TB toàn khoa tăng <b>6,99 → 8,14</b> trong 7 năm — phần lớn là lạm phát, không phải sinh viên giỏi hơn', 5.5);
  await scrollTo('#mode', 30, 14);
  await hl('#mode'); await say('Chuyển sang chế độ <b>liên khoá</b> (cross_cohort) — dùng khi xét học bổng giữa các khoá', 3);
  await p.selectOption('#mode', 'cross_cohort'); await p.waitForTimeout(2500); await hl('#mode', false);
  await scrollTo('#chart-years', 200, 16);
  await say('Chế độ liên khoá: cột xanh (sau hiệu chỉnh) gần như ngang nhau, <b>7,3 – 7,8</b> — các khoá được so trên cùng một mặt bằng', 6);
  await scrollTo('#chart-cohorts', 200, 14);
  await say('GPA theo khoá: chênh lệch giữa khoá cao nhất và thấp nhất thu hẹp <b>0,92 → 0,69</b>', 5.5);
  await scrollTo('#mode', 30, 10);
  await p.selectOption('#mode', 'within_cohort'); await p.waitForTimeout(2500);

  // ================= 3. Giải pháp 1
  await chap('Giải pháp 1 · Phát hiện lớp bất thường');
  await tab('p-anomaly', 'Giải pháp 1: <b>bảng xếp hạng lớp nghi vấn</b>');
  await scrollTo('#tbl-anomaly', 80, 14);
  await say('Mỗi lớp được chấm 6 tiêu chí: lệch mức, độ phân tán σ, tỷ lệ A/trượt, bất tương quan năng lực, hình dạng phân phối, quá trình vs thi', 6.5);
  await say('Nhãn theo hướng: <b>HIGH_INFLATION</b> (lạm phát) · <b>UNUSUALLY_STEEP</b> (chấm quá chặt) · <b>SUSPICIOUS_DISTRIBUTION</b>', 5.5);
  await p.evaluate(() => { const s = document.querySelector('#tbl-anomaly'); s.scrollLeft = s.scrollWidth; });
  await say('Mỗi kết luận kèm <b>chuỗi bằng chứng</b> truy ngược được về số liệu gốc — ví dụ L0170: σ = 0,21, 100% điểm A', 6);
  await p.evaluate(() => { document.querySelector('#tbl-anomaly').scrollLeft = 0; });

  // ================= 4. Giải pháp 2
  await chap('Giải pháp 2 · Hiệu chỉnh điểm');
  await tab('p-plan', 'Giải pháp 2: <b>kế hoạch hiệu chỉnh</b> để Khoa duyệt');
  await scrollTo('#tbl-plan', 80, 14);
  await say('Chỉ lớp bị gắn cờ mới được đề xuất hiệu chỉnh (cổng tin cậy γ) — lớp bình thường <b>không bị chạm tới</b>', 6);
  await say('Hiệu chỉnh 2 tầng: trừ đúng phần độ dễ bất thường, rồi giãn lại lớp bị nén σ. <b>Điểm gốc không bị ghi đè</b>', 6);
  await scrollTo('#tbl-review', 140, 16);
  await say('Lượt điểm lệch xa dự báo theo năng lực SV ở các môn khác → <b>REVIEW_REQUIRED</b>, kèm điểm đề xuất và mức ưu tiên', 6.5);

  // ================= 5. Giải pháp 3
  await chap('Giải pháp 3 · Năng lực thực chất');
  await tab('p-students', 'Giải pháp 3: <b>phân loại sinh viên theo năng lực thực chất (TCI)</b>');
  await p.check('#s-changed'); await p.selectOption('#s-sort', 'tci_delta');
  await hl('#s-changed'); await say('Lọc các sinh viên <b>đổi mức xếp loại</b> sau khi khử điểm bất thường', 3.5); await hl('#s-changed', false);
  await p.click('#s-go'); await p.waitForTimeout(1500);
  await scrollTo('#tbl-students', 80, 14);
  await say('Mỗi SV có TCI, khoảng tin cậy 95% và độ tin cậy — hệ thống nói “chưa đủ dữ liệu” thay vì đoán', 6);
  await hl('#tbl-students tbody tr'); await say('Nhấn vào một sinh viên để xem báo cáo chẩn đoán', 2.5);
  await p.click('#tbl-students tbody tr'); await p.waitForTimeout(2500);
  await scrollTo('#stu-detail', 60, 16);
  await say('Báo cáo chẩn đoán (Explainable AI): <b>học phần nào</b> làm năng lực thực chất khác GPA danh nghĩa, và vì sao', 7);

  // ================= 6. Chấm lớp mới
  await chap('★ Chấm lớp mới');
  await tab('p-newclass', 'Tính năng giá trị nhất: <b>★ Chấm lớp mới</b>');
  await scrollTo('#p-newclass', 20, 14);
  await say('Giảng viên nộp bảng điểm → mô hình đã hiệu chuẩn chấm ngay → cảnh báo kèm bằng chứng, <b>trước khi công bố</b>', 5.5);
  await hl('#n-class'); await say('Thử với bảng điểm thật của một lớp bình thường (76 SV), đổi mã thành <b>lớp mới</b>', 4); await hl('#n-class', false);
  await submit('none', 1, 'Kịch bản 1: nộp <b>nguyên bản</b>, không cấy gì');
  await say('Kết luận <b>BÌNH THƯỜNG</b> — lớp bình thường không bị làm phiền', 4.5);
  await submit('lenient_compress', 1, 'Kịch bản 2: cấy <b>“cho điểm đồng loạt”</b> — cộng 1 điểm và nén σ còn 40%');
  await say('<b>CẦN RÀ SOÁT</b> · HIGH_INFLATION — chấm xong trong khoảng 0,3 giây', 4.5);
  await scrollTo('#n-out .evbig', 30, 14);
  await say('Bằng chứng: σ chỉ 0,39 so với kỳ vọng 0,89; tỷ lệ A <b>76%</b> so với kỳ vọng <b>22%</b> — kỳ vọng tính cho đúng các SV này', 6);
  await scrollTo('#n-hist', 110, 16);
  await say('Điểm đề xuất (shadow grade): hạ mức và giãn lại phân phối — <b>điểm gốc không bị ghi đè</b>', 5);
  await submit('level_up', 0.5, 'Kịch bản 3: <b>chấm dễ +0,5 điểm</b> cả lớp');
  await say('Không gắn cờ: +0,5 điểm nằm trong dao động bình thường giữa các lớp cùng môn — <b>không báo động bừa</b>', 5.5);
  await submit('level_down', 1.5, 'Kịch bản 4: <b>chấm quá chặt −1,5 điểm</b> — bắt cả chiều ép điểm');
  await say('<b>ƯU TIÊN RÀ SOÁT</b> · UNUSUALLY_STEEP', 4);
  await cap(''); await chap('');
  // ================= 7. Đánh giá
  await card(`<h2 style="margin-bottom:10px">Đánh giá khách quan trên <span class="y">480 lớp mới</span> mô hình chưa từng thấy</h2>
    <p>Rút lớp khỏi dữ liệu, học mô hình trên phần còn lại, cấy 5 kiểu bất thường × 3 cường độ, chấm như lớp mới nộp điểm — so với z-score (cách đề bài gợi ý)</p>
    <div class="row"><div><div class="big">34% vs 13%</div><p>lớp bất thường bắt được ở cùng tỷ lệ báo nhầm 2%</p></div>
    <div><div class="big">1,5% vs 7,9%</div><p>lớp bình thường bị gắn cờ nhầm</p></div>
    <div><div class="big">0,78 vs 0,68</div><p>AUC xếp hạng lớp bất thường</p></div></div>
    <p style="margin-top:30px;color:#c9d8d6">Giới hạn nói thẳng: dịch cả lớp ±0,5 điểm nằm trong dao động bình thường — không phương pháp nào tách được.</p>`);
  await frame(9); await card('');

  // ================= 8. API phân loại
  await chap('Web API');
  await tab('p-classify', 'Web API: <b>nhận dữ liệu điểm → trả kết quả phân loại</b> (yêu cầu của đề bài)');
  await p.click('#c-demo'); await scrollTo('#c-input', 120, 12);
  await say('Ví dụ: một sinh viên học cả lớp bị lạm phát (L0170) và lớp bị ép điểm (L0822)', 4.5);
  await hl('#c-go'); await frame(0.7); await p.click('#c-go'); await p.waitForSelector('#c-out .kpis'); await p.waitForTimeout(500); await hl('#c-go', false);
  await scrollTo('#c-out', 20, 14);
  await say('Trả về TCI, khoảng tin cậy, xếp loại danh nghĩa → thực chất và chi tiết hiệu chỉnh từng học phần', 6);
  await cap(''); await chap('');
  // ================= 9. Kết
  await card(`<h1 style="font-size:64px">Sẵn sàng tích hợp Smart Campus</h1>
    <div class="row"><div><div class="big">~0,3 giây</div><p>chấm một lớp mới qua POST /classes/score</p></div>
    <div><div class="big">≈ 5 phút</div><p>toàn pipeline cho 1 triệu lượt điểm (O(n))</p></div>
    <div><div class="big">100</div><p>kiểm thử tự động · mọi số liệu tái lập bằng một lệnh</p></div></div>
    <p style="margin-top:40px">NEU-AIP — phát hiện bất thường <span class="y">trước khi công bố</span>, công bằng giữa các khoá, minh bạch từng kết luận.</p>`);
  await frame(7);
  list.push(list.at(-1).split('\n')[0]);
  fs.writeFileSync(path.join(DIR, 'list.txt'), list.join('\n') + '\n');
  console.log('frames', n);
  await b.close();
})();

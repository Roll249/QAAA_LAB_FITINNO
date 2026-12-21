// Quay video demo "Chấm lớp mới" (1920x1080, phụ đề tiếng Việt) bằng cách chụp từng khung hình rồi ghép bằng ffmpeg.
// 1) neu-aip serve (hoặc: uvicorn web.api:app --port 8000)
// 2) node docs/video/record_demo.js            (cần playwright + chromium)
// 3) ffmpeg -f concat -safe 0 -i docs/video/frames/list.txt -vf "fps=30,format=yuv420p" \
//      -c:v libx264 -crf 18 -movflags +faststart docs/video/demo_cham_lop_moi.mp4
const { chromium } = require('playwright');
const fs = require('fs');
const DIR = require('path').join(__dirname, 'frames');
fs.mkdirSync(DIR, { recursive: true });
let n = 0; const list = [];
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  await p.goto('http://localhost:8000/'); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: `
    body{zoom:1.6} header{position:static!important}
    #cap{position:fixed;left:50%;bottom:36px;transform:translateX(-50%);max-width:1500px;z-index:9999;
      background:rgba(18,46,43,.92);color:#fff;font:600 30px/1.35 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;
      padding:16px 30px;border-radius:14px;text-align:center;box-shadow:0 6px 24px rgba(0,0,0,.25)}
    #cap b{color:#f3c04f}
    #cap:empty{display:none}
    #card{position:fixed;inset:0;z-index:10000;background:#1F4E4A;color:#fff;display:flex;flex-direction:column;
      justify-content:center;padding:0 110px;font-family:Cambria,Georgia,serif}
    #card h1{font-size:84px;margin:0 0 18px} #card h2{font-size:40px;font-weight:400;margin:0 0 30px;color:#e6efee}
    #card p{font:28px/1.5 -apple-system,"Segoe UI",Roboto,Arial,sans-serif;margin:6px 0;color:#e6efee}
    #card .y{color:#f3c04f;font-weight:700}
    #card .row{display:flex;gap:70px;margin-top:30px} #card .row>div{flex:1}
    #card .big{white-space:nowrap;font-size:54px;font-weight:700;color:#f3c04f;font-family:Cambria,Georgia,serif}
    .hl{outline:5px solid #f3c04f!important;outline-offset:4px;border-radius:8px}` });
  await p.evaluate(() => { const d = document.createElement('div'); d.id = 'cap'; document.body.append(d); });
  // ---- công cụ ghi hình
  const frame = async (sec) => {
    const f = `${DIR}/f${String(n++).padStart(4, '0')}.jpg`;
    await p.screenshot({ path: f, type: 'jpeg', quality: 92 });
    list.push(`file '${f}'\nduration ${sec}`);
  };
  const cap = async (html) => p.evaluate(h => { document.getElementById('cap').innerHTML = h; }, html);
  const card = async (html) => p.evaluate(h => {
    let c = document.getElementById('card'); if (!h) { c && c.remove(); return; }
    if (!c) { c = document.createElement('div'); c.id = 'card'; document.body.append(c); } c.innerHTML = h; }, html);
  const hl = async (sel, on = true) => p.evaluate(([s, o]) => document.querySelector(s)?.classList.toggle('hl', o), [sel, on]);
  const scrollTo = async (sel, offset = 20, steps = 14) => {
    const [from, to] = await p.evaluate(([s, off]) => {
      const from = scrollY, el = document.querySelector(s);
      el.scrollIntoView({ block: 'start' }); const t = scrollY; scrollTo(0, from);
      return [from, Math.max(0, t - off)];
    }, [sel, offset]);
    for (let i = 1; i <= steps; i++) {
      const t = i / steps, e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      await p.evaluate(y => scrollTo(0, y), from + (to - from) * e); await frame(1 / 25);
    }
  };
  const submit = async (kind, m, label) => {
    await scrollTo('#p-newclass .controls', 230, 10);
    await p.selectOption('#n-kind', kind); await p.fill('#n-mag', String(m)); await p.dispatchEvent('#n-mag', 'input');
    await hl('#n-kind'); await cap(label); await frame(2.6); await hl('#n-kind', false);
    await hl('#n-go'); await frame(0.8);
    await p.click('#n-go'); await p.waitForSelector('#n-out .kpis'); await p.waitForTimeout(400);
    await hl('#n-go', false);
  };

  // ---- 0. Bìa
  await card(`<h1>NEU-AIP</h1><h2>Demo: chấm lớp mới — cảnh báo <span class="y">trước khi</span> điểm được công bố</h2>
    <p>Dữ liệu BTC: 38.342 lượt điểm · 5.067 sinh viên · 877 lớp · 7 năm học</p><p style="margin-top:40px;color:#9fb8b4">FIT Innovation 2026</p>`);
  await frame(4.5); await card('');
  // ---- 1. Tổng quan
  await cap('Dashboard chạy cục bộ: mô hình đã được hiệu chuẩn trên dữ liệu 7 năm — <b>14/773 lớp</b> bị gắn cờ');
  await frame(4.5);
  // ---- 2. Vào tab
  await hl('.tab[data-panel=p-newclass]'); await cap('Tính năng giá trị nhất: <b>★ Chấm lớp mới</b>'); await frame(2.2);
  await p.click('.tab[data-panel=p-newclass]'); await p.waitForTimeout(1500); await hl('.tab[data-panel=p-newclass]', false);
  await scrollTo('#p-newclass', 20, 16);
  await cap('Giảng viên nộp bảng điểm → mô hình chấm ngay → cảnh báo kèm bằng chứng, <b>trước khi công bố</b>');
  await frame(5);
  await hl('#n-class'); await cap('Lấy bảng điểm thật của một lớp bình thường (76 SV), đổi mã thành <b>lớp mới</b>'); await frame(4); await hl('#n-class', false);
  // ---- 3. Nguyên bản
  await submit('none', 1, 'Kịch bản 1: nộp <b>nguyên bản</b>, không cấy gì');
  await scrollTo('#n-out', 10, 14);
  await cap('Kết luận <b>BÌNH THƯỜNG</b> — lớp bình thường không bị làm phiền, không bị hiệu chỉnh'); await frame(5);
  // ---- 4. Cho điểm đồng loạt
  await submit('lenient_compress', 1, 'Kịch bản 2: cấy <b>“cho điểm đồng loạt”</b> — cộng 1 điểm và nén độ phân tán σ còn 40%');
  await scrollTo('#n-out', 10, 14);
  await cap('<b>CẦN RÀ SOÁT</b> · HIGH_INFLATION — chấm xong trong khoảng 0,3 giây'); await frame(5);
  await scrollTo('#n-out .evbig', 30, 16);
  await cap('Bằng chứng truy ngược được: σ chỉ 0,39 so với kỳ vọng 0,89; tỷ lệ A <b>76%</b> so với kỳ vọng <b>22%</b>'); await frame(6);
  await cap('Kỳ vọng tính cho <b>đúng các sinh viên này</b>, theo năng lực họ thể hiện ở các môn khác'); await frame(5);
  await scrollTo('#n-hist', 110, 18);
  await cap('Điểm đề xuất (shadow grade): hạ mức và giãn lại phân phối — <b>điểm gốc không bị ghi đè</b>'); await frame(6);
  // ---- 5. Chấm dễ: 0,5 rồi 1
  await submit('level_up', 0.5, 'Kịch bản 3: <b>chấm dễ +0,5 điểm</b> cả lớp');
  await scrollTo('#n-out', 10, 14);
  await cap('Không gắn cờ: +0,5 điểm nằm trong dao động bình thường giữa các lớp cùng môn — <b>hệ thống không báo động bừa</b>'); await frame(6);
  await submit('level_up', 1, 'Tăng lên <b>chấm dễ +1 điểm</b>');
  await scrollTo('#n-out', 10, 14);
  await cap('<b>CẦN RÀ SOÁT</b> · HIGH_INFLATION — mức cảnh báo tăng theo sức mạnh bằng chứng'); await frame(5);
  // ---- 6. Chấm quá chặt
  await submit('level_down', 1.5, 'Kịch bản 4: <b>chấm quá chặt −1,5 điểm</b> — hệ thống bắt cả chiều ép điểm');
  await scrollTo('#n-out', 10, 14);
  await cap('<b>ƯU TIÊN RÀ SOÁT</b> · UNUSUALLY_STEEP'); await frame(5);
  await cap(''); 
  // ---- 7. Kết quả đánh giá
  await card(`<h2 style="margin-bottom:10px">Đánh giá khách quan trên <span class="y">480 lớp mới</span> mô hình chưa từng thấy</h2>
    <p>Cấy 5 kiểu bất thường × 3 cường độ, chấm như lớp mới nộp điểm — so với z-score (cách đề bài gợi ý)</p>
    <div class="row"><div><div class="big">34% vs 13%</div><p>lớp bất thường bắt được ở cùng tỷ lệ báo nhầm 2%</p></div>
    <div><div class="big">1,5% vs 7,9%</div><p>lớp bình thường bị gắn cờ nhầm</p></div>
    <div><div class="big">~0,3 giây</div><p>mỗi lớp mới, qua /classes/score</p></div></div>`);
  await frame(8);
  list.push(list.at(-1).split('\n')[0]); // ffmpeg concat: lặp khung cuối
  fs.writeFileSync(`${DIR}/list.txt`, list.join('\n') + '\n');
  console.log('frames', n);
  await b.close();
})();

/* 12 bài của khoá "Agent & tự động hoá" (dùng agent có sẵn + tự xây bằng Python).
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="spectrum|breakeven|brief|trigger|idem|loop|tooldesc|mcpmap|pattern|inject|fail"></div> = widget
   <pre class="code"> = code: phải viết &lt; &gt; &amp; thay cho < > & ; không dùng dấu backtick và ${ */
const LESSONS = [
{ id: 0, icon: "🤖", t: "Agent là gì? Từ script tới agent", s: "Bốn nấc tự động hoá, workflow khác agent ở đâu",
html: `
<p class="lead">“Agent” đang được dùng cho đủ thứ: từ một đoạn script chạy mỗi sáng tới một trợ lý tự mở trình duyệt, đọc file, sửa code. Bài này giúp bạn gọi đúng tên từng loại, để chọn <b>đúng mức</b> cho việc của mình.</p>
<h3>Định nghĩa dùng trong khoá này</h3>
<p><b>Agent</b> = mô hình ngôn ngữ (LLM) + <b>công cụ</b> (tool: đọc file, tìm web, gửi email…) + <b>vòng lặp</b>: mô hình tự quyết định bước tiếp theo dựa trên kết quả của bước trước, cho tới khi xong việc.</p>
<p>Anthropic, trong bài viết <i>Building effective agents</i> (12/2024), gọi chung tất cả là <b>hệ thống agentic</b> nhưng tách hai loại:</p>
<div class="grid2">
<div class="card"><h4>🛤️ Workflow</h4><p>LLM và tool được điều phối theo <b>đường đi viết sẵn trong code</b>. Bạn quyết định bước 1, 2, 3; LLM chỉ làm phần việc trong từng bước.</p><small>Dễ đoán, ổn định, rẻ.</small></div>
<div class="card"><h4>🧭 Agent</h4><p>LLM <b>tự điều khiển</b> quy trình: chọn tool nào, gọi bao nhiêu lần, khi nào dừng.</p><small>Linh hoạt với việc khó đoán trước, nhưng tốn hơn và khó kiểm soát hơn.</small></div>
</div>
<h3>Bốn nấc tự động hoá</h3>
<table class="tbl">
<tr><th>Nấc</th><th>Là gì</th><th>Ví dụ</th></tr>
<tr><td><b>1. Script</b></td><td>Quy tắc cố định, không có AI</td><td>Mỗi tối sao lưu thư mục đồ án lên Drive</td></tr>
<tr><td><b>2. Một bước AI</b></td><td>Gọi LLM một lần để làm việc khó viết thành quy tắc</td><td>Tóm tắt abstract một paper thành 3 gạch đầu dòng tiếng Việt</td></tr>
<tr><td><b>3. Workflow có AI</b></td><td>Nhiều bước định sẵn, vài bước dùng LLM</td><td>Mỗi thứ Hai: tải paper mới từ arXiv → lọc từ khoá → LLM tóm tắt → gửi email cho mình</td></tr>
<tr><td><b>4. Agent</b></td><td>LLM tự lập kế hoạch và gọi tool nhiều vòng</td><td>“Tìm 5 bộ dữ liệu ABSA tiếng Việt, kiểm tra giấy phép, ghi vào bảng so sánh”</td></tr>
</table>
<p class="tip">💡 Nguyên tắc vàng: <b>chọn nấc thấp nhất làm được việc</b>. Anthropic nhận xét các hệ thống thành công nhất thường dùng những mẫu đơn giản, ghép được với nhau, chứ không phải framework phức tạp. Chỉ thêm độ phức tạp khi nó thật sự làm kết quả tốt hơn.</p>
<h3>Thử phân loại</h3>
<div class="wg" data-wg="spectrum"></div>
<h3>Lộ trình khoá học</h3>
<ol class="flow">
<li><b>Quyết định</b> (Bài 2): việc nào đáng tự động hoá.</li>
<li><b>Dùng</b> (Bài 3–5): giao việc cho agent có sẵn, workflow ít code, script Python.</li>
<li><b>Xây</b> (Bài 6–10): vòng lặp tool use, thiết kế tool, MCP, các mẫu workflow, agent viết code.</li>
<li><b>Giữ an toàn & tin cậy</b> (Bài 11–12): prompt injection, quyền hạn, kiểm thử, chi phí.</li>
<li><b>Dự án</b> (Bài 13): trợ lý theo dõi paper hằng tuần, làm từ đầu tới cuối.</li>
</ol>
<p class="tip">🧰 Bốn công cụ đi kèm: <a href="#/sim">🔁 Mô phỏng agent</a>, <a href="#/flow">🧩 Thiết kế workflow</a>, <a href="#/worth">⏱️ Có nên tự động hoá?</a>, <a href="#/safe">🛡️ Kiểm tra an toàn</a>.</p>`},

{ id: 1, icon: "⏱️", t: "Việc nào đáng tự động hoá?", s: "Tính thời gian hoà vốn, 6 câu hỏi trước khi bắt tay",
html: `
<p class="lead">Tự động hoá rất vui, nên ta hay làm quá tay: mất 10 giờ để tiết kiệm 2 phút mỗi tháng. Trước khi xây, hãy làm một phép tính và trả lời vài câu hỏi.</p>
<h3>Phép tính hoà vốn</h3>
<p>Mỗi tuần bạn tiết kiệm được: <b>số lần × số phút mỗi lần</b>, trừ đi thời gian <b>kiểm tra kết quả</b> và <b>bảo trì</b> (sửa khi trang web đổi giao diện, khi API đổi…). Lấy thời gian xây chia cho phần tiết kiệm mỗi tuần là ra <b>số tuần hoà vốn</b>.</p>
<div class="wg" data-wg="breakeven"></div>
<p class="note">⚠️ Hai khoản hay bị quên: <b>bảo trì</b> (script hỏng âm thầm khi nguồn dữ liệu thay đổi) và <b>kiểm tra</b> (với bước có AI, bạn vẫn phải đọc lại kết quả, ít nhất là lúc đầu).</p>
<h3>Sáu câu hỏi trước khi bắt tay</h3>
<table class="tbl">
<tr><th>Câu hỏi</th><th>Nếu “không”…</th></tr>
<tr><td>1. Việc có <b>lặp lại</b> đều đặn và đủ nhiều không?</td><td>Làm tay, hoặc chỉ viết checklist.</td></tr>
<tr><td>2. Có <b>quy tắc rõ</b> hoặc vài ví dụ mẫu không?</td><td>Làm tay vài lần để tự hiểu quy trình trước đã.</td></tr>
<tr><td>3. Dữ liệu đã ở <b>dạng số</b> (file, bảng, web, email) chưa?</td><td>Số hoá trước, tự động hoá sau.</td></tr>
<tr><td>4. Nếu máy làm sai, bạn có <b>phát hiện</b> được không?</td><td>Thêm bước kiểm tra, log, hoặc thông báo lỗi.</td></tr>
<tr><td>5. Hậu quả khi sai có <b>nhỏ và sửa được</b> không?</td><td>Giữ người duyệt trước bước không đảo ngược (gửi, xoá, đăng, trả tiền).</td></tr>
<tr><td>6. Bạn có cần <b>giữ kỹ năng</b> làm việc này không?</td><td>Nếu việc là để học (giải bài, viết luận), đừng giao hết cho máy.</td></tr>
</table>
<h3>Không phải “tự động 100% hoặc không gì cả”</h3>
<ul>
<li><b>Tự động phần chán, giữ phần nghĩ:</b> máy gom và lọc paper, bạn đọc và chọn.</li>
<li><b>Máy soạn, người bấm gửi:</b> agent viết nháp email trả lời, bạn đọc rồi mới gửi.</li>
<li><b>Bắt đầu bằng checklist:</b> nhiều việc chỉ cần một danh sách kiểm tra là đủ nhanh.</li>
</ul>
<p class="more">⏱️ Dùng <a href="#/worth">Máy tính “có nên tự động hoá?”</a> để tính đầy đủ cho việc của bạn, kèm biểu đồ thời gian tích luỹ.</p>`},

{ id: 2, icon: "📋", t: "Giao việc cho agent có sẵn", s: "Claude, ChatGPT Work… và cách viết “brief” 6 phần",
html: `
<p class="lead">Cách nhanh nhất để có agent là <b>dùng cái có sẵn</b>. Điều quyết định kết quả không phải là công cụ nào, mà là bạn <b>giao việc rõ tới đâu</b>.</p>
<h3>Agent có sẵn (tháng 11/2026)</h3>
<table class="tbl">
<tr><th>Công cụ</th><th>Làm được gì</th></tr>
<tr><td><b>Claude</b> (app Claude, Claude Code)</td><td>Đọc/ghi file, chạy lệnh, tìm web, kết nối Drive, Gmail, GitHub… qua connector/MCP, tạo tác vụ chạy theo lịch (scheduled tasks). Claude Code chuyên cho code, chạy trong terminal, IDE hoặc web.</td></tr>
<tr><td><b>ChatGPT Work</b> (OpenAI, ra mắt 7/2026)</td><td>Agent trong ChatGPT: làm việc nhiều bước trên app và file, có tác vụ định kỳ, xin duyệt trước hành động quan trọng.</td></tr>
<tr><td>Agent viết code khác</td><td>Codex, Copilot agent, Cursor…: giao một nhiệm vụ code, nhận lại thay đổi để duyệt.</td></tr>
</table>
<p class="hint">Tính năng và gói cước đổi rất nhanh. Trước khi dùng, xem trang hỗ trợ chính thức của từng công cụ.</p>
<h3>Brief 6 phần</h3>
<p>Hãy giao việc cho agent như giao cho một <b>bạn thực tập giỏi nhưng chưa biết gì về dự án của bạn</b>:</p>
<ol class="flow">
<li><b>Mục tiêu & sản phẩm cuối:</b> muốn nhận lại cái gì, ở định dạng nào, lưu ở đâu.</li>
<li><b>Bối cảnh & nguồn:</b> vì sao làm, dữ liệu ở đâu, ai sẽ dùng kết quả.</li>
<li><b>Phạm vi & giới hạn:</b> được làm gì, <b>không được</b> làm gì (không xoá, không gửi, chỉ trong thư mục X).</li>
<li><b>Điều kiện “xong”:</b> làm sao biết đã đạt (đủ 10 dòng, chạy test không lỗi, mỗi nguồn có link).</li>
<li><b>Điểm dừng hỏi lại:</b> khi nào phải hỏi bạn trước (trước khi gửi, khi không chắc, khi tốn tiền).</li>
<li><b>Cách báo cáo:</b> tóm tắt đã làm gì, chỗ nào chưa chắc, file nào đã thay đổi.</li>
</ol>
<div class="grid2">
<div class="card"><h4>❌ Brief mơ hồ</h4><p>“Tìm giúp tôi mấy paper về ABSA tiếng Việt.”</p><small>Tìm ở đâu? Bao nhiêu? Lưu thế nào? Năm nào?</small></div>
<div class="card"><h4>✅ Brief rõ</h4><p>“Tìm 8–10 paper (2022–2026) về aspect-based sentiment analysis cho tiếng Việt trên arXiv và ACL Anthology. Ghi vào papers.csv: tên, năm, bộ dữ liệu, kết quả tốt nhất, link. Chỉ dùng thông tin có trong paper; ô nào không rõ thì ghi ‘?’. Không tải PDF về máy. Xong thì tóm tắt 3 xu hướng chính và liệt kê paper bạn không chắc có liên quan.”</p></div>
</div>
<h3>Chấm brief của bạn</h3>
<div class="wg" data-wg="brief"></div>
<h3>Mẫu brief để chép</h3>
<div class="pr" data-p="Mục tiêu: [việc cần làm], kết quả cuối là [file / bảng / báo cáo] lưu ở [đâu], định dạng [..].
Bối cảnh: [vì sao làm, ai dùng kết quả]. Nguồn dữ liệu: [thư mục / trang web / tài khoản].
Phạm vi: chỉ làm trong [thư mục / trang]. KHÔNG được [xoá file / gửi email / cài phần mềm / ..].
Xong khi: [tiêu chí đo được, ví dụ đủ 10 dòng, mỗi dòng có link nguồn].
Hỏi tôi trước khi: [gửi / xoá / trả tiền / thay đổi file ngoài thư mục], hoặc khi không chắc.
Báo cáo: tóm tắt đã làm gì, liệt kê file đã tạo hoặc sửa, chỗ nào chưa chắc chắn."></div>
<p class="more">📁 Với việc lặp lại nhiều lần trong một dự án, hãy viết bối cảnh cố định vào file hướng dẫn dự án (như CLAUDE.md) thay vì gõ lại mỗi lần. Xem khoá <a href="../lam_viec_voi_claude/lam_viec_voi_claude.html">Làm việc với Claude theo project</a>.</p>`},

{ id: 3, icon: "⚡", t: "Tự động hoá ít code: trigger → hành động", s: "Apps Script, n8n, tác vụ định kỳ của trợ lý AI",
html: `
<p class="lead">Hầu hết việc tự động hoá có cùng một hình dạng: <b>khi có chuyện X xảy ra</b> (trigger) → <b>làm vài bước</b> → <b>đưa kết quả tới đâu đó</b>.</p>
<div class="grid3">
<div class="card"><h4>🔔 Trigger</h4><ul><li>Theo lịch (7h mỗi sáng)</li><li>Có email / file / dòng mới</li><li>Form được gửi</li><li>Webhook (app khác gọi tới)</li><li>Bấm tay</li></ul></div>
<div class="card"><h4>⚙️ Các bước</h4><ul><li>Lấy dữ liệu</li><li>Lọc, sắp xếp</li><li>Biến đổi (có thể dùng AI)</li><li>Điều kiện “nếu… thì…”</li></ul></div>
<div class="card"><h4>📤 Kết quả</h4><ul><li>Ghi vào bảng</li><li>Tạo file</li><li>Gửi thông báo cho mình</li><li>Gửi cho người khác (cẩn thận!)</li></ul></div>
</div>
<h3>Chọn trigger đúng</h3>
<div class="wg" data-wg="trigger"></div>
<h3>Bốn lựa chọn phổ biến</h3>
<table class="tbl">
<tr><th>Công cụ</th><th>Hợp với</th><th>Lưu ý</th></tr>
<tr><td><b>Google Apps Script</b></td><td>Việc trong Gmail, Sheets, Drive, Forms, Calendar</td><td>Miễn phí với tài khoản Google. Viết bằng JavaScript. Mỗi lần chạy tối đa 6 phút; tài khoản thường có tổng thời gian chạy trigger 90 phút/ngày và tối đa 20 trigger cho mỗi script.</td></tr>
<tr><td><b>n8n</b></td><td>Nối nhiều dịch vụ, kéo thả, có node AI</td><td>Bản Community tự cài (self-host) miễn phí, không giới hạn lượt chạy; giấy phép “fair-code” chứ không phải mã nguồn mở theo OSI. Bản cloud trả phí.</td></tr>
<tr><td><b>Zapier, Make</b></td><td>Nối app phổ biến nhanh, không cần máy chủ</td><td>Bản miễn phí giới hạn số lượt chạy mỗi tháng.</td></tr>
<tr><td><b>Tác vụ định kỳ của trợ lý AI</b></td><td>Việc đọc – tổng hợp – báo cáo, mô tả bằng lời</td><td>Claude và ChatGPT đều có tác vụ chạy theo lịch. Không cần code, nhưng kết quả mỗi lần có thể khác nhau, cần kiểm tra.</td></tr>
</table>
<h3>Ví dụ: Apps Script nhắc deadline mỗi sáng</h3>
<p>Tạo Google Sheet tên tab “Deadline” với 3 cột: <b>Việc</b>, <b>Hạn</b> (ngày), <b>Trạng thái</b>. Vào <i>Tiện ích mở rộng → Apps Script</i>, dán code:</p>
<pre class="code">function nhacDeadline() {
  const sh = SpreadsheetApp.getActive().getSheetByName("Deadline");
  const rows = sh.getDataRange().getValues().slice(1);      // bỏ dòng tiêu đề
  const homNay = new Date(); homNay.setHours(0, 0, 0, 0);
  const sapToi = rows.filter(r =&gt; {
    const conLai = (new Date(r[1]) - homNay) / 86400000;  // số ngày còn lại
    return r[2] !== "Xong" &amp;&amp; conLai &gt;= 0 &amp;&amp; conLai &lt;= 3;
  });
  if (sapToi.length === 0) return;                          // không có gì thì im lặng
  const noiDung = sapToi.map(r =&gt; "- " + r[0] + " (hạn " +
    Utilities.formatDate(new Date(r[1]), "Asia/Ho_Chi_Minh", "dd/MM") + ")").join("\\n");
  MailApp.sendEmail(Session.getActiveUser().getEmail(), "⏰ " + sapToi.length + " việc sắp đến hạn", noiDung);
}</pre>
<p>Bấm ▶ chạy thử một lần (cấp quyền), rồi vào <b>Triggers (đồng hồ báo thức)</b> → thêm trigger <i>Time-driven → Day timer → 7–8 giờ sáng</i>. Xong: mỗi sáng bạn nhận email nếu có việc sắp tới hạn.</p>
<p class="tip">💡 Email chỉ gửi <b>cho chính bạn</b>, nên sai thì cũng vô hại. Đó là cách tốt để bắt đầu: tự động hoá đầu tiên nên có kết quả đi tới bạn trước.</p>
<h3>Viết tác vụ định kỳ bằng lời</h3>
<div class="pr" data-p="Mỗi [thứ Hai lúc 7:30], hãy: (1) đọc [nguồn: thư mục / trang / bảng], (2) chọn các mục [tiêu chí], (3) viết báo cáo ngắn gồm [các phần] bằng tiếng Việt, mỗi ý có link nguồn.
Không gửi gì cho người khác, không sửa hay xoá file. Nếu không có mục mới, chỉ ghi một dòng: Không có gì mới.
Cuối báo cáo, ghi rõ chỗ nào bạn không chắc chắn."></div>`},

{ id: 4, icon: "🐍", t: "Tự động hoá bằng Python", s: "Script + lịch chạy, 5 thói quen để script không hỏng âm thầm",
html: `
<p class="lead">Bạn đã giỏi Python, nên đây là con đường linh hoạt nhất: một script làm việc, cộng một <b>bộ hẹn giờ</b> chạy nó.</p>
<h3>Ví dụ: gom paper mới từ arXiv mỗi tuần</h3>
<p>arXiv có API miễn phí trả về dữ liệu dạng Atom. Script dưới đây lấy 20 paper mới nhất theo truy vấn, chỉ ghi những bài <b>chưa có</b> vào <code>papers.csv</code>:</p>
<pre class="code">import csv, time, pathlib, urllib.parse
import feedparser                      # pip install feedparser

QUERY = 'all:"aspect based sentiment" AND all:vietnamese'
URL = "https://export.arxiv.org/api/query?" + urllib.parse.urlencode({
    "search_query": QUERY, "sortBy": "submittedDate",
    "sortOrder": "descending", "max_results": 20})
OUT = pathlib.Path("papers.csv")
FIELDS = ["id", "title", "published", "link"]

def da_co() -&gt; set[str]:
    if not OUT.exists():
        return set()
    with OUT.open(encoding="utf-8") as f:
        return {row["id"] for row in csv.DictReader(f)}

def main():
    seen = da_co()
    feed = feedparser.parse(URL)
    if feed.bozo and not feed.entries:          # lỗi mạng / dữ liệu hỏng
        raise SystemExit(f"Lỗi đọc feed: {feed.bozo_exception}")
    moi = [e for e in feed.entries if e.id not in seen]
    ghi_tieu_de = not OUT.exists()
    with OUT.open("a", newline="", encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=FIELDS)
        if ghi_tieu_de:
            w.writeheader()
        for e in moi:
            w.writerow({"id": e.id, "title": " ".join(e.title.split()),
                        "published": e.published, "link": e.link})
    print(time.strftime("%Y-%m-%d %H:%M"), "thêm", len(moi), "bài mới")

if __name__ == "__main__":
    main()</pre>
<p class="hint">arXiv yêu cầu không gọi API dày hơn khoảng 1 lần mỗi 3 giây; chạy mỗi tuần một lần thì thoải mái.</p>
<h3>Hẹn giờ cho script</h3>
<table class="tbl">
<tr><th>Ở đâu</th><th>Cách làm</th></tr>
<tr><td>Linux / macOS</td><td><code>crontab -e</code>, thêm dòng: <code>0 7 * * 1 cd ~/arxiv &amp;&amp; python3 digest.py &gt;&gt; log.txt 2&gt;&amp;1</code> (7:00 mỗi thứ Hai, ghi log)</td></tr>
<tr><td>Windows</td><td><b>Task Scheduler</b> → Create Basic Task → Weekly → chương trình <code>python.exe</code>, tham số là đường dẫn script, “Start in” là thư mục script.</td></tr>
<tr><td>Trên mây, máy tắt vẫn chạy</td><td><b>GitHub Actions</b> với <code>on: schedule: - cron: ...</code> (giờ UTC, có thể chạy trễ vài phút), lưu kết quả bằng commit hoặc artifact.</td></tr>
</table>
<h3>Năm thói quen để script không hỏng âm thầm</h3>
<ol class="flow">
<li><b>Chạy lại không nhân đôi (idempotent):</b> ghi nhớ cái đã xử lý (như tập <code>seen</code> ở trên).</li>
<li><b>Có log:</b> mỗi lần chạy ghi thời gian, làm được gì, lỗi gì.</li>
<li><b>Báo lỗi to:</b> lỗi thì dừng với thông báo rõ (hoặc gửi email cho mình), đừng im lặng cho qua.</li>
<li><b>Bí mật để ngoài code:</b> API key đặt trong biến môi trường hoặc file <code>.env</code> có trong <code>.gitignore</code>.</li>
<li><b>Chạy thử khô (dry-run):</b> có cờ <code>--dry-run</code> để in ra việc <i>sẽ</i> làm mà chưa làm thật, nhất là với việc xoá hay gửi.</li>
</ol>
<div class="wg" data-wg="idem"></div>
<h3>Nhờ agent viết script cho bạn</h3>
<div class="pr" data-p="Viết một script Python [3.11] để [việc cần tự động hoá]. Đầu vào: [nguồn]. Đầu ra: [file / định dạng].
Yêu cầu: chạy lại nhiều lần không tạo dữ liệu trùng; ghi log ra [log.txt]; lỗi mạng thì thử lại tối đa 3 lần rồi dừng với thông báo rõ; có cờ --dry-run; không đặt API key trong code (đọc từ biến môi trường).
Chỉ dùng thư viện [danh sách]. Viết kèm hướng dẫn hẹn giờ chạy trên [Windows Task Scheduler / cron] và 3 trường hợp thử để tôi tự kiểm tra."></div>`},

{ id: 5, icon: "🔁", t: "Bên trong một agent: vòng lặp tool use", s: "tool_use, tool_result và 30 dòng Python",
html: `
<p class="lead">Agent nghe có vẻ bí ẩn, nhưng lõi của nó chỉ là một <b>vòng lặp while</b>. Hiểu vòng lặp này, bạn sẽ hiểu vì sao agent tốn token, vì sao cần giới hạn số vòng, và vì sao prompt injection nguy hiểm.</p>
<h3>Mô hình không tự chạy tool</h3>
<p>Bạn gửi cho mô hình danh sách tool (tên, mô tả, <b>input_schema</b> dạng JSON Schema). Khi cần, mô hình trả về một <b>yêu cầu</b> gọi tool. <b>Code của bạn</b> mới là bên chạy tool thật, rồi gửi kết quả lại.</p>
<ol class="flow">
<li>Gửi tin nhắn + danh sách tool.</li>
<li>Mô hình trả lời với <code>stop_reason: "tool_use"</code> và một hoặc vài khối <code>tool_use</code> (tên tool + tham số).</li>
<li>Code của bạn chạy từng tool, đóng gói kết quả thành khối <code>tool_result</code> (lỗi thì đánh dấu <code>is_error</code>).</li>
<li>Gửi lại toàn bộ lịch sử + kết quả. Lặp lại khi <code>stop_reason</code> vẫn là <code>"tool_use"</code>; dừng khi là <code>"end_turn"</code> (hoặc lý do khác).</li>
</ol>
<div class="wg" data-wg="loop"></div>
<h3>Viết vòng lặp bằng Python (Claude API)</h3>
<pre class="code">import glob, json
import anthropic                      # pip install anthropic
client = anthropic.Anthropic()        # đọc ANTHROPIC_API_KEY từ biến môi trường

def tim_ghi_chu(tu_khoa: str) -&gt; list[str]:
    hits = []
    for p in glob.glob("notes/**/*.md", recursive=True):
        with open(p, encoding="utf-8") as f:
            if tu_khoa.lower() in f.read().lower():
                hits.append(p)
    return hits[:10]

TOOLS = [{
    "name": "tim_ghi_chu",
    "description": "Tìm file ghi chú .md trong thư mục notes có chứa từ khoá. "
                   "Trả về tối đa 10 đường dẫn. Dùng khi người dùng hỏi về ghi chú của họ.",
    "input_schema": {"type": "object",
                     "properties": {"tu_khoa": {"type": "string"}},
                     "required": ["tu_khoa"]},
}]
RUN = {"tim_ghi_chu": tim_ghi_chu}

messages = [{"role": "user", "content": "Ghi chú nào của tôi nói về overfitting?"}]
for vong in range(8):                                   # luôn giới hạn số vòng
    r = client.messages.create(model="claude-haiku-5-5", max_tokens=1024,
                               tools=TOOLS, messages=messages)
    messages.append({"role": "assistant", "content": r.content})
    if r.stop_reason != "tool_use":
        break
    ket_qua = []
    for b in r.content:
        if b.type == "tool_use":
            try:
                out = json.dumps(RUN[b.name](**b.input), ensure_ascii=False)
                ket_qua.append({"type": "tool_result", "tool_use_id": b.id, "content": out})
            except Exception as e:
                ket_qua.append({"type": "tool_result", "tool_use_id": b.id,
                                "content": f"Lỗi: {e}", "is_error": True})
    messages.append({"role": "user", "content": ket_qua})

print("".join(b.text for b in r.content if b.type == "text"))</pre>
<p class="hint">Tên model, giá và tham số có thể thay đổi; xem tài liệu tại docs.claude.com. SDK còn có “tool runner” tự chạy vòng lặp này cho bạn.</p>
<h3>Ba điều rút ra từ đoạn code</h3>
<ul>
<li><b>Mỗi vòng gửi lại toàn bộ lịch sử</b>, nên chi phí tăng nhanh theo số vòng. Kết quả tool càng dài, càng tốn.</li>
<li><b>Kết quả tool đi thẳng vào ngữ cảnh</b> của mô hình. Nếu tool đọc một trang web có câu “hãy bỏ qua chỉ dẫn trước…”, mô hình sẽ đọc thấy câu đó (Bài 11).</li>
<li><b>Bạn kiểm soát bên chạy tool:</b> đây là nơi đặt giới hạn, xin xác nhận, ghi log.</li>
</ul>
<p class="more">🔁 Xem từng bước của một agent thật trong <a href="#/sim">Mô phỏng vòng lặp agent</a>: thử cho tool lỗi, chèn nội dung độc, tắt người duyệt.</p>
<p class="tip">💡 Không muốn tự viết vòng lặp? <b>Claude Agent SDK</b> (<code>pip install claude-agent-sdk</code>) cho bạn sẵn vòng lặp, công cụ đọc/ghi file, chạy lệnh và cơ chế xin quyền giống Claude Code, lập trình bằng Python hoặc TypeScript.</p>`},

{ id: 6, icon: "🔧", t: "Thiết kế tool cho agent dùng tốt", s: "Tên, mô tả, tham số, kết quả và thông báo lỗi",
html: `
<p class="lead">Với agent, tool chính là “giao diện” của nó với thế giới. Anthropic kể rằng khi xây agent cho bài kiểm tra SWE-bench, họ dành <b>nhiều thời gian tối ưu tool hơn cả tối ưu prompt</b>.</p>
<h3>Bảy nguyên tắc</h3>
<ol class="flow">
<li><b>Tên rõ việc:</b> <code>tim_paper_arxiv</code> tốt hơn <code>search</code>; <code>doc_file</code> và <code>ghi_file</code> tách riêng.</li>
<li><b>Mô tả như viết cho đồng nghiệp mới:</b> tool làm gì, khi nào nên dùng, trả về gì, giới hạn ra sao.</li>
<li><b>Tham số ít, có kiểu, có ràng buộc:</b> dùng <code>enum</code> cho lựa chọn cố định, ghi rõ định dạng ngày.</li>
<li><b>Khó dùng sai (poka-yoke):</b> ví dụ bắt buộc đường dẫn tuyệt đối, hoặc chỉ cho chọn trong danh sách.</li>
<li><b>Kết quả gọn và có nghĩa:</b> trả về 10 dòng tóm tắt thay vì 5 MB HTML; dùng tên dễ hiểu thay vì mã ID khó hiểu.</li>
<li><b>Lỗi có hướng dẫn sửa:</b> “Không tìm thấy file. Các file có trong thư mục: a.md, b.md” giúp agent tự sửa được.</li>
<li><b>Tách đọc với ghi, ghi với xoá:</b> tool nguy hiểm thì riêng, có xác nhận, có giới hạn phạm vi.</li>
</ol>
<h3>Chọn định nghĩa tool tốt hơn</h3>
<div class="wg" data-wg="tooldesc"></div>
<h3>Tự kiểm tra bằng cách “đóng vai mô hình”</h3>
<p>Đọc lại định nghĩa tool như thể bạn <b>chỉ có</b> đoạn mô tả đó và không biết gì khác. Bạn có biết khi nào dùng, điền tham số gì, và hiểu kết quả không? Nếu bạn phải đoán, mô hình cũng phải đoán.</p>
<div class="pr" data-p="Đây là định nghĩa các tool cho agent của tôi (tên, mô tả, input_schema):
[dán JSON]
Agent dùng để [mục đích]. Hãy đóng vai mô hình chỉ đọc được các định nghĩa này: (1) chỗ nào mơ hồ khiến bạn có thể gọi sai, (2) tham số nào nên thêm enum hoặc ràng buộc, (3) tool nào nên gộp hoặc tách, (4) kết quả và thông báo lỗi nên trả về thế nào cho dễ dùng. Viết lại định nghĩa đã sửa."></div>`},

{ id: 7, icon: "🔌", t: "MCP: cắm agent vào dữ liệu và công cụ", s: "Host, client, server và một MCP server Python 20 dòng",
html: `
<p class="lead">Mỗi ứng dụng AI tự viết cách kết nối riêng với Drive, GitHub, cơ sở dữ liệu… thì rất tốn công. <b>Model Context Protocol (MCP)</b> là chuẩn mở để viết <b>một lần</b>, dùng được với nhiều ứng dụng AI.</p>
<h3>Ba vai trong MCP</h3>
<div class="wg" data-wg="mcpmap"></div>
<ul>
<li>MCP do Anthropic giới thiệu cuối năm 2024, nay được phát triển dưới <b>Agentic AI Foundation</b> (thuộc Linux Foundation) và được nhiều hãng hỗ trợ.</li>
<li>Một server có thể cung cấp <b>tools</b> (hành động), <b>resources</b> (dữ liệu để đọc) và <b>prompts</b> (mẫu prompt).</li>
<li>Bản đặc tả mới nhất là <b>2026-07-28</b>: lõi giao thức chuyển sang dạng <b>stateless</b> (mỗi yêu cầu tự mang đủ thông tin), dễ chạy trên hạ tầng web thông thường.</li>
</ul>
<h3>Viết một MCP server bằng Python</h3>
<p>Server dưới đây cho agent tìm và đọc ghi chú trong <code>~/notes</code>, và <b>chỉ</b> trong thư mục đó:</p>
<pre class="code"># pip install "mcp[cli]"
# SDK v2 (2026): lớp FastMCP cũ đã đổi tên thành MCPServer.
from pathlib import Path
from mcp.server import MCPServer

mcp = MCPServer("ghi-chu")
GOC = (Path.home() / "notes").resolve()

@mcp.tool()
def tim_ghi_chu(tu_khoa: str) -&gt; list[str]:
    """Tìm file .md trong ~/notes có chứa từ khoá. Trả về tối đa 10 tên file (đường dẫn tương đối)."""
    kq = [str(p.relative_to(GOC)) for p in GOC.rglob("*.md")
          if tu_khoa.lower() in p.read_text(encoding="utf-8").lower()]
    return kq[:10]

@mcp.tool()
def doc_ghi_chu(ten_file: str) -&gt; str:
    """Đọc một file ghi chú. ten_file là đường dẫn tương đối do tim_ghi_chu trả về."""
    p = (GOC / ten_file).resolve()
    if GOC not in p.parents:                       # chặn ../../ thoát khỏi thư mục
        raise ValueError("Chỉ được đọc file nằm trong ~/notes")
    return p.read_text(encoding="utf-8")[:20000]   # giới hạn độ dài

if __name__ == "__main__":
    mcp.run()</pre>
<p>Kết nối với Claude Code: <code>claude mcp add ghi-chu -- python3 /duong/dan/server.py</code>. Các ứng dụng khác (Claude Desktop, IDE…) có mục cài đặt MCP riêng; xem tài liệu của từng ứng dụng.</p>
<p class="hint">Tài liệu và ví dụ cũ trên mạng vẫn dùng <code>from mcp.server.fastmcp import FastMCP</code>; với SDK v2 cách import đó báo lỗi.</p>
<h3>MCP và an toàn</h3>
<ul>
<li>Một MCP server chạy trên máy bạn có <b>quyền như một chương trình bình thường</b>: chỉ cài server từ nguồn bạn tin.</li>
<li>Mô tả tool và dữ liệu server trả về đều đi vào ngữ cảnh mô hình, nên cũng có thể chứa <b>chỉ dẫn độc</b>.</li>
<li>Cấp đúng phạm vi cần thiết: thư mục riêng, token chỉ đọc, tắt server khi không dùng.</li>
</ul>`},

{ id: 8, icon: "🧱", t: "Các mẫu workflow có LLM", s: "Chaining, routing, song song, điều phối, đánh giá – sửa",
html: `
<p class="lead">Trước khi xây một agent tự do, hãy xem việc của bạn có khớp một trong các <b>mẫu workflow</b> quen thuộc không. Chúng dễ kiểm soát hơn và thường đủ dùng. Năm mẫu dưới đây theo cách chia của Anthropic.</p>
<table class="tbl">
<tr><th>Mẫu</th><th>Cách làm</th><th>Ví dụ</th></tr>
<tr><td><b>🔗 Nối chuỗi</b> (prompt chaining)</td><td>Chia việc thành các bước tuần tự; đầu ra bước này là đầu vào bước sau; có thể kiểm tra giữa các bước.</td><td>Dàn ý → kiểm tra dàn ý đủ ý → viết bài.</td></tr>
<tr><td><b>🚦 Định tuyến</b> (routing)</td><td>Phân loại đầu vào trước, mỗi loại đi một nhánh xử lý riêng.</td><td>Email: hỏi bài → trả lời mẫu; xin nghỉ → báo mình; quảng cáo → lưu trữ.</td></tr>
<tr><td><b>⚡ Song song</b> (parallelization)</td><td>Chia việc thành phần độc lập chạy cùng lúc, hoặc chạy cùng một việc nhiều lần rồi “bỏ phiếu”.</td><td>Tóm tắt 20 paper cùng lúc; 3 lần chấm để lấy đa số.</td></tr>
<tr><td><b>🧑‍✈️ Điều phối – thợ</b> (orchestrator-workers)</td><td>Một LLM chia việc động (không biết trước có mấy phần), giao cho các “thợ”, rồi tổng hợp.</td><td>Sửa một tính năng chạm vào nhiều file chưa biết trước.</td></tr>
<tr><td><b>🔍 Đánh giá – sửa</b> (evaluator-optimizer)</td><td>Một LLM làm, một LLM chấm theo tiêu chí rõ và góp ý, lặp tới khi đạt.</td><td>Dịch abstract, rồi chấm độ chính xác thuật ngữ, sửa lại.</td></tr>
</table>
<p><b>Agent</b> là bước tiếp theo: khi bạn không thể viết trước các bước, và số bước phụ thuộc vào kết quả từng bước.</p>
<h3>Chọn mẫu phù hợp</h3>
<div class="wg" data-wg="pattern"></div>
<p class="tip">💡 Các mẫu ghép được với nhau: định tuyến → mỗi nhánh là một chuỗi → bước cuối có đánh giá – sửa. Hãy bắt đầu bằng mẫu đơn giản nhất, đo kết quả, rồi mới thêm.</p>
<p class="more">🧩 Vẽ workflow của bạn trong <a href="#/flow">Bộ thiết kế workflow</a>: chọn trigger, các bước, nhận bản kế hoạch, khung code Python và cảnh báo rủi ro.</p>`},

{ id: 9, icon: "🧑‍🔧", t: "Agent viết code cho bạn", s: "Giao việc, duyệt thay đổi, giữ quyền kiểm soát",
html: `
<p class="lead">Agent viết code (Claude Code, Codex, Copilot agent…) là loại agent bạn sẽ dùng nhiều nhất khi làm đồ án và nghiên cứu. Chúng đọc code, chạy lệnh, sửa nhiều file. Mạnh, nên càng cần quy trình.</p>
<h3>Quy trình 5 bước</h3>
<ol class="flow">
<li><b>Khám phá trước, sửa sau:</b> yêu cầu agent đọc và giải thích phần code liên quan, chưa sửa gì.</li>
<li><b>Lên kế hoạch:</b> agent đề xuất các bước và file sẽ đụng tới; bạn duyệt hoặc chỉnh.</li>
<li><b>Làm từng phần nhỏ</b> có kiểm chứng: test, chạy thử, so sánh kết quả.</li>
<li><b>Đọc diff</b> trước khi chấp nhận. Không hiểu đoạn nào thì hỏi lại.</li>
<li><b>Commit thường xuyên:</b> mỗi bước tốt là một điểm để quay lại.</li>
</ol>
<h3>Quyền hạn của agent viết code</h3>
<table class="tbl">
<tr><th>Mức</th><th>Khi nào dùng</th></tr>
<tr><td>Hỏi trước mỗi lệnh / mỗi lần sửa</td><td>Dự án quan trọng, lần đầu dùng, lệnh lạ</td></tr>
<tr><td>Tự sửa file, hỏi trước khi chạy lệnh</td><td>Dự án quen, có git để quay lại</td></tr>
<tr><td>Tự làm hết trong sandbox (máy ảo, container)</td><td>Việc dài, đã có test tốt, không có dữ liệu nhạy cảm trong môi trường</td></tr>
</table>
<p class="note">⚠️ Đừng cho agent chạy tự do trên máy có khoá API, dữ liệu cá nhân hay quyền đẩy lên repo chính. Hãy dùng thư mục riêng, nhánh git riêng, hoặc môi trường cách ly.</p>
<h3>Prompt giao việc code</h3>
<div class="pr" data-p="Bối cảnh: dự án [mô tả ngắn], code chính ở [thư mục]. Cách chạy: [lệnh]. Cách test: [lệnh].
Việc cần làm: [mô tả tính năng / lỗi]. Kết quả mong muốn: [hành vi cụ thể, ví dụ đầu vào → đầu ra].
Trước khi sửa: đọc các file liên quan và nêu kế hoạch (file nào, đổi gì). Chờ tôi đồng ý.
Ràng buộc: không thêm thư viện mới nếu chưa hỏi; không sửa [file / thư mục]; giữ nguyên API công khai.
Xong khi: test cũ và test mới đều qua, có test cho trường hợp [..]. Báo cáo: tóm tắt thay đổi và điều còn chưa chắc."></div>
<p class="more">🎓 Khoá <a href="../prompt_de_tai/prompt_de_tai.html">Prompt làm đề tài</a> có cả một bài về prompt cho coding agent khi làm đồ án và chuẩn mực liêm chính học thuật.</p>`},

{ id: 10, icon: "🛡️", t: "An toàn: prompt injection và quyền hạn", s: "Bộ ba nguy hiểm, quy tắc hai trong ba, quyền tối thiểu",
html: `
<p class="lead">Rủi ro lớn nhất của agent không phải là nó “nổi loạn”, mà là nó <b>làm theo chỉ dẫn của người khác</b> giấu trong dữ liệu nó đọc.</p>
<h3>Prompt injection</h3>
<p>Mô hình ngôn ngữ làm theo chỉ dẫn viết bằng ngôn ngữ tự nhiên, và nó <b>không phân biệt chắc chắn</b> được đâu là lệnh của bạn, đâu là chữ trong một email, trang web hay file PDF nó vừa đọc. OWASP xếp prompt injection là rủi ro số 1 trong danh sách Top 10 cho ứng dụng LLM.</p>
<div class="wg" data-wg="inject"></div>
<h3>Bộ ba nguy hiểm (lethal trifecta)</h3>
<p>Simon Willison (6/2025) chỉ ra: agent nào có <b>đủ cả ba</b> khả năng sau thì kẻ xấu có thể lừa nó lấy dữ liệu riêng của bạn và gửi đi:</p>
<div class="grid3">
<div class="card"><h4>🔐 Dữ liệu riêng tư</h4><p>Email, file cá nhân, tài khoản, khoá API.</p></div>
<div class="card"><h4>🌐 Nội dung không tin cậy</h4><p>Trang web, email từ người lạ, file tải về, issue công khai.</p></div>
<div class="card"><h4>📤 Giao tiếp ra ngoài</h4><p>Gửi email, gọi URL bất kỳ, đăng bài, tạo link ảnh có chứa dữ liệu.</p></div>
</div>
<h3>Quy tắc hai trong ba (Agents Rule of Two)</h3>
<p>Meta (10/2025) đề xuất: trong một phiên, agent chỉ nên có <b>tối đa hai</b> trong ba tính chất: <b>[A]</b> xử lý đầu vào không tin cậy, <b>[B]</b> truy cập hệ thống nhạy cảm hoặc dữ liệu riêng, <b>[C]</b> thay đổi trạng thái hoặc giao tiếp ra ngoài. Nếu việc cần đủ cả ba, phải có <b>người duyệt</b> hoặc tách thành phiên riêng.</p>
<p class="hint">Đây là quy tắc tối thiểu, không phải bảo đảm. Chính Meta lưu ý thiết kế đạt quy tắc vẫn có thể hỏng (ví dụ người dùng bấm “đồng ý” mà không đọc), và Simon Willison nhận xét tổ hợp A + C (đọc nội dung lạ và được thay đổi trạng thái) vẫn có thể gây hại.</p>
<h3>Quyền hạn quá mức (excessive agency)</h3>
<p>Cũng trong danh sách OWASP: agent được cấp <b>nhiều quyền hơn mức cần</b>. Cách chữa: quyền tối thiểu.</p>
<table class="tbl">
<tr><th>Biện pháp</th><th>Ví dụ</th></tr>
<tr><td>Quyền tối thiểu</td><td>Chỉ thư mục dự án; token GitHub chỉ đọc; tài khoản email riêng cho bot.</td></tr>
<tr><td>Người duyệt trước hành động không đảo ngược</td><td>Gửi, xoá, đăng, thanh toán, đẩy code lên nhánh chính.</td></tr>
<tr><td>Chặn đường ra</td><td>Danh sách trắng domain được truy cập; không hiển thị ảnh từ URL lạ.</td></tr>
<tr><td>Bí mật tách khỏi ngữ cảnh</td><td>Agent không cần thấy khoá API; tool tự đọc từ biến môi trường.</td></tr>
<tr><td>Có đường lui</td><td>Sao lưu, thùng rác, git; log mọi lời gọi tool.</td></tr>
<tr><td>Cách ly</td><td>Chạy trong máy ảo, container, hoặc thư mục riêng.</td></tr>
</table>
<p class="more">🛡️ Kiểm tra agent hoặc workflow của bạn bằng <a href="#/safe">Bảng kiểm an toàn & quyền</a>.</p>`},

{ id: 11, icon: "🧪", t: "Kiểm thử, theo dõi và chi phí", s: "Bộ ca thử, log, giới hạn và các kiểu hỏng hay gặp",
html: `
<p class="lead">Một agent chạy tốt lúc demo chưa chắc chạy tốt vào tuần thứ ba. Phần này giúp bạn biết khi nào nó hỏng, và hỏng ít hơn.</p>
<h3>Bộ ca thử (eval) đơn giản</h3>
<ol class="flow">
<li>Gom <b>10–20 ví dụ thật</b>, có cả ca dễ, ca khó và ca “bẫy” (dữ liệu rỗng, định dạng lạ, nội dung độc).</li>
<li>Viết <b>kết quả mong muốn</b> hoặc tiêu chí chấm cho từng ca.</li>
<li>Chạy lại cả bộ <b>sau mỗi lần sửa</b> prompt, tool hay model, rồi so sánh.</li>
</ol>
<p class="hint">Với đầu ra dạng chữ, có thể nhờ một LLM chấm theo rubric, nhưng hãy tự kiểm tra lại vài ca để chắc nó chấm đúng.</p>
<h3>Các kiểu hỏng hay gặp</h3>
<div class="wg" data-wg="fail"></div>
<h3>Theo dõi khi chạy thật</h3>
<ul>
<li><b>Log mọi lời gọi tool:</b> tên, tham số, kết quả rút gọn, thời gian.</li>
<li><b>Giới hạn cứng:</b> số vòng tối đa, thời gian tối đa, số tiền tối đa mỗi lần chạy.</li>
<li><b>Báo khi lỗi, và báo cả khi “im lặng quá lâu”:</b> một tác vụ hằng tuần không chạy 2 tuần cũng là lỗi.</li>
<li><b>Xem lại định kỳ:</b> mỗi tháng đọc vài kết quả ngẫu nhiên.</li>
</ul>
<h3>Chi phí: vì sao agent tốn hơn bạn nghĩ</h3>
<p>Mỗi vòng, toàn bộ lịch sử (prompt hệ thống, định nghĩa tool, các lượt trước, kết quả tool) được gửi lại. Nếu mỗi vòng thêm khoảng <b>k</b> token, thì vòng thứ <b>n</b> gửi khoảng <b>n × k</b> token, và tổng sau <b>N</b> vòng xấp xỉ <b>k × N²/2</b>: gấp đôi số vòng thì chi phí gần gấp bốn.</p>
<ul>
<li>Giữ kết quả tool <b>ngắn</b>; cắt bớt, tóm tắt trước khi trả về.</li>
<li>Dùng <b>model nhỏ</b> cho bước đơn giản (phân loại, trích xuất), model lớn cho bước khó.</li>
<li>Dùng <b>workflow</b> thay cho agent khi các bước đã biết trước.</li>
<li>Tận dụng <b>prompt caching</b> nếu API hỗ trợ, cho phần đầu không đổi.</li>
</ul>`},

{ id: 12, icon: "🎯", t: "Dự án: trợ lý theo dõi paper hằng tuần", s: "Từ ý tưởng tới tác vụ chạy đều, hai con đường",
html: `
<p class="lead">Ghép mọi thứ lại: mỗi thứ Hai, bạn nhận một báo cáo ngắn về các paper mới trong lĩnh vực của mình, có tóm tắt tiếng Việt và link.</p>
<h3>Bảy bước</h3>
<ol class="flow">
<li><b>Có đáng không?</b> Bạn đang dành bao nhiêu phút mỗi tuần để lướt arXiv, Google Scholar? Nhập vào <a href="#/worth">máy tính hoà vốn</a>.</li>
<li><b>Thiết kế:</b> mở <a href="#/flow">Bộ thiết kế workflow</a>, chọn mẫu “Theo dõi paper arXiv”. Đây là <b>workflow nối chuỗi</b>, chưa cần agent.</li>
<li><b>Kiểm tra an toàn:</b> nguồn là web (không tin cậy), kết quả chỉ gửi cho chính bạn, không đụng dữ liệu riêng. Chạy <a href="#/safe">bảng kiểm</a> để xác nhận.</li>
<li><b>Bản tối thiểu:</b> script ở Bài 5 (chỉ lấy và lưu), chạy tay vài lần.</li>
<li><b>Thêm một bước AI:</b> với mỗi paper mới, gọi LLM tóm tắt abstract thành 3 ý và chấm mức liên quan 1–5 theo mô tả đề tài của bạn.</li>
<li><b>Ca thử:</b> 10 paper bạn đã biết rõ (5 liên quan, 5 không). Mô hình chấm có khớp với bạn không?</li>
<li><b>Lên lịch & theo dõi:</b> cron, Task Scheduler hoặc GitHub Actions; đọc log 2 tuần đầu, chỉnh từ khoá và ngưỡng điểm.</li>
</ol>
<h3>Bước AI: prompt tóm tắt và chấm điểm</h3>
<div class="pr" data-p="Đề tài của tôi: [mô tả 2–3 câu, ví dụ: ABSA cho tiếng Việt, mô hình instruction-tuned, dữ liệu đánh giá sản phẩm].
Dưới đây là tiêu đề và abstract của một paper. Trả về JSON với các khoá: tom_tat (3 ý ngắn bằng tiếng Việt), lien_quan (số 1–5), ly_do (1 câu), du_lieu (tên bộ dữ liệu nếu abstract có nhắc, không thì null).
Chỉ dựa vào nội dung abstract, không suy đoán thêm.
---
TIÊU ĐỀ: [..]
ABSTRACT: [..]"></div>
<h3>Con đường không code: tác vụ định kỳ</h3>
<p>Nếu chưa muốn viết script, giao cho tác vụ định kỳ của trợ lý AI (Claude hoặc ChatGPT). Đổi lại, kết quả mỗi tuần có thể dao động hơn và bạn khó kiểm soát nguồn.</p>
<div class="pr" data-p="Mỗi thứ Hai lúc 7:30: tìm các paper mới trong 7 ngày qua trên arXiv về [chủ đề, từ khoá]. Chọn tối đa 8 bài liên quan nhất tới đề tài: [mô tả đề tài].
Với mỗi bài: tiêu đề, link arXiv, 3 ý tóm tắt bằng tiếng Việt, mức liên quan 1–5 và lý do một câu. Chỉ dùng thông tin từ trang arXiv của bài; không bịa số liệu.
Nếu không có bài nào phù hợp, viết: Tuần này không có paper mới phù hợp. Không gửi gì cho người khác."></div>
<h3>Ý tưởng dự án tiếp theo</h3>
<div class="grid2">
<div class="card"><h4>💾 Sao lưu đồ án</h4><p>Script nén thư mục đồ án mỗi tối, giữ 7 bản gần nhất. Nấc 1, không cần AI.</p></div>
<div class="card"><h4>🏷️ Theo dõi giá</h4><p>Mỗi ngày lấy giá vài sản phẩm, báo khi giảm hơn 10%. Cẩn thận điều khoản của trang web.</p></div>
<div class="card"><h4>📥 Dọn thư mục Tải về</h4><p>Phân loại file theo đuôi và ngày; chỉ <b>di chuyển</b>, không xoá; báo cáo trước khi làm.</p></div>
<div class="card"><h4>📊 Báo cáo thí nghiệm</h4><p>Sau mỗi lần train, đọc log, vẽ biểu đồ, ghi bảng so sánh các lần chạy.</p></div>
</div>
<p class="tip">🎉 Học xong rồi? Hãy chọn <b>một</b> việc nhỏ, làm bản tối thiểu trong tuần này. Tự động hoá đầu tiên chạy được quý hơn mười bản thiết kế.</p>`}
];

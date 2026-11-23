/* 9 bài của khoá "Prompt tạo slide thuyết trình".
   Trong HTML: <div class="pr" data-p="...">prompt</div> = khung prompt có nút Chép (placeholder [..] được tô màu)
               <div class="wg" data-wg="anatomy|storyline|count|squeeze|route" data-x='JSON'></div> = widget */
const LESSONS = [
{ id: 0, icon: "🎯", t: "AI làm được gì cho slide của bạn?", s: "Chia việc người – máy, quy trình 5 bước",
html: `
<p class="lead">AI viết nhanh, gợi ý tốt và không biết mệt. Nhưng AI <b>không biết</b> người nghe của bạn là ai, thầy cô chấm theo tiêu chí gì, hay số liệu nào là thật. Prompt tốt chính là cách bạn đưa những điều đó cho AI.</p>
<div class="grid2">
<div class="card"><h4>🤖 Giao cho AI</h4><ul><li>Lập dàn ý, gợi ý cách sắp xếp câu chuyện</li><li>Rút gọn đoạn văn dài thành ý chính</li><li>Viết ghi chú thuyết trình (lời nói)</li><li>Gợi ý hình, biểu đồ, bố cục</li><li>Tạo file .pptx nháp, hoặc code python-pptx</li><li>Đóng vai người nghe để bạn tập trả lời câu hỏi</li></ul></div>
<div class="card"><h4>🧑 Bạn phải giữ</h4><ul><li>Mục tiêu: người nghe cần hiểu hoặc làm gì sau buổi đó</li><li>Nội dung chuyên môn và <b>số liệu thật</b> (AI có thể bịa)</li><li>Tiêu chí chấm và yêu cầu của thầy cô</li><li>Phong cách nói của chính bạn</li><li>Quyết định cuối cùng: giữ, sửa hay bỏ</li><li>Trách nhiệm ghi nguồn và quy định dùng AI</li></ul></div>
</div>
<h3>Quy trình 5 bước (dùng cho mọi công cụ)</h3>
<ol class="flow">
<li><b>Dàn ý</b>: cho AI đủ bối cảnh rồi xin dàn ý trước. Duyệt xong mới làm tiếp. <span class="ref">Bài 2</span></li>
<li><b>Nội dung từng slide</b>: mỗi slide một ý, tiêu đề là câu kết luận. <span class="ref">Bài 3</span></li>
<li><b>Ra slide thật</b>: AI tạo file .pptx, hoặc dàn ý → PowerPoint, hoặc python-pptx. <span class="ref">Bài 4</span></li>
<li><b>Hình ảnh và thiết kế</b>: biểu đồ đúng loại, bảng màu, hình minh hoạ. <span class="ref">Bài 5</span></li>
<li><b>Ghi chú và tập dượt</b>: lời nói cho từng slide, AI đóng vai người hỏi. <span class="ref">Bài 6</span></li>
</ol>
<p class="tip">💡 Sai lầm phổ biến nhất là gõ một câu “làm cho tôi slide về X” rồi nhận về 15 slide đầy chữ chung chung. <b>Làm theo nhiều lượt</b> (dàn ý → nội dung → file) luôn cho kết quả tốt hơn một prompt khổng lồ.</p>
<h3>Ví dụ: hai prompt cùng chủ đề</h3>
<div class="grid2">
<div class="card bad"><b>❌ Prompt một dòng</b><div class="pr" data-p="Làm slide về ô nhiễm rác thải nhựa."></div><small>Kết quả: dàn ý sách giáo khoa, không hợp người nghe, không rõ số slide, không có nguồn.</small></div>
<div class="card good"><b>✅ Prompt đủ bối cảnh</b><div class="pr" data-p="Tôi cần thuyết trình 7 phút trước lớp (sinh viên năm 2, môn Môi trường) về ô nhiễm rác thải nhựa ở Việt Nam. Mục tiêu: các bạn nhớ 3 con số chính và đổi 1 thói quen. Hãy đề xuất dàn ý 6 slide (tiêu đề slide là một câu kết luận, mỗi slide 3 ý). Chưa viết nội dung chi tiết. Nếu cần thông tin gì thì hỏi tôi trước."></div><small>Kết quả: dàn ý đúng thời lượng, đúng người nghe, và bạn duyệt được trước khi đi tiếp.</small></div>
</div>`},

{ id: 1, icon: "🧩", t: "Công thức prompt 7 mảnh", s: "Vai trò, mục tiêu, người nghe, bối cảnh, nguồn, định dạng, phong cách",
html: `
<p class="lead">Không cần thuộc lòng một “câu thần chú” nào. Chỉ cần nhớ AI không đọc được suy nghĩ của bạn, nên những gì bạn biết mà AI không biết thì phải <b>viết ra</b>. Bảy mảnh dưới đây giúp bạn không quên thứ gì.</p>
<div class="wg" data-wg="anatomy"></div>
<table class="tbl">
<tr><th>Mảnh</th><th>Trả lời câu hỏi</th><th>Ví dụ</th></tr>
<tr><td><span class="pc c1">1 Vai trò</span></td><td>AI đóng vai ai?</td><td>“Bạn là giáo viên Sinh học THCS giàu kinh nghiệm thiết kế bài giảng.”</td></tr>
<tr><td><span class="pc c2">2 Mục tiêu</span></td><td>Sau buổi đó người nghe cần hiểu hoặc làm gì?</td><td>“…để học sinh giải thích được vì sao lá cây có màu xanh.”</td></tr>
<tr><td><span class="pc c3">3 Người nghe</span></td><td>Ai nghe, đã biết gì, quan tâm gì?</td><td>“Học sinh lớp 6, chưa học khái niệm diệp lục.”</td></tr>
<tr><td><span class="pc c4">4 Bối cảnh</span></td><td>Bao lâu, bao nhiêu slide, ở đâu, chấm theo tiêu chí nào?</td><td>“Tiết 45 phút, phần trình chiếu khoảng 12 slide, có máy chiếu.”</td></tr>
<tr><td><span class="pc c5">5 Nguồn</span></td><td>Lấy nội dung từ đâu?</td><td>“Chỉ dùng nội dung trong file SGK đính kèm, không thêm số liệu ngoài.”</td></tr>
<tr><td><span class="pc c6">6 Định dạng</span></td><td>Kết quả trả về trông như thế nào?</td><td>“Bảng: STT | Tiêu đề | 3 ý | Gợi ý hình | Lời giáo viên.”</td></tr>
<tr><td><span class="pc c7">7 Phong cách</span></td><td>Giọng văn và giới hạn?</td><td>“Câu ngắn, dễ hiểu, tối đa 25 chữ mỗi slide, có 1 câu hỏi gợi mở.”</td></tr>
</table>
<h3>Hai “mảnh phụ” rất đáng tiền</h3>
<ul>
<li><b>“Hỏi tôi trước nếu chưa rõ”</b>: AI sẽ hỏi lại những gì bạn quên cung cấp, thay vì tự đoán.</li>
<li><b>“Chưa làm X, chỉ làm Y”</b>: khoá phạm vi từng lượt, ví dụ “chỉ đưa dàn ý, chưa viết nội dung”.</li>
</ul>
<p class="tip">💡 Không bắt buộc đủ cả 7 mảnh mọi lúc. Ở lượt sau trong cùng cuộc trò chuyện, AI đã nhớ bối cảnh; bạn chỉ cần nói phần thay đổi.</p>`},

{ id: 2, icon: "🗺️", t: "Bước 1 · Dàn ý trước, slide sau", s: "Chọn khung câu chuyện, tính số slide, duyệt dàn ý",
html: `
<p class="lead">Dàn ý là phần quyết định 80% chất lượng. Sửa một dòng dàn ý mất 5 giây; sửa 12 slide đã thiết kế xong mất cả buổi.</p>
<h3>Chọn khung câu chuyện theo tình huống</h3>
<div class="wg" data-wg="storyline"></div>
<h3>Bao nhiêu slide là vừa?</h3>
<p>Quy tắc dễ nhớ: khoảng <b>1–2 phút cho mỗi slide nội dung</b>, cộng thêm slide tiêu đề và slide kết. Slide giảng bài có hoạt động cho học sinh thì ít slide hơn, vì phần lớn thời gian là học sinh làm.</p>
<div class="wg" data-wg="count"></div>
<h3>Prompt xin dàn ý</h3>
<div class="pr" data-p="Bạn là [vai trò]. Tôi cần thuyết trình [thời lượng] phút cho [người nghe] về [chủ đề].
Mục tiêu: sau buổi này người nghe [hiểu / nhớ / làm được gì].
Hãy đề xuất dàn ý khoảng [số] slide theo khung [Vấn đề → Giải pháp → Kết quả → Kết luận].
Mỗi slide ghi: tiêu đề (là một câu kết luận) + 2–3 ý chính + thời lượng nói gợi ý.
Chỉ đưa dàn ý, chưa viết nội dung chi tiết. Nếu cần thêm thông tin, hãy hỏi tôi trước."></div>
<h3>Duyệt dàn ý: hỏi lại chính AI</h3>
<div class="pr" data-p="Hãy tự đánh giá dàn ý trên theo 4 tiêu chí: (1) có trả lời đúng mục tiêu không, (2) mạch có logic không, slide nào thừa hoặc trùng, (3) tổng thời lượng có vừa [thời lượng] phút không, (4) người nghe [mô tả] có hiểu được không. Đề xuất tối đa 3 thay đổi, giải thích ngắn gọn."></div>
<p class="note">⚠️ Đừng đồng ý ngay với dàn ý đầu tiên. Hãy tự hỏi: “Nếu người nghe chỉ nhớ <b>một</b> điều, đó là điều gì, và nó nằm ở slide nào?”</p>`},

{ id: 3, icon: "✍️", t: "Bước 2 · Nội dung từng slide", s: "Một slide một ý, tiêu đề là câu kết luận, ép chữ",
html: `
<p class="lead">Slide là thứ để <b>nhìn</b>, không phải để <b>đọc</b>. Người nghe không thể vừa đọc một đoạn dài vừa nghe bạn nói. AI lại rất thích viết dài, nên bạn phải đặt giới hạn rõ ràng.</p>
<h3>4 quy tắc nội dung</h3>
<ol>
<li><b>Mỗi slide một ý</b>: nếu tiêu đề cần chữ “và”, nhiều khả năng đó là 2 slide.</li>
<li><b>Tiêu đề là câu kết luận</b>, không chỉ là chủ đề. ❌ “Kết quả khảo sát” → ✅ “70% sinh viên dùng túi nilon mỗi ngày”.</li>
<li><b>Tối đa khoảng 3–5 dòng, mỗi dòng ngắn</b>. Phần giải thích chuyển sang ghi chú thuyết trình.</li>
<li><b>Số liệu → hình</b>: con số so sánh nên thành biểu đồ, quy trình nên thành sơ đồ.</li>
</ol>
<div class="wg" data-wg="squeeze"></div>
<h3>Prompt viết nội dung từ dàn ý đã duyệt</h3>
<div class="pr" data-p="Dàn ý đã ổn. Giờ hãy viết nội dung cho từng slide theo định dạng bảng:
| STT | Tiêu đề (câu kết luận, ≤ 12 từ) | Nội dung trên slide (tối đa 4 gạch đầu dòng, mỗi dòng ≤ 10 từ) | Gợi ý hình/biểu đồ | Ghi chú thuyết trình (lời tôi nói, 60–100 từ) |
Phần giải thích dài đặt vào cột Ghi chú, không đặt trên slide. Giữ giọng [thân thiện / trang trọng]."></div>
<h3>Prompt “ép chữ” một slide đang quá dài</h3>
<div class="pr" data-p="Slide [số] đang quá nhiều chữ: “[dán nội dung]”. Hãy rút còn tối đa 4 dòng, mỗi dòng ≤ 8 từ, giữ đúng ý chính. Phần bị cắt chuyển thành ghi chú thuyết trình. Đề xuất 1 hình hoặc biểu đồ có thể thay cho chữ."></div>`},

{ id: 4, icon: "📤", t: "Bước 3 · Biến chữ thành slide thật", s: "4 đường: .pptx trực tiếp, dàn ý → PowerPoint, python-pptx, bảng",
html: `
<p class="lead">Có nội dung rồi, bạn có 4 cách đưa nó thành file PowerPoint. Trả lời vài câu hỏi bên dưới để chọn cách hợp nhất.</p>
<div class="wg" data-wg="route"></div>
<h3>A. Nhờ AI tạo thẳng file .pptx</h3>
<p>Claude (claude.ai, ứng dụng máy tính) và ChatGPT hiện đều tạo được file PowerPoint ngay trong cuộc trò chuyện. Tuỳ gói tài khoản và cài đặt, tính năng có thể cần bật trước; tên gọi và vị trí nút có thể thay đổi theo phiên bản. File tải về mở bằng PowerPoint và sửa tiếp bình thường.</p>
<div class="pr" data-p="Từ bảng nội dung đã chốt ở trên, hãy tạo file PowerPoint (.pptx) để tôi tải về:
- Tỉ lệ 16:9, font [Arial / Calibri], cỡ chữ tiêu đề ≥ 32, nội dung ≥ 20.
- Màu chủ đạo [xanh dương đậm + cam nhấn], nền sáng, nhất quán mọi slide.
- Đưa cột “Ghi chú thuyết trình” vào phần Notes của từng slide.
- Slide có số liệu thì vẽ biểu đồ [cột / tròn] đúng số liệu trong bảng, không thêm số liệu khác.
- Chỗ cần hình mà chưa có ảnh: để khung trống ghi “[Hình: mô tả]”."></div>
<p class="tip">💡 Bản AI tạo ra là <b>bản nháp tốt</b>, chưa phải bản cuối. Thường bạn vẫn sẽ chỉnh bố cục, thay ảnh và kiểm lại số liệu trong PowerPoint.</p>
<h3>B. Dàn ý → PowerPoint “Slides from Outline” (không cần AI tạo file)</h3>
<p>PowerPoint tự biến dàn ý thành slide: trong file <b>.txt</b>, dòng không thụt lề thành <b>tiêu đề slide</b>, dòng thụt lề (Tab) thành gạch đầu dòng. Trong <b>Word</b>, Heading 1 thành tiêu đề, Heading 2 thành gạch đầu dòng. Cách dùng: <b>Trang đầu (Home) › Trang chiếu Mới (New Slide) › Trang chiếu từ Dàn bài (Slides from Outline)</b> → chọn file.</p>
<div class="pr" data-p="Hãy chuyển nội dung các slide ở trên thành dàn ý dạng văn bản thuần để tôi nhập vào PowerPoint bằng Slides from Outline:
- Mỗi tiêu đề slide nằm trên một dòng, KHÔNG thụt lề.
- Mỗi gạch đầu dòng nằm trên một dòng, thụt lề bằng đúng 1 ký tự Tab.
- Không dùng ký hiệu markdown (#, *, -), không đánh số, không thêm dòng trống.
Đặt toàn bộ trong một khối code để tôi chép nguyên văn."></div>
<p class="more">📽️ Các bước này có trong <a href="../MOS/powerpoint/POWERPOINT/Hoc%20MOS%20PowerPoint/khoa.html#c2">Sổ tay MOS PowerPoint · Bài 2.2</a> (khoá học có mật khẩu).</p>
<h3>C. python-pptx: tự động hoá bằng code</h3>
<p>Bạn mạnh Python thì đây là cách kiểm soát tốt nhất: mỗi lần sửa nội dung chỉ cần chạy lại script. Cài bằng <code>pip install python-pptx</code>.</p>
<div class="pr" data-p="Viết script Python dùng thư viện python-pptx để tạo file [ten_file].pptx từ danh sách slide sau (dán bảng/JSON).
Yêu cầu: tách dữ liệu slide thành một list dict ở đầu file để tôi dễ sửa; slide tiêu đề dùng layout Title Slide, các slide khác dùng Title and Content; ghi chú vào notes_slide; tỉ lệ 16:9; font [tên font]; có hàm add_bar_chart() cho slide có số liệu.
Chỉ dùng python-pptx, giải thích ngắn cách chạy."></div>
<pre class="code">from pptx import Presentation
from pptx.util import Inches, Pt

SLIDES = [
    {"title": "Rác nhựa đang tăng nhanh hơn ta nghĩ", "bullets": ["Ý 1", "Ý 2", "Ý 3"], "notes": "Lời nói…"},
]
prs = Presentation(); prs.slide_width, prs.slide_height = Inches(13.333), Inches(7.5)  # 16:9
for s in SLIDES:
    sl = prs.slides.add_slide(prs.slide_layouts[1])
    sl.shapes.title.text = s["title"]
    body = sl.placeholders[1].text_frame; body.text = s["bullets"][0]
    for b in s["bullets"][1:]: body.add_paragraph().text = b
    sl.notes_slide.notes_text_frame.text = s["notes"]
prs.save("bai_thuyet_trinh.pptx")</pre>
<h3>D. Bảng → dán tay</h3>
<p>Cách thủ công nhưng chắc chắn: xin bảng nội dung (bài 3), rồi tự chép vào template của trường hoặc nhóm. Hợp khi bắt buộc dùng mẫu slide có sẵn.</p>`},

{ id: 5, icon: "🎨", t: "Bước 4 · Hình ảnh, biểu đồ & thiết kế", s: "Chọn đúng loại biểu đồ, bảng màu, hình minh hoạ",
html: `
<p class="lead">AI rất giỏi <b>gợi ý</b> cách trình bày: dữ liệu này nên vẽ biểu đồ gì, slide này nên có hình gì. Nhưng số liệu và hình ảnh cuối cùng phải do bạn kiểm tra.</p>
<h3>Chọn biểu đồ theo câu hỏi bạn muốn trả lời</h3>
<table class="tbl">
<tr><th>Bạn muốn cho thấy</th><th>Dùng</th><th>Tránh</th></tr>
<tr><td>So sánh giữa các nhóm</td><td>Biểu đồ cột / thanh ngang</td><td>3D, quá nhiều màu</td></tr>
<tr><td>Thay đổi theo thời gian</td><td>Biểu đồ đường</td><td>Cột khi có quá nhiều mốc</td></tr>
<tr><td>Tỉ lệ của một tổng (≤ 5 phần)</td><td>Biểu đồ tròn / donut</td><td>Tròn khi có 8–10 phần</td></tr>
<tr><td>Một con số gây ấn tượng</td><td>Số thật to + 1 dòng giải thích</td><td>Biểu đồ cho chỉ 1 số</td></tr>
<tr><td>Quy trình, các bước</td><td>Sơ đồ mũi tên (SmartArt)</td><td>Đoạn văn liệt kê</td></tr>
</table>
<div class="pr" data-p="Với số liệu sau: [dán bảng số liệu], tôi muốn người nghe thấy [thông điệp]. Hãy đề xuất loại biểu đồ phù hợp nhất và lý do, tiêu đề biểu đồ dạng câu kết luận, và cách tô màu để làm nổi đúng 1 điểm quan trọng. Không thay đổi số liệu."></div>
<h3>Thiết kế nhất quán</h3>
<div class="pr" data-p="Đề xuất phong cách thiết kế cho bài thuyết trình [chủ đề] dành cho [người nghe]: 1 bảng màu (mã HEX: 1 màu chính, 1 màu nhấn, 2 màu trung tính), cặp font tiêu đề/nội dung có sẵn trên Windows, 3 quy tắc bố cục dùng cho mọi slide. Giải thích ngắn vì sao hợp với người nghe."></div>
<h3>Hình minh hoạ</h3>
<ul>
<li>Nhờ AI <b>mô tả</b> hình cần dùng cho từng slide, rồi tự tìm trên kho ảnh miễn phí hoặc chụp và vẽ.</li>
<li>Ảnh lấy trên mạng: kiểm tra giấy phép và ghi nguồn. Ảnh do AI tạo: ghi rõ là ảnh minh hoạ, không dùng làm “bằng chứng”.</li>
<li>Slide giảng bài cho học sinh: ưu tiên hình rõ, ít chi tiết, chữ trên hình đủ lớn để bàn cuối lớp vẫn đọc được.</li>
</ul>
<p class="note">⚠️ <b>Không để AI tự “điền” số liệu</b> cho biểu đồ. Nếu chưa có số liệu, hãy yêu cầu AI đánh dấu <code>[CẦN SỐ LIỆU]</code> thay vì đoán.</p>`},

{ id: 6, icon: "🎤", t: "Bước 5 · Ghi chú thuyết trình & tập dượt", s: "Lời nói cho từng slide, AI đóng vai người hỏi",
html: `
<p class="lead">Slide gọn chỉ hiệu quả khi lời nói của bạn đầy đủ. Ghi chú thuyết trình (speaker notes) là chỗ để phần giải thích, ví dụ và câu chuyển ý.</p>
<h3>Prompt viết ghi chú</h3>
<div class="pr" data-p="Viết ghi chú thuyết trình cho từng slide, như lời tôi sẽ nói (văn nói, xưng “mình/các bạn”), mỗi slide khoảng [60–100] từ, tổng thời gian nói khoảng [thời lượng] phút.
Mỗi ghi chú gồm: 1 câu mở, phần giải thích hoặc ví dụ, 1 câu chuyển sang slide tiếp theo.
Đánh dấu [DỪNG] ở chỗ nên ngừng để người nghe suy nghĩ hoặc trả lời."></div>
<h3>AI đóng vai người nghe để bạn tập</h3>
<div class="grid3">
<div class="card"><b>🎓 Giảng viên / hội đồng</b><div class="pr" data-p="Đóng vai giảng viên chấm bài báo cáo môn [tên môn], khó tính nhưng công bằng. Dựa trên nội dung slide của tôi, hãy hỏi tôi từng câu một (tổng 5 câu), từ dễ đến khó, tập trung vào điểm yếu. Sau mỗi câu trả lời của tôi, nhận xét ngắn và gợi ý cách trả lời tốt hơn."></div></div>
<div class="card"><b>👧 Học sinh</b><div class="pr" data-p="Đóng vai học sinh lớp [lớp] đang nghe tôi giảng bài [tên bài]. Thỉnh thoảng hãy hỏi những câu học sinh thật hay hỏi (kể cả câu ngây ngô hoặc lạc đề). Sau buổi tập, liệt kê chỗ nào tôi giải thích còn khó hiểu với học sinh."></div></div>
<div class="card"><b>💼 Nhà đầu tư / ban giám khảo</b><div class="pr" data-p="Đóng vai ban giám khảo cuộc thi ý tưởng [tên cuộc thi]. Nghe phần trình bày (tôi dán dưới đây), rồi đặt 5 câu hỏi khó nhất về tính khả thi, chi phí, đối thủ và tác động. Chấm thang 10 theo 4 tiêu chí: rõ ràng, thuyết phục, khả thi, sáng tạo."></div></div>
</div>
<h3>Canh thời gian</h3>
<div class="pr" data-p="Đây là ghi chú của tôi cho [số] slide. Tôi có [thời lượng] phút. Hãy ước lượng thời gian nói từng slide, chỉ ra slide nào quá dài, và đề xuất cắt gì để vừa thời lượng mà không mất ý chính."></div>
<p class="tip">💡 Tập nói thành tiếng ít nhất 2 lần và bấm giờ. AI giúp chuẩn bị lời nói, nhưng chỉ tập thật mới cho bạn sự tự tin.</p>`},

{ id: 7, icon: "🔁", t: "Sửa, kiểm chứng & dùng AI có trách nhiệm", s: "Sửa từng phần, chống bịa số liệu, liêm chính học thuật",
html: `
<p class="lead">Lượt đầu hiếm khi hoàn hảo. Kỹ năng quan trọng là <b>sửa có mục tiêu</b>: nói rõ giữ gì, đổi gì, thay vì “làm lại hay hơn đi”.</p>
<h3>Mẫu câu sửa hiệu quả</h3>
<table class="tbl sm">
<tr><td>❌ “Làm lại hay hơn”</td><td>✅ “Giữ nguyên slide 1–4. Slide 5 đổi thành so sánh trước–sau dạng 2 cột, tiêu đề nêu kết luận.”</td></tr>
<tr><td>❌ “Ngắn lại”</td><td>✅ “Rút mỗi slide còn tối đa 3 dòng, mỗi dòng ≤ 8 từ; phần cắt đưa vào ghi chú.”</td></tr>
<tr><td>❌ “Sinh động hơn”</td><td>✅ “Thêm 1 câu hỏi mở đầu cho slide 2 và 1 ví dụ đời thường ở slide 4.”</td></tr>
<tr><td>❌ “Sai rồi”</td><td>✅ “Slide 3 nhầm năm: số liệu là của 2023, không phải 2025. Sửa lại và kiểm tra các slide khác có lỗi tương tự không.”</td></tr>
</table>
<h3>Nhờ AI tự soát theo checklist</h3>
<div class="pr" data-p="Trước khi tôi dùng, hãy rà toàn bộ slide theo checklist: (1) mỗi slide một ý, (2) tiêu đề là câu kết luận, (3) không quá 5 dòng, (4) mọi số liệu đều có trong tài liệu tôi đưa, liệt kê số liệu nào KHÔNG có nguồn, (5) thuật ngữ khó đã được giải thích, (6) tổng thời lượng vừa [thời lượng] phút. Trả lời dạng bảng: Slide | Vấn đề | Cách sửa."></div>
<h3>Chống bịa số liệu (hallucination)</h3>
<ul>
<li>Đưa <b>tài liệu nguồn</b> và yêu cầu: “chỉ dùng thông tin trong tài liệu; thiếu thì ghi [CẦN KIỂM TRA]”.</li>
<li>Yêu cầu AI <b>trích đoạn nguồn</b> cho từng số liệu, rồi tự mở tài liệu gốc kiểm lại.</li>
<li>Tên người, năm, số phần trăm, trích dẫn: <b>luôn</b> kiểm tra lại.</li>
</ul>
<h3>Dùng AI có trách nhiệm</h3>
<ul>
<li><b>Liêm chính học thuật</b>: làm theo quy định của môn học hoặc trường về việc dùng AI; khi cần thì ghi rõ phần nào có AI hỗ trợ.</li>
<li><b>Quyền riêng tư</b>: không dán họ tên, điểm số, thông tin cá nhân của học sinh hay bạn bè vào AI; thay bằng mã hoặc tên giả.</li>
<li><b>Giọng của bạn</b>: sửa lại lời thoại cho giống cách bạn nói, đừng đọc nguyên văn văn của AI.</li>
</ul>`},

{ id: 8, icon: "📦", t: "3 tình huống trọn vẹn", s: "Chuỗi prompt từ đầu đến cuối: báo cáo nhóm, giảng bài, trình bày ý tưởng",
html: `
<p class="lead">Ghép tất cả lại: mỗi tình huống là một chuỗi 5 prompt dùng nối tiếp <b>trong cùng một cuộc trò chuyện</b>. Thay phần trong [ngoặc vuông] bằng thông tin của bạn.</p>
<div class="tabs" data-tabs>
<button class="on" data-tab="t1">📊 Báo cáo nhóm môn học</button><button data-tab="t2">🧑‍🏫 Giảng bài cho học sinh</button><button data-tab="t3">💡 Trình bày ý tưởng</button>
</div>
<div class="tabp on" id="t1">
<p><b>Bối cảnh mẫu:</b> nhóm 4 người, báo cáo 10 phút môn Xử lý ảnh về đề tài “Cảnh báo tư thế ngồi sai bằng pose estimation”, mỗi người nói một phần.</p>
<div class="pr" data-p="① Bạn là trợ lý thiết kế bài báo cáo đồ án cho sinh viên CNTT. Nhóm tôi 4 người báo cáo 10 phút trước giảng viên môn [Xử lý ảnh] về đề tài [Cảnh báo tư thế ngồi sai bằng pose estimation]. Tiêu chí chấm: [rõ vấn đề, phương pháp, kết quả thực nghiệm, demo]. Đề xuất dàn ý 9–10 slide theo khung Vấn đề → Phương pháp → Kết quả → Hạn chế & hướng phát triển, chia phần nói cho 4 người (mỗi người ~2,5 phút). Chỉ dàn ý, hỏi tôi nếu thiếu thông tin."></div>
<div class="pr" data-p="② Đây là báo cáo/tài liệu của nhóm: [dán hoặc đính kèm]. Viết nội dung từng slide dạng bảng: STT | Người trình bày | Tiêu đề (câu kết luận) | ≤ 4 gạch đầu dòng | Gợi ý hình/biểu đồ | Ghi chú lời nói. CHỈ dùng số liệu trong tài liệu; thiếu thì ghi [CẦN SỐ LIỆU]."></div>
<div class="pr" data-p="③ Tạo file .pptx 16:9 từ bảng trên (hoặc: viết dàn ý .txt cho Slides from Outline / script python-pptx). Mỗi phần của từng người dùng một màu nhấn nhỏ ở góc để dễ chuyển người nói. Ghi chú đưa vào Notes."></div>
<div class="pr" data-p="④ Slide kết quả thực nghiệm: đề xuất biểu đồ phù hợp cho bảng [accuracy theo từng tư thế] và cách làm nổi kết quả tốt nhất. Không đổi số liệu."></div>
<div class="pr" data-p="⑤ Đóng vai giảng viên phản biện. Hỏi nhóm 5 câu khó nhất (mỗi lần 1 câu) về phương pháp, dữ liệu, độ chính xác và hạn chế. Sau mỗi câu trả lời, góp ý ngắn."></div>
</div>
<div class="tabp" id="t2">
<p><b>Bối cảnh mẫu:</b> giảng một tiết 45 phút cho học sinh lớp 7 theo 4 hoạt động: Mở đầu → Hình thành kiến thức → Luyện tập → Vận dụng.</p>
<div class="pr" data-p="① Bạn là giáo viên [môn] THCS giàu kinh nghiệm. Tôi dạy bài [tên bài] cho học sinh lớp [7], tiết 45 phút, lớp [40] em, có máy chiếu. Mục tiêu: sau tiết học, học sinh [nêu được… / giải thích được… / vận dụng…]. Đề xuất dàn ý slide theo 4 hoạt động: Mở đầu (khởi động) → Hình thành kiến thức mới → Luyện tập → Vận dụng, kèm thời gian từng hoạt động. Slide chỉ hỗ trợ hoạt động của học sinh, không thay lời giáo viên."></div>
<div class="pr" data-p="② Dựa trên nội dung SGK sau [dán/đính kèm], viết nội dung từng slide: chữ to, câu ngắn, mỗi slide ≤ 25 chữ; có 1 câu hỏi khởi động gần gũi đời sống học sinh, 3 câu hỏi luyện tập từ dễ đến khó (kèm đáp án trong ghi chú), 1 nhiệm vụ vận dụng làm theo nhóm."></div>
<div class="pr" data-p="③ Tạo file .pptx 16:9, phong cách tươi sáng nhưng không rối mắt, cỡ chữ nội dung ≥ 28 để bàn cuối đọc được. Đáp án luyện tập đặt ở slide riêng để tôi bấm hiện sau."></div>
<div class="pr" data-p="④ Gợi ý 1 hình minh hoạ hoặc sơ đồ cho từng slide (mô tả để tôi tự tìm hoặc vẽ), ưu tiên sơ đồ đơn giản học sinh có thể chép vào vở."></div>
<div class="pr" data-p="⑤ Đóng vai học sinh lớp [7] trong tiết học này. Hỏi tôi 5 câu học sinh hay thắc mắc hoặc hiểu sai về [khái niệm]. Sau đó chỉ ra chỗ tôi giải thích còn trừu tượng và gợi ý ví dụ cụ thể hơn."></div>
</div>
<div class="tabp" id="t3">
<p><b>Bối cảnh mẫu:</b> trình bày 5 phút ý tưởng “ứng dụng ôn từ vựng theo lịch” trước ban giám khảo cuộc thi khởi nghiệp sinh viên.</p>
<div class="pr" data-p="① Bạn là cố vấn pitching cho cuộc thi khởi nghiệp sinh viên. Tôi trình bày 5 phút về ý tưởng [ứng dụng ôn từ vựng theo lịch cho sinh viên]. Ban giám khảo chấm: vấn đề có thật, giải pháp khác biệt, mô hình khả thi, đội ngũ. Đề xuất dàn ý 7–8 slide theo khung Vấn đề → Giải pháp → Bằng chứng → Thị trường → Kế hoạch → Lời kêu gọi. Mở đầu bằng một câu chuyện hoặc con số gây chú ý."></div>
<div class="pr" data-p="② Viết nội dung từng slide thật ngắn (mỗi slide ≤ 15 chữ trên màn hình, ưu tiên 1 con số lớn hoặc 1 hình), lời nói đặt trong ghi chú. Số liệu thị trường: chỉ dùng những gì tôi cung cấp [dán], thiếu thì ghi [CẦN NGUỒN]."></div>
<div class="pr" data-p="③ Tạo file .pptx tối giản, nền tối chữ sáng, 1 màu nhấn [cam], mỗi slide một thông điệp lớn ở giữa."></div>
<div class="pr" data-p="④ Viết câu mở đầu 20 giây và câu kết 15 giây thật dễ nhớ cho bài pitch này, đưa 3 phương án khác giọng (truyền cảm / số liệu / hài hước nhẹ)."></div>
<div class="pr" data-p="⑤ Đóng vai ban giám khảo, hỏi 5 câu khó nhất về tính khả thi, chi phí, đối thủ cạnh tranh và cách kiếm tiền. Chấm điểm phần trả lời của tôi theo thang 10."></div>
</div>
<p class="tip">💡 Muốn tạo chuỗi prompt cho chủ đề của riêng bạn? Dùng <a href="#/builder">Bộ dựng prompt</a>: điền thông tin một lần là có đủ 3 prompt.</p>`}
];

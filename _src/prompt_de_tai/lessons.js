/* 10 bài của khoá "Prompt làm đề tài" (đồ án môn học & NCKH / khoá luận).
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="anatomy|funnel|feas|rq|matrix|split|trap|cite"></div> = widget */
const LESSONS = [
{ id: 0, icon: "🧭", t: "AI trong vòng đời một đề tài", s: "6 giai đoạn, chia việc người – máy, bạn vẫn là tác giả",
html: `
<p class="lead">Một đề tài, dù là bài tập lớn 3 tuần hay khoá luận cả năm, đều đi qua cùng một vòng: <b>chọn đề tài → đề cương → đọc tài liệu → kế hoạch → code & thực nghiệm → viết & bảo vệ</b>. AI giúp được ở mọi chặng, nhưng mỗi chặng có một kiểu giúp khác nhau và một kiểu rủi ro khác nhau.</p>
<ol class="flow">
<li><b>Chọn & thu hẹp đề tài</b>: AI gợi ý rất nhiều ý tưởng và phản biện độ khả thi. Bạn chọn dựa trên dữ liệu, thời gian, sở thích. <span class="ref">Bài 3</span></li>
<li><b>Đề cương</b>: AI giúp sắp xếp mục tiêu, câu hỏi nghiên cứu, phương pháp. Ý tưởng cốt lõi phải là của bạn. <span class="ref">Bài 4</span></li>
<li><b>Đọc & tổng quan tài liệu</b>: AI giúp đọc nhanh, trích xuất, so sánh. Nhưng <b>không dùng AI làm nguồn trích dẫn</b>. <span class="ref">Bài 5–6</span></li>
<li><b>Kế hoạch</b>: chia việc theo tuần, dự trù rủi ro. <span class="ref">Bài 7 + Lộ trình</span></li>
<li><b>Code & thực nghiệm</b>: chat để hiểu và gỡ lỗi; coding agent để làm task nhỏ có kiểm tra. Bạn phải hiểu từng dòng mình nộp. <span class="ref">Bài 8–9</span></li>
<li><b>Viết & bảo vệ</b>: AI góp ý câu chữ, cấu trúc, đóng vai hội đồng. Nội dung và kết luận là của bạn. <span class="ref">Bài 10</span></li>
</ol>
<div class="grid2">
<div class="card"><h4>🤖 AI làm tốt</h4><ul><li>Liệt kê nhiều phương án để bạn chọn</li><li>Giải thích khái niệm, đọc code, gỡ lỗi</li><li>Tóm tắt, trích xuất thông tin từ tài liệu <b>bạn đưa</b></li><li>Phản biện: chỉ ra lỗ hổng, rủi ro, câu hỏi hội đồng có thể hỏi</li><li>Viết code mẫu, test, script vẽ biểu đồ</li></ul></div>
<div class="card"><h4>⚠️ AI làm dở hoặc không nên làm</h4><ul><li><b>Bịa tài liệu tham khảo</b> trông rất thật</li><li>Bịa số liệu, kết quả thực nghiệm</li><li>Không biết quy định của trường, ý của giảng viên hướng dẫn</li><li>Viết thay phần đóng góp của bạn (vi phạm liêm chính)</li><li>Tự tin cả khi sai, nhất là với chủ đề mới hoặc hẹp</li></ul></div>
</div>
<h3>Đồ án môn học khác NCKH / khoá luận ở đâu?</h3>
<table class="tbl">
<tr><th></th><th>Đồ án / bài tập lớn</th><th>NCKH / khoá luận</th></tr>
<tr><td>Thời gian</td><td>3–8 tuần</td><td>4–12 tháng</td></tr>
<tr><td>Đóng góp</td><td>Làm được, chạy được, giải thích được</td><td>Có điểm mới (dù nhỏ) so với các công trình trước</td></tr>
<tr><td>Tài liệu</td><td>Vài tài liệu nền, tutorial, docs</td><td>Tổng quan có hệ thống, thường vài chục bài báo</td></tr>
<tr><td>Thực nghiệm</td><td>Demo + đánh giá cơ bản</td><td>Baseline, so sánh, ablation, phân tích lỗi</td></tr>
<tr><td>Cách dùng AI</td><td>Tăng tốc code, hiểu nhanh</td><td>Cẩn trọng hơn: mọi khẳng định cần nguồn kiểm chứng được</td></tr>
</table>
<p class="tip">💡 Nguyên tắc xuyên suốt khoá học: <b>AI là trợ lý, bạn là tác giả</b>. Bất kỳ thứ gì bạn nộp, bạn phải giải thích được trước hội đồng và chịu trách nhiệm về nó.</p>`},

{ id: 1, icon: "🧩", t: "Công thức prompt cho đề tài", s: "7 mảnh: vai trò, mục tiêu, bối cảnh, nguồn lực, tài liệu, định dạng, tiêu chí",
html: `
<p class="lead">Với đề tài, điều AI thiếu nhất là <b>bối cảnh của chính bạn</b>: bạn học ngành gì, có bao nhiêu tuần, máy có GPU không, giảng viên yêu cầu gì. Thiếu những điều này, AI sẽ gợi ý những thứ “nghe hay” nhưng bạn không làm nổi.</p>
<div class="wg" data-wg="anatomy"></div>
<table class="tbl">
<tr><th>Mảnh</th><th>Trả lời câu hỏi</th><th>Ví dụ</th></tr>
<tr><td><span class="pc c1">1 Vai trò</span></td><td>AI đóng vai ai?</td><td>“Bạn là giảng viên hướng dẫn NCKH ngành Khoa học máy tính, khó tính nhưng thực tế.”</td></tr>
<tr><td><span class="pc c2">2 Mục tiêu</span></td><td>Lượt này bạn cần gì?</td><td>“Tôi cần chốt 1 câu hỏi nghiên cứu làm được trong 12 tuần.”</td></tr>
<tr><td><span class="pc c3">3 Bối cảnh</span></td><td>Loại đề tài, môn, ngành, thời hạn, yêu cầu?</td><td>“Đề tài NCKH sinh viên năm 3, ngành CNTT, nộp tháng 5.”</td></tr>
<tr><td><span class="pc c4">4 Nguồn lực</span></td><td>Bạn có gì, thiếu gì?</td><td>“Biết Python, PyTorch cơ bản; chỉ có Colab miễn phí; nhóm 2 người.”</td></tr>
<tr><td><span class="pc c5">5 Tài liệu</span></td><td>AI dựa vào đâu?</td><td>“Dựa trên 5 abstract tôi dán dưới đây, không thêm nguồn ngoài.”</td></tr>
<tr><td><span class="pc c6">6 Định dạng</span></td><td>Kết quả trả về ra sao?</td><td>“Bảng: Ý tưởng | Câu hỏi NC | Dữ liệu | Rủi ro | Độ khả thi 1–5.”</td></tr>
<tr><td><span class="pc c7">7 Tiêu chí</span></td><td>Thế nào là “tốt” / “xong”? Kiểm tra bằng gì?</td><td>“Mỗi ý tưởng phải có dataset công khai và một baseline chạy được trên Colab.”</td></tr>
</table>
<h3>Ba câu “bảo hiểm” nên có trong prompt đề tài</h3>
<ul>
<li><b>“Nếu cần thêm thông tin, hãy hỏi tôi trước.”</b>: AI hỏi lại thay vì tự đoán bối cảnh.</li>
<li><b>“Chỗ nào bạn không chắc, hãy nói rõ là không chắc.”</b>: tách phần AI biết chắc khỏi phần suy đoán.</li>
<li><b>“Đừng bịa tài liệu tham khảo; nếu nhắc tới công trình nào, ghi [CẦN KIỂM TRA].”</b>: chặn trích dẫn giả ngay từ đầu.</li>
</ul>
<p class="tip">💡 Lưu bối cảnh đề tài thành một đoạn ngắn (5–8 dòng) để dán vào đầu mỗi cuộc trò chuyện mới. Với Claude, bạn có thể để nó trong <b>Project</b>; khoá <a href="../lam_viec_voi_claude/lam_viec_voi_claude.html">Làm việc với Claude theo project</a> nói kỹ cách này.</p>`},

{ id: 2, icon: "🎯", t: "Chọn & thu hẹp đề tài", s: "Từ chủ đề rộng → câu hỏi nghiên cứu làm được",
html: `
<p class="lead">Sai lầm phổ biến nhất là chọn đề tài <b>quá rộng</b> (“Ứng dụng AI trong y tế”) hoặc <b>không có dữ liệu</b>. Hãy dùng AI để mở rộng ý tưởng trước, rồi dùng chính bạn và các tiêu chí khả thi để thu hẹp.</p>
<h3>Phễu thu hẹp</h3>
<div class="wg" data-wg="funnel"></div>
<h3>Bước 1 · Mở rộng: xin nhiều ý tưởng có cấu trúc</h3>
<div class="pr" data-p="Bạn là giảng viên hướng dẫn [ngành]. Tôi là sinh viên năm [năm], làm [đồ án môn X / NCKH / khoá luận] trong [số] tuần.
Tôi quan tâm đến: [lĩnh vực, vấn đề bạn thấy thú vị].
Nguồn lực: [kỹ năng, máy móc/GPU, dữ liệu có sẵn, số người].
Hãy gợi ý 8 hướng đề tài, trình bày dạng bảng: Tên đề tài | Câu hỏi chính | Dữ liệu có thể dùng (công khai?) | Phương pháp gợi ý | Rủi ro lớn nhất | Độ khả thi 1–5.
Không bịa tên dataset hoặc bài báo; nếu không chắc tên chính xác thì mô tả loại dữ liệu và ghi [CẦN KIỂM TRA]."></div>
<h3>Bước 2 · Lọc: chấm độ khả thi</h3>
<div class="wg" data-wg="feas"></div>
<h3>Bước 3 · Phản biện: để AI “đóng vai giảng viên khó tính”</h3>
<div class="pr" data-p="Đây là đề tài tôi định chọn: [tên đề tài + 3–4 dòng mô tả].
Đóng vai hội đồng duyệt đề tài khó tính. Hãy chỉ ra: (1) đề tài có quá rộng không và nên thu hẹp thế nào, (2) 3 rủi ro lớn nhất về dữ liệu, thời gian, kỹ thuật, (3) điểm mới hoặc giá trị thực tế nằm ở đâu, (4) 3 câu hỏi hội đồng chắc chắn sẽ hỏi. Thẳng thắn, không khen xã giao."></div>
<p class="note">⚠️ AI không biết đề tài nào khoa / giảng viên của bạn đã có, cũng không biết “gu” của hội đồng. Mang 2–3 phương án tốt nhất đi hỏi <b>giảng viên hướng dẫn</b> trước khi chốt.</p>`},

{ id: 3, icon: "📝", t: "Viết đề cương với AI", s: "Câu hỏi nghiên cứu tốt, mục tiêu, phạm vi, phương pháp",
html: `
<p class="lead">Đề cương là “hợp đồng” giữa bạn và giảng viên: bạn sẽ trả lời câu hỏi gì, bằng cách nào, trong phạm vi nào, đánh giá ra sao. Trái tim của nó là <b>câu hỏi nghiên cứu</b>.</p>
<h3>Câu hỏi nghiên cứu tốt trông thế nào?</h3>
<ul>
<li><b>Cụ thể</b>: nói rõ đối tượng, dữ liệu, phạm vi.</li>
<li><b>Đo được</b>: biết dùng chỉ số / tiêu chí gì để trả lời.</li>
<li><b>Làm được</b>: vừa sức với thời gian và nguồn lực.</li>
<li><b>Đáng hỏi</b>: câu trả lời có ích hoặc có điểm mới.</li>
</ul>
<div class="wg" data-wg="rq"></div>
<h3>Khung đề cương thường gặp</h3>
<table class="tbl sm">
<tr><td><b>1. Đặt vấn đề</b></td><td>Vấn đề là gì, vì sao quan trọng, đã có ai làm chưa</td></tr>
<tr><td><b>2. Mục tiêu & câu hỏi NC</b></td><td>1 mục tiêu chung, 2–3 mục tiêu cụ thể / câu hỏi nghiên cứu</td></tr>
<tr><td><b>3. Phạm vi</b></td><td>Làm gì và <b>không</b> làm gì (ngôn ngữ, miền dữ liệu, thời gian…)</td></tr>
<tr><td><b>4. Phương pháp</b></td><td>Dữ liệu, mô hình / cách làm, baseline, cách đánh giá</td></tr>
<tr><td><b>5. Kết quả dự kiến</b></td><td>Sản phẩm (code, dataset, báo cáo), đóng góp</td></tr>
<tr><td><b>6. Kế hoạch</b></td><td>Các mốc theo tuần / tháng</td></tr>
</table>
<p class="more">Mẫu đề cương của trường bạn có thể khác. Luôn theo mẫu của khoa nếu có.</p>
<h3>Prompt: biến ý của bạn thành đề cương</h3>
<div class="pr" data-p="Đây là ý tưởng của tôi, viết vội: [dán ghi chú của bạn: vấn đề, dữ liệu, cách làm dự định].
Bối cảnh: [loại đề tài], [ngành], [số] tuần, nguồn lực [ ... ].
Hãy sắp xếp thành đề cương theo mục: Đặt vấn đề, Mục tiêu & câu hỏi nghiên cứu, Phạm vi (làm / không làm), Phương pháp (dữ liệu, cách làm, baseline, chỉ số đánh giá), Kết quả dự kiến.
Giữ nguyên ý của tôi; chỗ nào tôi chưa nói rõ thì đặt câu hỏi cho tôi thay vì tự bịa. Không viết tài liệu tham khảo."></div>
<div class="pr" data-p="Soát đề cương dưới đây như một giảng viên hướng dẫn: câu hỏi nghiên cứu có cụ thể, đo được, làm được trong [số] tuần không? Phương pháp có thật sự trả lời được câu hỏi không? Thiếu baseline hay chỉ số đánh giá nào? Trả lời dạng bảng: Mục | Vấn đề | Đề xuất sửa.
[dán đề cương]"></div>`},

{ id: 4, icon: "🔎", t: "Tìm & đọc tài liệu", s: "Tìm ở đâu, đọc 3 lượt, trích xuất có cấu trúc",
html: `
<p class="lead">Quy tắc số 1: <b>tìm tài liệu bằng công cụ tìm kiếm học thuật, không bằng chatbot</b>. Mô hình ngôn ngữ có thể tạo ra tên bài báo, tác giả, DOI trông rất thật nhưng không tồn tại.</p>
<div class="card" style="margin:12px 0"><b>Con số đáng nhớ</b>
<ul>
<li>Trong một nghiên cứu năm 2023 kiểm tra 636 tài liệu tham khảo do ChatGPT viết, 55% tài liệu của GPT-3.5 và 18% của GPT-4 là hoàn toàn bịa đặt; nhiều tài liệu giả dùng tên tác giả thật ghép với tiêu đề không có thật.</li>
<li>Một nghiên cứu quy mô lớn năm 2026 ước tính có ít nhất khoảng 147 nghìn trích dẫn không tồn tại trong các bài báo năm 2025. Tỉ lệ bài có ít nhất một tài liệu giả tăng từ khoảng 1/2.828 bài (2023) lên 1/458 bài (2025).</li>
</ul><small>Nguồn: Walters & Wilder (2023); Zhao và cộng sự (2026, arXiv:2605.07723).</small></div>
<h3>Tìm ở đâu</h3>
<table class="tbl sm">
<tr><td><b>Google Scholar</b></td><td>Phủ rộng, xem số trích dẫn, “Cited by” để đi tiếp</td></tr>
<tr><td><b>Semantic Scholar</b></td><td>Tóm tắt ngắn, bài liên quan, lọc theo năm / lĩnh vực</td></tr>
<tr><td><b>arXiv</b></td><td>Bản preprint mới (CNTT, AI); lưu ý chưa chắc đã qua phản biện</td></tr>
<tr><td><b>Thư viện số chuyên ngành</b></td><td>ACL Anthology (NLP), IEEE Xplore, ACM DL, DBLP…; thư viện trường có thể cho truy cập bản đầy đủ</td></tr>
</table>
<h3>AI giúp gì ở bước này? Tạo từ khoá, không tạo danh sách bài báo</h3>
<div class="pr" data-p="Tôi đang tìm tài liệu cho đề tài: [tên đề tài + câu hỏi nghiên cứu].
Hãy đề xuất: (1) 10 cụm từ khoá tiếng Anh để tìm trên Google Scholar / Semantic Scholar, gồm từ đồng nghĩa và tên kỹ thuật liên quan, (2) 3 chuỗi tìm kiếm kết hợp AND / OR, (3) tiêu chí để loại bài không liên quan.
KHÔNG liệt kê tên bài báo cụ thể."></div>
<h3>Đọc 3 lượt (three-pass)</h3>
<p>Cách đọc paper do S. Keshav đề xuất trong bài “How to Read a Paper”:</p>
<ol class="flow">
<li><b>Lượt 1 · 5–10 phút</b>: tiêu đề, abstract, giới thiệu, các đề mục, kết luận. Quyết định có đọc tiếp không.</li>
<li><b>Lượt 2 · khoảng 1 giờ</b>: đọc kỹ hơn, xem hình và bảng, ghi lại ý chính, bỏ qua chứng minh chi tiết.</li>
<li><b>Lượt 3 · nhiều giờ</b>: chỉ cho bài cốt lõi, đọc như thể tự làm lại công trình đó.</li>
</ol>
<h3>Prompt: trích xuất có cấu trúc từ văn bản BẠN đưa</h3>
<div class="pr" data-p="Dưới đây là [abstract / toàn văn] của một bài báo. Chỉ dựa vào văn bản này, hãy trích xuất:
Vấn đề | Phương pháp | Dữ liệu | Chỉ số đánh giá | Kết quả chính (giữ nguyên số) | Hạn chế tác giả tự nêu | Liên quan tới đề tài của tôi ([tên đề tài]) thế nào.
Với mỗi ô, trích câu gốc ngắn làm bằng chứng. Thông tin không có trong văn bản thì ghi “không nêu”.
[dán văn bản]"></div>
<h3>Kiểm chứng trích dẫn</h3>
<div class="wg" data-wg="cite"></div>`},

{ id: 5, icon: "🗂️", t: "Tổng quan tài liệu", s: "Ma trận tài liệu, tìm khoảng trống, viết bằng giọng của bạn",
html: `
<p class="lead">Tổng quan tài liệu không phải là tóm tắt lần lượt từng bài. Nó là <b>so sánh và tổng hợp</b>: các hướng tiếp cận chính, điểm mạnh yếu, và khoảng trống mà đề tài của bạn lấp vào.</p>
<h3>Ma trận tài liệu (literature matrix)</h3>
<p>Mỗi bài đã đọc là một hàng, mỗi khía cạnh là một cột. Khi đặt cạnh nhau, khoảng trống tự hiện ra.</p>
<div class="wg" data-wg="matrix"></div>
<h3>Prompt: từ ghi chú → ma trận → nhóm hướng tiếp cận</h3>
<div class="pr" data-p="Đây là ghi chú trích xuất của tôi từ [số] bài báo (mỗi bài một khối: tên, năm, phương pháp, dữ liệu, kết quả, hạn chế): [dán ghi chú].
Chỉ dùng thông tin trong ghi chú. Hãy:
(1) gom thành bảng ma trận tài liệu,
(2) nhóm các bài thành 2–4 hướng tiếp cận chính và nêu đặc điểm từng hướng,
(3) chỉ ra các khoảng trống: ngôn ngữ / miền dữ liệu / chỉ số / bối cảnh nào chưa được làm, kèm bài nào cho thấy điều đó.
Đừng thêm bài báo nào không có trong ghi chú."></div>
<h3>Viết đoạn tổng quan</h3>
<p>Cách an toàn: <b>bạn viết nháp</b>, AI góp ý. Nếu bạn muốn AI gợi ý dàn ý đoạn văn, hãy tự viết lại câu chữ và tự gắn trích dẫn vào bài bạn đã đọc.</p>
<div class="pr" data-p="Đây là đoạn tổng quan tài liệu tôi tự viết: [dán].
Góp ý như người phản biện: đoạn văn có so sánh và tổng hợp hay chỉ liệt kê từng bài? Mạch lập luận dẫn tới khoảng trống của đề tài đã rõ chưa? Câu nào khẳng định mà thiếu trích dẫn?
Chỉ góp ý và gợi ý cách sửa, không viết lại toàn bộ đoạn."></div>
<p class="note">⚠️ Không đưa vào bài một khẳng định nào mà bạn chưa thấy tận mắt trong tài liệu gốc, kể cả khi AI “tóm tắt” rất trơn tru.</p>`},

{ id: 6, icon: "📅", t: "Lập kế hoạch & quản lý rủi ro", s: "Chia việc theo tuần, baseline sớm, dự trù rủi ro",
html: `
<p class="lead">Kế hoạch tốt không phải là bảng đẹp. Nó trả lời: <b>tuần này làm gì, xong thì trông thế nào, nếu trễ thì cắt gì</b>.</p>
<h3>4 nguyên tắc kế hoạch đề tài</h3>
<ol>
<li><b>Chạy được end-to-end thật sớm</b>: một baseline đơn giản chạy từ dữ liệu → kết quả ngay trong 1/3 thời gian đầu. Cải tiến sau.</li>
<li><b>Mỗi việc có “định nghĩa xong”</b>: ví dụ “notebook chạy lại được từ đầu, in ra F1 trên tập validation”.</li>
<li><b>Chừa 20–25% thời gian cuối</b> cho viết báo cáo, sửa lỗi, chuẩn bị bảo vệ.</li>
<li><b>Rủi ro lớn làm trước</b>: thứ chưa chắc làm được (lấy dữ liệu, mô hình nặng) phải thử sớm.</li>
</ol>
<div class="pr" data-p="Đề tài: [tên + câu hỏi nghiên cứu]. Thời gian: [số] tuần, bắt đầu [ngày]. Nhóm: [số người, kỹ năng từng người]. Nguồn lực: [GPU / dữ liệu / công cụ].
Hãy lập kế hoạch theo tuần dạng bảng: Tuần | Việc chính | Người làm | Kết quả kiểm tra được (định nghĩa xong) | Rủi ro.
Yêu cầu: baseline chạy end-to-end trước khi qua 1/3 thời gian; 20–25% thời gian cuối dành cho viết và bảo vệ; ghi rõ phương án cắt giảm nếu trễ 1–2 tuần."></div>
<div class="pr" data-p="Với kế hoạch trên, liệt kê 5 rủi ro dễ xảy ra nhất với sinh viên làm đề tài này (dữ liệu, máy móc, kỹ thuật, thời gian, phối hợp nhóm). Mỗi rủi ro: dấu hiệu nhận biết sớm, cách phòng, phương án B."></div>
<p class="tip">💡 Dùng trang <a href="#/road">🗓️ Lộ trình</a> của khoá này: nhập ngày bắt đầu và số tuần, bạn sẽ có checklist chia theo tuần, mỗi việc kèm mẫu prompt phù hợp, và tiến độ được lưu lại.</p>`},

{ id: 7, icon: "💻", t: "Code với AI: chat & coding agent", s: "Hỏi lỗi đúng cách, CLAUDE.md / AGENTS.md, chia task nhỏ, review",
html: `
<p class="lead">Có hai cách dùng AI để code. <b>Chat</b>: bạn hỏi, dán code, chép kết quả về. <b>Coding agent</b> (Claude Code, GitHub Copilot ở chế độ agent, Cursor, Codex…): AI tự đọc repo, sửa file, chạy lệnh. Agent mạnh hơn nhiều, nên càng cần giao việc rõ ràng và kiểm tra kỹ.</p>
<h3>Hỏi lỗi trong chat: đủ 5 thứ</h3>
<div class="pr" data-p="Tôi gặp lỗi khi [đang làm gì].
Môi trường: [Python 3.x, thư viện + phiên bản, Colab / máy cá nhân, GPU?].
Đoạn code liên quan (đã rút gọn tối thiểu để tái hiện lỗi): [dán code].
Thông báo lỗi đầy đủ (traceback): [dán].
Tôi đã thử: [những gì đã thử và kết quả].
Hãy giải thích nguyên nhân trước, rồi mới đưa cách sửa nhỏ nhất. Nếu có nhiều khả năng, liệt kê theo thứ tự nên kiểm tra."></div>
<h3>Coding agent: file hướng dẫn cho repo</h3>
<p>Agent đọc một file hướng dẫn ở gốc repo mỗi lần bắt đầu làm việc: <b>CLAUDE.md</b> với Claude Code, hoặc <b>AGENTS.md</b>, một định dạng mở dùng chung cho nhiều coding agent. Trong file nên có:</p>
<pre class="code"># Đề tài: Phân loại cảm xúc theo khía cạnh tiếng Việt (ABSA)
## Mục tiêu
- Câu hỏi NC: ... | Chỉ số chính: macro-F1 trên tập test cố định
## Cấu trúc
- data/ (KHÔNG sửa file gốc trong data/raw)  - src/  - notebooks/  - results/
## Lệnh
- Cài đặt: pip install -r requirements.txt
- Kiểm tra: pytest -q        - Chạy baseline: python src/train.py --config configs/base.yaml
## Quy ước
- Seed cố định 42; mọi thí nghiệm ghi vào results/log.csv
- Không thêm thư viện mới khi chưa hỏi; không đổi cách chia train/val/test
## Trạng thái hiện tại
- Baseline xong (F1 0.xx). Đang làm: ...</pre>
<h3>Chia task cho agent</h3>
<div class="wg" data-wg="split"></div>
<div class="pr" data-p="Task: [mô tả 1 việc nhỏ, cụ thể].
Phạm vi: chỉ sửa [file / thư mục]; không đổi [phần cần giữ nguyên].
Xong khi: [tiêu chí kiểm tra được, ví dụ: pytest -q pass, script in ra kết quả X].
Trước khi sửa, hãy đọc CLAUDE.md và nêu ngắn gọn kế hoạch (các bước, file sẽ đụng tới). Chờ tôi đồng ý rồi mới làm. Sau khi làm, tóm tắt thay đổi và cách tôi tự kiểm tra lại."></div>
<h3>An toàn khi dùng agent</h3>
<ul>
<li><b>Git trước, agent sau</b>: commit trước mỗi task để quay lại được.</li>
<li><b>Đọc diff</b> trước khi chấp nhận; không chạy lệnh xoá hay ghi đè dữ liệu mà không hiểu.</li>
<li>Không để khoá API, mật khẩu trong repo hay trong prompt.</li>
<li><b>Bạn phải hiểu code</b>: nhờ agent giải thích những đoạn bạn chưa hiểu; hội đồng sẽ hỏi.</li>
</ul>`},

{ id: 8, icon: "🧪", t: "Thực nghiệm & phân tích kết quả", s: "Baseline, seed, rò rỉ dữ liệu, chỉ số đúng, phân tích lỗi",
html: `
<p class="lead">AI giúp rất tốt việc <b>thiết kế và soát</b> thí nghiệm. Nhưng nó cũng có xu hướng diễn giải kết quả “đẹp” hơn thực tế. Bạn phải giữ vai trò người hoài nghi.</p>
<h3>Bẫy thực nghiệm: bạn có phát hiện được không?</h3>
<div class="wg" data-wg="trap"></div>
<h3>Checklist thí nghiệm đáng tin</h3>
<table class="tbl sm">
<tr><td>📏 Baseline</td><td>Có ít nhất một baseline đơn giản (và nếu là NCKH thì thêm phương pháp từ các bài liên quan) để so sánh</td></tr>
<tr><td>🧱 Chia dữ liệu</td><td>Tập test cố định, tách trước mọi tiền xử lý; không dùng test để chọn siêu tham số</td></tr>
<tr><td>🎲 Lặp lại</td><td>Cố định seed; nếu có thể, chạy vài seed và báo trung bình ± độ lệch</td></tr>
<tr><td>📊 Chỉ số</td><td>Hợp với dữ liệu: lớp mất cân bằng thì dùng F1 / macro-F1, không chỉ accuracy</td></tr>
<tr><td>🔬 Ablation</td><td>Bỏ từng thành phần để xem nó đóng góp bao nhiêu (rất quan trọng với NCKH)</td></tr>
<tr><td>🔍 Phân tích lỗi</td><td>Xem tận mắt các mẫu dự đoán sai, nhóm thành loại lỗi</td></tr>
</table>
<div class="pr" data-p="Soát thiết kế thí nghiệm của tôi như một người phản biện: [mô tả dữ liệu, cách chia, mô hình, baseline, chỉ số, số lần chạy].
Chỉ ra nguy cơ rò rỉ dữ liệu, so sánh không công bằng, chỉ số không phù hợp, thiếu baseline hoặc ablation. Xếp theo mức độ nghiêm trọng, kèm cách sửa."></div>
<div class="pr" data-p="Đây là bảng kết quả thật của tôi: [dán bảng]. Hãy mô tả kết quả một cách thận trọng: điều gì bảng thực sự cho thấy, điều gì CHƯA thể kết luận (ví dụ chênh lệch nhỏ hơn độ dao động giữa các seed). Không thêm số liệu nào ngoài bảng. Gợi ý 2 phân tích bổ sung nên làm."></div>
<p class="note">⚠️ Tuyệt đối không nhờ AI “tạo số liệu mẫu cho đẹp” rồi đưa vào báo cáo. Đó là bịa đặt dữ liệu, một lỗi liêm chính nghiêm trọng.</p>`},

{ id: 9, icon: "⚖️", t: "Liêm chính học thuật, viết & bảo vệ", s: "Quy định dùng AI, ghi nhận, trích dẫn, quyền riêng tư, chuẩn bị bảo vệ",
html: `
<p class="lead">Quy định về AI khác nhau theo trường, khoa và từng giảng viên. Nhưng có vài nguyên tắc gần như ở đâu cũng đúng.</p>
<h3>Đèn xanh – vàng – đỏ</h3>
<div class="grid3">
<div class="card good"><h4>🟢 Thường được chấp nhận</h4><ul><li>Hỏi để hiểu khái niệm, gỡ lỗi</li><li>Gợi ý từ khoá tìm tài liệu</li><li>Góp ý cấu trúc, chính tả, câu chữ bản bạn viết</li><li>Phản biện đề cương, tập trả lời hội đồng</li></ul></div>
<div class="card"><h4>🟡 Phải hỏi quy định & ghi rõ</h4><ul><li>AI viết một phần code đáng kể</li><li>AI dịch hoặc diễn đạt lại đoạn văn</li><li>AI tóm tắt tài liệu dùng trong bài</li><li>AI tạo hình minh hoạ</li></ul></div>
<div class="card bad"><h4>🔴 Không được</h4><ul><li>Nộp văn bản AI viết như của mình khi không được phép</li><li>Trích dẫn tài liệu chưa đọc / chưa kiểm chứng</li><li>Bịa hoặc “làm đẹp” số liệu</li><li>Dán dữ liệu cá nhân / dữ liệu mật vào AI</li></ul></div>
</div>
<h3>Ghi nhận việc dùng AI</h3>
<p>Nếu trường cho phép dùng AI, việc khai báo minh bạch giúp bạn an toàn. Một cách gọn là giữ <b>nhật ký dùng AI</b> trong quá trình làm, rồi rút thành một đoạn ngắn trong báo cáo:</p>
<pre class="code">| Ngày  | Công cụ | Mục đích              | Phần nào trong bài   | Tôi đã kiểm tra / sửa gì            |
| 03/03 | Claude  | Gợi ý từ khoá tìm kiếm | Chương 2 (tìm tài liệu)| Tự tìm, đọc và chọn 18 bài          |
| 10/03 | Copilot | Viết hàm tiền xử lý   | src/preprocess.py     | Viết test, sửa lỗi tách từ          |</pre>
<p>Ngày càng nhiều nơi xử lý nghiêm việc nộp nội dung AI chưa kiểm tra. Ví dụ, arXiv đã tuyên bố cấm tác giả một năm nếu bài có dấu hiệu rõ của đầu ra AI chưa kiểm tra, trong đó có tài liệu tham khảo bịa.</p>
<h3>Quyền riêng tư & dữ liệu</h3>
<ul><li>Không dán họ tên, số điện thoại, email, điểm số của người tham gia khảo sát; thay bằng mã (P01, P02…).</li><li>Dữ liệu của doanh nghiệp / bệnh viện / đối tác: hỏi trước xem có được đưa lên dịch vụ AI không.</li></ul>
<h3>Viết & bảo vệ</h3>
<div class="pr" data-p="Đóng vai hội đồng bảo vệ [đồ án / khoá luận] ngành [ngành]. Đây là tóm tắt đề tài của tôi: [dán tóm tắt: vấn đề, phương pháp, kết quả, hạn chế].
Hỏi tôi từng câu một (tổng 8 câu), gồm: câu về động lực, câu “tại sao không dùng phương pháp X”, câu về dữ liệu và cách đánh giá, câu về hạn chế, và 1 câu bắt tôi giải thích một đoạn code hoặc công thức. Sau mỗi câu trả lời, nhận xét ngắn."></div>
<p class="more">🎞️ Làm slide bảo vệ: xem khoá <a href="../prompt_slide/prompt_slide.html#/l/8">Prompt tạo slide thuyết trình · Bài 9</a> (tình huống báo cáo đồ án nhóm).</p>`}
];

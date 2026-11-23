/* 10 bài của khoá "AI cho giáo viên" (ví dụ Tin học THPT + tình huống THCS).
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="sort|anatomy|khbd|tech|mcq|fb|tier|abc|tone|redesign"></div> = widget */
const LESSONS = [
{ id: 0, icon: "🧑‍🏫", t: "AI trong công việc của giáo viên", s: "Việc nên giao, việc phải giữ, bối cảnh chính sách hiện nay",
html: `
<p class="lead">Giáo viên làm rất nhiều việc ngoài giờ lên lớp: soạn kế hoạch bài dạy, ra đề, chấm bài, nhận xét, liên lạc phụ huynh, viết báo cáo. AI có thể rút ngắn đáng kể các việc này. Nhưng <b>hiểu học sinh, quyết định sư phạm và chịu trách nhiệm</b> vẫn là của giáo viên.</p>
<h3>Việc này có nên giao cho AI?</h3>
<div class="wg" data-wg="sort"></div>
<h3>Ba vai của AI với giáo viên</h3>
<div class="grid3">
<div class="card"><h4>✍️ Trợ lý soạn thảo</h4><ul><li>Bản nháp KHBD, phiếu học tập</li><li>Câu hỏi, đề, đáp án, rubric</li><li>Tin nhắn, thông báo, biên bản</li></ul></div>
<div class="card"><h4>🧠 Người cùng suy nghĩ</h4><ul><li>Gợi ý hoạt động, kỹ thuật dạy học</li><li>Phân tích tình huống lớp học</li><li>Phản biện kế hoạch bài dạy</li></ul></div>
<div class="card"><h4>🎭 Bạn tập dượt</h4><ul><li>Đóng vai học sinh hỏi khó</li><li>Đóng vai phụ huynh đang bức xúc</li><li>Đóng vai tổ trưởng góp ý giờ dạy</li></ul></div>
</div>
<h3>Bối cảnh: AI đang vào trường học</h3>
<ul>
<li>Tháng 4/2026, Bộ GD&ĐT lần đầu ban hành <b>khung năng lực số cho giáo viên và cán bộ quản lý</b>, gồm 6 miền với 20 năng lực thành phần, khuyến khích giáo viên ứng dụng AI vào dạy học.</li>
<li>Sau thí điểm năm học 2025–2026, <b>nội dung giáo dục AI được triển khai đại trà</b> ở các trường phổ thông từ năm học 2026–2027. Bộ yêu cầu tuân thủ quy định về bảo vệ dữ liệu cá nhân, sở hữu trí tuệ và an toàn thông tin.</li>
<li>Tháng 11/2026, Cục Nhà giáo và Cán bộ quản lý giáo dục (Bộ GD&ĐT) cùng Đại học RMIT Việt Nam ra mắt sổ tay hướng dẫn <b>“Nhà giáo ứng dụng trí tuệ nhân tạo (AI) trong giảng dạy và quản lý giáo dục”</b>.</li>
</ul>
<p class="note">⚠️ Văn bản và hướng dẫn thay đổi khá nhanh. Khi làm hồ sơ chính thức, hãy kiểm tra hướng dẫn mới nhất của Bộ, Sở và nhà trường; AI có thể không biết hoặc nhớ sai số hiệu văn bản.</p>
<p class="tip">💡 Nguyên tắc của khoá: <b>AI soạn nháp, giáo viên quyết định.</b> Mọi thứ đưa tới học sinh đều phải qua mắt bạn.</p>`},

{ id: 1, icon: "🧩", t: "Công thức prompt cho giáo viên", s: "Vai trò, bài & YCCĐ, học sinh, bối cảnh lớp, tài liệu, định dạng, tiêu chí",
html: `
<p class="lead">Prompt “soạn giáo án bài vòng lặp” sẽ cho ra một giáo án chung chung, có khi lệch chương trình. Điều AI thiếu là <b>bối cảnh lớp học của bạn</b>: học sinh nào, bài nào, yêu cầu cần đạt nào, phòng máy ra sao.</p>
<div class="wg" data-wg="anatomy"></div>
<table class="tbl">
<tr><th>Mảnh</th><th>Trả lời câu hỏi</th><th>Ví dụ</th></tr>
<tr><td><span class="pc c1">1 Vai trò</span></td><td>AI đóng vai ai?</td><td>“Bạn là giáo viên Tin học THPT nhiều kinh nghiệm dạy lập trình Python.”</td></tr>
<tr><td><span class="pc c2">2 Bài & YCCĐ</span></td><td>Dạy bài gì, học sinh cần đạt gì?</td><td>“Bài câu lệnh rẽ nhánh if, Tin học 10. YCCĐ: [dán đúng YCCĐ trong chương trình].”</td></tr>
<tr><td><span class="pc c3">3 Học sinh</span></td><td>Lớp mấy, trình độ, đặc điểm?</td><td>“Lớp 10, 40 em, khoảng 1/3 chưa từng lập trình.”</td></tr>
<tr><td><span class="pc c4">4 Bối cảnh lớp</span></td><td>Bao nhiêu tiết, thiết bị, hình thức?</td><td>“2 tiết, phòng máy 20 máy (2 em/máy), có máy chiếu.”</td></tr>
<tr><td><span class="pc c5">5 Tài liệu</span></td><td>Dựa vào đâu?</td><td>“Bám nội dung SGK [bộ sách] tôi dán dưới đây.”</td></tr>
<tr><td><span class="pc c6">6 Định dạng</span></td><td>Trả về ra sao?</td><td>“Theo khung KHBD: mỗi hoạt động có Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện.”</td></tr>
<tr><td><span class="pc c7">7 Tiêu chí</span></td><td>Thế nào là đạt?</td><td>“Mỗi hoạt động phải gắn với ít nhất một ý của YCCĐ; tổng thời gian đúng 90 phút.”</td></tr>
</table>
<h3>Đoạn bối cảnh dùng lại nhiều lần</h3>
<div class="pr" data-p="Bối cảnh dạy học của tôi (dùng cho cả cuộc trò chuyện này):
- Môn: [Tin học], cấp: [THPT / THCS], lớp đang dạy: [lớp].
- Bộ sách: [Cánh Diều / Kết nối tri thức / Chân trời sáng tạo / khác].
- Học sinh: [sĩ số, trình độ chung, nhóm cần lưu ý].
- Điều kiện: [phòng máy bao nhiêu máy, máy chiếu, mạng internet, thời lượng tiết].
- Định hướng: Chương trình GDPT 2018, dạy học phát triển phẩm chất và năng lực.
Khi tôi hỏi, hãy bám yêu cầu cần đạt tôi cung cấp; không tự thêm nội dung ngoài chương trình. Nếu thiếu thông tin, hỏi tôi trước."></div>
<p class="tip">💡 Với Claude, bạn có thể để đoạn bối cảnh này trong một <b>Project</b> cho từng lớp. Xem khoá <a href="../lam_viec_voi_claude/lam_viec_voi_claude.html">Làm việc với Claude theo project</a>.</p>`},

{ id: 2, icon: "📝", t: "Soạn kế hoạch bài dạy (KHBD) với AI", s: "Từ YCCĐ → mục tiêu → chuỗi hoạt động → chi tiết từng hoạt động",
html: `
<p class="lead">Khung KHBD phổ biến hiện nay là Phụ lục IV kèm Công văn 5512/BGDĐT-GDTrH (18/12/2020). Theo Công văn 2613/BGDĐT-GDTrH (23/6/2021), các phụ lục của Công văn 5512 được dùng để <b>tham khảo</b>, giáo viên chủ động điều chỉnh cho phù hợp. Nhà trường và tổ chuyên môn có thể có yêu cầu riêng, hãy theo đó.</p>
<h3>Bộ khung KHBD (Phụ lục IV)</h3>
<div class="wg" data-wg="khbd"></div>
<h3>Quy trình 4 lượt với AI</h3>
<ol class="flow">
<li><b>YCCĐ → Mục tiêu</b>: bạn dán YCCĐ đúng của chương trình; AI viết mục tiêu kiến thức, năng lực, phẩm chất.</li>
<li><b>Chuỗi hoạt động</b>: AI đề xuất 4 hoạt động + thời gian; bạn duyệt, sửa trước khi đi tiếp.</li>
<li><b>Chi tiết từng hoạt động</b>: a) Mục tiêu, b) Nội dung, c) Sản phẩm, d) Tổ chức thực hiện (4 bước).</li>
<li><b>Phiếu học tập & soát lại</b>: phiếu, câu hỏi, đáp án; AI tự soát đối chiếu YCCĐ và thời gian.</li>
</ol>
<div class="pr" data-p="Bạn là giáo viên [môn] THPT nhiều kinh nghiệm soạn KHBD theo Chương trình GDPT 2018.
Bài: [tên bài], lớp [lớp], [số] tiết. Yêu cầu cần đạt (đúng theo chương trình): [dán YCCĐ].
Học sinh: [đặc điểm]. Điều kiện: [phòng máy / máy chiếu …].
Lượt này CHỈ làm 2 việc:
(1) Viết mục tiêu: kiến thức; năng lực chung; năng lực đặc thù môn [môn]; phẩm chất — mỗi mục tiêu bắt đầu bằng động từ đo được và gắn với một ý của YCCĐ.
(2) Đề xuất chuỗi 4 hoạt động (Mở đầu, Hình thành kiến thức mới, Luyện tập, Vận dụng) kèm thời gian từng hoạt động, tổng đúng [số phút] phút.
Chưa viết chi tiết hoạt động. Nếu YCCĐ chưa rõ, hãy hỏi tôi."></div>
<div class="pr" data-p="Chuỗi hoạt động đã ổn. Giờ viết chi tiết Hoạt động [số]: [tên hoạt động] theo đúng 4 mục:
a) Mục tiêu (gắn ý nào của YCCĐ), b) Nội dung (câu hỏi / nhiệm vụ cụ thể giao cho học sinh), c) Sản phẩm (học sinh phải nộp / trình bày gì, tiêu chí đạt), d) Tổ chức thực hiện theo 4 bước: chuyển giao nhiệm vụ; học sinh thực hiện nhiệm vụ; báo cáo, thảo luận; kết luận, nhận định.
Ghi rõ giáo viên nói / làm gì, học sinh làm gì, thời gian từng bước."></div>
<p class="more">🛠️ Dùng <a href="#/khbd">Trợ lý soạn KHBD</a> để điền thông tin bài một lần và nhận đủ chuỗi prompt.</p>
<p class="note">⚠️ AI không có trong tay chương trình môn học chính xác của bạn. <b>Luôn tự dán YCCĐ</b> từ chương trình / sách giáo viên, đừng để AI tự nghĩ ra YCCĐ.</p>`},

{ id: 3, icon: "🎲", t: "Hoạt động học tích cực & phiếu học tập", s: "Chọn kỹ thuật dạy học theo mục tiêu, hoạt động đặc trưng môn Tin",
html: `
<p class="lead">AI rất giỏi gợi ý <b>nhiều phương án hoạt động</b>. Việc của bạn là chọn cái phù hợp với lớp mình: sĩ số, thời gian, thiết bị, tính cách học sinh.</p>
<h3>Chọn kỹ thuật theo mục tiêu</h3>
<div class="wg" data-wg="tech"></div>
<h3>Hoạt động đặc trưng khi dạy Tin học</h3>
<table class="tbl sm">
<tr><td><b>Unplugged</b> (không máy tính)</td><td>Mô phỏng thuật toán bằng thẻ, đóng vai “máy tính” chạy lệnh</td></tr>
<tr><td><b>Lập trình cặp</b> (pair programming)</td><td>Một em gõ, một em quan sát và góp ý, đổi vai sau 10 phút</td></tr>
<tr><td><b>Sắp xếp code</b> (Parsons problems)</td><td>Cho các dòng lệnh bị xáo trộn, học sinh sắp lại cho đúng</td></tr>
<tr><td><b>Săn lỗi</b> (debug challenge)</td><td>Cho chương trình có lỗi cố ý, nhóm nào tìm và sửa nhanh nhất</td></tr>
<tr><td><b>Dự đoán – chạy – giải thích</b></td><td>Đoán kết quả trước, chạy thử, giải thích chỗ khác dự đoán</td></tr>
</table>
<div class="pr" data-p="Với mục tiêu: [mục tiêu của hoạt động] (bài [tên bài], lớp [lớp], [số] phút, [điều kiện phòng máy]), hãy đề xuất 3 phương án hoạt động khác nhau (ví dụ: 1 unplugged, 1 lập trình cặp, 1 trò chơi / thử thách). Mỗi phương án: cách tổ chức từng bước, sản phẩm học sinh, ưu và nhược điểm với lớp đông, khó khăn có thể gặp và cách xử lý."></div>
<div class="pr" data-p="Soạn phiếu học tập cho hoạt động [tên hoạt động]: tiêu đề, mục tiêu ngắn, 3–4 nhiệm vụ từ dễ đến khó (có 1 nhiệm vụ mở rộng cho học sinh khá giỏi), chỗ trống để học sinh ghi kết quả, và đáp án / gợi ý chấm riêng cho giáo viên. Ngôn ngữ phù hợp học sinh lớp [lớp], vừa 1 trang A4."></div>`},

{ id: 4, icon: "🧮", t: "Câu hỏi, ma trận đề & đề kiểm tra", s: "3 dạng trắc nghiệm theo Công văn 7991, mức độ Biết – Hiểu – Vận dụng, viết câu hỏi tốt",
html: `
<p class="lead">Công văn 7991/BGDĐT-GDTrH (17/12/2024) hướng dẫn cấu trúc đề kiểm tra định kỳ mới, áp dụng từ học kỳ 2 năm học 2024–2025. AI giúp rất nhiều trong việc viết câu hỏi, nhưng <b>ma trận và bản đặc tả</b> nên do bạn quyết định.</p>
<h3>Cấu trúc đề định kỳ THPT thường gặp (7 điểm trắc nghiệm – 3 điểm tự luận)</h3>
<table class="tbl sm">
<tr><th>Phần</th><th>Dạng</th><th>Điểm</th></tr>
<tr><td rowspan="3">Trắc nghiệm khách quan</td><td>Nhiều lựa chọn (chọn 1 đáp án)</td><td>3</td></tr>
<tr><td>Đúng – Sai (mỗi câu 4 ý a, b, c, d)</td><td>2</td></tr>
<tr><td>Trả lời ngắn</td><td>2</td></tr>
<tr><td>Tự luận</td><td>Câu hỏi / bài tập tự luận</td><td>3</td></tr>
</table>
<p>Môn không dùng dạng trả lời ngắn thì chuyển điểm phần đó sang dạng Đúng – Sai. Tỉ lệ mức độ hay dùng trong ma trận tham khảo là khoảng <b>40% Biết – 30% Hiểu – 30% Vận dụng</b>; một số Sở / trường quy định khác (ví dụ Biết + Hiểu 70%, Vận dụng 30%), cấp THCS cũng có hướng dẫn riêng. <b>Luôn theo hướng dẫn của Sở và tổ chuyên môn.</b> Từ 01/12/2026, theo Thông tư 89/2026/TT-BGDĐT, học sinh lớp 9 và lớp 12 kiểm tra cuối kỳ theo đề chung của Sở GD&ĐT.</p>
<p class="more">🧮 Dùng <a href="#/matrix">Công cụ ma trận đề</a>: nhập chủ đề và số tiết, công cụ chia số câu theo dạng, mức độ và tạo prompt viết bản đặc tả + câu hỏi.</p>
<h3>Câu hỏi này có vấn đề gì?</h3>
<div class="wg" data-wg="mcq"></div>
<h3>Prompt viết câu hỏi theo đặc tả</h3>
<div class="pr" data-p="Bạn là giáo viên [môn] ra đề kiểm tra theo Công văn 7991. Viết [số] câu trắc nghiệm nhiều lựa chọn cho YCCĐ: “[dán YCCĐ]”, mức độ [Biết / Hiểu / Vận dụng], lớp [lớp].
Yêu cầu mỗi câu: 4 phương án, đúng 1 đáp án; phương án nhiễu dựa trên lỗi sai thường gặp của học sinh (ghi rõ lỗi nào); không dùng “tất cả các đáp án trên”; độ dài các phương án tương đương; không có từ gợi ý đáp án.
Trình bày: câu hỏi, 4 phương án, đáp án, giải thích ngắn vì sao từng phương án nhiễu sai."></div>
<div class="pr" data-p="Viết [số] câu Đúng – Sai cho YCCĐ “[dán YCCĐ]”, lớp [lớp]. Mỗi câu gồm một ngữ cảnh / đoạn code ngắn và 4 ý a, b, c, d, độ khó tăng dần (a Biết, b–c Hiểu, d Vận dụng). Ghi đáp án Đ/S từng ý và giải thích. Với môn Tin học, nếu có code Python, hãy chạy thử trong đầu và kiểm tra kỹ kết quả."></div>
<p class="note">⚠️ Với câu hỏi có code, tính toán hay số liệu: <b>tự chạy thử / tự giải lại</b> trước khi dùng. AI có thể đưa đáp án sai rất tự tin.</p>`},

{ id: 5, icon: "📋", t: "Rubric, chấm bài & nhận xét", s: "Rubric phân tích, AI chấm nháp, nhận xét giúp học sinh tiến bộ",
html: `
<p class="lead">Đánh giá học sinh THCS, THPT theo Thông tư 22/2021/TT-BGDĐT (kết hợp đánh giá bằng nhận xét và bằng điểm số), được sửa đổi, bổ sung bởi Thông tư 89/2026/TT-BGDĐT có hiệu lực từ 01/12/2026 (bổ sung học bạ số, kiểm tra định kỳ trên máy tính, học sinh lớp 9 và 12 kiểm tra cuối kỳ theo đề chung của Sở). AI giúp bạn <b>xây rubric rõ ràng</b> và <b>viết nhận xét cụ thể</b>, còn điểm số và kết luận cuối cùng là của bạn.</p>
<h3>Rubric phân tích</h3>
<div class="pr" data-p="Xây rubric chấm sản phẩm [tên sản phẩm: chương trình Python / bài thuyết trình nhóm / sản phẩm dự án] của học sinh lớp [lớp], gắn với YCCĐ: “[dán YCCĐ]”.
Dạng bảng: Tiêu chí (3–5 tiêu chí) | Mức 1 | Mức 2 | Mức 3 | Mức 4 | Điểm. Mô tả mỗi mức bằng hành vi quan sát được (không dùng từ mơ hồ như “tốt”, “khá”). Thêm 1 phiên bản rút gọn bằng ngôn ngữ học sinh để phát trước cho các em tự đánh giá."></div>
<h3>Nhận xét giúp học sinh tiến bộ</h3>
<div class="wg" data-wg="fb"></div>
<div class="pr" data-p="Dưới đây là sản phẩm của một học sinh (đã ẩn tên, ký hiệu HS07) và rubric chấm. Hãy chấm NHÁP theo từng tiêu chí, trích dẫn chỗ cụ thể trong bài làm làm căn cứ, và viết nhận xét 3 phần: (1) điều em làm tốt, (2) 1–2 điều cần cải thiện kèm gợi ý cụ thể, (3) một bước tiếp theo em có thể làm ngay. Giọng khích lệ, xưng “thầy/cô – em”.
Rubric: [dán]
Bài làm: [dán]"></div>
<p class="note">⚠️ AI chấm chỉ là <b>bản nháp</b>. Đọc lại bài, đối chiếu rubric và tự quyết định điểm. Không dán họ tên, mã định danh hay ảnh học sinh vào AI.</p>`},

{ id: 6, icon: "🪜", t: "Dạy học phân hoá & hỗ trợ học sinh", s: "Một nhiệm vụ, ba mức; giải thích nhiều cách; hỗ trợ học sinh gặp khó khăn",
html: `
<p class="lead">Một lớp 40 em có em chưa gõ nổi lệnh <code>print</code>, có em đã tự học xong vòng lặp. AI giúp bạn tạo nhanh <b>nhiều phiên bản</b> của cùng một nhiệm vụ, điều trước đây tốn rất nhiều thời gian.</p>
<h3>Cùng một mục tiêu, ba mức nhiệm vụ</h3>
<div class="wg" data-wg="tier"></div>
<div class="pr" data-p="Mục tiêu: [mục tiêu bài học]. Nhiệm vụ gốc: [nhiệm vụ].
Tạo 3 phiên bản nhiệm vụ cho 3 nhóm học sinh, cùng hướng tới mục tiêu trên:
- Mức 1 (cần hỗ trợ): có code / ví dụ mẫu, chỉ cần sửa hoặc điền chỗ trống, có gợi ý từng bước.
- Mức 2 (cơ bản): làm theo yêu cầu, có 1 gợi ý.
- Mức 3 (nâng cao): bài mở, có thêm điều kiện hoặc yêu cầu tối ưu.
Kèm tiêu chí hoàn thành chung cho cả lớp và đáp án tham khảo cho giáo viên."></div>
<div class="pr" data-p="Một số học sinh lớp [lớp] chưa hiểu [khái niệm] sau khi tôi giảng theo cách [cách đã giảng]. Đề xuất 3 cách giải thích khác: một ví dụ đời thường, một hoạt động trực quan / unplugged, một hình vẽ hoặc sơ đồ (mô tả để tôi vẽ lên bảng). Mỗi cách kèm 1 câu hỏi kiểm tra nhanh để biết học sinh đã hiểu chưa."></div>
<p class="more">🧠 Hiểu vì sao học sinh tuổi 11–15 hành động như vậy: xem khoá <a href="../tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html">Hiểu & dạy học sinh THCS</a>.</p>`},

{ id: 7, icon: "🧭", t: "Xử lý tình huống sư phạm với AI", s: "Phân tích ABC, AI đóng vai học sinh / phụ huynh để tập ứng xử",
html: `
<p class="lead">Tình huống lớp học cần phản ứng trong vài giây, khó tập trước. AI có thể làm <b>bạn tập dượt</b>: đóng vai học sinh, phụ huynh, đồng nghiệp để bạn luyện cách nói, và giúp bạn <b>phân tích</b> sau khi sự việc xảy ra.</p>
<h3>Phân tích hành vi theo mô hình ABC</h3>
<p>Mô hình ABC (Antecedent – Behavior – Consequence: tác nhân – hành vi – hệ quả) giúp nhìn hành vi một cách bình tĩnh: điều gì xảy ra trước, học sinh làm gì, sau đó điều gì xảy ra khiến hành vi được duy trì.</p>
<div class="wg" data-wg="abc"></div>
<div class="pr" data-p="Tôi là giáo viên [môn] lớp [lớp]. Tình huống (đã ẩn danh): [mô tả: trước đó điều gì xảy ra, học sinh làm gì, tôi và cả lớp phản ứng thế nào].
Phân tích theo ABC: tác nhân có thể là gì, hành vi giúp học sinh “được” điều gì (chú ý, né tránh việc khó, được bạn bè công nhận…), hệ quả nào đang vô tình duy trì hành vi. Đề xuất: 2 cách xử lý ngay tại lớp, 1 cách trao đổi riêng sau giờ, 1 điều chỉnh lâu dài. Lưu ý điều gì KHÔNG nên làm.
Đừng chẩn đoán bệnh lý; nếu có dấu hiệu cần chuyên gia (tâm lý, y tế, an toàn), hãy nói rõ."></div>
<h3>AI đóng vai để bạn tập nói</h3>
<div class="pr" data-p="Đóng vai [một phụ huynh đang bức xúc vì con bị điểm thấp / một học sinh lớp 8 cãi lại khi bị nhắc nhở]. Bối cảnh: [mô tả ngắn]. Hãy phản ứng như người thật, không quá dễ chịu. Tôi sẽ trả lời như giáo viên. Sau khoảng 6 lượt, dừng vai và nhận xét: câu nào của tôi làm căng thẳng tăng / giảm, gợi ý cách nói khác."></div>
<p class="more">🧭 Luyện với 10 tình huống có sẵn ở <a href="#/case">Phòng tình huống</a>. Nền tảng tâm lý: khoá <a href="../tam_ly_hoc/tam_ly_hoc_hanh_vi.html">Tâm lý học hành vi</a>.</p>
<p class="note">⚠️ Tình huống có dấu hiệu bạo lực, xâm hại, tự gây hại hoặc khủng hoảng tâm lý: không xử lý một mình bằng AI. Báo ngay ban giám hiệu, giáo viên chủ nhiệm, nhân viên tư vấn tâm lý học đường và gia đình theo quy trình của trường.</p>`},

{ id: 8, icon: "✉️", t: "Liên lạc phụ huynh & công việc hành chính", s: "Tin nhắn đúng giọng, thông báo, biên bản, kế hoạch, báo cáo",
html: `
<p class="lead">Một tin nhắn cho phụ huynh viết vội có thể gây hiểu lầm cả tuần. AI giúp bạn chọn giọng phù hợp và soạn nhanh văn bản hành chính, nhưng thông tin cụ thể phải do bạn điền và kiểm tra.</p>
<h3>Cùng một nội dung, ba giọng</h3>
<div class="wg" data-wg="tone"></div>
<div class="pr" data-p="Soạn tin nhắn gửi phụ huynh (qua Zalo / sổ liên lạc điện tử), tối đa 80 chữ, giọng tôn trọng, khách quan, hướng tới hợp tác.
Nội dung: [sự việc cụ thể, ngày giờ], điều tôi đã làm ở lớp: [ … ], điều tôi mong phụ huynh phối hợp: [ … ].
Tránh từ ngữ quy kết tính cách (lười, hư…), chỉ mô tả hành vi. Đưa 2 phiên bản: ngắn gọn và chi tiết hơn."></div>
<h3>Văn bản hành chính</h3>
<div class="pr" data-p="Từ ghi chú cuộc họp tổ chuyên môn dưới đây, viết biên bản theo mẫu: thời gian, địa điểm, thành phần, nội dung (theo từng vấn đề), kết luận, phân công. Giữ nguyên số liệu và tên công việc; chỗ thiếu thông tin ghi [CẦN BỔ SUNG].
Ghi chú: [dán]"></div>
<div class="pr" data-p="Soạn khung kế hoạch [hoạt động trải nghiệm / ngoại khoá / ôn tập] cho lớp [lớp]: mục đích – yêu cầu, thời gian, địa điểm, nội dung và tiến trình, phân công, kinh phí (để trống), dự trù rủi ro và cách xử lý. Ngắn gọn, đúng văn phong hành chính trong trường học."></div>
<p class="note">⚠️ Văn bản có số hiệu, trích dẫn quy định, số liệu thống kê: kiểm tra lại với văn bản gốc. Không dán danh sách học sinh kèm thông tin cá nhân vào AI.</p>`},

{ id: 9, icon: "⚖️", t: "Đạo đức, dữ liệu học sinh & dạy học sinh dùng AI", s: "Bảo vệ dữ liệu cá nhân, kiểm chứng, bài tập khó “làm hộ”, hướng dẫn học sinh",
html: `
<p class="lead">Giáo viên vừa là người dùng AI, vừa là người <b>làm gương</b> và <b>hướng dẫn học sinh</b> dùng AI. Ba nguyên tắc: bảo vệ học sinh, kiểm chứng nội dung, minh bạch.</p>
<h3>Bảo vệ dữ liệu học sinh</h3>
<ul>
<li>Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15) có hiệu lực từ 01/01/2026, có quy định riêng về bảo vệ dữ liệu cá nhân của trẻ em. Ví dụ, công bố thông tin đời sống riêng tư của trẻ từ đủ 7 tuổi phải có sự đồng ý của trẻ và người đại diện theo pháp luật.</li>
<li>Thực hành an toàn: <b>ẩn danh</b> trước khi dán (HS01, HS02…), không dán ảnh, giọng nói, điểm số kèm tên, thông tin gia đình, sức khoẻ của học sinh.</li>
<li>Dùng tài khoản / công cụ do nhà trường cho phép khi xử lý dữ liệu học tập.</li>
</ul>
<h3>Kiểm chứng & bản quyền</h3>
<ul>
<li>AI có thể sai kiến thức, sai đáp án, bịa nguồn. Mọi nội dung đưa tới học sinh: <b>tự đọc lại, tự giải lại</b>.</li>
<li>Hình ảnh, đoạn trích lấy từ nguồn ngoài: ghi nguồn, kiểm tra giấy phép.</li>
</ul>
<h3>Bài tập khó “nhờ AI làm hộ”</h3>
<div class="wg" data-wg="redesign"></div>
<h3>Dạy học sinh dùng AI</h3>
<div class="pr" data-p="Soạn một hoạt động 15 phút cho học sinh lớp [lớp] về cách dùng AI để HỌC chứ không để làm hộ: học sinh so sánh hai cách hỏi AI cùng một bài tập (hỏi đáp án vs. nhờ gợi ý từng bước), thảo luận cách nào giúp mình học được, rồi cùng xây 3–5 quy tắc dùng AI của lớp. Kèm phiếu học tập và câu hỏi thảo luận."></div>
<p class="more">🧑‍🏫 Nội dung chi tiết về học cùng AI (dùng để dạy lại học sinh): khoá <a href="../hoc_cung_ai/hoc_cung_ai.html">Học cùng AI</a>.</p>
<p class="tip">💡 Khi dùng AI để soạn tài liệu, hãy nói với học sinh một cách tự nhiên: “Phiếu này thầy/cô có dùng AI hỗ trợ và đã kiểm tra lại.” Minh bạch là cách dạy liêm chính hiệu quả nhất.</p>`}
];

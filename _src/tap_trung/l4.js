/* ===== Phần 4–6: Luyện tăng dần, Cơ thể & tâm trí, Tổng hợp (bài 15–23) ===== */
LESSONS.push(
{ id: 15, icon: "📶", t: "Nguyên tắc luyện chịu nhiễu tăng dần", s: "Quen dần (habituation), tăng tải từ từ, và giới hạn của “luyện não”",
html: `
<p class="lead">Giống tập tạ: bắt đầu nhẹ, chỉ tăng khi đã làm chắc ở mức hiện tại. Phòng luyện của khoá có 8 cấp tiếng ồn, và bạn chỉ lên cấp khi kết quả gần bằng lúc yên tĩnh.</p>
<h3>Quen dần: vì sao tiếng ồn bớt “to” theo thời gian</h3>
<p>Khi một âm thanh mới xuất hiện, bạn có <b>phản xạ định hướng</b> (orienting response): quay đầu, chú ý, nhịp tim thay đổi. Nếu âm đó lặp lại mà không mang ý nghĩa gì, phản xạ <b>giảm dần</b>; đó là <b>quen dần</b> (habituation). Nhưng khi âm thay đổi (khác giọng, khác nhịp), phản xạ lại bật lên. Đây là lý do:</p>
<ul><li>Tiếng quạt đều thì quen rất nhanh.</li><li>Tiếng người nói thì khó quen, vì nó <b>luôn thay đổi</b>.</li><li>Tiếng thông báo, tiếng động bất ngờ gần như không bao giờ quen hết.</li></ul>
<h3>8 cấp trong Phòng luyện</h3>
<table class="tbl sm"><tr><th>Cấp</th><th>Âm thanh</th><th>Thử thách</th></tr>
<tr><td>1</td><td>Yên lặng</td><td>Đo mức nền của bạn</td></tr>
<tr><td>2</td><td>Tiếng hồng đều, nhỏ</td><td>Ồn đều dễ quen</td></tr>
<tr><td>3</td><td>Quán cà phê xa: rì rầm nhiều người, tiếng ly tách thưa</td><td>Tiếng người không rõ lời</td></tr>
<tr><td>4</td><td>Đường phố: xe chạy, thỉnh thoảng còi</td><td>Ồn ngắt quãng</td></tr>
<tr><td>5</td><td>Văn phòng: rì rầm, bàn phím, thông báo thưa</td><td>Thêm âm giật chú ý</td></tr>
<tr><td>6</td><td>Quán đông: rì rầm lớn hơn, nhiều ly tách và thông báo</td><td>Nhiều sự kiện hơn</td></tr>
<tr><td>7</td><td>Có người đọc câu rõ lời (giọng máy) giữa nền quán</td><td>Tiếng nói rõ lời</td></tr>
<tr><td>8</td><td>Hỗn hợp: giọng đọc, thông báo dày, tiếng động bất ngờ</td><td>Khó nhất</td></tr></table>
<h3>Quy tắc lên cấp: 90% mức nền</h3>
<ol class="flow">
<li>Làm mỗi bài đo ít nhất <b>2 lần trong yên lặng</b> (cấp 1). Lần đầu thường thấp vì chưa quen bài; khoá lấy trung bình các lần gần nhất làm <b>mức nền</b>.</li>
<li>Ở mỗi cấp, khi một lượt đạt <b>≥ 90% mức nền</b> của bài đó, cấp tiếp theo được mở.</li>
<li>Nếu tụt dưới 80% hai lần liên tiếp ở một cấp, hãy quay lại cấp dưới vài buổi. Đây là tập luyện, không phải thi.</li>
</ol>
<h3>Một lời trung thực về “luyện não”</h3>
<p>Tổng quan lớn của Simons và cộng sự (2016) về các chương trình luyện trí não thương mại kết luận: người tập <b>giỏi lên rõ ở chính bài đã tập</b>, có ít bằng chứng hơn cho việc giỏi lên ở bài tương tự, và rất ít bằng chứng cho việc giỏi lên ở những việc khác hẳn trong đời sống. Vì vậy Phòng luyện được thiết kế theo hướng:</p>
<div class="grid2">
<div class="card"><h4>🎯 Điều Phòng luyện làm được</h4><ul><li>Cho bạn <b>thấy</b> loại tiếng ồn nào ảnh hưởng mình nhiều nhất</li><li>Tập kỹ năng <b>quay về</b> khi bị giật chú ý</li><li>Giúp bạn bớt sợ, bớt bực với tiếng ồn (cảm giác kiểm soát)</li></ul></div>
<div class="card"><h4>🤝 Điều cần làm kèm</h4><ul><li>Luyện <b>với việc thật</b>: dùng Phiên tập trung (âm nền + việc học thật)</li><li>Áp dụng thứ bậc kiểm soát (bài 7) trước</li><li>Ngủ đủ, vận động (bài 19–20)</li></ul></div>
</div>
<div class="note">🔊 An toàn: tiếng ồn trong Phòng luyện được tạo ra để <b>gây phân tâm</b>, không cần to. Đặt âm lượng máy ở mức nói chuyện bình thường vẫn nghe rõ. Nếu thấy khó chịu, ù tai, đau đầu: dừng.</div>`},

{ id: 16, icon: "🧪", t: "Các bài đo trong Phòng luyện", s: "SART, Flanker, trừ 7, nhớ dãy số, đọc hiểu: mỗi bài đo cái gì",
html: `
<p class="lead">Năm bài đo dựa trên các nhiệm vụ quen thuộc trong nghiên cứu tâm lý học nhận thức, rút gọn cho vừa 1–3 phút. Mỗi bài “nhạy” với một kiểu tiếng ồn khác nhau.</p>
<table class="tbl"><tr><th>Bài</th><th>Cách làm</th><th>Đo gì</th><th>Nhạy với</th></tr>
<tr><td><b>🎯 SART</b><br><small>Robertson và cộng sự, 1997</small></td><td>Số 1–9 hiện liên tục; bấm cho mọi số <b>trừ số 3</b></td><td>Chú ý duy trì, kiềm chế phản ứng “theo quán tính”</td><td>Thông báo, tiếng động bất ngờ, tâm trí lang thang</td></tr>
<tr><td><b>➡️ Flanker</b><br><small>Eriksen & Eriksen, 1974</small></td><td>Chọn hướng mũi tên <b>ở giữa</b>, bỏ qua các mũi tên hai bên</td><td>Chú ý chọn lọc, gạt nhiễu thị giác</td><td>Mệt mỏi, hưng phấn quá cao</td></tr>
<tr><td><b>➖ Trừ 7</b></td><td>Từ một số có 3 chữ số, trừ 7 liên tục và gõ kết quả</td><td>Trí nhớ làm việc + tính nhẩm</td><td>Tiếng người nói, âm giật chú ý</td></tr>
<tr><td><b>🔢 Nhớ dãy số</b></td><td>7 chữ số hiện lần lượt, gõ lại <b>đúng thứ tự</b></td><td>Trí nhớ ngắn hạn theo thứ tự</td><td><b>Rất nhạy với tiếng nói</b> (bài 4)</td></tr>
<tr><td><b>📖 Đọc hiểu</b></td><td>Đọc 2 đoạn ngắn, trả lời câu hỏi</td><td>Việc gần với học thật nhất</td><td>Tiếng nói rõ lời, nhạc có lời</td></tr></table>
<h3>Điểm được tính thế nào?</h3>
<ul>
<li><b>SART</b>: tỉ lệ lượt đúng (bấm khi cần bấm, không bấm số 3). Kèm số lần “lỡ tay” bấm số 3 và độ dao động thời gian phản ứng: dao động lớn thường là dấu hiệu tâm trí đang trôi.</li>
<li><b>Flanker</b>: số câu đúng mỗi phút thời gian phản ứng (rate-correct score), gộp cả tốc độ lẫn độ chính xác. Kèm “chi phí nhiễu”: chậm hơn bao nhiêu khi mũi tên hai bên ngược chiều.</li>
<li><b>Trừ 7</b>: số đáp án đúng mỗi phút.</li>
<li><b>Nhớ dãy số</b>: tỉ lệ chữ số đúng vị trí.</li>
<li><b>Đọc hiểu</b>: tỉ lệ câu trả lời đúng.</li>
</ul>
<p>Điểm quan trọng nhất là <b>% so với mức nền</b> của chính bạn ở cùng bài. 95% nghĩa là tiếng ồn ở cấp đó gần như không ảnh hưởng tới bạn; 70% nghĩa là nó lấy đi gần một phần ba hiệu suất.</p>
<h3>Đo cho đúng</h3>
<div class="grid2">
<div class="card"><h4>📏 Giữ điều kiện giống nhau</h4><ul><li>Cùng thiết bị, cùng tai nghe/loa, cùng mức âm lượng</li><li>Cùng khoảng thời gian trong ngày nếu được</li><li>Không đo ngay sau khi vừa thức khuya</li></ul></div>
<div class="card"><h4>📈 Hiểu “hiệu ứng luyện tập”</h4><ul><li>Bạn sẽ khá lên ở các bài này chỉ vì <b>quen bài</b></li><li>Nên thỉnh thoảng đo lại cấp 1 để cập nhật mức nền</li><li>So sánh cấp cao với mức nền <b>gần đây</b>, không phải mức nền tuần đầu</li></ul></div>
</div>
<div class="tip">💡 Thí nghiệm nhỏ nên thử: làm bài <b>Nhớ dãy số</b> ở cấp 1 và cấp 7. Đa số người sẽ thấy tụt rõ ở cấp 7 dù “cố không nghe”. Đó chính là hiệu ứng âm thanh không liên quan, đo trên chính bạn.</div>`},

{ id: 17, icon: "🗓️", t: "Lộ trình 4 tuần", s: "Mỗi ngày 10–30 phút: bài học + một lượt luyện + một phiên làm việc thật",
html: `
<p class="lead">Lộ trình gồm 28 ngày, mỗi ngày một nhiệm vụ ngắn. Tiến độ được lưu trong trang <a href="#/plan">Lộ trình 4 tuần</a>; lỡ một ngày thì làm tiếp ngày sau, đừng bỏ.</p>
<div class="grid2">
<div class="card"><h4>Tuần 1 · Đo & dọn môi trường</h4><ul><li>Đo mức nền 5 bài ở cấp 1 (2 lượt mỗi bài trong vài ngày)</li><li>Kiểm kê tiếng ồn, thiết lập điện thoại</li><li>Phiên tập trung 25 phút với âm nền</li></ul></div>
<div class="card"><h4>Tuần 2 · Ồn đều & rì rầm</h4><ul><li>Luyện cấp 2–3</li><li>Kế hoạch Nếu… thì…, bãi đỗ ý nghĩ</li><li>Phiên tập trung 30–40 phút với việc thật</li></ul></div>
<div class="card"><h4>Tuần 3 · Ồn ngắt quãng</h4><ul><li>Luyện cấp 4–6, tập “quay về nhanh”</li><li>Thử khối 50 phút; nghỉ đúng cách</li><li>Chánh niệm với âm thanh 5 phút/ngày</li></ul></div>
<div class="card"><h4>Tuần 4 · Tiếng nói & tổng hợp</h4><ul><li>Luyện cấp 7–8 (nếu đã mở)</li><li>Đo lại mức nền, so sánh với tuần 1</li><li>Viết kế hoạch tập trung cá nhân (bài 24)</li></ul></div>
</div>
<h3>Một buổi luyện mẫu (15–20 phút)</h3>
<ol class="flow">
<li><b>2 phút</b>: thở chậm hoặc nghe âm thanh xung quanh có chủ đích (bài 21).</li>
<li><b>5–8 phút</b>: 2–3 bài đo ở cấp hiện tại.</li>
<li><b>Ghi một dòng</b>: loại âm nào kéo mình đi nhiều nhất? Mình đã làm gì để quay về?</li>
<li>Nếu còn thời gian: một <a href="#/mix">Phiên tập trung</a> với việc học thật, có chấm điểm cuối phiên.</li>
</ol>
<h3>Đừng tập kiểu này</h3>
<ul><li>❌ Bật cấp 8 to hết cỡ “cho quen”: hại tai, gây căng thẳng, và không tăng kỹ năng.</li><li>❌ Chỉ tập trong Phòng luyện mà không đổi gì trong môi trường thật.</li><li>❌ Bỏ ngủ để tập: thiếu ngủ làm sụt chú ý nhiều hơn bất kỳ tiếng ồn nào (bài 19).</li></ul>
<div class="tip">💡 Ghi nhận tiến bộ bằng câu hỏi: “Tuần này, mình có làm được việc gì ở chỗ ồn mà tuần đầu không làm được không?” Thay đổi trong đời thật mới là mục tiêu, không phải điểm số.</div>`},

{ id: 18, icon: "😴", t: "Giấc ngủ: nền móng của sự chú ý", s: "Thiếu ngủ phá sự chú ý mạnh hơn mọi tiếng ồn",
html: `
<p class="lead">Nếu chỉ được chọn một việc để cải thiện sự tập trung, hãy chọn giấc ngủ. Mọi kỹ thuật khác trong khoá đều chạy trên nền này.</p>
<h3>Bằng chứng</h3>
<p>Lim và Dinges (2010) tổng hợp 70 bài báo (147 bài đo nhận thức) về thiếu ngủ ngắn hạn. Ảnh hưởng <b>lớn nhất</b> nằm ở <b>những lần “mất sóng”</b> trong các bài chú ý đơn giản (chú ý duy trì), trong khi suy luận phức tạp bị ảnh hưởng ít hơn nhiều. Nói cách khác: thiếu ngủ không làm bạn “ngu đi” ngay, mà làm bạn <b>trôi đi</b> từng lúc, không đoán trước được.</p>
<p>Các tổ chức y học giấc ngủ khuyến nghị người lớn ngủ <b>ít nhất 7 giờ</b> mỗi đêm một cách đều đặn. Ngủ bù cuối tuần không bù hết được việc thiếu ngủ cả tuần.</p>
<div class="wg" data-wg="sleep"></div>
<h3>Thói quen giúp ngủ tốt</h3>
<div class="grid2">
<div class="card"><h4>⏰ Đều đặn</h4><ul><li>Giờ thức dậy cố định, kể cả cuối tuần (lệch không quá 1 giờ)</li><li>Ánh sáng ban ngày buổi sáng giúp đồng hồ sinh học ổn định</li></ul></div>
<div class="card"><h4>☕ Caffeine</h4><ul><li>Thời gian bán thải trung bình khoảng 5 giờ (rất khác nhau giữa người)</li><li>Tránh cà phê, trà đặc, nước tăng lực trong ~6–8 giờ trước khi ngủ</li></ul></div>
<div class="card"><h4>📱 Buổi tối</h4><ul><li>Dừng việc gây căng thẳng (email công việc, tin tức) 30–60 phút trước ngủ</li><li>Sạc điện thoại ngoài tầm với giường</li></ul></div>
<div class="card"><h4>🛏️ Phòng ngủ</h4><ul><li>Tối, mát, yên tĩnh; nút tai hoặc âm đều nhỏ nếu phòng ồn</li><li>Không nằm trằn trọc quá lâu: dậy làm việc nhẹ rồi quay lại khi buồn ngủ</li></ul></div>
</div>
<h3>Ngủ trưa</h3>
<p>Một giấc ngắn 10–20 phút đầu giờ chiều giúp tỉnh táo hơn mà ít bị “ngái ngủ”. Ngủ trưa quá dài hoặc quá muộn có thể làm khó ngủ ban đêm.</p>
<div class="note">🩺 Nếu bạn ngủ đủ giờ mà ban ngày vẫn buồn ngủ rũ rượi, ngáy to, ngừng thở khi ngủ, hoặc mất ngủ kéo dài nhiều tuần, hãy đi khám. Đây là những vấn đề y tế có cách điều trị, không phải chuyện “thiếu ý chí”.</div>`},

{ id: 19, icon: "🏃", t: "Vận động & cơ thể", s: "Một buổi vận động ngắn giúp chút ít; vận động đều đặn giúp nhiều hơn",
html: `
<p class="lead">Ngồi một chỗ ba tiếng liền vừa mỏi lưng vừa mỏi đầu. Vận động là cách rẻ nhất để “đặt lại” mức hưng phấn (bài 2).</p>
<h3>Bằng chứng về một buổi vận động</h3>
<p>Tổng hợp của Chang và cộng sự (2012) trên 79 nghiên cứu cho thấy một buổi vận động có ảnh hưởng <b>tích cực nhưng nhỏ</b> đến kết quả các bài nhận thức. Một tổng hợp các tổng hợp năm 2025 (30 phân tích gộp, hơn 18.000 người) ước tính hiệu quả ở mức <b>nhỏ đến trung bình</b>, với lợi ích thấy được ở các bài chú ý, chức năng điều hành và trí nhớ. Các yếu tố như thời lượng, cường độ, thể lực người tập ảnh hưởng đến mức lợi ích.</p>
<div class="tip">💡 Đừng kỳ vọng 10 cái nhảy dây biến bạn thành người khác. Nhưng đi bộ nhanh 10 phút giữa hai khối học là việc gần như không có hại, giúp tỉnh táo, giảm mỏi người, và thường giúp bạn quay lại bàn với tâm trạng tốt hơn.</div>
<h3>Vận động lồng vào ngày học/làm</h3>
<div class="grid2">
<div class="card"><h4>🔁 Trong giờ nghỉ</h4><ul><li>Đi cầu thang, đi bộ quanh toà nhà</li><li>Vươn vai, xoay cổ vai, gập người</li><li>Đứng làm việc một lúc nếu có bàn đứng</li></ul></div>
<div class="card"><h4>📅 Trong tuần</h4><ul><li>Vận động vừa phải đều đặn (đi bộ nhanh, đạp xe, bơi, đá bóng)</li><li>Tránh tập quá nặng sát giờ ngủ nếu thấy khó ngủ</li><li>Vận động ngoài trời: được thêm ánh sáng và cây xanh</li></ul></div>
</div>
<h3>Những thứ nhỏ khác của cơ thể</h3>
<ul>
<li><b>Mắt</b>: nhìn màn hình lâu gây mỏi mắt; định kỳ nhìn ra xa vài chục giây.</li>
<li><b>Nước và bữa ăn</b>: đói quá hoặc no quá đều khó tập trung; giữ một chai nước trên bàn.</li>
<li><b>Tư thế, ánh sáng, nhiệt độ</b>: phòng quá nóng và ngột ngạt cũng làm giảm hiệu suất; một nghiên cứu văn phòng ở Phần Lan thấy kết hợp nóng + tiếng nói rõ lời + thiếu thông gió làm giảm kết quả bài trí nhớ làm việc.</li>
</ul>`},

{ id: 20, icon: "🧘", t: "Chánh niệm: tập “quay về”", s: "Bằng chứng thực tế, và bài tập nghe âm thanh có chủ đích",
html: `
<p class="lead">Thiền chánh niệm kiểu tập trung (focused attention) về bản chất là một bài tập lặp lại: chú ý vào hơi thở → nhận ra mình đã trôi đi → nhẹ nhàng quay về. Đúng kỹ năng ta cần khi có tiếng ồn.</p>
<h3>Bằng chứng: có ích, nhưng mức độ khiêm tốn</h3>
<ul>
<li>Một phân tích gộp 111 thử nghiệm ngẫu nhiên (Zainal & Newman, 2023) thấy các chương trình chánh niệm có ảnh hưởng <b>nhỏ đến trung bình</b> lên nhận thức nói chung, chú ý điều hành, trí nhớ làm việc, chú ý duy trì; ảnh hưởng mạnh hơn ở người có nhiều triệu chứng tâm lý.</li>
<li>Một phân tích gộp khác (Whitfield và cộng sự, 2021) thấy ảnh hưởng tổng thể <b>nhỏ</b>, chủ yếu ở chức năng điều hành và trí nhớ làm việc.</li>
<li>Với người lớn khoẻ mạnh, Yakobi và cộng sự (2021) kết luận lợi ích lên sự chú ý là <b>hạn chế</b>.</li>
</ul>
<p>Tóm lại: chánh niệm không phải phép màu, nhưng là một bài tập an toàn, miễn phí, có bằng chứng ở mức khiêm tốn, và rất hợp với mục tiêu “quay về nhanh hơn”.</p>
<div class="wg" data-wg="breathe"></div>
<h3>Bài tập: nghe tiếng ồn có chủ đích (5 phút)</h3>
<ol class="flow">
<li>Ngồi thoải mái, nhắm mắt hoặc nhìn xuống. Thở bình thường.</li>
<li>Thay vì chặn âm thanh, hãy <b>chủ động nghe</b>: âm nào gần, âm nào xa, âm nào đều, âm nào ngắt quãng.</li>
<li>Mỗi khi nhận ra một âm, gọi tên thầm một từ: “xe”, “nói”, “quạt”, rồi để nó đi, không bình luận thêm.</li>
<li>Khi thấy mình đang <b>nghĩ về</b> âm thanh (“ồn quá, sao họ nói to thế”), nhận ra điều đó, rồi quay về chỉ <b>nghe</b>.</li>
<li>Kết thúc bằng 3 hơi thở chậm, mở mắt, quay lại việc.</li>
</ol>
<div class="tip">💡 Bài tập này đổi quan hệ của bạn với tiếng ồn: từ “kẻ thù phải chống lại” thành “một thứ đang diễn ra mà mình có thể nhận biết”. Bạn có thể làm nó với âm thanh cấp 3–5 trong <a href="#/mix">Phiên tập trung</a>.</div>`},

{ id: 21, icon: "😤", t: "Cảm xúc, lo âu & sự bực bội vì tiếng ồn", s: "Khi điều làm phân tâm không phải âm thanh, mà là cơn bực của chính mình",
html: `
<p class="lead">Nhiều khi tiếng ồn chỉ chiếm 2 giây, nhưng cơn bực “sao họ vô duyên thế” chiếm 10 phút. Phần này thường bị bỏ qua trong các mẹo tập trung.</p>
<h3>Lo âu ăn vào trí nhớ làm việc</h3>
<p>Theo lý thuyết kiểm soát chú ý (Eysenck và cộng sự, 2007), lo âu làm yếu khả năng điều khiển chú ý từ trên xuống, khiến ta dễ bị kéo về những kích thích gây chú ý hơn, trong đó có tiếng ồn. Suy nghĩ lo lắng (“mình sẽ trượt”, “không kịp mất”) cũng chiếm chỗ trên “cái bàn” trí nhớ làm việc.</p>
<p>Một thí nghiệm của Ramirez và Beilock (2011) cho thấy học sinh <b>viết ra những lo lắng</b> của mình trong khoảng 10 phút ngay trước bài kiểm tra quan trọng làm bài tốt hơn so với nhóm không viết. Viết ra giúp “dỡ” bớt lo âu khỏi trí nhớ làm việc.</p>
<h3>Đổi cách diễn giải</h3>
<div class="grid2">
<div class="card bad"><h4>Diễn giải làm tăng bực bội</h4><ul><li>“Họ cố tình làm phiền mình.”</li><li>“Ồn thế này thì không thể học được.”</li><li>“Hôm nay hỏng rồi.”</li></ul></div>
<div class="card good"><h4>Diễn giải giúp quay về</h4><ul><li>“Họ chỉ đang nói chuyện bình thường, không liên quan đến mình.”</li><li>“Ồn thì khó hơn, nên mình chọn việc hợp với chỗ ồn.”</li><li>“Đây là một lượt tập quay về.”</li></ul></div>
</div>
<h3>Nhạy cảm đặc biệt với một số âm</h3>
<p>Một số người phản ứng <b>rất mạnh</b> (giận dữ, ghê sợ, muốn bỏ chạy) với những âm cụ thể như tiếng nhai, tiếng thở, tiếng gõ bút. Hiện tượng này được gọi là <b>misophonia</b>. Nếu phản ứng của bạn mạnh và ảnh hưởng nhiều tới học tập, công việc, các mối quan hệ, hãy tìm gặp chuyên gia tâm lý hoặc bác sĩ tai mũi họng; có những cách hỗ trợ tốt hơn việc tự chịu đựng.</p>
<h3>Kịch bản 60 giây khi cơn bực nổi lên</h3>
<ol class="flow">
<li><b>Gọi tên</b>: “Mình đang bực vì tiếng nói chuyện.”</li>
<li><b>Thở ra chậm</b> 3 lần (thở ra dài hơn hít vào).</li>
<li><b>Chọn một hành động</b> trong thứ bậc: đeo nút tai, đổi chỗ, đổi việc, hoặc lịch sự nhờ họ nói nhỏ.</li>
<li><b>Quay về</b> bằng câu neo: đọc lại câu cuối cùng mình đã viết.</li>
</ol>
<div class="note">💬 Nhờ người khác giữ trật tự là chính đáng. Câu gợi ý: “Xin lỗi, mình đang cần tập trung làm bài, bạn nói nhỏ một chút được không? Cảm ơn nhé.” Ngắn, cụ thể, không trách móc.</div>`},

{ id: 22, icon: "🌀", t: "Mẹo thân thiện với ADHD", s: "Khi việc tập trung khó hơn người khác nhiều: thay đổi cách làm, và khi nào nên đi khám",
html: `
<p class="lead">ADHD (rối loạn tăng động giảm chú ý) là một tình trạng phát triển thần kinh, có ở cả trẻ em lẫn người lớn. Bài này không giúp tự chẩn đoán; nó gom các mẹo <b>hữu ích cho bất kỳ ai</b> thấy tập trung khó hơn người xung quanh nhiều.</p>
<div class="note">🩺 <b>Khi nào nên gặp chuyên gia?</b> Nếu khó khăn về chú ý, bốc đồng hay hiếu động đã có <b>từ nhỏ</b>, xuất hiện ở <b>nhiều môi trường</b> (học, làm, ở nhà, các mối quan hệ) và <b>ảnh hưởng rõ</b> đến cuộc sống, hãy gặp bác sĩ tâm thần hoặc chuyên gia tâm lý lâm sàng để được đánh giá. Chẩn đoán cần nhiều thông tin hơn một bài trắc nghiệm trên mạng; các vấn đề khác như thiếu ngủ, lo âu, trầm cảm cũng có thể gây triệu chứng giống vậy.</div>
<h3>Đưa mọi thứ ra ngoài đầu</h3>
<div class="grid2">
<div class="card"><h4>⏳ Thời gian nhìn thấy được</h4><ul><li>Đồng hồ đếm ngược hiển thị phần thời gian còn lại</li><li>Ước lượng thời gian trước, ghi thời gian thực sau để hiệu chỉnh dần</li></ul></div>
<div class="card"><h4>📋 Việc nhìn thấy được</h4><ul><li>Một danh sách duy nhất, việc đang làm viết to ở đầu</li><li>Chia việc thành bước 10–15 phút</li></ul></div>
<div class="card"><h4>🧲 Giảm ma sát để bắt đầu</h4><ul><li>Chuẩn bị bàn học từ tối hôm trước</li><li>Mở sẵn file cần làm, đóng mọi thứ khác</li></ul></div>
<div class="card"><h4>🎁 Có cái để mong chờ</h4><ul><li>Phần thưởng nhỏ sau mỗi khối</li><li>Biến việc nhàm thành thử thách: “làm xong 10 câu trước khi nước sôi”</li></ul></div>
</div>
<h3>Âm thanh và chuyển động</h3>
<ul>
<li><b>Tiếng ồn trắng/hồng</b>: tổng hợp năm 2024 của Nigg và cộng sự cho thấy lợi ích <b>nhỏ</b> trên bài kiểm tra chú ý ở người có ADHD hoặc nhiều triệu chứng ADHD (bài 5). Đáng thử, ở âm lượng an toàn; tự quan sát xem có giúp mình không.</li>
<li><b>Cho phép cơ thể cử động</b>: đứng làm việc, ngồi ghế có thể lắc nhẹ, đi lại khi suy nghĩ, bóp bóng cao su.</li>
<li><b>Khối ngắn, nghỉ có vận động</b>: 15–25 phút làm, 3–5 phút đi lại.</li>
</ul>
<h3>Làm việc cạnh người khác (body doubling)</h3>
<p>Nhiều người có ADHD kể rằng họ làm việc được hơn khi có một người khác <b>cùng làm việc của họ</b> bên cạnh, hoặc qua cuộc gọi video im lặng. Đây hiện chủ yếu là kinh nghiệm của cộng đồng, nghiên cứu khoa học còn ít; nhưng chi phí thấp, đáng thử: hẹn bạn học cùng ở thư viện, hoặc “học chung” qua video.</p>
<div class="tip">💡 Điều trị ADHD (thuốc, liệu pháp tâm lý, huấn luyện kỹ năng) là việc của bác sĩ và chuyên gia. Các mẹo ở đây là bổ sung, không thay thế. Và nếu bạn không có ADHD, các mẹo này vẫn giúp ích.</div>`},

{ id: 23, icon: "🧭", t: "Lầm tưởng phổ biến & kế hoạch của bạn", s: "Gỡ 6 lầm tưởng, rồi viết bản kế hoạch tập trung cá nhân",
html: `
<p class="lead">Bài cuối gom lại những gì quan trọng nhất: điều <b>không</b> nên tin, và một kế hoạch cụ thể cho riêng bạn.</p>
<h3>Lật thẻ: lầm tưởng hay sự thật?</h3>
<div class="wg" data-wg="myth"></div>
<h3>Năm nguyên tắc mang theo</h3>
<ol class="flow">
<li><b>Môi trường trước, ý chí sau</b>: loại bỏ → tránh → chặn → che → thích nghi.</li>
<li><b>Tiếng người rõ lời là kẻ thù số một</b> của việc đọc, viết, nhớ; ồn đều thì dễ quen.</li>
<li><b>Ghép việc với chỗ</b>: việc cần nhớ nhiều cho chỗ yên, việc có tài liệu trước mặt cho chỗ ồn.</li>
<li><b>Trôi là bình thường, quay về là kỹ năng</b>: bãi đỗ ý nghĩ, câu neo, ghi chỗ dừng.</li>
<li><b>Ngủ đủ, vận động, đo chính mình</b>: dùng dữ liệu của bạn, không dùng lời đồn.</li>
</ol>
<h3>Kế hoạch tập trung cá nhân</h3>
<p>Điền các ô dưới đây. Kế hoạch được lưu trên máy này; bạn có thể chép ra ghi chú hoặc in ra dán cạnh bàn học.</p>
<div class="wg" data-wg="plan"></div>
<div class="tip">🎉 Hoàn thành khoá không có nghĩa là xong. Hãy quay lại <a href="#/lab">Phòng luyện</a> mỗi tháng để đo lại, và cập nhật kế hoạch khi môi trường thay đổi (chuyển phòng, đổi việc, mùa thi).</div>`}
);

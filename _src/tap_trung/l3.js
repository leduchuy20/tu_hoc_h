/* ===== Phần 3: Làm việc sâu (bài 10–14) ===== */
LESSONS.push(
{ id: 10, icon: "🔀", t: "Đơn nhiệm & cái giá của việc chuyển việc", s: "Đa nhiệm thật ra là chuyển qua chuyển lại, và mỗi lần chuyển để lại “cặn”",
html: `
<p class="lead">Với những việc cần suy nghĩ, não không làm hai việc <b>cùng lúc</b>; nó <b>chuyển qua lại</b> rất nhanh. Mỗi lần chuyển đều có giá, và cái giá đó cộng dồn trong ngày.</p>
<h3>Chi phí chuyển việc (switch cost)</h3>
<p>Trong phòng thí nghiệm tâm lý, khi người ta phải xen kẽ hai nhiệm vụ (ví dụ lúc thì phân loại số chẵn/lẻ, lúc thì phân loại chữ nguyên âm/phụ âm), thời gian phản ứng ở lượt <b>vừa chuyển</b> chậm hơn và sai nhiều hơn so với lượt lặp lại cùng nhiệm vụ (Rogers & Monsell, 1995; Monsell, 2003). Mỗi lần chậm chỉ vài trăm mili giây, nhưng với việc thật (đọc tài liệu ↔ trả lời tin nhắn), giá cao hơn nhiều.</p>
<div class="wg" data-wg="switch"></div>
<h3>“Cặn chú ý” (attention residue)</h3>
<p>Sophie Leroy (2009) cho người tham gia làm một việc, rồi chuyển sang việc thứ hai. Khi việc đầu <b>còn dở dang</b>, một phần suy nghĩ vẫn bám lại ở đó, và người ta làm việc thứ hai <b>kém hơn</b>. Bà gọi phần bám lại đó là <b>cặn chú ý</b>. Điều bất ngờ: chỉ hoàn thành việc đầu thôi chưa đủ; người làm xong việc đầu <b>dưới áp lực thời gian</b> lại ít cặn hơn, vì họ dứt khoát khép nó lại.</p>
<div class="grid2">
<div class="card bad"><h4>❌ Kiểu làm việc tạo nhiều cặn</h4><ul><li>Đang đọc thì mở email “xem nhanh”, thấy việc mới, đóng lại, đọc tiếp</li><li>Vừa nghe giảng online vừa làm bài tập môn khác</li><li>Bỏ dở việc mà không ghi lại đang ở đâu</li></ul></div>
<div class="card good"><h4>✅ Kiểu làm việc ít cặn</h4><ul><li>Gom việc cùng loại (trả lời hết tin nhắn một lượt)</li><li>Đặt hạn giờ nhỏ cho mỗi khối, khép việc dứt khoát</li><li>Trước khi chuyển: viết 1 dòng “bước tiếp theo là…”</li></ul></div>
</div>
<h3>“Người hay đa nhiệm có giỏi lọc nhiễu hơn không?”</h3>
<p>Nghiên cứu nổi tiếng của Ophir, Nass và Wagner (2009) gợi ý rằng người hay dùng nhiều phương tiện cùng lúc (vừa xem video, vừa chat, vừa lướt web) lại <b>kém</b> lọc nhiễu hơn. Nhưng một tổng hợp năm 2017 (Wiradhany & Nieuwenstein) chỉ thấy mối liên hệ <b>yếu</b>, và nó không còn có ý nghĩa thống kê sau khi hiệu chỉnh thiên lệch do nghiên cứu nhỏ. Kết luận an toàn: chưa chắc thói quen đa nhiệm “làm hỏng não”, nhưng <b>ngay lúc đa nhiệm</b> thì bạn chắc chắn làm mỗi việc kém hơn.</p>
<div class="tip">💡 Đa nhiệm vẫn ổn khi một việc <b>gần như tự động</b>: gấp quần áo khi nghe podcast, đi bộ khi gọi điện. Vấn đề chỉ xuất hiện khi <b>cả hai việc đều cần suy nghĩ</b>.</div>`},

{ id: 11, icon: "⏱️", t: "Khối thời gian & giờ nghỉ", s: "Pomodoro có thật sự tốt nhất? Nghỉ thế nào cho đúng?",
html: `
<p class="lead">Không ai tập trung liên tục 4 tiếng. Câu hỏi đúng không phải “làm sao không cần nghỉ” mà là “chia khối và nghỉ thế nào để tổng cộng làm được nhiều nhất”.</p>
<h3>Pomodoro và các lựa chọn khác</h3>
<table class="tbl"><tr><th>Cách</th><th>Làm thế nào</th><th>Hợp với ai</th></tr>
<tr><td><b>Pomodoro</b></td><td>25 phút làm, 5 phút nghỉ; 4 lượt thì nghỉ dài</td><td>Người hay trì hoãn, hay quên nghỉ, việc dễ chia nhỏ</td></tr>
<tr><td><b>Khối dài</b></td><td>50–90 phút làm, 10–15 phút nghỉ</td><td>Việc cần “nhập tâm” lâu: viết, code, giải đề</td></tr>
<tr><td><b>Flowtime</b></td><td>Làm đến khi thấy mệt / hết đà, ghi lại thời gian; nghỉ tỉ lệ với thời gian làm</td><td>Người không thích bị chuông cắt ngang</td></tr></table>
<h3>Bằng chứng nói gì?</h3>
<p>Các nghiên cứu so sánh trên sinh viên (Biwer và cộng sự, 2023; Smits và cộng sự, 2025) cho thấy: nghỉ theo lịch cố định kiểu Pomodoro và nghỉ <b>tự quyết</b> có những khác biệt về cảm giác mệt và động lực theo thời gian, nhưng <b>không có khác biệt rõ</b> về lượng việc hoàn thành. Trong một nghiên cứu, người tự quyết giờ nghỉ có xu hướng ngồi học lâu hơn và cuối buổi mệt hơn. Tóm lại: <b>không có lịch thần kỳ</b>; quan trọng là bạn <b>có</b> nghỉ, và nghỉ đúng cách.</p>
<div class="tip">💡 Bắt đầu với 25/5 nếu bạn hay trì hoãn hoặc mới tập. Khi thấy chuông 25 phút hay cắt đúng lúc đang “vào”, nâng lên 40/8 hoặc 50/10. Phiên tập trung trong khoá cho bạn chọn độ dài.</div>
<h3>Nghỉ thế nào cho “hồi” thật?</h3>
<div class="grid2">
<div class="card good"><h4>✅ Nghỉ hồi sức</h4><ul><li>Đứng dậy, đi lại, vươn vai, uống nước</li><li>Nhìn ra xa / ra cửa sổ, nhìn cây xanh</li><li>Nhắm mắt thở chậm 1–2 phút</li><li>Nói chuyện ngắn với ai đó</li></ul></div>
<div class="card bad"><h4>❌ Nghỉ mà không nghỉ</h4><ul><li>Lướt video ngắn, mạng xã hội (dễ kéo dài, để lại cặn)</li><li>Đọc tin tức gây lo lắng</li><li>Mở email công việc khác</li><li>Ngồi nguyên chỗ, nhìn màn hình khác</li></ul></div>
</div>
<p>Một số nghiên cứu về “phục hồi chú ý” cho thấy tiếp xúc với thiên nhiên (đi dạo công viên, nhìn cảnh cây xanh) giúp cải thiện một vài bài đo trí nhớ làm việc, nhưng tổng hợp của Ohly và cộng sự (2016) thấy kết quả <b>không đồng đều</b> giữa các bài đo. Đi bộ ngắn ngoài trời vẫn là lựa chọn tốt: rẻ, ít rủi ro, lại kèm vận động (bài 20).</p>
<div class="note">⏰ Một mẹo nhỏ: đặt hẹn giờ <b>cho cả giờ nghỉ</b>. Nghỉ 5 phút mà không hẹn giờ rất dễ thành 25 phút.</div>`},

{ id: 12, icon: "🚀", t: "Bắt đầu việc khó", s: "Kế hoạch “Nếu… thì…”, bước đầu tiên nhỏ, và bãi đỗ ý nghĩ",
html: `
<p class="lead">Nhiều “vấn đề tập trung” thật ra là <b>vấn đề bắt đầu</b>. Ngồi vào bàn 20 phút mà chưa làm gì, chính khoảng thời gian đó mới là lúc tiếng ồn, điện thoại, suy nghĩ lan man dễ chiếm chỗ nhất.</p>
<h3>Kế hoạch “Nếu… thì…” (implementation intentions)</h3>
<p>Peter Gollwitzer đề xuất tách <b>ý định</b> (“mình sẽ học chăm hơn”) khỏi <b>kế hoạch hành động</b> dạng: “<b>Nếu</b> [tình huống X] <b>thì</b> mình sẽ [hành động Y]”. Tổng hợp của Gollwitzer và Sheeran (2006) trên 94 thử nghiệm độc lập với hơn 8.000 người cho thấy kiểu kế hoạch này giúp đạt mục tiêu tốt hơn với mức hiệu quả <b>trung bình đến lớn</b> (d ≈ 0,65). Một điều kiện quan trọng: mục tiêu phải là thứ bạn <b>thật sự muốn</b>.</p>
<div class="grid2">
<div class="card bad"><h4>Ý định mơ hồ</h4><ul><li>“Tối nay mình sẽ ôn tập.”</li><li>“Mình sẽ cố không bị phân tâm.”</li><li>“Mình sẽ bớt dùng điện thoại.”</li></ul></div>
<div class="card good"><h4>Kế hoạch Nếu… thì…</h4><ul><li>“Nếu ăn tối xong, thì mình mở đề số 3 và làm câu 1.”</li><li>“Nếu bàn bên bắt đầu nói chuyện, thì mình đeo nút tai và đọc lại câu cuối.”</li><li>“Nếu muốn mở điện thoại, thì mình viết điều cần kiểm tra vào bãi đỗ ý nghĩ.”</li></ul></div>
</div>
<div class="wg" data-wg="ii"></div>
<h3>Bước đầu tiên phải nhỏ đến mức buồn cười</h3>
<p>“Viết báo cáo” không phải là một việc, đó là một dự án. Bước đầu tiên cụ thể có thể là: “mở file, gõ tiêu đề và 3 ý chính”. Khi bước đầu đủ nhỏ, sự kháng cự giảm, và khi đã bắt đầu thì đà tự kéo bạn đi tiếp.</p>
<h3>Bãi đỗ ý nghĩ (distraction list)</h3>
<p>Trong lúc làm, đầu bạn sẽ bật ra: “à phải đóng tiền điện”, “tra xem phim kia ra chưa”, “nhắn hỏi bạn X”. Đừng làm ngay, cũng đừng cố quên. Giữ một tờ giấy bên cạnh, <b>ghi lại một dòng</b> rồi quay về việc chính. Cuối khối, xử lý cả danh sách một lượt.</p>
<ul><li>Ghi ra giấy giúp đưa việc ra khỏi trí nhớ làm việc (bài 3).</li><li>Bạn không mất ý tưởng, nên não bớt “nhắc đi nhắc lại”.</li><li>Đếm số dòng mỗi buổi cũng là một cách đo xem bạn hay bị kéo đi đâu.</li></ul>
<div class="tip">💡 Kết hợp: <b>Nếu</b> một ý nghĩ không liên quan bật ra, <b>thì</b> mình ghi một dòng vào bãi đỗ và đọc lại câu cuối cùng mình vừa viết.</div>`},

{ id: 13, icon: "🚧", t: "Quản lý gián đoạn", s: "Bị gọi giữa chừng: dừng thế nào, quay lại thế nào",
html: `
<p class="lead">Bạn không thể loại bỏ mọi gián đoạn: thầy cô gọi, đồng nghiệp hỏi, người nhà nhờ việc. Nhưng bạn có thể làm cho mỗi lần gián đoạn <b>rẻ hơn</b>.</p>
<h3>Thực tế ở nơi làm việc</h3>
<p>Khi nhóm của Gloria Mark theo dõi nhân viên văn phòng từng giây, họ thấy mỗi người làm khoảng một chục “mảng việc” mỗi ngày và chuyển mảng việc trung bình khoảng 10 phút một lần. Phần lớn việc bị ngắt được quay lại <b>trong cùng ngày</b>, nhưng thường là sau khi đã làm thêm vài việc khác. Con số hay được trích dẫn “mất 23 phút để lấy lại tập trung” thực ra là thời gian trung bình <b>cho đến khi quay lại</b> việc bị ngắt, không phải thời gian não cần để tập trung lại.</p>
<h3>Ba bước khi bị gọi giữa chừng</h3>
<ol class="flow">
<li><b>Xin vài giây</b>: “Đợi mình 30 giây nhé.” Phần lớn mọi người chấp nhận được.</li>
<li><b>Ghi chỗ dừng</b>: viết một dòng “đang làm gì, bước tiếp theo là gì”. Leroy và Glomb (2018) thấy một kế hoạch “sẵn sàng quay lại” ngắn như vậy giúp giảm cặn chú ý và làm việc được giao xen vào tốt hơn.</li>
<li><b>Quay lại có nghi thức</b>: đọc lại dòng ghi chú, đọc lại đoạn cuối cùng, rồi mới làm tiếp.</li>
</ol>
<h3>Chọn lúc dừng</h3>
<p>Ngắt ở giữa một suy luận tốn kém hơn ngắt ở <b>điểm nghỉ tự nhiên</b> (xong một đoạn, xong một hàm, xong một câu hỏi). Nếu gián đoạn không gấp, hãy nói: “Cho mình 3 phút làm nốt đoạn này.” Các nghiên cứu về tương tác người–máy cũng cho thấy thông báo đến đúng điểm nghỉ tự nhiên gây ít phiền hơn.</p>
<h3>Giảm số lần bị gọi</h3>
<div class="grid2">
<div class="card"><h4>👥 Với người khác</h4><ul><li>Giờ “mở cửa”: “Có gì hỏi mình lúc 11h và 16h nhé”</li><li>Tín hiệu đang tập trung: tai nghe, trạng thái “Bận” trên ứng dụng chat</li><li>Gom câu hỏi nhỏ vào một tin nhắn</li></ul></div>
<div class="card"><h4>🧍 Với chính mình</h4><ul><li>Bãi đỗ ý nghĩ (bài 13)</li><li>Đóng mọi tab không liên quan trước khi bắt đầu</li><li>Kiểm tra tin nhắn theo khung giờ, không theo cảm hứng</li></ul></div>
</div>
<div class="note">🧪 Tự quan sát một ngày: mỗi lần chuyển việc, gạch một vạch, ghi “tự mình” hay “người khác”. Cuối ngày bạn sẽ biết nên xử lý phía nào trước.</div>`},

{ id: 14, icon: "📖", t: "Học chủ động để “neo” sự chú ý", s: "Cách học khiến tiếng ồn khó chen vào hơn",
html: `
<p class="lead">Đọc thụ động (mắt lướt chữ, đầu nghĩ chuyện khác) là kiểu học dễ bị tiếng ồn đánh bại nhất. Khi bạn phải <b>làm gì đó</b> với thông tin, sự chú ý có chỗ để bám.</p>
<h3>Kiểm tra lại chính mình (retrieval practice)</h3>
<p>Thay vì đọc lại nhiều lần, hãy <b>gấp sách lại và tự nhớ</b>. Roediger và Karpicke (2006) cho thấy sinh viên tự kiểm tra nhớ bài lâu hơn rõ rệt sau vài ngày so với sinh viên chỉ đọc lại, dù ngay sau khi học thì nhóm đọc lại cảm thấy mình thuộc hơn. Tự kiểm tra cũng là việc <b>cần tập trung</b> nên tâm trí ít trôi hơn.</p>
<h3>Bốn cách đọc “có tay chân”</h3>
<div class="grid2">
<div class="card"><h4>❓ Đặt câu hỏi trước khi đọc</h4><p style="margin:0">Nhìn tiêu đề, tự hỏi “phần này sẽ trả lời câu hỏi gì?”. Đọc để tìm câu trả lời.</p></div>
<div class="card"><h4>✍️ Tóm tắt mỗi đoạn một dòng</h4><p style="margin:0">Viết bằng lời của mình, ở lề hoặc giấy nháp. Không viết được = chưa hiểu, đọc lại.</p></div>
<div class="card"><h4>🗣️ Giảng lại</h4><p style="margin:0">Giải thích cho một người tưởng tượng (hoặc vào ghi âm) như thể họ chưa biết gì. Chỗ ấp úng là chỗ cần học lại.</p></div>
<div class="card"><h4>🧩 Vẽ sơ đồ</h4><p style="margin:0">Biến chương sách thành sơ đồ khái niệm, bảng so sánh, dòng thời gian.</p></div>
</div>
<h3>Khi buộc phải học ở chỗ ồn</h3>
<ol class="flow">
<li>Chọn việc học <b>có đầu ra cụ thể</b>: làm bài tập, flashcard, tóm tắt, không chọn “đọc chương 5”.</li>
<li>Đặt mục tiêu theo <b>số lượng</b>: “30 thẻ”, “3 bài”, “tóm tắt 4 đoạn”; dễ đo hơn “học 1 tiếng”.</li>
<li>Che bằng âm nền đều, không nghe nhạc có lời (bài 5).</li>
<li>Cuối buổi tự kiểm tra 3 câu: nếu trả lời được, buổi học ở chỗ ồn đó vẫn hiệu quả.</li>
</ol>
<div class="tip">💡 Dấu hiệu tâm trí vừa trôi khi đọc: bạn tới cuối trang mà không nhớ đoạn vừa rồi nói gì. Đừng đọc tiếp. Quay lại đoạn cuối cùng bạn còn nhớ, và lần này đọc với một câu hỏi trong đầu.</div>`}
);

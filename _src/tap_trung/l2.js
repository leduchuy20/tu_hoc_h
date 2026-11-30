/* ===== Phần 2: Thiết kế môi trường (bài 6–9) ===== */
LESSONS.push(
{ id: 6, icon: "🛡️", t: "Kiểm soát nguồn ồn theo thứ bậc", s: "Loại bỏ → tránh → chặn → che → thích nghi",
html: `
<p class="lead">Trước khi “luyện chịu đựng”, hãy làm những việc rẻ và hiệu quả hơn: bớt tiếng ồn ngay từ nguồn. Ngành an toàn lao động có một “thứ bậc kiểm soát”; ta mượn ý tưởng đó cho tiếng ồn.</p>
<ol class="flow">
<li><b>Loại bỏ</b>: tắt TV, tắt loa thông báo máy tính, đóng ứng dụng chat, nhờ người nhà vặn nhỏ. Rẻ nhất, hiệu quả nhất, hay bị quên nhất.</li>
<li><b>Tránh</b>: đổi <b>chỗ</b> (phòng trong, góc thư viện, quay lưng về phía đông người) hoặc đổi <b>giờ</b> (sáng sớm, giờ người khác đi vắng) cho việc cần nghĩ sâu.</li>
<li><b>Chặn</b>: đóng cửa, nút tai xốp, tai nghe chống ồn chủ động (ANC). ANC chặn tốt âm trầm và đều (động cơ, quạt, máy lạnh), chặn <b>kém hơn</b> với tiếng nói và âm cao; nên ANC + một âm nền nhỏ thường hiệu quả hơn ANC một mình.</li>
<li><b>Che</b> (masking): thêm một âm <b>đều</b> nhỏ (tiếng hồng, nâu, mưa đều, quạt) để lời nói xung quanh bớt rõ. Mục tiêu là giảm độ rõ lời, không phải át hết mọi thứ (bài 8).</li>
<li><b>Thích nghi</b>: luyện để quay về nhanh hơn khi bị kéo đi, và sắp việc phù hợp với môi trường. Đây là bậc cuối, dùng khi các bậc trên đã làm hết sức.</li>
</ol>
<div class="note">⚠️ Đừng nhảy thẳng xuống bậc 5. “Tập chịu ồn” trong khi lẽ ra chỉ cần đóng cửa là tự làm khó mình. Luyện tập (phần 4 của khoá) là để chuẩn bị cho những lúc <b>không kiểm soát được</b> môi trường: phòng thi, văn phòng mở, ký túc xá, quán cà phê.</div>
<h3>Kiểm kê tiếng ồn của bạn</h3>
<div class="wg" data-wg="audit"></div>
<h3>Cảm giác kiểm soát cũng quan trọng</h3>
<p>Trong các thí nghiệm kinh điển của Glass và Singer (1972), người nghe tiếng ồn <b>khó đoán</b> làm bài sau đó kém hơn (ví dụ bỏ cuộc sớm hơn ở câu đố khó, soát lỗi kém hơn) so với người nghe tiếng ồn đều. Điều thú vị: nhóm được đưa một cái nút để <b>tắt tiếng ồn nếu cần</b> thì ít bị hậu quả hơn, <b>kể cả khi họ không bấm</b>. Biết rằng mình có lựa chọn giúp giảm căng thẳng.</p>
<div class="tip">💡 Tạo cho mình “nút tắt”: luôn mang nút tai trong cặp, biết sẵn một chỗ yên dự phòng, có quyền đứng dậy đổi chỗ. Chỉ riêng việc biết mình có phương án B cũng giúp tiếng ồn bớt khó chịu.</div>`},

{ id: 7, icon: "🎧", t: "Âm nền che tiếng ồn & an toàn cho tai", s: "Chọn âm, chỉnh âm lượng, quy tắc 80 dB / 40 giờ của WHO",
html: `
<p class="lead">Âm nền (tiếng hồng, nâu, mưa, quạt) là công cụ rất mạnh để <b>che</b> tiếng người nói xung quanh. Nhưng dùng sai cách thì vừa không hiệu quả, vừa hại tai.</p>
<h3>Che hoạt động thế nào?</h3>
<p>Lời nói gây phân tâm nhất khi <b>nghe rõ</b> (bài 4). Một âm nền đều, phổ rộng làm “lấp” bớt các khoảng trống giữa các âm tiết, khiến tai khó tách ra từng chữ. Lời nói vẫn còn đó, nhưng <b>độ rõ lời giảm</b>, nên “sức hút” của nó giảm theo. Các văn phòng mở được thiết kế tốt thường lắp sẵn hệ thống âm che vì lý do này.</p>
<h3>Chọn loại âm</h3>
<table class="tbl"><tr><th>Âm</th><th>Nghe như</th><th>Dùng khi</th></tr>
<tr><td><b>Trắng</b></td><td>Xì xì như TV mất sóng, chói</td><td>Ít người thích dùng lâu</td></tr>
<tr><td><b>Hồng</b></td><td>Mềm hơn, như mưa rào, thác nước</td><td>Che tiếng nói tốt, dễ chịu với nhiều người</td></tr>
<tr><td><b>Nâu</b></td><td>Trầm, ầm ầm như sóng xa, gió lớn</td><td>Che tiếng ồn trầm (xe, máy móc), rất êm</td></tr>
<tr><td>Mưa, quạt, suối</td><td>Tự nhiên, có biến đổi nhẹ</td><td>Thích hợp ngồi lâu; tránh bản có sấm, chim kêu bất chợt</td></tr></table>
<p>Không có loại nào “tốt nhất cho não” cả. Chọn loại nào <b>bạn thấy dễ chịu nhất và che được tiếng ồn nơi bạn ngồi</b>. Thử ngay trong <a href="#/mix">Phiên tập trung</a>.</p>
<h3>Quy tắc âm lượng: vừa đủ để che, không hơn</h3>
<ol class="flow">
<li>Bật âm nền ở mức <b>nhỏ nhất</b>.</li>
<li>Tăng dần đến khi lời nói xung quanh <b>không còn nghe ra chữ</b> (vẫn biết có người nói, nhưng không hiểu họ nói gì). Dừng lại ở đó.</li>
<li>Nếu phải tăng tới mức bạn <b>không nghe được người bên cạnh gọi</b>, thì môi trường quá ồn: hãy đổi chỗ, dùng ANC hoặc nút tai thay vì tăng tiếp.</li>
</ol>
<h3>An toàn thính giác: con số từ WHO</h3>
<p>Theo Tổ chức Y tế Thế giới (WHO), người lớn có thể nghe an toàn ở mức trung bình <b>80 dB tối đa khoảng 40 giờ mỗi tuần</b>; nếu mức là <b>90 dB</b>, thời gian an toàn giảm còn khoảng <b>4 giờ mỗi tuần</b>. Cứ tăng thêm vài dB thì thời gian an toàn giảm rất nhanh. Tổn thương thính giác do tiếng ồn thường <b>không hồi phục</b>.</p>
<div class="note">🔊 <b>Thói quen an toàn:</b>
<ul style="margin:6px 0 0"><li>Bật tính năng giới hạn âm lượng / cảnh báo âm lượng tai nghe trên điện thoại.</li><li>Âm nền chỉ cần <b>nhỏ</b>; nếu bạn phải nói to mới nghe được chính mình, là quá to.</li><li>Ù tai, tai “đặc” lại sau khi tháo tai nghe là dấu hiệu đã quá mức: nghỉ ngay, giảm âm lượng lần sau.</li><li>Ưu tiên tai nghe chống ồn: chặn bớt ồn bên ngoài thì không cần vặn to bên trong.</li></ul></div>
<p>Phòng luyện của khoá luôn nhắc bạn đặt âm lượng ở mức dễ chịu. Các tiếng ồn trong đó được tạo để <b>gây phân tâm</b>, không cần to.</p>`},

{ id: 8, icon: "📱", t: "Điện thoại & thông báo", s: "Một tiếng “ting” cũng tốn chú ý; còn chuyện “để điện thoại trên bàn” thì sao?",
html: `
<p class="lead">Trong mọi nguồn “tiếng ồn”, điện thoại đặc biệt nhất: nó không chỉ phát ra âm thanh, mà còn mang theo những thứ bạn <b>quan tâm</b>: tin nhắn, bình luận, công việc.</p>
<h3>Chỉ nhận thông báo, chưa cần mở, cũng đã tốn</h3>
<p>Stothart, Mitchum và Yehnert (2015) cho 166 sinh viên làm bài kiểm tra chú ý duy trì (SART, có trong <a href="#/lab">Phòng luyện</a>). Giữa chừng, một số người <b>nhận được</b> tin nhắn hoặc cuộc gọi (do nhóm nghiên cứu gửi), dù họ không cầm máy lên. Nhóm này mắc lỗi nhiều hơn rõ rệt, và mức ảnh hưởng tương đương với khi người ta thực sự dùng điện thoại. Giải thích: tiếng thông báo kích hoạt suy nghĩ “ai nhắn nhỉ?”, “lát phải trả lời”, và các suy nghĩ đó chiếm chỗ của việc chính.</p>
<h3>Còn “chỉ để điện thoại trên bàn” thì sao?</h3>
<p>Năm 2017, Ward và cộng sự công bố nghiên cứu “brain drain”: chỉ cần điện thoại (đã tắt) nằm trên bàn cũng làm giảm điểm trí nhớ làm việc. Kết quả này được báo chí lan rộng. Nhưng các nghiên cứu lặp lại sau đó, trong đó có một bản lặp lại trực tiếp đã đăng ký trước (Ruiz Pardo & Minda, 2022), <b>không tìm thấy</b> hiệu ứng này. Hiện nay bằng chứng cho “chỉ cần nhìn thấy điện thoại là kém đi” <b>khá yếu</b>.</p>
<div class="tip">💡 Kết luận thực dụng: thứ chắc chắn tốn chú ý là <b>thông báo</b> và <b>việc cầm máy lên</b>. Để máy xa vẫn là lời khuyên tốt, không phải vì “điện thoại hút trí não”, mà vì nó loại bỏ việc <b>với tay kiểm tra theo thói quen</b>.</div>
<h3>Một nửa số lần gián đoạn là do chính mình</h3>
<p>Nhóm của Gloria Mark (Đại học California, Irvine) theo dõi nhân viên văn phòng cả ngày và thấy: khoảng <b>một nửa</b> số lần chuyển việc là do người đó <b>tự ngắt</b>, không ai làm phiền cả. Thông báo huấn luyện cho ta thói quen “cứ vài phút lại kiểm tra”, và thói quen này vẫn chạy khi thông báo đã tắt.</p>
<h3>Thiết lập điện thoại cho giờ tập trung</h3>
<div class="grid2">
<div class="card"><h4>📵 Trong phiên tập trung</h4><ul><li>Bật chế độ Tập trung / Không làm phiền, chỉ cho phép vài người thật quan trọng gọi</li><li>Úp màn hình, để <b>ngoài tầm với</b> (ngăn kéo, phòng khác, trong cặp)</li><li>Trên máy tính: tắt thông báo Zalo/Messenger/email desktop, đóng tab mạng xã hội</li></ul></div>
<div class="card"><h4>🗓️ Cả ngày</h4><ul><li>Tắt thông báo của mọi ứng dụng không cần phản hồi ngay (mạng xã hội, game, mua sắm)</li><li>Gom việc kiểm tra tin nhắn vào khung giờ cố định (ví dụ cuối mỗi khối 45 phút)</li><li>Nói trước với nhóm học/đồng nghiệp: “Mình trả lời tin nhắn lúc 10h, 14h, 17h; gấp thì gọi”</li></ul></div>
</div>
<div class="note">🧪 Thử nghiệm cá nhân: làm 2 phiên SART trong <a href="#/lab">Phòng luyện</a>, một phiên điện thoại để bàn và bật thông báo, một phiên điện thoại ở phòng khác. So sánh số lỗi. Dữ liệu của chính bạn thuyết phục hơn mọi bài báo.</div>`},

{ id: 9, icon: "🏙️", t: "Học & làm ở nhà, ký túc xá, quán cà phê, văn phòng mở", s: "Mỗi nơi một kiểu ồn, mỗi nơi một chiến thuật",
html: `
<p class="lead">Áp dụng thứ bậc kiểm soát (bài 7) vào những nơi bạn thật sự ngồi học và làm việc.</p>
<div class="grid2">
<div class="card"><h4>🏠 Ở nhà</h4><ul><li>Một chỗ cố định chỉ dùng để học/làm: não gắn chỗ đó với việc tập trung</li><li>“Hợp đồng” với người nhà: biển “đang học, 45 phút nữa ra”, giờ yên tĩnh chung</li><li>Việc cần suy nghĩ sâu: dời sang lúc nhà vắng hoặc sáng sớm</li></ul></div>
<div class="card"><h4>🛏️ Ký túc xá / phòng trọ chung</h4><ul><li>Thoả thuận giờ yên tĩnh với bạn cùng phòng (ví dụ 21h–23h), ghi ra giấy dán cửa</li><li>Nút tai + âm nền nhỏ; ngồi quay mặt vào tường để bớt bị cuốn theo hoạt động</li><li>Biết sẵn chỗ dự phòng: thư viện, phòng tự học, hành lang yên</li></ul></div>
<div class="card"><h4>☕ Quán cà phê</h4><ul><li>Ngồi <b>xa quầy pha chế và loa</b>, quay lưng về phía đông người</li><li>Để việc sáng tạo, lên ý tưởng, việc lặp lại; việc đọc khó, học thuộc nên làm chỗ yên</li><li>Mang tai nghe: dùng âm nền nhỏ để che tiếng nói bàn bên</li></ul></div>
<div class="card"><h4>🏢 Văn phòng mở</h4><ul><li>Tai nghe = tín hiệu “đang tập trung”; thống nhất với nhóm về tín hiệu này</li><li>Đặt “giờ tập trung” trên lịch (calendar block), đặt phòng họp nhỏ để làm việc sâu</li><li>Đề xuất với quản lý: khu yên tĩnh, quy ước gọi điện ở phòng riêng</li></ul></div>
</div>
<h3>Ghép việc với môi trường</h3>
<table class="tbl"><tr><th>Loại việc</th><th>Môi trường phù hợp</th></tr>
<tr><td>Đọc hiểu tài liệu khó, học thuộc, viết bài luận, giải toán nhiều bước, debug</td><td><b>Yên nhất có thể</b>; nếu có người nói gần: nút tai hoặc âm che</td></tr>
<tr><td>Ôn bằng flashcard, làm bài tập quen dạng, đọc lại ghi chú</td><td>Ồn nhẹ đến vừa, âm nền đều</td></tr>
<tr><td>Brainstorm, phác thảo ý tưởng, vẽ sơ đồ</td><td>Ồn vừa (quán cà phê) có thể có lợi</td></tr>
<tr><td>Định dạng tài liệu, nhập liệu, sắp xếp file, trả lời email đơn giản</td><td>Chịu được ồn, có thể nghe nhạc</td></tr></table>
<div class="tip">💡 Mẹo “hai danh sách”: mỗi tối viết sẵn hai danh sách việc cho ngày mai: <b>việc cần yên</b> và <b>việc làm được ở chỗ ồn</b>. Khi bị kẹt ở chỗ ồn (chờ xe, căng tin, giờ nghỉ ở công ty), bạn vẫn có việc phù hợp để làm thay vì lướt điện thoại.</div>
<h3>Phòng thi: nơi bạn không chọn được</h3>
<p>Phòng thi có tiếng ho, tiếng lật giấy, tiếng quạt, giám thị đi lại. Vài việc giúp bạn chuẩn bị:</p>
<ul><li>Ôn ít nhất vài buổi cuối ở môi trường <b>có tiếng ồn nhẹ</b> giống phòng thi, không chỉ trong phòng kín yên lặng.</li><li>Luyện <b>quay về nhanh</b> trong Phòng luyện cấp 4–6 (bài 16).</li><li>Chuẩn bị “câu neo” để kéo chú ý về: “Quay lại câu hỏi. Đề hỏi gì?”</li><li>Nếu được phép, mang nút tai (kiểm tra quy chế trước).</li></ul>`}
);

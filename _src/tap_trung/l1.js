/* ===== Khoá "Tập trung giữa tiếng ồn" — Phần 1: Hiểu sự chú ý (bài 0–5) =====
   <div class="wg" data-wg="mw|ise|colors|span|switch|audit|ii|breathe|sleep|plan|myth"></div> = widget */
const PARTS = [
  ["🧠", "Hiểu sự chú ý", [0, 1, 2, 3, 4, 5]],
  ["🏠", "Thiết kế môi trường", [6, 7, 8, 9]],
  ["🎯", "Làm việc sâu", [10, 11, 12, 13, 14]],
  ["📈", "Luyện tăng dần", [15, 16, 17]],
  ["🌙", "Cơ thể & tâm trí", [18, 19, 20, 21, 22]],
  ["🧭", "Tổng hợp", [23]]
];
const LESSONS = [
{ id: 0, icon: "🎯", t: "Tập trung thật ra là gì?", s: "Ba kiểu chú ý, tâm trí đi lang thang 47% thời gian, và chuyện “8 giây cá vàng”",
html: `
<p class="lead">“Tập trung” không phải một công tắc bật/tắt. Nó là vài kỹ năng khác nhau cùng chạy: <b>chọn</b> cái cần chú ý, <b>giữ</b> sự chú ý đủ lâu, và <b>kéo nó về</b> khi nó trôi đi. Cả ba đều luyện được.</p>
<h3>Ba kiểu chú ý bạn dùng mỗi ngày</h3>
<div class="grid3">
<div class="card"><h4>🔦 Chú ý chọn lọc</h4><p style="margin:0">Nghe giảng trong lớp ồn, đọc tài liệu khi bàn bên cạnh nói chuyện. Não phải <b>lọc</b>: cái này cần, cái kia bỏ qua.</p><small>selective attention</small></div>
<div class="card"><h4>⏳ Chú ý duy trì</h4><p style="margin:0">Đọc 40 trang, rà 200 dòng dữ liệu, ngồi viết báo cáo. Khó ở chỗ phải <b>giữ</b> lâu khi việc trở nên đơn điệu.</p><small>sustained attention / vigilance</small></div>
<div class="card"><h4>🎛️ Kiểm soát chú ý</h4><p style="margin:0">Nhận ra mình vừa mở Facebook “vô thức”, rồi <b>quay lại</b> bài. Đây là phần “điều hành”, gắn với trí nhớ làm việc.</p><small>executive / attentional control</small></div>
</div>
<p>Tiếng ồn tấn công cả ba: nó tranh chỗ trong bộ lọc, làm việc duy trì mệt hơn, và tạo ra cái cớ để tâm trí trôi đi. Vì vậy khoá này không chỉ dạy “chặn tiếng ồn” mà dạy cả cách <b>giữ</b> và <b>kéo về</b>.</p>
<h3>Tâm trí bạn đi lang thang gần một nửa thời gian</h3>
<p>Năm 2010, Matthew Killingsworth và Daniel Gilbert (Harvard) làm một ứng dụng điện thoại hỏi ngẫu nhiên khoảng 2.250 người: “Bạn đang làm gì? Bạn có đang nghĩ về chuyện khác không?”. Kết quả: khoảng <b>46,9%</b> thời gian thức, người ta nghĩ về điều khác với việc đang làm, và lúc tâm trí lang thang thường là lúc họ <b>kém vui hơn</b>. Bài báo đăng trên tạp chí <i>Science</i>.</p>
<div class="note"><b>Điều này có nghĩa gì với bạn?</b> Tâm trí trôi đi là <b>bình thường</b>, không phải dấu hiệu bạn “kém tập trung”. Người tập trung tốt không phải người không bao giờ bị trôi, mà là người <b>phát hiện sớm hơn và quay về nhanh hơn</b>. Mỗi lần bạn nhận ra “à, mình đang nghĩ chuyện khác” rồi quay lại, đó chính là một lần tập.</div>
<div class="wg" data-wg="mw"></div>
<h3>Chuyện “con người chỉ tập trung được 8 giây, kém cả cá vàng”</h3>
<p>Câu này lan khắp mạng từ năm 2015, được gắn với một báo cáo của Microsoft Canada. Nhưng khi các nhà báo lần lại nguồn, con số 8 giây (và 9 giây của cá vàng) trong báo cáo được ghi nguồn từ một trang thống kê thương mại tên “Statistic Brain”, <b>không phải từ nghiên cứu của Microsoft</b>, và không có thí nghiệm nào đứng sau nó. Thời gian chú ý của con người <b>phụ thuộc rất nhiều vào việc đang làm</b>, độ hứng thú, độ mệt và môi trường; không có một con số chung.</p>
<div class="tip">💡 Tin tốt: nếu sự chú ý là một kỹ năng phụ thuộc vào bối cảnh, thì bạn có <b>hai cần gạt</b> để điều chỉnh: <b>thay đổi bối cảnh</b> (môi trường, điện thoại, cách chia việc, giấc ngủ) và <b>luyện kỹ năng</b> (kéo chú ý về, chịu được nhiễu tăng dần). Khoá này đi lần lượt cả hai.</div>
<h3>Lộ trình của khoá</h3>
<ol class="flow">
<li><b>Hiểu</b> não chú ý thế nào và vì sao tiếng ồn, nhất là tiếng người nói, lại khó chịu đến vậy (bài 1–6).</li>
<li><b>Thiết kế môi trường</b>: chặn, giảm, che tiếng ồn; xử lý điện thoại; học ở nhà, ký túc xá, quán cà phê, văn phòng mở (bài 7–10).</li>
<li><b>Kỹ thuật làm việc sâu</b>: đơn nhiệm, khối thời gian, bắt đầu việc khó, quản lý gián đoạn (bài 11–15).</li>
<li><b>Luyện tăng dần</b> trong <a href="#/lab">Phòng luyện</a>: đo mức nền khi yên tĩnh, rồi tăng dần 8 cấp tiếng ồn (bài 16–18).</li>
<li><b>Nền tảng cơ thể</b>: ngủ, vận động, chánh niệm, cảm xúc, mẹo thân thiện với ADHD (bài 19–23), rồi tự lập kế hoạch (bài 24).</li>
</ol>`},

{ id: 1, icon: "🧠", t: "Bộ não chú ý như thế nào?", s: "Ba mạng chú ý, mạng “mặc định”, và đường cong hưng phấn",
html: `
<p class="lead">Không có một “trung tâm tập trung” duy nhất trong não. Sự chú ý là kết quả của nhiều mạng lưới cùng phối hợp, và hiểu chúng giúp bạn chọn đúng cách can thiệp.</p>
<h3>Ba mạng chú ý (Posner & Petersen)</h3>
<table class="tbl"><tr><th>Mạng</th><th>Làm gì</th><th>Ví dụ đời thường</th></tr>
<tr><td><b>🚨 Cảnh giác</b><br><small>alerting</small></td><td>Giữ trạng thái “sẵn sàng”, tỉnh táo</td><td>Buổi sáng sau khi ngủ đủ bạn phản ứng nhanh; 2 giờ chiều sau bữa trưa thì chậm</td></tr>
<tr><td><b>🧭 Định hướng</b><br><small>orienting</small></td><td>Hướng chú ý về một vị trí, một âm thanh</td><td>Ai đó gọi tên bạn trong quán ồn, đầu bạn tự quay lại</td></tr>
<tr><td><b>🎛️ Điều hành</b><br><small>executive control</small></td><td>Giải quyết xung đột, ức chế phản ứng sai, giữ mục tiêu</td><td>Đang nghe nhạc mà vẫn cố đọc cho đúng đề bài</td></tr></table>
<p>Tiếng ồn bất ngờ (chuông, tiếng rơi đồ, tên mình) kích hoạt <b>mạng định hướng</b> một cách tự động: đó là phản xạ sinh tồn, bạn không tắt được hoàn toàn. Cái bạn luyện được là <b>mạng điều hành</b>: sau khi bị kéo đi, quay về nhanh hơn.</p>
<h3>Mạng mặc định: khi não “tự chơi”</h3>
<p>Khi không tập trung vào việc bên ngoài, một nhóm vùng não gọi là <b>mạng chế độ mặc định</b> (default mode network) hoạt động mạnh hơn: nghĩ về bản thân, nhớ lại chuyện cũ, tưởng tượng chuyện sắp tới. Nó không “xấu”: đây là nơi ý tưởng sáng tạo và kế hoạch tương lai hình thành. Vấn đề chỉ là nó chiếm sóng <b>khi bạn đang cần làm việc khác</b>.</p>
<h3>Đường cong hưng phấn: không quá buồn ngủ, không quá căng</h3>
<p>Từ đầu thế kỷ 20, Yerkes và Dodson đã mô tả một ý tưởng nay được vẽ thành <b>chữ U ngược</b>: hiệu suất tốt nhất ở mức hưng phấn (arousal) <b>vừa phải</b>. Quá thấp thì lơ mơ, quá cao thì căng thẳng, rối. Mô hình này đơn giản hoá nhiều thứ, nhưng giúp hiểu một hiện tượng thực tế:</p>
<div class="grid2">
<div class="card"><h4>😴 Hưng phấn thấp</h4><p style="margin:0">Mệt, thiếu ngủ, việc đơn điệu. Một chút âm thanh đều, đi bộ ngắn, uống nước, đổi tư thế có thể <b>đẩy bạn lên</b> mức tốt hơn.</p></div>
<div class="card"><h4>😰 Hưng phấn cao</h4><p style="margin:0">Lo lắng, hạn chót sát nút, ồn ào hỗn loạn. Lúc này thêm âm thanh chỉ làm tệ đi; cần <b>giảm kích thích</b>: yên tĩnh, thở chậm, chia việc nhỏ.</p></div>
</div>
<p>Đây là lý do cùng một tiếng ồn có thể “giúp” người này mà “phá” người kia, hoặc giúp bạn lúc 3 giờ chiều nhưng phá bạn lúc 11 giờ đêm trước hạn nộp.</p>
<h3>Chất dẫn truyền thần kinh liên quan</h3>
<ul>
<li><b>Noradrenaline</b>: liên quan đến mức tỉnh táo, cảnh giác.</li>
<li><b>Dopamine</b>: liên quan đến động lực, kỳ vọng phần thưởng, và việc “cái gì đáng chú ý”. Thông báo điện thoại, tin mới, video ngắn đều là “phần thưởng không đoán trước”, rất hấp dẫn với hệ thống này.</li>
<li><b>Acetylcholine</b>: liên quan đến việc khuếch đại tín hiệu quan trọng, giảm nhiễu.</li>
</ul>
<div class="note">⚠️ Đừng tin những lời quảng cáo kiểu “tăng dopamine để tập trung” hay “dopamine detox”. Hệ thống thần kinh phức tạp hơn nhiều; các khái niệm trên giúp <b>hiểu xu hướng</b>, không phải công thức để tự điều chỉnh hoá chất trong não.</div>
<div class="tip">💡 Áp dụng: trước khi cố “tập trung hơn”, hãy hỏi <b>“Mình đang thiếu hưng phấn hay thừa hưng phấn?”</b> Thiếu thì vận động nhẹ, ánh sáng, âm nền đều. Thừa thì giảm kích thích, thở chậm, chia nhỏ việc.</div>`},

{ id: 2, icon: "🗂️", t: "Trí nhớ làm việc — cái bàn nhỏ", s: "Vì sao chỉ cần một tiếng ồn là “rơi mất” ý đang nghĩ",
html: `
<p class="lead">Khi bạn giải bài, đọc một đoạn khó hay viết code, bạn đang giữ vài mẩu thông tin “trên bàn” để xử lý. Cái bàn đó gọi là <b>trí nhớ làm việc</b> (working memory), và nó rất nhỏ.</p>
<h3>Bao nhiêu thứ vừa trên bàn?</h3>
<p>Con số “7 ± 2” của George Miller (1956) rất nổi tiếng, nhưng các nghiên cứu sau, ví dụ tổng hợp của Nelson Cowan (2001), cho rằng khi không được nhẩm lại hay gom nhóm, người lớn chỉ giữ chắc khoảng <b>3–5 “cụm”</b> thông tin cùng lúc. Và các cụm này <b>phai rất nhanh</b> nếu bị chen ngang.</p>
<div class="wg" data-wg="span"></div>
<h3>Tiếng ồn lấy chỗ trên bàn bằng cách nào?</h3>
<ul>
<li><b>Chen vào vòng nhẩm lại</b>: khi nhớ một dãy số, một công thức, bạn hay “đọc thầm” trong đầu. Tiếng người nói tự động đi vào cùng kênh đó, làm rối thứ tự.</li>
<li><b>Kéo chú ý đi</b>: một tiếng động lạ làm bạn quay ra; vài giây sau quay lại thì mẩu thông tin cũ đã phai.</li>
<li><b>Tốn sức lọc</b>: mỗi lần não phải gạt bỏ cái không cần, nó dùng chính tài nguyên điều hành vốn đang dùng để giữ mục tiêu.</li>
</ul>
<div class="note"><b>Một phát hiện quan trọng (Lavie và cộng sự, 2004):</b> khi trí nhớ làm việc <b>đang bị chất đầy</b> (ví dụ vừa giữ một dãy số vừa làm việc khác), con người <b>dễ bị phân tâm hơn</b>, vì phần “điều hành” không còn đủ sức để gạt nhiễu. Nghĩa là: việc càng nhiều thứ phải nhớ trong đầu, bạn càng cần môi trường yên tĩnh.</div>
<h3>Cách giảm tải cho cái bàn</h3>
<div class="grid2">
<div class="card good"><h4>✅ Đưa ra ngoài</h4><ul><li>Viết nháp các bước trung gian thay vì nhớ</li><li>Mở sẵn công thức, tài liệu cần tra</li><li>Ghi chú “mình đang ở đâu” trước khi bị gọi đi</li><li>Chia bài lớn thành các bước nhỏ ghi trên giấy</li></ul></div>
<div class="card bad"><h4>❌ Làm bàn đầy thêm</h4><ul><li>Vừa làm vừa nhớ “lát phải trả lời tin nhắn X”</li><li>Mở 15 tab “để đó đọc sau”</li><li>Nghe podcast trong lúc giải bài</li><li>Giữ cả danh sách việc trong đầu</li></ul></div>
</div>
<div class="tip">💡 Quy tắc ngón tay cái: <b>việc nào bắt bạn giữ nhiều thứ trong đầu</b> (giải toán, viết luận, debug, học từ mới) thì dành cho chỗ yên nhất. <b>Việc nào tài liệu đã nằm sẵn trước mặt</b> (chép, định dạng, phân loại, việc tay chân) thì chịu được ồn hơn.</div>`},

{ id: 3, icon: "🗣️", t: "Vì sao tiếng người nói khó chịu nhất?", s: "Hiệu ứng âm thanh không liên quan, “thay đổi trạng thái”, và tên của chính bạn",
html: `
<p class="lead">Bạn có thể ngồi cạnh máy lạnh chạy ù ù cả buổi mà vẫn làm được, nhưng hai người nói chuyện ở bàn bên cạnh lại làm bạn đọc mãi một câu. Đây không phải do bạn “yếu”: hiện tượng này được đo trong phòng thí nghiệm từ thập niên 1970.</p>
<h3>Hiệu ứng âm thanh không liên quan (irrelevant sound effect)</h3>
<p>Trong thí nghiệm kinh điển, người tham gia nhìn một dãy chữ hoặc số hiện lần lượt trên màn hình rồi nhớ lại <b>theo đúng thứ tự</b>, trong khi tai nghe phát tiếng nói mà họ được dặn <b>bỏ qua</b>. Kết quả lặp lại rất nhiều lần: so với yên lặng hay tiếng ồn đều, tiếng nói làm <b>nhớ sai nhiều hơn</b> (Colle & Welsh, 1976; Jones & Macken, 1993). Hiệu ứng xuất hiện <b>kể cả khi tiếng nói nhỏ</b>, và kể cả là tiếng nước ngoài không hiểu nghĩa.</p>
<h3>Không phải độ to, mà là sự “thay đổi”</h3>
<p>Nhóm của Dylan Jones phát hiện: một âm lặp lại y hệt (“c, c, c, c…”) gây phân tâm <b>ít</b>, còn chuỗi âm <b>thay đổi liên tục</b> (“c, h, v, q…”) gây phân tâm <b>nhiều</b>. Họ gọi đây là <b>hiệu ứng thay đổi trạng thái</b> (changing-state effect). Não tự động “dõi theo” các thay đổi trong âm thanh, và việc đó va chạm với việc bạn đang cố giữ thứ tự thông tin trong đầu.</p>
<div class="wg" data-wg="ise"></div>
<h3>Hai cơ chế, hai kiểu xao nhãng</h3>
<div class="grid2">
<div class="card"><h4>🔁 Va chạm (interference)</h4><p style="margin:0">Âm thanh thay đổi liên tục, đều đều (người nói, nhạc có lời) <b>âm thầm</b> làm hỏng việc giữ thứ tự, đọc, viết. Bạn nhiều khi <b>không nhận ra</b> mình đang bị ảnh hưởng.</p></div>
<div class="card"><h4>⚡ Giật chú ý (attention capture)</h4><p style="margin:0">Âm thanh <b>bất ngờ, khác hẳn</b> nền: chuông điện thoại, tiếng ly vỡ, một giọng lạ chen vào. Bạn <b>biết rõ</b> mình bị kéo đi. Với việc khó (tính nhẩm phức tạp) loại này phá mạnh hơn.</p></div>
</div>
<h3>Hiệu ứng tiệc cocktail</h3>
<p>Năm 1953, Colin Cherry mô tả khả năng nghe một người giữa phòng tiệc ồn ào. Sau đó Neville Moray (1959) thấy rằng dù người ta “không nghe” kênh bên kia, <b>tên của chính mình</b> vẫn thường lọt qua. Nghĩa là não vẫn xử lý phần nào âm thanh bạn đang cố bỏ qua; nó không đóng cửa hoàn toàn.</p>
<h3>Văn phòng mở: “nghe rõ lời” mới là vấn đề</h3>
<p>Các nhà âm học phòng ở Phần Lan (Hongisto, Haapakangas và cộng sự) đo độ rõ lời bằng chỉ số <b>STI</b> (Speech Transmission Index, 0 = không nghe ra chữ nào, 1 = rõ hoàn toàn). Bản tổng hợp năm 2020 cho thấy hiệu suất bắt đầu giảm khi STI vượt khoảng <b>0,2</b> và giảm gần tối đa ở khoảng <b>0,44</b>; tức là chỉ cần nghe ra <b>một phần</b> lời nói là đã bị ảnh hưởng gần như nhiều nhất. Các bài nhớ ngắn hạn bằng lời là bị ảnh hưởng rõ nhất.</p>
<div class="tip">💡 Hệ quả thực tế: muốn giảm phân tâm do tiếng người, mục tiêu không phải làm cho im lặng tuyệt đối mà là làm cho <b>lời nói không còn nghe rõ</b>: tăng khoảng cách, quay lưng lại, đeo nút tai, hoặc dùng một âm nền đều để <b>che</b> (masking). Bài 8 sẽ làm kỹ.</div>`},

{ id: 4, icon: "🎚️", t: "Không phải tiếng ồn nào cũng như nhau", s: "Ồn đều vs ồn ngắt quãng, nhạc có lời, 70 dB và sáng tạo, tiếng ồn trắng/hồng",
html: `
<p class="lead">“Tiếng ồn có hại cho tập trung không?” Câu trả lời trung thực là: <b>tuỳ</b>, tuỳ loại âm, tuỳ việc bạn làm, tuỳ con người. Bài này gom các bằng chứng tốt nhất để bạn biết “tuỳ” ở đây là tuỳ cái gì.</p>
<h3>Bức tranh lớn: tổng hợp 242 nghiên cứu</h3>
<p>Szalma và Hancock (2011) gộp 242 nghiên cứu (797 kết quả đo) về tiếng ồn và hiệu suất. Những yếu tố quyết định mức ảnh hưởng nhiều nhất là: tiếng ồn <b>liên tục hay ngắt quãng</b>, <b>loại</b> tiếng ồn (có lời nói hay không), và <b>loại việc</b> đang làm. Nói cách khác: hỏi “ồn bao nhiêu dB” là chưa đủ.</p>
<table class="tbl"><tr><th>Loại âm</th><th>Thường ảnh hưởng thế nào</th></tr>
<tr><td>Ồn đều, không lời (quạt, máy lạnh, mưa đều, tiếng hồng/nâu)</td><td>Ít ảnh hưởng nhất; nhiều người quen rất nhanh</td></tr>
<tr><td>Rì rầm nhiều người, không nghe rõ chữ (quán đông, căng tin)</td><td>Trung bình; càng nghe ra chữ càng tệ</td></tr>
<tr><td>Ồn ngắt quãng, khó đoán (còi xe, thông báo, đồ rơi)</td><td>Giật chú ý, khó quen hơn</td></tr>
<tr><td>Một hai người nói rõ lời, nhạc có lời bằng tiếng bạn hiểu</td><td>Thường tệ nhất cho việc đọc, viết, nhớ</td></tr></table>
<h3>Nhạc khi học: có lời thì hại cho việc đọc</h3>
<p>Perham và Currie (2014) cho sinh viên làm bài đọc hiểu trong 4 điều kiện. Nhạc <b>có lời</b> làm điểm đọc hiểu thấp hơn so với nhạc không lời hoặc yên lặng, <b>dù đó là bài người ta thích</b>. Một nghiên cứu năm 2024 trên 90 sinh viên Trung Quốc cũng thấy nhạc có lời làm giảm đọc hiểu, đặc biệt khi lời là <b>tiếng mẹ đẻ</b>; người quen nghe nhạc khi đọc thì bị ảnh hưởng ít hơn, nhưng vẫn không tốt hơn yên lặng.</p>
<div class="grid2">
<div class="card good"><h4>🎧 Nếu muốn nghe nhạc khi học</h4><ul><li>Chọn nhạc <b>không lời</b>, quen thuộc, nhịp đều</li><li>Âm lượng thấp hơn mức “nghe rõ từng nốt”</li><li>Để dành nhạc có lời cho việc tay chân, việc lặp lại</li></ul></div>
<div class="card"><h4>🤔 “Nhưng mình nghe nhạc mới học được”</h4><p style="margin:0">Có thể nhạc giúp bạn <b>bắt đầu</b> và <b>ở lại</b> bàn học (tâm trạng, hưng phấn), dù nó làm giảm nhẹ hiệu quả từng phút. Thử đo chính mình bằng <a href="#/lab">Phòng luyện</a> hoặc phiên tập trung có chấm điểm.</p></div>
</div>
<h3>Ồn vừa phải và sáng tạo</h3>
<p>Mehta, Zhu và Cheema (2012) thấy rằng tiếng ồn nền mức <b>vừa (~70 dB)</b>, so với mức thấp (~50 dB), giúp làm tốt hơn các bài <b>sáng tạo</b>; mức cao (~85 dB) thì làm tệ đi. Giải thích của họ: chút khó khăn khi xử lý thông tin khiến não nghĩ <b>trừu tượng</b> hơn. Đây là lý do nhiều người thích brainstorm ở quán cà phê nhưng lại không thể học thuộc ở đó.</p>
<h3>Tiếng ồn trắng, hồng, nâu và ADHD</h3>
<p>Một tổng hợp năm 2024 (Nigg và cộng sự, 13 nghiên cứu, 335 người) cho thấy tiếng ồn trắng/hồng mang lại <b>lợi ích nhỏ</b> trên bài kiểm tra chú ý cho trẻ em và sinh viên <b>có ADHD hoặc nhiều triệu chứng ADHD</b>, nhưng ở nhóm <b>không có ADHD</b> thì lại có <b>ảnh hưởng tiêu cực nhỏ</b>. Các tác giả nhấn mạnh đây là bằng chứng phòng thí nghiệm, chưa phải phương pháp điều trị.</p>
<div class="wg" data-wg="colors"></div>
<div class="tip">💡 Tóm lại thành 3 câu: <b>(1)</b> việc đọc, viết, nhớ cần tránh tiếng người và nhạc có lời; <b>(2)</b> nếu không tránh được, một âm nền <b>đều</b> nhỏ thường tốt hơn để che tiếng nói; <b>(3)</b> việc sáng tạo, việc tay chân chịu được, thậm chí hưởng lợi từ, một chút ồn vừa phải.</div>`},

{ id: 5, icon: "⚖️", t: "Tải tri giác & tải nhận thức", s: "Lý thuyết của Lavie: khi nào việc “khó” lại giúp bạn ít bị phân tâm",
html: `
<p class="lead">Có lúc bạn mải chơi game đến mức không nghe mẹ gọi, có lúc lại ngồi đọc sách mà tiếng xe máy nào cũng lọt tai. Lý thuyết tải (load theory) của Nilli Lavie giải thích phần nào sự khác nhau này.</p>
<h3>Hai loại “tải” ngược chiều nhau</h3>
<div class="grid2">
<div class="card good"><h4>👁️ Tải tri giác cao → ít phân tâm hơn</h4><p style="margin:0">Khi việc đòi hỏi <b>xử lý nhiều thông tin cảm giác</b> (nhiều chi tiết phải nhìn, nghe, phân biệt), bộ xử lý tri giác bị dùng hết, nên <b>nhiễu khó lọt vào</b>. Ví dụ: game nhịp nhanh, đọc sơ đồ dày đặc, dò lỗi chính tả từng chữ.</p></div>
<div class="card bad"><h4>🧠 Tải nhận thức cao → phân tâm nhiều hơn</h4><p style="margin:0">Khi trí nhớ làm việc <b>đang phải giữ nhiều thứ</b> (vừa nhớ vừa tính, vừa nghĩ vừa viết), phần kiểm soát yếu đi, nên <b>nhiễu dễ chen vào hơn</b> (Lavie và cộng sự, 2004).</p></div>
</div>
<p>Ứng dụng thú vị: một việc <b>quá nhàn</b> (tải tri giác thấp) để dư nhiều “chỗ trống” cho nhiễu. Vì vậy nhiều người làm việc đơn điệu dễ bị trôi hơn làm việc vừa sức.</p>
<h3>Lưu ý: lý thuyết này đang bị tranh luận</h3>
<p>Lý thuyết tải được trích dẫn rất nhiều, nhưng không phải mọi nghiên cứu đều lặp lại được kết quả. Một loạt sáu thí nghiệm của Snowden và Gray (công bố 2025) không thấy tải tri giác làm giảm xao nhãng như lý thuyết dự đoán; một số nhà nghiên cứu khác cho rằng hiệu ứng là do yếu tố khác (ví dụ “pha loãng” kích thích nhiễu). Hãy dùng ý tưởng này như một <b>giả thuyết để thử trên bản thân</b>, không phải quy luật tuyệt đối.</p>
<h3>Biến lý thuyết thành chiến thuật</h3>
<ol class="flow">
<li><b>Làm việc “dày” hơn khi ồn</b>: thay vì đọc lướt, hãy đọc kèm bút: gạch chân, viết câu hỏi bên lề, tóm tắt mỗi đoạn một dòng. Bạn tăng lượng thông tin cần xử lý trực tiếp từ trang giấy.</li>
<li><b>Giảm thứ phải giữ trong đầu</b>: viết các bước trung gian ra giấy (bài 3). Đây là cách giảm tải nhận thức, giúp phần kiểm soát còn sức gạt nhiễu.</li>
<li><b>Đặt mục tiêu nhỏ, rõ, có hạn giờ</b>: “Trong 10 phút, làm xong câu 3 và 4” tạo ra đủ thử thách để não “bận” với việc chính.</li>
<li><b>Đừng chọn việc quá nhàn cho chỗ ồn</b> nếu bạn biết mình dễ trôi; chọn việc vừa sức, có tương tác (làm bài tập, tóm tắt, vẽ sơ đồ).</li>
</ol>
<div class="note">🎯 Câu hỏi để tự kiểm tra lúc bị phân tâm: “Việc mình đang làm <b>quá nhàn</b> (để não dư chỗ cho nhiễu) hay <b>quá nhiều thứ phải nhớ</b> (để não hết sức gạt nhiễu)?” Hai trường hợp cần hai cách sửa khác nhau.</div>`},
];

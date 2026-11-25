/* 10 bài của khoá "Nói chuyện cuốn hút" (giảng bài trên lớp + giao tiếp hằng ngày).
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="tap|order|analogy|story|stress|breathe|wait|openq|prep"></div> = widget */
const LESSONS = [
{ id: 0, icon: "🎙️", t: "Vì sao có người nói ai cũng muốn nghe?", s: "Lời nguyền tri thức, 3 trụ cột, vài “sự thật” bị hiểu sai",
html: `
<p class="lead">Người nói cuốn hút không nhất thiết có giọng hay hay nói nhiều. Họ làm cho người nghe <b>dễ hiểu</b>, <b>thấy liên quan tới mình</b> và <b>muốn nghe tiếp</b>. Đó là kỹ năng, tập được.</p>
<h3>Thử một trò chơi: đoán bài hát qua tiếng gõ nhịp</h3>
<div class="wg" data-wg="tap"></div>
<p>Năm 1990, nhà tâm lý học Elizabeth Newton cho một nhóm người gõ nhịp những bài hát quen thuộc lên mặt bàn, nhóm còn lại đoán tên bài. Người gõ dự đoán người nghe sẽ đoán đúng khoảng một nửa; thực tế chỉ khoảng 3/120 bài được đoán đúng (2,5%). Người gõ “nghe thấy” giai điệu trong đầu nên không thể tưởng tượng người nghe chỉ nghe thấy tiếng cộc cộc.</p>
<p>Hiện tượng này được gọi là <b>lời nguyền tri thức</b> (curse of knowledge): khi đã biết một điều, ta rất khó hình dung cảm giác của người chưa biết. Giáo viên giỏi, người kể chuyện hay đều là người <b>chống lại lời nguyền này</b>.</p>
<h3>Ba trụ cột của một người nói cuốn hút</h3>
<div class="grid3">
<div class="card"><h4>🧱 Nội dung rõ</h4><ul><li>Một ý chính rõ ràng</li><li>Cấu trúc dễ theo</li><li>Ví dụ cụ thể</li></ul><small>Bài 2, 3, 4, 9</small></div>
<div class="card"><h4>🤝 Kết nối người nghe</h4><ul><li>Bắt đầu từ điều họ đã biết</li><li>Hỏi và lắng nghe</li><li>Cho họ cùng tham gia</li></ul><small>Bài 7, 8</small></div>
<div class="card"><h4>🎵 Cách nói</h4><ul><li>Tốc độ, ngắt nghỉ, nhấn nhá</li><li>Ít từ đệm</li><li>Ánh mắt, cử chỉ tự nhiên</li></ul><small>Bài 5, 6</small></div>
</div>
<h3>Hai “sự thật” hay bị hiểu sai</h3>
<ul>
<li><b>“Lời nói chỉ chiếm 7%, giọng 38%, ngôn ngữ cơ thể 55%.”</b> Các thí nghiệm của Albert Mehrabian chỉ nói về tình huống rất hẹp: khi người nói bày tỏ <b>cảm xúc / thái độ</b> mà lời nói và giọng điệu <b>mâu thuẫn</b> nhau. Không thể áp dụng cho việc giảng bài hay thuyết trình: nội dung vẫn là cốt lõi.</li>
<li><b>“Học sinh chỉ tập trung được 10 phút.”</b> Một bài tổng quan năm 2016 (Bradbury, <i>Advances in Physiology Education</i>) cho thấy con số này thiếu bằng chứng vững chắc. Sự chú ý phụ thuộc nhiều vào người dạy, nội dung và hoạt động, không có một “đồng hồ 10 phút” cố định.</li>
</ul>
<p class="tip">💡 Khoá học có 4 công cụ để tập mỗi ngày: <a href="#/room">🎤 Phòng luyện nói</a>, <a href="#/analyze">🔍 Phân tích bài nói</a>, <a href="#/builder">🧩 Bộ dựng lời giải thích</a> và <a href="#/challenge">🔥 Thử thách 30 ngày</a>.</p>`},

{ id: 1, icon: "🧱", t: "Cấu trúc một lời giải thích dễ hiểu", s: "Móc câu → bức tranh lớn → cầu nối → ví dụ → khái niệm → kiểm tra → chốt",
html: `
<p class="lead">Một lời giải thích khó hiểu thường không phải vì thiếu kiến thức, mà vì <b>sai thứ tự</b>: định nghĩa trước, ví dụ sau (hoặc không có), và không bao giờ kiểm tra xem người nghe đã hiểu chưa.</p>
<h3>Khung 7 bước</h3>
<ol class="flow">
<li><b>Móc câu</b>: một câu hỏi, tình huống hoặc điều bất ngờ khiến người nghe muốn biết.</li>
<li><b>Bức tranh lớn</b>: nói trước điều quan trọng nhất trong một câu.</li>
<li><b>Cầu nối</b>: nối với điều người nghe đã biết (“Các em biết… rồi đúng không? Cái này giống vậy, nhưng…”).</li>
<li><b>Ví dụ cụ thể</b> trước, <b>khái niệm</b> sau.</li>
<li><b>Phản ví dụ / hiểu lầm hay gặp</b>: cái gì trông giống nhưng không phải.</li>
<li><b>Kiểm tra hiểu</b>: một câu hỏi để người nghe tự dùng điều vừa học.</li>
<li><b>Chốt lại</b> một câu dễ nhớ.</li>
</ol>
<h3>Sắp xếp lại lời giải thích này</h3>
<div class="wg" data-wg="order"></div>
<h3>Mẹo nhỏ, hiệu quả lớn</h3>
<ul>
<li><b>Quy tắc 3</b>: chia nội dung thành 3 ý. Người nghe nhớ “3 điều” dễ hơn nhiều so với 7 điều.</li>
<li><b>Biển chỉ đường</b> (signposting): “Có 3 điều… Điều thứ nhất… Giờ sang điều thứ hai…”. Người nghe luôn biết mình đang ở đâu.</li>
<li><b>Một slide / một khoảng thời gian, một ý</b>.</li>
</ul>
<p class="more">🧩 Dùng <a href="#/builder">Bộ dựng lời giải thích</a> để có khung 7 bước cho khái niệm của bạn.</p>`},

{ id: 2, icon: "🌉", t: "Ví dụ, so sánh & ẩn dụ", s: "Cụ thể trước trừu tượng, so sánh nào cũng có chỗ gãy",
html: `
<p class="lead">Não người hiểu cái mới bằng cách <b>nối với cái cũ</b>. Một so sánh tốt là cây cầu từ điều người nghe đã biết sang điều họ chưa biết.</p>
<h3>Cụ thể trước, trừu tượng sau</h3>
<div class="grid2">
<div class="card bad"><b>❌ Trừu tượng trước</b><p style="margin:6px 0 0">“Biến là một vùng nhớ được đặt tên dùng để lưu trữ giá trị có thể thay đổi trong quá trình thực thi chương trình.”</p></div>
<div class="card good"><b>✅ Cụ thể trước</b><p style="margin:6px 0 0">“Trong game, điểm số của em lúc đầu là 0, ăn được đồng xu thì thành 10, 20… Máy tính cần một chỗ để nhớ con số đó và đặt tên cho nó là <code>diem</code>. Chỗ nhớ có tên ấy gọi là <b>biến</b>.”</p></div>
</div>
<h3>So sánh nào cũng có chỗ gãy</h3>
<p>Mọi so sánh đều đúng ở một vài điểm và sai ở những điểm khác. Người giải thích giỏi <b>nói rõ chỗ gãy</b> để người nghe không hiểu sai.</p>
<div class="wg" data-wg="analogy"></div>
<h3>Nhờ AI tìm so sánh</h3>
<div class="pr" data-p="Tôi cần giải thích [khái niệm] cho [người nghe: học sinh lớp …/ người lớn tuổi / bạn khác ngành]. Họ đã biết: [điều họ đã biết].
Đề xuất 5 phép so sánh / ẩn dụ từ đời sống của họ. Với mỗi cái: so sánh đúng ở điểm nào, GÃY ở điểm nào (dễ gây hiểu sai gì), và một câu tôi có thể nói để chỉ ra chỗ gãy đó. Xếp theo mức dễ hiểu."></div>
<p class="tip">💡 Ví dụ tốt nhất thường đến từ <b>đời sống của chính người nghe</b>: game, mạng xã hội, căng tin, xe buýt, bóng đá… Hãy hỏi họ trước: “Các em hay chơi game gì?”</p>`},

{ id: 3, icon: "📖", t: "Kể chuyện để người khác nhớ", s: "Bối cảnh – xung đột – chuyển biến – bài học, chi tiết cụ thể",
html: `
<p class="lead">Người nghe có thể quên con số, nhưng nhớ câu chuyện. Một câu chuyện ngắn đặt đúng chỗ biến bài giảng khô thành điều người ta kể lại cho người khác.</p>
<h3>Khung 4 nhịp</h3>
<table class="tbl sm">
<tr><td><b>1. Bối cảnh</b></td><td>Ai, ở đâu, khi nào: chỉ cần 1–2 câu</td></tr>
<tr><td><b>2. Xung đột</b></td><td>Điều gì trục trặc, khó khăn, bất ngờ (không có xung đột thì không có chuyện)</td></tr>
<tr><td><b>3. Chuyển biến</b></td><td>Nhân vật làm gì, điều gì thay đổi</td></tr>
<tr><td><b>4. Bài học / ý chính</b></td><td>Nối câu chuyện với điều bạn muốn người nghe nhớ</td></tr>
</table>
<h3>Từ “thông tin” thành “câu chuyện”</h3>
<div class="wg" data-wg="story"></div>
<h3>Bí quyết của người kể chuyện</h3>
<ul>
<li><b>Chi tiết cụ thể, giác quan</b>: “11 giờ đêm, màn hình đỏ chót dòng lỗi” sống động hơn “một hôm em bị lỗi”.</li>
<li><b>Lời thoại trực tiếp</b>: “Bạn ấy quay sang hỏi: ‘Ủa, sao chạy hoài không dừng vậy?’”</li>
<li><b>Ngắn</b>: 30–90 giây là đủ cho một câu chuyện minh hoạ trong giờ học.</li>
<li><b>Câu chuyện thật của bạn</b> (kể cả lần thất bại) gây tin tưởng hơn chuyện “nghe nói”.</li>
</ul>
<div class="pr" data-p="Đây là ý tôi muốn người nghe nhớ: [ý chính]. Người nghe: [ai]. Đây là một trải nghiệm thật của tôi liên quan: [kể thô, vài dòng].
Giúp tôi sắp lại thành câu chuyện 60–90 giây theo 4 nhịp bối cảnh – xung đột – chuyển biến – bài học. Giữ đúng sự thật, không thêm chi tiết bịa; chỗ nào cần chi tiết cụ thể hơn thì hỏi tôi."></div>`},

{ id: 4, icon: "🎵", t: "Giọng nói: tốc độ, ngắt nghỉ, nhấn nhá", s: "Khoảng lặng thay từ đệm, nhấn đúng chữ, thay đổi nhịp",
html: `
<p class="lead">Cùng một nội dung, giọng đều đều khiến người nghe buồn ngủ, còn giọng có <b>nhịp</b> giúp họ theo kịp. Ba công cụ mạnh nhất: <b>khoảng lặng</b>, <b>nhấn</b> và <b>thay đổi tốc độ</b>.</p>
<h3>Nhấn vào chữ khác, nghĩa khác</h3>
<div class="wg" data-wg="stress"></div>
<h3>Khoảng lặng: vũ khí bị bỏ quên</h3>
<ul>
<li><b>Trước ý quan trọng</b>: dừng 1–2 giây, người nghe tự động chú ý.</li>
<li><b>Sau câu hỏi</b>: để người nghe kịp nghĩ (xem Bài 7).</li>
<li><b>Thay cho từ đệm</b>: thay vì “à… ờ… thì…”, hãy im lặng một nhịp. Với người nghe, khoảng lặng ngắn nghe tự tin hơn nhiều so với “à, ờ”.</li>
</ul>
<h3>Từ đệm hay gặp trong tiếng Việt</h3>
<p>“à”, “ờ”, “ừm”, “kiểu”, “kiểu như”, “thì”, “là”, “nói chung là”, “thực ra là”, “đúng không”, “các thứ”… Thỉnh thoảng có vài từ đệm là bình thường, nói chuyện tự nhiên ai cũng có. Vấn đề chỉ đến khi chúng <b>dày đặc</b> và làm người nghe mất tập trung. Hãy đo bằng <a href="#/analyze">🔍 Phân tích bài nói</a>.</p>
<h3>Tốc độ</h3>
<p>Không có tốc độ “chuẩn” cho mọi người. Hãy thay đổi theo nội dung: <b>chậm lại</b> ở ý mới, ý khó, con số; <b>nhanh hơn</b> một chút ở phần kể chuyện, ví dụ quen thuộc. Một cách tự kiểm tra: ghi âm, nghe lại ở tốc độ bình thường; nếu chính bạn phải tua lại để nghe kịp, người nghe cũng vậy.</p>
<p class="tip">💡 Bài tập: đọc to một đoạn văn, đánh dấu <b>/</b> ở chỗ ngắt ngắn, <b>//</b> ở chỗ ngắt dài, gạch chân chữ cần nhấn. Rồi đọc lại và ghi âm.</p>`},

{ id: 5, icon: "🧍", t: "Ngôn ngữ cơ thể & sự tự tin", s: "Ánh mắt, tay, tư thế; biến hồi hộp thành hào hứng",
html: `
<p class="lead">Ngôn ngữ cơ thể không phải để “diễn”. Mục tiêu đơn giản: <b>không làm người nghe phân tâm</b> và <b>cho họ thấy bạn đang nói với họ</b>.</p>
<table class="tbl sm">
<tr><th></th><th>Nên</th><th>Tránh</th></tr>
<tr><td>👀 Ánh mắt</td><td>Nhìn từng người / từng khu vực khoảng một câu rồi chuyển</td><td>Nhìn trần nhà, nhìn slide, chỉ nhìn một người</td></tr>
<tr><td>✋ Tay</td><td>Để tự nhiên, dùng tay minh hoạ khi kể số lượng, kích thước</td><td>Khoanh tay, đút túi, xoay bút liên tục</td></tr>
<tr><td>🧍 Tư thế</td><td>Đứng vững hai chân, vai thả lỏng</td><td>Đung đưa, dựa bàn, quay lưng về người nghe lâu</td></tr>
<tr><td>🚶 Di chuyển</td><td>Đi lại có chủ đích (lại gần nhóm đang thảo luận)</td><td>Đi qua đi lại liên tục không lý do</td></tr>
<tr><td>🙂 Nét mặt</td><td>Khớp với nội dung, mỉm cười khi phù hợp</td><td>Mặt căng cứng suốt buổi</td></tr>
</table>
<h3>Hồi hộp trước khi nói: đừng cố “bình tĩnh”</h3>
<p>Hồi hộp và hào hứng có biểu hiện cơ thể rất giống nhau (tim đập nhanh, tỉnh táo). Trong nghiên cứu của Alison Wood Brooks (Harvard, 2014), người tham gia được yêu cầu nói to “Tôi đang hào hứng” trước khi phát biểu đã nói lâu hơn và được đánh giá thuyết phục, tự tin hơn so với nhóm nói “Tôi đang bình tĩnh”. Một nghiên cứu lặp lại năm 2025 thì thấy cách này giúp người nói <b>cảm thấy</b> tốt hơn nhưng chưa thấy cải thiện rõ ở phần trình bày quan sát được. Vì vậy: đó là một mẹo nhỏ đáng thử, không phải phép màu. Chuẩn bị kỹ và tập nói thành tiếng vẫn là quan trọng nhất.</p>
<div class="wg" data-wg="breathe"></div>
<p class="note">⚠️ Nếu nỗi sợ nói trước người khác ảnh hưởng nhiều tới việc học, công việc (mất ngủ, né tránh mọi buổi thuyết trình), hãy nói chuyện với chuyên viên tư vấn tâm lý của trường. Đó là điều phổ biến và có cách hỗ trợ hiệu quả.</p>`},

{ id: 6, icon: "🧑‍🏫", t: "Giảng bài cuốn hút trên lớp", s: "Câu hỏi tốt, thời gian chờ, kiểm tra hiểu, đổi nhịp, xử lý câu trả lời sai",
html: `
<p class="lead">Lớp học cuốn hút không phải lớp giáo viên nói hay nhất, mà là lớp <b>học sinh nghĩ nhiều nhất</b>. Giọng nói và câu chuyện giúp mở cửa; câu hỏi và hoạt động giữ học sinh ở lại.</p>
<h3>Thời gian chờ (wait time)</h3>
<p>Nhà nghiên cứu Mary Budd Rowe ghi âm hàng nghìn tiết học và thấy giáo viên thường chỉ chờ khoảng <b>1 giây hoặc ít hơn</b> sau khi hỏi là đã gọi người khác, gợi ý hoặc tự trả lời. Khi thời gian chờ tăng lên khoảng <b>3 giây trở lên</b>, câu trả lời của học sinh dài hơn, có lập luận hơn, và nhiều em tham gia hơn.</p>
<div class="wg" data-wg="wait"></div>
<h3>5 thói quen của người giảng cuốn hút</h3>
<ol>
<li><b>Hỏi trước, giảng sau</b>: “Theo các em, nếu máy tính phải tìm một cái tên trong danh sách 1 triệu tên thì làm sao?”</li>
<li><b>Hỏi cả lớp rồi mới gọi tên</b>, không gọi tên rồi mới hỏi (cả lớp đều phải nghĩ).</li>
<li><b>Kiểm tra hiểu thật</b>: thay “Các em hiểu chưa?” bằng một câu hỏi buộc phải dùng kiến thức: “Bạn nào đoán được đoạn code này in ra gì?”</li>
<li><b>Đổi nhịp</b>: xen kẽ giảng ngắn – hỏi – làm – thảo luận, thay vì nói liền một mạch.</li>
<li><b>Đón câu trả lời sai</b>: “Ý hay, bạn nghĩ vậy vì sao?” rồi để lớp cùng tìm chỗ chưa đúng; học sinh dám trả lời khi sai không bị chê.</li>
</ol>
<div class="pr" data-p="Tôi sắp giảng [nội dung] cho học sinh lớp [lớp] trong [số] phút. Gợi ý: (1) 1 câu hỏi mở đầu khiến học sinh tò mò, (2) 3 câu hỏi kiểm tra hiểu ở giữa bài (không phải câu “các em hiểu chưa”), (3) 2 hiểu lầm học sinh hay gặp và cách tôi phản hồi khi em trả lời sai mà không làm em ngại, (4) 1 lần đổi nhịp (hoạt động 2–3 phút) ở giữa bài."></div>
<p class="more">🧑‍🏫 Soạn kế hoạch bài dạy, phân hoá, xử lý tình huống: khoá <a href="../ai_giao_vien/ai_giao_vien.html">AI cho giáo viên</a>. Hiểu tâm lý học sinh: <a href="../tam_ly_hoc/hieu_va_day_hoc_sinh_thcs.html">Hiểu & dạy học sinh THCS</a>.</p>`},

{ id: 7, icon: "💬", t: "Nói chuyện hằng ngày: lắng nghe & đặt câu hỏi", s: "Câu hỏi tiếp nối, lắng nghe chủ động, nói ít mà được quý",
html: `
<p class="lead">Nhiều người nghĩ nói chuyện cuốn hút là có nhiều chuyện để kể. Nghiên cứu lại chỉ ra một điều khác: <b>người hỏi nhiều, nhất là hỏi tiếp, được quý hơn</b>.</p>
<p>Trong nghiên cứu của Huang và cộng sự (Harvard, 2017) trên các cuộc trò chuyện làm quen và hẹn hò nhanh, người đặt nhiều câu hỏi, đặc biệt là <b>câu hỏi tiếp nối</b> (hỏi sâu thêm vào điều người kia vừa nói), được bạn trò chuyện quý mến hơn. Điều thú vị: người ta thường <b>không đoán được</b> rằng hỏi nhiều lại có tác dụng như vậy.</p>
<h3>Câu hỏi đóng, mở và tiếp nối</h3>
<div class="wg" data-wg="openq"></div>
<h3>Lắng nghe chủ động</h3>
<ul>
<li><b>Nghe để hiểu</b>, không phải nghe để chờ tới lượt mình nói.</li>
<li><b>Nhắc lại bằng lời của mình</b>: “Tức là bạn thấy… đúng không?”. Người kia biết mình được hiểu.</li>
<li><b>Gọi tên cảm xúc</b>: “Nghe có vẻ hôm đó bạn khá bực.”</li>
<li><b>Đừng vội “cướp chuyện”</b>: “Mình cũng vậy nè, hôm trước mình…” — hãy hỏi thêm một câu trước khi kể chuyện của mình.</li>
</ul>
<div class="pr" data-p="Đóng vai một người bạn mới quen trong lớp, hơi ít nói. Tôi sẽ tập bắt chuyện. Trả lời tự nhiên, ngắn, không tự kể nhiều nếu tôi không hỏi. Sau 8 lượt, dừng vai và nhận xét: tôi đã hỏi bao nhiêu câu tiếp nối, chỗ nào tôi cướp chuyện, câu nào làm cuộc trò chuyện mở ra hay khép lại."></div>`},

{ id: 8, icon: "⚡", t: "Ứng biến & nói khi chưa chuẩn bị", s: "Khung PREP, câu hỏi khó, khi quên ý",
html: `
<p class="lead">Bị gọi bất ngờ, được hỏi ý kiến giữa cuộc họp, học sinh hỏi câu không ngờ tới… Một khung đơn giản giúp bạn nói mạch lạc ngay cả khi chỉ có 5 giây để nghĩ.</p>
<h3>Khung PREP</h3>
<table class="tbl sm">
<tr><td><b>P</b>oint</td><td>Nói ý chính trước</td><td>“Mình nghĩ nên cho học sinh dùng điện thoại có kiểm soát.”</td></tr>
<tr><td><b>R</b>eason</td><td>Lý do</td><td>“Vì điện thoại là công cụ tra cứu và học tập rất mạnh.”</td></tr>
<tr><td><b>E</b>xample</td><td>Ví dụ cụ thể</td><td>“Như tiết Tin tuần trước, cả lớp dùng điện thoại làm quiz trực tuyến và sôi nổi hẳn.”</td></tr>
<tr><td><b>P</b>oint</td><td>Nhắc lại ý chính</td><td>“Nên mình nghĩ cấm hẳn thì phí, có luật rõ ràng thì tốt hơn.”</td></tr>
</table>
<div class="wg" data-wg="prep"></div>
<h3>Khi gặp câu hỏi khó hoặc quên ý</h3>
<ul>
<li><b>Mua thời gian một cách tự nhiên</b>: nhắc lại câu hỏi (“Câu hỏi là… đúng không?”), hoặc nói thật “Cho mình nghĩ vài giây”.</li>
<li><b>Không biết thì nói không biết</b>, kèm bước tiếp theo: “Thầy chưa chắc, thầy sẽ kiểm tra và trả lời các em vào tiết sau.”</li>
<li><b>Quên ý</b>: tóm lại điều vừa nói (“Vậy là chúng ta đã thấy…”) thường giúp nhớ ra ý tiếp theo; người nghe không biết bạn vừa quên.</li>
</ul>
<p class="more">🎤 Luyện ứng biến: vào <a href="#/room/ung">Phòng luyện nói</a>, chọn “Ứng biến”, bốc đề và nói ngay.</p>`},

{ id: 9, icon: "📈", t: "Luyện tập có chủ đích", s: "Ghi âm tự nghe, một kỹ năng mỗi lần, AI làm huấn luyện viên, thử thách 30 ngày",
html: `
<p class="lead">Nói chuyện là kỹ năng giống chơi đàn: đọc sách giúp hiểu, nhưng chỉ <b>luyện tập có phản hồi</b> mới giúp giỏi lên. Lời khuyên quan trọng nhất của khoá: <b>ghi âm và nghe lại</b>.</p>
<h3>Vòng luyện tập</h3>
<ol class="flow">
<li><b>Chọn một kỹ năng</b> mỗi lần (ví dụ: chỉ tập ngắt nghỉ thay từ đệm).</li>
<li><b>Nói và ghi âm</b> 1–2 phút ở <a href="#/room">🎤 Phòng luyện nói</a>.</li>
<li><b>Nghe lại</b> (khó chịu lúc đầu, rồi sẽ quen) và <b>đo</b> bằng <a href="#/analyze">🔍 Phân tích bài nói</a>.</li>
<li><b>Sửa một điều</b>, nói lại lần nữa.</li>
<li><b>Xin góp ý</b> từ một người bạn hoặc từ AI.</li>
</ol>
<h3>AI làm huấn luyện viên</h3>
<div class="pr" data-p="Đây là bản ghi lời nói của tôi (chuyển từ giọng nói thành chữ, có thể còn lỗi nhận dạng) khi [giải thích / kể chuyện / giảng] về [chủ đề] cho [người nghe], dài khoảng [số] phút.
Góp ý như một huấn luyện viên nói trước công chúng: (1) ý chính có rõ không, nằm ở đâu, (2) cấu trúc có dễ theo không, (3) ví dụ có cụ thể không, (4) chỗ nào lủng củng, lặp ý hoặc dùng nhiều từ đệm, (5) 1 câu mở đầu và 1 câu kết thúc tốt hơn.
Chỉ chọn 2 điều quan trọng nhất để tôi sửa lần sau; đừng viết lại toàn bộ bài nói.
[dán bản ghi]"></div>
<h3>Thử thách 30 ngày</h3>
<p>Mỗi ngày một bài tập 5–10 phút: giải thích, kể chuyện, đặt câu hỏi, ứng biến, giảng thử. Ngày 29 bạn sẽ so sánh bản ghi âm của mình với ngày 1. <a href="#/challenge">🔥 Bắt đầu thử thách</a>.</p>
<p class="tip">💡 Tiến bộ đến từ <b>nhiều lần nói ngắn</b> hơn là một lần chuẩn bị rất kỹ. 2 phút mỗi ngày trong 30 ngày tốt hơn 1 buổi 60 phút.</p>`}
];

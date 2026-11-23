/* 10 bài của khoá "Học cùng AI".
   <div class="pr" data-p="...">  = khung prompt có nút Chép ([..] = chỗ điền, KHÔNG dùng dấu " thẳng bên trong)
   <div class="wg" data-wg="duo|curve|ladder|feynman|bloom|feedback|rubric|lean"></div> = widget */
const LESSONS = [
{ id: 0, icon: "🧠", t: "Học thật hay “cảm giác đã học”?", s: "AI là nạng chống hay gia sư, bằng chứng từ nghiên cứu",
html: `
<p class="lead">AI có thể giúp bạn học nhanh gấp nhiều lần, hoặc khiến bạn <b>tưởng</b> mình đã học trong khi thực ra chưa học gì. Khác biệt không nằm ở công cụ, mà ở <b>cách bạn dùng</b>.</p>
<h3>Một thí nghiệm đáng nhớ</h3>
<div class="card">
<p style="margin-top:0">Nhóm nghiên cứu ở Đại học Pennsylvania cho gần 1.000 học sinh trung học ở Thổ Nhĩ Kỳ luyện toán với AI (công bố trên tạp chí PNAS năm 2025). Có 3 nhóm:</p>
<ul><li><b>Không AI</b> (chỉ sách vở): nhóm đối chứng.</li><li><b>GPT Base</b>: giao diện giống ChatGPT thông thường.</li><li><b>GPT Tutor</b>: AI được dặn đóng vai gia sư, gợi ý từng bước, không đưa đáp án ngay.</li></ul>
<p>Trong buổi luyện tập có AI, điểm của nhóm GPT Base cao hơn nhóm đối chứng <b>48%</b>, nhóm GPT Tutor cao hơn <b>127%</b>. Nhưng ở bài kiểm tra <b>không có AI</b>, nhóm GPT Base làm <b>kém hơn 17%</b> so với nhóm không dùng AI, còn nhóm GPT Tutor chỉ ngang nhóm đối chứng.</p>
<small>Nguồn: Bastani và cộng sự, “Generative AI without guardrails can harm learning”, PNAS 122(26), 2025.</small></div>
<p>Bài học: <b>điểm cao khi có AI bên cạnh không có nghĩa là bạn đã học được</b>. Khi AI làm thay phần suy nghĩ, phần “học” bị bỏ qua.</p>
<h3>Cùng một câu hỏi, hai kiểu AI</h3>
<div class="wg" data-wg="duo"></div>
<h3>Nguyên tắc của cả khoá</h3>
<div class="grid2">
<div class="card bad"><h4>🩼 AI là nạng chống</h4><ul><li>Hỏi là chép đáp án</li><li>Nhờ viết hộ, dịch hộ, code hộ</li><li>Đọc giải thích của AI thấy “hiểu rồi” rồi bỏ qua</li><li>Không bao giờ tự kiểm tra khi không có AI</li></ul></div>
<div class="card good"><h4>🧑‍🏫 AI là gia sư</h4><ul><li>Tự thử trước, hỏi gợi ý sau</li><li>Tự giải thích lại, AI tìm lỗ hổng</li><li>AI ra câu hỏi, <b>bạn</b> trả lời</li><li>Định kỳ làm bài “tắt AI” để biết mình thật sự biết gì</li></ul></div>
</div>
<p class="tip">💡 Một câu để nhớ: <b>AI phải làm bạn suy nghĩ nhiều hơn, không phải ít đi.</b></p>`},

{ id: 1, icon: "🔬", t: "6 nguyên tắc học hiệu quả & AI giúp gì", s: "Truy xuất, giãn cách, xen kẽ, tự giải thích, ví dụ cụ thể, chữ + hình",
html: `
<p class="lead">Khoa học về học tập đã chỉ ra vài chiến lược hiệu quả hơn hẳn việc đọc đi đọc lại. Tin tốt: AI làm cho mỗi chiến lược này dễ áp dụng hơn rất nhiều.</p>
<table class="tbl">
<tr><th>Nguyên tắc</th><th>Là gì</th><th>AI giúp bằng cách</th></tr>
<tr><td><b>1. Truy xuất</b> (retrieval practice)</td><td>Tự nhớ lại, tự trả lời câu hỏi thay vì đọc lại</td><td>Sinh câu hỏi từ tài liệu của bạn, chấm câu trả lời</td></tr>
<tr><td><b>2. Giãn cách</b> (spacing)</td><td>Ôn rải rác qua nhiều ngày thay vì dồn một lúc</td><td>Lập lịch ôn, nhắc lại những gì bạn hay sai</td></tr>
<tr><td><b>3. Xen kẽ</b> (interleaving)</td><td>Trộn các dạng bài, buộc bạn chọn cách giải</td><td>Tạo bộ bài tập trộn dạng, không ghi tên dạng</td></tr>
<tr><td><b>4. Tự giải thích</b> (elaboration)</td><td>Hỏi “vì sao?”, nối kiến thức mới với cái đã biết</td><td>Nghe bạn giải thích, chỉ ra lỗ hổng</td></tr>
<tr><td><b>5. Ví dụ cụ thể</b></td><td>Gắn ý trừu tượng vào ví dụ đời thường</td><td>Đưa nhiều ví dụ và phản ví dụ khác nhau</td></tr>
<tr><td><b>6. Chữ + hình</b> (dual coding)</td><td>Kết hợp lời giải thích với sơ đồ, hình</td><td>Gợi ý sơ đồ, bảng so sánh, mô tả hình nên vẽ</td></tr>
</table>
<h3>Vì sao tự kiểm tra lại mạnh như vậy?</h3>
<p>Hiệu ứng kiểm tra (testing effect) đã được ghi nhận trong nghiên cứu khoảng một thế kỷ. Trong thí nghiệm nổi tiếng của Roediger & Karpicke (2006), sinh viên tự làm bài kiểm tra nhớ bài lâu hơn sinh viên chỉ đọc lại. Điều thú vị là chính sinh viên <b>không đoán được</b> điều này: đọc lại cho cảm giác “quen” nên ta tưởng mình đã thuộc.</p>
<h3>Giãn cách: đường cong quên</h3>
<div class="wg" data-wg="curve"></div>
<p class="more">Góc tự học đã có sẵn SRS (ôn ngắt quãng) ở Sổ từ vựng, Word form, Oxford 5000 và hai khoá tâm lý. AI không thay những công cụ đó; AI giúp bạn <b>tạo nội dung ôn</b> và <b>giải thích</b> những thẻ hay sai.</p>`},

{ id: 2, icon: "🧑‍🏫", t: "Biến AI thành gia sư", s: "Prompt gia sư, gợi ý theo bậc, chế độ học có sẵn",
html: `
<p class="lead">Mặc định, chatbot được thiết kế để <b>trả lời</b>. Muốn nó <b>dạy</b>, bạn phải nói rõ: đừng đưa đáp án, hãy hỏi tôi, gợi ý từng bậc.</p>
<h3>Prompt gia sư (dán đầu mỗi buổi học)</h3>
<div class="pr" data-p="Bạn là gia sư [môn] kiên nhẫn. Tôi đang học [chủ đề], trình độ hiện tại: [đã biết gì / chưa biết gì]. Mục tiêu buổi này: [hiểu được / làm được gì].
Cách dạy:
- Hỏi 2–3 câu ngắn để kiểm tra tôi đã biết gì trước khi giải thích.
- KHÔNG đưa đáp án hay lời giải hoàn chỉnh khi tôi chưa thử. Gợi ý từng bậc, từ nhẹ đến rõ.
- Mỗi lần chỉ hỏi 1 câu, chờ tôi trả lời.
- Khi tôi trả lời sai, chỉ ra chỗ sai và hỏi tiếp để tôi tự sửa.
- Cuối buổi: yêu cầu tôi tóm tắt lại bằng lời của mình, rồi cho 3 câu hỏi tự kiểm tra."></div>
<h3>Thang gợi ý: xin vừa đủ, đừng xin hết</h3>
<div class="wg" data-wg="ladder"></div>
<h3>Chế độ học có sẵn trong các công cụ</h3>
<p>Từ giữa năm 2025, cả ba công cụ lớn đều có một chế độ “dạy thay vì trả lời”: <b>Study mode</b> của ChatGPT, <b>Guided Learning</b> của Gemini, <b>Learning mode</b> của Claude. Các chế độ này hỏi ngược lại bạn, giải thích từng bước và hạn chế đưa đáp án ngay.</p>
<p class="note">⚠️ Tên gọi, vị trí nút và gói tài khoản hỗ trợ có thể thay đổi theo thời gian. Nếu không thấy chế độ học, prompt gia sư ở trên cho kết quả tương tự với mọi công cụ.</p>
<h3>Khi AI giải thích mà bạn vẫn chưa hiểu</h3>
<div class="pr" data-p="Tôi vẫn chưa hiểu phần [phần chưa hiểu]. Hãy giải thích lại theo cách khác: dùng một ví dụ đời thường, rồi một ví dụ trong [môn / chuyên ngành], rồi hỏi tôi 1 câu để kiểm tra xem tôi đã hiểu chưa."></div>`},

{ id: 3, icon: "💡", t: "Hiểu sâu một khái niệm mới", s: "Kỹ thuật Feynman, ví dụ – phản ví dụ, giải thích 3 mức",
html: `
<p class="lead">Đọc lời giải thích của AI rất dễ tạo cảm giác “à, hiểu rồi”. Cách chắc chắn nhất để biết mình hiểu thật: <b>tự giải thích lại</b> bằng lời của mình, rồi để AI tìm chỗ sai.</p>
<h3>Vòng Feynman với AI</h3>
<ol class="flow">
<li><b>Đọc / học</b> khái niệm từ giáo trình hoặc nhờ AI giải thích ngắn.</li>
<li><b>Đóng tài liệu, tự viết</b> lời giải thích như đang dạy cho bạn cùng lớp.</li>
<li><b>AI tìm lỗ hổng</b>: chỗ sai, chỗ mơ hồ, ý quan trọng bị thiếu.</li>
<li><b>Sửa và giải thích lại</b>, đến khi không còn lỗ hổng lớn.</li>
</ol>
<div class="wg" data-wg="feynman"></div>
<div class="pr" data-p="Tôi sẽ tự giải thích khái niệm [khái niệm] như đang dạy cho bạn cùng lớp. Đừng khen chung chung. Hãy:
(1) chỉ ra chỗ nào SAI,
(2) chỗ nào mơ hồ hoặc dùng từ chưa chính xác,
(3) ý quan trọng nào tôi bỏ sót,
(4) đặt cho tôi 1 câu hỏi để kiểm tra phần yếu nhất.
Chưa viết lại lời giải thích hoàn chỉnh; để tôi tự sửa trước.
Lời giải thích của tôi: [dán]"></div>
<h3>Ví dụ và phản ví dụ</h3>
<div class="pr" data-p="Với khái niệm [khái niệm], đưa 3 ví dụ ĐÚNG và 3 trường hợp trông giống nhưng KHÔNG phải (phản ví dụ). Đừng ghi đáp án cạnh từng trường hợp; trộn 6 trường hợp lại, để tôi tự phân loại rồi mới chấm."></div>
<h3>Giải thích theo 3 mức</h3>
<div class="pr" data-p="Giải thích [khái niệm] theo 3 mức, mỗi mức tối đa 5 câu: (1) cho học sinh cấp 2, (2) cho sinh viên năm nhất ngành [ngành], (3) theo cách chính xác như trong giáo trình, có thuật ngữ tiếng Anh. Sau đó hỏi tôi đang ở mức nào và mức tiếp theo tôi cần lấp gì."></div>
<p class="tip">💡 Với thuật ngữ chuyên ngành, luôn giữ <b>thuật ngữ tiếng Anh</b> bên cạnh tiếng Việt (overfitting, gradient, attention…). Đó là từ bạn sẽ gặp trong tài liệu và khi tìm kiếm.</p>`},

{ id: 4, icon: "🎯", t: "Tự kiểm tra cùng AI", s: "Câu hỏi theo mức Bloom, flashcard, chấm câu trả lời của bạn",
html: `
<p class="lead">Tự kiểm tra là chiến lược mạnh nhất, và AI có thể ra đề không giới hạn. Quy tắc vàng: <b>AI ra câu hỏi, bạn trả lời trước, AI chấm sau.</b></p>
<h3>Hỏi đủ các mức tư duy (thang Bloom)</h3>
<p>Câu hỏi “nhớ định nghĩa” chỉ là tầng thấp nhất. Muốn hiểu sâu, hãy xin câu hỏi ở các mức cao hơn.</p>
<div class="wg" data-wg="bloom"></div>
<h3>Bộ câu hỏi từ tài liệu của bạn</h3>
<div class="pr" data-p="Dựa CHỈ trên tài liệu dưới đây, tạo 8 câu hỏi tự kiểm tra: 2 câu nhớ, 2 câu hiểu, 2 câu vận dụng, 2 câu phân tích / so sánh. Trộn thứ tự, KHÔNG kèm đáp án.
Tôi trả lời xong sẽ gửi lại để bạn chấm từng câu: đúng / gần đúng / sai, chỉ ra chỗ thiếu, và trích câu trong tài liệu làm căn cứ.
[dán tài liệu / ghi chú]"></div>
<h3>Chấm câu trả lời của bạn</h3>
<div class="pr" data-p="Đây là câu trả lời của tôi cho các câu hỏi trên: [dán].
Chấm từng câu: đúng / gần đúng / sai, và giải thích ngắn. Với câu sai, đừng đưa đáp án ngay; cho tôi một gợi ý để tự sửa. Cuối cùng liệt kê 2–3 ý tôi cần ôn lại."></div>
<h3>Flashcard cho SRS</h3>
<div class="pr" data-p="Từ ghi chú sau, tạo [số] flashcard. Mỗi thẻ: mặt trước là một câu hỏi cụ thể (không phải chỉ một từ khoá), mặt sau là câu trả lời ngắn ≤ 25 từ. Một thẻ chỉ kiểm tra một ý. Trả về dạng bảng 2 cột Trước | Sau để tôi chép vào công cụ ôn tập.
[dán ghi chú]"></div>
<p class="note">⚠️ Câu hỏi và “đáp án” do AI tạo có thể sai. Khi AI chấm bạn sai mà bạn tin mình đúng, hãy mở lại giáo trình. Đôi khi chính AI nhầm.</p>`},

{ id: 5, icon: "🔤", t: "Tiếng Anh: từ vựng & ngữ pháp", s: "Collocation, họ từ, tự đặt câu và nhờ sửa đúng cách",
html: `
<p class="lead">Với ngoại ngữ, AI là bạn luyện tập không biết mệt. Nhưng nếu AI viết câu hộ bạn, bạn chỉ học được cách đọc câu của AI. Hãy để <b>bạn tạo câu</b>, AI phản hồi.</p>
<h3>Học một từ mới cho “dùng được”</h3>
<div class="pr" data-p="Tôi đang học từ “[từ]” (trình độ [B1 / B2]). Hãy cho:
(1) nghĩa chính và 1 nghĩa phụ hay gặp,
(2) 5 collocation thông dụng nhất,
(3) họ từ (danh / động / tính / trạng từ) nếu có,
(4) 2 câu ví dụ ngắn, tự nhiên,
(5) 1 lỗi người Việt hay mắc với từ này.
Sau đó yêu cầu tôi tự đặt 3 câu với từ này và chờ tôi gửi."></div>
<p class="more">🔗 Kết hợp với các khoá đã có: tách từ thành gốc ở <a href="../goc_tu.html">Gốc từ</a>, họ từ ở <a href="../word_form/word_form.html">Word form</a>, đọc từ trong ngữ cảnh ở <a href="../passage/oxford5000-passages/index.html">Oxford 5000 Passages</a>, ghi vào <a href="../tu_vung/so_tu_vung.html">Sổ từ vựng</a> để ôn SRS.</p>
<h3>Nhờ sửa câu: 3 kiểu phản hồi</h3>
<div class="wg" data-wg="feedback"></div>
<div class="pr" data-p="Đây là các câu tiếng Anh tôi tự viết: [dán].
Đừng viết lại cả câu. Với mỗi lỗi, đánh dấu bằng mã: [G] ngữ pháp, [V] chọn từ, [C] collocation, [S] chính tả, [P] dấu câu, kèm gợi ý ngắn. Để tôi tự sửa rồi gửi lại; sau đó bạn mới đưa bản đúng và giải thích quy tắc."></div>
<h3>Ngữ pháp: hiểu quy tắc qua ví dụ</h3>
<div class="pr" data-p="Tôi hay nhầm giữa [cấu trúc A] và [cấu trúc B]. Cho tôi 6 câu trộn lẫn, mỗi câu có một chỗ trống, KHÔNG kèm đáp án. Tôi điền xong bạn mới chấm và giải thích quy tắc phân biệt bằng một bảng ngắn."></div>
<p class="more">📘 Quy tắc chi tiết có ở khoá <a href="../ngu_phap/ngu-phap-tieng-anh-A-Z.html">Ngữ pháp A–Z</a>. AI dùng để luyện và hỏi thêm, sách dùng để tra cho chắc.</p>`},

{ id: 6, icon: "✍️", t: "Tiếng Anh: luyện viết đoạn văn", s: "Viết trước, tự chấm theo rubric, AI chấm & gắn mã lỗi, sổ lỗi",
html: `
<p class="lead">Kỹ năng viết chỉ tiến bộ khi <b>bạn</b> viết và <b>bạn</b> sửa. AI giúp ở hai chỗ: chấm theo tiêu chí rõ ràng, và chỉ ra lỗi để bạn tự sửa.</p>
<h3>Quy trình 6 bước</h3>
<ol class="flow">
<li><b>Lên ý (5 phút, không AI)</b>: câu chủ đề + 2–3 ý hỗ trợ + ví dụ.</li>
<li><b>Viết nháp (không AI)</b>: chấp nhận sai, miễn là viết hết.</li>
<li><b>Tự chấm theo rubric</b> bên dưới trước khi hỏi AI.</li>
<li><b>AI chấm cùng rubric</b> + gắn mã lỗi, không viết lại hộ.</li>
<li><b>Tự sửa</b> thành bản 2, rồi nhờ AI so sánh bản 1 và bản 2.</li>
<li><b>Ghi sổ lỗi</b>: 2–3 lỗi lặp lại nhiều nhất, để tuần sau chú ý.</li>
</ol>
<h3>Tự chấm trước, rồi để AI chấm cùng tiêu chí</h3>
<div class="wg" data-wg="rubric"></div>
<h3>So sánh bản 1 và bản 2</h3>
<div class="pr" data-p="Đây là bản 1 và bản 2 đoạn văn của tôi sau khi tự sửa. Chỉ ra: lỗi nào đã sửa đúng, lỗi nào sửa chưa đúng, lỗi mới phát sinh. Liệt kê 3 lỗi tôi lặp lại nhiều nhất để tôi ghi vào sổ lỗi, mỗi lỗi kèm 1 câu luyện tập.
Bản 1: [dán]
Bản 2: [dán]"></div>
<h3>Luyện nói</h3>
<p>Nhiều ứng dụng AI có chế độ trò chuyện bằng giọng nói. Hãy đặt vai trò trước: “Hãy là bạn trò chuyện tiếng Anh trình độ [B1], hỏi tôi về [chủ đề], mỗi lần 1 câu; cuối buổi liệt kê 5 lỗi tôi mắc và cách nói tự nhiên hơn.”</p>
<p class="note">⚠️ Bài viết nộp lấy điểm thì làm theo quy định của giảng viên. Dùng AI để <b>học viết</b> khác với nộp đoạn văn AI viết.</p>`},

{ id: 7, icon: "📖", t: "Đọc tài liệu chuyên ngành", s: "Đọc chủ động, tóm tắt trước khi hỏi, thuật ngữ, đọc code",
html: `
<p class="lead">Nhờ AI tóm tắt cả chương thì nhanh, nhưng bạn sẽ nhớ rất ít. Hãy dùng AI để <b>kiểm tra</b> bản tóm tắt của bạn, không phải để thay bạn đọc.</p>
<h3>Đọc chủ động: 4 bước</h3>
<ol class="flow">
<li><b>Lướt trước</b> tiêu đề, hình, tóm tắt: tự đặt 2–3 câu hỏi “mình muốn biết gì?”.</li>
<li><b>Đọc và ghi chú</b> bằng lời của mình.</li>
<li><b>Tự tóm tắt</b> 5–7 câu, không nhìn tài liệu.</li>
<li><b>AI đối chiếu</b> bản tóm tắt với tài liệu gốc.</li>
</ol>
<div class="pr" data-p="Đây là đoạn tài liệu tôi vừa đọc và bản tóm tắt tôi tự viết (không nhìn tài liệu).
So sánh: ý chính nào tôi nắm đúng, ý nào hiểu sai, ý quan trọng nào bị thiếu. Trích câu trong tài liệu làm bằng chứng. Đừng viết lại bản tóm tắt hộ tôi.
Tài liệu: [dán]
Tóm tắt của tôi: [dán]"></div>
<h3>Thuật ngữ tiếng Anh chuyên ngành</h3>
<div class="pr" data-p="Từ đoạn tài liệu sau, liệt kê các thuật ngữ chuyên ngành tiếng Anh, dạng bảng: Thuật ngữ | Nghĩa tiếng Việt thường dùng | Giải thích 1 câu | Câu gốc trong tài liệu. Chỉ lấy thuật ngữ có trong đoạn văn.
[dán]"></div>
<h3>Đọc code</h3>
<div class="pr" data-p="Tôi muốn hiểu đoạn code này, không cần sửa. Trước khi giải thích, hãy hỏi tôi: tôi nghĩ đoạn code làm gì? Sau khi tôi trả lời, chỉ ra chỗ tôi đoán đúng / sai, rồi giải thích từng khối. Cuối cùng cho tôi 1 bài tập nhỏ: sửa đoạn code để làm một việc khác tương tự.
[dán code]"></div>
<p class="more">🔬 Đọc bài báo khoa học và kiểm chứng trích dẫn: xem khoá <a href="../prompt_de_tai/prompt_de_tai.html#/l/4">Prompt làm đề tài · Bài 5</a>.</p>`},

{ id: 8, icon: "💻", t: "Học lập trình mà không mất kỹ năng", s: "Quy tắc 15 phút, xin gợi ý không xin lời giải, gõ lại & giải thích lại",
html: `
<p class="lead">Coding assistant viết code rất nhanh. Nhưng khi đang <b>học</b>, mục tiêu là bạn viết được code, không phải trong máy có code. Một vài quy tắc giúp bạn giữ kỹ năng.</p>
<h3>Học hay dựa? Thử phân loại</h3>
<div class="wg" data-wg="lean"></div>
<h3>5 quy tắc khi học code với AI</h3>
<ol>
<li><b>Quy tắc 15 phút</b>: tự thử ít nhất 15 phút (đọc lỗi, in biến, tra docs) trước khi hỏi.</li>
<li><b>Xin gợi ý, không xin lời giải</b>: “cho tôi hướng đi / tên khái niệm cần tìm”, chưa xin code.</li>
<li><b>Không copy, hãy gõ lại</b> code mẫu và đổi tên biến, thêm chú thích bằng lời của mình.</li>
<li><b>Giải thích lại</b> đoạn code AI đưa cho chính AI nghe; nhờ nó bắt lỗi trong lời giải thích.</li>
<li><b>Buổi “tắt AI”</b> mỗi tuần: tự làm một bài nhỏ từ đầu đến cuối.</li>
</ol>
<div class="pr" data-p="Tôi đang HỌC [chủ đề / thư viện], không phải cần code chạy gấp. Bài toán: [mô tả]. Tôi đã thử: [code / ý tưởng của tôi].
Đừng viết lời giải. Hãy: (1) nhận xét hướng tôi đang đi, (2) gợi ý bước tiếp theo ở mức nhẹ nhất, (3) nêu tên khái niệm hoặc hàm tôi nên tự tra. Nếu tôi vẫn bí, tôi sẽ xin gợi ý rõ hơn."></div>
<div class="pr" data-p="Tôi vừa viết lại đoạn code dưới đây và giải thích nó như sau: [lời giải thích của tôi].
Kiểm tra lời giải thích của tôi có đúng không, chỗ nào sai hoặc thiếu. Sau đó cho tôi 2 bài tập biến thể nhỏ để luyện cùng kỹ thuật, không kèm lời giải.
[dán code]"></div>
<p class="more">🧭 Khi làm dự án thật (không phải đang học), cách giao việc cho coding agent ở khoá <a href="../prompt_de_tai/prompt_de_tai.html#/l/7">Prompt làm đề tài · Bài 8</a>.</p>`},

{ id: 9, icon: "📅", t: "Kế hoạch, nhật ký & thói quen", s: "Một buổi học mẫu, nhật ký, kiểm tra lệ thuộc định kỳ, liêm chính",
html: `
<p class="lead">Chiến lược tốt chỉ có tác dụng khi thành thói quen. Phần này ghép mọi thứ thành <b>một buổi học mẫu</b>, và chỉ cách theo dõi bản thân.</p>
<h3>Một buổi học 45 phút mẫu</h3>
<table class="tbl sm">
<tr><td>5'</td><td><b>Khởi động không AI</b>: tự nhớ lại 3 ý của buổi trước (truy xuất)</td></tr>
<tr><td>15'</td><td><b>Học mới</b> từ giáo trình / video; AI gia sư giải thích chỗ khó</td></tr>
<tr><td>10'</td><td><b>Tự giải thích lại</b> (Feynman), AI tìm lỗ hổng</td></tr>
<tr><td>10'</td><td><b>Tự kiểm tra</b>: AI ra 5 câu, bạn trả lời, AI chấm</td></tr>
<tr><td>5'</td><td><b>Ghi nhật ký</b>: học gì, AI giúp gì, còn chưa hiểu gì → lần sau</td></tr>
</table>
<div class="pr" data-p="Tôi muốn học [môn / kỹ năng] trong [số] tuần, mỗi tuần [số] buổi, mỗi buổi [số] phút. Trình độ hiện tại: [ … ]. Mục tiêu: [ … ].
Lập kế hoạch theo tuần có: nội dung mới, buổi ôn tập giãn cách (ôn lại nội dung của 1 tuần và 3 tuần trước), 1 bài tự kiểm tra không AI mỗi 2 tuần. Trình bày dạng bảng Tuần | Nội dung mới | Ôn lại | Tự kiểm tra."></div>
<h3>Theo dõi bản thân</h3>
<div class="grid2">
<div class="card"><h4>📓 <a href="#/log">Nhật ký học với AI</a></h4><p style="margin:0">Ghi mỗi buổi: học gì, bao lâu, AI giúp kiểu gì, tự kiểm tra đúng bao nhiêu. Xem chuỗi ngày học và tỉ lệ “AI làm hộ”.</p></div>
<div class="card"><h4>🧭 <a href="#/check">Kiểm tra mức lệ thuộc AI</a></h4><p style="margin:0">12 câu tự đánh giá, làm lại mỗi tháng để xem mình đang tự chủ hơn hay dựa dẫm hơn.</p></div>
</div>
<h3>Liêm chính & quyền riêng tư</h3>
<ul>
<li>Bài tập có chấm điểm: làm theo quy định của giảng viên về AI. “Học cùng AI” khác với nộp sản phẩm AI làm.</li>
<li>Không dán thông tin cá nhân (của bạn hay người khác), đề thi chưa công bố, tài liệu nội bộ vào AI.</li>
<li>AI có thể sai: điều quan trọng thì kiểm tra lại với giáo trình, giảng viên.</li>
</ul>
<p class="tip">💡 Cuối mỗi tháng, mở nhật ký và tự hỏi: “Nếu tắt AI, tháng này mình làm được những gì mà tháng trước chưa làm được?”</p>`}
];

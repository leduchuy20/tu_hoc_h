/* ===== Dữ liệu khoá "Prompt tạo slide thuyết trình" ===== */
const STAGES = { plan: ["🗺️", "Dàn ý"], content: ["✍️", "Nội dung"], export: ["📤", "Ra file"], design: ["🎨", "Thiết kế"], speak: ["🎤", "Ghi chú & tập"], revise: ["🔁", "Sửa & soát"] };
const SITS = { all: ["🧰", "Dùng chung"], bc: ["📊", "Báo cáo môn học / nhóm"], gb: ["🧑‍🏫", "Giảng bài cho học sinh"], yt: ["💡", "Trình bày ý tưởng / dự án"] };

/* Thư viện mẫu prompt: st = giai đoạn, sit = tình huống. [..] = chỗ cần điền */
const TEMPLATES = [
/* ---- Dàn ý ---- */
{ id: "p1", st: "plan", sit: "all", t: "Dàn ý chuẩn (mẫu gốc)", p: `Bạn là [vai trò]. Tôi cần thuyết trình [thời lượng] phút cho [người nghe] về [chủ đề].
Mục tiêu: sau buổi này người nghe [hiểu / nhớ / làm được gì].
Hãy đề xuất dàn ý khoảng [số] slide. Mỗi slide ghi: tiêu đề (là một câu kết luận) + 2–3 ý chính + thời lượng nói gợi ý.
Chỉ đưa dàn ý, chưa viết nội dung chi tiết. Nếu cần thêm thông tin, hãy hỏi tôi trước.` },
{ id: "p2", st: "plan", sit: "all", t: "Để AI phỏng vấn bạn trước", p: `Tôi sắp làm một bài thuyết trình về [chủ đề]. Đừng viết gì vội.
Hãy hỏi tôi từng câu một (tối đa 6 câu) để hiểu: người nghe, mục tiêu, thời lượng, tài liệu tôi đang có, yêu cầu bắt buộc và phong cách mong muốn.
Sau khi đủ thông tin, tóm tắt lại bối cảnh trong 5 dòng để tôi xác nhận, rồi mới đề xuất dàn ý.` },
{ id: "p3", st: "plan", sit: "all", t: "3 phương án dàn ý để chọn", p: `Với bối cảnh trên, hãy đề xuất 3 dàn ý khác nhau về cách kể chuyện (ví dụ: đi từ câu hỏi, đi từ con số gây sốc, đi theo dòng thời gian). Mỗi phương án: tên khung, 6–8 tiêu đề slide, ưu và nhược điểm với người nghe [người nghe]. Chưa viết nội dung.` },
{ id: "p4", st: "plan", sit: "all", t: "Từ tài liệu dài → dàn ý", p: `Đây là tài liệu của tôi: [dán hoặc đính kèm].
Hãy rút ra 3–5 thông điệp quan trọng nhất cho người nghe [người nghe], rồi dựng dàn ý [số] slide xoay quanh các thông điệp đó.
Chỉ dùng nội dung có trong tài liệu; ghi số trang hoặc mục gốc cạnh mỗi slide để tôi đối chiếu.` },
{ id: "p5", st: "plan", sit: "bc", t: "Báo cáo nhóm: dàn ý + chia phần", p: `Bạn là trợ lý thiết kế bài báo cáo cho sinh viên. Nhóm tôi [số] người báo cáo [thời lượng] phút môn [tên môn] về đề tài [đề tài]. Tiêu chí chấm: [tiêu chí].
Đề xuất dàn ý [số] slide theo khung Vấn đề → Phương pháp → Kết quả → Hạn chế & hướng phát triển, chia phần trình bày đều cho từng thành viên (ghi tên người cạnh slide), kèm thời lượng mỗi phần. Chỉ dàn ý.` },
{ id: "p6", st: "plan", sit: "gb", t: "Giáo án → dàn ý slide 4 hoạt động", p: `Bạn là giáo viên [môn] giàu kinh nghiệm. Tôi dạy bài [tên bài] cho học sinh lớp [lớp], tiết [45] phút.
Mục tiêu bài học: học sinh [nêu được / giải thích được / vận dụng được …].
Đề xuất dàn ý slide theo 4 hoạt động Mở đầu → Hình thành kiến thức mới → Luyện tập → Vận dụng, kèm thời gian từng hoạt động. Slide chỉ hỗ trợ hoạt động của học sinh, không thay lời giáo viên.` },
{ id: "p7", st: "plan", sit: "yt", t: "Pitch ý tưởng: dàn ý 7 slide", p: `Bạn là cố vấn pitching. Tôi có [thời lượng] phút trình bày ý tưởng [ý tưởng] trước [ban giám khảo / nhà đầu tư / lãnh đạo].
Họ quan tâm nhất đến: [tiêu chí].
Đề xuất dàn ý 7 slide theo khung Vấn đề → Giải pháp → Bằng chứng → Thị trường/Tác động → Kế hoạch → Đội ngũ → Lời kêu gọi. Slide 1 mở bằng một câu chuyện hoặc con số gây chú ý.` },
/* ---- Nội dung ---- */
{ id: "c1", st: "content", sit: "all", t: "Bảng nội dung từng slide", p: `Dàn ý đã ổn. Hãy viết nội dung cho từng slide theo bảng:
| STT | Tiêu đề (câu kết luận, ≤ 12 từ) | Nội dung trên slide (tối đa 4 gạch đầu dòng, mỗi dòng ≤ 10 từ) | Gợi ý hình/biểu đồ | Ghi chú thuyết trình (60–100 từ) |
Phần giải thích dài đặt vào cột Ghi chú. Giọng [thân thiện / trang trọng].` },
{ id: "c2", st: "content", sit: "all", t: "Chỉ dùng tài liệu, không bịa", p: `Viết nội dung slide CHỈ dựa trên tài liệu tôi đưa: [dán hoặc đính kèm].
Không thêm số liệu, tên người hay trích dẫn bên ngoài. Chỗ nào cần thông tin mà tài liệu không có, ghi [CẦN KIỂM TRA].
Cuối cùng liệt kê mọi số liệu đã dùng kèm vị trí trong tài liệu gốc.` },
{ id: "c3", st: "content", sit: "all", t: "Ép chữ một slide quá dài", p: `Slide [số] đang quá nhiều chữ: “[dán nội dung]”.
Hãy rút còn tối đa 4 dòng, mỗi dòng ≤ 8 từ, giữ đúng ý chính. Phần bị cắt chuyển thành ghi chú thuyết trình. Đề xuất 1 hình hoặc biểu đồ có thể thay cho chữ.` },
{ id: "c4", st: "content", sit: "all", t: "Viết lại tiêu đề thành câu kết luận", p: `Đây là tiêu đề các slide của tôi: [dán danh sách].
Viết lại mỗi tiêu đề thành một câu kết luận ngắn (≤ 12 từ) nói rõ người nghe nên rút ra điều gì từ slide đó. Đưa 2 phương án cho mỗi tiêu đề.` },
{ id: "c5", st: "content", sit: "gb", t: "Câu hỏi khởi động + luyện tập", p: `Cho bài [tên bài], lớp [lớp]: viết
(1) 1 câu hỏi hoặc tình huống khởi động gần gũi đời sống học sinh,
(2) 3 câu hỏi luyện tập từ dễ đến khó (nhận biết → thông hiểu → vận dụng), có đáp án và lỗi sai học sinh hay mắc,
(3) 1 nhiệm vụ vận dụng làm theo nhóm trong [số] phút.
Mỗi câu trên slide ≤ 25 chữ, chữ to, dễ đọc.` },
{ id: "c6", st: "content", sit: "bc", t: "Slide phương pháp & kết quả", p: `Từ phần phương pháp và kết quả trong báo cáo [dán], hãy viết 3 slide:
(1) sơ đồ quy trình phương pháp dạng các bước mũi tên (≤ 6 bước, mỗi bước ≤ 5 từ),
(2) bảng hoặc biểu đồ kết quả chính (giữ nguyên số liệu),
(3) 3 nhận xét rút ra, mỗi nhận xét 1 dòng.
Không thêm số liệu ngoài báo cáo.` },
{ id: "c7", st: "content", sit: "yt", t: "Mỗi slide một thông điệp lớn", p: `Viết nội dung cho bài pitch theo phong cách tối giản: mỗi slide chỉ 1 thông điệp lớn (≤ 15 chữ) hoặc 1 con số lớn + 1 dòng giải thích. Toàn bộ lời giải thích đưa vào ghi chú. Số liệu chỉ lấy từ: [dán]; thiếu thì ghi [CẦN NGUỒN].` },
/* ---- Ra file ---- */
{ id: "e1", st: "export", sit: "all", t: "Tạo thẳng file .pptx", p: `Từ bảng nội dung đã chốt, hãy tạo file PowerPoint (.pptx) để tôi tải về:
- Tỉ lệ 16:9, font [Arial / Calibri], tiêu đề ≥ 32pt, nội dung ≥ 20pt.
- Màu chủ đạo [màu], nền sáng, nhất quán mọi slide.
- Ghi chú thuyết trình đưa vào phần Notes của từng slide.
- Slide có số liệu: vẽ biểu đồ [loại] đúng số liệu trong bảng, không thêm số khác.
- Chỗ cần hình mà chưa có ảnh: để khung trống ghi “[Hình: mô tả]”.` },
{ id: "e2", st: "export", sit: "all", t: "Dàn ý .txt cho Slides from Outline", p: `Chuyển nội dung các slide ở trên thành dàn ý văn bản thuần để tôi nhập vào PowerPoint bằng Slides from Outline:
- Mỗi tiêu đề slide nằm trên một dòng, KHÔNG thụt lề.
- Mỗi gạch đầu dòng nằm trên một dòng, thụt lề bằng đúng 1 ký tự Tab.
- Không dùng ký hiệu markdown (#, *, -), không đánh số, không dòng trống.
Đặt toàn bộ trong một khối code để tôi chép nguyên văn.` },
{ id: "e3", st: "export", sit: "all", t: "Script python-pptx", p: `Viết script Python dùng python-pptx tạo file [ten_file].pptx từ danh sách slide sau: [dán bảng/JSON].
Yêu cầu: dữ liệu slide là một list dict ở đầu file; slide đầu dùng layout Title Slide, còn lại Title and Content; ghi chú vào notes_slide; tỉ lệ 16:9; font [tên font]; có hàm add_bar_chart() cho slide có số liệu. Chỉ dùng python-pptx, giải thích ngắn cách chạy.` },
{ id: "e4", st: "export", sit: "all", t: "Đổ nội dung vào template có sẵn", p: `Tôi đính kèm file template .pptx của [trường / nhóm]. Hãy giữ nguyên master, màu, font và logo của template, chỉ đổ nội dung từ bảng trên vào đúng layout phù hợp (tiêu đề, nội dung, 2 cột, chỉ tiêu đề). Không tự tạo kiểu chữ mới. Liệt kê slide nào bạn chưa chắc nên dùng layout gì.` },
/* ---- Thiết kế ---- */
{ id: "d1", st: "design", sit: "all", t: "Chọn biểu đồ cho số liệu", p: `Với số liệu: [dán bảng], tôi muốn người nghe thấy [thông điệp].
Đề xuất loại biểu đồ phù hợp nhất và lý do, tiêu đề biểu đồ dạng câu kết luận, cách tô màu để làm nổi đúng 1 điểm quan trọng. Không thay đổi số liệu.` },
{ id: "d2", st: "design", sit: "all", t: "Bảng màu + font + quy tắc bố cục", p: `Đề xuất phong cách thiết kế cho bài thuyết trình [chủ đề] dành cho [người nghe]: 1 bảng màu (mã HEX: 1 màu chính, 1 màu nhấn, 2 màu trung tính), cặp font tiêu đề/nội dung có sẵn trên Windows, 3 quy tắc bố cục dùng cho mọi slide. Giải thích ngắn vì sao hợp với người nghe.` },
{ id: "d3", st: "design", sit: "all", t: "Gợi ý hình cho từng slide", p: `Với từng slide ở trên, mô tả 1 hình minh hoạ phù hợp (ảnh chụp, icon, sơ đồ hay biểu đồ), kèm từ khoá tiếng Anh để tôi tìm trên kho ảnh miễn phí. Ưu tiên hình đơn giản, ít chi tiết. Slide nào không cần hình thì ghi “không cần”.` },
{ id: "d4", st: "design", sit: "gb", t: "Slide dễ đọc cho cả lớp", p: `Kiểm tra bộ slide này cho tiết dạy lớp [lớp] trong phòng có máy chiếu: chữ có đủ to cho bàn cuối không (nội dung ≥ 28pt), độ tương phản màu, số chữ mỗi slide, hình có rõ không. Trả lời dạng bảng Slide | Vấn đề | Cách sửa.` },
/* ---- Ghi chú & tập ---- */
{ id: "s1", st: "speak", sit: "all", t: "Ghi chú thuyết trình (văn nói)", p: `Viết ghi chú thuyết trình cho từng slide, như lời tôi sẽ nói (văn nói, xưng “mình/các bạn”), mỗi slide khoảng [60–100] từ, tổng khoảng [thời lượng] phút.
Mỗi ghi chú gồm: 1 câu mở, phần giải thích hoặc ví dụ, 1 câu chuyển sang slide tiếp. Đánh dấu [DỪNG] ở chỗ nên ngừng để người nghe suy nghĩ.` },
{ id: "s2", st: "speak", sit: "all", t: "Canh thời gian, cắt cho vừa", p: `Đây là ghi chú của tôi cho [số] slide: [dán]. Tôi có [thời lượng] phút.
Ước lượng thời gian nói từng slide (khoảng 130 từ/phút), chỉ ra slide nào quá dài, và đề xuất cắt gì để vừa thời lượng mà không mất ý chính.` },
{ id: "s3", st: "speak", sit: "bc", t: "Giảng viên phản biện", p: `Đóng vai giảng viên chấm báo cáo môn [tên môn], khó tính nhưng công bằng. Dựa trên slide của tôi, hỏi tôi từng câu một (tổng 5 câu), từ dễ đến khó, nhắm vào điểm yếu về phương pháp, dữ liệu và kết quả. Sau mỗi câu trả lời, nhận xét ngắn và gợi ý cách trả lời tốt hơn.` },
{ id: "s4", st: "speak", sit: "gb", t: "AI đóng vai học sinh", p: `Đóng vai học sinh lớp [lớp] đang nghe tôi giảng bài [tên bài]. Thỉnh thoảng hỏi những câu học sinh thật hay hỏi (kể cả câu ngây ngô hoặc hiểu sai). Sau buổi tập, liệt kê chỗ nào tôi giải thích còn trừu tượng và gợi ý ví dụ cụ thể hơn.` },
{ id: "s5", st: "speak", sit: "yt", t: "Mở đầu 20 giây & kết 15 giây", p: `Viết câu mở đầu 20 giây và câu kết 15 giây thật dễ nhớ cho bài trình bày về [ý tưởng], người nghe là [người nghe]. Đưa 3 phương án khác giọng: truyền cảm / dựa trên số liệu / hài hước nhẹ.` },
{ id: "s6", st: "speak", sit: "yt", t: "Ban giám khảo hỏi khó", p: `Đóng vai ban giám khảo [cuộc thi]. Hỏi tôi 5 câu khó nhất về tính khả thi, chi phí, đối thủ và tác động, mỗi lần 1 câu. Sau cùng chấm thang 10 theo 4 tiêu chí: rõ ràng, thuyết phục, khả thi, sáng tạo, kèm 1 điều cần sửa ngay.` },
/* ---- Sửa & soát ---- */
{ id: "r1", st: "revise", sit: "all", t: "Tự soát theo checklist", p: `Rà toàn bộ slide theo checklist: (1) mỗi slide một ý, (2) tiêu đề là câu kết luận, (3) không quá 5 dòng, (4) mọi số liệu đều có trong tài liệu tôi đưa (liệt kê số liệu KHÔNG có nguồn), (5) thuật ngữ khó đã được giải thích, (6) tổng thời lượng vừa [thời lượng] phút. Trả lời bảng Slide | Vấn đề | Cách sửa.` },
{ id: "r2", st: "revise", sit: "all", t: "Sửa có mục tiêu (giữ – đổi)", p: `Giữ nguyên slide [các slide giữ]. Sửa slide [số]: [mô tả cụ thể muốn đổi, ví dụ “đổi thành so sánh trước–sau 2 cột, tiêu đề nêu kết luận”]. Không thay đổi các slide khác. Chỉ đưa lại những slide đã sửa.` },
{ id: "r3", st: "revise", sit: "all", t: "Đọc bằng mắt người nghe", p: `Đọc bộ slide này như một [người nghe] lần đầu nghe về chủ đề. Chỉ ra 3 chỗ dễ khó hiểu nhất, 1 slide có thể bỏ, và 1 câu hỏi người nghe nhiều khả năng sẽ hỏi mà slide chưa trả lời.` },
{ id: "r4", st: "revise", sit: "all", t: "Ẩn danh dữ liệu trước khi dán", p: `Tôi sẽ dán bảng dữ liệu [mô tả]. Trước khi phân tích, hãy nhắc tôi nếu thấy họ tên, số điện thoại, email hay điểm số gắn với người cụ thể, và gợi ý cách thay bằng mã (HS01, HS02…) để giữ quyền riêng tư.` }
];

/* Bài tập sửa prompt tệ → tốt. is = các vấn đề có thật (khoá trong FIXKEYS) */
const FIXKEYS = {
  role: "Thiếu vai trò cho AI", goal: "Không nêu mục tiêu", aud: "Không nói người nghe là ai", ctx: "Thiếu thời lượng / số slide / tiêu chí",
  src: "Không đưa nguồn, dễ bị bịa số liệu", fmt: "Không quy định định dạng kết quả", style: "Không giới hạn độ dài / giọng văn",
  scope: "Đòi tất cả trong một lượt", vague: "Yêu cầu sửa mơ hồ", privacy: "Lộ thông tin cá nhân"
};
const FIXES = [
{ ctx: "Bạn cần báo cáo nhóm môn Kinh tế vi mô, 10 phút, đề tài giá xăng ảnh hưởng đến chi tiêu sinh viên.", bad: "Làm cho tôi bài thuyết trình về giá xăng.",
  is: ["role", "goal", "aud", "ctx", "src", "fmt", "style"],
  good: `Bạn là trợ lý thiết kế bài báo cáo cho sinh viên kinh tế. Nhóm tôi 4 người báo cáo 10 phút trước giảng viên môn Kinh tế vi mô về đề tài “Giá xăng tăng ảnh hưởng thế nào đến chi tiêu của sinh viên”.
Mục tiêu: giảng viên thấy nhóm vận dụng được khái niệm độ co giãn của cầu.
Đề xuất dàn ý 8 slide (tiêu đề là câu kết luận, tối đa 3 ý mỗi slide, chia phần cho 4 người), giọng rõ ràng, học thuật. Số liệu chỉ lấy từ bảng khảo sát tôi sẽ dán sau; chưa có thì ghi [CẦN SỐ LIỆU]. Chỉ dàn ý, hỏi tôi nếu thiếu thông tin.`,
  why: "Câu gốc chỉ có chủ đề. AI phải đoán người nghe, độ dài, mục tiêu… nên sẽ ra một bài chung chung kiểu sách giáo khoa." },
{ ctx: "Bạn dạy tiết Vật lý lớp 6, bài “Lực ma sát”, 45 phút.", bad: "Bạn là giáo viên giỏi. Hãy làm slide bài Lực ma sát thật hay, đầy đủ, chi tiết nhất có thể, khoảng 30 slide, có hình, có quiz, có trò chơi, có giáo án luôn.",
  is: ["goal", "ctx", "scope", "style"],
  good: `Bạn là giáo viên Vật lý THCS. Tôi dạy bài “Lực ma sát” cho lớp 6, tiết 45 phút, có máy chiếu.
Mục tiêu: học sinh nêu được ma sát là gì và kể được 2 ví dụ ma sát có lợi, 2 ví dụ có hại.
Trước tiên chỉ đề xuất dàn ý khoảng 12 slide theo 4 hoạt động Mở đầu → Hình thành kiến thức → Luyện tập → Vận dụng, kèm thời gian từng hoạt động. Mỗi slide ≤ 25 chữ. Giáo án và trò chơi tôi sẽ nhờ ở lượt sau.`,
  why: "“Thật hay, chi tiết nhất” không phải tiêu chí đo được; 30 slide cho 45 phút là quá nhiều; đòi slide + giáo án + trò chơi cùng lúc làm chất lượng từng phần giảm." },
{ ctx: "AI vừa đưa bộ 10 slide, bạn thấy slide 4 và 7 quá dài, slide 9 thiếu ví dụ.", bad: "Chưa ổn, làm lại hay hơn đi.",
  is: ["vague"],
  good: `Giữ nguyên slide 1–3, 5, 6, 8, 10.
Slide 4 và 7: rút còn tối đa 3 dòng, mỗi dòng ≤ 8 từ; phần cắt chuyển vào ghi chú.
Slide 9: thêm 1 ví dụ đời thường mà sinh viên năm nhất dễ liên hệ.
Chỉ đưa lại 3 slide đã sửa.`,
  why: "AI không biết bạn chê điều gì nên sẽ viết lại toàn bộ, có khi làm hỏng cả những slide đang tốt." },
{ ctx: "Bạn trình bày ý tưởng app học từ vựng ở cuộc thi khởi nghiệp, 5 phút.", bad: "Viết slide pitch app học từ vựng, nhớ thêm số liệu thị trường cho thuyết phục.",
  is: ["src", "aud", "ctx", "goal"],
  good: `Bạn là cố vấn pitching. Tôi có 5 phút trình bày ý tưởng app ôn từ vựng theo lịch cho sinh viên, trước ban giám khảo cuộc thi khởi nghiệp sinh viên (chấm: vấn đề có thật, giải pháp khác biệt, khả thi).
Mục tiêu: ban giám khảo tin vấn đề có thật và muốn xem bản demo.
Đề xuất dàn ý 7 slide. Số liệu thị trường CHỈ dùng những gì tôi dán dưới đây; thiếu thì ghi [CẦN NGUỒN], tuyệt đối không tự điền số.
[dán số liệu]`,
  why: "“Thêm số liệu cho thuyết phục” gần như mời AI bịa ra con số. Bị ban giám khảo hỏi nguồn là mất điểm ngay." },
{ ctx: "Bạn muốn làm slide báo cáo kết quả học tập của lớp chủ nhiệm cho buổi họp phụ huynh.", bad: "Đây là bảng điểm lớp 7A: Nguyễn Văn An 4.5, Trần Thị Bình 8.0, Lê Minh Châu 3.2 … Làm slide báo cáo cho phụ huynh, nêu rõ em nào học yếu.",
  is: ["privacy", "goal", "style"],
  good: `Tôi là giáo viên chủ nhiệm lớp 7A, cần 6 slide cho buổi họp phụ huynh đầu năm (20 phút).
Mục tiêu: phụ huynh nắm tình hình chung của lớp và cách phối hợp với giáo viên.
Dữ liệu đã ẩn danh (HS01, HS02…): [dán]. Chỉ trình bày số liệu tổng hợp (phân bố điểm, tiến bộ so với kỳ trước), không nêu tên hay mã học sinh cụ thể trên slide.
Giọng tích cực, tôn trọng, tập trung vào giải pháp.`,
  why: "Dán họ tên kèm điểm vào AI là lộ dữ liệu cá nhân; nêu tên “em học yếu” trước cả phòng họp còn gây tổn thương cho học sinh." },
{ ctx: "Bạn đã có dàn ý tốt và muốn file PowerPoint để chỉnh tiếp.", bad: "Xuất ra powerpoint.",
  is: ["fmt", "style"],
  good: `Từ bảng nội dung đã chốt ở trên, hãy tạo file .pptx:
- 16:9, font Calibri, tiêu đề ≥ 32pt, nội dung ≥ 20pt; màu chính xanh dương đậm, màu nhấn cam.
- Ghi chú thuyết trình đưa vào Notes của từng slide.
- Slide 5 vẽ biểu đồ cột đúng số liệu trong bảng.
- Chỗ cần hình: khung trống ghi “[Hình: mô tả]”.
(Nếu công cụ không tạo được file, hãy đưa dàn ý .txt dùng cho Slides from Outline.)`,
  why: "Không nói tỉ lệ, font, màu, chỗ đặt ghi chú… nên file ra có thể lệch hẳn với ý bạn, phải chỉnh lại từ đầu." },
{ ctx: "Bạn tóm tắt một bài báo khoa học 20 trang thành 5 phút thuyết trình ở seminar.", bad: "Tóm tắt bài báo này thành slide. [đính kèm PDF]",
  is: ["aud", "goal", "ctx", "fmt"],
  good: `Bạn là trợ lý nghiên cứu. Tôi trình bày 5 phút ở seminar của lab (người nghe là sinh viên cùng ngành NLP, chưa đọc bài này) về bài báo đính kèm.
Mục tiêu: mọi người hiểu bài giải quyết vấn đề gì, ý tưởng chính và kết quả nổi bật, để quyết định có nên đọc kỹ không.
Đề xuất 5 slide: Vấn đề → Ý tưởng chính → Phương pháp (1 sơ đồ) → Kết quả chính → Hạn chế & câu hỏi thảo luận.
Mỗi slide ≤ 4 dòng; ghi số trang nguồn cho mọi số liệu.`,
  why: "“Tóm tắt thành slide” có thể ra 15 slide hoặc 3 slide; không biết người nghe đã biết gì nên AI không chọn được mức chi tiết." },
{ ctx: "Bạn cần thuyết trình bằng tiếng Anh 7 phút trong lớp English Speaking về chủ đề sống xanh.", bad: "Make slides about green living in English please, many slides, a lot of text so I can read it.",
  is: ["style", "aud", "ctx", "goal"],
  good: `You are an English speaking coach. I will give a 7-minute talk to my English Speaking class (university students, B1–B2 level) about green living.
Goal: classmates remember 3 easy habits they can start this week.
Suggest an outline of 7 slides: short titles, max 3 bullet points of ≤ 6 words each. Put everything I will say in the speaker notes (simple B1 English, about 80 words per slide), not on the slides.`,
  why: "Nhiều chữ trên slide để “đọc” làm bài nói đơn điệu; người nghe sẽ đọc slide thay vì nghe bạn. Lời nói nên nằm ở speaker notes." }
];

/* Quiz cuối bài: q, o (lựa chọn), a (chỉ số đúng), e (giải thích) */
const QUIZ = {
0: [
 { q: "Việc nào KHÔNG nên giao hẳn cho AI khi làm slide?", o: ["Gợi ý dàn ý", "Rút gọn đoạn văn dài", "Quyết định số liệu nào là đúng", "Viết nháp ghi chú thuyết trình"], a: 2, e: "AI có thể bịa số liệu. Kiểm chứng và chịu trách nhiệm về số liệu là việc của bạn." },
 { q: "Vì sao nên làm theo nhiều lượt (dàn ý → nội dung → file) thay vì một prompt khổng lồ?", o: ["Vì AI không đọc được prompt dài", "Vì duyệt dàn ý trước rẻ hơn nhiều so với sửa slide đã làm xong", "Vì như vậy tốn ít lượt chat hơn", "Vì AI chỉ nhớ được một câu"], a: 1, e: "Sửa một dòng dàn ý mất vài giây; sửa cả bộ slide đã làm xong mất cả buổi." },
 { q: "Prompt “Làm slide về ô nhiễm nhựa” thiếu nhiều nhất thông tin gì?", o: ["Chủ đề", "Người nghe, thời lượng, mục tiêu", "Tên công cụ AI", "Lời chào"], a: 1, e: "Có chủ đề nhưng AI phải đoán mọi thứ còn lại, nên kết quả chung chung." },
 { q: "Bước nào trong quy trình 5 bước nên làm ĐẦU TIÊN?", o: ["Chọn bảng màu", "Viết ghi chú thuyết trình", "Lập và duyệt dàn ý", "Tạo file .pptx"], a: 2, e: "Dàn ý quyết định phần lớn chất lượng; mọi bước sau đều dựa trên nó." }
],
1: [
 { q: "“…để học sinh giải thích được vì sao lá cây có màu xanh” là mảnh nào?", o: ["Vai trò", "Mục tiêu", "Định dạng", "Phong cách"], a: 1, e: "Mục tiêu trả lời: sau buổi đó người nghe hiểu hoặc làm được gì." },
 { q: "“Bảng: STT | Tiêu đề | 3 ý | Gợi ý hình” thuộc mảnh nào?", o: ["Bối cảnh", "Nguồn", "Định dạng", "Người nghe"], a: 2, e: "Định dạng quy định kết quả trả về trông như thế nào." },
 { q: "Câu “Nếu cần thêm thông tin, hãy hỏi tôi trước” giúp gì?", o: ["Làm AI trả lời nhanh hơn", "AI hỏi lại thứ bạn quên cung cấp thay vì tự đoán", "Giúp prompt ngắn hơn", "Không có tác dụng"], a: 1, e: "Đây là “mảnh phụ” rất đáng giá: biến thông tin còn thiếu thành câu hỏi thay vì phỏng đoán." },
 { q: "Ở lượt thứ 3 trong CÙNG cuộc trò chuyện, bạn có cần nhắc lại đủ 7 mảnh không?", o: ["Có, lúc nào cũng phải đủ 7 mảnh", "Không, chỉ cần nói phần thay đổi vì AI đã có bối cảnh", "Phải mở cuộc trò chuyện mới", "Chỉ cần ghi vai trò"], a: 1, e: "Trong cùng cuộc trò chuyện, bối cảnh đã có sẵn. Chỉ khi mở cuộc trò chuyện mới mới cần đưa lại." }
],
2: [
 { q: "Thuyết trình 10 phút, khoảng 1–2 phút/slide nội dung. Số slide hợp lý nhất?", o: ["3–4", "7–9", "20–25", "30"], a: 1, e: "Khoảng 5–8 slide nội dung, cộng slide tiêu đề và slide kết." },
 { q: "Khung câu chuyện hợp với báo cáo đồ án nhất?", o: ["Vấn đề → Phương pháp → Kết quả → Hạn chế", "Mở đầu → Luyện tập → Vận dụng", "Chỉ liệt kê định nghĩa", "Kể theo bảng chữ cái"], a: 0, e: "Giảng viên muốn thấy bạn giải quyết vấn đề gì, bằng cách nào và kết quả ra sao." },
 { q: "Sau khi nhận dàn ý đầu tiên, nên làm gì?", o: ["Đồng ý ngay để tiết kiệm thời gian", "Nhờ AI tạo file luôn", "Duyệt lại: đúng mục tiêu chưa, có slide thừa không, vừa thời lượng không", "Xoá và hỏi lại y hệt"], a: 2, e: "Duyệt dàn ý là bước rẻ nhất để sửa hướng đi." },
 { q: "Tiết dạy 45 phút có nhiều hoạt động cho học sinh thường cần…", o: ["Nhiều slide hơn thuyết trình 45 phút", "Ít slide hơn, vì phần lớn thời gian học sinh làm việc", "Đúng 45 slide", "Không cần slide"], a: 1, e: "Slide giảng bài chỉ hỗ trợ hoạt động; thời gian học sinh làm bài không cần nhiều slide." }
],
3: [
 { q: "Tiêu đề nào là “câu kết luận”?", o: ["Kết quả khảo sát", "Phần 3", "70% sinh viên dùng túi nilon mỗi ngày", "Số liệu"], a: 2, e: "Câu kết luận cho người nghe biết ngay họ nên rút ra điều gì." },
 { q: "Một slide có tiêu đề “Nguyên nhân và giải pháp” nên…", o: ["Giữ nguyên", "Tách thành 2 slide", "Thêm chữ cho đủ", "Bỏ tiêu đề"], a: 1, e: "Tiêu đề cần chữ “và” thường là dấu hiệu có 2 ý, nên tách thành 2 slide." },
 { q: "Phần giải thích dài nên đặt ở đâu?", o: ["Trên slide, cỡ chữ nhỏ", "Trong ghi chú thuyết trình", "Ở slide cuối", "Không cần giải thích"], a: 1, e: "Slide để nhìn, lời giải thích để nói. Ghi chú thuyết trình là chỗ của nó." },
 { q: "Cách đặt giới hạn tốt nhất để AI không viết dài?", o: ["“Viết ngắn thôi”", "“Tối đa 4 gạch đầu dòng, mỗi dòng ≤ 10 từ”", "“Đừng dài quá nhé”", "Không cần giới hạn"], a: 1, e: "Giới hạn có con số cụ thể thì AI làm theo được; “ngắn thôi” thì mỗi lần một kiểu." }
],
4: [
 { q: "Trong file .txt dùng cho Slides from Outline, dòng KHÔNG thụt lề trở thành…", o: ["Gạch đầu dòng", "Tiêu đề slide mới", "Ghi chú", "Bị bỏ qua"], a: 1, e: "Dòng không thụt lề là tiêu đề slide; dòng thụt lề bằng Tab là gạch đầu dòng." },
 { q: "Lệnh Slides from Outline nằm ở đâu?", o: ["File › Export", "Home › New Slide › Slides from Outline", "Design › Themes", "View › Notes"], a: 1, e: "Trang đầu (Home) › mũi tên Trang chiếu Mới (New Slide) › Trang chiếu từ Dàn bài." },
 { q: "Khi nào python-pptx là lựa chọn tốt nhất?", o: ["Khi không biết lập trình", "Khi cần tạo lại nhiều lần hoặc tự động hoá, và bạn quen Python", "Khi chỉ cần 1 slide", "Khi muốn AI chọn màu"], a: 1, e: "Script cho phép sửa dữ liệu rồi chạy lại, rất hợp với người mạnh Python." },
 { q: "Trường bắt buộc dùng template riêng. Cách nào hợp nhất?", o: ["Để AI tự thiết kế từ đầu", "Xin bảng nội dung rồi đổ vào template (hoặc đính kèm template để AI giữ nguyên master)", "Chụp màn hình slide", "Không dùng AI"], a: 1, e: "Giữ master của template, chỉ thay nội dung, để đúng quy định." }
],
5: [
 { q: "Muốn cho thấy doanh số thay đổi qua 12 tháng, dùng biểu đồ…", o: ["Tròn", "Đường", "3D", "Bảng 12 cột chữ"], a: 1, e: "Biểu đồ đường thể hiện xu hướng theo thời gian rõ nhất." },
 { q: "Tỉ lệ 9 nhóm chi tiêu khác nhau, biểu đồ tròn có hợp không?", o: ["Rất hợp", "Không hợp lắm, quá nhiều phần; nên dùng cột/thanh ngang", "Chỉ hợp khi dùng 3D", "Hợp nếu đủ màu"], a: 1, e: "Biểu đồ tròn dễ đọc khi có khoảng 5 phần trở xuống." },
 { q: "Chưa có số liệu cho biểu đồ, nên yêu cầu AI…", o: ["Tự ước lượng cho hợp lý", "Đánh dấu [CẦN SỐ LIỆU] thay vì đoán", "Lấy số của năm khác", "Bỏ biểu đồ"], a: 1, e: "Không để AI tự “điền” số; đánh dấu để bạn đi tìm nguồn thật." },
 { q: "Ảnh do AI tạo nên dùng thế nào trong báo cáo?", o: ["Làm bằng chứng cho kết quả", "Ghi rõ là ảnh minh hoạ", "Không cần ghi gì", "Thay cho biểu đồ số liệu"], a: 1, e: "Ảnh AI tạo chỉ để minh hoạ, không phải bằng chứng." }
],
6: [
 { q: "Ghi chú thuyết trình tốt nên có…", o: ["Chép lại y nguyên chữ trên slide", "Câu mở, phần giải thích/ví dụ và câu chuyển ý", "Chỉ số trang", "Danh sách tài liệu tham khảo"], a: 1, e: "Ghi chú là lời nói: mở ý, giải thích, rồi dẫn sang slide sau." },
 { q: "Để luyện trả lời câu hỏi, cách dùng AI hiệu quả là…", o: ["Nhờ AI viết sẵn mọi câu trả lời rồi học thuộc", "Cho AI đóng vai người nghe và hỏi từng câu một", "Không cần tập", "Hỏi AI câu hỏi dễ nhất"], a: 1, e: "Hỏi từng câu, bạn trả lời, AI góp ý: giống buổi tập thật." },
 { q: "Nói khoảng 130 từ/phút, 10 slide mỗi slide 100 từ ghi chú thì mất khoảng…", o: ["3 phút", "Gần 8 phút", "20 phút", "1 phút"], a: 1, e: "1000 từ ÷ 130 ≈ 7,7 phút." },
 { q: "Điều AI KHÔNG thay được trong bước này?", o: ["Viết nháp lời nói", "Ước lượng thời gian", "Tập nói thành tiếng và bấm giờ", "Đặt câu hỏi phản biện"], a: 2, e: "Chỉ tập thật mới cho bạn sự trôi chảy và tự tin." }
],
7: [
 { q: "Câu sửa nào hiệu quả nhất?", o: ["“Làm lại hay hơn”", "“Ngắn lại”", "“Giữ slide 1–4; slide 5 đổi thành so sánh 2 cột, tiêu đề nêu kết luận”", "“Sai rồi”"], a: 2, e: "Nói rõ giữ gì, đổi gì, đổi thành gì." },
 { q: "Cách giảm nguy cơ AI bịa số liệu?", o: ["Viết prompt dài hơn", "Đưa tài liệu nguồn, yêu cầu chỉ dùng nó và trích vị trí nguồn", "Dùng AI khác", "Hỏi AI có bịa không"], a: 1, e: "Giới hạn nguồn + yêu cầu trích dẫn + tự kiểm lại tài liệu gốc." },
 { q: "Làm slide về kết quả học tập của học sinh, nên…", o: ["Dán nguyên bảng điểm có họ tên", "Thay tên bằng mã (HS01…) trước khi dán", "Chụp ảnh bảng điểm", "Gửi cho bạn bè xem trước"], a: 1, e: "Bảo vệ quyền riêng tư: ẩn danh dữ liệu trước khi đưa vào AI." },
 { q: "Về liêm chính học thuật khi dùng AI làm slide báo cáo, điều đúng là…", o: ["Không cần quan tâm", "Làm theo quy định của môn/trường và ghi rõ phần có AI hỗ trợ khi được yêu cầu", "Luôn bị cấm", "Chỉ cần đổi vài chữ"], a: 1, e: "Quy định mỗi môn khác nhau; minh bạch là cách an toàn." }
],
8: [
 { q: "Trong chuỗi 5 prompt của một tình huống, vì sao nên dùng CÙNG một cuộc trò chuyện?", o: ["Để AI nhớ bối cảnh và nội dung đã chốt", "Vì mỗi tài khoản chỉ có 1 cuộc", "Để tiết kiệm pin", "Không quan trọng"], a: 0, e: "Các prompt sau dựa trên dàn ý và nội dung đã chốt ở lượt trước." },
 { q: "Slide giảng bài cho học sinh lớp 7 khác slide pitch chủ yếu ở…", o: ["Có nhiều hoạt động cho học sinh, chữ to, câu hỏi luyện tập", "Phải có biểu đồ thị trường", "Phải nền tối", "Không cần mục tiêu"], a: 0, e: "Slide giảng bài phục vụ hoạt động học, không phải để thuyết phục." },
 { q: "Bài pitch 5 phút nên có mỗi slide…", o: ["Nhiều chữ để giám khảo đọc", "Một thông điệp lớn hoặc một con số lớn", "Toàn bộ kế hoạch kinh doanh", "Bảng 10 cột"], a: 1, e: "Ít chữ, thông điệp rõ; phần giải thích nằm trong lời nói." },
 { q: "Báo cáo nhóm 4 người, điều nên thêm vào prompt dàn ý là…", o: ["Tên trường", "Chia phần trình bày cho từng người và thời lượng mỗi phần", "Màu áo nhóm", "Số trang báo cáo"], a: 1, e: "Chia phần giúp chuyển người nói mượt và đúng giờ." }
]
};

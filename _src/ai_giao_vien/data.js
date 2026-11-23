/* ===== Dữ liệu khoá "AI cho giáo viên" ===== */
const STAGES = { khbd: ["📝", "Soạn KHBD"], hd: ["🎲", "Hoạt động & phiếu"], de: ["🧮", "Câu hỏi & đề"], cham: ["📋", "Rubric & nhận xét"], ph: ["🪜", "Phân hoá"], th: ["🧭", "Tình huống"], gt: ["✉️", "Phụ huynh & hành chính"], dd: ["⚖️", "Đạo đức & AI cho HS"] };
const SITS = { all: ["🧰", "Dùng chung"], tin: ["💻", "Tin học"], thcs: ["🏫", "THCS / chủ nhiệm"] };

const TEMPLATES = [
/* ---- KHBD ---- */
{ id: "k1", st: "khbd", sit: "all", t: "Đoạn bối cảnh dạy học (dán đầu cuộc trò chuyện)", p: `Bối cảnh dạy học của tôi (dùng cho cả cuộc trò chuyện này):
- Môn: [môn], cấp: [THPT / THCS], lớp: [lớp]. Bộ sách: [bộ sách].
- Học sinh: [sĩ số, trình độ chung, nhóm cần lưu ý].
- Điều kiện: [phòng máy, máy chiếu, internet, thời lượng tiết].
- Định hướng: Chương trình GDPT 2018, phát triển phẩm chất và năng lực.
Bám đúng YCCĐ tôi cung cấp, không thêm nội dung ngoài chương trình. Thiếu thông tin thì hỏi tôi trước.` },
{ id: "k2", st: "khbd", sit: "all", t: "YCCĐ → mục tiêu + chuỗi hoạt động", p: `Bài: [tên bài], lớp [lớp], [số] tiết. YCCĐ (đúng theo chương trình): [dán].
Lượt này chỉ: (1) viết mục tiêu kiến thức, năng lực chung, năng lực đặc thù, phẩm chất — động từ đo được, gắn với từng ý của YCCĐ; (2) đề xuất 4 hoạt động (Mở đầu, Hình thành kiến thức mới, Luyện tập, Vận dụng) kèm thời gian, tổng đúng [số phút] phút. Chưa viết chi tiết.` },
{ id: "k3", st: "khbd", sit: "all", t: "Chi tiết 1 hoạt động (a–b–c–d)", p: `Viết chi tiết Hoạt động [số]: [tên] theo 4 mục: a) Mục tiêu (gắn ý nào của YCCĐ), b) Nội dung (câu hỏi / nhiệm vụ cụ thể), c) Sản phẩm (học sinh nộp / trình bày gì, tiêu chí đạt), d) Tổ chức thực hiện 4 bước: chuyển giao nhiệm vụ; thực hiện nhiệm vụ; báo cáo, thảo luận; kết luận, nhận định. Ghi rõ giáo viên làm gì, học sinh làm gì, thời gian từng bước.` },
{ id: "k4", st: "khbd", sit: "all", t: "Soát KHBD như tổ trưởng chuyên môn", p: `Đóng vai tổ trưởng chuyên môn góp ý KHBD dưới đây. Kiểm tra: mỗi hoạt động có gắn YCCĐ không; câu hỏi / nhiệm vụ có rõ để học sinh biết phải làm gì và nộp gì không; thời gian có khả thi với lớp [sĩ số] em không; có hoạt động nào giáo viên nói quá nhiều không.
Trả lời bảng: Hoạt động | Vấn đề | Đề xuất sửa.
[dán KHBD]` },
{ id: "k5", st: "khbd", sit: "tin", t: "KHBD bài lập trình Python (khởi động)", p: `Bạn là giáo viên Tin học THPT dạy Python. Bài [tên bài, ví dụ câu lệnh rẽ nhánh if], lớp [lớp], [số] tiết, phòng máy [số] máy. YCCĐ: [dán].
Đề xuất hoạt động Mở đầu 5–7 phút gắn tình huống đời sống của học sinh (ví dụ: tính tiền điện theo bậc, xếp loại điểm), dẫn tới câu hỏi “làm sao để máy tính tự chọn?”. Kèm câu hỏi giáo viên đặt ra và câu trả lời dự kiến của học sinh.` },
/* ---- Hoạt động & phiếu ---- */
{ id: "h1", st: "hd", sit: "all", t: "3 phương án hoạt động để chọn", p: `Mục tiêu: [mục tiêu hoạt động] (bài [tên], lớp [lớp], [số] phút, [điều kiện]). Đề xuất 3 phương án khác nhau. Mỗi phương án: cách tổ chức từng bước, sản phẩm học sinh, ưu / nhược với lớp đông, khó khăn có thể gặp và cách xử lý.` },
{ id: "h2", st: "hd", sit: "all", t: "Phiếu học tập 1 trang A4", p: `Soạn phiếu học tập cho hoạt động [tên]: tiêu đề, mục tiêu ngắn, 3–4 nhiệm vụ từ dễ đến khó (1 nhiệm vụ mở rộng), chỗ trống ghi kết quả; đáp án / gợi ý chấm riêng cho giáo viên. Ngôn ngữ hợp học sinh lớp [lớp], vừa 1 trang A4.` },
{ id: "h3", st: "hd", sit: "tin", t: "Bài sắp xếp code (Parsons)", p: `Viết chương trình Python ngắn (8–12 dòng) cho bài toán: [bài toán], phù hợp học sinh lớp [lớp]. Sau đó xáo trộn thứ tự các dòng (giữ nguyên thụt lề trong từng dòng) để học sinh sắp xếp lại. Kèm đáp án và 2 câu hỏi: “dòng nào phải đứng trước dòng nào, vì sao?”.` },
{ id: "h4", st: "hd", sit: "tin", t: "Thử thách săn lỗi (debug)", p: `Viết 4 đoạn code Python, mỗi đoạn có đúng 1 lỗi cố ý, độ khó tăng dần: lỗi cú pháp, lỗi thụt lề, lỗi logic điều kiện, lỗi vòng lặp chạy sai số lần. Chủ đề: [chủ đề]. Kèm: thông báo lỗi Python hiển thị (nếu có), vị trí lỗi, cách sửa, và câu hỏi gợi ý cho học sinh trước khi xem đáp án. Hãy kiểm tra kỹ từng đoạn code.` },
{ id: "h5", st: "hd", sit: "tin", t: "Hoạt động unplugged", p: `Thiết kế hoạt động unplugged (không dùng máy tính) 10–15 phút để học sinh lớp [lớp] hiểu [khái niệm: thuật toán sắp xếp / vòng lặp / tìm kiếm nhị phân…]. Dùng đồ vật dễ kiếm (thẻ giấy, bút, học sinh đóng vai). Mô tả chuẩn bị, luật chơi, câu hỏi chốt kiến thức và cách nối sang lúc lập trình.` },
{ id: "h6", st: "hd", sit: "all", t: "Câu hỏi khởi động gần gũi", p: `Đưa 5 câu hỏi / tình huống khởi động cho bài [tên bài], lớp [lớp], gần gũi đời sống học sinh (game, mạng xã hội, trường lớp…), mỗi câu kèm cách dẫn từ câu trả lời của học sinh vào nội dung bài mới.` },
/* ---- Câu hỏi & đề ---- */
{ id: "d1", st: "de", sit: "all", t: "Trắc nghiệm nhiều lựa chọn theo YCCĐ", p: `Viết [số] câu trắc nghiệm nhiều lựa chọn cho YCCĐ “[dán]”, mức độ [Biết / Hiểu / Vận dụng], lớp [lớp]. Mỗi câu 4 phương án, đúng 1 đáp án; phương án nhiễu dựa trên lỗi sai thường gặp (ghi rõ lỗi nào); không dùng “tất cả các đáp án trên”; độ dài phương án tương đương. Kèm đáp án và giải thích.` },
{ id: "d2", st: "de", sit: "all", t: "Câu Đúng – Sai 4 ý", p: `Viết [số] câu Đúng – Sai cho YCCĐ “[dán]”, lớp [lớp]. Mỗi câu có ngữ cảnh / dữ kiện chung và 4 ý a, b, c, d, độ khó tăng dần (a Biết, b–c Hiểu, d Vận dụng). Ghi đáp án Đ/S từng ý và giải thích.` },
{ id: "d3", st: "de", sit: "all", t: "Câu trả lời ngắn", p: `Viết [số] câu trả lời ngắn cho YCCĐ “[dán]”, lớp [lớp]. Đáp án là một số hoặc một cụm từ ngắn, duy nhất, không gây tranh cãi khi chấm. Kèm đáp án, lời giải và các cách viết đáp án được chấp nhận.` },
{ id: "d4", st: "de", sit: "all", t: "Bản đặc tả từ ma trận", p: `Đây là ma trận đề của tôi: [dán ma trận]. YCCĐ từng chủ đề: [dán]. Viết bản đặc tả: với mỗi ô (chủ đề × dạng câu × mức độ), mô tả cụ thể học sinh cần làm được gì (động từ đo được) và số câu. Không thêm nội dung ngoài YCCĐ.` },
{ id: "d5", st: "de", sit: "all", t: "Soát đề như người phản biện", p: `Soát đề kiểm tra dưới đây: câu nào có 2 đáp án đúng hoặc không có đáp án đúng; câu nào lộ đáp án; phương án nhiễu nào vô lý; câu nào lệch mức độ so với ma trận; lỗi chính tả / thuật ngữ. Trả lời bảng: Câu | Vấn đề | Đề xuất sửa. Với câu có code / tính toán, tự giải lại để kiểm tra đáp án.
[dán đề + đáp án]` },
{ id: "d6", st: "de", sit: "tin", t: "Câu hỏi đọc hiểu code", p: `Viết 5 câu hỏi “đọc code đoán kết quả” bằng Python cho chủ đề [chủ đề], lớp [lớp], độ khó tăng dần. Mỗi câu: đoạn code ≤ 8 dòng, hỏi kết quả in ra; đáp án; giải thích từng bước chạy (bảng giá trị biến). Kiểm tra kỹ kết quả từng đoạn.` },
/* ---- Rubric & nhận xét ---- */
{ id: "r1", st: "cham", sit: "all", t: "Rubric phân tích 4 mức", p: `Xây rubric chấm [sản phẩm] lớp [lớp], gắn YCCĐ “[dán]”. Bảng: Tiêu chí (3–5) | Mức 1 | Mức 2 | Mức 3 | Mức 4 | Điểm. Mô tả bằng hành vi quan sát được. Thêm bản rút gọn bằng ngôn ngữ học sinh để các em tự đánh giá.` },
{ id: "r2", st: "cham", sit: "all", t: "Chấm nháp + nhận xét 3 phần", p: `Bài làm của học sinh (đã ẩn tên, HS[số]) và rubric dưới đây. Chấm NHÁP theo từng tiêu chí, trích chỗ cụ thể làm căn cứ; viết nhận xét: (1) điều em làm tốt, (2) 1–2 điều cần cải thiện kèm gợi ý cụ thể, (3) một bước tiếp theo làm ngay. Xưng “thầy/cô – em”, giọng khích lệ.
Rubric: [dán]
Bài làm: [dán]` },
{ id: "r3", st: "cham", sit: "all", t: "Lỗi phổ biến của cả lớp", p: `Đây là tổng hợp lỗi tôi ghi lại khi chấm bài lớp [lớp] (đã ẩn danh): [dán danh sách lỗi]. Nhóm thành 3–5 loại lỗi, mỗi loại: mô tả, nguyên nhân có thể, 1 hoạt động 5–10 phút để chữa trên lớp, 1 bài tập luyện thêm.` },
{ id: "r4", st: "cham", sit: "thcs", t: "Nhận xét học bạ / sổ liên lạc", p: `Viết 3 phương án nhận xét ngắn (≤ 40 chữ) cho học sinh có đặc điểm: [điểm mạnh], [điều cần cố gắng] (không nêu tên). Giọng tích cực, cụ thể, có hướng phấn đấu; tránh từ quy kết tính cách; không lặp lại khuôn mẫu chung chung.` },
/* ---- Phân hoá ---- */
{ id: "p1", st: "ph", sit: "all", t: "Một nhiệm vụ, ba mức", p: `Mục tiêu: [mục tiêu]. Nhiệm vụ gốc: [nhiệm vụ]. Tạo 3 phiên bản: Mức 1 (có mẫu, điền chỗ trống, gợi ý từng bước), Mức 2 (cơ bản, 1 gợi ý), Mức 3 (bài mở / thêm điều kiện). Kèm tiêu chí hoàn thành chung và đáp án cho giáo viên.` },
{ id: "p2", st: "ph", sit: "all", t: "3 cách giải thích khác", p: `Học sinh lớp [lớp] chưa hiểu [khái niệm] sau khi tôi giảng theo cách [cách đã dùng]. Đề xuất 3 cách giải thích khác: ví dụ đời thường, hoạt động trực quan / unplugged, sơ đồ (mô tả để tôi vẽ). Mỗi cách kèm 1 câu hỏi kiểm tra nhanh.` },
{ id: "p3", st: "ph", sit: "tin", t: "Thử thách cho học sinh khá giỏi", p: `Với bài [tên bài], tạo 3 thử thách mở rộng cho học sinh làm xong sớm: không cần kiến thức ngoài chương trình quá nhiều, có thể tự kiểm tra kết quả, có yếu tố sáng tạo (ví dụ: tối ưu, thêm tính năng, tự đặt bài toán). Kèm gợi ý chấm.` },
{ id: "p4", st: "ph", sit: "all", t: "Hỗ trợ học sinh gặp khó khăn", p: `Một số học sinh (không nêu tên) gặp khó khăn với [kỹ năng: đọc đề dài / gõ phím / tư duy thuật toán]. Đề xuất: 3 điều chỉnh nhỏ trong cách giao nhiệm vụ, 1 công cụ hỗ trợ (bảng gợi ý, thẻ các bước), và cách đánh giá tiến bộ của các em theo thời gian.` },
/* ---- Tình huống ---- */
{ id: "t1", st: "th", sit: "all", t: "Phân tích tình huống theo ABC", p: `Tôi là giáo viên [môn] lớp [lớp]. Tình huống (ẩn danh): [trước đó / học sinh làm gì / tôi và lớp phản ứng ra sao].
Phân tích theo ABC; đề xuất 2 cách xử lý tại lớp, 1 cách trao đổi riêng, 1 điều chỉnh lâu dài; điều KHÔNG nên làm. Không chẩn đoán bệnh lý; nếu cần chuyên gia thì nói rõ.` },
{ id: "t2", st: "th", sit: "all", t: "AI đóng vai để tập nói", p: `Đóng vai [học sinh / phụ huynh / đồng nghiệp] trong tình huống: [mô tả]. Phản ứng như người thật, không quá dễ chịu. Tôi trả lời như giáo viên. Sau khoảng 6 lượt, dừng vai và nhận xét câu nào của tôi làm căng thẳng tăng / giảm, gợi ý cách nói khác.` },
{ id: "t3", st: "th", sit: "thcs", t: "Kế hoạch hỗ trợ một học sinh", p: `Học sinh lớp [lớp] (ẩn danh) có biểu hiện: [hành vi cụ thể, tần suất, bối cảnh]. Lập kế hoạch hỗ trợ 4 tuần: mục tiêu hành vi cụ thể, cách ghi nhận tiến bộ, cách khen đúng lúc, phối hợp gia đình và giáo viên bộ môn, khi nào cần chuyển tư vấn tâm lý học đường.` },
/* ---- Phụ huynh & hành chính ---- */
{ id: "g1", st: "gt", sit: "all", t: "Tin nhắn phụ huynh hướng hợp tác", p: `Soạn tin nhắn gửi phụ huynh, tối đa 80 chữ, giọng tôn trọng, khách quan, hướng hợp tác. Sự việc: [cụ thể, ngày giờ]. Tôi đã làm: [ … ]. Mong phụ huynh phối hợp: [ … ]. Chỉ mô tả hành vi, không quy kết tính cách. Đưa 2 phiên bản: ngắn và chi tiết hơn.` },
{ id: "g2", st: "gt", sit: "all", t: "Ghi chú → biên bản họp", p: `Từ ghi chú dưới đây viết biên bản: thời gian, địa điểm, thành phần, nội dung từng vấn đề, kết luận, phân công. Giữ nguyên số liệu; thiếu thông tin ghi [CẦN BỔ SUNG].
[dán ghi chú]` },
{ id: "g3", st: "gt", sit: "thcs", t: "Nội dung họp phụ huynh đầu năm", p: `Soạn nội dung buổi họp phụ huynh đầu năm lớp [lớp] (45 phút): chương trình, tình hình chung của lớp (số liệu tổng hợp, không nêu tên học sinh), quy định lớp, cách liên lạc, đề nghị phối hợp. Kèm 5 câu hỏi phụ huynh hay hỏi và gợi ý trả lời.` },
{ id: "g4", st: "gt", sit: "all", t: "Trả lời phụ huynh đang bức xúc", p: `Phụ huynh nhắn (đã ẩn tên): “[dán tin nhắn]”. Gợi ý tin nhắn trả lời: ghi nhận cảm xúc, nêu sự việc khách quan, đề xuất gặp trao đổi trực tiếp. Tránh tranh luận qua tin nhắn, không đưa thông tin của học sinh khác. 2 phiên bản.` },
/* ---- Đạo đức & AI cho HS ---- */
{ id: "e1", st: "dd", sit: "all", t: "Ẩn danh dữ liệu trước khi dùng AI", p: `Tôi sắp dùng AI để phân tích [bảng điểm / bài làm / phiếu khảo sát]. Liệt kê các trường thông tin cần xoá hoặc thay mã (họ tên, ngày sinh, ảnh, số điện thoại, thông tin gia đình, sức khoẻ…) và gợi ý cách đặt mã (HS01…) để vẫn phân tích được mà không lộ danh tính.` },
{ id: "e2", st: "dd", sit: "all", t: "Thiết kế lại bài tập khó “làm hộ”", p: `Đây là bài tập về nhà hiện tại: [dán]. Học sinh có thể nhờ AI làm hộ dễ dàng. Đề xuất 3 cách thiết kế lại để AI khó làm thay mà vẫn đạt mục tiêu: gắn trải nghiệm cá nhân / dữ liệu lớp tự thu, yêu cầu quá trình (nháp, nhật ký), bảo vệ miệng ngắn hoặc làm trên lớp.` },
{ id: "e3", st: "dd", sit: "all", t: "Quy tắc dùng AI của lớp", p: `Soạn hoạt động 15 phút để học sinh lớp [lớp] cùng xây 3–5 quy tắc dùng AI trong học tập: so sánh 2 cách hỏi AI cùng một bài (xin đáp án vs. xin gợi ý từng bước), thảo luận, chốt quy tắc. Kèm phiếu học tập và câu hỏi thảo luận.` }
];

const FIXKEYS = {
  role: "Thiếu vai trò cho AI", yccd: "Không có bài / YCCĐ cụ thể", hs: "Không nói đối tượng học sinh", ctx: "Thiếu thời lượng / thiết bị / bối cảnh lớp",
  fmt: "Không quy định định dạng (khung KHBD, bảng…)", check: "Không có tiêu chí / không yêu cầu kiểm tra", scope: "Đòi quá nhiều trong một lượt", privacy: "Lộ dữ liệu cá nhân học sinh", tone: "Giọng điệu / cách nói không phù hợp"
};
const FIXES = [
{ ctx: "Bạn cần KHBD bài câu lệnh rẽ nhánh if trong Python, Tin học 10, 2 tiết.", bad: "Soạn giáo án bài if trong Python cho tôi.",
  is: ["role", "yccd", "hs", "ctx", "fmt", "check"],
  good: `Bạn là giáo viên Tin học THPT nhiều kinh nghiệm dạy Python. Bài: câu lệnh rẽ nhánh if, lớp 10, 2 tiết (90 phút), phòng máy 20 máy (2 em/máy), có máy chiếu. Lớp 40 em, khoảng 1/3 chưa từng lập trình.
YCCĐ (theo chương trình): [dán].
Lượt này chỉ: (1) mục tiêu kiến thức, năng lực, phẩm chất gắn với từng ý YCCĐ; (2) chuỗi 4 hoạt động kèm thời gian, tổng đúng 90 phút. Chưa viết chi tiết. Nếu thiếu thông tin, hỏi tôi trước.`,
  why: "Không có YCCĐ, học sinh, thời lượng, thiết bị: AI sẽ viết một giáo án chung chung, có thể lệch chương trình và không chạy được trong phòng máy của bạn." },
{ ctx: "Cuối kỳ, bạn cần đề kiểm tra Tin học 10 theo cấu trúc mới.", bad: "Ra đề kiểm tra cuối kỳ 1 Tin 10, 40 câu trắc nghiệm có đáp án.",
  is: ["yccd", "fmt", "check", "scope"],
  good: `Tôi đã có ma trận đề cuối kỳ 1 Tin học 10 theo Công văn 7991 (dán dưới đây) và YCCĐ từng chủ đề.
Lượt này chỉ viết Phần I: 12 câu trắc nghiệm nhiều lựa chọn đúng theo ô ma trận (chủ đề × mức độ). Mỗi câu 4 phương án, nhiễu dựa trên lỗi sai thường gặp, kèm đáp án và giải thích. Câu có code Python: tự kiểm tra kết quả kỹ.
[dán ma trận + YCCĐ]`,
  why: "40 câu trắc nghiệm không đúng cấu trúc đề mới (có cả Đúng – Sai, trả lời ngắn, tự luận); không có ma trận nên mức độ và phạm vi sẽ lệch." },
{ ctx: "Bạn muốn nhận xét bài kiểm tra cho cả lớp nhanh hơn.", bad: "Đây là bảng điểm lớp 10A3 có họ tên, ngày sinh, số điện thoại phụ huynh. Viết nhận xét cho từng em.",
  is: ["privacy", "check", "fmt"],
  good: `Đây là bảng kết quả lớp (đã ẩn danh: HS01…HS40, chỉ còn điểm từng phần và ghi chú lỗi chính tôi ghi khi chấm).
Với mỗi học sinh, viết nhận xét ≤ 30 chữ: 1 điểm mạnh dựa trên điểm phần cao nhất, 1 điều cần cải thiện dựa trên lỗi chính, giọng khích lệ. Tôi sẽ đọc lại và chỉnh trước khi ghi vào hệ thống.
[dán bảng ẩn danh]`,
  why: "Dán họ tên, ngày sinh, số điện thoại của học sinh và phụ huynh vào AI là xử lý dữ liệu cá nhân không cần thiết, trái với nguyên tắc bảo vệ dữ liệu trẻ em." },
{ ctx: "Một học sinh lớp 8 nhiều lần không làm bài tập về nhà, bạn muốn nhắn phụ huynh.", bad: "Viết tin nhắn cho phụ huynh em Nam lớp 8A, nói em ấy lười, không chịu học, cần phụ huynh quản lý chặt hơn.",
  is: ["tone", "privacy", "fmt"],
  good: `Soạn tin nhắn gửi phụ huynh một học sinh lớp 8 (tôi sẽ tự điền tên), tối đa 80 chữ, giọng tôn trọng, hướng hợp tác.
Sự việc: 3 lần trong 2 tuần qua em chưa nộp bài tập về nhà môn Tin (các ngày …). Ở lớp em vẫn tham gia thực hành tốt.
Mong phụ huynh: trao đổi với con xem có khó khăn gì, và hẹn gặp ngắn nếu thuận tiện.
Chỉ mô tả hành vi, không quy kết tính cách. 2 phiên bản.`,
  why: "“Lười, không chịu học” là nhận xét tính cách, dễ khiến phụ huynh phòng thủ. Mô tả hành vi cụ thể + ghi nhận điểm tốt + đề nghị hợp tác hiệu quả hơn." },
{ ctx: "Bạn muốn có phiếu học tập cho hoạt động luyện tập vòng lặp for.", bad: "Làm phiếu học tập vòng lặp for thật hay, nhiều bài, đủ cho cả lớp giỏi lẫn yếu, có trò chơi, có cả slide trình chiếu.",
  is: ["scope", "hs", "ctx", "check"],
  good: `Soạn phiếu học tập cho hoạt động Luyện tập (20 phút) bài vòng lặp for, Tin học 10, lớp 40 em, phòng máy 2 em/máy.
Gồm 3 mức nhiệm vụ: Mức 1 điền chỗ trống vào code có sẵn; Mức 2 viết chương trình tính tổng 1..n; Mức 3 in bảng cửu chương có định dạng. Tiêu chí hoàn thành chung: chạy đúng với 2 bộ dữ liệu thử. Vừa 1 trang A4, đáp án riêng cho giáo viên. Slide tôi sẽ nhờ ở lượt sau.`,
  why: "“Thật hay, nhiều bài, đủ cho mọi đối tượng, có cả slide” trong một lượt: AI sẽ làm mỗi thứ một ít, không thứ nào dùng ngay được." },
{ ctx: "AI vừa viết 10 câu trắc nghiệm có code Python cho bạn.", bad: "Ok, in đề luôn.",
  is: ["check"],
  good: `Trước khi in, soát lại 10 câu trên: với mỗi câu có code, chạy từng bước bằng bảng giá trị biến và xác nhận kết quả in ra; chỉ ra câu nào có 2 đáp án đúng / không có đáp án đúng / lộ đáp án. Trả lời bảng Câu | Kết quả kiểm tra | Cần sửa?
(Sau đó tôi sẽ tự chạy thử code trên máy cho các câu quan trọng.)`,
  why: "AI có thể tính sai kết quả code hoặc tạo câu có 2 đáp án đúng. Một câu sai trong đề kiểm tra gây mất công giải trình và mất niềm tin của học sinh." },
{ ctx: "Một học sinh lớp 7 thường xuyên nói chuyện, trêu bạn trong giờ.", bad: "Học sinh này bị tăng động phải không? Cách trị học sinh hư?",
  is: ["tone", "ctx", "check"],
  good: `Tôi là giáo viên Tin học lớp 7. Một học sinh (ẩn danh) thường nói chuyện, trêu bạn, chủ yếu trong phần giáo viên giảng lý thuyết dài, ít xảy ra khi thực hành trên máy. Khi bị nhắc, em cười và cả lớp cười theo.
Phân tích theo ABC; đề xuất 2 cách xử lý tại lớp, 1 cách trao đổi riêng, 1 điều chỉnh cách dạy. Đừng chẩn đoán bệnh lý; nếu có dấu hiệu cần chuyên gia thì nói rõ.`,
  why: "AI không thể (và không nên) chẩn đoán qua vài dòng mô tả. “Trị học sinh hư” dẫn tới các biện pháp trừng phạt; mô tả bối cảnh cụ thể mới tìm ra nguyên nhân." },
{ ctx: "Bạn cần bản đặc tả đề kiểm tra giữa kỳ.", bad: "Viết bản đặc tả đề giữa kỳ Tin 11.",
  is: ["yccd", "fmt", "check"],
  good: `Đây là ma trận đề giữa kỳ 1 Tin học 11 của tổ (dán dưới) và YCCĐ từng chủ đề (dán dưới, đúng theo chương trình).
Viết bản đặc tả: với mỗi ô ma trận (chủ đề × dạng câu × mức độ), mô tả cụ thể học sinh cần làm được gì bằng động từ đo được và số câu tương ứng. Không thêm nội dung ngoài YCCĐ. Trình bày dạng bảng giống mẫu của tổ: [mô tả cột].
[dán ma trận + YCCĐ]`,
  why: "Không có ma trận và YCCĐ, AI sẽ tự “đoán” nội dung Tin 11 và có thể lệch chương trình, lệch số câu." }
];

const QUIZ = {
0: [
 { q: "Việc nào giáo viên KHÔNG nên giao hẳn cho AI?", o: ["Soạn nháp phiếu học tập", "Gợi ý câu hỏi khởi động", "Quyết định điểm số cuối cùng của học sinh", "Soạn nháp tin nhắn thông báo"], a: 2, e: "AI có thể chấm nháp, nhưng đánh giá và chịu trách nhiệm về điểm là việc của giáo viên." },
 { q: "Khung năng lực số cho giáo viên do Bộ GD&ĐT ban hành năm 2026 gồm…", o: ["3 miền, 10 năng lực", "6 miền, 20 năng lực thành phần", "10 miền, 50 năng lực", "Chưa ban hành"], a: 1, e: "Khung gồm 6 miền với 20 năng lực thành phần." },
 { q: "Nội dung giáo dục AI được triển khai đại trà ở trường phổ thông từ năm học nào?", o: ["2024–2025", "2025–2026", "2026–2027", "2030–2031"], a: 2, e: "Sau thí điểm 2025–2026, triển khai đại trà từ năm học 2026–2027." },
 { q: "Nguyên tắc của khoá học là…", o: ["AI quyết định, giáo viên ký", "AI soạn nháp, giáo viên quyết định", "Không dùng AI", "Học sinh tự dùng AI thay giáo viên"], a: 1, e: "Mọi thứ đưa tới học sinh đều phải qua mắt giáo viên." }
],
1: [
 { q: "“Lớp 10, 40 em, 1/3 chưa từng lập trình” thuộc mảnh nào?", o: ["Vai trò", "Học sinh", "Định dạng", "Tài liệu"], a: 1, e: "Đặc điểm học sinh giúp AI chọn mức độ phù hợp." },
 { q: "Vì sao nên tự dán YCCĐ thay vì để AI tự nghĩ?", o: ["Cho prompt dài hơn", "AI có thể nhớ sai hoặc bịa YCCĐ, làm KHBD lệch chương trình", "AI không hiểu tiếng Việt", "Không có lý do"], a: 1, e: "YCCĐ là căn cứ chính của KHBD và đề kiểm tra; phải lấy đúng từ chương trình." },
 { q: "“Phòng máy 20 máy, 2 em/máy” thuộc mảnh…", o: ["Bối cảnh lớp", "Tiêu chí", "Vai trò", "Bài & YCCĐ"], a: 0, e: "Điều kiện thiết bị quyết định hoạt động nào khả thi." },
 { q: "“Mỗi hoạt động phải gắn với ít nhất một ý của YCCĐ; tổng thời gian đúng 90 phút” là mảnh…", o: ["Định dạng", "Tiêu chí", "Học sinh", "Tài liệu"], a: 1, e: "Tiêu chí giúp kiểm tra kết quả AI có đạt yêu cầu không." }
],
2: [
 { q: "Theo Phụ lục IV Công văn 5512, mỗi hoạt động học gồm…", o: ["Mục tiêu, Nội dung, Sản phẩm, Tổ chức thực hiện", "Mở bài, Thân bài, Kết bài", "Kiến thức, Kỹ năng, Thái độ", "Đọc, Viết, Nói, Nghe"], a: 0, e: "a) Mục tiêu, b) Nội dung, c) Sản phẩm, d) Tổ chức thực hiện." },
 { q: "Bước tổ chức thực hiện gồm 4 bước, bước cuối là…", o: ["Chuyển giao nhiệm vụ", "Thực hiện nhiệm vụ", "Báo cáo, thảo luận", "Kết luận, nhận định"], a: 3, e: "Chuyển giao → thực hiện → báo cáo, thảo luận → kết luận, nhận định." },
 { q: "Theo Công văn 2613, các phụ lục của Công văn 5512…", o: ["Bắt buộc theo từng chữ", "Được dùng để tham khảo khi xây dựng kế hoạch", "Đã bị bãi bỏ hoàn toàn", "Chỉ dành cho tiểu học"], a: 1, e: "Các phụ lục là để tham khảo; giáo viên chủ động điều chỉnh, theo yêu cầu của trường." },
 { q: "Vì sao nên soạn KHBD với AI theo nhiều lượt?", o: ["AI không viết được dài", "Duyệt mục tiêu và chuỗi hoạt động trước giúp tránh viết chi tiết một hướng sai", "Để tốn ít token", "Bắt buộc theo quy định"], a: 1, e: "Sửa ở khung rẻ hơn nhiều so với sửa một KHBD đã viết chi tiết." }
],
3: [
 { q: "Hoạt động “Parsons problems” là…", o: ["Học sinh sắp xếp lại các dòng code bị xáo trộn", "Thi gõ phím nhanh", "Học sinh tự chấm bài nhau", "Đọc tài liệu"], a: 0, e: "Giúp tập trung vào logic, giảm gánh nặng cú pháp." },
 { q: "Lập trình cặp (pair programming) nghĩa là…", o: ["Hai em làm hai bài khác nhau", "Một em gõ, một em quan sát góp ý, đổi vai định kỳ", "Giáo viên và học sinh cùng code", "Hai lớp thi đấu"], a: 1, e: "Đổi vai giúp cả hai cùng tham gia và học từ nhau." },
 { q: "Khi AI đề xuất 3 phương án hoạt động, giáo viên nên…", o: ["Dùng cả 3", "Chọn phương án hợp sĩ số, thời gian, thiết bị và học sinh của lớp mình", "Chọn phương án dài nhất", "Hỏi lại đến khi AI chọn"], a: 1, e: "AI không biết lớp bạn; quyết định là của giáo viên." },
 { q: "Hoạt động “unplugged” phù hợp nhất khi…", o: ["Muốn học sinh hiểu ý tưởng thuật toán trước khi lập trình", "Không có giáo viên", "Học sinh đã giỏi lập trình", "Kiểm tra cuối kỳ"], a: 0, e: "Không có máy tính giúp tập trung vào ý tưởng, không bị phân tâm bởi cú pháp." }
],
4: [
 { q: "Theo Công văn 7991, đề định kỳ THPT thường có tỉ lệ…", o: ["100% trắc nghiệm", "7 điểm trắc nghiệm, 3 điểm tự luận", "5 – 5", "100% tự luận cho mọi môn"], a: 1, e: "Trắc nghiệm 7 điểm (nhiều lựa chọn 3, Đúng – Sai 2, trả lời ngắn 2) và tự luận 3 điểm; Ngữ văn tự luận." },
 { q: "Môn không dùng dạng trả lời ngắn thì…", o: ["Bỏ 2 điểm đó", "Chuyển điểm sang dạng Đúng – Sai", "Chuyển sang tự luận", "Cho thêm câu nhiều lựa chọn"], a: 1, e: "Theo hướng dẫn, phần điểm này chuyển cho dạng Đúng – Sai." },
 { q: "Phương án nhiễu tốt trong câu trắc nghiệm nên…", o: ["Vô lý để dễ loại", "Dựa trên lỗi sai thường gặp của học sinh", "Dài hơn hẳn đáp án", "Là “tất cả các đáp án trên”"], a: 1, e: "Nhiễu tốt giúp phân loại học sinh hiểu và chưa hiểu." },
 { q: "AI viết câu hỏi có code Python. Trước khi dùng, giáo viên nên…", o: ["In ngay", "Tự chạy / tự giải lại để kiểm tra đáp án", "Đổi màu chữ", "Thêm câu khó hơn"], a: 1, e: "AI có thể tính sai kết quả rất tự tin." }
],
5: [
 { q: "Rubric tốt mô tả các mức bằng…", o: ["Từ “tốt, khá, trung bình”", "Hành vi / đặc điểm sản phẩm quan sát được", "Điểm số thuần", "Cảm nhận của giáo viên"], a: 1, e: "Mô tả quan sát được giúp chấm nhất quán và học sinh tự đánh giá được." },
 { q: "Nhận xét giúp học sinh tiến bộ nên có…", o: ["Chỉ lời khen chung", "Điều làm tốt + điều cần cải thiện có gợi ý + bước tiếp theo", "Chỉ liệt kê lỗi", "So sánh với bạn khác"], a: 1, e: "Cụ thể và hướng tới hành động tiếp theo." },
 { q: "Thông tư 89/2026/TT-BGDĐT (hiệu lực 01/12/2026) sửa đổi quy định đánh giá, trong đó có…", o: ["Bỏ đánh giá bằng điểm số", "Học bạ số; học sinh lớp 9, 12 kiểm tra cuối kỳ theo đề chung của Sở", "Bỏ kiểm tra định kỳ", "Chỉ áp dụng cho đại học"], a: 1, e: "Thông tư bổ sung học bạ số, kiểm tra trên máy tính, đề chung của Sở cho lớp 9 và 12." },
 { q: "Khi nhờ AI chấm nháp bài học sinh, cần…", o: ["Dán kèm họ tên để AI nhớ", "Ẩn danh, đối chiếu rubric và tự quyết định điểm", "Dùng điểm AI luôn", "Không cần rubric"], a: 1, e: "AI chấm là bản nháp; giáo viên quyết định." }
],
6: [
 { q: "Dạy học phân hoá với AI hiệu quả nhất ở chỗ…", o: ["Cho mỗi học sinh một AI riêng", "Nhanh chóng tạo nhiều phiên bản nhiệm vụ cùng hướng tới một mục tiêu", "Không cần mục tiêu chung", "Giao bài khó cho tất cả"], a: 1, e: "Cùng mục tiêu, khác mức hỗ trợ." },
 { q: "Nhiệm vụ mức 1 (cần hỗ trợ) thường có…", o: ["Bài mở không gợi ý", "Mẫu, chỗ trống để điền, gợi ý từng bước", "Yêu cầu tối ưu", "Không có tiêu chí"], a: 1, e: "Giảm tải ban đầu để học sinh vẫn đạt được mục tiêu." },
 { q: "Học sinh chưa hiểu sau khi giảng, nên nhờ AI…", o: ["Giảng lại y hệt", "3 cách giải thích khác: ví dụ đời thường, hoạt động trực quan, sơ đồ", "Cho thêm bài kiểm tra", "Bỏ qua phần đó"], a: 1, e: "Đổi cách tiếp cận thường hiệu quả hơn lặp lại." },
 { q: "Thử thách cho học sinh khá giỏi nên…", o: ["Toàn kiến thức ngoài chương trình", "Mở rộng, tự kiểm tra được, có yếu tố sáng tạo", "Giống hệt bài cơ bản", "Rất dài"], a: 1, e: "Giữ các em hứng thú mà không lệch mục tiêu." }
],
7: [
 { q: "Trong mô hình ABC, “C” là…", o: ["Nguyên nhân sâu xa", "Hệ quả xảy ra sau hành vi", "Cảm xúc", "Chẩn đoán"], a: 1, e: "Antecedent – Behavior – Consequence: tác nhân, hành vi, hệ quả." },
 { q: "Khi mô tả tình huống cho AI, cần…", o: ["Ghi đủ họ tên, lớp, địa chỉ", "Ẩn danh và mô tả bối cảnh, hành vi cụ thể", "Chỉ nói “em ấy hư”", "Gửi ảnh học sinh"], a: 1, e: "Bối cảnh cụ thể giúp phân tích; ẩn danh giúp bảo vệ học sinh." },
 { q: "AI có nên chẩn đoán học sinh bị “tăng động” qua vài dòng mô tả?", o: ["Có", "Không; nếu cần thì chuyển chuyên gia theo quy trình của trường", "Chỉ khi học sinh lớp 6", "Có nếu AI chắc chắn"], a: 1, e: "Chẩn đoán là việc của chuyên gia, không phải AI hay giáo viên." },
 { q: "Tình huống có dấu hiệu xâm hại hoặc tự gây hại, giáo viên nên…", o: ["Hỏi AI cách xử lý một mình", "Báo ngay ban giám hiệu, tư vấn tâm lý học đường và gia đình theo quy trình", "Chờ xem thêm", "Đăng lên nhóm lớp"], a: 1, e: "An toàn của học sinh cần quy trình và người có chuyên môn." }
],
8: [
 { q: "Tin nhắn cho phụ huynh nên…", o: ["Quy kết tính cách để phụ huynh lo", "Mô tả hành vi cụ thể, khách quan, hướng tới hợp tác", "Thật dài", "Kèm thông tin của học sinh khác để so sánh"], a: 1, e: "Mô tả hành vi + đề nghị hợp tác giúp phụ huynh đứng cùng phía." },
 { q: "Khi phụ huynh nhắn tin bức xúc, cách tốt là…", o: ["Tranh luận ngay qua tin nhắn", "Ghi nhận cảm xúc, nêu sự việc khách quan, hẹn trao đổi trực tiếp", "Không trả lời", "Chuyển cho học sinh trả lời"], a: 1, e: "Tránh leo thang qua tin nhắn." },
 { q: "Nhờ AI viết biên bản từ ghi chú, nên dặn…", o: ["Tự thêm số liệu cho đầy đủ", "Giữ nguyên số liệu; thiếu thì ghi [CẦN BỔ SUNG]", "Viết càng dài càng tốt", "Bỏ phần phân công"], a: 1, e: "Không để AI tự bịa thông tin trong văn bản chính thức." },
 { q: "Văn bản có trích số hiệu quy định do AI viết, cần…", o: ["Tin tưởng", "Đối chiếu với văn bản gốc", "Xoá số hiệu", "Không quan trọng"], a: 1, e: "AI có thể nhớ sai hoặc bịa số hiệu văn bản." }
],
9: [
 { q: "Luật Bảo vệ dữ liệu cá nhân (Luật số 91/2025/QH15) có hiệu lực từ…", o: ["01/7/2025", "01/01/2026", "01/01/2027", "Chưa có hiệu lực"], a: 1, e: "Luật có hiệu lực từ 01/01/2026." },
 { q: "Công bố thông tin đời sống riêng tư của trẻ từ đủ 7 tuổi cần…", o: ["Không cần ai đồng ý", "Sự đồng ý của trẻ và người đại diện theo pháp luật", "Chỉ cần giáo viên đồng ý", "Chỉ cần nhà trường đồng ý"], a: 1, e: "Theo quy định về bảo vệ dữ liệu cá nhân của trẻ em." },
 { q: "Cách thiết kế bài tập khó để AI “làm hộ”?", o: ["Cấm tuyệt đối dùng máy tính", "Gắn trải nghiệm cá nhân / dữ liệu tự thu, yêu cầu quá trình, bảo vệ ngắn", "Ra bài thật dài", "Không giao bài về nhà"], a: 1, e: "Đánh giá cả quá trình và sự hiểu, không chỉ sản phẩm cuối." },
 { q: "Giáo viên dùng AI soạn phiếu học tập, nên nói với học sinh thế nào?", o: ["Giấu đi", "Minh bạch: có dùng AI hỗ trợ và đã kiểm tra lại", "Nói AI soạn hết", "Không cần nói gì và cấm học sinh dùng AI"], a: 1, e: "Làm gương về minh bạch là cách dạy liêm chính hiệu quả." }
]
};

/* Phòng tình huống: lv = cấp; opts: [cách xử lý, điểm 2 tốt / 1 tạm / 0 không nên, giải thích]; role = AI đóng vai */
const CASES = [
{ id: "c1", lv: "THPT", t: "Chơi game trong giờ thực hành", d: "Giờ thực hành Tin học lớp 11, bạn thấy 3 học sinh bàn cuối mở game online trên máy, phần bài thực hành chưa làm được gì.",
  opts: [["Đi xuống bàn, nói nhỏ: “Các em đang ở bước nào rồi? Thầy/cô xem thử nhé”, rồi giao một mục tiêu nhỏ trong 5 phút.", 2, "Đưa học sinh trở lại nhiệm vụ mà không làm mất mặt trước lớp; mục tiêu nhỏ giúp bắt đầu lại."], ["Tắt máy chủ, cả lớp nghỉ thực hành, giảng lại lý thuyết.", 0, "Phạt cả lớp vì 3 em, làm mất thời gian thực hành của những em đang làm tốt."], ["Ghi tên vào sổ đầu bài, không nói gì thêm.", 1, "Có ghi nhận nhưng không giúp các em quay lại học; nên kết hợp trao đổi."]], role: "học sinh lớp 11 đang chơi game bị giáo viên nhắc, hơi khó chịu vì thấy bài thực hành quá khó" },
{ id: "c2", lv: "THPT", t: "Bài lập trình giống hệt nhau", d: "Chấm bài tập về nhà, bạn thấy 5 bài code giống hệt nhau, cả lỗi đặt tên biến lạ, và có dấu hiệu dùng AI viết hộ.",
  opts: [["Gặp từng em, nhờ em giải thích code của mình và sửa một chi tiết nhỏ ngay tại chỗ.", 2, "Kiểm tra sự hiểu một cách công bằng; tách được em hiểu và em chỉ chép."], ["Cho cả 5 bài 0 điểm và thông báo trước lớp.", 0, "Bỏ qua khả năng có em tự làm rồi bị bạn chép; làm mất mặt trước lớp."], ["Bỏ qua vì khó chứng minh.", 0, "Ngầm khuyến khích việc chép bài; nên điều chỉnh cách giao bài và kiểm tra quá trình."]], role: "học sinh lớp 10 nộp bài code giống bạn, lúng túng khi bị hỏi" },
{ id: "c3", lv: "THCS", t: "Học sinh bị cô lập khi chia nhóm", d: "Lớp 7 chia nhóm làm sản phẩm, không nhóm nào nhận một bạn nữ ít nói; vài em còn cười khi bạn đứng một mình.",
  opts: [["Chủ động chia nhóm theo danh sách đã chuẩn bị, giao vai trò rõ cho từng thành viên; sau giờ trò chuyện riêng với em.", 2, "Giảm tổn thương ngay lúc đó, tạo cơ hội để em có vai trò; trao đổi riêng để hiểu thêm."], ["Nói to: “Nhóm nào nhận bạn này thì được cộng điểm”.", 0, "Biến em thành “gánh nặng” trước lớp, làm tăng sự cô lập."], ["Để em làm riêng một mình cho đỡ phiền.", 0, "Củng cố sự loại trừ; em mất cơ hội học hợp tác."]], role: "học sinh lớp 7 ít nói, hay bị bạn bỏ rơi, trả lời ngắn và dè dặt" },
{ id: "c4", lv: "THPT", t: "Phụ huynh phản đối điểm kiểm tra", d: "Phụ huynh nhắn tin tối muộn, lời lẽ gay gắt, cho rằng bạn chấm sai và “trù dập” con vì điểm kiểm tra thấp.",
  opts: [["Sáng hôm sau trả lời ngắn: cảm ơn phụ huynh quan tâm, đề nghị hẹn gặp để cùng xem bài làm và hướng dẫn chấm.", 2, "Không leo thang qua tin nhắn đêm; minh bạch bằng bài làm và đáp án."], ["Trả lời ngay lập tức, liệt kê mọi lỗi của học sinh để chứng minh mình đúng.", 0, "Dễ leo thang, đối đầu; thông tin chi tiết nên trao đổi trực tiếp."], ["Chặn liên lạc của phụ huynh.", 0, "Đóng kênh phối hợp, làm vấn đề nghiêm trọng hơn."]], role: "phụ huynh đang rất bức xúc vì con bị điểm 4, cho rằng giáo viên chấm không công bằng" },
{ id: "c5", lv: "THCS", t: "Nói tục khi bị nhắc nhở", d: "Học sinh lớp 8 bị nhắc vì nói chuyện, buông một câu nói tục đủ to để cả lớp nghe, vài bạn cười.",
  opts: [["Giữ bình tĩnh, nói ngắn: “Thầy/cô nghe rồi. Mình nói chuyện sau giờ nhé”, tiếp tục bài; sau giờ trao đổi riêng.", 2, "Không để lớp trở thành sân khấu; giải quyết riêng giúp em không phải giữ thể diện bằng cách cãi tiếp."], ["Mời em lên bục, yêu cầu xin lỗi trước lớp ngay.", 1, "Có thể cần xin lỗi, nhưng ép trước lớp lúc căng thẳng dễ khiến em chống đối thêm."], ["Đáp trả bằng lời lẽ mỉa mai cho cả lớp cười.", 0, "Làm mất uy tín sư phạm và làm tổn thương học sinh."]], role: "học sinh lớp 8 vừa nói tục trong lớp, đang xấu hổ nhưng tỏ ra bất cần" },
{ id: "c6", lv: "THCS", t: "Không nộp bài nhiều lần", d: "Học sinh lớp 6 đã 4 lần không nộp bài tập về nhà; ở lớp em ngoan, ít nói, hay ngồi im khi làm bài.",
  opts: [["Trò chuyện riêng, hỏi em gặp khó khăn gì (không hiểu bài, không có máy, việc nhà…), cùng đặt mục tiêu nhỏ.", 2, "Tìm nguyên nhân trước khi xử lý; hành vi “không nộp” có thể do không làm được."], ["Phạt chép bài 10 lần.", 0, "Không giải quyết nguyên nhân; có thể làm em sợ môn học."], ["Nhắn ngay cho phụ huynh rằng em lười.", 0, "Quy kết khi chưa hiểu nguyên nhân; dễ khiến em bị phạt ở nhà."]], role: "học sinh lớp 6 không nộp bài vì nhà không có máy tính nhưng ngại nói ra" },
{ id: "c7", lv: "THPT", t: "Học sinh giỏi chán bài, làm việc riêng", d: "Một học sinh lớp 10 học rất nhanh, làm xong bài trong 10 phút rồi làm việc riêng, đôi khi nhắc đáp án cho bạn.",
  opts: [["Chuẩn bị sẵn thử thách mở rộng; mời em làm “trợ giảng” hướng dẫn bạn bằng gợi ý chứ không đưa đáp án.", 2, "Giữ em hứng thú và biến năng lực của em thành lợi ích cho lớp."], ["Yêu cầu em ngồi im chờ cả lớp.", 0, "Lãng phí thời gian của em, dễ dẫn tới chán học."], ["Cho em làm bài khó gấp đôi bạn khác như hình phạt.", 1, "Có thử thách nhưng nếu mang tính phạt sẽ phản tác dụng."]], role: "học sinh lớp 10 giỏi lập trình, hơi kiêu, thấy bài trên lớp quá dễ" },
{ id: "c8", lv: "THCS", t: "Xung đột trong nhóm", d: "Nhóm 4 em lớp 9 cãi nhau to trong giờ vì một em “không làm gì mà vẫn ghi tên”.",
  opts: [["Tạm dừng nhóm, cho mỗi em 1 phút nói phần việc mình đã làm; cùng lập bảng phân công có tên từng phần.", 2, "Biến xung đột thành dịp làm rõ trách nhiệm; công cụ phân công giúp lần sau công bằng hơn."], ["Cho cả nhóm điểm 0.", 0, "Không công bằng với em đã làm, không dạy được gì về hợp tác."], ["Bỏ qua, bảo các em tự giải quyết.", 1, "Tự giải quyết là tốt khi có công cụ; ở mức cãi to, giáo viên cần hỗ trợ."]], role: "một thành viên nhóm lớp 9 đang bức xúc vì bạn không làm mà vẫn có tên" },
{ id: "c9", lv: "THPT", t: "Học sinh dùng AI làm bài, nói “ai cũng làm”", d: "Bị hỏi về bài viết giống văn AI, học sinh lớp 12 nói thẳng: “Ai cũng dùng AI mà thầy/cô, có gì sai đâu?”.",
  opts: [["Đồng ý AI là công cụ hữu ích, nói rõ quy định của môn, và yêu cầu em trình bày lại ý chính của bài bằng lời của mình.", 2, "Không phủ nhận công nghệ, giữ chuẩn mực rõ ràng và kiểm tra sự hiểu thật."], ["Tuyên bố cấm tuyệt đối mọi loại AI trong lớp.", 1, "Rõ ràng nhưng khó thực thi và bỏ lỡ cơ hội dạy dùng AI đúng cách."], ["Cho qua vì đúng là ai cũng dùng.", 0, "Bỏ qua liêm chính học tập; các em khác sẽ hiểu là được phép."]], role: "học sinh lớp 12 dùng AI viết bài, tranh luận rằng ai cũng dùng" },
{ id: "c10", lv: "THCS", t: "Học sinh khóc trong giờ", d: "Giữa giờ học, một học sinh lớp 7 bỗng khóc, không nói lý do; các bạn xung quanh xì xào.",
  opts: [["Nhẹ nhàng hỏi em có muốn ra ngoài một chút không, nhờ một bạn tin cậy đi cùng hoặc giáo viên chủ nhiệm hỗ trợ; sau giờ hỏi han riêng và báo GVCN.", 2, "Ưu tiên an toàn và sự riêng tư của em; kết nối người hỗ trợ phù hợp."], ["Hỏi to trước lớp: “Sao thế, có chuyện gì nói cô nghe xem?”.", 0, "Đặt em vào thế bị chú ý, càng khó nói ra."], ["Tiếp tục giảng như không có gì.", 0, "Bỏ qua nhu cầu của em; có thể là dấu hiệu cần hỗ trợ."]], role: "học sinh lớp 7 vừa khóc trong giờ vì chuyện ở nhà, chưa muốn kể nhiều" }
];

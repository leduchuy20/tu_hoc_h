/* ===== Dữ liệu khoá "Prompt làm đề tài" ===== */
const STAGES = { chon: ["🎯", "Chọn & thu hẹp"], decuong: ["📝", "Đề cương"], doc: ["🔎", "Tìm & đọc"], tongquan: ["🗂️", "Tổng quan"], kehoach: ["📅", "Kế hoạch"], code: ["💻", "Code & agent"], thucnghiem: ["🧪", "Thực nghiệm"], viet: ["⚖️", "Viết & bảo vệ"] };
const SITS = { all: ["🧰", "Dùng chung"], da: ["🛠️", "Đồ án / bài tập lớn"], nc: ["🔬", "NCKH / khoá luận"] };

const TEMPLATES = [
/* ---- Chọn & thu hẹp ---- */
{ id: "a1", st: "chon", sit: "all", t: "Bối cảnh đề tài (dán đầu mỗi cuộc trò chuyện)", p: `Bối cảnh đề tài của tôi (hãy dùng cho mọi câu trả lời trong cuộc trò chuyện này):
- Loại: [đồ án môn X / NCKH / khoá luận], ngành [ngành], sinh viên năm [năm].
- Đề tài: [tên đề tài]. Câu hỏi nghiên cứu: [câu hỏi].
- Thời gian: [số] tuần, hạn nộp [ngày]. Nhóm: [số người].
- Nguồn lực: [kỹ năng, GPU / Colab, dữ liệu có sẵn].
- Yêu cầu của giảng viên: [yêu cầu].
- Trạng thái hiện tại: [đã làm gì, đang kẹt ở đâu].
Nếu cần thêm thông tin, hãy hỏi tôi trước. Chỗ nào không chắc, hãy nói rõ là không chắc.` },
{ id: "a2", st: "chon", sit: "all", t: "8 hướng đề tài có cấu trúc", p: `Bạn là giảng viên hướng dẫn [ngành]. Tôi làm [đồ án / NCKH / khoá luận] trong [số] tuần, quan tâm đến [lĩnh vực].
Nguồn lực: [kỹ năng, máy móc, dữ liệu, số người].
Gợi ý 8 hướng đề tài dạng bảng: Tên | Câu hỏi chính | Dữ liệu có thể dùng (công khai?) | Phương pháp gợi ý | Rủi ro lớn nhất | Độ khả thi 1–5.
Không bịa tên dataset hay bài báo; không chắc thì mô tả loại dữ liệu và ghi [CẦN KIỂM TRA].` },
{ id: "a3", st: "chon", sit: "all", t: "Thu hẹp chủ đề rộng", p: `Chủ đề của tôi đang quá rộng: “[chủ đề]”.
Hãy thu hẹp theo 4 chiều (đối tượng / ngôn ngữ / miền dữ liệu / nhiệm vụ cụ thể), mỗi chiều đưa 3 lựa chọn. Sau đó ghép thành 5 câu hỏi nghiên cứu cụ thể, đo được, làm được trong [số] tuần với nguồn lực [ ... ].` },
{ id: "a4", st: "chon", sit: "all", t: "Hội đồng duyệt đề tài khó tính", p: `Đây là đề tài tôi định chọn: [tên + 3–4 dòng mô tả].
Đóng vai hội đồng duyệt đề tài khó tính. Chỉ ra: (1) có quá rộng không, nên thu hẹp thế nào, (2) 3 rủi ro lớn nhất về dữ liệu, thời gian, kỹ thuật, (3) điểm mới hoặc giá trị thực tế ở đâu, (4) 3 câu hỏi hội đồng chắc chắn sẽ hỏi. Thẳng thắn, không khen xã giao.` },
{ id: "a5", st: "chon", sit: "da", t: "Đồ án: chọn đề tài có demo được", p: `Môn [tên môn] yêu cầu: [yêu cầu đồ án]. Nhóm [số] người, [số] tuần, mạnh về [kỹ năng].
Gợi ý 5 đề tài vừa sức, mỗi đề tài có: chức năng tối thiểu (MVP) demo được sau 1/2 thời gian, phần mở rộng nếu còn thời gian, công nghệ chính, cách chia việc cho [số] người. Ưu tiên đề tài dùng kiến thức của môn.` },
{ id: "a6", st: "chon", sit: "nc", t: "NCKH: tìm điểm mới vừa sức", p: `Tôi muốn làm NCKH sinh viên về [lĩnh vực]. Tôi đã đọc: [dán tên / tóm tắt vài bài bạn đã đọc].
Dựa trên các bài này, gợi ý 5 kiểu đóng góp vừa sức sinh viên (ví dụ: áp dụng cho ngôn ngữ / miền dữ liệu mới, so sánh có hệ thống, xây dataset nhỏ, phân tích lỗi sâu). Mỗi kiểu: câu hỏi NC mẫu, cần dữ liệu gì, rủi ro. Không bịa thêm bài báo.` },
/* ---- Đề cương ---- */
{ id: "b1", st: "decuong", sit: "all", t: "Ghi chú → đề cương", p: `Đây là ý tưởng của tôi, viết vội: [dán ghi chú].
Bối cảnh: [loại đề tài], [ngành], [số] tuần, nguồn lực [ ... ].
Sắp xếp thành đề cương: Đặt vấn đề, Mục tiêu & câu hỏi nghiên cứu, Phạm vi (làm / không làm), Phương pháp (dữ liệu, cách làm, baseline, chỉ số), Kết quả dự kiến.
Giữ nguyên ý của tôi; chỗ chưa rõ thì hỏi tôi thay vì tự bịa. Không viết tài liệu tham khảo.` },
{ id: "b2", st: "decuong", sit: "all", t: "Soát đề cương như giảng viên", p: `Soát đề cương dưới đây như giảng viên hướng dẫn: câu hỏi nghiên cứu có cụ thể, đo được, làm được trong [số] tuần không? Phương pháp có trả lời được câu hỏi không? Thiếu baseline hay chỉ số nào?
Trả lời bảng: Mục | Vấn đề | Đề xuất sửa.
[dán đề cương]` },
{ id: "b3", st: "decuong", sit: "all", t: "Viết lại câu hỏi nghiên cứu cho sắc", p: `Câu hỏi nghiên cứu hiện tại của tôi: “[câu hỏi]”.
Đánh giá theo 4 tiêu chí: cụ thể, đo được, làm được trong [số] tuần, đáng hỏi. Đưa 3 phiên bản viết lại, mỗi bản ghi rõ biến / đối tượng, dữ liệu và chỉ số dùng để trả lời.` },
{ id: "b4", st: "decuong", sit: "all", t: "Phạm vi: làm gì, KHÔNG làm gì", p: `Với đề tài [tên], hãy giúp tôi viết mục Phạm vi: liệt kê 5 điều đề tài SẼ làm và 5 điều đề tài KHÔNG làm (để tránh bị hỏi vì sao không làm), mỗi điều kèm lý do ngắn gọn phù hợp với thời gian [số] tuần.` },
/* ---- Tìm & đọc ---- */
{ id: "c1", st: "doc", sit: "all", t: "Từ khoá & chuỗi tìm kiếm", p: `Tôi tìm tài liệu cho đề tài: [tên + câu hỏi nghiên cứu].
Đề xuất: (1) 10 cụm từ khoá tiếng Anh cho Google Scholar / Semantic Scholar (gồm từ đồng nghĩa, tên kỹ thuật), (2) 3 chuỗi tìm kiếm kết hợp AND / OR, (3) tiêu chí loại bài không liên quan.
KHÔNG liệt kê tên bài báo cụ thể.` },
{ id: "c2", st: "doc", sit: "all", t: "Trích xuất 1 bài báo (từ văn bản bạn dán)", p: `Chỉ dựa vào văn bản dưới đây, trích xuất:
Vấn đề | Phương pháp | Dữ liệu | Chỉ số | Kết quả chính (giữ nguyên số) | Hạn chế tác giả nêu | Liên quan tới đề tài [tên] thế nào.
Mỗi ô kèm câu gốc ngắn làm bằng chứng; không có thì ghi “không nêu”.
[dán abstract / toàn văn]` },
{ id: "c3", st: "doc", sit: "all", t: "Giải thích phần khó trong paper", p: `Tôi đang đọc đoạn này trong một bài báo và chưa hiểu: [dán đoạn / công thức].
Giải thích cho sinh viên năm [năm] đã biết [kiến thức nền]: ý trực giác trước, rồi từng ký hiệu, rồi một ví dụ số nhỏ. Nếu đoạn văn thiếu thông tin để hiểu chắc chắn, hãy nói rõ.` },
{ id: "c4", st: "doc", sit: "all", t: "Sàng lọc nhanh nhiều abstract", p: `Đây là [số] abstract tôi tìm được (mỗi cái có số thứ tự): [dán].
Với câu hỏi nghiên cứu “[câu hỏi]”, phân loại từng bài: Rất liên quan / Có thể / Loại, kèm 1 câu lý do dựa trên abstract. Không suy diễn những gì abstract không nói.` },
{ id: "c5", st: "doc", sit: "nc", t: "Kiểm tra trích dẫn trong bản nháp", p: `Đây là danh sách tài liệu tham khảo trong bản nháp của tôi: [dán].
Đừng xác nhận tài liệu nào là có thật. Hãy giúp tôi lập bảng kiểm tra: STT | Tiêu đề | Cách tra (Google Scholar / DOI / trang hội nghị) | Thông tin cần đối chiếu (tác giả, năm, nơi đăng) — để tôi tự tra từng mục.` },
/* ---- Tổng quan ---- */
{ id: "d1", st: "tongquan", sit: "all", t: "Ghi chú → ma trận tài liệu", p: `Đây là ghi chú của tôi từ [số] bài báo: [dán].
Chỉ dùng thông tin trong ghi chú: (1) gom thành bảng ma trận (Bài | Năm | Phương pháp | Dữ liệu | Chỉ số | Kết quả | Hạn chế), (2) nhóm thành 2–4 hướng tiếp cận, (3) chỉ ra khoảng trống kèm bài làm bằng chứng. Không thêm bài nào ngoài ghi chú.` },
{ id: "d2", st: "tongquan", sit: "all", t: "Dàn ý chương tổng quan", p: `Từ ma trận tài liệu trên và đề tài [tên], đề xuất dàn ý chương Tổng quan: các mục / tiểu mục, mỗi mục nêu luận điểm chính và những bài (trong ma trận) dùng làm dẫn chứng, kết thúc bằng khoảng trống mà đề tài lấp vào. Chỉ dàn ý, chưa viết đoạn văn.` },
{ id: "d3", st: "tongquan", sit: "all", t: "Góp ý đoạn tổng quan bạn tự viết", p: `Đây là đoạn tổng quan tôi tự viết: [dán].
Góp ý như người phản biện: có so sánh – tổng hợp hay chỉ liệt kê? Mạch lập luận dẫn tới khoảng trống đã rõ chưa? Câu nào khẳng định mà thiếu trích dẫn? Chỉ góp ý và gợi ý sửa, không viết lại toàn bộ.` },
/* ---- Kế hoạch ---- */
{ id: "e1", st: "kehoach", sit: "all", t: "Kế hoạch theo tuần", p: `Đề tài: [tên + câu hỏi NC]. [số] tuần, bắt đầu [ngày]. Nhóm: [người + kỹ năng]. Nguồn lực: [ ... ].
Lập bảng: Tuần | Việc chính | Người làm | Định nghĩa xong (kiểm tra được) | Rủi ro.
Yêu cầu: baseline chạy end-to-end trước 1/3 thời gian; 20–25% thời gian cuối cho viết & bảo vệ; ghi phương án cắt giảm nếu trễ 1–2 tuần.` },
{ id: "e2", st: "kehoach", sit: "all", t: "Rủi ro & phương án B", p: `Với kế hoạch trên, liệt kê 5 rủi ro dễ xảy ra nhất (dữ liệu, máy móc, kỹ thuật, thời gian, phối hợp nhóm). Mỗi rủi ro: dấu hiệu nhận biết sớm, cách phòng, phương án B.` },
{ id: "e3", st: "kehoach", sit: "all", t: "Đang trễ hạn: cắt gì?", p: `Tôi đang trễ [số] tuần so với kế hoạch. Còn [số] tuần đến hạn. Đã xong: [ ... ]. Chưa xong: [ ... ].
Đề xuất 2 phương án cắt giảm phạm vi mà vẫn trả lời được câu hỏi nghiên cứu chính, kế hoạch mới theo tuần, và cách trình bày phần bị cắt thành “hướng phát triển”.` },
{ id: "e4", st: "kehoach", sit: "da", t: "Chia việc nhóm công bằng", p: `Nhóm [số] người làm đồ án [tên]: [tên + điểm mạnh từng người]. Các phần việc: [liệt kê].
Chia việc sao cho mỗi người có phần code và phần viết riêng, khối lượng tương đương, ít phụ thuộc chờ nhau. Trình bày bảng: Người | Việc | Phụ thuộc vào | Hạn.` },
/* ---- Code & agent ---- */
{ id: "f1", st: "code", sit: "all", t: "Hỏi lỗi đủ 5 thứ", p: `Tôi gặp lỗi khi [đang làm gì].
Môi trường: [Python, thư viện + phiên bản, Colab / máy, GPU?].
Code tối thiểu tái hiện lỗi: [dán].
Traceback đầy đủ: [dán].
Đã thử: [ ... ].
Giải thích nguyên nhân trước, rồi đưa cách sửa nhỏ nhất. Nếu có nhiều khả năng, liệt kê theo thứ tự nên kiểm tra.` },
{ id: "f2", st: "code", sit: "all", t: "Viết CLAUDE.md / AGENTS.md cho repo", p: `Giúp tôi viết file hướng dẫn cho coding agent (CLAUDE.md / AGENTS.md) ở gốc repo đề tài [tên].
Thông tin: mục tiêu & chỉ số chính [ ... ]; cấu trúc thư mục [ ... ]; lệnh cài đặt / chạy / kiểm tra [ ... ]; quy ước [seed, không sửa data/raw, ghi log thí nghiệm ...]; trạng thái hiện tại [ ... ].
Ngắn gọn, dạng gạch đầu dòng, dưới 60 dòng. Chỗ tôi chưa cung cấp thì để [CẦN ĐIỀN].` },
{ id: "f3", st: "code", sit: "all", t: "Giao 1 task nhỏ cho agent", p: `Task: [1 việc nhỏ, cụ thể].
Phạm vi: chỉ sửa [file / thư mục]; không đổi [phần giữ nguyên].
Xong khi: [tiêu chí kiểm tra được, ví dụ pytest -q pass].
Đọc CLAUDE.md, nêu kế hoạch ngắn (các bước, file sẽ đụng tới) và chờ tôi đồng ý rồi mới làm. Làm xong thì tóm tắt thay đổi và cách tôi tự kiểm tra.` },
{ id: "f4", st: "code", sit: "all", t: "Giải thích code để tự trả lời hội đồng", p: `Giải thích đoạn code này cho tôi như thể tôi sắp bị hội đồng hỏi: [dán code].
Giải thích từng khối làm gì và vì sao; chỉ ra chỗ dễ bị hỏi (độ phức tạp, giả định, tham số chọn thế nào); đặt cho tôi 3 câu hỏi kiểm tra xem tôi đã hiểu chưa.` },
{ id: "f5", st: "code", sit: "all", t: "Review code trước khi nộp", p: `Review code sau như một kỹ sư cẩn thận: lỗi tiềm ẩn, rò rỉ dữ liệu giữa train / test, seed chưa cố định, đường dẫn cứng, phần khó tái lập.
Xếp theo mức độ nghiêm trọng, chỉ ra dòng cụ thể và cách sửa. Đừng viết lại toàn bộ file.
[dán code hoặc mô tả repo]` },
{ id: "f6", st: "code", sit: "da", t: "Khung project từ đầu", p: `Đồ án [tên] dùng [ngôn ngữ / framework]. Đề xuất cấu trúc thư mục, danh sách module và thứ tự làm sao cho có bản chạy được (MVP) sớm nhất. Chỉ đưa cấu trúc và danh sách việc, chưa viết code. Hỏi tôi nếu thiếu thông tin.` },
/* ---- Thực nghiệm ---- */
{ id: "g1", st: "thucnghiem", sit: "all", t: "Soát thiết kế thí nghiệm", p: `Soát thiết kế thí nghiệm như người phản biện: [dữ liệu, cách chia, mô hình, baseline, chỉ số, số lần chạy].
Chỉ ra nguy cơ rò rỉ dữ liệu, so sánh không công bằng, chỉ số không phù hợp, thiếu baseline / ablation. Xếp theo mức độ nghiêm trọng, kèm cách sửa.` },
{ id: "g2", st: "thucnghiem", sit: "all", t: "Mô tả kết quả thận trọng", p: `Đây là bảng kết quả thật của tôi: [dán bảng].
Mô tả thận trọng: bảng thực sự cho thấy gì, điều gì CHƯA thể kết luận (ví dụ chênh lệch nhỏ hơn dao động giữa các seed). Không thêm số liệu ngoài bảng. Gợi ý 2 phân tích bổ sung.` },
{ id: "g3", st: "thucnghiem", sit: "nc", t: "Kế hoạch ablation", p: `Phương pháp của tôi gồm các thành phần: [liệt kê]. Đề xuất bảng ablation: mỗi dòng bỏ / thay một thành phần, kỳ vọng điều gì, cần bao nhiêu lần chạy. Ưu tiên các thí nghiệm rẻ mà trả lời được câu hỏi “thành phần nào đóng góp nhiều nhất”.` },
{ id: "g4", st: "thucnghiem", sit: "all", t: "Phân tích lỗi có hệ thống", p: `Đây là [số] mẫu mô hình dự đoán sai (input | nhãn đúng | dự đoán): [dán].
Nhóm thành 3–6 loại lỗi, mỗi loại: mô tả, số lượng, 2 ví dụ, giả thuyết nguyên nhân, cách khắc phục có thể thử. Chỉ dựa trên các mẫu tôi đưa.` },
/* ---- Viết & bảo vệ ---- */
{ id: "h1", st: "viet", sit: "all", t: "Góp ý một chương bạn tự viết", p: `Đây là chương [tên chương] tôi tự viết: [dán].
Góp ý về: mạch lập luận, câu khẳng định thiếu dẫn chứng, thuật ngữ dùng chưa nhất quán, đoạn lặp ý. Chỉ ra vị trí cụ thể và gợi ý sửa; không viết lại cả chương.` },
{ id: "h2", st: "viet", sit: "all", t: "Hội đồng bảo vệ (8 câu)", p: `Đóng vai hội đồng bảo vệ [đồ án / khoá luận] ngành [ngành]. Tóm tắt đề tài: [vấn đề, phương pháp, kết quả, hạn chế].
Hỏi tôi từng câu một (tổng 8 câu): động lực, “tại sao không dùng X”, dữ liệu và đánh giá, hạn chế, và 1 câu bắt giải thích code / công thức. Sau mỗi câu trả lời, nhận xét ngắn.` },
{ id: "h3", st: "viet", sit: "all", t: "Đoạn khai báo dùng AI", p: `Đây là nhật ký dùng AI của tôi trong đề tài: [dán bảng Ngày | Công cụ | Mục đích | Phần nào | Tôi đã kiểm tra gì].
Viết đoạn khai báo việc sử dụng AI (5–8 câu) để đưa vào báo cáo, trung thực, nêu rõ phần nào do tôi thực hiện và kiểm chứng. Không phóng đại hay giảm nhẹ.` },
{ id: "h4", st: "viet", sit: "all", t: "Ẩn danh dữ liệu trước khi dán", p: `Tôi sắp dán dữ liệu [mô tả]. Trước khi phân tích, hãy nhắc tôi nếu thấy họ tên, số điện thoại, email, mã số sinh viên hay thông tin định danh khác, và gợi ý cách thay bằng mã (P01, P02…).` }
];

/* Bài tập sửa prompt tệ → tốt */
const FIXKEYS = {
  role: "Thiếu vai trò cho AI", goal: "Không rõ lượt này cần gì", ctx: "Thiếu bối cảnh (loại đề tài, ngành, thời hạn)", res: "Không nói nguồn lực / ràng buộc",
  src: "Không đưa tài liệu / code / lỗi cụ thể", fmt: "Không quy định định dạng kết quả", check: "Không có tiêu chí kiểm tra / kiểm chứng",
  scope: "Đòi quá nhiều trong một lượt", integ: "Để AI làm thay hoặc bịa nguồn", privacy: "Lộ dữ liệu cá nhân"
};
const FIXES = [
{ ctx: "Bạn là sinh viên năm 3 CNTT, cần chọn đề tài NCKH trong 2 tuần tới, quan tâm NLP tiếng Việt.", bad: "Gợi ý cho tôi vài đề tài NCKH về AI.",
  is: ["role", "ctx", "res", "fmt", "check"],
  good: `Bạn là giảng viên hướng dẫn NCKH ngành Khoa học máy tính, thực tế và khó tính.
Tôi là sinh viên năm 3, làm NCKH sinh viên trong khoảng 6 tháng, quan tâm đến xử lý ngôn ngữ tự nhiên tiếng Việt.
Tôi cần chốt 1 hướng đề tài trong 2 tuần tới.
Nguồn lực: Python tốt, PyTorch cơ bản, chỉ có Colab miễn phí, làm một mình.
Gợi ý 6 hướng đề tài dạng bảng: Tên | Câu hỏi NC | Dữ liệu tiếng Việt công khai có thể dùng | Baseline | Rủi ro | Khả thi 1–5.
Tiêu chí: mỗi hướng phải chạy được trên Colab miễn phí và có dữ liệu công khai. Không bịa tên dataset; không chắc thì ghi [CẦN KIỂM TRA].`,
  why: "AI không biết bạn học năm mấy, có bao lâu, máy gì, nên sẽ gợi ý những đề tài “hot” nhưng quá sức hoặc không có dữ liệu." },
{ ctx: "Đồ án môn học 6 tuần về phân loại mã độc bằng CNN trên ảnh hoá file nhị phân.", bad: "Viết đề cương đề tài phân loại mã độc bằng CNN cho tôi, càng chi tiết càng tốt, có cả tài liệu tham khảo.",
  is: ["src", "scope", "integ", "res"],
  good: `Đây là ghi chú ý tưởng của tôi cho đồ án 6 tuần môn An toàn thông tin: dùng dataset ảnh hoá mã độc công khai, so sánh CNN nhỏ tự xây với mô hình pretrained (transfer learning), đánh giá bằng accuracy và macro-F1. Máy: Colab miễn phí.
Hãy sắp xếp thành đề cương: Đặt vấn đề, Mục tiêu & câu hỏi NC, Phạm vi, Phương pháp (dữ liệu, mô hình, baseline, chỉ số), Kết quả dự kiến.
Giữ nguyên ý của tôi, chỗ chưa rõ thì hỏi lại. KHÔNG viết tài liệu tham khảo — tôi sẽ tự tìm và thêm vào.`,
  why: "“Càng chi tiết càng tốt” + “có cả tài liệu tham khảo” là công thức ra một đề cương dài, chung chung, kèm danh sách tài liệu có thể bịa." },
{ ctx: "Bạn cần tài liệu cho phần tổng quan về phân tích cảm xúc theo khía cạnh (ABSA) tiếng Việt.", bad: "Cho tôi 10 bài báo về Vietnamese ABSA mới nhất kèm DOI để tôi trích dẫn.",
  is: ["integ", "src", "check"],
  good: `Tôi đang tìm tài liệu về phân tích cảm xúc theo khía cạnh (ABSA) cho tiếng Việt.
Hãy đề xuất 10 cụm từ khoá tiếng Anh và 3 chuỗi tìm kiếm AND / OR để tôi tự tìm trên Google Scholar, Semantic Scholar và ACL Anthology, cùng tiêu chí loại bài không liên quan.
KHÔNG liệt kê tên bài báo hay DOI. Sau khi tìm được, tôi sẽ dán abstract để bạn giúp sàng lọc.`,
  why: "Xin danh sách bài báo kèm DOI từ chatbot là cách nhanh nhất để có trích dẫn giả. Tài liệu phải đến từ công cụ tìm kiếm học thuật và bạn phải tự đọc." },
{ ctx: "Notebook huấn luyện báo lỗi CUDA out of memory trên Colab.", bad: "Code lỗi rồi, sửa giúp tôi.",
  is: ["src", "ctx", "res", "goal"],
  good: `Tôi gặp lỗi khi fine-tune PhoBERT-base cho bài toán phân loại trên Colab miễn phí (GPU T4 16GB).
Môi trường: Python 3.11, torch [phiên bản], transformers [phiên bản].
Code huấn luyện rút gọn: [dán]. Batch size 32, max_length 256.
Traceback đầy đủ: [dán — RuntimeError: CUDA out of memory ...].
Đã thử: giảm batch size xuống 16 vẫn lỗi.
Giải thích nguyên nhân trước, rồi liệt kê các cách giảm bộ nhớ theo thứ tự nên thử, kèm ảnh hưởng tới kết quả của từng cách.`,
  why: "Không có code, traceback, môi trường thì AI chỉ có thể đoán mò và đưa ra một loạt cách sửa chung chung." },
{ ctx: "Bạn dùng coding agent cho bài tập lớn web cảnh báo tư thế ngồi sai bằng pose estimation.", bad: "Làm hết project nhận diện tư thế ngồi cho tôi luôn, có giao diện web đẹp.",
  is: ["scope", "check", "fmt", "integ"],
  good: `Task: viết hàm tính góc cổ – vai từ 3 keypoint (tai, vai, hông) trong file src/posture.py.
Phạm vi: chỉ sửa src/posture.py và thêm tests/test_posture.py; không đụng tới giao diện web.
Xong khi: pytest -q pass với 4 trường hợp test (thẳng lưng, gù, nghiêng trái, thiếu keypoint trả về None).
Đọc CLAUDE.md, nêu kế hoạch ngắn và chờ tôi đồng ý rồi mới làm. Làm xong tóm tắt thay đổi và giải thích công thức để tôi trình bày được.`,
  why: "Giao “làm hết” cho agent: không kiểm soát được chất lượng, không có tiêu chí xong, và bạn không hiểu code của chính mình khi bị hỏi." },
{ ctx: "Khoá luận cần chương Tổng quan khoảng 15 trang.", bad: "Viết chương tổng quan tài liệu 15 trang cho khoá luận của tôi về hệ thống lưu trữ tin tức, có trích dẫn đầy đủ.",
  is: ["integ", "src", "scope"],
  good: `Đây là ma trận tài liệu tôi đã lập từ 22 bài đã đọc (mỗi bài: phương pháp, dữ liệu, kết quả, hạn chế): [dán].
Đề xuất dàn ý chương Tổng quan cho khoá luận về hệ thống lưu trữ và phân tích tin tức tiếng Việt: các mục, luận điểm từng mục, bài nào trong ma trận làm dẫn chứng, và khoảng trống ở cuối chương.
Chỉ dàn ý; tôi sẽ tự viết từng mục rồi nhờ bạn góp ý. Không thêm bài nào ngoài ma trận.`,
  why: "Nhờ AI viết nguyên chương có trích dẫn: vừa có nguy cơ trích dẫn giả, vừa có thể vi phạm quy định liêm chính học thuật của trường." },
{ ctx: "Mô hình phân loại đạt accuracy 98% trên dữ liệu mà 95% mẫu thuộc lớp “bình thường”.", bad: "Model của tôi được 98% accuracy, viết phần phân tích kết quả thật thuyết phục giúp tôi.",
  is: ["check", "src", "integ"],
  good: `Đây là kết quả thật của tôi: accuracy 98% trên tập test; dữ liệu mất cân bằng (95% lớp “bình thường”). Bảng confusion matrix và precision / recall / F1 từng lớp: [dán].
Trước khi viết phân tích, hãy kiểm tra giúp: con số 98% có ý nghĩa gì so với baseline luôn đoán lớp đa số? Chỉ số nào nên báo cáo thay thế? Có dấu hiệu rò rỉ dữ liệu nào cần kiểm tra không?
Sau đó gợi ý cách mô tả kết quả thận trọng, không thêm số liệu ngoài bảng.`,
  why: "Với dữ liệu 95% một lớp, mô hình đoán bừa lớp đa số đã đạt 95% accuracy. “Viết cho thuyết phục” khiến AI tô hồng một kết quả có thể không có ý nghĩa." },
{ ctx: "Bạn khảo sát 120 sinh viên về thói quen học và muốn AI giúp phân tích.", bad: "Đây là file khảo sát (có họ tên, MSSV, số điện thoại, điểm GPA của từng bạn). Phân tích giúp xem bạn nào học kém.",
  is: ["privacy", "goal", "fmt"],
  good: `Tôi có dữ liệu khảo sát 120 sinh viên về thói quen học (đã xoá họ tên, MSSV, số điện thoại; mỗi người là một mã P001…).
Câu hỏi nghiên cứu: số giờ tự học mỗi tuần và việc học nhóm có liên quan tới GPA không?
Đề xuất cách phân tích phù hợp (thống kê mô tả, kiểm định / tương quan nào, biểu đồ nào), giả định cần kiểm tra, và cách trình bày kết quả ở mức tổng hợp, không nhắm vào cá nhân nào.`,
  why: "Dán dữ liệu có định danh lên AI là lộ thông tin cá nhân; “xem bạn nào học kém” lại là mục tiêu không phù hợp với nghiên cứu." }
];

/* Quiz: q, o, a, e */
const QUIZ = {
0: [
 { q: "Trong vòng đời đề tài, việc nào KHÔNG nên giao cho chatbot?", o: ["Gợi ý ý tưởng", "Giải thích lỗi code", "Cung cấp danh sách tài liệu tham khảo để trích dẫn", "Đóng vai hội đồng"], a: 2, e: "Chatbot có thể bịa tài liệu trông rất thật. Tài liệu phải tìm bằng công cụ học thuật và tự đọc." },
 { q: "Điểm khác cốt lõi của NCKH / khoá luận so với đồ án môn học là…", o: ["Phải dùng AI nhiều hơn", "Cần có đóng góp mới (dù nhỏ) và tổng quan có hệ thống", "Không cần code", "Không cần đánh giá"], a: 1, e: "NCKH cần chỉ ra điểm mới so với công trình trước, nên đòi hỏi tổng quan và thực nghiệm chặt hơn." },
 { q: "“AI là trợ lý, bạn là tác giả” nghĩa là…", o: ["AI viết, bạn ký tên", "Bạn phải giải thích được và chịu trách nhiệm về mọi thứ mình nộp", "Không được dùng AI", "Chỉ dùng AI để sửa chính tả"], a: 1, e: "Bạn có thể dùng AI hỗ trợ, nhưng trách nhiệm và sự hiểu biết thuộc về bạn." },
 { q: "AI dễ sai nhất trong trường hợp nào?", o: ["Giải thích khái niệm phổ biến", "Chủ đề rất mới hoặc rất hẹp, và khi đưa ra trích dẫn cụ thể", "Sửa lỗi chính tả", "Đổi định dạng bảng"], a: 1, e: "Với chủ đề hẹp hoặc mới, AI ít dữ liệu nên dễ “đoán cho trơn”, nhất là tên bài báo, số liệu." }
],
1: [
 { q: "“Chỉ có Colab miễn phí, nhóm 2 người” thuộc mảnh nào?", o: ["Vai trò", "Nguồn lực / ràng buộc", "Định dạng", "Tài liệu"], a: 1, e: "Nguồn lực cho AI biết bạn làm nổi những gì." },
 { q: "“Mỗi ý tưởng phải có dataset công khai và baseline chạy được trên Colab” là mảnh…", o: ["Tiêu chí kiểm tra", "Bối cảnh", "Vai trò", "Mục tiêu"], a: 0, e: "Tiêu chí cho AI (và bạn) biết khi nào một gợi ý là đạt." },
 { q: "Câu nào giúp chặn trích dẫn giả ngay trong prompt?", o: ["“Viết thật chuyên nghiệp”", "“Đừng bịa tài liệu tham khảo; nhắc tới công trình nào thì ghi [CẦN KIỂM TRA]”", "“Trả lời ngắn thôi”", "“Bạn là chuyên gia”"], a: 1, e: "Yêu cầu rõ ràng và đánh dấu những chỗ cần kiểm chứng." },
 { q: "Cách tiện nhất để không phải gõ lại bối cảnh đề tài mỗi lần?", o: ["Nhớ trong đầu", "Lưu một đoạn bối cảnh 5–8 dòng, dán đầu mỗi cuộc trò chuyện hoặc để trong Project", "Gửi thật nhiều tin nhắn", "Không cần bối cảnh"], a: 1, e: "Một đoạn bối cảnh chuẩn giúp mọi cuộc trò chuyện bắt đầu đúng hướng." }
],
2: [
 { q: "Đề tài nào đã được thu hẹp tốt nhất?", o: ["Ứng dụng AI trong y tế", "AI cho giáo dục", "So sánh PhoBERT và mô hình nhỏ cho phân loại bình luận sản phẩm tiếng Việt theo khía cạnh", "Nghiên cứu về dữ liệu lớn"], a: 2, e: "Rõ đối tượng, ngôn ngữ, nhiệm vụ và phương pháp." },
 { q: "Tiêu chí lọc đề tài quan trọng nhất với sinh viên thường là…", o: ["Tên nghe hay", "Có dữ liệu và làm được trong thời gian, nguồn lực hiện có", "Dùng mô hình lớn nhất", "Chưa ai từng làm bất cứ thứ gì liên quan"], a: 1, e: "Không có dữ liệu hoặc không đủ thời gian là lý do số một khiến đề tài đổ vỡ." },
 { q: "Vì sao nên nhờ AI “đóng vai hội đồng khó tính”?", o: ["Để được khen", "Để lộ ra rủi ro và câu hỏi khó trước khi chốt", "Để AI chọn hộ", "Để có tài liệu tham khảo"], a: 1, e: "Phản biện sớm rẻ hơn nhiều so với phát hiện vấn đề khi đã làm nửa chừng." },
 { q: "Sau khi có 2–3 phương án tốt từ AI, bước tiếp theo hợp lý là…", o: ["Chọn ngẫu nhiên", "Mang đi hỏi giảng viên hướng dẫn", "Làm cả ba", "Hỏi lại AI đến khi nó chọn"], a: 1, e: "Giảng viên biết yêu cầu của khoa và những gì phù hợp mà AI không biết." }
],
3: [
 { q: "Câu hỏi nghiên cứu nào tốt nhất?", o: ["AI có tốt không?", "Làm sao để phân loại văn bản?", "Tăng cường dữ liệu bằng dịch ngược có cải thiện macro-F1 của PhoBERT trên tập bình luận X không?", "Học sâu là gì?"], a: 2, e: "Cụ thể (phương pháp, mô hình, dữ liệu) và đo được (macro-F1)." },
 { q: "Mục “Phạm vi” trong đề cương nên nêu…", o: ["Chỉ những gì sẽ làm", "Cả những gì làm và KHÔNG làm", "Danh sách tài liệu", "Lời cảm ơn"], a: 1, e: "Nêu rõ cái không làm giúp tránh bị hỏi “sao không làm X”." },
 { q: "Khi nhờ AI chuyển ghi chú thành đề cương, nên dặn…", o: ["Tự thêm ý cho hay", "Giữ nguyên ý của tôi; chỗ chưa rõ thì hỏi tôi", "Viết luôn tài liệu tham khảo", "Viết càng dài càng tốt"], a: 1, e: "Đề cương phải phản ánh ý tưởng của bạn, không phải ý AI tự thêm." },
 { q: "Phần Phương pháp của đề cương tối thiểu cần…", o: ["Dữ liệu, cách làm, baseline, chỉ số đánh giá", "Chỉ tên mô hình", "Lịch sử AI", "Giao diện"], a: 0, e: "Đủ để biết bạn sẽ trả lời câu hỏi bằng cách nào và đo ra sao." }
],
4: [
 { q: "Cách đúng để tìm tài liệu tham khảo?", o: ["Hỏi chatbot danh sách bài báo kèm DOI", "Dùng Google Scholar / Semantic Scholar / thư viện số, rồi tự đọc", "Lấy từ blog bất kỳ", "Đoán tên bài"], a: 1, e: "Công cụ tìm kiếm học thuật trả về bài thật; chatbot có thể bịa." },
 { q: "Nghiên cứu năm 2023 về tài liệu tham khảo do ChatGPT viết cho thấy tỉ lệ bịa hoàn toàn của GPT-4 khoảng…", o: ["0%", "18%", "90%", "100%"], a: 1, e: "Khoảng 18% với GPT-4 và 55% với GPT-3.5 trong 636 tài liệu được kiểm tra." },
 { q: "Lượt đọc đầu tiên (three-pass) nên làm gì?", o: ["Đọc kỹ mọi chứng minh", "Lướt tiêu đề, abstract, đề mục, kết luận để quyết định có đọc tiếp", "Chép lại toàn bài", "Chạy lại thí nghiệm"], a: 1, e: "Lượt 1 chỉ mất vài phút, để sàng lọc." },
 { q: "Khi nhờ AI trích xuất thông tin một bài báo, nên…", o: ["Chỉ đưa tên bài", "Dán văn bản bài báo và yêu cầu trích câu gốc làm bằng chứng", "Để AI tự nhớ bài", "Hỏi AI bài đó có hay không"], a: 1, e: "AI làm việc trên văn bản bạn đưa, có bằng chứng để đối chiếu." }
],
5: [
 { q: "Tổng quan tài liệu tốt khác tóm tắt lần lượt từng bài ở chỗ…", o: ["Dài hơn", "So sánh, tổng hợp theo hướng tiếp cận và dẫn tới khoảng trống", "Nhiều trích dẫn hơn", "Dùng nhiều thuật ngữ"], a: 1, e: "Tổng quan là lập luận, không phải danh sách." },
 { q: "Ma trận tài liệu giúp gì nhất?", o: ["Trang trí báo cáo", "Đặt các bài cạnh nhau để thấy điểm giống, khác và khoảng trống", "Thay thế việc đọc", "Tăng số trang"], a: 1, e: "Khoảng trống hiện ra khi so sánh theo cùng các cột." },
 { q: "Khi dùng AI cho phần tổng quan, cách an toàn là…", o: ["AI viết cả chương có trích dẫn", "Bạn viết nháp, AI góp ý; trích dẫn chỉ gắn vào bài bạn đã đọc", "Copy abstract ghép lại", "Không trích dẫn"], a: 1, e: "Giữ tác quyền nội dung và tránh trích dẫn sai." },
 { q: "AI tóm tắt rằng “bài X đạt 92%”. Bạn nên…", o: ["Đưa ngay vào bài", "Mở bài gốc kiểm tra con số trước khi dùng", "Làm tròn thành 90%", "Bỏ qua"], a: 1, e: "Mọi con số phải được kiểm tra tận mắt trong tài liệu gốc." }
],
6: [
 { q: "Nguyên tắc “chạy được end-to-end sớm” nghĩa là…", o: ["Làm mô hình tốt nhất trước", "Có baseline đơn giản chạy từ dữ liệu đến kết quả trong 1/3 thời gian đầu", "Viết báo cáo trước", "Làm giao diện trước"], a: 1, e: "Có đường ống chạy được sớm giúp phát hiện vấn đề dữ liệu, môi trường sớm." },
 { q: "“Định nghĩa xong” tốt cho một việc là…", o: ["“Làm phần tiền xử lý”", "“Notebook chạy lại từ đầu được và in F1 trên tập validation”", "“Cố gắng xong”", "“Gần xong”"], a: 1, e: "Kiểm tra được, không mơ hồ." },
 { q: "Nên chừa bao nhiêu thời gian cuối cho viết và bảo vệ?", o: ["0%", "Khoảng 20–25%", "5%", "60%"], a: 1, e: "Viết, sửa lỗi, chuẩn bị bảo vệ luôn tốn hơn dự tính." },
 { q: "Việc rủi ro cao (chưa chắc lấy được dữ liệu) nên làm…", o: ["Cuối cùng", "Thật sớm", "Không làm", "Giao cho AI"], a: 1, e: "Thử sớm để còn thời gian đổi hướng nếu thất bại." }
],
7: [
 { q: "Hỏi lỗi code hiệu quả cần có…", o: ["Chỉ câu “lỗi rồi”", "Mô tả việc đang làm, môi trường, code tối thiểu, traceback, những gì đã thử", "Ảnh chụp màn hình mờ", "Toàn bộ repo"], a: 1, e: "Đủ 5 thứ để AI không phải đoán." },
 { q: "CLAUDE.md / AGENTS.md dùng để…", o: ["Lưu mật khẩu", "Hướng dẫn coding agent về mục tiêu, cấu trúc, lệnh chạy, quy ước của repo", "Thay README cho người đọc", "Lưu dữ liệu"], a: 1, e: "Agent đọc file này để làm việc đúng quy ước của dự án." },
 { q: "Giao task cho agent tốt nhất là…", o: ["“Làm hết project”", "Một việc nhỏ, phạm vi rõ, có tiêu chí xong kiểm tra được", "Không nói gì, để agent tự hiểu", "Nhiều việc lớn cùng lúc"], a: 1, e: "Task nhỏ dễ kiểm tra, dễ quay lại khi sai." },
 { q: "Trước mỗi task giao cho agent, nên…", o: ["Xoá thư mục cũ", "Commit git để có thể quay lại", "Tắt test", "Đưa khoá API vào prompt"], a: 1, e: "Git là “nút hoàn tác” an toàn nhất." }
],
8: [
 { q: "Dữ liệu 95% thuộc một lớp, mô hình đạt accuracy 96%. Nhận định đúng?", o: ["Mô hình rất tốt", "Chưa nói lên nhiều: đoán toàn lớp đa số đã được 95%; cần xem F1 / macro-F1", "Phải là rò rỉ dữ liệu", "Accuracy luôn là chỉ số tốt nhất"], a: 1, e: "Với dữ liệu mất cân bằng, hãy so với baseline đoán lớp đa số và dùng F1." },
 { q: "Chuẩn hoá (fit scaler) trên toàn bộ dữ liệu rồi mới chia train / test là…", o: ["Đúng chuẩn", "Rò rỉ dữ liệu: thông tin tập test lọt vào khi huấn luyện", "Không ảnh hưởng gì", "Bắt buộc"], a: 1, e: "Mọi bước học từ dữ liệu phải fit trên train rồi mới áp lên test." },
 { q: "Ablation study dùng để…", o: ["Tăng tốc huấn luyện", "Đo đóng góp của từng thành phần bằng cách bỏ / thay nó", "Xoá dữ liệu lỗi", "Chọn GPU"], a: 1, e: "Trả lời câu “thành phần nào thực sự có ích”." },
 { q: "Nhờ AI “tạo số liệu mẫu cho đẹp” rồi đưa vào báo cáo là…", o: ["Mẹo tiết kiệm thời gian", "Bịa đặt dữ liệu, vi phạm liêm chính nghiêm trọng", "Được nếu ghi chú nhỏ", "Bình thường"], a: 1, e: "Kết quả trong báo cáo phải đến từ thí nghiệm thật." }
],
9: [
 { q: "Việc nào thường được chấp nhận nhất?", o: ["Nộp văn bản AI viết như của mình", "Nhờ AI góp ý cấu trúc và chính tả bản bạn tự viết", "Trích dẫn bài chưa đọc", "Làm đẹp số liệu"], a: 1, e: "Góp ý cho bản bạn viết là cách dùng AI phổ biến và minh bạch." },
 { q: "Nhật ký dùng AI giúp gì?", o: ["Không giúp gì", "Khai báo minh bạch: công cụ, mục đích, phần nào, bạn đã kiểm tra gì", "Thay thế báo cáo", "Tăng điểm tự động"], a: 1, e: "Khi trường yêu cầu khai báo, bạn đã có sẵn bằng chứng." },
 { q: "Dữ liệu khảo sát có họ tên và số điện thoại, trước khi đưa vào AI nên…", o: ["Dán nguyên", "Xoá / thay định danh bằng mã (P01…) và hỏi quy định nếu là dữ liệu đối tác", "Chụp ảnh rồi gửi", "Gửi qua email cho AI"], a: 1, e: "Bảo vệ quyền riêng tư của người tham gia." },
 { q: "Quy định về dùng AI trong đề tài…", o: ["Giống nhau ở mọi trường", "Có thể khác theo trường, khoa, giảng viên; hãy hỏi và làm theo", "Không tồn tại", "Chỉ áp dụng cho giảng viên"], a: 1, e: "Luôn kiểm tra quy định cụ thể nơi bạn học." }
]
};

/* Lộ trình đề tài: mỗi giai đoạn chiếm một tỉ lệ thời gian (w); việc có liên kết bài (l) và mẫu prompt (tp) */
const ROAD = [
 { k: "chon", t: "Chọn & thu hẹp đề tài", w: .1, tasks: [["r1", "Liệt kê 8–10 hướng đề tài có cấu trúc", 2, "a2"], ["r2", "Chấm khả thi, giữ 2–3 phương án", 2, "a4"], ["r3", "Chốt câu hỏi nghiên cứu + phạm vi với giảng viên", 3, "b3"]] },
 { k: "decuong", t: "Đề cương", w: .08, tasks: [["r4", "Viết đề cương từ ghi chú của mình", 3, "b1"], ["r5", "Nhờ AI phản biện, sửa, nộp giảng viên duyệt", 3, "b2"]] },
 { k: "doc", t: "Tài liệu", w: .14, tasks: [["r6", "Lập từ khoá & chuỗi tìm kiếm", 4, "c1"], ["r7", "Tìm & sàng lọc tài liệu (đồ án 5–10, NCKH 15–30 bài)", 4, "c4"], ["r8", "Đọc, trích xuất, lập ma trận tài liệu", 5, "d1"], ["r9", "Kiểm chứng mọi trích dẫn", 4, "c5"]] },
 { k: "setup", t: "Môi trường & dữ liệu", w: .12, tasks: [["r10", "Tạo repo git + README + CLAUDE.md / AGENTS.md", 7, "f2"], ["r11", "Thu thập, làm sạch, ẩn danh dữ liệu", 9, "h4"], ["r12", "Chia train / val / test cố định (lưu lại)", 8, "g1"]] },
 { k: "code", t: "Baseline & phương pháp", w: .2, tasks: [["r13", "Baseline đơn giản chạy end-to-end", 7, "f3"], ["r14", "Cài đặt phương pháp chính theo từng task nhỏ", 7, "f3"], ["r15", "Review code, viết test cho phần quan trọng", 7, "f5"]] },
 { k: "exp", t: "Thực nghiệm & phân tích", w: .16, tasks: [["r16", "Chạy thí nghiệm chính (cố định seed, ghi log)", 8, "g1"], ["r17", "Ablation / so sánh bổ sung", 8, "g3"], ["r18", "Phân tích lỗi, vẽ bảng & biểu đồ", 8, "g4"]] },
 { k: "viet", t: "Viết & bảo vệ", w: .2, tasks: [["r19", "Viết báo cáo từng chương (bạn viết, AI góp ý)", 9, "h1"], ["r20", "Đoạn khai báo dùng AI + danh mục tài liệu đã kiểm", 9, "h3"], ["r21", "Slide bảo vệ", 9, ""], ["r22", "Tập trả lời hội đồng", 9, "h2"]] }
];

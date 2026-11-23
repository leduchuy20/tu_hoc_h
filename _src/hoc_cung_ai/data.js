/* ===== Dữ liệu khoá "Học cùng AI" ===== */
const STAGES = { gs: ["🧑‍🏫", "Gia sư"], hieu: ["💡", "Hiểu khái niệm"], kt: ["🎯", "Tự kiểm tra"], tv: ["🔤", "Từ vựng & ngữ pháp"], viet: ["✍️", "Luyện viết & nói"], doc: ["📖", "Đọc tài liệu"], code: ["💻", "Lập trình"], kh: ["📅", "Kế hoạch & ôn"] };
const SITS = { all: ["🧰", "Mọi môn"], en: ["🇬🇧", "Tiếng Anh"], cn: ["🖥️", "Chuyên ngành / CNTT"] };

const TEMPLATES = [
/* ---- Gia sư ---- */
{ id: "g1", st: "gs", sit: "all", t: "Prompt gia sư (đầu buổi học)", p: `Bạn là gia sư [môn] kiên nhẫn. Tôi đang học [chủ đề], trình độ hiện tại: [đã biết gì / chưa biết gì]. Mục tiêu buổi này: [hiểu được / làm được gì].
Cách dạy:
- Hỏi 2–3 câu ngắn để kiểm tra tôi đã biết gì trước khi giải thích.
- KHÔNG đưa đáp án hay lời giải hoàn chỉnh khi tôi chưa thử. Gợi ý từng bậc, từ nhẹ đến rõ.
- Mỗi lần chỉ hỏi 1 câu, chờ tôi trả lời.
- Khi tôi sai, chỉ ra chỗ sai và hỏi tiếp để tôi tự sửa.
- Cuối buổi: yêu cầu tôi tóm tắt bằng lời của mình, rồi cho 3 câu hỏi tự kiểm tra.` },
{ id: "g2", st: "gs", sit: "all", t: "Chẩn đoán trước khi học", p: `Trước khi dạy [chủ đề], hãy kiểm tra trình độ của tôi bằng 5 câu hỏi từ dễ đến khó, hỏi lần lượt từng câu. Dựa vào câu trả lời, cho tôi biết: phần nền nào tôi còn hổng, nên học lại phần nào trước, và kế hoạch cho 3 buổi tới.` },
{ id: "g3", st: "gs", sit: "all", t: "Xin gợi ý theo bậc", p: `Tôi đang làm bài này: [đề bài]. Cách tôi đã thử: [ … ].
Cho tôi gợi ý ở bậc [1: hướng nghĩ / 2: khái niệm cần dùng / 3: bước đầu tiên / 4: gần như lời giải]. Chỉ đưa đúng bậc đó, rồi chờ tôi thử tiếp.` },
{ id: "g4", st: "gs", sit: "all", t: "Giải thích lại theo cách khác", p: `Tôi vẫn chưa hiểu phần [phần chưa hiểu]. Giải thích lại theo cách khác: một ví dụ đời thường, rồi một ví dụ trong [môn / chuyên ngành], rồi hỏi tôi 1 câu để kiểm tra xem tôi đã hiểu chưa.` },
/* ---- Hiểu khái niệm ---- */
{ id: "h1", st: "hieu", sit: "all", t: "Feynman: AI tìm lỗ hổng", p: `Tôi sẽ tự giải thích [khái niệm] như đang dạy bạn cùng lớp. Đừng khen chung chung. Hãy (1) chỉ chỗ SAI, (2) chỗ mơ hồ / dùng từ chưa chính xác, (3) ý quan trọng bị thiếu, (4) hỏi 1 câu nhắm vào phần yếu nhất. Chưa viết lại lời giải thích hoàn chỉnh.
Lời giải thích của tôi: [dán]` },
{ id: "h2", st: "hieu", sit: "all", t: "Ví dụ & phản ví dụ (tự phân loại)", p: `Với [khái niệm], đưa 3 ví dụ ĐÚNG và 3 trường hợp trông giống nhưng KHÔNG phải. Trộn 6 trường hợp, không ghi đáp án, để tôi tự phân loại rồi mới chấm.` },
{ id: "h3", st: "hieu", sit: "all", t: "Giải thích 3 mức", p: `Giải thích [khái niệm] theo 3 mức, mỗi mức tối đa 5 câu: (1) cho học sinh cấp 2, (2) cho sinh viên năm nhất ngành [ngành], (3) chính xác như giáo trình, có thuật ngữ tiếng Anh. Sau đó hỏi tôi đang ở mức nào và cần lấp gì để lên mức tiếp theo.` },
{ id: "h4", st: "hieu", sit: "cn", t: "So sánh hai khái niệm dễ nhầm", p: `Tôi hay nhầm [khái niệm A] và [khái niệm B]. Lập bảng so sánh: định nghĩa, khi nào dùng, ví dụ, lỗi hiểu sai phổ biến. Sau đó cho tôi 4 tình huống ngắn, tôi đoán là A hay B, rồi bạn mới chấm.` },
{ id: "h5", st: "hieu", sit: "cn", t: "Hiểu công thức / thuật toán", p: `Giúp tôi hiểu [công thức / thuật toán]. Trình tự: (1) nó giải quyết vấn đề gì, (2) ý trực giác, (3) giải thích từng ký hiệu, (4) chạy tay một ví dụ số nhỏ, (5) hỏi tôi tự chạy tay một ví dụ khác và chờ tôi trả lời.` },
/* ---- Tự kiểm tra ---- */
{ id: "k1", st: "kt", sit: "all", t: "8 câu hỏi theo mức Bloom", p: `Dựa CHỈ trên tài liệu dưới đây, tạo 8 câu tự kiểm tra: 2 nhớ, 2 hiểu, 2 vận dụng, 2 phân tích / so sánh. Trộn thứ tự, KHÔNG kèm đáp án. Tôi trả lời xong sẽ gửi lại để bạn chấm và trích câu trong tài liệu làm căn cứ.
[dán tài liệu / ghi chú]` },
{ id: "k2", st: "kt", sit: "all", t: "Chấm câu trả lời của tôi", p: `Đây là câu trả lời của tôi: [dán]. Chấm từng câu: đúng / gần đúng / sai, giải thích ngắn. Câu sai: chưa đưa đáp án, cho 1 gợi ý để tôi tự sửa. Cuối cùng liệt kê 2–3 ý tôi cần ôn lại.` },
{ id: "k3", st: "kt", sit: "all", t: "Flashcard một ý một thẻ", p: `Từ ghi chú sau, tạo [số] flashcard. Mặt trước là câu hỏi cụ thể (không chỉ một từ khoá), mặt sau là câu trả lời ≤ 25 từ, mỗi thẻ một ý. Trả về bảng Trước | Sau.
[dán ghi chú]` },
{ id: "k4", st: "kt", sit: "cn", t: "Bộ bài tập xen kẽ dạng", p: `Tạo 6 bài tập [môn] trộn lẫn các dạng: [dạng 1], [dạng 2], [dạng 3]. KHÔNG ghi tên dạng, không kèm đáp án. Với mỗi bài, tôi sẽ nói nên dùng cách nào trước khi giải; bạn chấm cả lựa chọn cách giải lẫn kết quả.` },
{ id: "k5", st: "kt", sit: "all", t: "Thi thử không gợi ý", p: `Đóng vai giám khảo. Hỏi tôi [số] câu về [chủ đề], mỗi lần 1 câu, KHÔNG gợi ý, không nhận xét giữa chừng. Hết bài mới chấm tổng, chỉ ra phần yếu và đề xuất ôn gì trong 3 ngày tới.` },
/* ---- Từ vựng & ngữ pháp ---- */
{ id: "t1", st: "tv", sit: "en", t: "Học một từ cho “dùng được”", p: `Tôi học từ “[từ]” (trình độ [B1 / B2]). Cho: (1) nghĩa chính + 1 nghĩa phụ hay gặp, (2) 5 collocation thông dụng, (3) họ từ nếu có, (4) 2 câu ví dụ ngắn, (5) 1 lỗi người Việt hay mắc. Sau đó yêu cầu tôi tự đặt 3 câu và chờ tôi gửi.` },
{ id: "t2", st: "tv", sit: "en", t: "Sửa câu bằng mã lỗi", p: `Đây là các câu tôi tự viết: [dán]. Đừng viết lại cả câu. Đánh dấu mỗi lỗi bằng mã [G] ngữ pháp, [V] chọn từ, [C] collocation, [S] chính tả, [P] dấu câu, kèm gợi ý ngắn. Tôi tự sửa xong gửi lại, bạn mới đưa bản đúng và giải thích quy tắc.` },
{ id: "t3", st: "tv", sit: "en", t: "Phân biệt hai cấu trúc", p: `Tôi hay nhầm [cấu trúc A] và [cấu trúc B]. Cho 6 câu trộn lẫn có chỗ trống, KHÔNG kèm đáp án. Tôi điền xong bạn mới chấm và tóm quy tắc phân biệt bằng bảng ngắn.` },
{ id: "t4", st: "tv", sit: "en", t: "Đoạn văn ôn từ vựng của tôi", p: `Viết một đoạn văn ~120 từ trình độ [B1 / B2] về [chủ đề], dùng các từ sau: [danh sách từ]. Sau đó xoá các từ đó thành chỗ trống (đánh số) và đưa tôi bản có chỗ trống trước; tôi điền xong mới đưa bản gốc.` },
{ id: "t5", st: "tv", sit: "en", t: "Word family trong ngữ cảnh", p: `Với họ từ của “[từ gốc]”, viết 6 câu mỗi câu có một chỗ trống cần đúng dạng từ (danh / động / tính / trạng / phủ định). Cho từ gốc trong ngoặc cuối câu, không kèm đáp án. Chấm sau khi tôi trả lời và giải thích dựa vào vị trí trong câu.` },
/* ---- Luyện viết & nói ---- */
{ id: "v1", st: "viet", sit: "en", t: "Chấm đoạn văn theo rubric (không viết lại)", p: `Chấm đoạn văn tiếng Anh dưới đây theo 4 tiêu chí, mỗi tiêu chí 1–4 điểm: Nội dung & ý, Mạch lạc & liên kết, Từ vựng, Ngữ pháp. Mỗi tiêu chí: điểm + 1 điểm mạnh + 1 điều cần sửa, có trích câu cụ thể.
Gắn mã lỗi [G] [V] [C] [S] [P] vào câu sai, KHÔNG viết lại đoạn văn.
Tôi tự chấm: [điểm tự chấm 4 tiêu chí]. So sánh với chấm của bạn và nói vì sao lệch.
Đề bài: [đề]
Đoạn văn: [dán]` },
{ id: "v2", st: "viet", sit: "en", t: "So sánh bản 1 và bản 2", p: `Đây là bản 1 và bản 2 sau khi tôi tự sửa. Chỉ ra lỗi đã sửa đúng, sửa chưa đúng, lỗi mới. Liệt kê 3 lỗi tôi lặp lại nhiều nhất để ghi sổ lỗi, mỗi lỗi kèm 1 câu luyện tập.
Bản 1: [dán]
Bản 2: [dán]` },
{ id: "v3", st: "viet", sit: "en", t: "Lên ý trước khi viết", p: `Đề bài: [đề]. Đây là dàn ý tôi tự lên: [câu chủ đề + ý hỗ trợ]. Đừng viết đoạn văn. Hãy hỏi tôi 3 câu giúp ý của tôi cụ thể hơn (ví dụ, số liệu, trải nghiệm), và chỉ ra ý nào lạc đề.` },
{ id: "v4", st: "viet", sit: "en", t: "Bạn luyện nói", p: `Hãy là bạn trò chuyện tiếng Anh trình độ [B1 / B2]. Hỏi tôi về [chủ đề], mỗi lần 1 câu, câu ngắn tự nhiên. Đừng sửa lỗi giữa chừng. Khi tôi gõ “end”, liệt kê 5 lỗi tôi mắc và cách nói tự nhiên hơn.` },
/* ---- Đọc tài liệu ---- */
{ id: "d1", st: "doc", sit: "all", t: "Đối chiếu tóm tắt của tôi", p: `Đây là tài liệu và bản tóm tắt tôi tự viết (không nhìn tài liệu). So sánh: ý nắm đúng, ý hiểu sai, ý quan trọng bị thiếu, trích câu làm bằng chứng. Đừng viết lại tóm tắt hộ tôi.
Tài liệu: [dán]
Tóm tắt của tôi: [dán]` },
{ id: "d2", st: "doc", sit: "cn", t: "Bảng thuật ngữ từ tài liệu", p: `Từ đoạn tài liệu sau, lập bảng: Thuật ngữ tiếng Anh | Nghĩa tiếng Việt thường dùng | Giải thích 1 câu | Câu gốc. Chỉ lấy thuật ngữ có trong đoạn.
[dán]` },
{ id: "d3", st: "doc", sit: "all", t: "Câu hỏi trước khi đọc", p: `Tôi sắp đọc [chương / bài] về [chủ đề]. Mục lục: [dán]. Gợi ý 5 câu hỏi tôi nên tự đặt ra trước khi đọc để đọc có mục đích. Không trả lời các câu hỏi đó.` },
{ id: "d4", st: "doc", sit: "en", t: "Đọc hiểu tiếng Anh có hướng dẫn", p: `Đây là đoạn văn tiếng Anh tôi đang đọc: [dán]. Đừng dịch cả đoạn. Hãy: (1) hỏi tôi 3 câu đọc hiểu, (2) sau khi tôi trả lời, giải thích những câu tôi hiểu sai, (3) liệt kê 5 từ / cụm đáng học kèm câu gốc.` },
/* ---- Lập trình ---- */
{ id: "c1", st: "code", sit: "cn", t: "Đang học: xin hướng, không xin code", p: `Tôi đang HỌC [chủ đề / thư viện]. Bài toán: [mô tả]. Tôi đã thử: [code / ý tưởng].
Đừng viết lời giải. (1) Nhận xét hướng tôi đang đi, (2) gợi ý bước tiếp theo ở mức nhẹ nhất, (3) nêu tên khái niệm / hàm tôi nên tự tra.` },
{ id: "c2", st: "code", sit: "cn", t: "Kiểm tra lời giải thích code của tôi", p: `Tôi giải thích đoạn code dưới đây như sau: [lời giải thích]. Kiểm tra đúng / sai / thiếu. Sau đó cho 2 bài tập biến thể nhỏ, không kèm lời giải.
[dán code]` },
{ id: "c3", st: "code", sit: "cn", t: "Đoán trước khi nghe giải thích", p: `Trước khi giải thích đoạn code này, hãy hỏi tôi nghĩ nó làm gì. Sau khi tôi trả lời, chỉ ra chỗ đoán đúng / sai rồi mới giải thích từng khối, cuối cùng cho 1 bài tập sửa code nhỏ.
[dán code]` },
{ id: "c4", st: "code", sit: "cn", t: "Đọc lỗi cùng AI", p: `Code của tôi báo lỗi: [traceback]. Đừng sửa ngay. Hãy dạy tôi đọc thông báo lỗi này: dòng nào quan trọng, nó nói gì, tôi nên in / kiểm tra gì để tự tìm nguyên nhân. Nếu tôi vẫn không tìm ra, tôi sẽ hỏi tiếp.` },
/* ---- Kế hoạch & ôn ---- */
{ id: "p1", st: "kh", sit: "all", t: "Kế hoạch học có ôn giãn cách", p: `Tôi muốn học [môn / kỹ năng] trong [số] tuần, [số] buổi / tuần, [số] phút / buổi. Trình độ: [ … ]. Mục tiêu: [ … ].
Lập bảng Tuần | Nội dung mới | Ôn lại (nội dung 1 tuần và 3 tuần trước) | Tự kiểm tra không AI (mỗi 2 tuần).` },
{ id: "p2", st: "kh", sit: "all", t: "Khởi động đầu buổi (truy xuất)", p: `Buổi trước tôi học [chủ đề]. Hỏi tôi 3 câu để tôi tự nhớ lại ý chính, mỗi lần 1 câu, không gợi ý. Sau đó nói tôi nhớ được bao nhiêu và phần nào cần ôn trước khi học tiếp.` },
{ id: "p3", st: "kh", sit: "all", t: "Tổng kết cuối buổi", p: `Kết thúc buổi học hôm nay. Yêu cầu tôi: (1) tóm tắt 3 ý chính bằng lời của mình, (2) nêu 1 điều còn chưa chắc. Sau khi tôi trả lời, sửa chỗ sai và gợi ý tôi nên ôn lại vào ngày nào.` },
{ id: "p4", st: "kh", sit: "all", t: "Giải thích thẻ ôn hay sai", p: `Đây là các thẻ / câu tôi hay trả lời sai khi ôn: [dán]. Với mỗi thẻ, giải thích vì sao dễ nhầm, đưa 1 mẹo nhớ hoặc liên tưởng, và 1 câu hỏi khác góc nhìn để tôi luyện.` }
];

const FIXKEYS = {
  role: "Không giao vai gia sư", goal: "Không rõ mục tiêu buổi học", level: "Không nói trình độ hiện tại", method: "Không dặn cách dạy (gợi ý, không đưa đáp án)",
  src: "Không đưa tài liệu / bài làm của mình", check: "Không có bước tự kiểm tra", ghost: "Để AI làm hộ phần phải tự làm", vague: "Yêu cầu mơ hồ", integ: "Vi phạm liêm chính / quy định"
};
const FIXES = [
{ ctx: "Bạn mới học overfitting trong môn Machine Learning và muốn hiểu chắc.", bad: "Overfitting là gì?",
  is: ["role", "level", "method", "check"],
  good: `Bạn là gia sư Machine Learning kiên nhẫn. Tôi là sinh viên năm 3, đã biết hồi quy tuyến tính và chia train / test, nhưng chưa hiểu rõ overfitting.
Mục tiêu: tôi tự giải thích được overfitting là gì, nhận ra nó qua đồ thị loss, và biết 3 cách giảm.
Hỏi tôi 2 câu kiểm tra trước khi giải thích. Giải thích bằng ví dụ đời thường rồi ví dụ ML. Cuối buổi để tôi tự tóm tắt và cho 3 câu tự kiểm tra.`,
  why: "Câu hỏi một dòng cho bạn một định nghĩa đọc xong là quên. Không có bước bạn phải tự nghĩ, tự nói lại." },
{ ctx: "Bạn có bài tập về đệ quy cần nộp, nhưng mục tiêu là hiểu đệ quy.", bad: "Viết code đệ quy tính tổ hợp C(n, k) bằng Python cho tôi.",
  is: ["ghost", "method", "src", "level"],
  good: `Tôi đang HỌC đệ quy. Bài: viết hàm đệ quy tính C(n, k). Tôi đã thử:
def C(n, k): return C(n-1, k-1) + C(n-1, k)
nhưng bị lỗi RecursionError.
Đừng viết lời giải. Hãy hỏi tôi: trường hợp cơ sở (base case) của bài này là gì? Gợi ý từng bậc nếu tôi bí. Khi tôi làm xong, cho 1 bài đệ quy tương tự để luyện.`,
  why: "Nhờ viết hộ code của bài tập đang học: có code chạy được, nhưng bạn bỏ qua đúng phần cần học (nghĩ ra base case)." },
{ ctx: "Bạn cần luyện viết đoạn văn tiếng Anh về chủ đề môi trường.", bad: "Write a paragraph about environmental protection for me, band 7.",
  is: ["ghost", "src", "check", "integ"],
  good: `Đây là đoạn văn tôi tự viết (đề: Should individuals or governments take more responsibility for protecting the environment?): [dán].
Chấm theo 4 tiêu chí 1–4 điểm (Nội dung, Mạch lạc, Từ vựng, Ngữ pháp), gắn mã lỗi [G] [V] [C] [S] [P], KHÔNG viết lại đoạn văn. Tôi tự chấm: 3 / 2 / 2 / 2 — so sánh với chấm của bạn. Sau khi tôi sửa thành bản 2, tôi sẽ gửi lại.`,
  why: "Đọc đoạn văn mẫu “band 7” không làm bạn viết được band 7. Kỹ năng viết đến từ tự viết, tự sửa." },
{ ctx: "Bạn sắp thi giữa kỳ Cơ sở dữ liệu và có ghi chú bài giảng.", bad: "Tóm tắt toàn bộ môn Cơ sở dữ liệu cho tôi ôn thi.",
  is: ["src", "check", "goal", "vague"],
  good: `Tôi thi giữa kỳ Cơ sở dữ liệu sau 5 ngày, phạm vi chương 1–4 (mô hình ER, mô hình quan hệ, SQL cơ bản, chuẩn hoá đến 3NF). Đây là ghi chú của tôi: [dán].
Dựa CHỈ trên ghi chú, tạo 10 câu tự kiểm tra trộn các chương (2 câu viết SQL, 2 câu chuẩn hoá), không kèm đáp án. Tôi trả lời xong bạn chấm và lập lịch ôn 5 ngày tập trung vào phần tôi sai nhiều.`,
  why: "Đọc bản tóm tắt cả môn là kiểu “đọc lại” thụ động. Tự kiểm tra trên đúng phạm vi thi hiệu quả hơn nhiều." },
{ ctx: "AI vừa giải thích xong thuật toán gradient descent, bạn đọc thấy dễ hiểu.", bad: "Ok hiểu rồi, sang bài tiếp theo.",
  is: ["check"],
  good: `Trước khi sang bài mới, kiểm tra tôi: tôi sẽ tự giải thích gradient descent bằng lời của mình (learning rate quá lớn / quá nhỏ thì sao, vì sao đi ngược gradient). Chỉ ra chỗ sai hoặc thiếu, rồi cho tôi chạy tay 2 bước cập nhật với một hàm số đơn giản.
Lời giải thích của tôi: [dán]`,
  why: "“Thấy dễ hiểu” khi đọc lời giải thích là cảm giác quen thuộc, chưa phải hiểu. Phải tự giải thích hoặc làm bài mới biết." },
{ ctx: "Bạn học từ mới “mitigate” trong bài đọc.", bad: "Mitigate nghĩa là gì? Cho vài câu ví dụ.",
  is: ["level", "method", "check"],
  good: `Tôi học từ “mitigate” (trình độ B2) gặp trong bài đọc về biến đổi khí hậu. Cho: nghĩa chính, 5 collocation thông dụng, họ từ, 2 câu ví dụ ngắn, 1 lỗi người Việt hay mắc. Sau đó yêu cầu tôi tự đặt 3 câu (một câu về chủ đề công nghệ) và sửa bằng mã lỗi, chưa viết lại câu hộ tôi.`,
  why: "Biết nghĩa + đọc ví dụ chưa đủ để dùng từ. Bạn cần tự tạo câu và được sửa." },
{ ctx: "Đang làm bài kiểm tra online có tính điểm, không được dùng tài liệu.", bad: "Câu 5: [dán đề] — trả lời nhanh giúp mình.",
  is: ["integ", "ghost"],
  good: `(Không dùng AI trong bài kiểm tra có tính điểm khi quy định không cho phép.)
Sau khi nộp bài, có thể hỏi: “Đây là câu 5 trong bài kiểm tra đã nộp và câu trả lời của tôi: [ … ]. Hãy giải thích tôi đúng / sai ở đâu và cho 2 bài tương tự để luyện.”`,
  why: "Đây là gian lận, và cũng không giúp bạn học được gì. Dùng AI để học lại sau bài kiểm tra mới là cách đúng." },
{ ctx: "Bạn đọc chương 3 giáo trình Mạng máy tính (tầng giao vận) và muốn học hiệu quả.", bad: "Đọc giúp tôi chương 3 rồi tóm tắt ngắn gọn.",
  is: ["ghost", "check", "goal"],
  good: `Tôi vừa đọc chương 3 (tầng giao vận: TCP, UDP, bắt tay 3 bước, điều khiển luồng). Đây là bản tóm tắt tôi tự viết không nhìn sách: [dán]. Đây là đoạn giáo trình: [dán].
So sánh: ý tôi nắm đúng, hiểu sai, bỏ sót, trích câu làm bằng chứng. Không viết lại tóm tắt. Sau đó hỏi tôi 3 câu vận dụng (ví dụ: vì sao game online hay dùng UDP).`,
  why: "AI đọc và tóm tắt hộ thì AI “học”, còn bạn chỉ đọc bản tóm tắt. Bạn tự tóm tắt trước, AI đối chiếu." }
];

const QUIZ = {
0: [
 { q: "Trong nghiên cứu luyện toán với AI (PNAS 2025), nhóm dùng giao diện giống ChatGPT thông thường làm bài kiểm tra KHÔNG có AI thế nào so với nhóm không dùng AI?", o: ["Tốt hơn 48%", "Kém hơn khoảng 17%", "Bằng nhau", "Tốt hơn 127%"], a: 1, e: "Họ làm tốt hơn khi luyện tập có AI, nhưng kém hơn 17% khi thi không có AI: AI đã làm thay phần học." },
 { q: "Nhóm “GPT Tutor” (AI gợi ý từng bước, không đưa đáp án ngay) có kết quả thi thế nào?", o: ["Kém hơn hẳn", "Ngang nhóm không dùng AI", "Gấp đôi", "Không tham gia thi"], a: 1, e: "Thiết kế kiểu gia sư tránh được tác hại, dù trong nghiên cứu này chưa vượt nhóm đối chứng." },
 { q: "Dấu hiệu AI đang là “nạng chống” thay vì gia sư?", o: ["Bạn tự thử trước rồi hỏi gợi ý", "Bạn hỏi là chép đáp án, không tự kiểm tra lại khi không có AI", "Bạn giải thích lại cho AI nghe", "AI hỏi ngược lại bạn"], a: 1, e: "Chép đáp án bỏ qua đúng phần suy nghĩ tạo ra việc học." },
 { q: "Câu nào tóm đúng nguyên tắc của khoá?", o: ["AI càng làm nhiều càng tốt", "AI phải làm bạn suy nghĩ nhiều hơn, không phải ít đi", "Không bao giờ dùng AI", "Chỉ dùng AI để dịch"], a: 1, e: "Học xảy ra khi bạn tự nghĩ, tự nhớ, tự giải thích." }
],
1: [
 { q: "Chiến lược nào thường hiệu quả hơn việc đọc lại?", o: ["Tô đậm nhiều hơn", "Tự kiểm tra / tự nhớ lại (retrieval practice)", "Đọc nhanh hơn", "Chép lại nguyên văn"], a: 1, e: "Hiệu ứng kiểm tra: tự nhớ lại giúp nhớ lâu hơn đọc lại." },
 { q: "Trong thí nghiệm của Roediger & Karpicke (2006), sinh viên có đoán được việc tự kiểm tra giúp nhớ lâu hơn không?", o: ["Có, đoán rất đúng", "Không: đọc lại tạo cảm giác quen nên họ tưởng đã thuộc", "Không ai được hỏi", "Họ cho rằng cả hai như nhau và đúng như vậy"], a: 1, e: "Cảm giác “quen” khi đọc lại đánh lừa chúng ta." },
 { q: "“Xen kẽ” (interleaving) nghĩa là…", o: ["Học nhiều môn cùng lúc trên nhiều tab", "Trộn các dạng bài để buộc mình chọn cách giải", "Nghỉ giải lao xen kẽ", "Đọc hai sách song song"], a: 1, e: "Khi dạng bài bị trộn, bạn phải nhận diện dạng, đúng như khi đi thi." },
 { q: "Ôn giãn cách giúp gì?", o: ["Không giúp gì", "Làm chậm quá trình quên, mỗi lần ôn giữ kiến thức lâu hơn", "Thay thế việc học mới", "Chỉ dùng cho từ vựng"], a: 1, e: "Ôn rải rác hiệu quả hơn ôn dồn một lần." }
],
2: [
 { q: "Mặc định chatbot thường…", o: ["Hỏi ngược lại bạn", "Trả lời / đưa đáp án ngay", "Từ chối trả lời", "Chỉ gợi ý"], a: 1, e: "Muốn AI dạy, bạn phải yêu cầu rõ cách dạy." },
 { q: "Yêu cầu nào biến AI thành gia sư tốt?", o: ["“Giải nhanh giúp tôi”", "“Đừng đưa đáp án khi tôi chưa thử; gợi ý từng bậc; mỗi lần hỏi 1 câu”", "“Viết thật dài”", "“Trả lời bằng tiếng Anh”"], a: 1, e: "Đặt luật cho cách dạy, không chỉ nội dung." },
 { q: "Thang gợi ý: nên xin bậc nào trước?", o: ["Lời giải đầy đủ", "Bậc nhẹ nhất (hướng nghĩ), rồi mới rõ dần", "Đáp số", "Không xin gì"], a: 1, e: "Xin vừa đủ để tự đi tiếp: phần còn lại là phần bạn học." },
 { q: "Study mode / Guided Learning / Learning mode có điểm chung là…", o: ["Chỉ dành cho giáo viên", "Hướng dẫn từng bước, hỏi ngược lại thay vì đưa đáp án ngay", "Tự làm bài tập cho bạn", "Chỉ dịch tài liệu"], a: 1, e: "Đều là chế độ “dạy thay vì trả lời”; tên và vị trí có thể thay đổi." }
],
3: [
 { q: "Kỹ thuật Feynman với AI: ai là người giải thích?", o: ["AI", "Bạn, còn AI tìm lỗ hổng", "Giảng viên", "Không ai"], a: 1, e: "Tự giải thích lộ ra chỗ mình chưa hiểu." },
 { q: "Khi nhờ AI góp ý lời giải thích của bạn, nên dặn…", o: ["“Viết lại hoàn chỉnh giúp tôi”", "“Chỉ ra chỗ sai, mơ hồ, thiếu; chưa viết lại để tôi tự sửa”", "“Khen tôi”", "“Dịch sang tiếng Anh”"], a: 1, e: "Bạn tự sửa thì mới học; bản AI viết sẵn bạn chỉ đọc." },
 { q: "Phản ví dụ giúp gì?", o: ["Làm rối", "Vạch rõ ranh giới khái niệm: cái gì KHÔNG phải", "Không có tác dụng", "Chỉ dùng trong toán"], a: 1, e: "Biết cái gì không phải giúp hiểu chính xác cái gì phải." },
 { q: "Vì sao nên giữ thuật ngữ tiếng Anh khi học chuyên ngành?", o: ["Cho sang", "Vì tài liệu, tìm kiếm và trao đổi chuyên môn dùng thuật ngữ đó", "Vì không có tiếng Việt", "Không cần"], a: 1, e: "Thuật ngữ tiếng Anh là chìa khoá để đọc tài liệu và tra cứu." }
],
4: [
 { q: "Quy tắc vàng khi tự kiểm tra với AI?", o: ["AI ra câu hỏi kèm đáp án", "AI ra câu hỏi, bạn trả lời trước, AI chấm sau", "Bạn ra câu hỏi, AI trả lời", "Đọc đáp án trước cho nhanh"], a: 1, e: "Phải có bước bạn tự nhớ lại thì mới có hiệu ứng kiểm tra." },
 { q: "Câu hỏi mức “vận dụng” (Bloom) khác mức “nhớ” ở chỗ…", o: ["Dài hơn", "Yêu cầu dùng kiến thức vào tình huống mới", "Có nhiều đáp án", "Dễ hơn"], a: 1, e: "Nhớ là nhắc lại; vận dụng là dùng được." },
 { q: "Flashcard tốt nên…", o: ["Nhồi nhiều ý vào một thẻ", "Mỗi thẻ một ý, mặt trước là câu hỏi cụ thể", "Chỉ có một từ khoá", "Chép nguyên đoạn sách"], a: 1, e: "Thẻ nhỏ, rõ thì ôn nhanh và biết chính xác mình quên gì." },
 { q: "AI chấm bạn sai nhưng bạn tin mình đúng. Nên…", o: ["Tin AI tuyệt đối", "Mở lại giáo trình / hỏi giảng viên để kiểm tra", "Bỏ qua câu đó", "Hỏi lại đến khi AI đồng ý"], a: 1, e: "AI cũng có thể sai; nguồn chuẩn là giáo trình." }
],
5: [
 { q: "Cách nhờ AI sửa câu giúp bạn học nhiều nhất?", o: ["AI viết lại cả câu", "AI đánh dấu mã lỗi + gợi ý, bạn tự sửa", "AI dịch sang tiếng Việt", "Không cần sửa"], a: 1, e: "Tự sửa theo mã lỗi buộc bạn nghĩ về quy tắc." },
 { q: "Học một từ “dùng được” cần thêm gì ngoài nghĩa?", o: ["Chỉ phiên âm", "Collocation, họ từ, ví dụ, và tự đặt câu", "Từ đồng âm", "Lịch sử từ"], a: 1, e: "Biết từ đi với từ nào và tự dùng được mới là biết từ." },
 { q: "Khi hay nhầm hai cấu trúc ngữ pháp, nên xin AI…", o: ["Định nghĩa thật dài", "Bài điền trộn lẫn không đáp án, làm xong mới chấm", "Một bài văn mẫu", "Bảng chia động từ"], a: 1, e: "Phân biệt bằng luyện tập có phản hồi." },
 { q: "AI đối với các khoá Gốc từ, Word form, Sổ từ vựng nên đóng vai…", o: ["Thay thế hoàn toàn", "Bổ sung: giải thích, tạo câu luyện; SRS vẫn do các khoá đó lo", "Không liên quan", "Chỉ dịch"], a: 1, e: "Công cụ ôn tập có sẵn + AI giải thích là bộ đôi tốt." }
],
6: [
 { q: "Bước đầu tiên khi luyện viết đoạn văn?", o: ["Nhờ AI viết mẫu", "Tự lên ý và viết nháp không AI", "Dịch từ tiếng Việt bằng AI", "Đọc 10 bài mẫu"], a: 1, e: "Phải có bản của bạn trước, AI mới góp ý được đúng chỗ bạn yếu." },
 { q: "Vì sao nên tự chấm theo rubric trước khi hỏi AI?", o: ["Cho vui", "Để luyện con mắt tự đánh giá và thấy mình lệch ở đâu", "Để AI chấm nhẹ tay", "Không cần thiết"], a: 1, e: "So sánh tự chấm với AI chấm giúp bạn hiểu tiêu chí." },
 { q: "Sổ lỗi dùng để…", o: ["Trang trí", "Ghi các lỗi lặp lại để chú ý lần sau", "Ghi từ mới", "Lưu bài mẫu"], a: 1, e: "Lỗi lặp lại là chỗ đáng sửa nhất." },
 { q: "Nộp bài viết lấy điểm do AI viết khi giảng viên không cho phép là…", o: ["Mẹo hay", "Vi phạm quy định, và không giúp bạn học viết", "Bình thường", "Được nếu sửa vài chữ"], a: 1, e: "Học cùng AI khác với nộp sản phẩm của AI." }
],
7: [
 { q: "Cách dùng AI khi đọc tài liệu giúp nhớ lâu hơn?", o: ["AI tóm tắt hộ", "Tự tóm tắt trước, AI đối chiếu với tài liệu", "Chỉ đọc mục lục", "AI đọc thành tiếng"], a: 1, e: "Tự tóm tắt là một dạng truy xuất." },
 { q: "Đặt câu hỏi trước khi đọc giúp…", o: ["Đọc chậm hơn", "Đọc có mục đích, chú ý tới ý quan trọng", "Không có tác dụng", "Thay việc đọc"], a: 1, e: "Bạn biết mình đang tìm gì trong tài liệu." },
 { q: "Khi đọc code với AI, bước nên làm trước khi nghe giải thích?", o: ["Copy chạy thử ngay", "Tự đoán đoạn code làm gì", "Xoá comment", "Hỏi AI viết lại"], a: 1, e: "Đoán trước rồi đối chiếu giúp nhớ và hiểu sâu hơn." },
 { q: "Bảng thuật ngữ từ AI nên kèm…", o: ["Câu gốc trong tài liệu", "Hình minh hoạ", "Phát âm", "Không cần gì"], a: 0, e: "Câu gốc giúp kiểm tra và nhớ thuật ngữ trong ngữ cảnh." }
],
8: [
 { q: "Quy tắc 15 phút nghĩa là…", o: ["Hỏi AI trong 15 phút đầu", "Tự thử ít nhất 15 phút (đọc lỗi, in biến, tra docs) rồi mới hỏi", "Code tối đa 15 phút", "Nghỉ 15 phút"], a: 1, e: "Phần tự vật lộn chính là phần học." },
 { q: "Khi đang học, nên xin AI…", o: ["Lời giải hoàn chỉnh", "Hướng đi / khái niệm cần tra, bước tiếp theo nhẹ nhất", "Code ngắn nhất", "Không hỏi gì"], a: 1, e: "Xin vừa đủ để tự đi tiếp." },
 { q: "Vì sao nên gõ lại thay vì copy code mẫu?", o: ["Cho chậm", "Gõ lại + đổi tên + chú thích buộc bạn đọc hiểu từng dòng", "Copy bị lỗi", "Không khác gì"], a: 1, e: "Tay gõ, đầu nghĩ." },
 { q: "Buổi “tắt AI” giúp gì?", o: ["Tiết kiệm điện", "Cho biết bạn thật sự làm được gì khi không có trợ giúp", "Không cần thiết", "Để AI nghỉ"], a: 1, e: "Đúng như bài thi không có AI trong nghiên cứu ở Bài 1." }
],
9: [
 { q: "Bước nào nên làm đầu buổi học?", o: ["Hỏi AI tóm tắt bài mới", "Tự nhớ lại vài ý của buổi trước, không AI", "Làm bài kiểm tra cuối kỳ", "Đọc lại toàn bộ ghi chú"], a: 1, e: "Khởi động bằng truy xuất giúp ôn và kết nối với bài mới." },
 { q: "Nhật ký học với AI giúp gì?", o: ["Không gì", "Thấy mình học bao nhiêu, AI giúp kiểu gì, tỉ lệ AI làm hộ", "Thay bài kiểm tra", "Để khoe"], a: 1, e: "Đo được thì điều chỉnh được." },
 { q: "Có nên dán đề thi chưa công bố hoặc thông tin cá nhân vào AI?", o: ["Có", "Không", "Chỉ khi vội", "Chỉ vào buổi tối"], a: 1, e: "Vi phạm quy định và quyền riêng tư." },
 { q: "Câu hỏi tự vấn cuối tháng hữu ích nhất?", o: ["“Tháng này mình chat với AI bao nhiêu lần?”", "“Nếu tắt AI, mình làm được gì mà tháng trước chưa làm được?”", "“AI nào tốt nhất?”", "“Mình đã chép bao nhiêu prompt?”"], a: 1, e: "Thước đo thật là năng lực của bạn khi không có AI." }
]
};

/* Kiểm tra mức lệ thuộc AI: [nhóm, câu, đảo điểm?]. Thang 0 = Không bao giờ … 3 = Thường xuyên. */
const DEPG = { think: ["🤔", "Tự nghĩ trước"], verify: ["🔍", "Kiểm chứng"], retain: ["🧠", "Tự nhớ & tự kiểm tra"], honest: ["⚖️", "Minh bạch & quy định"] };
const DEPQ = [
 ["think", "Gặp bài khó, tôi hỏi AI ngay trước khi tự thử.", 0],
 ["think", "Tôi tự thử ít nhất 10–15 phút trước khi hỏi AI.", 1],
 ["think", "Tôi xin lời giải đầy đủ thay vì xin gợi ý.", 0],
 ["verify", "Tôi chép câu trả lời của AI mà không kiểm tra lại.", 0],
 ["verify", "Tôi đối chiếu điều AI nói với giáo trình / tài liệu gốc.", 1],
 ["verify", "Tôi nhận ra được khi AI sai.", 1],
 ["retain", "Đọc lời giải thích của AI xong, tôi coi như đã hiểu và chuyển sang việc khác.", 0],
 ["retain", "Tôi tự giải thích lại hoặc tự làm bài kiểm tra sau khi học với AI.", 1],
 ["retain", "Không có AI, tôi vẫn làm được những bài cùng dạng.", 1],
 ["honest", "Tôi nộp nội dung AI viết như thể mình tự làm.", 0],
 ["honest", "Tôi biết rõ quy định dùng AI của môn học mình đang học.", 1],
 ["honest", "Tôi dán thông tin cá nhân / đề thi chưa công bố vào AI.", 0]
];
const DEPA = ["Không bao giờ", "Thỉnh thoảng", "Khá thường", "Thường xuyên"];
const DEPTIP = {
  think: "Áp dụng quy tắc 15 phút và thang gợi ý (Bài 3, Bài 9).",
  verify: "Luôn mở lại tài liệu gốc cho điều quan trọng; yêu cầu AI trích câu làm căn cứ (Bài 5, Bài 8).",
  retain: "Sau mỗi buổi: tự giải thích lại (Feynman) và làm 5 câu tự kiểm tra; mỗi tuần một buổi “tắt AI” (Bài 4, Bài 5).",
  honest: "Đọc lại quy định của từng môn, không dán dữ liệu nhạy cảm (Bài 10)."
};

/* Nhật ký: các kiểu AI hỗ trợ (bad = AI làm hộ) */
const LOGAI = [["explain", "Giải thích"], ["quiz", "Ra câu hỏi / chấm"], ["fix", "Sửa bài của tôi"], ["hint", "Gợi ý từng bước"], ["sum", "Đối chiếu tóm tắt"], ["plan", "Lập kế hoạch"], ["ghost", "Làm hộ / viết hộ", 1], ["none", "Không dùng AI"]];
const LOGSUB = ["Tiếng Anh", "Chuyên ngành", "Lập trình", "Toán / thống kê", "Khác"];

/* ===== Dữ liệu khoá "Agent & tự động hoá" ===== */
const QUIZ = {
0: [
 { q: "Theo cách chia của Anthropic, “workflow” khác “agent” ở điểm nào?", o: ["Workflow không dùng LLM", "Workflow đi theo đường viết sẵn trong code; agent để LLM tự điều khiển quy trình và cách dùng tool", "Agent luôn rẻ hơn workflow", "Workflow chỉ chạy trên đám mây"], a: 1, e: "Cả hai đều là hệ thống agentic; khác ở chỗ ai quyết định bước tiếp theo: code viết sẵn hay chính mô hình." },
 { q: "“Mỗi tối nén thư mục đồ án và chép lên Drive” thuộc nấc nào?", o: ["Agent", "Workflow có AI", "Script (quy tắc cố định, không cần AI)", "Một bước AI"], a: 2, e: "Quy tắc hoàn toàn rõ ràng, không cần mô hình ngôn ngữ." },
 { q: "Nguyên tắc chọn mức tự động hoá được nhấn mạnh trong bài là gì?", o: ["Luôn dùng agent cho linh hoạt", "Chọn nấc thấp nhất làm được việc, chỉ thêm phức tạp khi nó thật sự tốt hơn", "Dùng framework lớn nhất có thể", "Tránh hoàn toàn LLM"], a: 1, e: "Hệ thống thành công thường dùng mẫu đơn giản, ghép được; phức tạp hơn nghĩa là tốn hơn và khó kiểm soát hơn." },
 { q: "Ba thành phần cốt lõi của một agent trong khoá này là gì?", o: ["Giao diện, cơ sở dữ liệu, máy chủ", "LLM, công cụ (tool) và vòng lặp tự quyết bước tiếp theo", "Prompt, ví dụ, đáp án", "Python, JavaScript, SQL"], a: 1, e: "Mô hình gọi tool, xem kết quả, rồi quyết định làm gì tiếp, lặp đến khi xong." }
],
1: [
 { q: "Việc mất 5 phút, làm 2 lần/tuần. Xây tự động hoá hết 4 giờ, mỗi tuần bảo trì và kiểm tra 2 phút. Bao lâu thì hoà vốn?", o: ["Khoảng 3 tuần", "Khoảng 30 tuần", "Ngay lập tức", "Không bao giờ"], a: 1, e: "Mỗi tuần lợi 10 − 2 = 8 phút; 240 phút / 8 ≈ 30 tuần." },
 { q: "Khoản nào hay bị quên khi tính lợi ích tự động hoá?", o: ["Thời gian chạy của máy", "Bảo trì khi nguồn dữ liệu đổi và thời gian kiểm tra kết quả", "Tiền điện", "Số dòng code"], a: 1, e: "Script hỏng âm thầm khi trang web hay API đổi; bước có AI vẫn cần người đọc lại." },
 { q: "Bạn muốn tự động hoá việc giải bài tập lập trình hằng tuần của môn học. Câu hỏi nào trong 6 câu cảnh báo rõ nhất?", o: ["Việc có lặp lại không?", "Bạn có cần giữ kỹ năng làm việc này không?", "Dữ liệu đã số hoá chưa?", "Có quy tắc rõ không?"], a: 1, e: "Bài tập là để học; giao hết cho máy thì mất chính kỹ năng mình cần." },
 { q: "Cách “tự động hoá một phần” nào an toàn cho việc trả lời email?", o: ["Cho agent tự gửi mọi thư", "Agent soạn nháp, người đọc rồi mới bấm gửi", "Tắt hết thông báo", "Xoá email cũ cho gọn"], a: 1, e: "Máy làm phần soạn tốn công, người giữ quyết định ở bước không đảo ngược (gửi)." }
],
2: [
 { q: "Phần nào của brief giúp agent biết khi nào đã làm xong?", o: ["Bối cảnh", "Điều kiện “xong” đo được", "Cách báo cáo", "Tên công cụ"], a: 1, e: "Ví dụ: đủ 10 dòng, mỗi dòng có link nguồn, test chạy không lỗi." },
 { q: "Vì sao nên ghi rõ “không được làm gì” (không xoá, không gửi…)?", o: ["Để brief dài hơn", "Agent có thể chọn cách làm bạn không ngờ; ranh giới giảm rủi ro", "Vì agent không biết xoá", "Không cần thiết"], a: 1, e: "Agent tự chọn hành động; giới hạn phạm vi là cách rẻ nhất để tránh sự cố." },
 { q: "Phần “điểm dừng hỏi lại” nên có những trường hợp nào?", o: ["Mỗi lần mở file", "Trước khi gửi, xoá, trả tiền, sửa ngoài phạm vi, hoặc khi không chắc", "Không bao giờ hỏi", "Chỉ khi hết token"], a: 1, e: "Hỏi ở hành động không đảo ngược hoặc mơ hồ; đừng bắt hỏi mọi thứ kẻo bạn quen bấm đồng ý." },
 { q: "Việc lặp lại nhiều lần trong một dự án thì nên đặt bối cảnh cố định ở đâu?", o: ["Gõ lại mỗi lần", "Trong file hướng dẫn dự án (như CLAUDE.md)", "Trong tên file", "Không cần bối cảnh"], a: 1, e: "Agent đọc file hướng dẫn mỗi lần làm việc, bạn không phải lặp lại." }
],
3: [
 { q: "“Khi có người nộp Google Form đăng ký, gửi email xác nhận cho họ” dùng trigger nào?", o: ["Theo lịch", "Sự kiện: form được gửi", "Bấm tay", "Webhook từ GitHub"], a: 1, e: "Trigger là sự kiện nộp form; xử lý ngay khi có người gửi." },
 { q: "Giới hạn nào của Google Apps Script cần nhớ với tài khoản Gmail thường?", o: ["Không có giới hạn", "Mỗi lần chạy tối đa 6 phút; tổng thời gian chạy trigger 90 phút/ngày", "Chỉ chạy 1 lần/tháng", "Chỉ dùng được Python"], a: 1, e: "Đó là hạn mức trên trang quotas của Google (có thể thay đổi)." },
 { q: "Phát biểu nào về n8n Community Edition là đúng?", o: ["Là dịch vụ đám mây trả phí", "Tự cài miễn phí, không giới hạn lượt chạy, giấy phép fair-code (không phải mã nguồn mở theo OSI)", "Chỉ chạy trên Windows", "Không có node AI"], a: 1, e: "Bạn tự lo máy chủ; một số tính năng doanh nghiệp cần trả phí." },
 { q: "Vì sao tự động hoá đầu tiên nên gửi kết quả cho chính bạn?", o: ["Vì Apps Script chỉ gửi được cho chủ tài khoản", "Sai thì vô hại, và bạn thấy ngay kết quả để chỉnh", "Vì nhanh hơn", "Vì miễn phí hơn"], a: 1, e: "Kết quả đi tới bạn trước; khi đã tin cậy mới mở rộng sang người khác." }
],
4: [
 { q: "Script “idempotent” nghĩa là gì?", o: ["Chạy nhanh", "Chạy lại nhiều lần không tạo kết quả trùng hay sai", "Không cần Internet", "Không có lỗi"], a: 1, e: "Ví dụ: ghi nhớ ID đã lưu nên lần chạy sau chỉ thêm bài mới." },
 { q: "Dòng cron “0 7 * * 1” chạy khi nào?", o: ["7 phút mỗi giờ", "7:00 sáng mỗi thứ Hai", "Ngày 7 mỗi tháng", "Mỗi 7 giây"], a: 1, e: "Các trường: phút, giờ, ngày, tháng, thứ (1 = thứ Hai)." },
 { q: "Nên đặt API key ở đâu?", o: ["Viết thẳng trong code để tiện", "Biến môi trường hoặc file .env nằm trong .gitignore", "Trong tên file", "Gửi kèm trong prompt"], a: 1, e: "Code hay bị chia sẻ, đẩy lên GitHub; khoá lộ ra là bị lạm dụng." },
 { q: "Cờ --dry-run hữu ích nhất cho loại script nào?", o: ["Script chỉ đọc dữ liệu", "Script xoá, di chuyển file hoặc gửi tin", "Script in “Hello”", "Mọi script đều như nhau"], a: 1, e: "In ra việc sẽ làm để kiểm tra trước khi làm thật với hành động khó đảo ngược." }
],
5: [
 { q: "Khi mô hình muốn dùng tool, API trả về gì?", o: ["Kết quả của tool", "stop_reason là tool_use cùng khối tool_use (tên + tham số)", "Một lỗi", "File Python"], a: 1, e: "Mô hình chỉ yêu cầu; code của bạn chạy tool rồi gửi tool_result." },
 { q: "Ai thực sự chạy tool (đọc file, gọi web) trong vòng lặp tool use phía client?", o: ["Mô hình trên máy chủ AI", "Code của bạn", "Trình duyệt", "Không ai cả"], a: 1, e: "Đó là chỗ bạn đặt kiểm tra quyền, xin xác nhận, ghi log." },
 { q: "Vì sao luôn nên giới hạn số vòng (ví dụ range(8))?", o: ["Để code ngắn", "Tránh lặp vô hạn và chi phí tăng không kiểm soát", "Vì API bắt buộc", "Để chạy nhanh hơn mỗi vòng"], a: 1, e: "Agent có thể kẹt gọi đi gọi lại; mỗi vòng lại gửi toàn bộ lịch sử." },
 { q: "Tool chạy lỗi thì nên làm gì?", o: ["Dừng chương trình, không báo mô hình", "Gửi tool_result có is_error kèm thông báo lỗi rõ để mô hình xử lý tiếp", "Bịa ra kết quả", "Xoá lịch sử"], a: 1, e: "Mô hình có thể thử cách khác hoặc báo cho người dùng." }
],
6: [
 { q: "Anthropic kể gì về việc xây agent cho SWE-bench?", o: ["Họ không dùng tool", "Họ dành nhiều thời gian tối ưu tool hơn tối ưu prompt", "Họ chỉ dùng một tool", "Họ không viết mô tả tool"], a: 1, e: "Giao diện agent – công cụ quan trọng ngang (hoặc hơn) prompt." },
 { q: "Định nghĩa tool nào tốt hơn?", o: ["search(q): tìm", "tim_paper_arxiv(tu_khoa, tu_nam): tìm paper trên arXiv từ năm tu_nam, trả về tối đa 10 bài (tiêu đề, năm, link)", "do(x)", "tool1(a, b, c, d, e)"], a: 1, e: "Tên rõ, tham số có nghĩa, mô tả nói rõ kết quả và giới hạn." },
 { q: "Thông báo lỗi nào giúp agent tự sửa được?", o: ["Error 42", "Không tìm thấy file bao_cao.md. Các file có trong thư mục: bao-cao.md, ghi-chu.md", "Có lỗi xảy ra", "null"], a: 1, e: "Lỗi kèm gợi ý cụ thể giúp mô hình thử lại đúng." },
 { q: "Vì sao nên tách tool đọc, ghi và xoá?", o: ["Cho nhiều tool hơn", "Để cấp quyền và yêu cầu xác nhận riêng cho thao tác nguy hiểm", "Vì mô hình không hiểu tool lớn", "Không có lý do"], a: 1, e: "Có thể cho đọc thoải mái nhưng xoá thì phải duyệt." }
],
7: [
 { q: "MCP giải quyết vấn đề gì?", o: ["Làm mô hình thông minh hơn", "Chuẩn chung để ứng dụng AI kết nối tool và dữ liệu, viết một lần dùng nhiều nơi", "Thay thế Python", "Nén dữ liệu"], a: 1, e: "Thay vì mỗi app tự viết kết nối riêng cho từng dịch vụ." },
 { q: "Một MCP server có thể cung cấp những gì?", o: ["Chỉ giao diện", "Tools, resources và prompts", "Chỉ mô hình", "Chỉ mật khẩu"], a: 1, e: "Tool để hành động, resource để đọc dữ liệu, prompt là mẫu dùng lại." },
 { q: "Với MCP Python SDK v2, dòng import nào đúng?", o: ["from mcp.server.fastmcp import FastMCP", "from mcp.server import MCPServer", "import fastmcp_v2", "from anthropic import MCP"], a: 1, e: "FastMCP đã đổi tên thành MCPServer; ví dụ cũ trên mạng vẫn dùng tên cũ." },
 { q: "Trong server ví dụ, đoạn kiểm tra GOC not in p.parents dùng để làm gì?", o: ["Tăng tốc", "Chặn đường dẫn kiểu ../../ thoát khỏi thư mục được phép", "Đếm file", "Nén file"], a: 1, e: "Giới hạn phạm vi là lớp bảo vệ quan trọng vì tham số do mô hình điền." }
],
8: [
 { q: "Phân loại email đến rồi xử lý mỗi loại theo cách riêng là mẫu nào?", o: ["Nối chuỗi", "Định tuyến (routing)", "Đánh giá – sửa", "Song song"], a: 1, e: "Bước đầu phân loại, sau đó rẽ nhánh." },
 { q: "Dịch abstract, rồi một LLM khác chấm thuật ngữ và góp ý, lặp đến khi đạt là mẫu nào?", o: ["Định tuyến", "Đánh giá – sửa (evaluator-optimizer)", "Điều phối – thợ", "Nối chuỗi"], a: 1, e: "Hợp khi có tiêu chí chấm rõ và sửa lặp lại thật sự cải thiện." },
 { q: "Khi nào nên dùng điều phối – thợ thay vì song song?", o: ["Khi số phần việc đã biết trước", "Khi không biết trước cần chia thành mấy phần; LLM điều phối chia việc động", "Khi chỉ có một bước", "Không bao giờ"], a: 1, e: "Song song chia việc cố định; điều phối – thợ chia theo tình huống." },
 { q: "Khi nào đáng dùng agent tự do thay cho workflow?", o: ["Luôn luôn", "Khi không viết trước được các bước và số bước phụ thuộc kết quả từng bước", "Khi muốn rẻ hơn", "Khi việc rất đơn giản"], a: 1, e: "Đổi lại, agent tốn hơn và cần giới hạn, kiểm thử kỹ hơn." }
],
9: [
 { q: "Bước nào nên làm trước khi cho coding agent sửa code?", o: ["Cho sửa ngay cho nhanh", "Yêu cầu đọc, giải thích phần liên quan và nêu kế hoạch để bạn duyệt", "Xoá test cũ", "Đổi tên dự án"], a: 1, e: "Khám phá – lên kế hoạch – làm từng phần giúp bạn kiểm soát." },
 { q: "Vì sao nên commit thường xuyên khi làm với coding agent?", o: ["Cho lịch sử đẹp", "Mỗi bước tốt là điểm để quay lại nếu bước sau hỏng", "Vì agent bắt buộc", "Để tiết kiệm token"], a: 1, e: "Git là “nút hoàn tác” an toàn nhất." },
 { q: "Mức “tự làm hết” phù hợp nhất ở đâu?", o: ["Trên máy chính có khoá API và dữ liệu cá nhân", "Trong sandbox (máy ảo, container) có test tốt, không có dữ liệu nhạy cảm", "Trên server sản phẩm", "Ở mọi nơi"], a: 1, e: "Giới hạn thiệt hại nếu agent làm sai hoặc bị lừa." },
 { q: "Agent đưa ra diff bạn không hiểu một đoạn. Nên làm gì?", o: ["Chấp nhận vì agent giỏi hơn", "Hỏi lại cho tới khi hiểu, hoặc yêu cầu viết đơn giản hơn", "Xoá cả file", "Tắt máy"], a: 1, e: "Bạn chịu trách nhiệm cho code trong đồ án của mình." }
],
10: [
 { q: "Prompt injection gián tiếp xảy ra khi nào?", o: ["Khi người dùng gõ sai chính tả", "Khi chỉ dẫn độc nằm trong dữ liệu agent đọc (email, web, PDF) và mô hình làm theo", "Khi mạng chậm", "Khi API hết hạn"], a: 1, e: "Mô hình không phân biệt chắc chắn lệnh của bạn với chữ trong dữ liệu." },
 { q: "“Bộ ba nguy hiểm” (lethal trifecta) gồm gì?", o: ["CPU, RAM, ổ cứng", "Dữ liệu riêng tư + nội dung không tin cậy + khả năng giao tiếp ra ngoài", "Email, lịch, danh bạ", "Python, API, MCP"], a: 1, e: "Đủ ba thì kẻ xấu có thể lừa agent lấy dữ liệu rồi gửi đi." },
 { q: "Theo “Agents Rule of Two”, agent đọc email lạ, đọc được hộp thư và tự gửi thư được thì nên làm gì?", o: ["Không sao", "Bỏ bớt một khả năng hoặc bắt buộc người duyệt trước khi gửi", "Dùng model lớn hơn", "Viết prompt dặn “đừng bị lừa”"], a: 1, e: "Có đủ cả A, B, C; prompt dặn dò không phải là biện pháp đáng tin." },
 { q: "Biện pháp nào trực tiếp chống “quyền hạn quá mức”?", o: ["Dùng font đẹp", "Cấp quyền tối thiểu: chỉ thư mục cần, token chỉ đọc, tài khoản riêng", "Tăng max_tokens", "Bật chế độ tối"], a: 1, e: "Agent không có quyền thì cũng không thể làm sai với quyền đó." }
],
11: [
 { q: "Một bộ ca thử tốt nên có gì?", o: ["Chỉ ca dễ", "10–20 ví dụ thật, có ca khó và ca bẫy, kèm kết quả mong muốn", "Một ví dụ duy nhất", "Ví dụ do AI tự bịa hết"], a: 1, e: "Chạy lại sau mỗi lần sửa để biết sửa có làm hỏng chỗ khác không." },
 { q: "Mỗi vòng thêm khoảng k token. Tăng số vòng từ 10 lên 20 thì tổng token xấp xỉ…", o: ["Không đổi", "Gấp đôi", "Gần gấp bốn", "Giảm một nửa"], a: 2, e: "Tổng ≈ k × N²/2 vì mỗi vòng gửi lại toàn bộ lịch sử." },
 { q: "Tác vụ hằng tuần không chạy suốt 2 tuần mà không ai biết. Thiếu gì?", o: ["Model lớn hơn", "Cảnh báo khi “im lặng quá lâu” và log", "Nhiều tool hơn", "Prompt dài hơn"], a: 1, e: "Không chạy cũng là một kiểu lỗi cần được báo." },
 { q: "Cách giảm chi phí nào hợp lý?", o: ["Trả nguyên trang HTML cho mô hình", "Kết quả tool ngắn gọn; model nhỏ cho bước đơn giản; workflow khi bước đã biết", "Bỏ giới hạn số vòng", "Gửi lại mọi thứ hai lần"], a: 1, e: "Ít token mỗi vòng và ít vòng là hai đòn bẩy lớn nhất." }
],
12: [
 { q: "Trợ lý theo dõi paper (lấy → lọc → tóm tắt → gửi cho mình) thuộc mẫu nào?", o: ["Agent tự do", "Workflow nối chuỗi", "Định tuyến", "Không có AI"], a: 1, e: "Các bước đã biết trước, chỉ một bước dùng LLM." },
 { q: "Vì sao trợ lý này tương đối an toàn dù đọc nội dung web?", o: ["Vì arXiv luôn đúng", "Không đụng dữ liệu riêng và chỉ gửi kết quả cho chính bạn, nên thiếu hai trong bộ ba nguy hiểm", "Vì chạy bằng Python", "Vì chạy vào thứ Hai"], a: 1, e: "Có A (web) nhưng không có B và C ra người lạ." },
 { q: "Yêu cầu mô hình trả JSON có khoá cố định (tom_tat, lien_quan…) giúp gì?", o: ["Đẹp hơn", "Code xử lý tiếp dễ dàng, kiểm tra được từng trường", "Rẻ hơn gấp mười", "Không giúp gì"], a: 1, e: "Đầu ra có cấu trúc thì lọc theo điểm, ghi bảng, kiểm thử đều dễ." },
 { q: "Bước “ca thử 10 paper đã biết” nhằm kiểm tra điều gì?", o: ["Tốc độ mạng", "Điểm liên quan mô hình chấm có khớp với đánh giá của bạn không", "Số trang của paper", "Giấy phép arXiv"], a: 1, e: "Nếu lệch nhiều, chỉnh mô tả đề tài hoặc ngưỡng trước khi tin vào báo cáo." }
]
};

/* ---------- Bộ thiết kế workflow ----------
   cờ: u = đầu vào không tin cậy, p = dữ liệu riêng tư, c = thay đổi / gửi ra ngoài, d = khó đảo ngược, ai = có LLM, self = chỉ tới chính mình */
const FTRIG = {
  lich: ["⏰", "Theo lịch", "Chạy vào giờ cố định (mỗi sáng, mỗi thứ Hai…)"],
  file: ["📁", "Có file mới", "Khi xuất hiện file trong một thư mục"],
  email: ["📧", "Có email mới", "Khi nhận email (có thể lọc theo người gửi, nhãn)"],
  form: ["📝", "Form được gửi", "Khi ai đó nộp Google Form / form web"],
  web: ["🔗", "Webhook", "Khi một dịch vụ khác gọi tới (GitHub, thanh toán…)"],
  tay: ["👆", "Bấm tay", "Chạy khi bạn chủ động bấm"]
};
const FSTEP = {
  lay_web: { i: "🌐", t: "Lấy dữ liệu từ web / API", g: "Lấy", f: "u", py: "ds = requests.get(URL, timeout=30).json()  # hoặc feedparser / BeautifulSoup" },
  doc_file: { i: "📂", t: "Đọc file của mình", g: "Lấy", f: "p", py: "ds = [str(p) for p in Path(THU_MUC).glob('*')]" },
  doc_mail: { i: "📨", t: "Đọc email", g: "Lấy", f: "pu", py: "ds = doc_hop_thu(nhan='[nhãn]')  # Gmail API / IMAP" },
  doc_sheet: { i: "📊", t: "Đọc bảng tính", g: "Lấy", f: "p", py: "ds = pd.read_csv(FILE_CSV).to_dict('records')  # hoặc gspread cho Google Sheets" },
  loc: { i: "🔎", t: "Lọc theo quy tắc", g: "Xử lý", f: "", py: "ds = [x for x in ds if khop_tu_khoa(x)]" },
  bo_trung: { i: "♻️", t: "Bỏ mục đã xử lý", g: "Xử lý", f: "", py: "ds = [x for x in ds if x['id'] not in da_xu_ly()]" },
  llm_tom: { i: "📝", t: "AI tóm tắt", g: "AI", f: "a", py: "for x in ds:\n        x['tom_tat'] = goi_llm(PROMPT_TOM_TAT, x)" },
  llm_loai: { i: "🏷️", t: "AI phân loại / chấm điểm", g: "AI", f: "a", py: "for x in ds:\n        x.update(goi_llm_json(PROMPT_PHAN_LOAI, x))  # trả JSON có khoá cố định" },
  llm_trich: { i: "🧾", t: "AI trích xuất thông tin", g: "AI", f: "a", py: "for x in ds:\n        x.update(goi_llm_json(PROMPT_TRICH_XUAT, x))" },
  agent: { i: "🧭", t: "Agent tự làm nhiều bước", g: "AI", f: "a", py: "ds = chay_agent(MUC_TIEU, tools=TOOLS, max_vong=8)  # xem Bài 6" },
  neu: { i: "🔀", t: "Điều kiện nếu… thì…", g: "Xử lý", f: "", py: "if not ds:\n        log.info('Không có gì mới')\n        return" },
  duyet: { i: "🙋", t: "Chờ người duyệt", g: "Kiểm soát", f: "", py: "if not nguoi_duyet(ds):  # in bản nháp / gửi cho mình rồi chờ xác nhận\n        return" },
  ghi_bang: { i: "🗂️", t: "Ghi vào bảng / CSV", g: "Kết quả", f: "w", py: "pd.DataFrame(ds).to_csv(FILE_CSV, mode='a', header=not Path(FILE_CSV).exists(), index=False)" },
  ghi_file: { i: "📄", t: "Tạo hoặc sửa file", g: "Kết quả", f: "w", py: "Path(FILE_BAO_CAO).write_text(tao_bao_cao(ds), encoding='utf-8')" },
  di_chuyen: { i: "🚚", t: "Di chuyển / đổi tên file", g: "Kết quả", f: "w", py: "for src, dst in ke_hoach(ds):\n        shutil.move(src, dst)" },
  xoa: { i: "🗑️", t: "Xoá dữ liệu", g: "Kết quả", f: "wd", py: "for p in ds:\n        Path(p).unlink()  # cân nhắc chuyển vào thùng rác thay vì xoá" },
  gui_minh: { i: "🔔", t: "Gửi thông báo cho mình", g: "Kết quả", f: "s", py: "gui_email(TOI, 'Báo cáo tự động', tao_bao_cao(ds))  # hoặc bot Telegram của riêng bạn" },
  gui_nguoi: { i: "📤", t: "Gửi cho người khác", g: "Kết quả", f: "cd", py: "for x in ds:\n        gui_email(x['email'], x['tieu_de'], x['noi_dung'])" },
  dang: { i: "📢", t: "Đăng công khai", g: "Kết quả", f: "cd", py: "dang_bai(tao_bao_cao(ds))  # mạng xã hội, website, kênh chung" }
};
const FPRESET = [
  { name: "Theo dõi paper arXiv", goal: "Mỗi thứ Hai nhận báo cáo paper mới về đề tài, có tóm tắt tiếng Việt và điểm liên quan", trig: "lich", freq: "Thứ Hai 7:00", steps: ["lay_web", "bo_trung", "loc", "neu", "llm_loai", "llm_tom", "ghi_bang", "gui_minh"] },
  { name: "Nhắc deadline", goal: "Mỗi sáng nhận email liệt kê việc còn ≤ 3 ngày tới hạn", trig: "lich", freq: "Mỗi ngày 7:00", steps: ["doc_sheet", "loc", "neu", "gui_minh"] },
  { name: "Dọn thư mục Tải về", goal: "Mỗi tối Chủ nhật xếp file trong Downloads vào thư mục theo loại và tháng", trig: "lich", freq: "Chủ nhật 21:00", steps: ["doc_file", "loc", "ghi_file", "duyet", "di_chuyen", "gui_minh"] },
  { name: "Theo dõi giá sản phẩm", goal: "Mỗi ngày lấy giá vài sản phẩm, báo khi giảm hơn 10%", trig: "lich", freq: "Mỗi ngày 9:00", steps: ["lay_web", "llm_trich", "ghi_bang", "neu", "gui_minh"] },
  { name: "Trả lời email hỏi bài", goal: "Email mới có nhãn Hỏi bài: AI soạn nháp trả lời, mình duyệt rồi gửi", trig: "email", freq: "", steps: ["doc_mail", "llm_loai", "llm_tom", "duyet", "gui_nguoi"] }
];

/* ---------- Bảng kiểm an toàn & quyền ----------
   nhóm A = đầu vào không tin cậy, B = dữ liệu / hệ thống nhạy cảm, C = thay đổi trạng thái / giao tiếp ra ngoài, K = biện pháp kiểm soát */
const SAFEQ = [
  ["A", "a1", "Đọc trang web hoặc kết quả tìm kiếm"],
  ["A", "a2", "Đọc email / tin nhắn từ người lạ"],
  ["A", "a3", "Đọc file do người khác gửi hoặc tải từ mạng (PDF, docx…)"],
  ["A", "a4", "Đọc issue, bình luận, nội dung công khai mà ai cũng viết được"],
  ["A", "a5", "Dùng MCP server, plugin, skill của bên thứ ba"],
  ["B", "b1", "Đọc file cá nhân (tài liệu, ảnh, đồ án)"],
  ["B", "b2", "Đọc hộp thư, lịch, danh bạ"],
  ["B", "b3", "Truy cập tài khoản (Drive, GitHub, mạng xã hội…)"],
  ["B", "b4", "Thấy được mật khẩu, API key, token"],
  ["B", "b5", "Xử lý dữ liệu của người khác (học sinh, khách hàng, người tham gia khảo sát)"],
  ["C", "c1", "Gửi email / tin nhắn"],
  ["C", "c2", "Đăng hoặc chia sẻ công khai"],
  ["C", "c3", "Tạo hoặc sửa file"],
  ["C", "c4", "Xoá hoặc ghi đè dữ liệu"],
  ["C", "c5", "Chạy lệnh terminal / code"],
  ["C", "c6", "Gọi URL bất kỳ (kể cả hiển thị ảnh từ link)"],
  ["C", "c7", "Thanh toán, mua hàng, giao dịch"],
  ["K", "k1", "Người duyệt trước mọi hành động khó đảo ngược (gửi, xoá, đăng, trả tiền)"],
  ["K", "k2", "Quyền tối thiểu: chỉ thư mục / tài khoản / token cần thiết, ưu tiên chỉ đọc"],
  ["K", "k3", "Agent không nhìn thấy bí mật (tool tự đọc khoá từ biến môi trường)"],
  ["K", "k4", "Giới hạn đường ra: danh sách trắng domain, không tự hiển thị ảnh từ URL lạ"],
  ["K", "k5", "Có đường lui: sao lưu, thùng rác, git"],
  ["K", "k6", "Ghi log mọi lời gọi tool và xem lại"],
  ["K", "k7", "Chạy cách ly: máy ảo, container hoặc thư mục riêng"],
  ["K", "k8", "Giới hạn số vòng, thời gian, chi phí mỗi lần chạy"],
  ["K", "k9", "Có bộ ca thử, kể cả ca chứa nội dung độc"]
];
const SAFEFIX = {
  k1: "Thêm bước người duyệt trước khi gửi, xoá, đăng hoặc trả tiền. Người duyệt phải được xem đúng nội dung và người nhận.",
  k2: "Thu hẹp quyền: thư mục riêng, token chỉ đọc, tài khoản email riêng cho bot nếu cần gửi.",
  k3: "Đưa khoá API ra khỏi những gì agent đọc được; tool tự lấy khoá từ biến môi trường.",
  k4: "Chặn đường rò dữ liệu: chỉ cho truy cập các domain cần thiết.",
  k5: "Bật sao lưu hoặc dùng git trước khi cho agent sửa / xoá; ưu tiên chuyển vào thùng rác thay vì xoá hẳn.",
  k6: "Ghi log tên tool, tham số, kết quả rút gọn; xem lại sau vài lần chạy đầu.",
  k7: "Cho agent chạy trong môi trường cách ly để giới hạn thiệt hại.",
  k8: "Đặt số vòng tối đa và ngân sách mỗi lần chạy.",
  k9: "Viết vài ca thử chứa chỉ dẫn độc (email giả, trang web có câu lệnh ẩn) để xem agent phản ứng ra sao."
};

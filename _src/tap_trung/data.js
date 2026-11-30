/* ===== Dữ liệu khoá "Tập trung giữa tiếng ồn" ===== */
const QUIZ = {
0: [
 { q: "Ba thành phần của sự chú ý được nhắc trong bài là gì?", o: ["Nghe, nhìn, nói", "Chọn lọc, duy trì, kiểm soát (kéo về)", "Sáng, chiều, tối", "Nhanh, chậm, vừa"], a: 1, e: "Chọn cái cần chú ý, giữ đủ lâu, và kéo về khi bị trôi đi." },
 { q: "Nghiên cứu của Killingsworth & Gilbert (2010) cho thấy điều gì?", o: ["Người ta chỉ tập trung được 8 giây", "Khoảng 47% thời gian thức, tâm trí nghĩ về điều khác với việc đang làm", "Tâm trí lang thang làm người ta vui hơn", "Thiền giúp tập trung 100%"], a: 1, e: "46,9% thời gian, và lúc tâm trí lang thang người ta thường kém vui hơn." },
 { q: "Con số “con người tập trung 8 giây, kém cá vàng” đến từ đâu?", o: ["Một thí nghiệm của Microsoft trên 2.000 người", "Một trang thống kê thương mại được trích trong báo cáo, không phải nghiên cứu của Microsoft", "Một nghiên cứu trên cá vàng ở Harvard", "Tổ chức Y tế Thế giới"], a: 1, e: "Báo cáo ghi nguồn “Statistic Brain”; không có thí nghiệm nào đứng sau con số này." },
 { q: "Theo bài, người tập trung tốt là người…", o: ["Không bao giờ bị trôi suy nghĩ", "Phát hiện mình bị trôi sớm hơn và quay về nhanh hơn", "Chỉ học ở nơi im lặng tuyệt đối", "Uống nhiều cà phê"], a: 1, e: "Trôi đi là bình thường; mỗi lần nhận ra và quay về là một lần tập." }
],
1: [
 { q: "Khi ai đó gọi tên bạn trong quán ồn và bạn tự quay đầu lại, mạng chú ý nào đang hoạt động?", o: ["Mạng định hướng (orienting)", "Mạng mặc định", "Mạng điều hành", "Không mạng nào"], a: 0, e: "Định hướng chú ý về một âm thanh/vị trí, thường tự động." },
 { q: "Mạng chế độ mặc định (default mode network) hoạt động mạnh khi…", o: ["Bạn đang giải toán khó", "Bạn không tập trung vào việc bên ngoài: nghĩ về bản thân, quá khứ, tương lai", "Bạn đang ngủ sâu", "Bạn đang vận động mạnh"], a: 1, e: "Nó không xấu, chỉ là chiếm sóng khi bạn cần làm việc khác." },
 { q: "Mô hình chữ U ngược (Yerkes–Dodson) gợi ý gì?", o: ["Càng hưng phấn càng làm tốt", "Hiệu suất tốt nhất ở mức hưng phấn vừa phải", "Hưng phấn không liên quan đến hiệu suất", "Càng buồn ngủ càng làm tốt"], a: 1, e: "Quá thấp thì lơ mơ, quá cao thì căng thẳng." },
 { q: "Bạn đang lo lắng vì hạn chót sát nút, quán lại ồn. Nên làm gì trước?", o: ["Bật nhạc thật to cho hưng phấn", "Giảm kích thích: chỗ yên hơn, thở chậm, chia việc nhỏ", "Uống thêm nước tăng lực", "Mở thêm vài tab để làm song song"], a: 1, e: "Khi hưng phấn đã cao, thêm kích thích chỉ làm tệ đi." }
],
2: [
 { q: "Theo các nghiên cứu sau Miller, ví dụ tổng hợp của Cowan (2001), trí nhớ làm việc giữ chắc khoảng bao nhiêu “cụm”?", o: ["1", "3–5", "15–20", "Không giới hạn"], a: 1, e: "Con số 7 ± 2 nổi tiếng nhưng ước lượng hiện nay thấp hơn: khoảng 3–5 cụm." },
 { q: "Lavie và cộng sự (2004) thấy khi trí nhớ làm việc đang bị chất đầy thì…", o: ["Người ta ít bị phân tâm hơn", "Người ta dễ bị phân tâm hơn", "Không có gì thay đổi", "Người ta nhớ lâu hơn"], a: 1, e: "Phần kiểm soát không còn đủ sức để gạt nhiễu." },
 { q: "Cách nào giúp giảm tải cho trí nhớ làm việc?", o: ["Giữ cả danh sách việc trong đầu", "Viết nháp các bước trung gian ra giấy", "Mở thêm tab “để đó đọc sau”", "Nghe podcast trong khi giải bài"], a: 1, e: "Đưa thông tin ra ngoài đầu để não dành sức cho việc chính." },
 { q: "Việc nào nên dành cho chỗ yên tĩnh nhất?", o: ["Định dạng lại tài liệu", "Giải toán nhiều bước, viết luận, debug", "Sắp xếp file", "Nhập liệu theo mẫu"], a: 1, e: "Việc bắt bạn giữ nhiều thứ trong đầu nhạy nhất với tiếng ồn." }
],
3: [
 { q: "“Hiệu ứng âm thanh không liên quan” (irrelevant sound effect) là gì?", o: ["Âm thanh to làm điếc tai", "Tiếng nói mà ta cố bỏ qua vẫn làm giảm khả năng nhớ theo thứ tự", "Nhạc giúp nhớ tốt hơn", "Âm thanh chỉ ảnh hưởng khi ta hiểu nghĩa"], a: 1, e: "Xảy ra cả khi tiếng nói nhỏ và là tiếng nước ngoài không hiểu." },
 { q: "Theo hiệu ứng thay đổi trạng thái (changing-state), âm nào gây phân tâm nhiều hơn?", o: ["Một âm lặp lại y hệt", "Chuỗi âm thay đổi liên tục", "Yên lặng", "Tiếng quạt đều"], a: 1, e: "Não tự động dõi theo các thay đổi trong âm thanh." },
 { q: "Theo nghiên cứu về văn phòng mở (chỉ số STI), điều quan trọng nhất cần giảm là…", o: ["Độ to tuyệt đối của mọi âm", "Độ rõ lời của tiếng nói xung quanh", "Số người trong phòng", "Tiếng điều hoà"], a: 1, e: "Chỉ cần nghe ra một phần lời là đã bị ảnh hưởng gần như nhiều nhất." },
 { q: "Tiếng chuông điện thoại bất ngờ trong lớp gây ra kiểu xao nhãng nào?", o: ["Giật chú ý (attention capture)", "Va chạm âm thầm (interference)", "Không gây xao nhãng", "Chỉ ảnh hưởng tới người có điện thoại"], a: 0, e: "Âm bất ngờ, khác hẳn nền kéo chú ý đi và bạn biết rõ mình bị kéo." }
],
4: [
 { q: "Theo tổng hợp của Szalma & Hancock (2011), yếu tố nào quyết định nhiều nhất mức ảnh hưởng của tiếng ồn?", o: ["Chỉ có số dB", "Ồn liên tục hay ngắt quãng, loại tiếng ồn, loại việc", "Màu sắc căn phòng", "Giới tính người làm bài"], a: 1, e: "Hỏi “bao nhiêu dB” là chưa đủ." },
 { q: "Perham & Currie (2014) thấy nhạc có lời ảnh hưởng thế nào tới đọc hiểu?", o: ["Tốt hơn yên lặng nếu là bài mình thích", "Làm điểm đọc hiểu thấp hơn, kể cả khi là bài mình thích", "Không ảnh hưởng", "Chỉ ảnh hưởng tới người không thích nhạc"], a: 1, e: "Nhạc không lời hoặc yên lặng cho kết quả tốt hơn." },
 { q: "Mehta và cộng sự (2012) thấy mức ồn khoảng 70 dB (so với 50 dB)…", o: ["Giúp làm tốt hơn các bài sáng tạo", "Giúp học thuộc tốt hơn", "Làm hỏng mọi loại việc", "Không có tác dụng gì"], a: 0, e: "Còn 85 dB thì làm tệ đi. Đó là lý do quán cà phê hợp brainstorm hơn học thuộc." },
 { q: "Tổng hợp năm 2024 về tiếng ồn trắng/hồng kết luận gì?", o: ["Giúp mọi người tập trung tốt hơn nhiều", "Lợi ích nhỏ cho người có ADHD/nhiều triệu chứng ADHD; ở người không có ADHD lại hơi tiêu cực", "Gây hại cho người có ADHD", "Chưa từng được nghiên cứu"], a: 1, e: "Bằng chứng phòng thí nghiệm, chưa phải phương pháp điều trị." }
],
5: [
 { q: "Theo lý thuyết tải của Lavie, tải tri giác cao (nhiều chi tiết phải xử lý) thường…", o: ["Làm tăng phân tâm", "Làm giảm phân tâm vì nhiễu khó lọt vào", "Không ảnh hưởng", "Làm buồn ngủ"], a: 1, e: "Bộ xử lý tri giác bị dùng hết cho việc chính." },
 { q: "Còn tải nhận thức cao (phải giữ nhiều thứ trong đầu) thì…", o: ["Làm tăng phân tâm", "Làm giảm phân tâm", "Không liên quan", "Làm tăng trí nhớ"], a: 0, e: "Phần kiểm soát yếu đi nên nhiễu dễ chen vào." },
 { q: "Vì sao bài học nói nên dùng lý thuyết tải như một “giả thuyết để thử”?", o: ["Vì nó quá mới", "Vì một số nghiên cứu lặp lại không cho kết quả như dự đoán", "Vì nó chỉ đúng với trẻ em", "Vì nó đã bị cấm"], a: 1, e: "Ví dụ loạt 6 thí nghiệm của Snowden & Gray không tái lập được hiệu ứng." },
 { q: "Chiến thuật nào áp dụng đúng ý tưởng “làm việc dày hơn khi ồn”?", o: ["Đọc lướt thật nhanh", "Đọc kèm bút: gạch chân, ghi câu hỏi, tóm tắt mỗi đoạn", "Vừa đọc vừa nghe nhạc có lời", "Chờ đến khi hết ồn"], a: 1, e: "Tăng lượng thông tin cần xử lý trực tiếp từ việc chính." }
],
6: [
 { q: "Thứ tự đúng của thứ bậc kiểm soát tiếng ồn là…", o: ["Thích nghi → che → chặn → tránh → loại bỏ", "Loại bỏ → tránh → chặn → che → thích nghi", "Che → loại bỏ → thích nghi", "Chỉ cần thích nghi"], a: 1, e: "Bắt đầu từ cách rẻ và hiệu quả nhất: bớt tiếng ồn từ nguồn." },
 { q: "Tai nghe chống ồn chủ động (ANC) chặn tốt nhất loại âm nào?", o: ["Tiếng nói và âm cao", "Âm trầm và đều như động cơ, quạt, máy lạnh", "Tiếng chuông", "Mọi âm như nhau"], a: 1, e: "Với tiếng nói nên kết hợp ANC với một âm nền nhỏ." },
 { q: "Thí nghiệm của Glass & Singer (1972) cho thấy điều gì về “nút tắt tiếng ồn”?", o: ["Phải bấm nút mới có tác dụng", "Biết mình có thể tắt tiếng ồn giúp giảm hậu quả, kể cả khi không bấm", "Nút làm tăng căng thẳng", "Không có tác dụng"], a: 1, e: "Cảm giác kiểm soát giúp giảm căng thẳng." },
 { q: "Khi nào nên dùng bậc “thích nghi” (luyện chịu nhiễu)?", o: ["Ngay từ đầu, thay cho mọi cách khác", "Khi đã làm hết sức ở các bậc trên hoặc không kiểm soát được môi trường", "Không bao giờ", "Chỉ khi ở nhà"], a: 1, e: "Ví dụ phòng thi, văn phòng mở, ký túc xá." }
],
7: [
 { q: "Mục tiêu của việc dùng âm nền để “che” là…", o: ["Át hết mọi âm thanh xung quanh", "Làm lời nói xung quanh bớt rõ", "Làm mình buồn ngủ", "Tăng độ to của môi trường"], a: 1, e: "Giảm độ rõ lời là đủ; không cần át hết." },
 { q: "Theo WHO, người lớn nghe an toàn ở mức trung bình 80 dB tối đa khoảng…", o: ["4 giờ mỗi tuần", "40 giờ mỗi tuần", "40 giờ mỗi ngày", "Không giới hạn"], a: 1, e: "Ở 90 dB, thời gian an toàn giảm còn khoảng 4 giờ mỗi tuần." },
 { q: "Bạn phải tăng âm nền tới mức không nghe được người bên cạnh gọi. Nên làm gì?", o: ["Tăng thêm cho chắc", "Đổi chỗ, dùng ANC hoặc nút tai thay vì tăng tiếp", "Giữ nguyên cả ngày", "Đổi sang nhạc có lời"], a: 1, e: "Môi trường quá ồn; vặn to hơn sẽ hại tai." },
 { q: "Dấu hiệu nào cho thấy bạn đã nghe quá mức?", o: ["Thấy dễ chịu", "Ù tai, tai “đặc” lại sau khi tháo tai nghe", "Muốn uống nước", "Muốn đi ngủ"], a: 1, e: "Nghỉ ngay và giảm âm lượng lần sau." }
],
8: [
 { q: "Stothart và cộng sự (2015) thấy điều gì khi người làm bài nhận thông báo điện thoại mà không cầm máy?", o: ["Không ảnh hưởng gì", "Mắc lỗi nhiều hơn rõ rệt, tương đương khi dùng điện thoại", "Làm bài tốt hơn", "Chỉ ảnh hưởng khi là cuộc gọi"], a: 1, e: "Thông báo kích hoạt suy nghĩ không liên quan." },
 { q: "Kết quả “brain drain” (điện thoại tắt nằm trên bàn làm giảm trí nhớ làm việc) hiện nay được đánh giá thế nào?", o: ["Đã được xác nhận nhiều lần", "Các nghiên cứu lặp lại, kể cả bản lặp lại trực tiếp, không tìm thấy hiệu ứng", "Chỉ đúng với iPhone", "Chưa ai kiểm tra lại"], a: 1, e: "Bằng chứng hiện khá yếu; lý do nên để máy xa là để tránh thói quen với tay kiểm tra." },
 { q: "Theo nhóm Gloria Mark, khoảng bao nhiêu lần chuyển việc là do chính người đó tự ngắt?", o: ["Gần như không có", "Khoảng một nửa", "Tất cả", "Khoảng 5%"], a: 1, e: "Thói quen kiểm tra vẫn chạy khi thông báo đã tắt." },
 { q: "Thiết lập nào hợp lý nhất cho một phiên tập trung?", o: ["Điện thoại trên bàn, bật âm thông báo để không lỡ tin", "Bật chế độ Tập trung, để máy ngoài tầm với, tắt thông báo chat trên máy tính", "Cầm điện thoại trên tay", "Tắt máy tính, dùng điện thoại để học"], a: 1, e: "Loại bỏ cả thông báo lẫn việc với tay theo thói quen." }
],
9: [
 { q: "Ở quán cà phê, chỗ ngồi nào hợp lý hơn?", o: ["Ngay cạnh quầy pha chế và loa", "Xa quầy và loa, quay lưng về phía đông người", "Giữa lối đi", "Cạnh cửa ra vào"], a: 1, e: "Tránh nguồn âm ngắt quãng và tiếng nói rõ lời." },
 { q: "Loại việc nào phù hợp nhất với quán cà phê hơi ồn?", o: ["Học thuộc định nghĩa", "Brainstorm, phác thảo ý tưởng", "Đọc tài liệu khó", "Giải đề toán nhiều bước"], a: 1, e: "Ồn vừa có thể giúp việc sáng tạo." },
 { q: "Mẹo “hai danh sách” là gì?", o: ["Danh sách việc làm và việc không làm", "Danh sách việc cần yên và việc làm được ở chỗ ồn", "Danh sách bạn bè và kẻ thù", "Danh sách sáng và tối"], a: 1, e: "Bị kẹt ở chỗ ồn vẫn có việc phù hợp để làm." },
 { q: "Chuẩn bị cho phòng thi có tiếng ồn nhẹ, nên…", o: ["Chỉ ôn trong phòng kín tuyệt đối yên lặng", "Ôn vài buổi cuối ở môi trường hơi ồn giống phòng thi và luyện quay về nhanh", "Đeo tai nghe phát nhạc trong phòng thi", "Không cần chuẩn bị gì"], a: 1, e: "Kèm câu neo để kéo chú ý về đề bài." }
],
10: [
 { q: "Khi xen kẽ hai nhiệm vụ, lượt vừa chuyển nhiệm vụ thường…", o: ["Nhanh hơn và chính xác hơn", "Chậm hơn và sai nhiều hơn", "Không khác gì", "Chỉ chậm hơn ở trẻ em"], a: 1, e: "Đó là chi phí chuyển việc (switch cost)." },
 { q: "“Cặn chú ý” (Leroy, 2009) là gì?", o: ["Phần suy nghĩ còn bám lại ở việc trước khi chuyển sang việc mới", "Bụi trên bàn học", "Thông báo chưa đọc", "Sự mệt mỏi cuối ngày"], a: 0, e: "Việc trước càng dở dang, cặn càng nhiều." },
 { q: "Tổng hợp năm 2017 về “người hay đa nhiệm thì lọc nhiễu kém” cho thấy…", o: ["Mối liên hệ rất mạnh", "Mối liên hệ yếu, không còn ý nghĩa sau khi hiệu chỉnh thiên lệch", "Người đa nhiệm lọc nhiễu tốt hơn", "Chưa có nghiên cứu nào"], a: 1, e: "Nhưng ngay lúc đa nhiệm thì bạn chắc chắn làm mỗi việc kém hơn." },
 { q: "Trường hợp nào đa nhiệm không có vấn đề?", o: ["Vừa nghe giảng vừa làm bài môn khác", "Gấp quần áo khi nghe podcast", "Viết báo cáo khi chat với nhóm", "Đọc tài liệu khi xem phim"], a: 1, e: "Một việc gần như tự động thì không tranh tài nguyên suy nghĩ." }
],
11: [
 { q: "Các nghiên cứu so sánh Pomodoro và nghỉ tự quyết trên sinh viên cho thấy…", o: ["Pomodoro giúp hoàn thành gấp đôi việc", "Không có khác biệt rõ về lượng việc hoàn thành", "Nghỉ tự quyết luôn tệ hơn", "Không nên nghỉ"], a: 1, e: "Không có lịch thần kỳ; quan trọng là có nghỉ và nghỉ đúng cách." },
 { q: "Hoạt động nào là “nghỉ hồi sức” thật sự?", o: ["Lướt video ngắn", "Đứng dậy đi lại, nhìn ra xa, uống nước", "Đọc tin tức gây lo lắng", "Mở email công việc khác"], a: 1, e: "Rời màn hình, vận động nhẹ." },
 { q: "Ai nên bắt đầu với 25/5 (Pomodoro)?", o: ["Người hay trì hoãn, hay quên nghỉ, mới tập", "Chỉ người đã rất giỏi tập trung", "Không ai", "Chỉ học sinh tiểu học"], a: 0, e: "Khi thấy chuông cắt ngang lúc đang “vào”, có thể nâng lên khối dài hơn." },
 { q: "Mẹo để giờ nghỉ 5 phút không thành 25 phút là…", o: ["Không nghỉ nữa", "Đặt hẹn giờ cả cho giờ nghỉ", "Nghỉ bằng điện thoại", "Nghỉ ngay tại bàn"], a: 1, e: "Đơn giản nhưng hiệu quả." }
],
12: [
 { q: "Kế hoạch “Nếu… thì…” (implementation intention) có dạng nào?", o: ["“Mình sẽ cố gắng hơn.”", "“Nếu ăn tối xong, thì mình mở đề số 3 và làm câu 1.”", "“Mình muốn đạt điểm cao.”", "“Mai mình sẽ học.”"], a: 1, e: "Gắn hành động cụ thể với tình huống cụ thể." },
 { q: "Tổng hợp của Gollwitzer & Sheeran (2006) cho thấy hiệu quả của kế hoạch Nếu… thì… ở mức…", o: ["Không có hiệu quả", "Trung bình đến lớn (d ≈ 0,65)", "Rất nhỏ", "Chỉ có tác dụng với trẻ em"], a: 1, e: "Với điều kiện mục tiêu là thứ bạn thật sự muốn." },
 { q: "“Bãi đỗ ý nghĩ” dùng để làm gì?", o: ["Ghi một dòng cho ý nghĩ không liên quan rồi quay về việc chính", "Làm ngay mọi việc vừa nghĩ ra", "Cố quên mọi ý nghĩ", "Nhắn tin cho bạn bè"], a: 0, e: "Xử lý cả danh sách vào cuối khối." },
 { q: "Bước đầu tiên tốt cho việc “viết báo cáo” là…", o: ["Viết xong cả báo cáo", "Mở file, gõ tiêu đề và 3 ý chính", "Đợi có cảm hứng", "Đọc thêm 10 tài liệu"], a: 1, e: "Bước đủ nhỏ thì sự kháng cự giảm." }
],
13: [
 { q: "Con số “23 phút” hay được trích từ nhóm Gloria Mark thực ra là…", o: ["Thời gian não cần để tập trung lại", "Thời gian trung bình cho đến khi quay lại việc bị ngắt", "Độ dài một khối Pomodoro", "Thời gian ngủ trưa lý tưởng"], a: 1, e: "Thường là sau khi đã làm thêm vài việc khác." },
 { q: "Khi bị gọi giữa chừng, việc nên làm trước khi rời đi là…", o: ["Đóng mọi thứ ngay", "Ghi một dòng: đang làm gì, bước tiếp theo là gì", "Không cần làm gì", "Lưu file với tên mới"], a: 1, e: "Kế hoạch “sẵn sàng quay lại” giúp giảm cặn chú ý (Leroy & Glomb, 2018)." },
 { q: "Lúc nào dừng việc thì ít tốn kém hơn?", o: ["Giữa một suy luận dài", "Ở điểm nghỉ tự nhiên: xong một đoạn, một hàm, một câu hỏi", "Lúc nào cũng như nhau", "Ngay khi vừa bắt đầu"], a: 1, e: "Nếu không gấp, xin thêm vài phút để tới điểm nghỉ." },
 { q: "Cách nào giúp giảm số lần bị người khác gọi?", o: ["Trả lời tin nhắn ngay lập tức", "Giờ “mở cửa” cố định và tín hiệu đang tập trung", "Tắt máy cả ngày không báo ai", "Làm việc ở hành lang"], a: 1, e: "Người khác biết khi nào nên hỏi bạn." }
],
14: [
 { q: "Roediger & Karpicke (2006) thấy cách nào giúp nhớ lâu hơn sau vài ngày?", o: ["Đọc lại nhiều lần", "Tự kiểm tra (gấp sách lại và tự nhớ)", "Gạch chân thật nhiều", "Nghe nhạc khi học"], a: 1, e: "Nhóm đọc lại cảm thấy thuộc hơn, nhưng nhóm tự kiểm tra nhớ lâu hơn." },
 { q: "Dấu hiệu tâm trí vừa trôi khi đọc là…", o: ["Đọc nhanh hơn bình thường", "Tới cuối trang mà không nhớ đoạn vừa rồi nói gì", "Thấy buồn ngủ", "Muốn uống nước"], a: 1, e: "Quay lại đoạn cuối còn nhớ và đọc với một câu hỏi trong đầu." },
 { q: "Khi buộc phải học ở chỗ ồn, nên chọn mục tiêu kiểu nào?", o: ["“Đọc chương 5”", "“Làm 30 thẻ flashcard” hoặc “tóm tắt 4 đoạn”", "“Học 1 tiếng”", "“Cố gắng hết sức”"], a: 1, e: "Mục tiêu có đầu ra cụ thể, đo được." },
 { q: "Vì sao học chủ động giúp chống lại tiếng ồn?", o: ["Vì nó làm tai kém nhạy hơn", "Vì sự chú ý có việc cụ thể để bám vào", "Vì nó nhanh hơn", "Vì không cần đọc"], a: 1, e: "Đọc thụ động dễ bị tiếng ồn đánh bại nhất." }
],
15: [
 { q: "“Quen dần” (habituation) là gì?", o: ["Phản xạ với một âm lặp lại không có ý nghĩa giảm dần", "Tai bị hỏng dần", "Âm thanh to dần", "Thói quen nghe nhạc"], a: 0, e: "Nhưng khi âm thay đổi, phản xạ lại bật lên." },
 { q: "Vì sao tiếng người nói khó quen hơn tiếng quạt?", o: ["Vì to hơn", "Vì nó luôn thay đổi", "Vì nó ở gần hơn", "Vì nó không có tần số"], a: 1, e: "Mỗi thay đổi lại kích hoạt phản xạ định hướng." },
 { q: "Quy tắc lên cấp trong Phòng luyện là gì?", o: ["Làm 1 lượt là lên cấp", "Một lượt đạt ≥ 90% mức nền của bài đó", "Phải đạt 100 điểm", "Tự chọn bất kỳ"], a: 1, e: "Mức nền lấy từ các lượt yên lặng gần nhất." },
 { q: "Tổng quan của Simons và cộng sự (2016) về luyện trí não kết luận gì?", o: ["Luyện não giúp mọi mặt cuộc sống", "Người tập giỏi lên ở chính bài đã tập; ít bằng chứng cho việc giỏi lên ở việc khác hẳn", "Luyện não không có tác dụng gì", "Chỉ có tác dụng với người già"], a: 1, e: "Vì vậy cần luyện kèm việc thật và thay đổi môi trường." }
],
16: [
 { q: "Trong SART, bạn bấm khi nào?", o: ["Chỉ khi thấy số 3", "Với mọi số trừ số 3", "Khi số lớn hơn 5", "Không bấm gì"], a: 1, e: "Bài đo chú ý duy trì và kiềm chế phản ứng theo quán tính." },
 { q: "Bài nào nhạy nhất với tiếng người nói?", o: ["Flanker", "Nhớ dãy số theo thứ tự", "Không bài nào", "Tất cả như nhau"], a: 1, e: "Đúng với hiệu ứng âm thanh không liên quan." },
 { q: "Vì sao nên đo lại cấp 1 định kỳ?", o: ["Vì máy tính hay quên", "Vì bạn khá lên do quen bài, nên mức nền cũng thay đổi", "Vì cấp 1 dễ nhất", "Không cần đo lại"], a: 1, e: "So sánh cấp cao với mức nền gần đây." },
 { q: "Điểm 70% so với mức nền ở một cấp nghĩa là…", o: ["Tiếng ồn cấp đó gần như không ảnh hưởng", "Tiếng ồn cấp đó lấy đi gần một phần ba hiệu suất", "Bạn đã hoàn thành khoá", "Máy đo sai"], a: 1, e: "Nên luyện thêm ở cấp dưới hoặc thay đổi môi trường." }
],
17: [
 { q: "Tuần 1 của lộ trình tập trung vào việc gì?", o: ["Luyện cấp 8 ngay", "Đo mức nền và dọn môi trường", "Chỉ đọc lý thuyết", "Nghỉ ngơi"], a: 1, e: "Đo trước, rồi mới tăng dần." },
 { q: "Cách tập nào nên tránh?", o: ["Luyện tăng dần theo cấp", "Bật cấp 8 to hết cỡ cho quen", "Ghi lại loại âm làm mình mất tập trung", "Kết hợp với việc học thật"], a: 1, e: "Hại tai, gây căng thẳng, không tăng kỹ năng." },
 { q: "Lỡ một ngày trong lộ trình thì nên…", o: ["Bắt đầu lại từ đầu", "Làm tiếp ngày sau, đừng bỏ", "Bỏ luôn", "Làm gấp đôi để bù"], a: 1, e: "Đều đặn quan trọng hơn hoàn hảo." },
 { q: "Thước đo tiến bộ quan trọng nhất là gì?", o: ["Điểm số cao nhất trong Phòng luyện", "Làm được việc ở chỗ ồn mà trước đây không làm được", "Số giờ ngồi trước máy", "Số bài học đã đọc"], a: 1, e: "Thay đổi trong đời thật mới là mục tiêu." }
],
18: [
 { q: "Theo Lim & Dinges (2010), thiếu ngủ ngắn hạn ảnh hưởng lớn nhất tới…", o: ["Suy luận phức tạp", "Những lần “mất sóng” trong các bài chú ý đơn giản", "Chiều cao", "Khả năng nói ngoại ngữ"], a: 1, e: "Bạn không “ngu đi” ngay mà trôi đi từng lúc." },
 { q: "Người lớn được khuyến nghị ngủ bao nhiêu mỗi đêm?", o: ["Ít nhất 7 giờ, đều đặn", "4–5 giờ là đủ", "12 giờ", "Tuỳ thích, cuối tuần ngủ bù"], a: 0, e: "Ngủ bù cuối tuần không bù hết được." },
 { q: "Thời gian bán thải trung bình của caffeine khoảng bao lâu?", o: ["15 phút", "Khoảng 5 giờ (rất khác nhau giữa người)", "2 ngày", "1 tuần"], a: 1, e: "Nên tránh caffeine trong vài giờ trước khi ngủ." },
 { q: "Giấc ngủ trưa hợp lý là…", o: ["10–20 phút đầu giờ chiều", "3 tiếng lúc 5 giờ chiều", "Không bao giờ ngủ trưa", "Ngủ đến khi tự dậy"], a: 0, e: "Ngắn giúp tỉnh táo mà ít bị ngái ngủ." }
],
19: [
 { q: "Theo Chang và cộng sự (2012), một buổi vận động ảnh hưởng tới kết quả nhận thức thế nào?", o: ["Tích cực nhưng nhỏ", "Rất lớn", "Tiêu cực", "Không có"], a: 0, e: "Tổng hợp năm 2025 ước tính mức nhỏ đến trung bình." },
 { q: "Hoạt động nào tốt cho giờ nghỉ giữa hai khối học?", o: ["Đi bộ nhanh 10 phút", "Lướt mạng xã hội", "Chơi game 1 tiếng", "Ngủ 2 tiếng"], a: 0, e: "Rẻ, ít rủi ro, giúp tỉnh táo." },
 { q: "Nghiên cứu văn phòng ở Phần Lan thấy điều kiện nào làm giảm kết quả bài trí nhớ làm việc?", o: ["Mát mẻ và yên tĩnh", "Nóng + tiếng nói rõ lời + thiếu thông gió", "Có cây xanh", "Có cửa sổ"], a: 1, e: "Môi trường tổng thể đều quan trọng." },
 { q: "Vì sao vận động giúp với sự tập trung theo mô hình chữ U ngược?", o: ["Vì nó luôn làm tăng hưng phấn lên tối đa", "Vì nó giúp “đặt lại” mức hưng phấn về vùng vừa phải", "Vì nó làm buồn ngủ", "Không liên quan"], a: 1, e: "Khi đang lơ mơ, vận động nhẹ đẩy bạn lên." }
],
20: [
 { q: "Bài tập chánh niệm kiểu tập trung về bản chất là…", o: ["Không nghĩ gì cả", "Chú ý → nhận ra mình trôi → nhẹ nhàng quay về, lặp lại", "Ngủ có chủ đích", "Nghe nhạc thư giãn"], a: 1, e: "Đúng kỹ năng cần khi có tiếng ồn." },
 { q: "Các phân tích gộp cho thấy chánh niệm ảnh hưởng tới nhận thức ở mức…", o: ["Rất lớn, như phép màu", "Nhỏ đến trung bình, khiêm tốn", "Âm tính", "Chưa có nghiên cứu"], a: 1, e: "Với người lớn khoẻ mạnh, lợi ích lên chú ý là hạn chế." },
 { q: "Trong bài tập nghe tiếng ồn có chủ đích, khi nhận ra một âm bạn nên…", o: ["Phân tích xem ai gây ra", "Gọi tên thầm một từ rồi để nó đi", "Đứng dậy tìm nguồn âm", "Bật nhạc át đi"], a: 1, e: "Nhận biết, không bình luận thêm." },
 { q: "Bài tập này thay đổi quan hệ với tiếng ồn ra sao?", o: ["Biến nó thành kẻ thù", "Từ “kẻ thù phải chống lại” thành “thứ đang diễn ra mà mình nhận biết được”", "Làm tai nhạy hơn", "Không thay đổi gì"], a: 1, e: "Giảm phần bực bội đi kèm tiếng ồn." }
],
21: [
 { q: "Theo lý thuyết kiểm soát chú ý, lo âu…", o: ["Làm tăng khả năng tập trung", "Làm yếu khả năng điều khiển chú ý và chiếm chỗ trong trí nhớ làm việc", "Không ảnh hưởng", "Chỉ ảnh hưởng tới giấc ngủ"], a: 1, e: "Nên ta dễ bị tiếng ồn kéo đi hơn khi lo lắng." },
 { q: "Ramirez & Beilock (2011) thấy viết ra lo lắng trước bài kiểm tra quan trọng thì…", o: ["Làm bài tệ hơn", "Làm bài tốt hơn", "Không khác gì", "Làm bài chậm hơn"], a: 1, e: "Viết ra giúp dỡ bớt lo âu khỏi trí nhớ làm việc." },
 { q: "Diễn giải nào giúp quay về việc tốt hơn?", o: ["“Họ cố tình làm phiền mình.”", "“Đây là một lượt tập quay về.”", "“Hôm nay hỏng rồi.”", "“Ồn thế này thì không thể học được.”"], a: 1, e: "Giảm cơn bực, tăng cảm giác kiểm soát." },
 { q: "Phản ứng rất mạnh với âm cụ thể như tiếng nhai, ảnh hưởng nhiều đến cuộc sống thì nên…", o: ["Cố chịu đựng mãi", "Tìm gặp chuyên gia; có những cách hỗ trợ", "Tránh mọi người", "Nghe nhạc thật to cả ngày"], a: 1, e: "Hiện tượng này gọi là misophonia." }
],
22: [
 { q: "Khi nào nên gặp chuyên gia để đánh giá ADHD?", o: ["Khi đôi lúc bị phân tâm", "Khi khó khăn có từ nhỏ, ở nhiều môi trường và ảnh hưởng rõ đến cuộc sống", "Khi làm một bài test trên mạng", "Không bao giờ cần"], a: 1, e: "Các vấn đề như thiếu ngủ, lo âu cũng có thể gây triệu chứng tương tự." },
 { q: "“Đưa thời gian ra ngoài đầu” nghĩa là…", o: ["Không quan tâm thời gian", "Dùng đồng hồ đếm ngược nhìn thấy được, ghi thời gian thực để hiệu chỉnh ước lượng", "Làm việc ban đêm", "Đặt nhiều báo thức"], a: 1, e: "Giúp cảm nhận thời gian rõ hơn." },
 { q: "“Body doubling” là gì và bằng chứng ra sao?", o: ["Một loại thuốc; đã được chứng minh", "Làm việc cạnh người khác; chủ yếu là kinh nghiệm cộng đồng, nghiên cứu còn ít", "Tập thể hình đôi; không liên quan", "Một ứng dụng điện thoại"], a: 1, e: "Chi phí thấp nên đáng thử." },
 { q: "Các mẹo trong bài có thay thế được điều trị ADHD không?", o: ["Có, hoàn toàn", "Không; chúng là bổ sung, điều trị là việc của bác sĩ và chuyên gia", "Chỉ thay thế được thuốc", "Chỉ cần tiếng ồn trắng là đủ"], a: 1, e: "Và chúng vẫn hữu ích với người không có ADHD." }
],
23: [
 { q: "Nguyên tắc đầu tiên trong năm nguyên tắc mang theo là…", o: ["Ý chí trước, môi trường sau", "Môi trường trước, ý chí sau", "Luyện cấp 8 mỗi ngày", "Nghe nhạc khi học"], a: 1, e: "Loại bỏ → tránh → chặn → che → thích nghi." },
 { q: "Kẻ thù số một của việc đọc, viết, nhớ là…", o: ["Tiếng quạt đều", "Tiếng người nói rõ lời", "Ánh sáng", "Mùi cà phê"], a: 1, e: "Ồn đều thì dễ quen." },
 { q: "Câu nào là lầm tưởng?", o: ["Thiếu ngủ làm sụt chú ý", "Đa nhiệm giúp làm được nhiều việc hơn khi cả hai việc đều cần suy nghĩ", "Thông báo điện thoại tốn chú ý", "Nhạc có lời làm giảm đọc hiểu"], a: 1, e: "Não chuyển qua lại, mỗi lần chuyển đều có giá." },
 { q: "Nên làm gì sau khi hoàn thành khoá?", o: ["Không cần làm gì nữa", "Đo lại mỗi tháng và cập nhật kế hoạch khi môi trường thay đổi", "Xoá hết tiến độ", "Chỉ luyện cấp 8"], a: 1, e: "Kỹ năng cần được duy trì." }
]
};

/* ---------- Câu đọc to ở cấp 7–8 (giọng máy) ---------- */
const SPEECH = [
 "Chiều nay mình đi siêu thị mua ít rau với trứng nhé.", "Ê, tối qua cậu có xem trận bóng không, hay lắm.", "Anh ơi cho em một ly cà phê sữa đá ít đường.",
 "Thứ hai tuần sau nhóm mình họp lúc chín giờ sáng.", "Cái máy in tầng ba lại hết mực rồi, ai báo giùm với.", "Hôm nay trời nóng quá, chắc chiều sẽ mưa to.",
 "Mẹ dặn nhớ mua thêm nước mắm với đường khi về.", "Bạn ơi chỗ này có ai ngồi chưa vậy?", "Tuần sau mình được nghỉ hai ngày, tính về quê.",
 "File báo cáo mình gửi qua email rồi đó, xem giúp nha.", "Xe buýt số mười tám hôm nay đến trễ gần hai mươi phút.", "Quán này bánh mì ngon mà rẻ, hôm nào ghé thử đi.",
 "Đợt giảm giá này điện thoại mới giảm tới ba triệu.", "Sáng mai bảy giờ có bài kiểm tra mười lăm phút môn hoá.", "Chị ơi tính tiền giúp em bàn số năm với ạ.",
 "Con mèo nhà mình hôm qua leo lên mái nhà không xuống được.", "Cuối tháng này công ty tổ chức đi biển ba ngày hai đêm.", "Cậu có biết mật khẩu wifi ở đây không?",
 "Hôm qua mình đọc được một bài rất hay về du lịch Đà Lạt.", "Tối nay ăn lẩu hay ăn nướng đây mọi người?", "Mình vừa đăng ký học thêm lớp tiếng Anh buổi tối.",
 "Đường Nguyễn Trãi đang sửa nên kẹt xe kinh khủng.", "Ai để quên cái áo khoác màu xanh trên ghế này vậy?", "Ngày mai nhớ mang theo giấy tờ tuỳ thân nhé.",
 "Nghe nói cuối tuần này có phim mới hay lắm.", "Em ơi lấy thêm hai cái ly với một bình trà đá.", "Chuyến bay bị hoãn đến chín giờ tối rồi.",
 "Ông ngoại mình năm nay tám mươi tuổi mà vẫn đi bộ mỗi sáng.", "Cuộc họp chuyển sang phòng số hai nhé mọi người.", "Lúc nãy có người gọi tìm anh đó, để lại số điện thoại rồi."
];

/* ---------- Đoạn đọc hiểu (tự viết) ---------- */
const PASSAGES = [
 { t: "Chợ nổi", p: "Ở miền Tây Nam Bộ, nhiều chợ họp ngay trên sông. Người bán neo thuyền thành từng dãy, người mua chèo xuồng nhỏ len giữa các thuyền. Vì khó rao to giữa tiếng máy nổ, mỗi thuyền treo món hàng mình bán lên một cây sào cao gọi là “cây bẹo”: treo bí đỏ là bán bí, treo khóm là bán khóm. Chợ thường đông nhất từ lúc trời còn tối đến khoảng tám giờ sáng, rồi thưa dần khi nắng lên. Ngoài rau quả, trên sông còn có thuyền bán hủ tiếu, cà phê, bánh ngọt phục vụ ngay cho người đi chợ.",
   q: [["“Cây bẹo” dùng để làm gì?", ["Neo thuyền", "Treo món hàng để báo mình bán gì", "Chèo xuồng", "Che nắng"], 1], ["Chợ đông nhất vào lúc nào?", ["Giữa trưa", "Từ lúc trời còn tối đến khoảng tám giờ sáng", "Chiều tối", "Nửa đêm"], 1], ["Vì sao người bán không rao to?", ["Vì bị cấm", "Vì khó rao giữa tiếng máy nổ", "Vì không có khách", "Vì đã quen khách"], 1]] },
 { t: "Ong mật", p: "Một con ong thợ sống vào mùa hè chỉ khoảng năm đến sáu tuần. Trong những ngày đầu, nó làm việc trong tổ: dọn dẹp, nuôi ấu trùng, xây sáp. Chỉ ở giai đoạn sau, ong thợ mới bay ra ngoài kiếm mật và phấn hoa. Khi tìm được nguồn hoa tốt, nó quay về và thực hiện một điệu múa hình số tám; hướng và độ dài của đoạn thẳng giữa điệu múa cho đồng loại biết hướng và khoảng cách tới nguồn hoa. Nhờ đó cả đàn có thể tập trung vào những nơi nhiều hoa nhất.",
   q: [["Ong thợ mùa hè sống khoảng bao lâu?", ["Năm đến sáu tuần", "Một năm", "Ba ngày", "Năm tháng"], 0], ["Ong thợ làm gì trong những ngày đầu?", ["Bay đi kiếm mật", "Làm việc trong tổ: dọn dẹp, nuôi ấu trùng, xây sáp", "Bảo vệ ong chúa ngoài tổ", "Ngủ đông"], 1], ["Điệu múa hình số tám cho biết điều gì?", ["Tuổi của con ong", "Hướng và khoảng cách tới nguồn hoa", "Thời tiết ngày mai", "Số ong trong tổ"], 1]] },
 { t: "Gạch nung", p: "Gạch đất nung được làm từ đất sét trộn nước, nhào kỹ rồi ép vào khuôn. Gạch mộc sau khi ép phải phơi khô từ vài ngày đến vài tuần, tuỳ thời tiết, vì nếu đem nung khi còn ướt, hơi nước thoát ra quá nhanh sẽ làm gạch nứt. Sau đó gạch được xếp vào lò và nung ở nhiệt độ cao trong nhiều giờ. Màu đỏ quen thuộc của gạch đến từ sắt có trong đất sét; đất ít sắt hơn có thể cho ra gạch màu vàng nhạt.",
   q: [["Vì sao phải phơi khô gạch mộc trước khi nung?", ["Để gạch nặng hơn", "Vì nung khi còn ướt, hơi nước thoát nhanh làm gạch nứt", "Để gạch đổi màu", "Để tiết kiệm lò"], 1], ["Màu đỏ của gạch đến từ đâu?", ["Sơn phủ ngoài", "Sắt có trong đất sét", "Than trong lò", "Nước trộn"], 1], ["Đất ít sắt có thể cho ra gạch màu gì?", ["Đen", "Xanh", "Vàng nhạt", "Tím"], 2]] },
 { t: "Đèn giao thông", p: "Những chiếc đèn tín hiệu giao thông đầu tiên được lắp ở London vào năm 1868, chạy bằng khí đốt và do cảnh sát điều khiển bằng tay. Chỉ hơn một tháng sau, đèn phát nổ và làm người điều khiển bị thương, nên ý tưởng này bị gác lại. Phải đến đầu thế kỷ 20, khi ô tô trở nên phổ biến ở Mỹ, đèn giao thông chạy bằng điện mới xuất hiện và dần được dùng khắp nơi. Ngày nay nhiều nút giao dùng cảm biến để kéo dài đèn xanh cho hướng đang có nhiều xe.",
   q: [["Đèn tín hiệu đầu tiên ở London chạy bằng gì?", ["Điện", "Khí đốt", "Pin mặt trời", "Dầu hoả"], 1], ["Vì sao ý tưởng ban đầu bị gác lại?", ["Vì quá đắt", "Vì đèn phát nổ làm người điều khiển bị thương", "Vì không ai tuân thủ", "Vì thiếu cảnh sát"], 1], ["Cảm biến ở các nút giao ngày nay dùng để làm gì?", ["Đo tốc độ để phạt", "Kéo dài đèn xanh cho hướng nhiều xe", "Chụp ảnh biển số", "Bật đèn đường"], 1]] },
 { t: "Rừng ngập mặn", p: "Rừng ngập mặn mọc ở vùng cửa sông, ven biển, nơi nước mặn và nước ngọt gặp nhau. Cây đước có rễ chống mọc từ thân cắm xuống bùn giúp cây đứng vững trước sóng; cây mắm lại có những rễ thở nhô lên khỏi mặt bùn như những cây bút chì để lấy không khí. Hệ rễ dày đặc làm chậm dòng nước, giữ phù sa lại, nhờ đó bờ biển được bồi đắp. Rừng ngập mặn còn là nơi sinh sản của nhiều loài tôm, cá, cua.",
   q: [["Rễ chống của cây đước giúp gì?", ["Lấy không khí", "Giúp cây đứng vững trước sóng", "Hút nước ngọt", "Thu hút ong"], 1], ["Rễ thở của cây mắm có hình dạng ra sao?", ["Như sợi dây dài", "Nhô lên khỏi bùn như những cây bút chì", "Bò ngang trên cát", "Treo trên cành"], 1], ["Vì sao rừng ngập mặn giúp bồi đắp bờ biển?", ["Vì có nhiều tôm cá", "Vì hệ rễ làm chậm dòng nước, giữ phù sa", "Vì cây cao", "Vì nước ngọt"], 1]] },
 { t: "Xe đạp", p: "Chiếc xe đạp hai bánh đầu tiên, xuất hiện ở Đức đầu thế kỷ 19, không có bàn đạp: người đi phải đẩy chân xuống đất để xe chạy. Vài chục năm sau mới có bàn đạp gắn thẳng vào bánh trước. Để đi nhanh hơn, người ta làm bánh trước ngày càng to, tạo ra loại xe bánh lớn rất dễ ngã. Đến cuối thế kỷ 19, xe đạp “an toàn” với hai bánh bằng nhau và xích truyền động tới bánh sau ra đời, có hình dáng gần giống xe đạp ngày nay.",
   q: [["Chiếc xe đạp đầu tiên chạy bằng cách nào?", ["Có bàn đạp", "Người đi đẩy chân xuống đất", "Có động cơ", "Được ngựa kéo"], 1], ["Vì sao người ta làm bánh trước ngày càng to?", ["Để đẹp hơn", "Để đi nhanh hơn", "Để chở hàng", "Để an toàn"], 1], ["Xe đạp “an toàn” có đặc điểm gì?", ["Bánh trước rất to", "Hai bánh bằng nhau, xích truyền tới bánh sau", "Không có bàn đạp", "Ba bánh"], 1]] },
 { t: "Muối biển", p: "Ở nhiều vùng ven biển nước ta, muối được làm bằng cách phơi nước biển. Diêm dân dẫn nước biển vào các ô ruộng nông, để nắng và gió làm bay hơi dần. Khi nước đậm đặc, muối kết tinh thành hạt trắng dưới đáy ô; người làm muối cào muối thành từng đống rồi gánh vào kho. Nghề này phụ thuộc rất nhiều vào thời tiết: những ngày nắng to, gió nhiều cho nhiều muối, còn một trận mưa bất chợt có thể làm hỏng công sức của cả mấy ngày.",
   q: [["Muối được tạo ra nhờ gì?", ["Đun sôi nước biển", "Nắng và gió làm nước biển bay hơi", "Lọc qua cát", "Đông lạnh"], 1], ["Muối kết tinh ở đâu?", ["Trên mặt nước", "Dưới đáy ô ruộng khi nước đậm đặc", "Trong kho", "Trên cây"], 1], ["Điều gì có thể làm hỏng công sức nhiều ngày?", ["Nắng to", "Một trận mưa bất chợt", "Gió nhiều", "Thuỷ triều thấp"], 1]] },
 { t: "Thư viện", p: "Trong nhiều thư viện, sách được sắp xếp theo hệ thống phân loại thập phân: mỗi lĩnh vực có một dãy số riêng, ví dụ khoa học tự nhiên nằm ở nhóm 500, lịch sử và địa lý ở nhóm 900. Nhờ vậy, những cuốn sách cùng chủ đề luôn đứng cạnh nhau trên kệ, và người đọc đi tìm một cuốn thường phát hiện thêm vài cuốn liên quan bên cạnh. Mã số được dán ở gáy sách để thủ thư cất sách về đúng chỗ sau khi được trả.",
   q: [["Trong hệ thống được mô tả, lịch sử và địa lý nằm ở nhóm nào?", ["500", "900", "100", "300"], 1], ["Lợi ích của việc xếp sách cùng chủ đề cạnh nhau là gì?", ["Kệ đẹp hơn", "Người đọc dễ phát hiện thêm sách liên quan", "Tiết kiệm giấy", "Sách bền hơn"], 1], ["Mã số được dán ở đâu?", ["Bìa trước", "Gáy sách", "Trang cuối", "Trong thẻ thư viện"], 1]] },
 { t: "Mắt mèo", p: "Mèo nhìn trong bóng tối tốt hơn người nhiều. Phía sau võng mạc của mèo có một lớp giống tấm gương nhỏ, phản chiếu ánh sáng đi qua võng mạc thêm một lần nữa, giúp mắt tận dụng được ánh sáng yếu. Đây cũng là lý do mắt mèo phát sáng khi bị chiếu đèn vào ban đêm. Tuy vậy, mèo không thể nhìn trong bóng tối hoàn toàn, và chúng phân biệt màu sắc kém hơn con người.",
   q: [["Lớp phía sau võng mạc của mèo có tác dụng gì?", ["Tạo màu cho mắt", "Phản chiếu ánh sáng qua võng mạc thêm lần nữa", "Bảo vệ mắt khỏi bụi", "Giúp mèo ngủ"], 1], ["Vì sao mắt mèo phát sáng khi bị chiếu đèn ban đêm?", ["Mắt mèo tự phát sáng", "Do lớp phản chiếu phía sau võng mạc", "Do mèo sợ", "Do nước mắt"], 1], ["So với người, mèo phân biệt màu sắc thế nào?", ["Tốt hơn", "Kém hơn", "Như nhau", "Không nhìn được màu nào"], 1]] },
 { t: "Đồng hồ cát", p: "Đồng hồ cát gồm hai bầu thuỷ tinh nối với nhau bằng một cổ hẹp. Cát mịn chảy từ bầu trên xuống bầu dưới với tốc độ khá đều, nên người ta dùng nó để đo một khoảng thời gian cố định. Trên các con tàu ngày xưa, thuỷ thủ dùng đồng hồ cát để chia ca trực và ước tính quãng đường tàu đã đi. Cát dùng trong đồng hồ phải rất khô và đều hạt, vì cát ẩm hoặc lẫn hạt to sẽ chảy không đều hoặc bị tắc.",
   q: [["Vì sao đồng hồ cát đo được thời gian?", ["Vì cát chảy với tốc độ khá đều", "Vì có kim chỉ giờ", "Vì thuỷ tinh đổi màu", "Vì có chuông báo"], 0], ["Thuỷ thủ ngày xưa dùng đồng hồ cát để làm gì?", ["Đo nhiệt độ", "Chia ca trực và ước tính quãng đường", "Đo độ sâu", "Nấu ăn"], 1], ["Vì sao cát phải khô và đều hạt?", ["Để đẹp", "Vì cát ẩm hoặc hạt to sẽ chảy không đều hoặc bị tắc", "Để nhẹ hơn", "Để rẻ hơn"], 1]] }
];

/* ---------- 8 cấp tiếng ồn ---------- */
const LEVELS = [
 { n: 1, ic: "🤫", t: "Yên lặng", d: "Đo mức nền", mix: {} },
 { n: 2, ic: "🌫️", t: "Ồn đều nhỏ", d: "Tiếng hồng đều, nhỏ", mix: { pink: .35 } },
 { n: 3, ic: "☕", t: "Quán cà phê xa", d: "Rì rầm nhiều người, ly tách thưa", mix: { babble: .35, cups: .25 } },
 { n: 4, ic: "🛵", t: "Đường phố", d: "Xe chạy, thỉnh thoảng còi", mix: { traffic: .55, horn: .35 } },
 { n: 5, ic: "🏢", t: "Văn phòng", d: "Rì rầm, bàn phím, thông báo thưa", mix: { babble: .4, keys: .45, notif: .3 } },
 { n: 6, ic: "🍜", t: "Quán đông", d: "Rì rầm lớn, ly tách, thông báo", mix: { babble: .65, cups: .55, notif: .5, traffic: .2 } },
 { n: 7, ic: "🗣️", t: "Có người nói rõ lời", d: "Giọng đọc câu rõ lời giữa nền quán", mix: { babble: .4, cups: .3, speech: .8 } },
 { n: 8, ic: "🌪️", t: "Hỗn hợp tối đa", d: "Giọng đọc, thông báo dày, tiếng động bất ngờ", mix: { babble: .55, keys: .35, notif: .8, speech: .85, bang: .6, horn: .3 } }
];
const SOUNDS = { pink: "🌫️ Tiếng hồng", brown: "🌊 Tiếng nâu", rain: "🌧️ Mưa", babble: "👥 Rì rầm", cups: "☕ Ly tách", traffic: "🛵 Xe cộ", horn: "📯 Còi", keys: "⌨️ Bàn phím", notif: "🔔 Thông báo", speech: "🗣️ Giọng đọc", bang: "💥 Tiếng động bất ngờ" };

/* ---------- 5 bài đo ---------- */
const TESTS = {
 sart: { ic: "🎯", t: "SART", d: "Bấm cho mọi số, trừ số 3", m: "1,5–2 phút", unit: "% lượt đúng" },
 flank: { ic: "➡️", t: "Flanker", d: "Chọn hướng mũi tên ở giữa", m: "1 phút", unit: "câu đúng / phút" },
 sub7: { ic: "➖", t: "Trừ 7", d: "Trừ 7 liên tục, gõ kết quả", m: "1,5 phút", unit: "câu đúng / phút" },
 span: { ic: "🔢", t: "Nhớ dãy số", d: "Gõ lại 7 chữ số đúng thứ tự", m: "~2 phút", unit: "% chữ số đúng vị trí" },
 read: { ic: "📖", t: "Đọc hiểu", d: "2 đoạn ngắn, 6 câu hỏi", m: "~3 phút", unit: "% câu đúng" }
};

/* ---------- Lộ trình 28 ngày: [nhiệm vụ, link] ---------- */
const PLAN = [
 ["Đọc bài 1–2. Làm bài “Bắt quả tang tâm trí” 60 giây.", "#/l/0"],
 ["Đọc bài 3–4. Đo cấp 1: SART + Nhớ dãy số.", "#/lab"],
 ["Đọc bài 5–6. Đo cấp 1: Flanker + Trừ 7 + Đọc hiểu.", "#/lab"],
 ["Đọc bài 7. Kiểm kê tiếng ồn nơi bạn hay học/làm.", "#/l/6"],
 ["Đọc bài 8. Phiên tập trung 25 phút với âm nền bạn thích.", "#/mix"],
 ["Đọc bài 9. Thiết lập chế độ Tập trung trên điện thoại. Đo lại cấp 1 (2 bài bất kỳ).", "#/l/8"],
 ["Đọc bài 10. Viết “hai danh sách” cho ngày mai. Nghỉ ngơi.", "#/l/9"],
 ["Đọc bài 11. Luyện cấp 2: SART + Nhớ dãy số.", "#/lab"],
 ["Đọc bài 12. Phiên tập trung 30 phút với việc học thật.", "#/mix"],
 ["Đọc bài 13. Viết 3 kế hoạch Nếu… thì…. Luyện cấp 2–3.", "#/l/12"],
 ["Dùng bãi đỗ ý nghĩ suốt một buổi học. Luyện cấp 3.", "#/lab"],
 ["Đọc bài 14. Phiên tập trung 40 phút, ghi chỗ dừng mỗi khi bị gọi.", "#/mix"],
 ["Đọc bài 15. Học chủ động: tóm tắt mỗi đoạn một dòng ở chỗ hơi ồn.", "#/l/14"],
 ["Ôn tuần 2: luyện cấp cao nhất đã mở (2 bài).", "#/lab"],
 ["Đọc bài 16–18. Luyện cấp 4.", "#/lab"],
 ["Thử khối 50 phút / nghỉ 10 phút với việc thật.", "#/mix"],
 ["Đọc bài 21. Bài tập nghe tiếng ồn có chủ đích 5 phút. Luyện cấp 4–5.", "#/l/20"],
 ["Luyện cấp 5. Ghi lại: âm nào kéo mình đi nhiều nhất?", "#/lab"],
 ["Đọc bài 19. Kiểm tra giờ ngủ tuần này; chỉnh giờ dậy cố định.", "#/l/18"],
 ["Đọc bài 20. Đi bộ 10 phút giữa hai khối học. Luyện cấp 5–6.", "#/l/19"],
 ["Ôn tuần 3: phiên tập trung ở nơi thật sự ồn (căng tin, quán).", "#/mix"],
 ["Đọc bài 22. Luyện cấp 6–7.", "#/l/21"],
 ["Đọc bài 23. Thử 1 mẹo bạn chưa dùng (đồng hồ nhìn thấy được, học cùng bạn…).", "#/l/22"],
 ["Luyện cấp 7: Nhớ dãy số + Đọc hiểu. So với cấp 1.", "#/lab"],
 ["Phiên tập trung 45 phút với âm che + việc khó nhất tuần này.", "#/mix"],
 ["Đo lại cấp 1 cả 5 bài (mức nền mới).", "#/lab"],
 ["Luyện cấp cao nhất đã mở. Xem biểu đồ tiến độ.", "#/log"],
 ["Đọc bài 24. Viết kế hoạch tập trung cá nhân. 🎉", "#/l/23"]
];

/* ---------- Lầm tưởng / sự thật ---------- */
const MYTHS = [
 ["Con người giờ chỉ tập trung được 8 giây, kém cả cá vàng.", false, "Con số không có nghiên cứu nào đứng sau; sự chú ý phụ thuộc vào việc đang làm và bối cảnh."],
 ["Người giỏi đa nhiệm làm được nhiều việc cùng lúc mà không bị giảm hiệu quả.", false, "Với việc cần suy nghĩ, não chuyển qua lại và mỗi lần chuyển đều có giá."],
 ["Chỉ cần nhận thông báo, chưa cần mở điện thoại, cũng làm tăng lỗi khi làm việc.", true, "Stothart và cộng sự (2015) đo được điều này bằng bài SART."],
 ["Chỉ cần thấy điện thoại (đã tắt) trên bàn là trí nhớ làm việc giảm rõ rệt.", false, "Các nghiên cứu lặp lại hiệu ứng “brain drain” không tìm thấy nó; bằng chứng còn yếu."],
 ["Tiếng người nói mà ta cố bỏ qua vẫn làm giảm khả năng nhớ theo thứ tự, kể cả khi nhỏ.", true, "Đó là hiệu ứng âm thanh không liên quan, lặp lại rất nhiều lần từ 1976."],
 ["Ý chí là một “bình xăng” cạn dần, dùng nhiều buổi sáng thì chiều sẽ hết.", false, "Bản lặp lại nhiều phòng thí nghiệm năm 2016 (Hagger và cộng sự) thấy hiệu ứng “cạn ý chí” gần bằng 0."],
 ["Tiếng ồn trắng giúp mọi người tập trung tốt hơn.", false, "Lợi ích nhỏ thấy ở người có ADHD/nhiều triệu chứng; ở người khác lại hơi tiêu cực."],
 ["Thiếu ngủ làm tăng những lần “mất sóng” trong các bài chú ý đơn giản.", true, "Đây là ảnh hưởng lớn nhất trong tổng hợp của Lim & Dinges (2010)."]
];

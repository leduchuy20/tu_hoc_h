/* ===== Dữ liệu khoá "Nói chuyện cuốn hút" ===== */
const QUIZ = {
0: [
 { q: "“Lời nguyền tri thức” là gì?", o: ["Người biết nhiều thường nói nhiều", "Khi đã biết một điều, ta khó hình dung cảm giác của người chưa biết", "Kiến thức làm người ta kiêu ngạo", "Càng học càng quên"], a: 1, e: "Như người gõ nhịp nghe thấy giai điệu trong đầu, nên tưởng người nghe dễ đoán." },
 { q: "Trong thí nghiệm gõ nhịp bài hát (Newton, 1990), người nghe đoán đúng khoảng bao nhiêu bài?", o: ["50%", "2,5%", "25%", "90%"], a: 1, e: "Người gõ dự đoán khoảng 50%, thực tế chỉ khoảng 3/120 bài." },
 { q: "Con số “7% lời nói – 38% giọng – 55% cơ thể” nên hiểu thế nào?", o: ["Áp dụng cho mọi bài nói", "Chỉ áp dụng cho tình huống hẹp: bày tỏ cảm xúc khi lời và giọng mâu thuẫn", "Nội dung không quan trọng", "Chỉ đúng với tiếng Anh"], a: 1, e: "Các thí nghiệm của Mehrabian rất hẹp; khi giảng bài, nội dung vẫn là cốt lõi." },
 { q: "Ba trụ cột của người nói cuốn hút trong khoá là…", o: ["Giọng hay, đẹp, nói nhiều", "Nội dung rõ, kết nối người nghe, cách nói", "Slide đẹp, nhạc nền, hiệu ứng", "Nói nhanh, nói to, nói dài"], a: 1, e: "Ba trụ cột này đều tập được." }
],
1: [
 { q: "Thứ tự nào dễ hiểu hơn?", o: ["Định nghĩa → ví dụ (nếu còn thời gian)", "Móc câu → bức tranh lớn → ví dụ → khái niệm → kiểm tra hiểu", "Lịch sử khái niệm → định nghĩa → bài tập", "Bài tập → định nghĩa"], a: 1, e: "Ví dụ cụ thể trước, khái niệm sau, và luôn kiểm tra hiểu." },
 { q: "“Bức tranh lớn” nghĩa là…", o: ["Chiếu một bức ảnh to", "Nói trước điều quan trọng nhất trong một câu", "Kể toàn bộ chương trình học", "Vẽ sơ đồ tư duy"], a: 1, e: "Người nghe biết ngay đích đến, nên dễ theo hơn." },
 { q: "“Biển chỉ đường” (signposting) là…", o: ["Câu báo hiệu đang ở phần nào: “Điều thứ hai là…”", "Bảng chỉ đường tới lớp học", "Slide mục lục", "Câu kết luận"], a: 0, e: "Giúp người nghe luôn biết mình đang ở đâu trong bài." },
 { q: "Kiểm tra hiểu tốt nhất là…", o: ["“Các em hiểu chưa?”", "Một câu hỏi buộc người nghe dùng điều vừa học", "Nhắc lại định nghĩa", "Không cần kiểm tra"], a: 1, e: "“Hiểu chưa?” thường chỉ nhận được cái gật đầu." }
],
2: [
 { q: "Vì sao nên đưa ví dụ cụ thể trước khái niệm trừu tượng?", o: ["Cho bài dài hơn", "Não hiểu cái mới bằng cách nối với cái đã biết", "Vì khái niệm không quan trọng", "Để tiết kiệm thời gian"], a: 1, e: "Ví dụ là “móc” để treo khái niệm lên." },
 { q: "“So sánh nào cũng có chỗ gãy” nghĩa là…", o: ["Không nên dùng so sánh", "So sánh chỉ đúng ở vài điểm; nên nói rõ chỗ nó không còn đúng", "So sánh luôn sai", "Chỉ dùng một so sánh"], a: 1, e: "Chỉ ra chỗ gãy giúp người nghe không hiểu sai." },
 { q: "Ví dụ tốt nhất thường đến từ…", o: ["Sách giáo khoa nước ngoài", "Đời sống của chính người nghe", "Lịch sử khoa học", "Từ điển"], a: 1, e: "Game, mạng xã hội, căng tin… với học sinh." },
 { q: "“RAM giống mặt bàn làm việc” gãy ở điểm nào?", o: ["RAM không chứa dữ liệu", "Tắt máy thì RAM mất hết dữ liệu, còn đồ trên bàn vẫn ở đó", "RAM không có dung lượng", "Không gãy ở đâu"], a: 1, e: "Đây là chỗ nên nói rõ khi dùng so sánh này." }
],
3: [
 { q: "Khung kể chuyện 4 nhịp trong khoá là…", o: ["Mở – thân – kết – cảm ơn", "Bối cảnh – xung đột – chuyển biến – bài học", "Ai – cái gì – ở đâu – khi nào", "Vấn đề – giải pháp – lợi ích – giá"], a: 1, e: "Không có xung đột thì không có chuyện." },
 { q: "Câu nào sống động hơn?", o: ["“Một hôm em bị lỗi.”", "“11 giờ đêm, màn hình đỏ chót dòng lỗi, hạn nộp còn 1 tiếng.”", "“Có lỗi xảy ra.”", "“Lỗi là điều bình thường.”"], a: 1, e: "Chi tiết cụ thể, giác quan giúp người nghe hình dung." },
 { q: "Câu chuyện minh hoạ trong giờ học nên dài khoảng…", o: ["10 giây", "30–90 giây", "10 phút", "Cả tiết"], a: 1, e: "Đủ để có xung đột và bài học, không lấn át bài giảng." },
 { q: "Điều KHÔNG nên làm khi kể chuyện để minh hoạ?", o: ["Dùng lời thoại trực tiếp", "Bịa thêm chi tiết như thể là thật", "Kể trải nghiệm thất bại của mình", "Nối câu chuyện với ý chính"], a: 1, e: "Câu chuyện thật, đúng sự thật tạo niềm tin." }
],
4: [
 { q: "Cách thay thế từ đệm (à, ờ…) hiệu quả nhất?", o: ["Nói nhanh hơn", "Im lặng một nhịp ngắn", "Thay bằng “thì là”", "Hắng giọng"], a: 1, e: "Khoảng lặng ngắn nghe tự tin hơn từ đệm." },
 { q: "Nên chậm lại ở đâu?", o: ["Phần kể chuyện quen thuộc", "Ý mới, ý khó, con số", "Lời chào", "Không bao giờ"], a: 1, e: "Cho người nghe thời gian xử lý thông tin khó." },
 { q: "Nhấn vào chữ khác nhau trong cùng một câu sẽ…", o: ["Không thay đổi gì", "Thay đổi điều người nghe hiểu là quan trọng", "Làm câu sai ngữ pháp", "Chỉ có tác dụng với tiếng Anh"], a: 1, e: "Nhấn là cách chỉ cho người nghe chữ nào mang ý chính." },
 { q: "Có vài từ đệm khi nói chuyện thì…", o: ["Rất tệ, phải bỏ hết", "Bình thường; chỉ cần giảm khi chúng dày đặc gây phân tâm", "Tốt, nên dùng nhiều", "Chỉ người kém mới có"], a: 1, e: "Mục tiêu là rõ ràng, không phải nói như robot." }
],
5: [
 { q: "Ánh mắt khi nói trước nhóm nên…", o: ["Nhìn trần nhà cho đỡ run", "Nhìn từng người / khu vực khoảng một câu rồi chuyển", "Chỉ nhìn slide", "Chỉ nhìn một người"], a: 1, e: "Ai cũng cảm thấy bạn đang nói với họ." },
 { q: "Nghiên cứu của Brooks (2014) gợi ý trước khi nói nên…", o: ["Cố bình tĩnh lại", "Nói “Tôi đang hào hứng” để diễn giải lại sự hồi hộp", "Uống nhiều cà phê", "Né tránh"], a: 1, e: "Hồi hộp và hào hứng có biểu hiện cơ thể giống nhau, nên dễ chuyển sang hào hứng hơn là ép bình tĩnh." },
 { q: "Nghiên cứu lặp lại năm 2025 về mẹo “Tôi đang hào hứng” thấy…", o: ["Hiệu quả gấp đôi", "Người nói cảm thấy tốt hơn, nhưng chưa thấy cải thiện rõ ở phần trình bày quan sát được", "Hoàn toàn có hại", "Không ai thay đổi gì"], a: 1, e: "Mẹo nhỏ đáng thử, không thay được chuẩn bị và tập luyện." },
 { q: "Mục tiêu của ngôn ngữ cơ thể là…", o: ["Diễn thật kịch tính", "Không làm người nghe phân tâm và cho họ thấy bạn đang nói với họ", "Đứng yên tuyệt đối", "Bắt chước người nổi tiếng"], a: 1, e: "Tự nhiên và có chủ đích." }
],
6: [
 { q: "Theo nghiên cứu của Mary Budd Rowe, giáo viên thường chờ bao lâu sau khi hỏi?", o: ["Khoảng 1 giây hoặc ít hơn", "10 giây", "30 giây", "1 phút"], a: 0, e: "Rất ngắn, học sinh chưa kịp nghĩ." },
 { q: "Khi thời gian chờ tăng lên khoảng 3 giây trở lên…", o: ["Lớp mất trật tự", "Câu trả lời dài hơn, có lập luận hơn, nhiều học sinh tham gia hơn", "Không có gì thay đổi", "Học sinh ngủ gật"], a: 1, e: "Vài giây im lặng đổi lấy chất lượng câu trả lời." },
 { q: "Nên hỏi theo thứ tự nào?", o: ["Gọi tên rồi mới hỏi", "Hỏi cả lớp, chờ, rồi mới gọi tên", "Hỏi rồi tự trả lời luôn", "Chỉ hỏi học sinh giỏi"], a: 1, e: "Cả lớp đều phải nghĩ vì ai cũng có thể được gọi." },
 { q: "Học sinh trả lời sai, phản hồi tốt là…", o: ["“Sai rồi, bạn khác!”", "“Ý hay, vì sao em nghĩ vậy?” rồi cùng lớp tìm chỗ chưa đúng", "Im lặng bỏ qua", "Cười"], a: 1, e: "Học sinh dám trả lời khi sai không bị chê." }
],
7: [
 { q: "Theo nghiên cứu của Huang và cộng sự (2017), điều gì làm người khác quý bạn hơn trong cuộc trò chuyện?", o: ["Kể nhiều chuyện hài", "Hỏi nhiều câu, đặc biệt là câu hỏi tiếp nối", "Nói về thành tích của mình", "Nói thật nhanh"], a: 1, e: "Câu hỏi tiếp nối cho thấy bạn thật sự lắng nghe." },
 { q: "Câu nào là câu hỏi tiếp nối?", o: ["“Bạn học trường nào?”", "Sau khi bạn kể đi Đà Lạt: “Chỗ nào ở đó làm bạn nhớ nhất?”", "“Thời tiết đẹp nhỉ?”", "“Bạn bao nhiêu tuổi?”"], a: 1, e: "Hỏi sâu vào điều người kia vừa nói." },
 { q: "Nhắc lại ý người kia bằng lời của mình giúp…", o: ["Kéo dài thời gian", "Người kia biết mình được hiểu, và bạn kiểm tra xem mình hiểu đúng chưa", "Làm người kia khó chịu", "Không có tác dụng"], a: 1, e: "Đây là kỹ thuật cốt lõi của lắng nghe chủ động." },
 { q: "“Cướp chuyện” là…", o: ["Đặt câu hỏi tiếp nối", "Chuyển ngay sang kể chuyện của mình khi người kia đang kể", "Im lặng lắng nghe", "Gật đầu"], a: 1, e: "Hãy hỏi thêm ít nhất một câu trước khi kể chuyện của mình." }
],
8: [
 { q: "PREP là viết tắt của…", o: ["Point – Reason – Example – Point", "Plan – Read – Explain – Practice", "Prepare – Rehearse – Execute – Present", "Problem – Result – Effect – Plan"], a: 0, e: "Ý chính – lý do – ví dụ – nhắc lại ý chính." },
 { q: "Khi gặp câu hỏi khó, cách mua thời gian tự nhiên là…", o: ["Giả vờ không nghe", "Nhắc lại câu hỏi hoặc nói “cho mình nghĩ vài giây”", "Trả lời bừa", "Đổi chủ đề"], a: 1, e: "Vừa có thời gian nghĩ, vừa chắc mình hiểu đúng câu hỏi." },
 { q: "Không biết câu trả lời, giáo viên nên…", o: ["Bịa một câu trả lời", "Nói thật là chưa chắc và hẹn kiểm tra rồi trả lời sau", "Mắng học sinh hỏi linh tinh", "Bỏ qua"], a: 1, e: "Trung thực giữ được niềm tin của học sinh." },
 { q: "Quên ý giữa chừng, cách hay là…", o: ["Xin lỗi liên tục", "Tóm lại điều vừa nói để nối mạch", "Dừng bài", "Đọc slide"], a: 1, e: "Tóm lại thường giúp nhớ ra ý tiếp theo." }
],
9: [
 { q: "Lời khuyên quan trọng nhất của khoá để tiến bộ?", o: ["Đọc thêm sách", "Ghi âm và nghe lại", "Xem video người nổi tiếng", "Học thuộc bài mẫu"], a: 1, e: "Nghe lại chính mình là nguồn phản hồi rẻ và chính xác nhất." },
 { q: "Mỗi lần luyện nên tập trung…", o: ["Mọi kỹ năng cùng lúc", "Một kỹ năng", "Không cần mục tiêu", "Chỉ giọng nói"], a: 1, e: "Luyện tập có chủ đích: một điều mỗi lần." },
 { q: "Khi nhờ AI góp ý bài nói, nên yêu cầu…", o: ["Viết lại toàn bộ bài", "Chọn 2 điều quan trọng nhất để sửa lần sau", "Chỉ khen", "Chấm điểm 10"], a: 1, e: "Ít mà trúng thì dễ sửa." },
 { q: "Cách luyện nào hiệu quả hơn?", o: ["1 buổi 60 phút mỗi tháng", "2 phút mỗi ngày trong 30 ngày", "Chỉ tập trước ngày thuyết trình", "Không cần tập"], a: 1, e: "Nhiều lần ngắn, đều đặn tạo thói quen và tiến bộ." }
]
};

/* Ngân hàng đề cho Phòng luyện nói: [khoá, tên, mẹo cấu trúc, [đề…]] */
const TOPICS = {
  giai: ["💡 Giải thích", "Móc câu → ý chính 1 câu → ví dụ → khái niệm → chốt.", ["Internet là gì, giải thích cho bà ngoại 70 tuổi", "Thuật toán là gì, cho học sinh lớp 6", "Vì sao bầu trời có màu xanh", "Biến trong lập trình là gì", "RAM khác ổ cứng ở đâu", "Vì sao cần đặt mật khẩu mạnh", "Mạng xã hội kiếm tiền bằng cách nào", "Trí tuệ nhân tạo học như thế nào", "Vì sao phải ngủ đủ giấc trước khi thi", "Lãi suất là gì, cho một bạn lớp 9", "Vì sao điện thoại chậm dần theo thời gian", "Virus máy tính lây như thế nào"]],
  ke: ["📖 Kể chuyện", "Bối cảnh → xung đột → chuyển biến → bài học.", ["Một lần bạn sai và học được điều gì", "Người thầy / cô ảnh hưởng tới bạn nhiều nhất", "Lần đầu tiên bạn tự làm được một việc khó", "Một chuyến đi đáng nhớ", "Một lần bạn giúp ai đó (hoặc được giúp)", "Lần đầu viết chương trình chạy được", "Một kỷ niệm với bạn thân", "Một quyết định bạn từng phân vân"]],
  y: ["🗣️ Nêu ý kiến (PREP)", "Ý chính → lý do → ví dụ → nhắc lại ý chính.", ["Có nên cho học sinh dùng điện thoại trong lớp?", "Học online hay học trực tiếp tốt hơn?", "AI có làm học sinh lười suy nghĩ không?", "Có nên học ngoại ngữ từ mẫu giáo?", "Bài tập về nhà có cần thiết không?", "Nên đi làm thêm khi còn là sinh viên?", "Đồng phục học sinh: nên hay không?", "Có nên chấm điểm thi đua giữa các lớp?"]],
  giang: ["🧑‍🏫 Giảng thử", "Câu hỏi mở đầu → ví dụ → khái niệm → 1 câu hỏi kiểm tra hiểu.", ["Vòng lặp for, cho học sinh lớp 10", "Câu lệnh if, cho học sinh lớp 10", "Thuật toán tìm kiếm tuần tự", "Phần mềm diệt virus làm gì", "Cách tạo mật khẩu an toàn, cho lớp 6", "Địa chỉ IP là gì", "Bảng tính Excel dùng để làm gì", "Vì sao không nên chia sẻ thông tin cá nhân trên mạng"]],
  ung: ["⚡ Ứng biến", "Nói ngay ý đầu tiên, rồi thêm lý do và ví dụ.", ["Giới thiệu bản thân mà không nhắc tên trường, tên ngành", "Thuyết phục mọi người mua một chiếc bút bi", "Mô tả màu xanh lá cho người chưa từng nhìn thấy", "Nếu được làm hiệu trưởng một ngày, bạn sẽ làm gì?", "Món ăn bạn có thể ăn mỗi ngày", "Một đồ vật trong phòng bạn và câu chuyện của nó", "Điều bạn muốn nói với chính mình 5 năm trước", "Một ứng dụng điện thoại bạn ước có"]]
};

/* Thử thách 30 ngày: [việc, loại phòng luyện (hoặc ""), bài liên quan] */
const CHALLENGE = [
 ["Ghi âm 1 phút tự giới thiệu, nghe lại và đếm số từ đệm. Đây là “bản gốc” để so sánh ở ngày 29.", "ung", 9],
 ["Giải thích “Internet là gì” cho người 70 tuổi trong 60 giây.", "giai", 1],
 ["Nói lại đoạn hôm qua, lần này thay mỗi “à, ờ” bằng một khoảng lặng.", "giai", 4],
 ["Kể một câu chuyện 90 giây theo 4 nhịp: bối cảnh – xung đột – chuyển biến – bài học.", "ke", 3],
 ["Trong một cuộc trò chuyện thật hôm nay, hỏi ít nhất 3 câu tiếp nối.", "", 7],
 ["Đọc to một đoạn văn: đánh dấu / chỗ ngắt ngắn, // chỗ ngắt dài, gạch chân chữ nhấn. Ghi âm.", "", 4],
 ["Tìm 3 so sánh cho khái niệm “thuật toán” và chỉ ra chỗ gãy của từng cái.", "", 2],
 ["Nói 1 phút theo PREP: “Có nên cho học sinh dùng điện thoại trong lớp?”", "y", 8],
 ["Giảng thử 2 phút “vòng lặp for” như đang đứng trước lớp 10. Ghi âm.", "giang", 6],
 ["Xem một video người nói hay bạn thích, ghi lại 3 điều cụ thể họ làm.", "", 0],
 ["Nói cùng một câu với 3 cách nhấn khác nhau, nghe lại xem nghĩa thay đổi ra sao.", "", 4],
 ["Trong một cuộc trò chuyện, nhắc lại ý người kia bằng lời của mình ít nhất 2 lần.", "", 7],
 ["Viết 5 câu hỏi mở cho một chủ đề bạn sắp giảng hoặc sắp thuyết trình.", "", 6],
 ["Ứng biến: bốc đề ngẫu nhiên, nói 60 giây không chuẩn bị.", "ung", 8],
 ["Viết và nói 3 câu “móc câu” 20 giây cho 3 chủ đề khác nhau.", "giai", 1],
 ["Quay video 1 phút, xem lại KHÔNG có tiếng: ánh mắt, tay, tư thế.", "", 5],
 ["Tập thời gian chờ: hỏi một người một câu và đếm thầm đủ 3 giây trước khi nói tiếp.", "", 6],
 ["Giải thích một khái niệm chuyên ngành mà không dùng thuật ngữ chuyên môn nào.", "giai", 2],
 ["Kể lại nội dung một bài báo hoặc video trong 60 giây cho một người bạn.", "ke", 3],
 ["Dán bản ghi một bài nói vào Phân tích bài nói, sửa 2 câu dài nhất rồi nói lại.", "", 9],
 ["Đọc cùng một đoạn ở 2 tốc độ, nghe lại xem tốc độ nào dễ hiểu hơn.", "", 4],
 ["Chuẩn bị một câu chuyện cá nhân 60 giây để mở đầu một bài giảng.", "ke", 3],
 ["Nhờ AI đóng vai học sinh hỏi khó về một chủ đề, trả lời 5 câu.", "", 8],
 ["Trò chuyện 10 phút với một người mới, hỏi ít nhất 3 câu tiếp nối, không cướp chuyện.", "", 7],
 ["Nói 2 phút về một sở thích, có 1 ví dụ cụ thể và 1 con số.", "ke", 2],
 ["Một chủ đề, 3 cách mở đầu và 3 cách kết thúc khác nhau. Chọn cách hay nhất.", "giai", 1],
 ["Nhờ một người bạn nghe bạn nói 2 phút, xin 1 lời khen và 1 góp ý.", "", 9],
 ["Giảng thử 3 phút có 1 câu hỏi kiểm tra hiểu ở giữa và chờ đủ 3 giây.", "giang", 6],
 ["Ghi âm lại phần tự giới thiệu của ngày 1, so sánh hai bản ghi: số từ đệm, độ rõ, sự tự tin.", "ung", 9],
 ["Bài tổng kết: nói 3–5 phút chủ đề tự chọn, ghi âm, phân tích, và tự thưởng cho mình! 🎉", "", 9]
];

/* Từ đệm: rõ ràng (luôn tính) và có thể (chỉ tính khi lặp liền hoặc đứng đầu câu) */
const FILLER_STRONG = ["à", "ờ", "ơ", "ừm", "ừ", "ưm", "hừm", "kiểu như", "kiểu kiểu", "nói chung là", "nói chung", "thực ra là", "đại loại là", "đại loại", "các thứ", "vân vân", "đúng không", "phải không ta", "ok", "okay", "oke", "ý là", "như kiểu"];
const FILLER_WEAK = ["thì", "là", "mà", "cái", "kiểu", "thế", "nhé", "nha"];
const SIGNPOSTS = ["thứ nhất", "thứ hai", "thứ ba", "đầu tiên", "tiếp theo", "sau đó", "cuối cùng", "tóm lại", "nói cách khác", "quay lại", "điều quan trọng", "có ba", "có hai"];
const EXAMPLES = ["ví dụ", "chẳng hạn", "giống như", "tưởng tượng", "như là", "thử nghĩ"];
const STOP = new Set("và của là thì mà có không được cho các những một này đó với để trong khi đã đang sẽ như ra vào lại cũng rất nhiều thì bị từ theo về nên vì nếu tôi mình bạn em anh chị các họ nó chúng ta thế nào gì ai đâu sao nhé nha ạ à ờ ừ cái con người việc rồi còn hay hoặc hơn nhất đều chỉ vẫn làm biết nói thấy muốn phải".split(" "));

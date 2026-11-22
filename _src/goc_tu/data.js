// ===== GLOSSARY: token -> [type, meaning] =====
// type: p = tiền tố, r = gốc từ, s = hậu tố, b = từ tiếng Anh có sẵn, x = chữ đệm/chính tả
const G = {
  // --- tiền tố ---
  "un":["p","không; ngược lại"], "in":["p","không"], "im":["p","không"], "il":["p","không"], "ir":["p","không"],
  "in2":["p","vào trong"], "im2":["p","vào trong"],
  "dis":["p","không; ngược lại; tách ra"], "non":["p","không"], "mis":["p","sai, nhầm"],
  "anti":["p","chống lại"], "counter":["p","đối lại"], "de":["p","gỡ bỏ; xuống; rời"],
  "pre":["p","trước"], "post":["p","sau"], "re":["p","lại, trở lại"], "ex":["p","ra ngoài"],
  "inter":["p","giữa, lẫn nhau"], "sub":["p","dưới"], "super":["p","trên, vượt"], "trans":["p","xuyên qua, chuyển sang"],
  "over":["p","quá mức; bên trên"], "under":["p","dưới; chưa đủ"],
  "uni":["p","một"], "mono":["p","một"], "bi":["p","hai"], "tri":["p","ba"], "multi":["p","nhiều"], "poly":["p","nhiều"],
  "semi":["p","một nửa"], "hemi":["p","một nửa"], "micro":["p","rất nhỏ"], "mega":["p","rất lớn"], "auto":["p","tự, chính mình"],
  "con":["p","cùng nhau; hoàn toàn"], "com":["p","cùng nhau; hoàn toàn"], "col":["p","cùng nhau"], "cor":["p","cùng nhau; hoàn toàn"],
  "pro":["p","về phía trước"], "per":["p","xuyên suốt; trọn vẹn"],
  "ad":["p","hướng đến"], "ac":["p","hướng đến (= ad)"], "at":["p","hướng đến (= ad)"], "ap":["p","hướng đến (= ad)"],
  "ob":["p","chống lại; chắn trước"], "op":["p","chống lại; đối diện"],
  "e":["p","ra ngoài (= ex)"], "ef":["p","ra ngoài (= ex)"],
  "sym":["p","cùng nhau"], "syn":["p","cùng nhau"], "dia":["p","xuyên qua"], "para":["p","bên cạnh"], "par":["p","bên cạnh"],
  "contra":["p","ngược lại"], "intro":["p","vào trong"], "extro":["p","ra ngoài"], "infra":["p","bên dưới"],
  "sus":["p","dưới (= sub)"], "su":["p","dưới (= sub)"], "sur":["p","trên, vượt (= super)"], "ab":["p","rời xa"],
  "tele":["p","xa"], "peri":["p","xung quanh"], "apo":["p","rời, tách khỏi"], "em":["p","bên trong"], "a":["p","không"],
  "bene":["p","tốt"], "mal":["p","xấu, tồi"], "centi":["p","trăm"], "kilo":["p","nghìn"],
  // --- gốc từ Latin ---
  "dict":["r","nói"], "spect":["r","nhìn"], "spic":["r","nhìn"], "vis":["r","thấy"], "vid":["r","thấy"],
  "aud":["r","nghe"], "audi":["r","nghe"], "audit":["r","nghe"],
  "scribe":["r","viết"], "script":["r","viết"], "voc":["r","gọi, giọng"], "voke":["r","gọi"],
  "lingu":["r","lưỡi, ngôn ngữ"], "langu":["r","lưỡi, ngôn ngữ"], "sens":["r","cảm nhận"], "sent":["r","cảm nhận"], "senti":["r","cảm nhận"],
  "port":["r","mang, chở"], "duce":["r","dẫn dắt"], "duc":["r","dẫn dắt"], "duct":["r","dẫn dắt"],
  "ject":["r","ném"], "rupt":["r","vỡ, gãy"], "tract":["r","kéo"], "mit":["r","gửi, cho đi"], "miss":["r","gửi, cho đi"],
  "pel":["r","đẩy"], "pell":["r","đẩy"], "puls":["r","đẩy"], "pend":["r","treo"], "pens":["r","cân, trả (tiền)"],
  "struct":["r","xây dựng"], "fact":["r","làm"], "fect":["r","làm"], "fic":["r","làm"], "fit":["r","làm"],
  "vent":["r","đến"], "ven":["r","đến"], "vert":["r","xoay, chuyển"], "vers":["r","xoay, chuyển"],
  "capt":["r","lấy, nắm"], "cap":["r","lấy, nắm"], "cept":["r","lấy, nắm"], "ceive":["r","lấy, nhận"],
  "pos":["r","đặt"], "pon":["r","đặt"], "pose":["r","đặt"], "pone":["r","đặt"],
  "sequ":["r","theo sau"], "secut":["r","theo sau"], "cred":["r","tin"],
  "clude":["r","đóng"], "hale":["r","thở"], "pand":["r","trải ra"], "sert":["r","đặt, nối vào"], "it":["r","đi"],
  "late":["r","mang (Latin latus)"], "gress":["r","bước đi"], "mote":["r","di chuyển"], "ceed":["r","đi"],
  "sist":["r","đứng"], "man2":["r","ở lại"], "nect":["r","buộc, nối"], "labor":["r","lao động"], "tempor":["r","thời gian"],
  "bine":["r","từng đôi"], "just":["r","đúng, vừa"], "apt":["r","vừa, phù hợp"], "proach":["r","gần"],
  "sta":["r","đứng"], "migr":["r","di chuyển"], "vapor":["r","hơi nước"], "fort":["r","mạnh"],
  "vacu":["r","trống rỗng"], "ver":["r","thật"], "corn":["r","sừng"], "later":["r","bên, cạnh"], "annu":["r","năm"], "anni":["r","năm"],
  "cultur":["r","văn hoá"], "ply":["r","gấp, lớp"],
  "mort":["r","chết"], "mortem":["r","cái chết"], "gage":["r","lời cam kết"], "vit":["r","sống"], "viv":["r","sống"],
  "manu":["r","tay"], "mani":["r","tay"], "pul":["r","nắm, đầy (tay)"], "cure":["r","chăm sóc"],
  "ped":["r","chân"], "pede":["r","chân"], "pod":["r","chân"], "corpor":["r","thân thể"], "corps":["r","thân thể"],
  "vol":["r","muốn"], "fam":["r","tiếng tăm"], "nerv":["r","dây thần kinh"], "flex":["r","uốn cong"], "optim":["r","tốt nhất"],
  "estrian":["s","người đi …"], "id":["s","có tính chất"],
  // --- gốc từ Greek ---
  "bio":["r","sự sống"], "graph":["r","viết, vẽ"], "gram":["r","viết, chữ"], "logy":["r","môn học, lời nói"], "logue":["r","lời nói"],
  "log":["r","lời nói, lý lẽ"], "logic":["r","lý lẽ, nghiên cứu"], "phon":["r","âm thanh"], "phone":["r","âm thanh"],
  "chron":["r","thời gian"], "chrono":["r","thời gian"], "geo":["r","trái đất"], "photo":["r","ánh sáng"],
  "psych":["r","tâm trí"], "psycho":["r","tâm trí"], "scope":["r","nhìn, quan sát"], "meter":["r","đo"], "metry":["r","phép đo"],
  "therm":["r","nhiệt"], "thermo":["r","nhiệt"], "path":["r","cảm xúc; bệnh"], "patho":["r","bệnh"], "phob":["r","sợ"],
  "phil":["r","yêu"], "philo":["r","yêu"], "phile":["r","người yêu thích"], "soph":["r","thông thái"], "anthrop":["r","con người"],
  "adelph":["r","anh em"], "biblio":["r","sách"], "demo":["r","người dân"], "cracy":["r","sự cai trị"], "bureau":["r","văn phòng (bàn giấy)"],
  "aristo":["r","người giỏi nhất"], "gon":["r","góc"], "glot":["r","lưỡi, ngôn ngữ"], "techn":["r","kỹ thuật, tay nghề"],
  "ton":["r","giọng, âm"], "mat":["r","suy nghĩ, chuyển động"], "onym":["r","tên"], "iatr":["r","chữa bệnh"],
  "calli":["r","đẹp"], "eco":["r","nhà, môi trường"], "cata":["p","xuống, theo"], "gen":["r","sinh ra"], "horo":["r","giờ"],
  "arachno":["r","con nhện"], "techno":["r","công nghệ"], "xeno":["r","người lạ"], "claustro":["r","không gian kín"],
  "allel":["r","lẫn nhau"], "saxo":["b","ông Sax (người phát minh)"], "speedo":["b","tốc độ"],
  // --- hậu tố ---
  "able":["s","có thể"], "ible":["s","có thể"], "er":["s","người/vật làm"], "or":["s","người/vật làm"], "ist":["s","người (chuyên về)"],
  "ator":["s","người làm"], "ion":["s","hành động, sự …"], "ation":["s","hành động, sự …"], "ition":["s","hành động, sự …"],
  "ment":["s","sự, kết quả"], "ness":["s","tính chất, trạng thái"], "ity":["s","tính chất"], "ty":["s","tính chất"],
  "ance":["s","sự, trạng thái"], "ence":["s","sự, trạng thái"], "ience":["s","sự, trạng thái"], "ism":["s","chủ nghĩa, đặc tính"],
  "ship":["s","mối quan hệ, tư cách"], "hood":["s","giai đoạn, quan hệ"], "ful":["s","đầy, nhiều"], "less":["s","không có"],
  "ous":["s","có nhiều, mang tính"], "ious":["s","mang tính"], "icious":["s","mang tính"], "ive":["s","có xu hướng, có tính"],
  "itive":["s","có tính chất"], "ative":["s","có xu hướng"], "al":["s","thuộc về"], "ial":["s","thuộc về"], "ic":["s","thuộc về"],
  "tic":["s","thuộc về"], "ics":["s","môn học"], "etics":["s","môn học"], "ify":["s","làm cho"], "fy":["s","làm cho"],
  "ize":["s","làm cho, biến thành"], "en":["s","làm cho"], "ly":["s","một cách; có tính"], "ate":["s","làm (động từ)"],
  "ure":["s","kết quả, sự"], "ory":["s","nơi chốn; mang tính"], "ary":["s","liên quan đến; nơi/sách"], "ent":["s","người/vật; mang tính"],
  "ant":["s","vật/người"], "y":["s","sự, môn (danh từ)"], "ia":["s","tình trạng, vùng đất"], "ium":["s","nơi chốn"],
  "orium":["s","nơi chốn"], "icle":["s","bài, vật nhỏ"], "cle":["s","vật, công cụ"], "amin":["s","(amine: hợp chất)"], "age":["s","danh từ (tập hợp)"],
  "acular":["s","mang tính"], "mar":["s","(nghệ thuật)"], "eo":["s","tôi … (đuôi Latin)"], "o":["s","tôi … (đuôi Latin)"],
  "ials":["s","thuộc về"], "x_e":["x","e câm (chính tả)"],
  // --- từ tiếng Anh có sẵn ---
  "happy":["b","vui"], "known":["b","được biết"], "lock":["b","khoá"], "believ":["b","tin (believe)"], "fair":["b","công bằng"],
  "correct":["b","đúng"], "possible":["b","có thể"], "legal":["b","hợp pháp"], "regular":["b","đều đặn, bình thường"],
  "agree":["b","đồng ý"], "like":["b","thích"], "appear":["b","xuất hiện"], "connect":["b","kết nối"], "honest":["b","trung thực"],
  "stop":["b","dừng"], "sense":["b","ý nghĩa, giác quan"], "fiction":["b","hư cấu"], "profit":["b","lợi nhuận"], "smok":["b","hút thuốc (smoke)"],
  "understand":["b","hiểu"], "spell":["b","đánh vần"], "use":["b","dùng"], "lead":["b","dẫn"], "take":["b","lấy"],
  "virus":["b","virus"], "social":["b","xã hội"], "body":["b","cơ thể"], "attack":["b","tấn công"], "part":["b","phần, bên"],
  "productive":["b","hiệu quả"], "clockwise":["b","theo chiều kim đồng hồ"], "frost":["b","băng giá"], "code":["b","mã"],
  "value":["b","giá trị"], "forest":["b","rừng"], "view":["b","xem, nhìn"], "histor":["b","lịch sử"], "fix":["b","gắn"],
  "caution":["b","sự thận trọng"], "war":["b","chiến tranh"], "graduate":["b","tốt nghiệp"], "write":["b","viết"], "turn":["b","quay"],
  "build":["b","xây"], "cycle":["b","vòng, bánh xe"], "play":["b","chơi, phát"], "nation":["b","quốc gia"], "net":["b","mạng"],
  "act":["b","hành động"], "way":["b","đường"], "marine":["b","thuộc biển"], "title":["b","tiêu đề"], "conscious":["b","ý thức"],
  "market":["b","chợ"], "hero":["b","anh hùng"], "natural":["b","tự nhiên"], "star":["b","ngôi sao"], "form":["b","hình dạng"],
  "atlantic":["b","Đại Tây Dương"], "weight":["b","cân nặng"], "sleep":["b","ngủ"], "ground":["b","mặt đất"], "estimate":["b","ước tính"],
  "rail":["b","đường ray"], "angle":["b","góc"], "media":["b","phương tiện"], "circle":["b","hình tròn"], "final":["b","trận chung kết"],
  "colon":["b","dấu hai chấm"], "sphere":["b","hình cầu"], "city":["b","thành phố"], "pilot":["b","phi công, lái"],
  "respond":["b","đáp lại"], "company":["b","bạn đồng hành"], "teach":["b","dạy"], "scient":["b","khoa học (science)"],
  "visit":["b","thăm"], "pian":["b","đàn piano"], "heat":["b","nhiệt, làm nóng"], "invent":["b","phát minh"], "collect":["b","sưu tầm, thu thập"],
  "discuss":["b","thảo luận"], "inform":["b","thông báo"], "develop":["b","phát triển"], "pay":["b","trả tiền"], "move":["b","di chuyển"],
  "govern":["b","cai quản"], "happi":["b","vui (happy)"], "kind":["b","tử tế"], "dark":["b","tối"], "weak":["b","yếu"],
  "abil":["b","có thể (able)"], "electric":["b","điện"], "real":["b","thật"], "safe":["b","an toàn"], "creativ":["b","sáng tạo (creative)"],
  "import2":["b","quan trọng (important)"], "differ":["b","khác"], "perform":["b","biểu diễn"], "exist":["b","tồn tại"], "tour":["b","chuyến đi"],
  "critic":["b","nhà phê bình"], "friend":["b","bạn"], "leader":["b","người lãnh đạo"], "child":["b","trẻ em"], "neighbor":["b","hàng xóm"],
  "relation":["b","quan hệ"], "read":["b","đọc"], "comfort":["b","sự thoải mái"], "wash":["b","rửa, giặt"], "care":["b","sự cẩn thận"],
  "beauti":["b","vẻ đẹp (beauty)"], "home":["b","nhà"], "power":["b","sức mạnh"], "danger":["b","nguy hiểm"], "mysteri":["b","bí ẩn (mystery)"],
  "delici":["b","ngon (Latin deliciae)"], "creat":["b","tạo ra (create)"], "expens":["b","chi phí (expense)"], "attract":["b","thu hút"],
  "talk":["b","nói chuyện"], "music":["b","âm nhạc"], "econom":["b","kinh tế (economy)"], "art":["b","nghệ thuật"], "simpl":["b","đơn giản (simple)"],
  "class":["b","loại, lớp"], "modern":["b","hiện đại"], "organ":["b","bộ phận, cơ quan"], "wid":["b","rộng (wide)"], "short":["b","ngắn"],
  "strength":["b","sức mạnh"], "sharp":["b","sắc"], "fright":["b","sự sợ hãi"], "quick":["b","nhanh"], "bank":["b","băng ghế, ngân hàng"],
  "function":["b","chức năng"], "nutrition":["b","dinh dưỡng"], "ware":["b","phần mềm, hàng hoá"], "head":["b","đầu"], "copy":["b","bản sao"],
  "synthesis":["b","sự tổng hợp"], "divers":["b","đa dạng (diverse)"], "kilo2":["b","nghìn"],
  // --- bổ sung cho bài 12–15 ---
  "as":["p","hướng đến (= ad)"], "suc":["p","dưới, theo sau (= sub)"], "sup":["p","dưới (= sub)"], "ag":["p","hướng đến (= ad)"],
  "oc":["p","hướng tới, chắn trước (= ob)"], "of":["p","hướng tới, trước mặt (= ob)"], "dif":["p","tách ra (= dis)"], "di":["p","tách ra; theo hướng (= dis)"],
  "se":["p","tách riêng ra"], "intel":["p","giữa (= inter)"], "neg":["p","không"], "du":["p","hai"], "a2":["p","hướng đến (= ad)"],
  "up":["b","lên"], "main":["r","tay (tiếng Pháp main)"], "metro":["r","mẹ"], "cosmo":["r","vũ trụ, thế giới"], "oxy":["r","chua, axit"], "equi":["r","bằng nhau"],
  "stat":["r","đứng"], "stit":["r","đứng, dựng lên"], "cede":["r","đi; nhường"], "cess":["r","đi"], "gradu":["r","bước, bậc"], "grade":["r","bậc, bước"],
  "mot":["r","chuyển động"], "mob":["r","chuyển động"], "motiv":["r","chuyển động (thúc đẩy)"], "cur":["r","chạy"], "curr":["r","chạy"], "curs":["r","chạy"],
  "fer":["r","mang"], "tend":["r","căng; hướng tới"], "tens":["r","căng"], "tent":["r","căng; hướng tới"], "tain":["r","giữ"], "ten":["r","giữ"],
  "quest":["r","hỏi, tìm"], "quire":["r","tìm, hỏi"], "quer":["r","tìm"], "quir":["r","hỏi"], "lect":["r","chọn; đọc; gom"], "lig":["r","chọn"],
  "cogn":["r","biết"], "gnose":["r","biết"], "sign":["r","dấu hiệu"], "spire":["r","thở"], "spir":["r","thở"], "pire":["r","thở (= spire)"],
  "memor":["r","nhớ"], "member":["r","nhớ (memorari)"], "simil":["r","giống"], "simul":["r","giống; cùng lúc"], "semble":["r","giống"],
  "nat":["r","sinh ra"], "nate":["r","sinh ra"], "serve":["r","giữ; phục vụ"], "serv":["r","phục vụ"], "plic":["r","gấp"], "ploy":["r","gấp (qua tiếng Pháp)"],
  "press":["r","ép, ấn"], "plete":["r","đầy"], "plen":["r","đầy"], "ple":["r","đầy"], "solve":["r","nới lỏng, tháo"], "solu":["r","nới lỏng, tháo"],
  "solute":["r","được tháo rời"], "volve":["r","cuộn, lăn"], "volut":["r","cuộn, lăn"], "trib":["r","ban cho, chia"], "clus":["r","đóng"],
  "rect":["r","thẳng"], "reg":["r","cai trị"], "regul":["r","quy tắc"], "gener":["r","sinh ra; loại"], "val":["r","mạnh; giá trị"], "valu":["r","giá trị"],
  "vail":["r","có giá trị"], "equ":["r","bằng nhau"], "jud":["r","xét xử"], "jur":["r","luật; thề"], "soci":["r","bạn đồng hành"], "socio":["r","xã hội"],
  "polit":["r","công dân, thành phố"], "polis":["r","thành phố"], "pol":["r","thành phố, nhà nước"], "astro":["r","ngôi sao"], "aster":["r","ngôi sao"],
  "nomy":["r","quy luật"], "naut":["r","thuỷ thủ"],
  "ble":["s","có thể"], "us":["s","(đuôi danh từ Latin)"], "ute":["s","(đuôi Latin)"], "ency":["s","tình trạng, sự"], "ile":["s","có thể, thuộc về"],
  "ature":["s","kết quả, sự"], "ific":["s","làm, tạo ra"], "atory":["s","liên quan đến"], "ar":["s","thuộc về"], "taneous":["s","mang tính"],
  "ice":["s","sự, tính chất"], "icy":["s","sự, chính sách"], "an":["s","người, thuộc về"], "ety":["s","tình trạng"], "isk":["s","nhỏ"],
  "tion":["s","hành động, sự …"], "ito":["s","(tiếng Ý: được …)"], "ue":["s","(đuôi danh từ)"], "icial":["s","thuộc về"], "it2":["s","(đuôi Latin)"]
};

const LEVELS = {1:"Cơ bản", 2:"Cơ bản → Trung cấp", 3:"Trung cấp", 4:"Trung cấp → Nâng cao", 5:"Nâng cao"};

// ===== MODULES =====
// item: f=form, t=type, m=meaning, o=origin, n=note, ex=[[word, pieces, nghĩa, nghĩa đen?]]
const MODULES = [
{ id:0, icon:"🧩", title:"Nhập môn: Giải phẫu một từ", short:"Nhập môn", lv:1,
  intro:"Trước khi học từng gốc từ, hãy hiểu một từ tiếng Anh được “lắp ráp” như thế nào. Phần lớn từ học thuật trong tiếng Anh đến từ tiếng Latin và Hy Lạp, nên chỉ cần biết vài trăm mảnh ghép là bạn có thể đoán nghĩa hàng nghìn từ.",
  items:[],
  challenge:[
    {q:"Trong từ <b>unbelievable</b>, phần nào là <b>hậu tố</b>?", o:["-able","un-","believ","unbe-"], a:0, e:"un- (tiền tố: không) + believ (từ gốc: tin) + -able (hậu tố: có thể) → không thể tin được."},
    {q:"Vì sao <b>impossible</b> dùng <b>im-</b> mà không phải <b>in-</b>?", o:["Vì đứng trước chữ p, im- dễ đọc hơn","Vì im- mang nghĩa phủ định mạnh hơn","Vì possible là từ Hy Lạp","Không có quy tắc nào cả"], a:0, e:"in- đổi thành im- trước b, m, p; thành il- trước l; thành ir- trước r. Đây là hiện tượng đồng hoá âm (assimilation)."},
    {q:"Cạm bẫy! <b>inflammable</b> nghĩa là gì?", o:["Dễ cháy","Không thể cháy","Chống cháy","Đã bị cháy"], a:0, e:"Ở đây in- KHÔNG phải “không” mà là “vào trong” (in + flame). inflammable = flammable = dễ cháy. Từ trái nghĩa là non-flammable."},
    {q:"Hậu tố (suffix) thường cho ta biết điều gì nhất?", o:["Từ loại (danh từ, tính từ, động từ…)","Từ đó đến từ nước nào","Từ có bao nhiêu âm tiết","Từ đó dùng trong văn nói hay văn viết"], a:0, e:"-tion, -ment, -ness → danh từ; -ful, -ous, -able → tính từ; -ize, -ify → động từ; -ly → thường là trạng từ."},
    {q:"Cạm bẫy! <b>invaluable</b> nghĩa là gì?", o:["Vô giá, cực kỳ quý giá","Không có giá trị","Rẻ tiền","Được định giá lại"], a:0, e:"invaluable = quý đến mức không thể định giá. Từ “vô giá trị” là worthless hoặc valueless."},
    {q:"Bạn gặp từ mới <b>irreversible</b>. Cách đoán hợp lý nhất là?", o:["ir (không) + vers (xoay) + ible (có thể) → không thể đảo ngược","irre (giận) + versible (thơ)","ir (vào) + reversible (đảo được) → đảo vào trong","Không thể đoán, phải tra từ điển"], a:0, e:"Tách hậu tố → tiền tố → gốc, rồi ghép nghĩa đen và kiểm tra với ngữ cảnh: irreversible damage = tổn hại không thể phục hồi."}
  ]
},
{ id:1, icon:"🚫", title:"Tiền tố phủ định & đối lập", short:"Phủ định", lv:1,
  intro:"Nhóm tiền tố quan trọng nhất: biến một từ thành nghĩa trái ngược. Học xong bài này, bạn có thể nhân đôi vốn tính từ và động từ của mình.",
  items:[
    {f:"un-", t:"p", m:"không; làm ngược lại", o:"Old English", n:"Gắn với tính từ → phủ định (unhappy). Gắn với động từ → đảo ngược hành động (unlock, undo).", ex:[
      ["unhappy","un+happy","không vui, buồn"],["unknown","un+known","không ai biết, vô danh"],["unlock","un+lock","mở khoá","làm ngược lại việc khoá"],
      ["unbelievable","un+believ+able","không thể tin nổi"],["unfair","un+fair","không công bằng"]]},
    {f:"in- / im- / il- / ir-", t:"p", m:"không", o:"Latin", n:"Đổi theo chữ cái phía sau cho dễ đọc: im- trước b, m, p · il- trước l · ir- trước r · còn lại dùng in-.", ex:[
      ["incorrect","in+correct","không đúng, sai"],["impossible","im+possible","không thể"],["illegal","il+legal","bất hợp pháp"],
      ["irregular","ir+regular","bất thường, không theo quy tắc"],["invisible","in+vis+ible","vô hình","không thể nhìn thấy"]]},
    {f:"dis-", t:"p", m:"không; ngược lại; tách ra", o:"Latin", n:"Thường gắn với động từ và danh từ để diễn tả hành động ngược lại.", ex:[
      ["disagree","dis+agree","không đồng ý"],["dislike","dis+like","không thích"],["disappear","dis+appear","biến mất","ngược với xuất hiện"],
      ["disconnect","dis+connect","ngắt kết nối"],["dishonest","dis+honest","không trung thực"]]},
    {f:"non-", t:"p", m:"không (trung tính, phân loại)", o:"Latin", n:"non- thường chỉ “không thuộc loại đó”, ít mang sắc thái chê bai như un- hay in-.", ex:[
      ["nonstop","non+stop","liên tục, không dừng"],["nonsense","non+sense","điều vô nghĩa, vớ vẩn"],["nonfiction","non+fiction","sách phi hư cấu (sách về sự thật)"],
      ["nonprofit","non+profit","phi lợi nhuận"],["nonsmoker","non+smok+er","người không hút thuốc"]]},
    {f:"mis-", t:"p", m:"sai, nhầm, tệ", o:"Old English", ex:[
      ["misunderstand","mis+understand","hiểu lầm"],["misspell","mis+spell","viết sai chính tả"],["misuse","mis+use","dùng sai, lạm dụng"],
      ["mislead","mis+lead","đánh lừa, dẫn sai hướng"],["mistake","mis+take","lỗi, sai lầm","lấy nhầm"]]},
    {f:"anti-", t:"p", m:"chống lại", o:"Greek", ex:[
      ["antivirus","anti+virus","phần mềm diệt virus"],["antisocial","anti+social","chống đối xã hội; ngại giao tiếp"],
      ["antibiotic","anti+bio+tic","thuốc kháng sinh","chống lại sự sống (của vi khuẩn)"],["antibody","anti+body","kháng thể"]]},
    {f:"counter-", t:"p", m:"đối lại, ngược lại", o:"Latin contra → French", ex:[
      ["counterattack","counter+attack","phản công"],["counterpart","counter+part","người/vật tương ứng (ở phía bên kia)"],
      ["counterproductive","counter+productive","phản tác dụng"],["counterclockwise","counter+clockwise","ngược chiều kim đồng hồ"]]},
    {f:"de-", t:"p", m:"gỡ bỏ; đi xuống; rời khỏi", o:"Latin", ex:[
      ["defrost","de+frost","rã đông","gỡ bỏ băng giá"],["decode","de+code","giải mã"],["devalue","de+value","làm mất giá"],
      ["deforestation","de+forest+ation","nạn phá rừng"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>unbreakable</b>", o:["Không thể vỡ","Dễ vỡ","Đã bị vỡ","Sửa lại chỗ vỡ"], a:0, e:"un (không) + break (vỡ) + able (có thể) → không thể vỡ."},
    {q:"Đoán nghĩa từ mới: <b>misinform</b>", o:["Cung cấp thông tin sai","Không có thông tin","Bổ sung thông tin","Thông báo lại lần nữa"], a:0, e:"mis (sai) + inform (thông báo) → thông báo sai."},
    {q:"Đoán nghĩa từ mới: <b>irresponsible</b>", o:["Vô trách nhiệm","Có trách nhiệm cao","Trách nhiệm chung","Đổ trách nhiệm cho người khác"], a:0, e:"ir- là biến thể của in- (không) trước chữ r → không có trách nhiệm."},
    {q:"Đoán nghĩa từ mới: <b>disarm</b>", o:["Tước vũ khí, giải giáp","Trang bị vũ khí","Cánh tay bị thương","Tấn công bằng vũ khí"], a:0, e:"dis (gỡ bỏ) + arm (vũ khí; trang bị vũ khí) → tước vũ khí."}
  ]
},
{ id:2, icon:"🧭", title:"Tiền tố thời gian & vị trí", short:"Thời gian & vị trí", lv:1,
  intro:"Những tiền tố này trả lời câu hỏi: TRƯỚC hay SAU? TRONG hay NGOÀI? TRÊN hay DƯỚI? Chúng giống như “giới từ” gắn ngay vào đầu từ.",
  items:[
    {f:"pre-", t:"p", m:"trước", o:"Latin prae", ex:[
      ["preview","pre+view","xem trước"],["predict","pre+dict","dự đoán","nói trước"],["prehistoric","pre+histor+ic","thuộc thời tiền sử"],
      ["prefix","pre+fix","tiền tố","gắn phía trước"],["precaution","pre+caution","biện pháp phòng ngừa"]]},
    {f:"post-", t:"p", m:"sau", o:"Latin", ex:[
      ["postwar","post+war","thời hậu chiến"],["postgraduate","post+graduate","sau đại học"],["postscript","post+script","tái bút (P.S.)","viết sau"],
      ["postpone","post+pone","hoãn lại","đặt ra phía sau"]]},
    {f:"re-", t:"p", m:"lại, trở lại", o:"Latin", ex:[
      ["rewrite","re+write","viết lại"],["return","re+turn","quay lại; trả lại"],["rebuild","re+build","xây lại"],
      ["recycle","re+cycle","tái chế","quay vòng lại"],["replay","re+play","phát lại"]]},
    {f:"ex-", t:"p", m:"ra ngoài; (nghĩa phụ: cũ)", o:"Latin", n:"Nghĩa phụ “cũ, trước đây”: ex-wife (vợ cũ), ex-president (cựu tổng thống).", ex:[
      ["exit","ex+it","lối ra","đi ra (Latin ire = đi)"],["export","ex+port","xuất khẩu","mang ra ngoài"],["exclude","ex+clude","loại trừ","đóng ra ngoài"],
      ["exhale","ex+hale","thở ra"],["expand","ex+pand","mở rộng","trải ra ngoài"]]},
    {f:"in- / im- (vào trong)", t:"p", m:"vào trong", o:"Latin", n:"Đừng nhầm với in- “không”! import, include → vào trong; incorrect → không. Hãy dựa vào nghĩa của cả từ.", ex:[
      ["import","im2+port","nhập khẩu","mang vào trong"],["include","in2+clude","bao gồm","đóng vào trong"],["inhale","in2+hale","hít vào"],
      ["insert","in2+sert","chèn vào"]]},
    {f:"inter-", t:"p", m:"giữa, lẫn nhau", o:"Latin", ex:[
      ["international","inter+nation+al","quốc tế","giữa các quốc gia"],["internet","inter+net","mạng internet","mạng nối giữa các mạng"],
      ["interact","inter+act","tương tác","hành động qua lại"],["interview","inter+view","phỏng vấn","nhìn nhau"]]},
    {f:"sub-", t:"p", m:"dưới; phụ", o:"Latin", ex:[
      ["subway","sub+way","tàu điện ngầm","đường dưới đất"],["submarine","sub+marine","tàu ngầm","dưới biển"],["subtitle","sub+title","phụ đề"],
      ["subconscious","sub+conscious","tiềm thức","dưới ý thức"]]},
    {f:"super-", t:"p", m:"trên; vượt lên", o:"Latin", ex:[
      ["supermarket","super+market","siêu thị"],["superhero","super+hero","siêu anh hùng"],["supernatural","super+natural","siêu nhiên","vượt trên tự nhiên"],
      ["supervisor","super+vis+or","người giám sát","người nhìn từ trên xuống"]]},
    {f:"trans-", t:"p", m:"xuyên qua; chuyển sang", o:"Latin", ex:[
      ["transport","trans+port","vận chuyển","mang qua"],["transform","trans+form","biến đổi","chuyển sang hình dạng khác"],
      ["translate","trans+late","dịch (ngôn ngữ)","mang sang (ngôn ngữ khác)"],["transatlantic","trans+atlantic","xuyên Đại Tây Dương"]]},
    {f:"over- / under-", t:"p", m:"quá mức, bên trên / bên dưới, chưa đủ", o:"Old English", ex:[
      ["overweight","over+weight","thừa cân"],["oversleep","over+sleep","ngủ quên"],["underground","under+ground","dưới lòng đất"],
      ["underestimate","under+estimate","đánh giá thấp"],["overestimate","over+estimate","đánh giá quá cao"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>rearrange</b>", o:["Sắp xếp lại","Sắp xếp trước","Không sắp xếp","Sắp xếp sai"], a:0, e:"re (lại) + arrange (sắp xếp)."},
    {q:"Đoán nghĩa từ mới: <b>intercity</b> (bus)", o:["Liên tỉnh, chạy giữa các thành phố","Trong nội thành","Ngoại ô","Thành phố lớn"], a:0, e:"inter (giữa) + city (thành phố)."},
    {q:"Đoán nghĩa từ mới: <b>subzero</b> (temperatures)", o:["Dưới 0 độ","Trên 0 độ","Đúng 0 độ","Nhiệt độ thay đổi"], a:0, e:"sub (dưới) + zero (số 0)."},
    {q:"Đoán nghĩa từ mới: <b>preheat</b> (the oven)", o:["Làm nóng trước","Làm nguội sau","Làm nóng quá mức","Tắt nhiệt"], a:0, e:"pre (trước) + heat (làm nóng)."}
  ]
},
{ id:3, icon:"🔢", title:"Tiền tố số lượng & kích thước", short:"Số lượng", lv:1,
  intro:"Một, hai, ba, nhiều, nửa, nhỏ, lớn… Những tiền tố này xuất hiện dày đặc trong toán, khoa học, công nghệ và cả đời sống hằng ngày.",
  items:[
    {f:"uni-", t:"p", m:"một", o:"Latin unus", ex:[
      ["uniform","uni+form","đồng phục","một hình dạng"],["unicorn","uni+corn","kỳ lân","một sừng"],["unicycle","uni+cycle","xe đạp một bánh"],
      ["unify","uni+fy","thống nhất","làm thành một"],["universe","uni+vers+x_e","vũ trụ","tất cả xoay thành một khối"]]},
    {f:"mono-", t:"p", m:"một, đơn", o:"Greek monos", ex:[
      ["monologue","mono+logue","độc thoại","một người nói"],["monorail","mono+rail","tàu một ray"],
      ["monotonous","mono+ton+ous","đơn điệu, nhàm chán","chỉ một tông giọng"],["monolingual","mono+lingu+al","chỉ dùng một ngôn ngữ"]]},
    {f:"bi-", t:"p", m:"hai", o:"Latin", ex:[
      ["bicycle","bi+cycle","xe đạp","hai bánh"],["bilingual","bi+lingu+al","song ngữ"],["bilateral","bi+later+al","song phương","hai bên"],
      ["biannual","bi+annu+al","hai lần mỗi năm"]]},
    {f:"tri-", t:"p", m:"ba", o:"Latin / Greek", ex:[
      ["triangle","tri+angle","hình tam giác","ba góc"],["tricycle","tri+cycle","xe ba bánh"],["trilogy","tri+logy","bộ ba tác phẩm"],
      ["tripod","tri+pod","giá ba chân"]]},
    {f:"multi-", t:"p", m:"nhiều", o:"Latin multus", ex:[
      ["multimedia","multi+media","đa phương tiện"],["multinational","multi+nation+al","đa quốc gia"],["multicultural","multi+cultur+al","đa văn hoá"],
      ["multiply","multi+ply","nhân lên","gấp nhiều lớp"]]},
    {f:"poly-", t:"p", m:"nhiều", o:"Greek polys", n:"multi- (Latin) và poly- (Greek) cùng nghĩa “nhiều”; poly- hay gặp trong khoa học.", ex:[
      ["polygon","poly+gon","đa giác","nhiều góc"],["polyglot","poly+glot","người biết nhiều thứ tiếng","nhiều lưỡi"],
      ["polytechnic","poly+techn+ic","trường bách khoa","nhiều kỹ thuật"]]},
    {f:"semi- / hemi-", t:"p", m:"một nửa", o:"Latin / Greek", n:"semi- (Latin) phổ biến hơn; hemi- (Greek) gặp trong khoa học và địa lý.", ex:[
      ["semicircle","semi+circle","nửa hình tròn"],["semifinal","semi+final","trận bán kết"],["semicolon","semi+colon","dấu chấm phẩy (;)","nửa dấu hai chấm"],
      ["hemisphere","hemi+sphere","bán cầu","nửa quả cầu"]]},
    {f:"micro- / mega-", t:"p", m:"rất nhỏ / rất lớn", o:"Greek", n:"Trong đơn vị đo: micro- = một phần triệu, mega- = một triệu (megabyte).", ex:[
      ["microscope","micro+scope","kính hiển vi","dụng cụ nhìn vật rất nhỏ"],["microphone","micro+phone","micro (thu âm)","âm thanh nhỏ"],
      ["megaphone","mega+phone","loa phóng thanh","âm thanh lớn"],["megacity","mega+city","siêu đô thị"]]},
    {f:"auto-", t:"p", m:"tự, chính mình", o:"Greek autos", ex:[
      ["automatic","auto+mat+ic","tự động","tự chuyển động"],["autograph","auto+graph","chữ ký (của người nổi tiếng)","tự tay viết"],
      ["autobiography","auto+bio+graph+y","tự truyện","tự viết về cuộc đời mình"],["autopilot","auto+pilot","chế độ lái tự động"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>tricolor</b> (flag)", o:["Ba màu","Một màu","Nhiều màu sặc sỡ","Đổi màu"], a:0, e:"tri (ba) + color (màu), ví dụ cờ Pháp."},
    {q:"Đoán nghĩa từ mới: <b>monochrome</b>", o:["Đơn sắc (một màu)","Nhiều màu","Không màu","Màu sáng"], a:0, e:"mono (một) + chrome (màu, Greek chroma)."},
    {q:"Đoán nghĩa từ mới: <b>multitask</b>", o:["Làm nhiều việc cùng lúc","Làm một việc thật lâu","Giao việc cho người khác","Bỏ dở công việc"], a:0, e:"multi (nhiều) + task (nhiệm vụ)."},
    {q:"Đoán nghĩa từ mới: <b>semiannual</b>", o:["Nửa năm một lần","Hai năm một lần","Mỗi tháng","Mỗi năm một lần"], a:0, e:"semi (nửa) + annu (năm) + al → mỗi nửa năm, tức hai lần một năm."}
  ]
},
{ id:4, icon:"🕵️", title:"Tiền tố “ẩn” trong từ Latin & Hy Lạp", short:"Tiền tố ẩn", lv:2,
  intro:"Nhiều từ mượn từ Latin chứa tiền tố đã “dính chặt” vào gốc nên khó nhận ra. Chúng còn đổi chính tả theo chữ cái phía sau: con → com/col/cor, ad → ac/at/ap, ex → e/ef, ob → op, syn → sym. Nhận ra chúng là chìa khoá để đọc các bài gốc từ tiếp theo.",
  items:[
    {f:"con- / com- / col- / cor-", t:"p", m:"cùng nhau; hoàn toàn", o:"Latin cum (với)", n:"com- trước b, m, p · col- trước l · cor- trước r · con- trong các trường hợp khác.", ex:[
      ["connect","con+nect","kết nối","buộc lại với nhau"],["collaborate","col+labor+ate","hợp tác","cùng lao động"],
      ["correspond","cor+respond","trao đổi thư từ; tương ứng","đáp lại nhau"],["contemporary","con+tempor+ary","đương thời; hiện đại","cùng thời gian"],
      ["combine","com+bine","kết hợp","gộp thành từng đôi"]]},
    {f:"pro-", t:"p", m:"về phía trước; ủng hộ", o:"Latin / Greek", ex:[
      ["progress","pro+gress","sự tiến bộ","bước về phía trước"],["promote","pro+mote","thăng chức; quảng bá","đẩy lên phía trước"],
      ["proceed","pro+ceed","tiến hành, tiếp tục","đi về phía trước"],["produce","pro+duce","sản xuất","dẫn ra phía trước"]]},
    {f:"per-", t:"p", m:"xuyên suốt; trọn vẹn", o:"Latin", ex:[
      ["perfect","per+fect","hoàn hảo","làm trọn vẹn"],["permanent","per+man2+ent","vĩnh viễn","ở lại suốt"],
      ["persist","per+sist","kiên trì, dai dẳng","đứng vững suốt"],["perspective","per+spect+ive","góc nhìn, quan điểm","nhìn xuyên qua"]]},
    {f:"ad- / ac- / at- / ap-", t:"p", m:"hướng đến; thêm vào", o:"Latin", n:"ad- đổi chữ cuối theo chữ cái sau: ac+c, at+t, ap+p, af+f…", ex:[
      ["adjust","ad+just","điều chỉnh","làm cho vừa đúng"],["adapt","ad+apt","thích nghi","làm cho phù hợp với"],
      ["attract","at+tract","thu hút","kéo về phía mình"],["accompany","ac+company","đi cùng, đồng hành"],["approach","ap+proach","tiến lại gần","đến gần"]]},
    {f:"ob- / op-", t:"p", m:"chống lại; chắn phía trước", o:"Latin", ex:[
      ["object","ob+ject","phản đối; đồ vật","ném chắn phía trước"],["obstacle","ob+sta+cle","chướng ngại vật","thứ đứng chắn đường"],
      ["oppose","op+pose","phản đối","đặt đối diện"],["obstruct","ob+struct","cản trở","xây chắn ngang"]]},
    {f:"e- / ef- (= ex-)", t:"p", m:"ra ngoài", o:"Latin", ex:[
      ["emigrate","e+migr+ate","di cư ra nước ngoài","di chuyển ra ngoài"],["evaporate","e+vapor+ate","bay hơi","thành hơi đi ra"],
      ["evident","e+vid+ent","hiển nhiên","thấy rõ ra"],["effort","ef+fort","nỗ lực","đưa sức mạnh ra"]]},
    {f:"sym- / syn-", t:"p", m:"cùng nhau", o:"Greek", n:"sym- trước b, m, p; syn- trong các trường hợp khác.", ex:[
      ["sympathy","sym+path+y","sự cảm thông","cùng cảm xúc"],["symphony","sym+phon+y","bản giao hưởng","các âm thanh hoà cùng nhau"],
      ["synonym","syn+onym","từ đồng nghĩa","cùng tên"],["synchronize","syn+chron+ize","đồng bộ hoá","làm cho cùng thời gian"]]},
    {f:"dia- / para-", t:"p", m:"xuyên qua / bên cạnh", o:"Greek", ex:[
      ["diameter","dia+meter","đường kính","đo xuyên qua"],["dialogue","dia+logue","cuộc đối thoại","lời nói qua lại"],
      ["diagonal","dia+gon+al","đường chéo","xuyên qua các góc"],["paragraph","para+graph","đoạn văn","dấu viết bên cạnh (bên lề)"],
      ["parallel","par+allel","song song","bên cạnh nhau"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>coexist</b>", o:["Cùng tồn tại","Ngừng tồn tại","Tồn tại một mình","Tồn tại trước"], a:0, e:"co- (= con-, cùng nhau) + exist (tồn tại)."},
    {q:"Đoán nghĩa từ mới: <b>proactive</b>", o:["Chủ động, hành động trước","Bị động, chờ đợi","Phản ứng lại","Chống lại hành động"], a:0, e:"pro (về phía trước) + active → hành động đón đầu thay vì chờ việc xảy ra."},
    {q:"Đoán nghĩa từ mới: <b>evacuate</b>", o:["Sơ tán","Tụ tập lại","Lấp đầy","Xây dựng"], a:0, e:"e (ra ngoài) + vacu (trống) + ate → làm trống nơi nào đó bằng cách đưa người ra ngoài."}
  ]
},
{ id:5, icon:"🏷️", title:"Hậu tố tạo danh từ", short:"Hậu tố danh từ", lv:1,
  intro:"Hậu tố là “biển báo” từ loại. Thấy -tion, -ment, -ness, -ity… là biết ngay đó là danh từ, dù chưa biết nghĩa. Điều này cực kỳ hữu ích khi làm bài điền từ (word form).",
  items:[
    {f:"-er / -or / -ist", t:"s", m:"người làm việc gì; vật dùng để", o:"Old English / Latin / Greek", n:"-er còn chỉ dụng cụ: heater (máy sưởi), computer (máy tính).", ex:[
      ["teacher","teach+er","giáo viên"],["actor","act+or","diễn viên"],["scientist","scient+ist","nhà khoa học"],
      ["visitor","visit+or","khách tham quan"],["pianist","pian+ist","nghệ sĩ piano"],["heater","heat+er","máy sưởi"]]},
    {f:"-ion / -tion / -sion / -ation", t:"s", m:"hành động, quá trình, kết quả", o:"Latin", n:"Trọng âm thường rơi vào âm tiết ngay trước -tion/-sion: inforMAtion, inVENtion.", ex:[
      ["invention","invent+ion","phát minh"],["action","act+ion","hành động"],["collection","collect+ion","bộ sưu tập"],
      ["discussion","discuss+ion","cuộc thảo luận"],["information","inform+ation","thông tin"]]},
    {f:"-ment", t:"s", m:"sự …, kết quả của hành động", o:"Latin → French", ex:[
      ["development","develop+ment","sự phát triển"],["agreement","agree+ment","sự đồng ý; thoả thuận"],["payment","pay+ment","sự thanh toán"],
      ["movement","move+ment","sự chuyển động; phong trào"],["government","govern+ment","chính phủ","bộ máy cai quản"]]},
    {f:"-ness", t:"s", m:"tính chất, trạng thái", o:"Old English", n:"happy → happiness: y đổi thành i trước hậu tố.", ex:[
      ["happiness","happi+ness","niềm hạnh phúc"],["kindness","kind+ness","lòng tốt"],["darkness","dark+ness","bóng tối"],["weakness","weak+ness","điểm yếu"]]},
    {f:"-ity / -ty", t:"s", m:"tính chất, trạng thái", o:"Latin", ex:[
      ["ability","abil+ity","khả năng"],["electricity","electric+ity","điện"],["reality","real+ity","thực tế"],
      ["safety","safe+ty","sự an toàn"],["creativity","creativ+ity","sự sáng tạo"]]},
    {f:"-ance / -ence", t:"s", m:"sự …, trạng thái", o:"Latin", ex:[
      ["importance","import2+ance","tầm quan trọng"],["difference","differ+ence","sự khác biệt"],["performance","perform+ance","màn trình diễn; hiệu suất"],
      ["existence","exist+ence","sự tồn tại"]]},
    {f:"-ism", t:"s", m:"học thuyết, chủ nghĩa; đặc điểm, hành vi", o:"Greek", ex:[
      ["tourism","tour+ism","ngành du lịch"],["optimism","optim+ism","sự lạc quan","tin vào điều tốt nhất"],["criticism","critic+ism","sự chỉ trích, phê bình"],
      ["heroism","hero+ism","chủ nghĩa anh hùng, sự quả cảm"]]},
    {f:"-ship / -hood", t:"s", m:"mối quan hệ, tư cách / giai đoạn, tập thể", o:"Old English", ex:[
      ["friendship","friend+ship","tình bạn"],["leadership","leader+ship","khả năng lãnh đạo"],["relationship","relation+ship","mối quan hệ"],
      ["childhood","child+hood","thời thơ ấu"],["neighborhood","neighbor+hood","khu dân cư, hàng xóm láng giềng"]]}
  ],
  challenge:[
    {q:"<b>sadness</b> là từ loại gì và nghĩa là gì?", o:["Danh từ: nỗi buồn","Tính từ: buồn","Động từ: làm buồn","Trạng từ: một cách buồn bã"], a:0, e:"sad (buồn) + -ness (danh từ chỉ trạng thái)."},
    {q:"Đoán nghĩa từ mới: <b>membership</b>", o:["Tư cách thành viên","Một thành viên","Những người lãnh đạo","Con tàu của hội"], a:0, e:"member (thành viên) + -ship (tư cách, mối quan hệ). Không liên quan đến “ship” = con tàu!"},
    {q:"Đoán nghĩa từ mới: <b>journalist</b>", o:["Nhà báo","Tờ báo","Ngành báo chí","Chuyến đi"], a:0, e:"journal (báo, tạp chí) + -ist (người chuyên về)."},
    {q:"Đoán nghĩa từ mới: <b>brotherhood</b>", o:["Tình anh em; hội huynh đệ","Người anh trai","Mũ trùm đầu của anh trai","Thời thơ ấu"], a:0, e:"brother + -hood (quan hệ, tập thể)."}
  ]
},
{ id:6, icon:"🎨", title:"Hậu tố tạo tính từ, động từ & trạng từ", short:"Hậu tố tính/động từ", lv:1,
  intro:"Tiếp nối bài trước: nhóm hậu tố này biến danh từ thành tính từ (-ful, -ous), tính từ thành động từ (-ize, -en) hoặc trạng từ (-ly). Nắm chúng để làm chủ dạng bài word formation.",
  items:[
    {f:"-able / -ible", t:"s", m:"có thể (được) …", o:"Latin", n:"-able thường gắn với từ tiếng Anh hoàn chỉnh (read → readable); -ible hay gắn với gốc Latin (vis → visible).", ex:[
      ["readable","read+able","dễ đọc"],["comfortable","comfort+able","thoải mái"],["visible","vis+ible","có thể nhìn thấy"],
      ["flexible","flex+ible","linh hoạt","có thể uốn cong"],["washable","wash+able","có thể giặt được"]]},
    {f:"-ful / -less", t:"s", m:"đầy, có nhiều / không có", o:"Old English", n:"Thường là cặp trái nghĩa: useful ↔ useless, careful ↔ careless.", ex:[
      ["useful","use+ful","hữu ích"],["careless","care+less","cẩu thả, bất cẩn"],["beautiful","beauti+ful","xinh đẹp"],
      ["homeless","home+less","vô gia cư"],["powerful","power+ful","mạnh mẽ"]]},
    {f:"-ous / -ious", t:"s", m:"có nhiều, mang tính chất", o:"Latin → French", ex:[
      ["dangerous","danger+ous","nguy hiểm"],["famous","fam+ous","nổi tiếng"],["nervous","nerv+ous","lo lắng, hồi hộp"],
      ["mysterious","mysteri+ous","bí ẩn"],["delicious","delici+ous","ngon"]]},
    {f:"-ive / -ative", t:"s", m:"có xu hướng, có tính chất", o:"Latin", ex:[
      ["creative","creat+ive","sáng tạo"],["active","act+ive","năng động"],["expensive","expens+ive","đắt"],
      ["attractive","attract+ive","hấp dẫn"],["talkative","talk+ative","nói nhiều"]]},
    {f:"-al / -ic", t:"s", m:"thuộc về, liên quan đến", o:"Latin / Greek", ex:[
      ["national","nation+al","thuộc quốc gia"],["musical","music+al","thuộc âm nhạc; vở nhạc kịch"],["economic","econom+ic","thuộc kinh tế"],
      ["historic","histor+ic","mang tính lịch sử"],["artistic","art+ist+ic","có tính nghệ thuật"]]},
    {f:"-ify / -ize", t:"s", m:"làm cho, biến thành", o:"Latin / Greek", n:"Anh–Anh hay viết -ise: realise, organise.", ex:[
      ["simplify","simpl+ify","đơn giản hoá"],["classify","class+ify","phân loại"],["modernize","modern+ize","hiện đại hoá"],
      ["realize","real+ize","nhận ra; hiện thực hoá"],["organize","organ+ize","tổ chức"]]},
    {f:"-en", t:"s", m:"làm cho (trở nên) …", o:"Old English", n:"-en còn tạo tính từ “làm bằng”: golden (bằng vàng), wooden (bằng gỗ).", ex:[
      ["widen","wid+en","mở rộng","làm cho rộng"],["shorten","short+en","rút ngắn"],["strengthen","strength+en","củng cố, làm mạnh thêm"],
      ["sharpen","sharp+en","mài sắc"],["frighten","fright+en","làm hoảng sợ"]]},
    {f:"-ly", t:"s", m:"một cách … (trạng từ)", o:"Old English", n:"Cẩn thận: friendly, lovely, lonely là TÍNH TỪ. -ly gắn vào danh từ thường tạo tính từ.", ex:[
      ["quickly","quick+ly","một cách nhanh chóng"],["carefully","care+ful+ly","một cách cẩn thận"],["happily","happi+ly","một cách vui vẻ"],
      ["friendly","friend+ly","thân thiện (tính từ!)"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>drinkable</b> (water)", o:["Uống được","Không uống được","Đã uống","Người uống"], a:0, e:"drink + -able (có thể)."},
    {q:"Đoán nghĩa từ mới: <b>harmless</b>", o:["Vô hại","Rất có hại","Gây tổn thương","Được bảo vệ"], a:0, e:"harm (tổn hại) + -less (không có)."},
    {q:"Đoán nghĩa từ mới: <b>humorous</b>", o:["Hài hước","Ẩm ướt","Buồn bã","Nghiêm túc"], a:0, e:"humor (sự hài hước) + -ous (có nhiều)."},
    {q:"<b>brighten</b> thuộc từ loại nào?", o:["Động từ: làm sáng lên","Tính từ: sáng","Danh từ: sự sáng","Trạng từ: một cách sáng sủa"], a:0, e:"bright (sáng) + -en (làm cho) → động từ."},
    {q:"Đoán nghĩa từ mới: <b>legalize</b>", o:["Hợp pháp hoá","Phạm pháp","Luật sư","Bãi bỏ luật"], a:0, e:"legal (hợp pháp) + -ize (làm cho)."}
  ]
},
{ id:7, icon:"👁️", title:"Gốc Latin: giác quan & giao tiếp", short:"Nhìn · nghe · nói · viết", lv:2,
  intro:"Bắt đầu với các GỐC TỪ (root) – phần mang nghĩa chính. Nhóm này nói về nhìn, nghe, nói, viết, gọi và cảm nhận. Gặp chúng trong từ mới, bạn đã nắm được một nửa nghĩa.",
  items:[
    {f:"dict / dic", t:"r", m:"nói", o:"Latin dicere", ex:[
      ["predict","pre+dict","dự đoán","nói trước"],["dictionary","dict+ion+ary","từ điển","sách về các lời nói"],
      ["contradict","contra+dict","mâu thuẫn, cãi lại","nói ngược lại"],["dictate","dict+ate","đọc cho chép; ra lệnh"],["verdict","ver+dict","phán quyết","lời nói thật"]]},
    {f:"spect / spic", t:"r", m:"nhìn", o:"Latin specere", ex:[
      ["inspect","in2+spect","kiểm tra","nhìn vào trong"],["respect","re+spect","tôn trọng","nhìn lại (với sự kính nể)"],
      ["prospect","pro+spect","triển vọng","nhìn về phía trước"],["spectator","spect+ator","khán giả","người nhìn"],
      ["suspicious","su+spic+ious","đáng ngờ; nghi ngờ","nhìn từ dưới lên"]]},
    {f:"vis / vid", t:"r", m:"thấy", o:"Latin videre", ex:[
      ["vision","vis+ion","thị lực; tầm nhìn"],["television","tele+vis+ion","tivi","thấy từ xa"],["evidence","e+vid+ence","bằng chứng","cái thấy rõ ra"],
      ["video","vid+eo","video","“tôi thấy” (Latin)"],["visible","vis+ible","có thể nhìn thấy"]]},
    {f:"aud / audi", t:"r", m:"nghe", o:"Latin audire", ex:[
      ["audible","aud+ible","nghe được"],["inaudible","in+aud+ible","không nghe được"],["audience","audi+ence","khán giả, thính giả","những người nghe"],
      ["auditorium","audit+orium","khán phòng","nơi để nghe"],["audio","audi+o","âm thanh","“tôi nghe” (Latin)"]]},
    {f:"scrib / script", t:"r", m:"viết", o:"Latin scribere", ex:[
      ["describe","de+scribe","mô tả","viết ra"],["subscribe","sub+scribe","đăng ký (theo dõi)","viết tên ở dưới"],
      ["manuscript","manu+script","bản thảo","viết bằng tay"],["prescription","pre+script+ion","đơn thuốc","viết trước (chỉ dẫn)"]]},
    {f:"voc / vok", t:"r", m:"gọi; giọng nói", o:"Latin vocare", ex:[
      ["vocal","voc+al","thuộc giọng hát"],["advocate","ad+voc+ate","ủng hộ; người bênh vực","gọi đến (để giúp)"],
      ["provoke","pro+voke","khiêu khích","gọi ra"],["vocation","voc+ation","nghề nghiệp, thiên hướng","tiếng gọi"]]},
    {f:"lingu / langu", t:"r", m:"lưỡi; ngôn ngữ", o:"Latin lingua", ex:[
      ["linguistics","lingu+ist+ics","ngôn ngữ học"],["bilingual","bi+lingu+al","song ngữ"],["multilingual","multi+lingu+al","đa ngôn ngữ"],
      ["language","langu+age","ngôn ngữ"]]},
    {f:"sens / sent", t:"r", m:"cảm nhận", o:"Latin sentire", ex:[
      ["sensible","sens+ible","hợp lý, biết điều"],["sensor","sens+or","cảm biến","vật cảm nhận"],["consent","con+sent","sự đồng ý","cùng cảm nhận"],
      ["sentiment","senti+ment","tình cảm, cảm nghĩ"],["sensitive","sens+itive","nhạy cảm"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>audiovisual</b>", o:["Nghe nhìn","Chỉ nghe","Chỉ nhìn","Không nghe không thấy"], a:0, e:"audi (nghe) + vis (thấy) + -ual (thuộc về)."},
    {q:"Đoán nghĩa từ mới: <b>inscription</b>", o:["Dòng chữ khắc","Đơn thuốc","Lời mô tả","Sự đăng ký"], a:0, e:"in (vào) + script (viết) + -ion → chữ được viết/khắc vào (bia, nhẫn…)."},
    {q:"Đoán nghĩa từ mới: <b>revoke</b> (a license)", o:["Thu hồi, huỷ bỏ","Cấp mới","Gia hạn","Nói lớn"], a:0, e:"re (lại) + voke (gọi) → gọi lại → thu hồi."},
    {q:"Đoán nghĩa từ mới: <b>introspection</b>", o:["Sự tự xem xét nội tâm","Sự kiểm tra hàng hoá","Lời giới thiệu","Sự tôn trọng"], a:0, e:"intro (vào trong) + spect (nhìn) + -ion → nhìn vào bên trong chính mình."}
  ]
},
{ id:8, icon:"🚚", title:"Gốc Latin: mang, dẫn, ném, kéo", short:"Mang · dẫn · ném · kéo", lv:3,
  intro:"Những gốc từ chỉ chuyển động vật lý. Khi kết hợp với tiền tố (bài 2 và 4), chúng tạo ra hàng chục từ trừu tượng: report, reduce, reject, interrupt, distract…",
  items:[
    {f:"port", t:"r", m:"mang, chở", o:"Latin portare", ex:[
      ["transport","trans+port","vận chuyển","mang qua"],["export","ex+port","xuất khẩu"],["import","im2+port","nhập khẩu"],
      ["portable","port+able","di động, xách tay","mang theo được"],["report","re+port","báo cáo","mang (tin) trở lại"]]},
    {f:"duc / duct", t:"r", m:"dẫn dắt", o:"Latin ducere", ex:[
      ["produce","pro+duce","sản xuất","dẫn ra phía trước"],["educate","e+duc+ate","giáo dục","dẫn (tiềm năng) ra ngoài"],
      ["conductor","con+duct+or","nhạc trưởng; chất dẫn điện","người dẫn mọi người cùng nhau"],["introduce","intro+duce","giới thiệu","dẫn vào trong"],
      ["reduce","re+duce","giảm","dẫn lùi lại"]]},
    {f:"ject", t:"r", m:"ném", o:"Latin iacere", ex:[
      ["reject","re+ject","từ chối","ném trả lại"],["project","pro+ject","dự án; chiếu (hình)","ném về phía trước"],
      ["inject","in2+ject","tiêm","ném vào trong"],["eject","e+ject","đẩy ra, bật ra","ném ra ngoài"]]},
    {f:"rupt", t:"r", m:"vỡ, gãy", o:"Latin rumpere", ex:[
      ["interrupt","inter+rupt","ngắt lời, gián đoạn","phá vỡ ở giữa"],["erupt","e+rupt","phun trào","vỡ tung ra"],
      ["bankrupt","bank+rupt","phá sản","bàn (đổi tiền) bị gãy"],["corrupt","cor+rupt","tham nhũng; hư hỏng","vỡ hoàn toàn"],["disrupt","dis+rupt","làm gián đoạn","vỡ tách ra"]]},
    {f:"tract", t:"r", m:"kéo", o:"Latin trahere", ex:[
      ["attract","at+tract","thu hút","kéo về phía mình"],["tractor","tract+or","máy kéo"],["extract","ex+tract","chiết xuất, rút ra","kéo ra ngoài"],
      ["distract","dis+tract","làm xao nhãng","kéo đi chỗ khác"],["contract","con+tract","hợp đồng; co lại","kéo lại với nhau"]]},
    {f:"mit / miss", t:"r", m:"gửi, cho đi", o:"Latin mittere", ex:[
      ["transmit","trans+mit","truyền đi","gửi qua"],["submit","sub+mit","nộp; chịu khuất phục","đặt xuống dưới (quyền người khác)"],
      ["mission","miss+ion","nhiệm vụ","sự được cử đi"],["dismiss","dis+miss","giải tán; sa thải","cho đi xa"],["permit","per+mit","cho phép","cho đi xuyên qua"]]},
    {f:"pel / puls", t:"r", m:"đẩy, thúc", o:"Latin pellere", ex:[
      ["expel","ex+pel","trục xuất, đuổi học","đẩy ra ngoài"],["compel","com+pel","ép buộc","đẩy hoàn toàn"],
      ["propeller","pro+pell+er","cánh quạt (tàu, máy bay)","vật đẩy về phía trước"],["compulsory","com+puls+ory","bắt buộc"],
      ["impulse","im2+puls+x_e","sự bốc đồng; xung lực","cú đẩy vào trong"]]},
    {f:"pend / pens", t:"r", m:"treo; cân (tiền)", o:"Latin pendere", ex:[
      ["depend","de+pend","phụ thuộc","treo xuống từ"],["suspend","sus+pend","treo; đình chỉ","treo bên dưới"],["pendant","pend+ant","mặt dây chuyền","vật treo"],
      ["expensive","ex+pens+ive","đắt","cân (tiền) ra nhiều"],["independent","in+de+pend+ent","độc lập","không treo vào ai"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>deport</b>", o:["Trục xuất","Nhập cảnh","Cảng biển","Báo cáo"], a:0, e:"de (rời khỏi) + port (mang) → mang ai đó ra khỏi đất nước."},
    {q:"Đoán nghĩa từ mới: <b>abduct</b>", o:["Bắt cóc","Giáo dục","Dẫn đường","Thu nhỏ"], a:0, e:"ab (rời xa) + duct (dẫn) → dẫn đi mất."},
    {q:"Đoán nghĩa từ mới: <b>retract</b> (a statement)", o:["Rút lại","Ký kết","Thu hút","Trích dẫn"], a:0, e:"re (lại) + tract (kéo) → kéo trở lại."},
    {q:"Đoán nghĩa từ mới: <b>intermission</b>", o:["Giờ giải lao giữa buổi","Nhiệm vụ quốc tế","Sự cho phép","Sự truyền tín hiệu"], a:0, e:"inter (giữa) + miss (cho đi) + -ion → khoảng thời gian “thả ra” giữa buổi diễn."}
  ]
},
{ id:9, icon:"🏗️", title:"Gốc Latin: xây, làm, đến, xoay, lấy, đặt", short:"Xây · làm · đến · xoay", lv:3,
  intro:"Thêm 8 gốc Latin cực kỳ năng suất. Nhiều từ trong Oxford 3000/5000 như structure, effect, event, version, accept, position, consequence đều nằm trong bài này.",
  items:[
    {f:"struct", t:"r", m:"xây dựng", o:"Latin struere", ex:[
      ["construct","con+struct","xây dựng","xây cùng nhau"],["structure","struct+ure","cấu trúc"],["destruction","de+struct+ion","sự phá huỷ","gỡ bỏ cái đã xây"],
      ["instruct","in2+struct","hướng dẫn","xây (kiến thức) vào trong"],["infrastructure","infra+struct+ure","cơ sở hạ tầng","cấu trúc nằm bên dưới"]]},
    {f:"fac / fact / fect", t:"r", m:"làm", o:"Latin facere", ex:[
      ["factory","fact+ory","nhà máy","nơi làm ra"],["manufacture","manu+fact+ure","sản xuất","làm bằng tay"],["effect","ef+fect","tác động, hiệu ứng","cái được làm ra"],
      ["perfect","per+fect","hoàn hảo","làm trọn vẹn"],["defect","de+fect","khiếm khuyết","làm thiếu"]]},
    {f:"ven / vent", t:"r", m:"đến", o:"Latin venire", ex:[
      ["invent","in2+vent","phát minh","đến (gặp được ý tưởng)"],["event","e+vent","sự kiện","điều đến ra"],["prevent","pre+vent","ngăn chặn","đến trước (để chặn)"],
      ["convention","con+vent+ion","hội nghị; quy ước","cùng đến"],["adventure","ad+vent+ure","cuộc phiêu lưu","điều sắp đến"]]},
    {f:"vert / vers", t:"r", m:"xoay, chuyển", o:"Latin vertere", ex:[
      ["convert","con+vert","chuyển đổi","xoay hoàn toàn"],["version","vers+ion","phiên bản","một lần xoay (biến đổi)"],
      ["introvert","intro+vert","người hướng nội","xoay vào trong"],["extrovert","extro+vert","người hướng ngoại","xoay ra ngoài"],
      ["anniversary","anni+vers+ary","ngày kỷ niệm","năm quay vòng lại"]]},
    {f:"cap / cept / ceive", t:"r", m:"lấy, nắm, nhận", o:"Latin capere", ex:[
      ["capture","capt+ure","bắt giữ"],["accept","ac+cept","chấp nhận","nhận về phía mình"],["except","ex+cept","ngoại trừ","lấy ra ngoài"],
      ["receive","re+ceive","nhận","lấy lại"],["capable","cap+able","có khả năng","có thể nắm được"]]},
    {f:"pos / pon", t:"r", m:"đặt", o:"Latin ponere", ex:[
      ["position","pos+ition","vị trí","chỗ được đặt"],["opponent","op+pon+ent","đối thủ","người đặt (mình) đối diện"],
      ["deposit","de+pos+it2","tiền gửi; đặt cọc","đặt xuống"],["compose","com+pose","sáng tác; cấu thành","đặt cùng nhau"],["expose","ex+pose","phơi bày","đặt ra ngoài"]]},
    {f:"sequ / secut", t:"r", m:"theo sau", o:"Latin sequi", ex:[
      ["sequence","sequ+ence","trình tự, chuỗi"],["consequence","con+sequ+ence","hậu quả","điều theo sau"],
      ["consecutive","con+secut+ive","liên tiếp","nối nhau theo sau"],["subsequent","sub+sequ+ent","tiếp theo, sau đó"]]},
    {f:"cred", t:"r", m:"tin", o:"Latin credere", ex:[
      ["credit","cred+it2","tín dụng; uy tín","điều được tin"],["credible","cred+ible","đáng tin"],["incredible","in+cred+ible","khó tin; tuyệt vời","không thể tin"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>reconstruct</b>", o:["Xây dựng lại, tái hiện","Phá huỷ","Hướng dẫn","Cấu trúc"], a:0, e:"re (lại) + con + struct (xây)."},
    {q:"Đoán nghĩa từ mới: <b>intervene</b>", o:["Can thiệp","Phát minh","Tránh xa","Phỏng vấn"], a:0, e:"inter (giữa) + ven (đến) + e → đến ở giữa (một sự việc)."},
    {q:"Đoán nghĩa từ mới: <b>irreversible</b>", o:["Không thể đảo ngược","Có thể đảo ngược","Phiên bản mới","Hướng nội"], a:0, e:"ir (không) + re + vers (xoay) + ible (có thể)."},
    {q:"Đoán nghĩa từ mới: <b>intercept</b>", o:["Chặn giữa đường","Chấp nhận","Ngoại trừ","Nhận hàng"], a:0, e:"inter (giữa) + cept (lấy) → bắt lấy ở giữa đường."},
    {q:"Đoán nghĩa từ mới: <b>incredulous</b> (look)", o:["Hoài nghi, không tin","Đáng tin","Tuyệt vời","Có tín dụng"], a:0, e:"in (không) + cred (tin) + -ulous (có xu hướng) → tỏ ra không tin."}
  ]
},
{ id:10, icon:"🏛️", title:"Gốc Hy Lạp (Greek)", short:"Gốc Hy Lạp", lv:4,
  intro:"Tiếng Hy Lạp cổ cung cấp gốc cho phần lớn từ khoa học, công nghệ và học thuật: biology, telephone, psychology, geography… Các gốc Greek hay ghép với nhau như những khối LEGO.",
  items:[
    {f:"bio", t:"r", m:"sự sống", o:"Greek bios", ex:[
      ["biology","bio+logy","sinh học","môn học về sự sống"],["biography","bio+graph+y","tiểu sử","viết về cuộc đời"],
      ["antibiotic","anti+bio+tic","thuốc kháng sinh"],["biodiversity","bio+divers+ity","đa dạng sinh học"]]},
    {f:"graph / gram", t:"r", m:"viết, vẽ", o:"Greek graphein", ex:[
      ["photograph","photo+graph","bức ảnh","vẽ bằng ánh sáng"],["graphic","graph+ic","đồ hoạ"],["telegram","tele+gram","bức điện tín","chữ gửi từ xa"],
      ["grammar","gram+mar","ngữ pháp","nghệ thuật viết chữ"],["calligraphy","calli+graph+y","thư pháp","viết đẹp"]]},
    {f:"log / logy / logue", t:"r", m:"lời nói, lý lẽ; môn học", o:"Greek logos", n:"-logy thường = “môn học về…”; -logue = “lời nói”.", ex:[
      ["logic","log+ic","lôgic, lý lẽ"],["apology","apo+logy","lời xin lỗi","lời nói để biện hộ"],
      ["ecology","eco+logy","sinh thái học","môn học về “ngôi nhà” (môi trường)"],["catalogue","cata+logue","danh mục","liệt kê từng thứ"]]},
    {f:"phon", t:"r", m:"âm thanh", o:"Greek phone", ex:[
      ["telephone","tele+phone","điện thoại","âm thanh từ xa"],["phonetics","phon+etics","ngữ âm học"],["headphone","head+phone","tai nghe"],
      ["saxophone","saxo+phone","kèn saxophone","nhạc cụ của ông Sax"]]},
    {f:"tele", t:"p", m:"xa", o:"Greek tele", ex:[
      ["television","tele+vis+ion","tivi","thấy từ xa"],["telescope","tele+scope","kính thiên văn","nhìn xa"],
      ["telepathy","tele+path+y","thần giao cách cảm","cảm nhận từ xa"],["teleport","tele+port","dịch chuyển tức thời","mang đi xa"]]},
    {f:"chron", t:"r", m:"thời gian", o:"Greek chronos", ex:[
      ["chronic","chron+ic","mãn tính","kéo dài theo thời gian"],["chronological","chrono+logic+al","theo trình tự thời gian"],
      ["synchronize","syn+chron+ize","đồng bộ hoá"],["chronicle","chron+icle","biên niên sử"]]},
    {f:"geo", t:"r", m:"trái đất, đất", o:"Greek ge", ex:[
      ["geography","geo+graph+y","địa lý","mô tả trái đất"],["geology","geo+logy","địa chất học"],["geometry","geo+metry","hình học","đo đạc đất"],
      ["geothermal","geo+therm+al","địa nhiệt","nhiệt từ lòng đất"]]},
    {f:"photo", t:"r", m:"ánh sáng", o:"Greek phos, photos", ex:[
      ["photograph","photo+graph","bức ảnh"],["photosynthesis","photo+synthesis","quang hợp","tổng hợp nhờ ánh sáng"],["photocopy","photo+copy","bản photo"],
      ["photogenic","photo+gen+ic","ăn ảnh"]]},
    {f:"psych", t:"r", m:"tâm trí, linh hồn", o:"Greek psyche", n:"Chữ p đầu không phát âm: psychology /saɪˈkɒl.ə.dʒi/.", ex:[
      ["psychology","psycho+logy","tâm lý học"],["psychiatrist","psych+iatr+ist","bác sĩ tâm thần","người chữa bệnh tâm trí"],["psychic","psych+ic","nhà ngoại cảm; thuộc tâm linh"]]},
    {f:"scope", t:"r", m:"nhìn, quan sát", o:"Greek skopein", ex:[
      ["microscope","micro+scope","kính hiển vi"],["telescope","tele+scope","kính thiên văn"],["horoscope","horo+scope","lá số tử vi","nhìn vào giờ (sinh)"],
      ["periscope","peri+scope","kính tiềm vọng","nhìn xung quanh"]]},
    {f:"metr / meter", t:"r", m:"đo", o:"Greek metron", ex:[
      ["thermometer","thermo+meter","nhiệt kế","đo nhiệt"],["kilometer","kilo+meter","ki-lô-mét","nghìn mét"],
      ["symmetry","sym+metry","sự đối xứng","đo bằng nhau"],["speedometer","speedo+meter","đồng hồ tốc độ"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>biometric</b> (data)", o:["Sinh trắc học (đo đặc điểm cơ thể)","Dữ liệu địa lý","Dữ liệu thời gian","Dữ liệu âm thanh"], a:0, e:"bio (sự sống) + metr (đo) + ic → dấu vân tay, khuôn mặt…"},
    {q:"Đoán nghĩa từ mới: <b>chronometer</b>", o:["Đồng hồ đo thời gian chính xác","Nhiệt kế","Thước đo đất","Máy ghi âm"], a:0, e:"chrono (thời gian) + meter (đo)."},
    {q:"Đoán nghĩa từ mới: <b>phonology</b>", o:["Âm vị học (nghiên cứu hệ thống âm)","Nghiên cứu điện thoại","Ngữ pháp học","Tâm lý học"], a:0, e:"phono (âm thanh) + logy (môn học)."},
    {q:"Đoán nghĩa từ mới: <b>telegraph</b>", o:["Máy điện báo","Biểu đồ","Kính thiên văn","Ảnh chụp"], a:0, e:"tele (xa) + graph (viết) → viết (gửi tin) đi xa."}
  ]
},
{ id:11, icon:"🎓", title:"Gốc nâng cao: sự sống, cơ thể & giá trị", short:"Nâng cao", lv:5,
  intro:"Bài cuối dành cho trình độ B2–C1: các gốc từ về tốt/xấu, sống/chết, tay/chân, yêu/sợ và quyền lực. Đây là những từ thường gặp trong IELTS Reading, báo chí và văn bản học thuật.",
  items:[
    {f:"bene", t:"p", m:"tốt", o:"Latin bene", ex:[
      ["benefit","bene+fit","lợi ích","làm điều tốt"],["beneficial","bene+fic+ial","có lợi"],["benevolent","bene+vol+ent","nhân từ","muốn điều tốt"],
      ["benefactor","bene+fact+or","nhà hảo tâm","người làm điều tốt"]]},
    {f:"mal", t:"p", m:"xấu, tồi", o:"Latin male", ex:[
      ["malfunction","mal+function","sự trục trặc","hoạt động tồi"],["malnutrition","mal+nutrition","suy dinh dưỡng"],
      ["malicious","mal+icious","ác ý, độc hại"],["malware","mal+ware","phần mềm độc hại"]]},
    {f:"mort", t:"r", m:"chết", o:"Latin mors, mortis", ex:[
      ["mortal","mort+al","phải chết; người trần"],["immortal","im+mort+al","bất tử"],["mortgage","mort+gage","khoản vay thế chấp","“lời cam kết chết” – hết hiệu lực khi trả xong nợ"],
      ["postmortem","post+mortem","khám nghiệm tử thi","sau cái chết"]]},
    {f:"vit / viv", t:"r", m:"sống", o:"Latin vita, vivere", ex:[
      ["vital","vit+al","sống còn, thiết yếu"],["vitamin","vit+amin","vitamin","chất cần cho sự sống"],["survival","sur+viv+al","sự sống sót","sống vượt qua"],
      ["vivid","viv+id","sống động"]]},
    {f:"manu / mani", t:"r", m:"tay", o:"Latin manus", ex:[
      ["manual","manu+al","thủ công; sách hướng dẫn","bằng tay"],["manicure","mani+cure","làm móng tay","chăm sóc tay"],
      ["manuscript","manu+script","bản thảo","viết tay"],["manipulate","mani+pul+ate","thao túng; điều khiển","nắm trong tay"]]},
    {f:"ped / pod", t:"r", m:"chân", o:"Latin pes, pedis / Greek pous, podos", ex:[
      ["pedal","ped+al","bàn đạp"],["pedestrian","ped+estrian","người đi bộ"],["centipede","centi+pede","con rết","trăm chân"],
      ["podium","pod+ium","bục (phát biểu, nhận giải)","chỗ đặt chân"]]},
    {f:"corp / corpor", t:"r", m:"thân thể", o:"Latin corpus", ex:[
      ["corporation","corpor+ation","tập đoàn","nhiều người hợp thành một thể"],["corporal","corpor+al","thuộc thân thể (corporal punishment = nhục hình)"],
      ["incorporate","in2+corpor+ate","kết hợp, sáp nhập","đưa vào cùng một thể"],["corpse","corps+x_e","xác chết"]]},
    {f:"phil", t:"r", m:"yêu, thích", o:"Greek philos", ex:[
      ["philosophy","philo+soph+y","triết học","yêu sự thông thái"],["philanthropy","phil+anthrop+y","lòng từ thiện","yêu con người"],
      ["bibliophile","biblio+phile","người mê sách"],["Philadelphia","phil+adelph+ia","thành phố Philadelphia","“tình anh em”"]]},
    {f:"path", t:"r", m:"cảm xúc; bệnh", o:"Greek pathos", ex:[
      ["sympathy","sym+path+y","sự cảm thông"],["empathy","em+path+y","sự thấu cảm","cảm nhận từ bên trong"],["apathy","a+path+y","sự thờ ơ","không cảm xúc"],
      ["pathology","patho+logy","bệnh học"]]},
    {f:"phob", t:"r", m:"sợ", o:"Greek phobos", ex:[
      ["arachnophobia","arachno+phob+ia","chứng sợ nhện"],["claustrophobia","claustro+phob+ia","chứng sợ không gian hẹp"],
      ["technophobia","techno+phob+ia","nỗi sợ công nghệ"],["xenophobia","xeno+phob+ia","sự bài ngoại","sợ người lạ"]]},
    {f:"demo / -cracy", t:"r", m:"người dân / sự cai trị", o:"Greek demos / kratos", ex:[
      ["democracy","demo+cracy","nền dân chủ","dân cai trị"],["demographic","demo+graph+ic","thuộc nhân khẩu học","mô tả dân số"],
      ["bureaucracy","bureau+cracy","bộ máy quan liêu","bàn giấy cai trị"],["aristocracy","aristo+cracy","tầng lớp quý tộc","người giỏi nhất cai trị"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>malpractice</b>", o:["Sơ suất nghề nghiệp (làm sai chuyên môn)","Luyện tập chăm chỉ","Thực hành tốt","Phòng khám"], a:0, e:"mal (tồi) + practice (hành nghề)."},
    {q:"Đoán nghĩa từ mới: <b>mortality</b> (rate)", o:["Tỷ lệ tử vong","Tỷ lệ sinh","Tỷ lệ thất nghiệp","Tỷ lệ tăng trưởng"], a:0, e:"mort (chết) + al + -ity (danh từ)."},
    {q:"Đoán nghĩa từ mới: <b>revitalize</b>", o:["Làm hồi sinh, tiếp thêm sức sống","Làm suy yếu","Kiểm tra lại","Ghi nhớ"], a:0, e:"re (lại) + vit (sống) + al + -ize (làm cho)."},
    {q:"Biết <b>manicure</b> là làm móng tay, vậy <b>pedicure</b> là gì?", o:["Làm móng chân","Chữa bệnh tay","Đạp xe","Người đi bộ"], a:0, e:"ped (chân) + cure (chăm sóc)."},
    {q:"Ghép kiến thức nhiều bài: <b>benediction</b> nghĩa là?", o:["Lời chúc phúc","Lời nguyền","Từ điển","Phán quyết"], a:0, e:"bene (tốt) + dict (nói) + -ion → lời nói tốt lành."}
  ]
},
{ id:12, icon:"🏃", title:"Gốc Latin: đứng, đi, chạy, mang, giữ", short:"Đứng · đi · chạy · giữ", lv:3,
  intro:"Tám gốc chỉ tư thế và chuyển động – những gốc xuất hiện dày đặc trong từ vựng học thuật: assist, process, progress, emotion, current, transfer, attend, maintain… Kết hợp với các tiền tố ở bài 2 và 4, chúng tạo ra hàng trăm từ.",
  items:[
    {f:"sta / sist / stit", t:"r", m:"đứng", o:"Latin stare, sistere", ex:[
      ["assist","as+sist","giúp đỡ","đứng bên cạnh"],["resist","re+sist","chống lại","đứng lại (để chống)"],["insist","in2+sist","khăng khăng, nài nỉ","đứng lì vào"],
      ["stable","sta+ble","ổn định, vững","có thể đứng vững"],["status","stat+us","địa vị, tình trạng","chỗ đứng"],["institute","in2+stit+ute","viện; thành lập","dựng vào"]]},
    {f:"ced / ceed / cess", t:"r", m:"đi; nhường", o:"Latin cedere", n:"Ba cách viết: -cede (precede, concede), -ceed (exceed, proceed, succeed), -cess (danh từ: access, process, success).", ex:[
      ["exceed","ex+ceed","vượt quá","đi ra ngoài (giới hạn)"],["precede","pre+cede","đi trước, xảy ra trước"],["access","ac+cess","sự tiếp cận; truy cập","đi đến"],
      ["process","pro+cess","quá trình","sự đi tới"],["success","suc+cess","sự thành công","điều đến tiếp theo (kết quả)"]]},
    {f:"grad / gress", t:"r", m:"bước; bậc", o:"Latin gradi, gradus", ex:[
      ["aggressive","ag+gress+ive","hung hăng","bước tới (để tấn công)"],["congress","con+gress","quốc hội, đại hội","cùng bước đến (họp)"],["gradual","gradu+al","dần dần","từng bậc một"],
      ["graduate","gradu+ate","tốt nghiệp","bước lên bậc (học vị)"],["upgrade","up+grade","nâng cấp","lên bậc"]]},
    {f:"mov / mot / mob", t:"r", m:"chuyển động", o:"Latin movere, motus", ex:[
      ["motion","mot+ion","sự chuyển động"],["emotion","e+mot+ion","cảm xúc","sự khuấy động ra ngoài"],["remote","re+mote","xa xôi; điều khiển từ xa","bị dời đi xa"],
      ["mobile","mob+ile","di động","có thể chuyển động"],["motivate","motiv+ate","thúc đẩy, tạo động lực","làm cho chuyển động"],["remove","re+move","dời đi, loại bỏ"]]},
    {f:"cur / curr / curs", t:"r", m:"chạy", o:"Latin currere, cursus", ex:[
      ["current","curr+ent","hiện tại; dòng chảy","đang chạy"],["occur","oc+cur","xảy ra","chạy tới trước mặt"],["excursion","ex+curs+ion","chuyến tham quan","chạy ra ngoài"],
      ["currency","curr+ency","tiền tệ","thứ lưu thông (chạy qua tay)"],["recur","re+cur","tái diễn","chạy lại"]]},
    {f:"fer", t:"r", m:"mang", o:"Latin ferre", ex:[
      ["transfer","trans+fer","chuyển (tiền, người…)","mang qua"],["offer","of+fer","đề nghị, mời","mang đến trước mặt"],["prefer","pre+fer","thích hơn","mang lên trước"],
      ["refer","re+fer","nhắc đến; tham khảo","mang trở lại"],["conference","con+fer+ence","hội nghị","mang (ý kiến) lại với nhau"],["differ","dif+fer","khác nhau","mang tách ra"]]},
    {f:"tend / tens / tent", t:"r", m:"căng ra; hướng tới", o:"Latin tendere", ex:[
      ["extend","ex+tend","kéo dài, mở rộng","căng ra"],["attend","at+tend","tham dự; chú ý tới","hướng (tâm trí) đến"],["attention","at+tent+ion","sự chú ý"],
      ["intend","in2+tend","dự định","hướng vào"],["tension","tens+ion","sự căng thẳng"],["pretend","pre+tend","giả vờ","giăng ra phía trước (để che)"]]},
    {f:"tain / ten", t:"r", m:"giữ", o:"Latin tenere", ex:[
      ["contain","con+tain","chứa đựng","giữ cùng nhau"],["maintain","main+tain","duy trì; bảo dưỡng","giữ bằng tay"],["obtain","ob+tain","đạt được","giữ lấy"],
      ["retain","re+tain","giữ lại"],["sustain","sus+tain","duy trì, chống đỡ","giữ từ bên dưới"],["tenant","ten+ant","người thuê nhà","người nắm giữ"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>recede</b> (the flood waters receded)", o:["Rút xuống, lùi lại","Dâng cao","Đóng băng","Chảy xiết"], a:0, e:"re (lùi lại) + cede (đi) → đi lùi lại."},
    {q:"Đoán nghĩa từ mới: <b>persistent</b>", o:["Kiên trì, dai dẳng","Thoáng qua","Lười biếng","Dễ thay đổi"], a:0, e:"per (suốt) + sist (đứng) + ent → đứng vững suốt."},
    {q:"Đoán nghĩa từ mới: <b>mobilize</b>", o:["Huy động","Giữ yên","Phá huỷ","Lưu trữ"], a:0, e:"mob (chuyển động) + il + ize (làm cho) → làm cho chuyển động, huy động lực lượng."},
    {q:"Đoán nghĩa từ mới: <b>detain</b>", o:["Giam giữ, giữ lại","Thả ra","Mang theo","Chạy trốn"], a:0, e:"de (xuống, rời) + tain (giữ) → giữ lại không cho đi."}
  ]
},
{ id:13, icon:"💡", title:"Gốc Latin: hỏi, chọn, biết, nhớ, thở", short:"Hỏi · chọn · biết · nhớ", lv:3,
  intro:"Nhóm gốc về hoạt động trí óc: hỏi (question), chọn (select), biết (recognize), ghi dấu (sign), nhớ (memory), so sánh (similar)… cùng hai gốc rất thú vị là spir (thở → inspire) và nat (sinh ra → native, nature).",
  items:[
    {f:"quer / quest / quir", t:"r", m:"hỏi; tìm", o:"Latin quaerere", ex:[
      ["question","quest+ion","câu hỏi"],["request","re+quest","yêu cầu","hỏi lại"],["require","re+quire","đòi hỏi","tìm lại (cái cần)"],
      ["acquire","ac+quire","đạt được, thu nhận","tìm về cho mình"],["conquer","con+quer","chinh phục","tìm kiếm (giành lấy) hoàn toàn"],["inquiry","in2+quir+y","cuộc điều tra; câu hỏi","sự hỏi vào"]]},
    {f:"lect / leg / lig", t:"r", m:"chọn; đọc; gom", o:"Latin legere", ex:[
      ["select","se+lect","lựa chọn","chọn riêng ra"],["elect","e+lect","bầu chọn","chọn ra"],["lecture","lect+ure","bài giảng","sự đọc (to)"],
      ["intellect","intel+lect","trí tuệ","chọn giữa (phân biệt được)"],["neglect","neg+lect","sao nhãng, bỏ bê","không gom nhặt"],["eligible","e+lig+ible","đủ điều kiện","có thể được chọn ra"]]},
    {f:"cogn / gnos", t:"r", m:"biết", o:"Latin cognoscere · Greek gnōsis", ex:[
      ["recognize","re+cogn+ize","nhận ra","biết lại"],["cognitive","cogn+itive","thuộc nhận thức"],["diagnose","dia+gnose","chẩn đoán","biết xuyên qua"],
      ["incognito","in+cogn+ito","ẩn danh","không được biết đến"]]},
    {f:"sign", t:"r", m:"dấu hiệu", o:"Latin signum", ex:[
      ["signal","sign+al","tín hiệu"],["signature","sign+ature","chữ ký"],["design","de+sign","thiết kế","vạch dấu ra"],
      ["significant","sign+ific+ant","quan trọng, đáng kể","tạo ra dấu hiệu"],["assign","as+sign","giao (việc), phân công","đánh dấu cho"]]},
    {f:"spir", t:"r", m:"thở", o:"Latin spirare", n:"Sau ex-, chữ s của spir bị lược: ex + spire → expire.", ex:[
      ["inspire","in2+spire","truyền cảm hứng","thổi vào"],["spirit","spir+it2","tinh thần","hơi thở"],["respiratory","re+spir+atory","thuộc hô hấp","thở lại liên tục"],
      ["aspire","a2+spire","khao khát","thở hướng về"],["conspire","con+spire","âm mưu","thở cùng nhau"],["expire","ex+pire","hết hạn","thở ra (hơi cuối cùng)"]]},
    {f:"memor / mem", t:"r", m:"nhớ", o:"Latin memor, memorari", ex:[
      ["memory","memor+y","trí nhớ; kỷ niệm"],["memorize","memor+ize","học thuộc lòng"],["memorable","memor+able","đáng nhớ"],
      ["commemorate","com+memor+ate","tưởng niệm","cùng nhớ"],["remember","re+member","nhớ","nhớ lại"]]},
    {f:"simil / simul / sembl", t:"r", m:"giống; cùng lúc", o:"Latin similis, simul", ex:[
      ["similar","simil+ar","tương tự"],["simulate","simul+ate","mô phỏng","làm cho giống"],["simultaneous","simul+taneous","đồng thời","cùng một lúc"],
      ["resemble","re+semble","giống với"],["assimilate","as+simil+ate","đồng hoá; tiếp thu","làm cho giống với"]]},
    {f:"nat", t:"r", m:"sinh ra", o:"Latin nasci, natus", ex:[
      ["native","nat+ive","bản xứ","thuộc nơi sinh ra"],["nation","nat+ion","quốc gia, dân tộc","những người cùng sinh ra (một nơi)"],["nature","nat+ure","thiên nhiên; bản chất","cái sinh ra sẵn"],
      ["innate","in2+nate","bẩm sinh","sinh ra đã ở bên trong"],["prenatal","pre+nat+al","trước khi sinh"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>unquestionable</b>", o:["Không thể nghi ngờ","Đáng ngờ","Chưa được hỏi","Hay đặt câu hỏi"], a:0, e:"un (không) + quest (hỏi) + ion + able (có thể) → không thể đặt câu hỏi (nghi ngờ)."},
    {q:"Đoán nghĩa từ mới: <b>selective</b>", o:["Có chọn lọc","Ngẫu nhiên","Bắt buộc","Tập thể"], a:0, e:"se (riêng ra) + lect (chọn) + ive → có xu hướng chọn riêng."},
    {q:"Đoán nghĩa từ mới: <b>respiration</b>", o:["Sự hô hấp","Sự truyền cảm hứng","Sự hết hạn","Sự đổ mồ hôi"], a:0, e:"re + spir (thở) + ation → sự thở."},
    {q:"Đoán nghĩa từ mới: <b>dissimilar</b>", o:["Không giống nhau","Giống hệt","Đồng thời","Mô phỏng"], a:0, e:"dis (không) + simil (giống) + ar."},
    {q:"Đoán nghĩa từ mới: <b>postnatal</b> (care)", o:["Sau khi sinh","Trước khi sinh","Trong lúc mang thai","Thuộc quốc gia"], a:0, e:"post (sau) + nat (sinh ra) + al."}
  ]
},
{ id:14, icon:"🗜️", title:"Gốc Latin: giữ, gấp, ép, đầy, cuộn, đóng", short:"Giữ · gấp · ép · đầy", lv:4,
  intro:"Những gốc mô tả hành động vật lý (gấp, ép, làm đầy, nới lỏng, cuộn, đóng) nhưng phần lớn từ tạo ra lại mang nghĩa trừu tượng: apply, express, complete, solution, involve, contribute, conclude… Hiểu nghĩa gốc giúp bạn “thấy” được hình ảnh phía sau từ.",
  items:[
    {f:"serv", t:"r", m:"giữ gìn; phục vụ", o:"Latin servare (giữ) · servire (phục vụ)", n:"Thực ra là hai gốc gần âm: servare = giữ (preserve, conserve, reserve, observe) và servire = phục vụ (servant, service).", ex:[
      ["preserve","pre+serve","bảo tồn, giữ gìn","giữ trước"],["conserve","con+serve","bảo tồn; tiết kiệm","giữ trọn vẹn"],["reserve","re+serve","đặt trước; dự trữ","giữ lại"],
      ["observe","ob+serve","quan sát; tuân thủ","giữ (mắt) hướng về"],["servant","serv+ant","người hầu","người phục vụ"],["service","serv+ice","dịch vụ"]]},
    {f:"plic / ply / plex", t:"r", m:"gấp; đan", o:"Latin plicare, plectere", ex:[
      ["complicate","com+plic+ate","làm phức tạp","gấp vào nhau"],["apply","ap+ply","áp dụng; nộp đơn","gấp vào, gắn vào"],["imply","im2+ply","ngụ ý","gấp (ý) vào trong"],
      ["duplicate","du+plic+ate","sao chép, nhân đôi","gấp đôi"],["explicit","ex+plic+it2","rõ ràng, tường minh","mở nếp gấp ra"],["employ","em+ploy","thuê (người); sử dụng","gấp vào (công việc)"]]},
    {f:"press", t:"r", m:"ép, ấn", o:"Latin premere, pressus", ex:[
      ["pressure","press+ure","áp lực"],["express","ex+press","bày tỏ","ép ra ngoài"],["impress","im2+press","gây ấn tượng","ấn vào"],
      ["depress","de+press","làm chán nản","ấn xuống"],["compress","com+press","nén","ép lại với nhau"],["oppress","op+press","áp bức","đè lên"]]},
    {f:"plen / plet / ple", t:"r", m:"đầy", o:"Latin plere, plenus", ex:[
      ["complete","com+plete","hoàn thành; đầy đủ","làm đầy trọn vẹn"],["deplete","de+plete","làm cạn kiệt","lấy khỏi chỗ đầy"],["plenty","plen+ty","nhiều, dồi dào"],
      ["supplement","sup+ple+ment","phần bổ sung","làm đầy thêm từ dưới"],["implement","im2+ple+ment","thực hiện","làm đầy vào"]]},
    {f:"solv / solu", t:"r", m:"nới lỏng; tháo gỡ", o:"Latin solvere, solutus", ex:[
      ["solution","solu+tion","giải pháp; dung dịch","sự tháo gỡ"],["dissolve","dis+solve","hoà tan; giải thể","nới lỏng tách ra"],["resolve","re+solve","giải quyết; quyết tâm","tháo gỡ lại"],
      ["absolute","ab+solute","tuyệt đối","được tháo rời (không bị ràng buộc)"],["soluble","solu+ble","hoà tan được"]]},
    {f:"volv / volu", t:"r", m:"cuộn, lăn", o:"Latin volvere, volutus", ex:[
      ["involve","in2+volve","liên quan, bao gồm","cuộn vào"],["evolve","e+volve","tiến hoá, phát triển","cuộn ra, mở ra"],["revolve","re+volve","xoay quanh","lăn trở lại"],
      ["revolution","re+volut+ion","cuộc cách mạng; vòng quay"],["evolution","e+volut+ion","sự tiến hoá"]]},
    {f:"trib", t:"r", m:"ban cho; chia", o:"Latin tribuere", ex:[
      ["contribute","con+trib+ute","đóng góp","cùng ban ra"],["distribute","dis+trib+ute","phân phối","chia ra"],["attribute","at+trib+ute","quy cho; thuộc tính","ban cho (ai)"],
      ["tribute","trib+ute","sự tôn vinh","phần dâng tặng"]]},
    {f:"clud / clus", t:"r", m:"đóng", o:"Latin claudere, clausus", n:"include, exclude đã gặp ở bài 2 – cùng gốc này.", ex:[
      ["conclude","con+clude","kết luận; kết thúc","đóng lại hoàn toàn"],["conclusion","con+clus+ion","phần kết luận"],["exclusive","ex+clus+ive","độc quyền, dành riêng","đóng (người khác) ra ngoài"],
      ["seclude","se+clude","tách biệt","đóng riêng ra"],["include","in2+clude","bao gồm","đóng vào trong"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>impression</b>", o:["Ấn tượng","Áp lực","Sự nén","Sự bày tỏ"], a:0, e:"im (vào) + press (ấn) + ion → dấu ấn để lại."},
    {q:"Đoán nghĩa từ mới: <b>replenish</b>", o:["Bổ sung, làm đầy lại","Làm cạn","Thay thế","Đóng gói"], a:0, e:"re (lại) + plen (đầy) + ish → làm đầy lại."},
    {q:"Đoán nghĩa từ mới: <b>insoluble</b>", o:["Không hoà tan được; không giải được","Rất dễ tan","Đã được giải","Lỏng"], a:0, e:"in (không) + solu (tháo, tan) + ble (có thể)."},
    {q:"Đoán nghĩa từ mới: <b>redistribute</b>", o:["Phân phối lại","Thu gom","Đóng góp","Tôn vinh"], a:0, e:"re (lại) + dis + trib (chia) + ute."}
  ]
},
{ id:15, icon:"⚖️", title:"Gốc nâng cao: luật lệ, giá trị, xã hội & vũ trụ", short:"Luật · giá trị · xã hội", lv:4,
  intro:"Bài cuối mở rộng sang các gốc của đời sống xã hội: quy tắc (regulate), luật pháp (justice), giá trị (value), bình đẳng (equal), xã hội (society), thành phố – chính trị (politics) và… các vì sao (astronomy, disaster). Rất hay gặp trong báo chí và IELTS.",
  items:[
    {f:"rect / reg", t:"r", m:"thẳng; cai trị", o:"Latin regere, rectus", ex:[
      ["correct","cor+rect","đúng; sửa","làm thẳng hoàn toàn"],["direct","di+rect","trực tiếp; chỉ đạo","hướng thẳng"],["regular","regul+ar","đều đặn","theo quy tắc"],
      ["region","reg+ion","vùng, khu vực","phạm vi cai trị"],["regulate","regul+ate","điều tiết, quản lý"],["rectangle","rect+angle","hình chữ nhật","góc thẳng (vuông)"]]},
    {f:"gen / gener", t:"r", m:"sinh ra; loại", o:"Latin genus · Greek genos", ex:[
      ["generate","gener+ate","tạo ra"],["generation","gener+ation","thế hệ"],["general","gener+al","chung, tổng quát","thuộc cả loại"],
      ["regenerate","re+gener+ate","tái tạo"],["oxygen","oxy+gen","khí ô-xy","chất sinh ra axit (quan niệm thế kỷ 18)"]]},
    {f:"val / vail", t:"r", m:"mạnh; có giá trị", o:"Latin valere", ex:[
      ["value","val+ue","giá trị"],["valid","val+id","hợp lệ","có sức mạnh (hiệu lực)"],["evaluate","e+valu+ate","đánh giá","tìm ra giá trị"],
      ["available","a2+vail+able","có sẵn","có giá trị (để dùng)"],["invalid","in+val+id","không hợp lệ"]]},
    {f:"equ", t:"r", m:"bằng nhau", o:"Latin aequus", ex:[
      ["equal","equ+al","bằng nhau"],["equality","equ+al+ity","sự bình đẳng"],["equator","equ+ator","đường xích đạo","đường chia đều (Trái Đất)"],
      ["adequate","ad+equ+ate","đầy đủ","làm cho ngang bằng (yêu cầu)"],["equivalent","equi+val+ent","tương đương","giá trị bằng nhau"]]},
    {f:"jud / jur / jus", t:"r", m:"luật; xét xử", o:"Latin jus, judex", ex:[
      ["justice","just+ice","công lý"],["justify","just+ify","biện minh","làm cho đúng"],["prejudice","pre+jud+ice","định kiến","phán xét trước"],
      ["injury","in+jur+y","chấn thương","điều trái luật (gây hại)"],["jury","jur+y","bồi thẩm đoàn","nhóm người tuyên thệ"],["judicial","jud+icial","thuộc toà án"]]},
    {f:"soci", t:"r", m:"bạn đồng hành; xã hội", o:"Latin socius", ex:[
      ["social","soci+al","thuộc xã hội"],["society","soci+ety","xã hội"],["associate","as+soci+ate","liên kết, kết giao","kết bạn với"],
      ["sociable","soci+able","hoà đồng"],["sociology","socio+logy","xã hội học"]]},
    {f:"polis / polit", t:"r", m:"thành phố; công dân", o:"Greek polis, politēs", ex:[
      ["politics","polit+ics","chính trị","việc của công dân"],["policy","pol+icy","chính sách"],["police","pol+ice","cảnh sát","(bộ máy) giữ trật tự thành phố"],
      ["metropolis","metro+polis","đại đô thị","thành phố mẹ"],["cosmopolitan","cosmo+polit+an","mang tính quốc tế","công dân của thế giới"]]},
    {f:"astr / aster", t:"r", m:"ngôi sao", o:"Greek astron, astēr", ex:[
      ["astronomy","astro+nomy","thiên văn học","quy luật của các vì sao"],["astronaut","astro+naut","phi hành gia","thuỷ thủ của các vì sao"],["disaster","dis+aster","thảm hoạ","sao xấu (điềm gở)"],
      ["asterisk","aster+isk","dấu hoa thị (*)","ngôi sao nhỏ"],["astrology","astro+logy","chiêm tinh học"]]}
  ],
  challenge:[
    {q:"Đoán nghĩa từ mới: <b>deregulate</b>", o:["Bãi bỏ quy định","Ban hành luật","Làm cho đều","Cai trị"], a:0, e:"de (gỡ bỏ) + regul (quy tắc) + ate."},
    {q:"Đoán nghĩa từ mới: <b>inequality</b>", o:["Sự bất bình đẳng","Sự bình đẳng","Đường xích đạo","Sự tương đương"], a:0, e:"in (không) + equ (bằng) + al + ity."},
    {q:"Đoán nghĩa từ mới: <b>unjust</b>", o:["Bất công","Công bằng","Đúng giờ","Hợp pháp"], a:0, e:"un (không) + just (đúng, công bằng)."},
    {q:"Đoán nghĩa từ mới: <b>astrophysics</b>", o:["Vật lý thiên văn","Chiêm tinh học","Địa vật lý","Vật lý hạt nhân"], a:0, e:"astro (ngôi sao) + physics (vật lý)."}
  ]
}

];

// ===== NB: từ trong "Sổ từ vựng" (tu_vung/so_tu_vung.html) chứa gốc/tiền tố này — sinh tự động
const NB = {"3-8":["autobiography","autograph","automated","automatically","autonomy"],"15-0":["board of directors","correct","correctly","direct","directly","director","erect","indirect","rectify","region","regional","regular","regularly","regulate","regulation","regulator","regulatory","self-directed"],"8-6":["compel","compulsion","compulsory","expel","expulsion","mosquito repellent"],"12-2":["aggressive","aggressively","congress","degrade","grade","gradual","gradually","graduate","make progress","progress"],"10-1":["autobiography","autograph","biography","diagram","graph","paragraph","photograph","photographer","photography","program","programme"],"8-7":["compensate","depend on","dependency","expend","expenditure","expense","expensive","independence","independent","pension","suspend","suspension"],"8-1":["conduct","deduct","educate","general education","gross domestic product","introduce","overproduction","primary education","produce","producer","product","production","productive","reduce","reduce somebody to silence","reduction","reproduce","secondary education"],"10-2":["apologize","dialogue","ecological","ecologist","ecology","geological","logical","psychological","psychologist","psychology","technological","trilogy","upset the ecological balance"],"10-8":["psychological","psychologist","psychology"],"15-1":["gender","general","general education","general knowledge","generally","generate","generation","generosity","generous","genre","gentle","gentleman","multigenerational","oxygen tank","oxygenate","regenerate","the generation gap"],"7-2":["advise","adviser","advisory","career advisor","evidence","provision","revise","supervise","supervisory staff","under the provisions of","vision","visual","visual display unit","visually"],"2-7":["superior","superstition","superstitious","supervise","supervisory staff"],"9-4":["accept","acceptable","anticipate","capability","capable","capable of","capacity","caption","captivate","captivating","capture","capture somebody's imagination","concept","conception","deceive","except","exception","exceptional","misconception","participate","participation","perception","reception","receptive","receptivity","take exception to","wedding reception"],"12-6":["attend","attend to","attendance","attendee","attention","attentive","extend","extended family","extensive","extent","grab the attention of","home attendant","intend","intended","intense","intent","intention","pay attention","pretend","pretension","tense","tense up","tension"],"11-8":["empathize with","pathetic","sympathetic","sympathy","telepathy"],"12-0":["(constant)+Companion","assistant","be in a terrible state","bus station","cattle station","consist of","consistent","constant","constantly","distance","establish","establishment","estate","gasoline station","high status","insist","insist on","insist on doing","instance","instantly","institute","institution","marital status","obstacle","persist","persistence","resist","resistant","stability","state","state-owned","statement","static","status","substance","substantial","substitute","well established"],"13-4":["aspiration","aspire","expire","inspire","inspiring","martial spirit","respiratory","spirit","spiritual"],"13-1":["a wide selection of","dialect","elect","election","elegance","elegant","eligible","intellect","intellectual","lecture","legend","legendary","neglect","selection"],"13-0":["acquire","acquisition","be a question of","be out of the question","conquer","conquest","inquire","inquiry","quest","questionable","request","requirement","unquestionable"],"14-2":["blood pressure","depressed","depressing","depression","express","express mail","express mail service","express money transfer","expression","facial expression","impress","impress on","impressed","impression","make an impression on","press","press charges against","press distribution","pressure"],"5-3":["happiness","weakness"],"1-0":["unbelievable","unfair","unknown"],"7-1":["aspect","disrespectful","in retrospect","inspector","mutual respect","perspective","prospect","prospective","prospector","respectable","respectful","respective","respectively","show respect for the elderly","spectacle","spectacular","spectate","spectator","suspect"],"9-0":["construct","destruction","infrastructure","instruction","obstruction","reconstruct"],"9-5":["be exposed to","be supposed to do","component","compose","composed","composer","deposit","dispose of","dispose somebody to something","expose","exposure","impose","impose something on somebody","opponent","oppose","opposed","opposite","opposition","position","positive","postpone","preposition","propose","purpose","put oneself in one's place/position/shoes","repository","suppose"],"8-5":["admission","admission fee","admit","commission","commit","commit yourself to doing","commitment","committee","dismiss","emission","emit","exhaust emission","get someone's permission","mission","omit","permission","permit","submission","submit","transmit"],"2-3":["exclude","expand"],"14-5":["evolution","get involved in","involve","involvement","revolution","revolve","revolve around"],"12-7":["attain","contain","container","content with","contented","entertain","maintain","obtain","retain","sustain","sustainability","sustainable","tenacity","tenant"],"9-1":["affect","affectation","affection","affectionate","cost-effective","customer satisfaction","defect","defective","dissatisfaction","effect","effective","effectively","fact","factor","factory","greenhouse effect","infect","infection","infectious","manufacture","manufacturer","perfectly","satisfaction","side effect"],"9-3":["advertise","anniversary","avert","biodiversity","conversation","converse","conversely","convert","convertible","diverse","divert","extrovert","introvert","invert","reverse","revert","universal","version"],"11-5":["pedal","pedestrian","podium"],"10-4":["telecommunication","telepathy","telephonist","telescope"],"5-6":["criticism","optimism","tourism"],"8-0":["import","importance","play an important part","portable","portfolio","report","reporter","support","supporter","supportive","transport","transportation","use public transport"],"2-8":["express money transfer","transaction","transcript","transfer","transform","transformation","transition","translate","transmit","transparent","transport","transportation","use public transport"],"8-2":["be subject to","core subject","eject","inject","object","objection","objective","project","reject","subject"],"13-2":["cognitive","cognitive skill","diagnose","ignorance","ignorantly","ignore","recognition","recognize","voice recognition"],"9-7":["credential","credit","credit card","discredit","incredible","incredibly"],"9-2":["advent","adventurer","convenient","convention","event planner","eventually","in the event","inconvenient","intervention","invent","invention","inventory","joint venture","souvenir","venture"],"14-6":["attributable","be attributed to","contribute","contribution","distribute","distribution","pay tribute to","press distribution","tribute"],"11-0":["benefactor","beneficial","benefit"],"14-0":["biosphere reserve","community service activities","conservation","conservationist","conservative","customer service","deserve","express mail service","fire service","mail and parcel service","observation","observation skill","observe","observer","preserve","reservation","reserve","servant","serve something up","serving","well preserved"],"14-1":["applicant","application","application form","applied","apply","apply yourself","complicated","complication","comply","deploy","duplicate","employ","employable","employee","employer","employment","imply","multiply","simplicity","unemployed"],"11-7":["philosopher","philosophy"],"2-5":["interact","interaction","interactive","interchangeable","intercultural knowledge","interest","interest-free","interested","interesting","interfere","interfere with","interference","internal","internal affairs","interpersonal","interpret","interrupt","interruption","intervention","non-interference"],"6-1":["powerful","useful"],"6-0":["flexible"],"14-3":["complement","complementary","completely","deplete","depletion","implement","plenteous","plentiful","plenty","replenish","supply","supply cabinet"],"15-5":["associate","associated","association","business associate","sociable","social networking","socialism","society","socio-economic"],"15-6":["cosmopolitan","metropolitan","policy","political","politician","politics"],"12-1":["access","accessible","ageing process","central processing unit","exceed","excessive","inaccessible","necessarily","necessary","precede","precedent","proceed","process","procession","processor","recede","recess","recession","succeed","successfully","unnecessary","unprecedented"],"1-2":["disappear"],"5-4":["ability","creativity","electricity","reality"],"1-7":["deforestation","defrost"],"10-7":["photo exhibition","photograph","photographer","photography","photosynthesis"],"2-2":["recycle","return"],"13-7":["in nature's defence","multinational","nation","national","national anthem","national costume","national park","national pride","native","natural","natural remedy","naturally","nature"],"12-3":["be on the move","emotion","emotion control skill","emotional","get a move on","mobility","motion","motivate","motivated","motor","motorway","move away","move in with","move into","move on","move on to","move out of","promote","promotion","promotional budget","remote","remote control","self-motivated"],"15-7":["astronaut","astronomy","disaster","disaster-stricken"],"11-3":["survive","vital","vivid"],"4-0":["combine","connect"],"1-4":["mistake","misunderstand"],"6-4":["artistic","economic","musical","national"],"7-3":["audience","audit"],"7-0":["addicted","addiction","dictation","dictator","dictionary","drug addiction","predict","prediction"],"4-6":["synonym"],"13-5":["commemorate","in living memory","memorable","memorial","memorialize","memory"],"6-3":["talkative"],"15-4":["injure","injury","judge","judgement","judging from","just","justice","justify"],"12-5":["differ","differ from","express money transfer","infer","make a difference","offer","offering","preferable","preference","reference","suffer","transfer"],"13-3":["assign","assignment","fashion designer","insignificant","reassign","resign","sign up for","signal","significant","significantly"],"12-4":["currency","current","currently","excursion","incur","major currency","occur","occur to","recur"],"8-3":["abrupt","bankrupt","corruption","disruption","disruptive","erupt","eruption","interrupt","interruption"],"5-2":["agreement","government","payment"],"11-2":["immortal","mortgage"],"13-6":["assimilate","facsimile","resemble","similar","similarity","simultaneously"],"14-7":["conclude","conclusion","exclude","exclusive","exclusive of","include"],"4-4":["object","obstacle","oppose"],"15-2":["avail","availability","available","evaluate","evaluation","evaluator","invalid","valid","validate","valuable","value"],"4-3":["accompany","adapt","adjust","approach"],"7-7":["make sense","nonsense","resent","sensational","sense","sense of belonging","sensible","sensitive","sensor"],"4-7":["dialogue","diameter","paragraph"],"14-4":["absolute","dissolve","insoluble","resolution","resolve","resolve conflict","soluble","solution"],"3-1":["monopoly"],"11-6":["corporate","corporation"],"10-5":["asynchronous","synchronized swimming"],"5-1":["invention"],"3-4":["multicultural","multigenerational","multimedia","multinational","multiple","multiply"],"1-6":["counter","counterclockwise","counterfeit","counterpart"],"7-5":["advocate","evoke","invoke","provoke","thought-provoking","vocational"],"6-6":["frighten","strengthen","widen"],"9-6":["consecutive","consequence","consequently","sequence","subsequent"],"4-2":["permanent","persist","perspective"],"8-4":["attract","contract","contractual","distract","distracted","subtract"],"1-3":["nonsense"],"3-7":["megacity","microgravity","microorganism"],"11-1":["malfunction","malnutrition"],"2-9":["overestimate","oversleep","overweight","underground"],"10-3":["be on the phone","headphones","landline phone"],"1-1":["illegal","impossible"],"6-2":["dangerous","mysterious","nervous"],"10-0":["biodiversity","biogas","biography","biometric","biosphere reserve"],"3-3":["trilogy"],"10-6":["geological","geometric","geothermal heat"],"11-4":["manifest","manual","manufacture","manufacturer"],"3-6":["semi-desert"],"7-6":["bilingual"],"10-10":["biometric","diameter","geometric","parameter"],"10-9":["horoscope","scope","telescope"],"1-5":["anti-ageing","antibody"],"4-1":["proceed","progress","promote"],"3-0":["uniform","unify"],"5-7":["childhood","leadership"],"5-5":["existence","importance","performance"],"15-3":["adequate","equal","equality","equally","equally shared parenting","equator","equatorial","equitable","equitably","inequality","split equally"],"7-4":["description","postscript","prescription","prescription medicine","script","subscribe","subscriber","transcript"],"11-10":["democratic"],"6-5":["classify","organize"],"2-4":["insert"],"2-1":["postpone","postscript"],"2-0":["precaution","prefix"],"2-6":["submarine"],"4-5":["evaporate"]};

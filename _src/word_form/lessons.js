/* Nội dung 12 bài. Trong HTML:
   <b class="w n|np|v|a|av">từ</b>  = tô màu theo loại từ
   <div class="wg" data-wg="steps|morph|adv|prefix|feel|pairs|fix" data-x='JSON'></div> = widget tương tác (app.js dựng) */
const LESSONS = [
{ id: 0, icon: "🧭", t: "Word form là gì? Quy trình 3 bước", s: "4 loại từ chính, họ từ, cách giải mọi câu word form",
html: `
<p class="lead">Mỗi từ tiếng Anh thường có cả một <b>họ từ</b> (word family): cùng một ý nghĩa gốc nhưng đổi hình dạng để làm những “nhiệm vụ” khác nhau trong câu. Bài <i>word form</i> cho sẵn một từ trong ngoặc và bạn phải chọn đúng thành viên trong họ.</p>
<div class="fam-demo">
  <span><b class="w v">decide</b><small>động từ</small></span><span><b class="w n">decision</b><small>danh từ</small></span><span><b class="w a">decisive</b><small>tính từ</small></span><span><b class="w av">decisively</b><small>trạng từ</small></span><span><b class="w a">indecisive</b><small>phủ định</small></span>
</div>
<h3>4 loại từ chính và nhiệm vụ của chúng</h3>
<table class="tbl">
<tr><th>Loại từ</th><th>Nhiệm vụ</th><th>Ví dụ</th></tr>
<tr><td><b class="w n">Danh từ (n)</b></td><td>Gọi tên người, vật, khái niệm. Làm chủ ngữ, tân ngữ.</td><td><b class="w n">Pollution</b> is a big problem.</td></tr>
<tr><td><b class="w v">Động từ (v)</b></td><td>Chỉ hành động, trạng thái. Chia theo chủ ngữ và thì.</td><td>Factories <b class="w v">pollute</b> the river.</td></tr>
<tr><td><b class="w a">Tính từ (adj)</b></td><td>Mô tả danh từ (đứng trước danh từ hoặc sau <i>be</i>, <i>look</i>, <i>seem</i>…).</td><td>The river is <b class="w a">polluted</b>.</td></tr>
<tr><td><b class="w av">Trạng từ (adv)</b></td><td>Mô tả động từ, tính từ, trạng từ khác hoặc cả câu.</td><td>The river is <b class="w av">heavily</b> polluted.</td></tr>
</table>
<h3>Quy trình 3 bước + 1 bước kiểm tra</h3>
<ol class="steps-list">
<li><b>Nhìn vị trí</b>: từ đứng ngay TRƯỚC và SAU chỗ trống là gì (mạo từ, giới từ, <i>be</i>, danh từ, động từ…)?</li>
<li><b>Suy ra loại từ cần</b>: danh từ, động từ, tính từ hay trạng từ (bài 1–4).</li>
<li><b>Chọn đúng thành viên trong họ</b> dựa vào hậu tố và nghĩa (bài 5–7).</li>
<li><b>Kiểm tra</b>: số ít hay số nhiều, thì của động từ, cần nghĩa phủ định không (bài 8), <i>-ed</i> hay <i>-ing</i>, người hay vật (bài 9).</li>
</ol>
<p>Bấm <b>Bước tiếp</b> để xem quy trình chạy trên một câu thật:</p>
<div class="wg" data-wg="steps" data-x='{"s":"The ___ of technology has changed our lives.","b":"develop","mark":["The","of"],"steps":["Nhìn quanh chỗ trống: trước là mạo từ <b>The</b>, sau là giới từ <b>of</b>.","Sau mạo từ và trước <i>of</i> → cần <b class=\\"w n\\">DANH TỪ</b>.","Họ từ của <i>develop</i>: develop (v) · <b>development</b> (n) · developer (n, người) · developed (adj).","Nghĩa là “sự phát triển của công nghệ”, không phải “người phát triển” → <b class=\\"w n\\">development</b>.","Kiểm tra: số ít, hợp với động từ <i>has changed</i> ✓"],"a":"development"}'></div>
<div class="wg" data-wg="steps" data-x='{"s":"She sang ___ at the concert last night.","b":"beauty","mark":["sang"],"steps":["Trước chỗ trống là động từ thường <b>sang</b> (đã có đủ chủ ngữ + động từ).","Từ bổ nghĩa cho động từ (hát như thế nào?) → cần <b class=\\"w av\\">TRẠNG TỪ</b>.","Họ từ của <i>beauty</i>: beauty (n) · beautify (v) · beautiful (adj) · <b>beautifully</b> (adv).","Chọn <b class=\\"w av\\">beautifully</b>."],"a":"beautifully"}'></div>
<h3>Nhận diện nhanh loại từ qua hậu tố</h3>
<table class="tbl sm">
<tr><td><b class="w n">Danh từ</b></td><td>-tion, -sion, -ment, -ness, -ity, -ance, -ence, -ship, -hood, -dom, -ism, -th · người: -er, -or, -ist, -ant, -ian, -ee</td></tr>
<tr><td><b class="w v">Động từ</b></td><td>-ize/-ise, -ify, -en, -ate · tiền tố en-/em-</td></tr>
<tr><td><b class="w a">Tính từ</b></td><td>-ful, -less, -ous, -ive, -al, -ic, -able/-ible, -ish, -y, -ent/-ant, -ary</td></tr>
<tr><td><b class="w av">Trạng từ</b></td><td>tính từ + -ly (nhưng <i>friendly, lovely, lonely</i> lại là tính từ!)</td></tr>
</table>
<p class="tip">💡 Hậu tố chỉ là <b>dấu hiệu</b>, không phải luật tuyệt đối. Luôn làm bước 1–2 (vị trí → loại từ) trước, rồi mới tìm từ có hậu tố phù hợp.</p>`},

{ id: 1, icon: "🟦", t: "Vị trí của danh từ", s: "9 vị trí chắc chắn cần danh từ + số ít/số nhiều",
html: `
<p class="lead">Danh từ là loại từ hay được hỏi nhất. Chỉ cần thấy một trong các “tín hiệu” dưới đây là gần như chắc chắn chỗ trống cần <b class="w n">danh từ</b>.</p>
<table class="tbl">
<tr><th>#</th><th>Vị trí</th><th>Ví dụ</th></tr>
<tr><td>1</td><td>Làm <b>chủ ngữ</b> (đầu câu, trước động từ)</td><td><b class="w n">Honesty</b> is the best policy.</td></tr>
<tr><td>2</td><td>Sau mạo từ <b>a / an / the</b></td><td>a <b class="w n">decision</b>, the <b class="w n">government</b></td></tr>
<tr><td>3</td><td>Sau tính từ sở hữu <b>my, your, his, her, its, our, their</b> và sở hữu cách <b>’s</b></td><td>her <b class="w n">performance</b>, Lan’s <b class="w n">advice</b></td></tr>
<tr><td>4</td><td>Sau từ chỉ định, lượng từ: <b>this, that, some, any, many, much, a lot of, no, every</b></td><td>some <b class="w n">information</b>, no <b class="w n">difference</b></td></tr>
<tr><td>5</td><td>Sau <b>tính từ</b></td><td>great <b class="w n">progress</b>, a serious <b class="w n">shortage</b></td></tr>
<tr><td>6</td><td>Sau <b>giới từ</b> (in, on, of, for, with, without…)</td><td>in <b class="w n">addition</b>, with <b class="w n">confidence</b></td></tr>
<tr><td>7</td><td>Làm <b>tân ngữ</b> sau động từ</td><td>We need more <b class="w n">information</b>.</td></tr>
<tr><td>8</td><td><b>Danh từ ghép</b> N + N</td><td>air <b class="w n">pollution</b>, job <b class="w n">application</b></td></tr>
<tr><td>9</td><td>Cấu trúc <b>the + ___ + of</b></td><td>the <b class="w n">importance</b> of education</td></tr>
</table>
<div class="note">⚠️ Sau giới từ cũng có thể là <i>V-ing</i> (<i>by reading</i>). Nhưng nếu trước chỗ trống có <i>a / the / my</i> hoặc một tính từ thì chắc chắn phải là danh từ.</div>
<h3>Đừng quên: số ít hay số nhiều?</h3>
<div class="grid2">
<div class="card"><b>Danh từ số ít</b> sau <i>a, an, one, each, every, this, that</i><br><span class="ex">every <b class="w n">student</b>, this <b class="w n">decision</b></span></div>
<div class="card"><b>Danh từ số nhiều</b> sau <i>many, several, a few, few, these, those, two…, a number of</i><br><span class="ex">many <b class="w n">differences</b>, several <b class="w np">applicants</b></span></div>
</div>
<p><b>Danh từ không đếm được</b> (không thêm -s, không dùng <i>a</i>): <i>advice, information, knowledge, equipment, progress, research, homework, furniture, evidence, pollution</i>.</p>
<div class="wg" data-wg="steps" data-x='{"s":"Thank you very much for your kind ___.","b":"invite","mark":["your","kind"],"steps":["Trước chỗ trống: tính từ sở hữu <b>your</b> + tính từ <b>kind</b>; sau đó là dấu chấm.","your + tính từ + ___ → cần <b class=\\"w n\\">DANH TỪ</b>.","Họ từ của <i>invite</i>: invite (v) · <b>invitation</b> (n) · inviting (adj).","→ <b class=\\"w n\\">invitation</b> (danh từ đếm được, số ít vì cảm ơn một lời mời)."],"a":"invitation"}'></div>
<div class="wg" data-wg="steps" data-x='{"s":"Without your ___, we couldn’t have finished the project.","b":"assist","mark":["your"],"steps":["Trước chỗ trống: giới từ <b>Without</b> + tính từ sở hữu <b>your</b>.","→ cần <b class=\\"w n\\">DANH TỪ</b>.","Họ từ: assist (v) · <b>assistance</b> (n, sự giúp đỡ) · assistant (n, người trợ lý).","Nghĩa: “nếu không có <i>sự giúp đỡ</i> của bạn” → <b class=\\"w n\\">assistance</b>. Câu không nói về một người cụ thể nên không dùng <i>assistant</i>."],"a":"assistance"}'></div>`},

{ id: 2, icon: "🟩", t: "Vị trí của tính từ", s: "Trước danh từ, sau be & linking verbs, make + O + adj…",
html: `
<p class="lead"><b class="w a">Tính từ</b> mô tả danh từ. Nó có hai chỗ đứng chính: ngay <b>trước danh từ</b>, hoặc <b>sau động từ nối</b> (linking verbs) để mô tả chủ ngữ.</p>
<table class="tbl">
<tr><th>#</th><th>Vị trí</th><th>Ví dụ</th></tr>
<tr><td>1</td><td>Trước danh từ</td><td>a <b class="w a">useful</b> book, <b class="w a">traditional</b> festivals</td></tr>
<tr><td>2</td><td>Sau <b>be</b> và động từ nối: <i>become, get, seem, appear, look, feel, sound, taste, smell, stay, remain, keep, turn, grow</i></td><td>She looks <b class="w a">happy</b>. The food tastes <b class="w a">delicious</b>.</td></tr>
<tr><td>3</td><td><b>make / find / keep / consider + O + ___</b></td><td>Phones make our lives <b class="w a">convenient</b>.</td></tr>
<tr><td>4</td><td>Sau trạng từ mức độ: <i>very, so, too, quite, rather, extremely, really</i></td><td>The staff were very <b class="w a">helpful</b>.</td></tr>
<tr><td>5</td><td>So sánh: <i>more/most ___, as ___ as, ___-er than</i></td><td>It was more <b class="w a">difficult</b> than I expected.</td></tr>
<tr><td>6</td><td><b>It is ___ (for sb) to V</b></td><td>It is <b class="w a">dangerous</b> to swim here.</td></tr>
<tr><td>7</td><td><b>too ___ to V</b> · <b>___ enough to V</b></td><td>He is too <b class="w a">ambitious</b> to give up.</td></tr>
<tr><td>8</td><td>Sau đại từ bất định: <i>something, anything, nothing, someone</i></td><td>something <b class="w a">interesting</b></td></tr>
<tr><td>9</td><td>Tính từ + giới từ cố định</td><td>be <b class="w a">famous</b> for, be <b class="w a">harmful</b> to, be <b class="w a">responsible</b> for</td></tr>
</table>
<div class="note">⚠️ <b>Bẫy lớn nhất:</b> <i>look, feel, sound, taste, smell</i> có thể là <b>động từ nối</b> (→ tính từ) hoặc <b>động từ hành động</b> (→ trạng từ).<br>
She <u>looked</u> <b class="w a">angry</b>. (trông có vẻ — mô tả cô ấy)<br>
She <u>looked</u> at me <b class="w av">angrily</b>. (nhìn một cách giận dữ — mô tả hành động nhìn)</div>
<div class="wg" data-wg="steps" data-x='{"s":"Mobile phones have made our lives more ___.","b":"convenience","mark":["made","our lives"],"steps":["Thấy cấu trúc <b>make + O</b>: made + <i>our lives</i> + ___.","make + O + ___ → cần <b class=\\"w a\\">TÍNH TỪ</b> mô tả tân ngữ (cuộc sống trở nên thế nào?).","Họ từ: convenience (n) · <b>convenient</b> (adj) · conveniently (adv) · inconvenient.","Nghĩa tích cực (tiện lợi hơn) → <b class=\\"w a\\">convenient</b>."],"a":"convenient"}'></div>
<div class="wg" data-wg="steps" data-x='{"s":"She looked ___ when she heard the good news.","b":"happiness","mark":["looked"],"steps":["Trước chỗ trống: <b>looked</b>, sau đó là mệnh đề <i>when…</i>.","Ở đây <i>look</i> = trông có vẻ (động từ nối), mô tả chủ ngữ <i>She</i> → cần <b class=\\"w a\\">TÍNH TỪ</b>.","Họ từ: happiness (n) · <b>happy</b> (adj) · happily (adv) · unhappy.","Tin tốt → <b class=\\"w a\\">happy</b>."],"a":"happy"}'></div>`},

{ id: 3, icon: "🟪", t: "Vị trí của trạng từ", s: "Bổ nghĩa động từ, tính từ, cả câu; giữa trợ động từ và V",
html: `
<p class="lead"><b class="w av">Trạng từ</b> trả lời câu hỏi “như thế nào? đến mức nào? khi nào?”. Khi câu đã có đủ chủ ngữ + động từ + tân ngữ mà vẫn còn chỗ trống, hãy nghĩ ngay tới trạng từ.</p>
<table class="tbl">
<tr><th>#</th><th>Vị trí</th><th>Ví dụ</th></tr>
<tr><td>1</td><td>Sau động từ thường, hoặc sau tân ngữ</td><td>Drive <b class="w av">carefully</b>. She speaks English <b class="w av">fluently</b>.</td></tr>
<tr><td>2</td><td>Trước tính từ</td><td><b class="w av">extremely</b> useful, <b class="w av">terribly</b> boring</td></tr>
<tr><td>3</td><td>Trước trạng từ khác</td><td><b class="w av">relatively</b> quickly</td></tr>
<tr><td>4</td><td>Giữa trợ động từ và động từ chính</td><td>He has <b class="w av">completely</b> finished. It will <b class="w av">possibly</b> rain.</td></tr>
<tr><td>5</td><td>Câu bị động: <b>be + ___ + V3</b></td><td>The hall was <b class="w av">beautifully</b> decorated.</td></tr>
<tr><td>6</td><td>Đầu câu + dấu phẩy, bổ nghĩa cả câu</td><td><b class="w av">Fortunately</b>, nobody was hurt.</td></tr>
<tr><td>7</td><td>Trước động từ thường</td><td>She <b class="w av">quickly</b> ran away.</td></tr>
</table>
<h3>Tính từ hay trạng từ?</h3>
<div class="grid2">
<div class="card">He is <b class="w a">careful</b>.<br><small>Mô tả <b>người</b> (sau be) → tính từ</small></div>
<div class="card">He drives <b class="w av">carefully</b>.<br><small>Mô tả <b>hành động</b> lái xe → trạng từ</small></div>
</div>
<div class="note">⚠️ Có đuôi <i>-ly</i> nhưng là <b>tính từ</b>: <i>friendly, lovely, lonely, lively, likely, costly, elderly, ugly</i>.<br>
Trạng từ giống hệt tính từ: <i>fast, hard, late, early, high, daily</i>. Còn <i>hardly, lately, highly, shortly</i> mang nghĩa KHÁC (xem bài 10).</div>
<div class="wg" data-wg="steps" data-x='{"s":"The price of oil has risen ___ in recent months.","b":"consider","mark":["has risen"],"steps":["Câu đã đủ chủ ngữ <i>The price of oil</i> + động từ <b>has risen</b>; sau chỗ trống là cụm thời gian.","Từ mô tả động từ <i>risen</i> (tăng đến mức nào?) → cần <b class=\\"w av\\">TRẠNG TỪ</b>.","Họ từ: consider (v) · consideration (n) · considerable / considerate (adj) · <b>considerably</b> / considerately (adv).","Nghĩa “tăng đáng kể” → <b class=\\"w av\\">considerably</b> (<i>considerately</i> = một cách chu đáo, sai nghĩa)."],"a":"considerably"}'></div>`},

{ id: 4, icon: "🟧", t: "Vị trí & dạng của động từ", s: "Sau chủ ngữ, modal, to; chia thì, bị động",
html: `
<p class="lead">Khi câu chưa có động từ chính, hoặc chỗ trống nằm sau <i>can, should, to, have</i>…, bạn cần <b class="w v">động từ</b>. Đừng dừng ở đó: còn phải chọn đúng <b>dạng</b> (nguyên mẫu, -s, V2, V3, V-ing).</p>
<table class="tbl">
<tr><th>Tín hiệu</th><th>Dạng cần</th><th>Ví dụ</th></tr>
<tr><td>can, could, should, must, will, may, might</td><td>V nguyên mẫu</td><td>Exercise can <b class="w v">strengthen</b> your muscles.</td></tr>
<tr><td>to (want to, try to, in order to)</td><td>V nguyên mẫu</td><td>We try to <b class="w v">reduce</b> waste.</td></tr>
<tr><td>do / does / did (phủ định, câu hỏi)</td><td>V nguyên mẫu</td><td>Did you <b class="w v">recognize</b> him?</td></tr>
<tr><td>have / has / had</td><td>V3</td><td>They have <b class="w v">discovered</b> a new planet.</td></tr>
<tr><td>be + ___ (tiếp diễn)</td><td>V-ing</td><td>Prices are <b class="w v">increasing</b>.</td></tr>
<tr><td>be + ___ + by… (bị động)</td><td>V3</td><td>Many animals are <b class="w v">endangered</b> by hunting.</td></tr>
<tr><td>Chủ ngữ số ít + hiện tại đơn</td><td>V-s/es</td><td>Tourism <b class="w v">benefits</b> the economy.</td></tr>
<tr><td>help / make / let + O + ___</td><td>V nguyên mẫu</td><td>Reading helps children <b class="w v">enrich</b> their vocabulary.</td></tr>
<tr><td>enable / allow / encourage + O + ___</td><td>to V</td><td>The law enables women to <b class="w v">own</b> land.</td></tr>
</table>
<h3>Biến danh từ, tính từ thành động từ</h3>
<p>Đề thường cho danh từ hoặc tính từ và bắt bạn đổi sang động từ: <b class="w a">wide</b> → <b class="w v">widen</b>, <b class="w a">strong</b> → <b class="w v">strengthen</b>, <b class="w a">rich</b> → <b class="w v">enrich</b>, <b class="w n">emphasis</b> → <b class="w v">emphasize</b>, <b class="w a">clear</b> → <b class="w v">clarify</b>. Các hậu tố này được học kỹ ở bài 7.</p>
<div class="wg" data-wg="steps" data-x='{"s":"Scientists have ___ a new way to recycle plastic.","b":"discovery","mark":["have"],"steps":["Trước chỗ trống là trợ động từ <b>have</b>; sau là tân ngữ <i>a new way</i>.","have + ___ → thì hiện tại hoàn thành → cần <b class=\\"w v\\">ĐỘNG TỪ dạng V3</b>.","Họ từ: discovery (n) · <b>discover</b> (v) · discoverer (n, người).","V3 của discover → <b class=\\"w v\\">discovered</b>."],"a":"discovered"}'></div>`},

{ id: 5, icon: "🏷️", t: "Hậu tố tạo danh từ", s: "-tion, -ment, -ness, -ity, -ance… và danh từ chỉ người",
html: `
<p class="lead">Biết vị trí cần danh từ rồi, bước tiếp theo là “lắp” đúng hậu tố. Xem hoạt hình bên dưới, rồi học bảng hậu tố.</p>
<div class="wg" data-wg="morph" data-x='[["inform","-ation","information","n"],["decide","-sion","decision","n","de → s"],["develop","-ment","development","n"],["happy","-ness","happiness","n","y → i"],["popular","-ity","popularity","n"],["appear","-ance","appearance","n"],["different","-ence","difference","n","-ent → -ence"],["arrive","-al","arrival","n","bỏ e"],["strong","-th","strength","n","đổi nguyên âm"],["friend","-ship","friendship","n"],["child","-hood","childhood","n"],["free","-dom","freedom","n"],["art","-ist","artist","np"],["employ","-ee","employee","np"]]'></div>
<table class="tbl">
<tr><th>Hậu tố</th><th>Thường gắn vào</th><th>Ví dụ</th></tr>
<tr><td>-tion / -sion / -ation</td><td>động từ</td><td>inform → <b class="w n">information</b>, decide → <b class="w n">decision</b>, invite → <b class="w n">invitation</b></td></tr>
<tr><td>-ment</td><td>động từ</td><td>develop → <b class="w n">development</b>, employ → <b class="w n">employment</b></td></tr>
<tr><td>-ness</td><td>tính từ</td><td>happy → <b class="w n">happiness</b>, kind → <b class="w n">kindness</b></td></tr>
<tr><td>-ity / -ty</td><td>tính từ</td><td>able → <b class="w n">ability</b>, popular → <b class="w n">popularity</b>, safe → <b class="w n">safety</b></td></tr>
<tr><td>-ance / -ence</td><td>động từ; tính từ -ant/-ent</td><td>appear → <b class="w n">appearance</b>, important → <b class="w n">importance</b>, patient → <b class="w n">patience</b></td></tr>
<tr><td>-al</td><td>động từ</td><td>arrive → <b class="w n">arrival</b>, approve → <b class="w n">approval</b>, refuse → <b class="w n">refusal</b></td></tr>
<tr><td>-ure</td><td>động từ</td><td>fail → <b class="w n">failure</b>, depart → <b class="w n">departure</b>, press → <b class="w n">pressure</b></td></tr>
<tr><td>-th</td><td>tính từ, động từ</td><td>grow → <b class="w n">growth</b>, strong → <b class="w n">strength</b>, long → <b class="w n">length</b>, wide → <b class="w n">width</b>, deep → <b class="w n">depth</b></td></tr>
<tr><td>-ship / -hood / -dom</td><td>danh từ, tính từ</td><td><b class="w n">friendship</b>, <b class="w n">childhood</b>, <b class="w n">freedom</b>, <b class="w n">wisdom</b>, <b class="w n">boredom</b></td></tr>
<tr><td>-ism / -age / -y</td><td>nhiều loại</td><td><b class="w n">optimism</b>, short → <b class="w n">shortage</b>, discover → <b class="w n">discovery</b>, honest → <b class="w n">honesty</b></td></tr>
</table>
<h3>Danh từ chỉ người</h3>
<table class="tbl sm">
<tr><td><b>-er / -or</b></td><td><b class="w np">teacher</b>, <b class="w np">developer</b>, <b class="w np">actor</b>, <b class="w np">inventor</b>, <b class="w np">competitor</b></td></tr>
<tr><td><b>-ist</b></td><td><b class="w np">artist</b>, <b class="w np">scientist</b>, <b class="w np">tourist</b>, <b class="w np">journalist</b>, <b class="w np">receptionist</b></td></tr>
<tr><td><b>-ant / -ent</b></td><td><b class="w np">assistant</b>, <b class="w np">applicant</b>, <b class="w np">participant</b>, <b class="w np">resident</b></td></tr>
<tr><td><b>-ian</b></td><td><b class="w np">musician</b>, <b class="w np">politician</b>, <b class="w np">librarian</b>, <b class="w np">electrician</b></td></tr>
<tr><td><b>-ee</b> (người <i>nhận</i> hành động)</td><td><b class="w np">employee</b>, <b class="w np">trainee</b>, <b class="w np">interviewee</b> (xem bài 9)</td></tr>
</table>
<div class="note">✍️ <b>Chính tả:</b> bỏ <i>e</i> (decorate → decoration), <i>y → i</i> (happy → happiness), đổi gốc (decide → decision, explain → explanation). Một số danh từ bất quy tắc phải học thuộc: choose → <b class="w n">choice</b>, lose → <b class="w n">loss</b>, die → <b class="w n">death</b>, poor → <b class="w n">poverty</b>, high → <b class="w n">height</b>, proud → <b class="w n">pride</b>.</div>
<p class="more">🧬 Muốn hiểu sâu nghĩa từng hậu tố? Xem <a href="../goc_tu.html#/m/5">Gốc từ · Bài 5: Hậu tố tạo danh từ</a>.</p>`},

{ id: 6, icon: "🎨", t: "Hậu tố tạo tính từ", s: "-ful/-less, -ous, -ive, -al, -ic, -able…",
html: `
<div class="wg" data-wg="morph" data-x='[["care","-ful","careful","a"],["care","-less","careless","a"],["fame","-ous","famous","a","bỏ e"],["create","-ive","creative","a","bỏ e"],["nation","-al","national","a"],["science","-ific","scientific","a"],["value","-able","valuable","a","bỏ e"],["luck","-y","lucky","a"],["child","-ish","childish","a"],["necessity","-ary","necessary","a"],["differ","-ent","different","a"],["logic","-al","logical","a"]]'></div>
<table class="tbl">
<tr><th>Hậu tố</th><th>Nghĩa</th><th>Ví dụ</th></tr>
<tr><td>-ful</td><td>có, đầy</td><td><b class="w a">useful</b>, <b class="w a">harmful</b>, <b class="w a">successful</b>, <b class="w a">wonderful</b></td></tr>
<tr><td>-less</td><td>không có</td><td><b class="w a">useless</b>, <b class="w a">harmless</b>, <b class="w a">careless</b>, <b class="w a">hopeless</b></td></tr>
<tr><td>-ous / -ious</td><td>có tính chất</td><td><b class="w a">famous</b>, <b class="w a">dangerous</b>, <b class="w a">curious</b>, <b class="w a">mysterious</b></td></tr>
<tr><td>-ive / -ative</td><td>có xu hướng</td><td><b class="w a">creative</b>, <b class="w a">effective</b>, <b class="w a">informative</b></td></tr>
<tr><td>-al / -ical</td><td>thuộc về</td><td><b class="w a">national</b>, <b class="w a">environmental</b>, <b class="w a">logical</b>, <b class="w a">political</b></td></tr>
<tr><td>-ic</td><td>thuộc về</td><td><b class="w a">scientific</b>, <b class="w a">economic</b>, <b class="w a">energetic</b></td></tr>
<tr><td>-able / -ible</td><td>có thể</td><td><b class="w a">comfortable</b>, <b class="w a">reliable</b>, <b class="w a">flexible</b>, <b class="w a">visible</b></td></tr>
<tr><td>-y</td><td>có (gắn vào danh từ)</td><td><b class="w a">healthy</b>, <b class="w a">wealthy</b>, <b class="w a">lucky</b>, <b class="w a">angry</b></td></tr>
<tr><td>-ish</td><td>hơi, giống</td><td><b class="w a">childish</b>, <b class="w a">selfish</b></td></tr>
<tr><td>-ent / -ant</td><td>(từ động từ)</td><td><b class="w a">different</b>, <b class="w a">dependent</b>, <b class="w a">important</b>, <b class="w a">tolerant</b></td></tr>
<tr><td>-ary / -ory</td><td>thuộc về</td><td><b class="w a">necessary</b>, <b class="w a">voluntary</b>, <b class="w a">satisfactory</b></td></tr>
</table>
<div class="note">⚠️ <b>-ful / -less không phải lúc nào cũng là cặp trái nghĩa:</b> <i>helpful</i> (hay giúp đỡ) ≠ <i>helpless</i> (bất lực); <i>priceless</i> = vô giá. Một số từ chỉ có một chiều: <i>careful/careless</i> có đủ cặp, nhưng không có <i>“wonderless”</i>.</div>
<div class="wg" data-wg="steps" data-x='{"s":"It was a ___ mistake that cost us the game.","b":"care","mark":["a","mistake"],"steps":["Giữa mạo từ <b>a</b> và danh từ <b>mistake</b> → cần <b class=\\"w a\\">TÍNH TỪ</b>.","Họ từ có hai tính từ: <b>careful</b> (cẩn thận) và <b>careless</b> (bất cẩn).","Nghĩa câu: một lỗi khiến chúng tôi thua trận → lỗi do thiếu cẩn thận.","→ <b class=\\"w a\\">careless</b> (-less = không có)."],"a":"careless"}'></div>
<p class="more">🧬 Ý nghĩa từng hậu tố: <a href="../goc_tu.html#/m/6">Gốc từ · Bài 6: Hậu tố tạo tính từ, động từ & trạng từ</a>.</p>`},

{ id: 7, icon: "⚙️", t: "Hậu tố tạo động từ & trạng từ", s: "-ize, -ify, -en, en-; quy tắc chính tả -ly",
html: `
<h3>Tạo động từ</h3>
<div class="wg" data-wg="morph" data-x='[["modern","-ize","modernize","v"],["summary","-ize","summarize","v","bỏ y"],["simple","-ify","simplify","v","bỏ le"],["clear","-ify","clarify","v","clear → clar"],["identity","-ify","identify","v","bỏ ity"],["wide","-en","widen","v","bỏ e"],["strong","-en","strengthen","v","strong → strength"],["en-","rich","enrich","v","tiền tố"],["en-","danger","endanger","v","tiền tố"],["active","-ate","activate","v","bỏ e"]]'></div>
<table class="tbl">
<tr><th>Hậu tố / tiền tố</th><th>Nghĩa</th><th>Ví dụ</th></tr>
<tr><td>-ize / -ise</td><td>làm cho thành</td><td>modern → <b class="w v">modernize</b>, symbol → <b class="w v">symbolize</b>, summary → <b class="w v">summarize</b></td></tr>
<tr><td>-ify</td><td>làm cho</td><td>simple → <b class="w v">simplify</b>, beauty → <b class="w v">beautify</b>, pure → <b class="w v">purify</b></td></tr>
<tr><td>-en</td><td>làm cho (từ tính từ)</td><td>wide → <b class="w v">widen</b>, short → <b class="w v">shorten</b>, deep → <b class="w v">deepen</b>, weak → <b class="w v">weaken</b></td></tr>
<tr><td>en- / em-</td><td>làm cho, đưa vào</td><td>rich → <b class="w v">enrich</b>, able → <b class="w v">enable</b>, danger → <b class="w v">endanger</b>, power → <b class="w v">empower</b></td></tr>
<tr><td>-ate</td><td>làm, tạo ra</td><td>active → <b class="w v">activate</b>, origin → <b class="w v">originate</b>, motive → <b class="w v">motivate</b></td></tr>
</table>
<p class="tip">🇬🇧 / 🇺🇸 <i>-ise</i> (Anh) và <i>-ize</i> (Mỹ) đều đúng: <i>organise = organize</i>. Khoá này chấp nhận cả hai khi bạn gõ đáp án.</p>
<h3>Tạo trạng từ: tính từ + -ly và 5 quy tắc chính tả</h3>
<div class="wg" data-wg="adv"></div>
<table class="tbl sm">
<tr><td>Thông thường + <b>-ly</b></td><td>quick → quickly, careful → carefully</td></tr>
<tr><td>-y → <b>-ily</b></td><td>happy → happily, easy → easily</td></tr>
<tr><td>-le → <b>-ly</b></td><td>possible → possibly, terrible → terribly, gentle → gently</td></tr>
<tr><td>-ic → <b>-ically</b></td><td>basic → basically, economic → economically <small>(ngoại lệ: public → publicly)</small></td></tr>
<tr><td>-ue → <b>-uly</b>, -ll → <b>-lly</b></td><td>true → truly, full → fully</td></tr>
<tr><td>Tính từ tận cùng -ly</td><td>friendly, lovely, lonely → <b>in a friendly / lovely… way</b></td></tr>
</table>
<div class="note">⚠️ <b>shortly</b> = chẳng bao lâu nữa · <b>highly</b> = rất (highly recommended) · <b>hardly</b> = hầu như không · <b>lately</b> = gần đây. Đây không phải “trạng từ thường” của short, high, hard, late.</div>`},

{ id: 8, icon: "🚫", t: "Tiền tố phủ định & đổi nghĩa", s: "un-, in-/im-/il-/ir-, dis-, mis-, non-",
html: `
<p class="lead">Nhiều câu word form đã đúng loại từ nhưng vẫn sai vì thiếu <b>nghĩa phủ định</b>. Hãy đọc nghĩa câu: những tín hiệu như <i>but, although, however, too…, bị phạt, gây ô nhiễm, mắc lỗi</i> thường cần một tiền tố phủ định.</p>
<div class="wg" data-wg="prefix"></div>
<table class="tbl">
<tr><th>Tiền tố</th><th>Quy tắc / nghĩa</th><th>Ví dụ</th></tr>
<tr><td><b>un-</b></td><td>phổ biến nhất, phải học thuộc</td><td>unhappy, unable, unemployed, unbelievable, unclear</td></tr>
<tr><td><b>in-</b></td><td>thường gặp ở từ gốc Latin</td><td>incorrect, inaccurate, informal, inconvenient, independent</td></tr>
<tr><td><b>im-</b></td><td>trước <b>p, b, m</b></td><td>impossible, impatient, imperfect, immature, imbalance</td></tr>
<tr><td><b>il-</b></td><td>trước <b>l</b></td><td>illegal, illogical, illiterate</td></tr>
<tr><td><b>ir-</b></td><td>trước <b>r</b></td><td>irregular, irresponsible, irrelevant, irreplaceable</td></tr>
<tr><td><b>dis-</b></td><td>ngược lại, không</td><td>disagree, dishonest, disappear, disadvantage, disobedient</td></tr>
<tr><td><b>mis-</b></td><td>SAI, nhầm</td><td>misunderstand, misuse, mislead</td></tr>
<tr><td><b>non-</b></td><td>không phải</td><td>non-smoker, non-violent, non-recyclable</td></tr>
</table>
<h3>Tiền tố đổi nghĩa khác</h3>
<p><b>re-</b> làm lại (rebuild, rewrite) · <b>over-</b> quá mức (overwork, overweight) · <b>under-</b> dưới mức (underestimate, underpaid) · <b>pre-</b> trước (preview) · <b>co-</b> cùng (co-worker).</p>
<div class="note">⚠️ <b>Bẫy:</b> <i>invaluable</i> = <b>VÔ GIÁ</b> (cực kỳ quý), không phải “không có giá trị”. <i>Inflammable = flammable</i> = dễ cháy. <i>In-</i> trong <i>income, inside</i> nghĩa là “vào trong”, không phải phủ định.</div>
<p class="more">🧬 Nguồn gốc các tiền tố này: <a href="../goc_tu.html#/m/1">Gốc từ · Bài 1: Tiền tố phủ định & đối lập</a>.</p>`},

{ id: 9, icon: "🎭", t: "-ed hay -ing? Người hay vật?", s: "bored/boring, employer/employee, số nhiều",
html: `
<p class="lead">Với các động từ chỉ cảm xúc (bore, interest, excite, tire…), tiếng Anh có hai tính từ. Câu hỏi then chốt: <b>ai GÂY ra cảm xúc, ai CẢM THẤY nó?</b></p>
<div class="wg" data-wg="feel"></div>
<div class="grid2">
<div class="card"><b>-ing</b> = tính chất của người/vật <b>gây ra</b> cảm xúc<br><span class="ex">The film was <b class="w a">boring</b>. (bộ phim gây chán)</span></div>
<div class="card"><b>-ed</b> = cảm xúc của người <b>nhận</b><br><span class="ex">I was <b class="w a">bored</b>. (tôi thấy chán)</span></div>
</div>
<div class="note">⚠️ Người cũng có thể là <i>-ing</i> nếu họ gây ra cảm giác cho người khác: <i>He is <b>boring</b></i> = anh ta nhạt nhẽo (làm người khác chán). <i>He is <b>bored</b></i> = anh ta đang thấy chán.</div>
<p>Cặp hay gặp: bored/boring · interested/interesting · excited/exciting · tired/tiring · surprised/surprising · shocked/shocking · embarrassed/embarrassing · disappointed/disappointing · confused/confusing · amazed/amazing · annoyed/annoying · frightened/frightening · satisfied/satisfying · relaxed/relaxing · exhausted/exhausting · frustrated/frustrating · worried/worrying · fascinated/fascinating · depressed/depressing</p>
<h3>Người làm (-er/-or) và người nhận (-ee)</h3>
<table class="tbl">
<tr><th>Người làm hành động</th><th>Người nhận hành động</th><th>Sự việc</th></tr>
<tr><td><b class="w np">employer</b> (chủ, người thuê)</td><td><b class="w np">employee</b> (nhân viên)</td><td><b class="w n">employment</b></td></tr>
<tr><td><b class="w np">trainer</b></td><td><b class="w np">trainee</b> (học viên)</td><td><b class="w n">training</b></td></tr>
<tr><td><b class="w np">interviewer</b></td><td><b class="w np">interviewee</b></td><td><b class="w n">interview</b></td></tr>
<tr><td><b class="w np">examiner</b></td><td><b class="w np">examinee</b></td><td><b class="w n">examination</b></td></tr>
<tr><td><b class="w np">payer</b></td><td><b class="w np">payee</b></td><td><b class="w n">payment</b></td></tr>
</table>
<p class="tip">💡 Khi cần danh từ, hãy hỏi: chỗ trống nói về <b>người</b> hay <b>sự việc</b>? <i>“The ___ asked me many questions”</i> → người hỏi → <b class="w np">interviewer</b>. <i>“The ___ lasted an hour”</i> → sự việc → <b class="w n">interview</b>. Rồi kiểm tra số nhiều: <i>All ___ must…</i> → <b class="w np">employees</b>.</p>`},

{ id: 10, icon: "⚖️", t: "Cặp từ dễ nhầm", s: "economic/economical, sensible/sensitive, hard/hardly…",
html: `
<p class="lead">Đây là phần “ăn điểm” ở câu khó: hai tính từ cùng họ, cùng vị trí, nhưng <b>khác nghĩa</b>. Bấm vào từng thẻ để lật xem nghĩa và ví dụ.</p>
<div class="wg" data-wg="pairs" data-x='[
["economic","thuộc về kinh tế","economic growth","economical","tiết kiệm","an economical car"],
["historic","quan trọng, nổi tiếng trong lịch sử","a historic moment","historical","thuộc về/liên quan đến lịch sử","historical documents"],
["sensible","hợp lý, khôn ngoan","a sensible decision","sensitive","nhạy cảm","sensitive skin"],
["considerable","đáng kể, nhiều","a considerable amount","considerate","chu đáo, biết nghĩ cho người khác","a considerate friend"],
["imaginative","giàu trí tưởng tượng","an imaginative child","imaginary","tưởng tượng, không có thật","an imaginary friend"],
["respectful","tôn trọng (người khác)","be respectful to teachers","respective(ly)","tương ứng, lần lượt","aged 18 and 20 respectively"],
["successful","thành công","a successful business","successive","liên tiếp","three successive wins"],
["industrial","thuộc công nghiệp","an industrial city","industrious","cần cù","an industrious student"],
["classic","kinh điển, tiêu biểu","a classic film","classical","cổ điển (âm nhạc, nghệ thuật)","classical music"],
["childish","trẻ con (chê)","childish behaviour","childlike","hồn nhiên như trẻ (khen)","childlike joy"],
["popular","được ưa chuộng","a popular song","populous","đông dân","a populous city"],
["effective","đạt kết quả mong muốn","an effective medicine","efficient","hiệu quả, ít tốn sức/tài nguyên","an efficient engine"],
["continuous","liên tục không ngắt","continuous rain","continual","lặp đi lặp lại","continual complaints"],
["valuable","có giá trị","valuable advice","invaluable","VÔ GIÁ (rất quý)","invaluable help"],
["hard","chăm chỉ; cứng (adj = adv)","work hard","hardly","hầu như không","I can hardly hear you"],
["late","muộn (adj = adv)","arrive late","lately","gần đây","I haven’t seen him lately"],
["high","cao (adj = adv)","jump high","highly","rất, hết sức","highly recommended"],
["short","ngắn (adj)","a short trip","shortly","chẳng bao lâu nữa","He will arrive shortly"]
]'></div>
<p class="tip">💡 Mẹo: tìm <b>danh từ đi kèm</b>. Tính từ dễ nhầm thường đi với những danh từ quen thuộc: <i>economic growth / crisis / policy</i> nhưng <i>economical car / way of cooking</i>.</p>`},

{ id: 11, icon: "✍️", t: "Word form khi viết: bắt lỗi của chính mình", s: "Lỗi người Việt hay mắc + checklist trước khi nộp bài",
html: `
<p class="lead">Khi viết đoạn văn, không ai cho sẵn từ trong ngoặc. Lỗi dạng từ thường lọt qua vì khi dịch sang tiếng Việt, câu sai nghe vẫn “ổn”. Dưới đây là những lỗi hay gặp nhất.</p>
<table class="tbl">
<tr><th>❌ Sai</th><th>✅ Đúng</th><th>Vì sao</th></tr>
<tr><td>She speaks English very <s>fluent</s>.</td><td>… very <b class="w av">fluently</b>.</td><td>Bổ nghĩa động từ → trạng từ</td></tr>
<tr><td>I am <s>interesting</s> in music.</td><td>I am <b class="w a">interested</b> in music.</td><td>Người cảm thấy → -ed</td></tr>
<tr><td>rapid <s>economy</s> growth</td><td>rapid <b class="w a">economic</b> growth</td><td>Trước danh từ → tính từ</td></tr>
<tr><td>The <s>develop</s> of technology</td><td>The <b class="w n">development</b> of …</td><td>the + ___ + of → danh từ</td></tr>
<tr><td>This song makes me <s>happily</s>.</td><td>… makes me <b class="w a">happy</b>.</td><td>make + O + tính từ</td></tr>
<tr><td>It is <s>importance</s> to…</td><td>It is <b class="w a">important</b> to…</td><td>It is + tính từ + to V</td></tr>
<tr><td>We should <s>strong</s> our…</td><td>We should <b class="w v">strengthen</b> our…</td><td>Sau modal → động từ</td></tr>
<tr><td>There are many <s>different</s> between…</td><td>… many <b class="w n">differences</b> …</td><td>many + danh từ số nhiều</td></tr>
</table>
<h3>🔍 Bắt lỗi: bấm vào những từ bạn nghĩ là sai</h3>
<div class="wg" data-wg="fix" data-x='{"t":"Last summer, I had a very [[excited|exciting]] trip to Da Nang. The beaches were [[beauty|beautiful]] and the local people were extremely [[friendly]]. I was really [[interesting|interested]] in the local food, and I ate [[happy|happily]] every day. The trip was [[unforgettable]], and I hope to come back [[soon]]."}'></div>
<div class="wg" data-wg="fix" data-x='{"t":"[[Pollute|Pollution]] is one of the most [[serious]] problems in big cities. It has a [[harmful]] effect on people’s [[healthy|health]]. The government should take [[effective]] measures, and people should use public transport more [[frequent|frequently]]."}'></div>
<h3>✅ Checklist trước khi nộp bài viết</h3>
<ul class="check">
<li>Sau <i>a / the / my / this / tính từ</i> là <b class="w n">danh từ</b> chưa?</li>
<li>Trước danh từ là <b class="w a">tính từ</b> (không phải danh từ hay trạng từ)?</li>
<li>Sau <i>be, become, seem, look, feel</i> và <i>make + O</i> dùng <b class="w a">tính từ</b>?</li>
<li>Từ mô tả hành động là <b class="w av">trạng từ</b> (-ly)?</li>
<li>Cảm xúc của người dùng <b>-ed</b>, tính chất của sự việc dùng <b>-ing</b>?</li>
<li>Sau <i>many, a lot of, several</i> danh từ đã ở <b>số nhiều</b>? Danh từ không đếm được không thêm -s?</li>
<li>Các cặp dễ nhầm (economic/economical…) đã đúng nghĩa?</li>
</ul>`}
];

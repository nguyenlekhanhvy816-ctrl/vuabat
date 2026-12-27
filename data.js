// Dữ liệu tham khảo, trên 100 g phần ăn được. Giá là ước lượng (đồng/100 g), chỉnh ở đây nếu chợ gần nhà khác giá.
// id | tên | kcal | đạm g | giá | nhóm
const FOODS = `ucga|Ức gà sống|110|23|9000|dam
duiga|Đùi gà bỏ da, sống|125|19.5|9000|dam
heonac|Thịt heo nạc sống|143|21|14000|dam
bachi|Ba chỉ heo sống|360|14|16000|dam
heobam|Thịt heo xay nạc vừa|210|18|13000|dam
suon|Sườn heo sống (phần thịt)|230|17|18000|dam
bo|Thịt bò nạc sống|140|21.5|28000|dam
caloc|Cá lóc sống|97|18.5|13000|dam
cathu|Cá thu sống|166|19|22000|dam
cahoi|Cá hồi sống|205|20|50000|dam
caro|Cá rô phi sống|98|20|7000|dam
canuc|Cá nục sống|111|20|9000|dam
tom|Tôm tươi bóc vỏ|90|20|28000|dam
muc|Mực tươi|85|16|25000|dam
trung|Trứng gà (1 quả ≈ 55 g)|145|12.6|6000|dam
dauphu|Đậu phụ trắng|80|8.5|3500|dam
gioLua|Giò lụa|215|17|18000|dam
cangu|Cá ngừ hộp ngâm nước|115|25|22000|dam
raumuong|Rau muống|25|3|3000|rau
caingot|Cải ngọt|18|1.7|3000|rau
caixanh|Cải bẹ xanh|20|2|3000|rau
bapcai|Bắp cải|27|1.6|2500|rau
suplo|Súp lơ xanh|34|2.8|6000|rau
cachua|Cà chua|20|0.9|3500|rau
duachuot|Dưa chuột|15|0.7|2500|rau
bidao|Bí đao|13|0.5|2500|rau
bido|Bí đỏ|30|1|2500|rau
bingoi|Bí ngòi|18|1.2|4500|rau
muop|Mướp|18|0.9|3000|rau
khoqua|Khổ qua|18|1|4000|rau
caphao|Cà tím|25|1|3000|rau
nam|Nấm rơm, nấm tươi|28|3|9000|rau
carot|Cà rốt|40|1|2500|rau
gia|Giá đỗ|30|3|2500|rau
mongtoi|Mồng tơi|19|1.8|3000|rau
xalach|Xà lách, rau sống|15|1.4|5000|rau
hanhtay|Hành tây|40|1.1|2500|rau
dua|Dứa (thơm)|50|0.5|2500|rau
rong|Rong biển khô|230|22|60000|rau
gao|Gạo trắng (sống)|350|7|2200|tinh
com|Cơm trắng chín|130|2.7|1000|tinh
gaolut|Gạo lứt (sống)|350|7.5|3500|tinh
bun|Bún tươi|110|1.7|1800|tinh
pho|Bánh phở tươi|125|2.5|2000|tinh
mien|Miến khô|340|0.6|8000|tinh
banhmi|Bánh mì|265|8.5|5000|tinh
khoailang|Khoai lang|90|1.5|2500|tinh
khoaitay|Khoai tây|77|2|3000|tinh
ngo|Ngô hạt|96|3.4|4000|tinh
yenmach|Yến mạch|380|13|7000|tinh
banhtrang|Bánh tráng|335|4|6000|tinh
chuoi|Chuối|90|1.1|2500|khac
tao|Táo|52|0.3|6000|khac
oi|Ổi|50|1.5|2500|khac
thanhlong|Thanh long|52|1.2|2500|khac
cam|Cam|47|0.9|4000|khac
duahau|Dưa hấu|30|0.6|1500|khac
xoai|Xoài|62|0.7|4000|khac
bobut|Bơ (quả)|160|2|6000|khac
suachua|Sữa chua không đường|61|3.8|7000|khac
suatuoi|Sữa tươi không đường|62|3.2|3500|khac
suadau|Sữa đậu nành ít đường|45|3|2500|khac
hatdieu|Hạt điều, hạnh nhân|580|19|30000|khac
lac|Lạc rang|570|25|8000|khac
dau|Dầu ăn|884|0|0|gv
mam|Nước mắm|45|7|0|gv
tuong|Nước tương|55|6|0|gv
duong|Đường|390|0|0|gv
me|Mè (vừng)|570|18|0|gv`.split('\n').map(l=>{const[id,n,k,p,c,cat]=l.split('|');return{id,n,k:+k,p:+p,c:+c,cat}});
const F = Object.fromEntries(FOODS.map(f=>[f.id,f]));

// loại | tên | phút | thẻ | nguyên liệu (g cho 1 người) | cách làm
// thẻ: chay, bac, trung, nam, cay, thanh, dam (đậm đà), chua
const RECIPES = `sang|Phở gà ức|25|bac thanh|pho:150 ucga:90 hanhtay:30 gia:50 mam:8|Luộc ức gà với hành tây nướng và gừng 15 phút, vớt ra xé sợi.;Nêm nước dùng bằng nước mắm, không cần thêm mỡ.;Chần bánh phở và giá, xếp gà, chan nước nóng, thêm hành.
sang|Bún bò nấu nhạt mỡ|30|trung cay dam|bun:150 bo:80 gia:50 hanhtay:20 mam:8 dau:3|Phi sả ớt với chút dầu, xào sơ bò.;Đổ nước, thêm sả đập dập, nấu 15 phút rồi nêm mắm.;Chan lên bún, ăn kèm giá và rau thơm.
sang|Bánh mì trứng ốp dưa chuột|10|nam dam|banhmi:65 trung:110 duachuot:60 cachua:40 dau:3 tuong:5|Ốp 2 trứng bằng chảo chống dính với rất ít dầu.;Nướng nóng bánh mì, kẹp trứng, dưa chuột, cà chua.;Rưới nước tương, thêm ớt nếu thích.
sang|Bánh mì ức gà xé|12|nam|banhmi:65 ucga:80 duachuot:60 carot:30 tuong:8|Luộc hoặc áp chảo ức gà, xé sợi, trộn nước tương và tiêu.;Kẹp vào bánh mì với dưa chuột và cà rốt bào.
sang|Yến mạch sữa chua chuối|5|chay thanh|yenmach:40 suachua:120 chuoi:80|Trộn yến mạch với sữa chua, để 5 phút cho mềm (hoặc qua đêm trong tủ lạnh).;Cắt chuối lên trên.
sang|Khoai lang, trứng luộc và sữa đậu nành|20|chay thanh|khoailang:150 trung:55 suadau:200|Hấp khoai 15–20 phút.;Luộc trứng 8 phút, dùng với sữa đậu nành.
sang|Cháo yến mạch thịt bằm|12|bac thanh|yenmach:45 heobam:50 carot:30 hanhtay:15 mam:6|Xào thịt bằm với hành tây trên chảo khô.;Cho yến mạch, cà rốt bào và 300 ml nước, nấu 6 phút.;Nêm mắm, tiêu, hành lá.
sang|Miến gà nấm|20|bac thanh|mien:45 ucga:80 nam:50 mam:8|Luộc ức gà, xé sợi.;Nấu nấm trong nước luộc gà, nêm mắm.;Chần miến, xếp gà, chan nước dùng.
sang|Bún đậu phụ cà chua|20|chay chua|bun:150 dauphu:130 cachua:120 dau:5 tuong:10|Áp chảo đậu phụ cho vàng.;Xào cà chua nhừ, thêm nước, nêm nước tương, chút dấm.;Chan lên bún cùng đậu phụ và rau thơm.
sang|Cơm nắm rong biển cá ngừ|10|dam|com:130 cangu:70 rong:3 duachuot:60 me:3|Trộn cơm với cá ngừ ráo nước và mè.;Nắm lại, cuộn rong biển, ăn kèm dưa chuột.
man|Gà kho sả ớt|25|nam cay dam|duiga:140 dau:4 mam:12 duong:4|Ướp gà với mắm, sả băm, ớt, tiêu 10 phút.;Xào săn với ít dầu, thêm nửa bát nước.;Kho lửa nhỏ 15 phút tới khi sệt.
man|Ức gà áp chảo mật mắm tỏi|20|dam|ucga:150 dau:5 mam:10 duong:5|Khía ức gà, ướp muối tiêu 10 phút.;Áp chảo mỗi mặt 5–6 phút tới khi chín hẳn.;Đun mắm, tỏi, đường, chút nước cho sánh rồi áo lên gà.
man|Thịt heo nạc kho tiêu|25|bac dam|heonac:120 dau:3 mam:12 duong:4|Thái thịt mỏng, ướp mắm, đường, nhiều tiêu.;Đảo săn, thêm nước xâm xấp, kho 15 phút.
man|Thịt kho trứng ít mỡ|45|nam dam|heonac:90 trung:55 mam:12 duong:5|Luộc trứng, bóc vỏ.;Ướp thịt nạc vai với mắm, đường, tỏi.;Kho thịt với nước dừa loãng hoặc nước lọc 30 phút, cho trứng vào 15 phút cuối.
man|Bò xào súp lơ|15|dam|bo:110 suplo:150 dau:6 tuong:8|Chần súp lơ 1 phút.;Xào bò lửa lớn 1–2 phút, để riêng.;Xào súp lơ với tỏi, trút bò vào, nêm nước tương.
man|Bò xào dứa cà chua|15|bac chua|bo:110 dua:80 cachua:60 hanhtay:40 dau:6 mam:8|Xào nhanh bò với tỏi rồi để riêng.;Xào dứa, cà chua, hành tây 3 phút.;Trút bò lại, nêm mắm, tiêu.
man|Cá lóc kho tộ|35|nam dam cay|caloc:160 dau:4 mam:12 duong:6|Ướp cá với mắm, đường, tiêu, ớt 15 phút.;Kho lửa nhỏ 20–25 phút, trở nhẹ một lần.
man|Cá thu sốt cà chua|25|bac chua|cathu:120 cachua:120 dau:5 mam:8|Áp chảo cá vàng hai mặt với ít dầu.;Xào cà chua nhừ, thêm nước và mắm.;Cho cá vào rim 8 phút, thêm thì là.
man|Cá nục kho dứa|35|trung cay chua|canuc:150 dua:60 dau:3 mam:12 duong:4|Xếp dứa dưới đáy nồi, đặt cá lên.;Thêm mắm, ớt, đường, nước xâm xấp.;Kho lửa nhỏ 25 phút.
man|Cá rô phi hấp gừng|25|thanh|caro:180 dau:4 tuong:10|Khía cá, nhồi gừng và hành.;Hấp 12–15 phút.;Rưới nước tương và chút dầu hành nóng.
man|Tôm rim mặn ngọt|15|trung dam|tom:140 dau:5 mam:10 duong:6|Đảo tôm với tỏi cho săn.;Thêm mắm, đường, tiêu, rim 5 phút cho áo đều.
man|Mực xào chua ngọt|20|chua nam|muc:150 dua:60 cachua:60 hanhtay:40 dau:6 mam:8 duong:3|Chần mực 30 giây, để ráo.;Xào dứa, cà chua, hành tây.;Cho mực vào đảo nhanh 1 phút, nêm vừa ăn.
man|Trứng đúc thịt|15|bac|trung:110 heobam:40 dau:4 mam:5|Đánh trứng với thịt bằm, hành lá, mắm.;Rán lửa nhỏ bằng chảo chống dính, đậy nắp 4 phút rồi lật.
man|Đậu phụ nhồi thịt sốt cà|30|bac chua|dauphu:150 heobam:50 cachua:120 dau:5 mam:8|Nhồi thịt bằm vào đậu, áp chảo vàng.;Nấu sốt cà chua, thả đậu vào rim 10 phút.
man|Đậu phụ sả ớt|15|chay cay dam|dauphu:220 dau:7 tuong:12|Áp chảo đậu vàng các mặt.;Phi sả ớt, cho đậu và nước tương vào đảo đều.
man|Nấm kho tiêu đậu phụ|20|chay dam|nam:150 dauphu:150 dau:6 tuong:12 duong:3|Xào nấm cho ra nước.;Thêm đậu phụ, nước tương, tiêu, kho 10 phút.
man|Đậu phụ hấp nấm|20|chay thanh|dauphu:220 nam:100 tuong:12 dau:3|Xếp nấm lên đậu phụ, hấp 10 phút.;Rưới nước tương với gừng và hành.
man|Trứng xào cà chua|10|chay chua|trung:110 cachua:150 dau:6 tuong:5|Xào trứng vừa đông rồi để riêng.;Xào cà chua nhừ, trút trứng lại, nêm nhạt.
canh|Canh chua cá nấu dứa (ít cá)|20|nam chua|caro:40 dua:40 cachua:60 gia:60 mam:8|Nấu dứa, cà chua với nước me.;Thả cá 8 phút, thêm giá, nêm mắm, rau ngổ.
canh|Canh cải xanh thịt bằm|12|bac thanh|caixanh:150 heobam:20 mam:6|Nấu thịt bằm với gừng.;Cho cải vào, sôi lại 2 phút, nêm mắm.
canh|Canh bí đao tôm|15|thanh|bidao:180 tom:25 mam:6|Đun tôm băm với nước.;Cho bí vào nấu 7 phút, nêm mắm, hành lá.
canh|Canh mồng tơi nấu mướp|12|chay bac thanh|mongtoi:120 muop:80 tuong:5|Đun sôi nước, cho mướp vào 3 phút.;Thêm mồng tơi, sôi lại, nêm nhạt.
canh|Canh rong biển đậu phụ|10|chay thanh|rong:5 dauphu:60 tuong:6|Ngâm rong biển 5 phút.;Nấu với đậu phụ 5 phút, nêm nước tương.
canh|Rau muống luộc chấm mắm chanh|8|bac|raumuong:200 mam:8|Luộc rau trong nước sôi già 2 phút.;Chấm mắm pha chanh, tỏi, ớt.
canh|Cải ngọt xào tỏi ít dầu|8|chay|caingot:200 dau:4 tuong:5|Phi tỏi, xào cải lửa lớn 3 phút.;Thêm 2 thìa nước thay vì thêm dầu.
canh|Bắp cải luộc chấm nước tương|10|chay thanh|bapcai:200 tuong:10|Luộc bắp cải 5 phút.;Chấm nước tương dầm ớt.
canh|Salad dưa chuột cà chua|8|chay nam chua|duachuot:120 cachua:80 xalach:50 dau:3 tuong:5|Thái rau củ.;Trộn chanh, nước tương, chút dầu, tiêu.
canh|Canh khổ qua trứng|12|chay nam|khoqua:120 trung:28 tuong:5|Thái mỏng khổ qua, nấu 5 phút.;Đổ trứng đánh tan vào, tắt bếp.
canh|Bí đỏ xào tỏi|15|chay bac|bido:180 dau:4 tuong:5|Xào tỏi thơm, cho bí vào đảo.;Thêm chút nước, đậy nắp 7 phút.
phu|Sữa chua không đường và ổi|2|chay thanh|suachua:100 oi:120|Cắt ổi, ăn kèm sữa chua.
phu|Chuối và hạt điều|1|chay|chuoi:90 hatdieu:10|Ăn trước khi tập 30–45 phút là hợp.
phu|Trứng luộc và dưa chuột|10|chay|trung:55 duachuot:150|Luộc trứng 8 phút, chấm muối tiêu.
phu|Thanh long|2|chay thanh|thanhlong:200|Cắt miếng, để lạnh.
phu|Khoai lang hấp|20|chay|khoailang:130|Hấp 15–20 phút.
phu|Sữa đậu nành và táo|2|chay|suadau:200 tao:100|Chọn loại ít đường.
phu|Dưa hấu và sữa chua|3|chay|duahau:200 suachua:100|Trộn lạnh.`.split('\n').map((l,i)=>{
  const[ty,n,t,tags,ing,how]=l.split('|');
  return{i,ty,n,t:+t,tags:tags.split(' '),ing:ing.split(' ').map(x=>{const[id,g]=x.split(':');return{id,g:+g}}),how:how.split(';')}});

// Tư thế: đầu, vai, hông, gối1, chân1, gối2, chân2, khuỷu1, tay1, khuỷu2, tay2 (khung 100×100)
const ST='50,14 50,26 50,52 51,72 50,92 49,72 48,92 48,39 50,51 53,39 54,51';
const ALL4='77,56 66,60 36,60 36,90 20,90 37,90 21,90 66,75 66,90 67,75 68,90';
const EX = [
 {id:'dibo',n:'Đi bộ trên máy',met:3.6,a:'51,14 50,26 49,52 58,70 64,90 46,72 34,88 42,38 40,49 57,38 65,46',b:'51,14 50,26 49,52 46,72 34,88 58,70 64,90 57,38 65,46 42,38 40,49',prop:'M14 94H86M82 94L90 48H78',
  how:['Kẹp dây an toàn vào áo, đứng hai bên băng rồi mới bật máy ở 2–3 km/h.','Bước lên, mắt nhìn thẳng, vai thả lỏng, tay đánh tự nhiên.','Tăng tốc dần trong 3–5 phút tới mức vẫn nói được câu ngắn.','Giảm dần 2–3 phút cuối, chờ băng dừng hẳn mới bước xuống.'],
  err:['Bám chặt tay vịn: máy vẫn đếm calo nhưng bạn đốt ít hơn.','Cúi nhìn điện thoại làm mỏi cổ và dễ hụt chân.']},
 {id:'squat',n:'Squat',met:5,a:'50,14 50,26 50,52 52,72 50,92 50,72 48,92 60,31 72,30 60,33 72,32',b:'55,31 49,42 35,68 59,69 50,92 57,71 48,92 62,45 74,42 62,47 74,44',
  how:['Đứng chân rộng bằng vai, mũi chân hơi xoay ra ngoài.','Đẩy hông ra sau như ngồi xuống ghế, tay đưa ra trước.','Xuống tới mức thấy thoải mái, gối hướng theo mũi chân.','Đạp cả bàn chân để đứng lên, thở ra.'],
  err:['Gối chụm vào trong.','Nhón gót: hãy dồn lực vào giữa bàn chân.','Mới tập thì đặt ghế phía sau, chạm mông rồi đứng dậy.']},
 {id:'lunge',n:'Chùng chân ra sau',met:4.5,a:'50,14 50,26 50,52 52,72 52,92 49,72 48,92 42,37 49,49 58,37 52,49',b:'49,26 49,38 49,63 66,70 66,92 42,85 25,90 41,49 48,61 57,49 51,61',
  how:['Đứng thẳng, hai tay chống hông.','Bước một chân ra sau, hạ gối sau gần chạm sàn.','Gối trước nằm trên bàn chân, lưng thẳng.','Đạp chân trước để về vị trí đầu, đổi chân.'],
  err:['Bước quá ngắn làm gối trước chịu lực nhiều.','Mất thăng bằng thì vịn tường hoặc ghế.']},
 {id:'cau',n:'Nâng hông',met:3.5,a:'13,85 24,89 49,89 66,67 74,91 64,67 72,91 34,92 45,92 35,92 46,92',b:'13,85 24,89 47,71 67,65 74,91 65,65 72,91 34,92 45,92 35,92 46,92',
  how:['Nằm ngửa, gập gối, bàn chân cách mông khoảng một gang tay.','Siết bụng và mông, nâng hông tới khi vai, hông, gối thẳng hàng.','Giữ 1–2 giây, hạ xuống chậm.'],
  err:['Ưỡn lưng quá cao: dừng khi thân người thẳng.','Đẩy bằng mũi chân: hãy đẩy bằng gót.']},
 {id:'chongday',n:'Chống đẩy quỳ gối',met:3.8,a:'77,51 66,57 40,73 21,90 10,80 22,90 11,81 67,74 68,91 69,74 70,91',b:'78,76 66,79 41,84 21,90 10,80 22,90 11,81 55,76 68,91 57,77 70,91',
  how:['Quỳ gối, tay chống rộng hơn vai một chút.','Giữ đầu, lưng, hông thành một đường thẳng.','Hạ ngực gần sàn, khuỷu chếch ra sau khoảng 45°.','Đẩy lên và thở ra.'],
  err:['Võng lưng hoặc nhô mông.','Khuỷu bè ngang vai: dễ đau vai.']},
 {id:'daytuong',n:'Chống đẩy tường',met:3,a:'56,20 52,31 41,58 35,76 29,92 34,76 27,92 65,34 80,34 65,36 80,36',b:'70,23 64,34 47,60 38,77 29,92 37,77 27,92 62,48 80,36 60,48 80,38',prop:'M84 6V94M10 94H84',
  how:['Đứng cách tường một cánh tay, đặt tay ngang ngực.','Giữ người thẳng, gập khuỷu đưa ngực về phía tường.','Đẩy ra và thở ra. Muốn khó hơn thì lùi chân xa thêm.'],
  err:['Gập hông thay vì gập tay.','Nhún vai lên sát tai.']},
 {id:'plank',n:'Plank khuỷu tay',met:3.3,a:'83,60 72,66 44,73 28,81 12,91 29,82 13,92 72,92 85,92 73,92 86,92',b:'83,59 72,65 44,71 28,80 12,91 29,81 13,92 72,92 85,92 73,92 86,92',
  how:['Chống khuỷu ngay dưới vai, duỗi chân ra sau.','Siết bụng, mông; người thẳng từ đầu tới gót.','Thở đều, mắt nhìn xuống sàn. Mỏi quá thì hạ gối.'],
  err:['Nín thở.','Hông võng xuống: dừng lại nghỉ, đừng cố giữ thêm.']},
 {id:'deadbug',n:'Con bọ (dead bug)',met:3.3,a:'13,85 24,88 50,88 53,66 72,66 51,66 70,67 25,72 26,56 27,72 28,56',b:'13,85 24,88 50,88 70,83 90,80 51,66 70,67 25,72 26,56 13,76 3,68',
  how:['Nằm ngửa, tay giơ thẳng, gối gập 90° trên hông.','Ép lưng dưới sát sàn.','Hạ một tay qua đầu và chân đối diện ra xa, không chạm sàn.','Thu về, đổi bên.'],
  err:['Lưng dưới bật khỏi sàn: hãy duỗi chân cao hơn.','Làm quá nhanh.']},
 {id:'birddog',n:'Chim chó (bird dog)',met:3,a:ALL4,b:'77,58 66,60 36,60 20,59 4,57 37,90 21,90 66,75 66,90 80,54 94,49',
  how:['Chống tay dưới vai, gối dưới hông.','Duỗi một tay ra trước và chân đối diện ra sau.','Giữ 2 giây, hông không xoay, rồi đổi bên.'],
  err:['Đá chân quá cao làm võng lưng.','Ngửa cổ lên: hãy nhìn xuống sàn.']},
 {id:'nangoi',n:'Nâng cao gối tại chỗ',met:4,a:'50,14 50,26 50,52 65,55 63,75 49,72 48,92 42,37 38,48 60,35 66,24',b:'50,14 50,26 50,52 51,72 50,92 65,55 63,75 60,35 66,24 42,37 38,48',
  how:['Đứng thẳng, siết nhẹ bụng.','Nâng từng gối ngang hông, tay đánh ngược chân.','Đặt chân xuống nhẹ, nửa bàn chân trước chạm sàn trước.'],
  err:['Ngả người ra sau.','Dậm mạnh: ồn và hại gối.']},
 {id:'jack',n:'Bật tay bước ngang (không nhảy)',met:4.3,a:'50,14 50,26 50,52 48,72 47,92 52,72 53,92 42,38 40,51 58,38 60,51',b:'50,14 50,26 50,52 47,72 45,92 60,70 69,92 37,18 34,5 63,18 66,5',
  how:['Đứng chụm chân, tay xuôi.','Bước một chân sang ngang, đồng thời vung hai tay qua đầu.','Thu về rồi đổi bên, giữ nhịp đều.'],
  err:['Tay chỉ giơ nửa chừng.','Khóa cứng gối khi bước.']},
 {id:'gap',n:'Giãn đùi sau và lưng',met:2.3,a:'50,16 50,27 50,53 51,73 50,92 49,73 48,92 48,14 50,2 53,14 54,2',b:'63,84 60,72 45,54 50,73 50,92 48,73 48,92 63,80 64,91 66,80 67,91',
  how:['Hít vào, vươn tay qua đầu.','Thở ra, gập từ hông xuống, gối hơi chùng.','Thả lỏng cổ, giữ 20–30 giây.'],
  err:['Nhún giật để với xa hơn.','Khóa cứng gối.']},
 {id:'embe',n:'Tư thế em bé',met:2,a:ALL4,b:'64,87 55,82 27,76 40,91 18,91 41,91 19,91 71,89 88,91 72,90 89,91',
  how:['Quỳ gối, ngồi mông về phía gót.','Trườn tay ra trước, trán gần sàn.','Thở chậm bằng bụng 30–60 giây.'],
  err:['Nín thở. Nếu đau gối, kê gối mềm dưới mông.']}];
const X = Object.fromEntries(EX.map(x=>[x.id,x]));
// Môn tự chọn: tên | MET
const SPORTS=`Đi bộ ngoài trời|3.5
Chạy bộ chậm (8 km/h)|8.3
Đạp xe nhẹ|4
Đạp xe vừa|6.8
Bơi thoải mái|6
Yoga|2.5
Pilates|3
Zumba, aerobic|6.5
Nhảy dây|11
Cầu lông|5.5
Bóng bàn|4
Pickleball|5
Tập tạ vừa sức|3.5
HIIT|8
Leo cầu thang|6
Lắc vòng|4
Khiêu vũ|4.5
Lau dọn nhà|3.3`.split('\n').map(l=>{const[n,m]=l.split('|');return{n,met:+m}});

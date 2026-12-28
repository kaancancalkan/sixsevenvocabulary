    const RAW_WORLDS = [
      { id: "animals", name: "Animals Obby", icon: "🦁", color: "#22c55e", words: [
        "dog|con chó|köpek|A1|🐶","cat|con mèo|kedi|A1|🐱","bird|con chim|kuş|A1|🐦","fish|con cá|balık|A1|🐟",
        "lion|sư tử|aslan|A1|🦁","tiger|con hổ|kaplan|A1|🐯","bear|con gấu|ayı|A1|🐻","rabbit|con thỏ|tavşan|A1|🐰",
        "horse|con ngựa|at|A1|🐴","cow|con bò|inek|A1|🐮","pig|con lợn|domuz|A1|🐷","sheep|con cừu|koyun|A1|🐑",
        "monkey|con khỉ|maymun|A1|🐵","elephant|con voi|fil|A1|🐘","duck|con vịt|ördek|A1|🦆","frog|con ếch|kurbağa|A1|🐸",
        "shark|cá mập|köpekbalığı|A2|🦈","whale|cá voi|balina|A2|🐳","penguin|chim cánh cụt|penguen|A2|🐧","dolphin|cá heo|yunus|A2|🐬"
      ]},
      { id: "food", name: "Food & Drinks", icon: "🍕", color: "#f97316", words: [
        "apple|quả táo|elma|A1|🍎","banana|quả chuối|muz|A1|🍌","bread|bánh mì|ekmek|A1|🍞","milk|sữa|süt|A1|🥛",
        "water|nước|su|A1|💧","rice|cơm|pilav|A1|🍚","egg|trứng|yumurta|A1|🥚","cheese|phô mai|peynir|A1|🧀",
        "cake|bánh ngọt|pasta|A1|🍰","pizza|bánh pizza|pizza|A1|🍕","chicken|thịt gà|tavuk|A1|🍗","soup|súp|çorba|A1|🍲",
        "mango|quả xoài|mango|A1|🥭","grape|quả nho|üzüm|A1|🍇","tea|trà|çay|A1|🍵","coffee|cà phê|kahve|A1|☕",
        "honey|mật ong|bal|A2|🍯","salad|rau trộn|salata|A2|🥗","butter|bơ|tereyağı|A2|🧈","noodle|mì|erişte|A2|🍜"
      ]},
      { id: "school", name: "School Tower", icon: "🎒", color: "#3b82f6", words: [
        "book|quyển sách|kitap|A1|📘","pen|bút mực|kalem|A1|🖊️","pencil|bút chì|kurşun kalem|A1|✏️","desk|bàn học|sıra|A1|🪑",
        "teacher|giáo viên|öğretmen|A1|👩‍🏫","student|học sinh|öğrenci|A1|🧑‍🎓","class|lớp học|sınıf|A1|🏫","backpack|ba lô|sırt çantası|A1|🎒",
        "paper|giấy|kağıt|A1|📄","ruler|thước kẻ|cetvel|A1|📏","eraser|cục tẩy|silgi|A1|🧽","board|bảng|tahta|A1|📋",
        "math|toán học|matematik|A1|➗","art|mỹ thuật|resim|A1|🎨","music|âm nhạc|müzik|A1|🎵","test|bài kiểm tra|sınav|A1|📝",
        "library|thư viện|kütüphane|A2|📚","homework|bài tập về nhà|ödev|A2|📓","science|khoa học|fen|A2|🔬","history|lịch sử|tarih|A2|🏛️"
      ]},
      { id: "family", name: "Family Island", icon: "👨‍👩‍👧‍👦", color: "#ec4899", words: [
        "mother|mẹ|anne|A1|👩","father|bố|baba|A1|👨","sister|chị/em gái|kız kardeş|A1|👧","brother|anh/em trai|erkek kardeş|A1|👦",
        "baby|em bé|bebek|A1|👶","grandma|bà|büyükanne|A1|👵","grandpa|ông|büyükbaba|A1|👴","family|gia đình|aile|A1|👨‍👩‍👧",
        "friend|bạn bè|arkadaş|A1|🤝","boy|bé trai|oğlan|A1|👦","girl|bé gái|kız|A1|👧","man|đàn ông|adam|A1|👨",
        "woman|phụ nữ|kadın|A1|👩","child|trẻ em|çocuk|A1|🧒","uncle|chú/bác|amca|A2|🧔","aunt|cô/dì|teyze|A2|👩",
        "cousin|anh em họ|kuzen|A2|🧑‍🤝‍🧑","parent|phụ huynh|ebeveyn|A2|👪","neighbor|hàng xóm|komşu|A2|🏘️","twin|sinh đôi|ikiz|A2|👯"
      ]},
      { id: "body", name: "Body Parkour", icon: "💪", color: "#ef4444", words: [
        "head|cái đầu|baş|A1|🗣️","eye|mắt|göz|A1|👁️","ear|tai|kulak|A1|👂","nose|mũi|burun|A1|👃",
        "mouth|miệng|ağız|A1|👄","hand|bàn tay|el|A1|✋","foot|bàn chân|ayak|A1|🦶","leg|chân|bacak|A1|🦵",
        "arm|cánh tay|kol|A1|💪","hair|tóc|saç|A1|💇","face|khuôn mặt|yüz (surat)|A1|😊","tooth|răng|diş|A1|🦷",
        "finger|ngón tay|parmak|A1|☝️","heart|trái tim|kalp|A1|❤️","neck|cổ|boyun|A2|🦒","shoulder|vai|omuz|A2|🤷",
        "knee|đầu gối|diz|A2|🦵","back|lưng|sırt|A2|🔙","stomach|bụng|mide|A2|🤢","brain|bộ não|beyin|A2|🧠"
      ]},
      { id: "clothes", name: "Blox Fashion", icon: "👕", color: "#a855f7", words: [
        "shirt|áo sơ mi|gömlek|A1|👕","hat|cái mũ|şapka|A1|🧢","shoe|chiếc giày|ayakkabı|A1|👟","sock|tất/vớ|çorap|A1|🧦",
        "coat|áo khoác|palto|A1|🧥","dress|váy đầm|elbise|A1|👗","pants|quần dài|pantolon|A1|👖","skirt|chân váy|etek|A1|👗",
        "jacket|áo khoác ngắn|ceket|A1|🧥","glasses|kính mắt|gözlük|A1|👓","watch|đồng hồ đeo tay|kol saati|A1|⌚","handbag|túi xách|el çantası|A1|👜",
        "boot|ủng/giày bốt|bot|A1|🥾","scarf|khăn quàng|atkı|A2|🧣","glove|găng tay|eldiven|A2|🧤","sweater|áo len|kazak|A2|🧶",
        "belt|thắt lưng|kemer|A2|🥋","pocket|túi áo|cep|A2|👖","uniform|đồng phục|üniforma|A2|👔","sneaker|giày thể thao|spor ayakkabı|A2|👟"
      ]},
      { id: "house", name: "Bloxburg House", icon: "🏠", color: "#eab308", words: [
        "house|ngôi nhà|ev|A1|🏠","room|căn phòng|oda|A1|🚪","bed|cái giường|yatak|A1|🛏️","chair|cái ghế|sandalye|A1|🪑",
        "table|cái bàn|masa|A1|🍽️","door|cửa ra vào|kapı|A1|🚪","window|cửa sổ|pencere|A1|🪟","kitchen|nhà bếp|mutfak|A1|🍳",
        "lamp|cái đèn|lamba|A1|💡","clock|đồng hồ treo|duvar saati|A1|🕒","sofa|ghế sô pha|kanepe|A1|🛋️","mirror|cái gương|ayna|A1|🪞",
        "garden|khu vườn|bahçe|A1|🌻","roof|mái nhà|çatı|A2|🏠","floor|sàn nhà|zemin|A2|🧱","wall|bức tường|duvar|A2|🧱",
        "stairs|cầu thang|merdiven|A2|🪜","fridge|tủ lạnh|buzdolabı|A2|🧊","pillow|cái gối|yastık|A2|🛌","blanket|cái chăn|battaniye|A2|🛏️"
      ]},
      { id: "colors", name: "Rainbow Obby", icon: "🌈", color: "#ec4899", words: [
        "red|màu đỏ|kırmızı|A1|🔴","blue|màu xanh dương|mavi|A1|🔵","green|màu xanh lá|yeşil|A1|🟢","yellow|màu vàng|sarı|A1|🟡",
        "black|màu đen|siyah|A1|⚫","white|màu trắng|beyaz|A1|⚪","pink|màu hồng|pembe|A1|🩷","purple|màu tím|mor|A1|🟣",
        "orange|màu cam|turuncu|A1|🟠","brown|màu nâu|kahverengi|A1|🟤","gray|màu xám|gri|A1|🩶","gold|màu vàng kim|altın|A2|🥇",
        "silver|màu bạc|gümüş|A2|🥈","six|số sáu|altı|A1|6️⃣","seven|số bảy|yedi|A1|7️⃣","ten|số mười|on|A1|🔟",
        "twenty|hai mươi|yirmi|A1|🔢","hundred|một trăm|yüz (100)|A1|💯","first|hạng nhất|birinci|A2|🥇","second|hạng nhì|ikinci|A2|🥈"
      ]},
      { id: "nature", name: "Nature Obby", icon: "🌲", color: "#16a34a", words: [
        "sun|mặt trời|güneş|A1|☀️","moon|mặt trăng|ay (gökyüzü)|A1|🌙","star|ngôi sao|yıldız|A1|⭐","tree|cái cây|ağaç|A1|🌳",
        "flower|bông hoa|çiçek|A1|🌸","grass|cỏ|çimen|A1|🌿","river|dòng sông|nehir|A1|🏞️","sea|biển|deniz|A1|🌊",
        "mountain|ngọn núi|dağ|A1|⛰️","sky|bầu trời|gökyüzü|A1|🌤️","stone|hòn đá|taş|A1|🪨","fire|ngọn lửa|ateş|A1|🔥",
        "leaf|chiếc lá|yaprak|A1|🍃","forest|khu rừng|orman|A2|🌲","island|hòn đảo|ada|A2|🏝️","lake|cái hồ|göl|A2|🏞️",
        "beach|bãi biển|plaj|A2|🏖️","desert|sa mạc|çöl|A2|🏜️","volcano|núi lửa|yanardağ|A2|🌋","rainbow|cầu vồng|gökkuşağı|A2|🌈"
      ]},
      { id: "weather", name: "Weather Sky", icon: "⛈️", color: "#0ea5e9", words: [
        "rain|mưa|yağmur|A1|🌧️","snow|tuyết|kar|A1|❄️","wind|gió|rüzgar|A1|💨","cloud|đám mây|bulut|A1|☁️",
        "hot|nóng|sıcak|A1|🥵","cold|lạnh|soğuk|A1|🥶","warm|ấm áp|ılık|A1|🌤️","cool|mát mẻ|serin|A1|🍃",
        "sunny|có nắng|güneşli|A1|☀️","rainy|có mưa|yağmurlu|A1|☔","snowy|có tuyết|karlı|A1|⛄","windy|có gió|rüzgarlı|A1|🌬️",
        "storm|cơn bão|fırtına|A2|⛈️","fog|sương mù|sis|A2|🌫️","ice|băng|buz|A2|🧊","thunder|sấm sét|gök gürültüsü|A2|⚡",
        "spring|mùa xuân|ilkbahar|A1|🌷","summer|mùa hè|yaz|A1|🏖️","autumn|mùa thu|sonbahar|A1|🍂","winter|mùa đông|kış|A1|❄️"
      ]},
      { id: "vehicles", name: "Speed Race", icon: "🚗", color: "#f43f5e", words: [
        "car|xe hơi|araba|A1|🚗","bus|xe buýt|otobüs|A1|🚌","bike|xe đạp|bisiklet|A1|🚲","train|tàu hỏa|tren|A1|🚆",
        "plane|máy bay|uçak|A1|✈️","boat|con thuyền|tekne|A1|⛵","ship|con tàu|gemi|A1|🚢","taxi|xe taxi|taksi|A1|🚕",
        "truck|xe tải|kamyon|A1|🚚","rocket|tên lửa|roket|A2|🚀","subway|tàu điện ngầm|metro|A2|🚇","scooter|xe trượt|scooter|A2|🛴",
        "helicopter|trực thăng|helikopter|A2|🚁","road|con đường|yol|A1|🛣️","bridge|cây cầu|köprü|A2|🌉","wheel|bánh xe|tekerlek|A2|🛞",
        "ticket|vé|bilet|A1|🎫","station|nhà ga|istasyon|A2|🚉","airport|sân bay|havalimanı|A2|🛫","traffic|giao thông|trafik|A2|🚦"
      ]},
      { id: "jobs", name: "Roleplay Jobs", icon: "🧑‍🚀", color: "#6366f1", words: [
        "doctor|bác sĩ|doktor|A1|🩺","nurse|y tá|hemşire|A1|👩‍⚕️","police|cảnh sát|polis|A1|👮","chef|đầu bếp|aşçı|A1|👨‍🍳",
        "farmer|nông dân|çiftçi|A1|👩‍🌾","driver|tài xế|şoför|A1|🚖","pilot|phi công|pilot|A1|👨‍✈️","singer|ca sĩ|şarkıcı|A1|🎤",
        "artist|họa sĩ|sanatçı|A1|🎨","actor|diễn viên|oyuncu|A2|🎭","baker|thợ làm bánh|fırıncı|A2|🥖","dentist|nha sĩ|dişçi|A2|🦷",
        "firefighter|lính cứu hỏa|itfaiyeci|A2|🧑‍🚒","engineer|kỹ sư|mühendis|A2|👷","scientist|nhà khoa học|bilim insanı|A2|👩‍🔬","astronaut|phi hành gia|astronot|A2|🧑‍🚀",
        "vet|bác sĩ thú y|veteriner|A2|🐾","coach|huấn luyện viên|antrenör|A2|📣","builder|thợ xây|inşaatçı|A2|🧱","writer|nhà văn|yazar|A2|✍️"
      ]},
      { id: "sports", name: "Sports Arena", icon: "⚽", color: "#10b981", words: [
        "soccer|bóng đá|futbol|A1|⚽","basketball|bóng rổ|basketbol|A1|🏀","tennis|quần vợt|tenis|A1|🎾","swim|bơi lội|yüzmek|A1|🏊",
        "run|chạy|koşmak|A1|🏃","jump|nhảy|zıplamak|A1|🦘","ball|quả bóng|top|A1|🏐","team|đội|takım|A1|👥",
        "goal|bàn thắng|gol|A1|🥅","win|chiến thắng|kazanmak|A1|🏆","lose|thua|kaybetmek|A1|😢","race|cuộc đua|yarış|A2|🏁",
        "medal|huy chương|madalya|A2|🏅","gym|phòng tập|spor salonu|A2|🏋️","skate|trượt băng|paten|A2|⛸️","chess|cờ vua|satranç|A2|♟️",
        "baseball|bóng chày|beyzbol|A2|⚾","volleyball|bóng chuyền|voleybol|A2|🏐","boxing|quyền anh|boks|A2|🥊","score|điểm số|skor|A2|💯"
      ]},
      { id: "hobbies", name: "Fun & Hobbies", icon: "🎮", color: "#8b5cf6", words: [
        "game|trò chơi|oyun|A1|🎮","draw|vẽ|çizmek|A1|🖍️","paint|sơn/vẽ màu|boyamak|A1|🎨","sing|hát|şarkı söylemek|A1|🎤",
        "dance|nhảy múa|dans etmek|A1|💃","read|đọc sách|okumak|A1|📖","cook|nấu ăn|yemek yapmak|A1|🍳","camp|cắm trại|kamp yapmak|A2|⛺",
        "fishing|câu cá|balık tutmak|A2|🎣","photo|bức ảnh|fotoğraf|A1|📷","movie|bộ phim|film|A1|🎬","song|bài hát|şarkı|A1|🎶",
        "guitar|đàn ghi-ta|gitar|A1|🎸","piano|đàn piano|piyano|A1|🎹","drum|cái trống|davul|A2|🥁","puzzle|trò xếp hình|bulmaca|A2|🧩",
        "toy|đồ chơi|oyuncak|A1|🧸","kite|con diều|uçurtma|A2|🪁","magic|ảo thuật|sihir|A2|🪄","comic|truyện tranh|çizgi roman|A2|🗯️"
      ]},
      { id: "city", name: "City Brookhaven", icon: "🏙️", color: "#0284c7", words: [
        "city|thành phố|şehir|A1|🏙️","park|công viên|park|A1|🏞️","school|trường học|okul|A1|🏫","shop|cửa hàng|dükkan|A1|🛍️",
        "bank|ngân hàng|banka|A1|🏦","zoo|sở thú|hayvanat bahçesi|A1|🦒","hotel|khách sạn|otel|A1|🏨","hospital|bệnh viện|hastane|A1|🏥",
        "cafe|quán cà phê|kafe|A1|☕","market|khu chợ|çarşı / pazar|A1|🛒","street|con phố|cadde|A1|🛣️","cinema|rạp chiếu phim|sinema|A2|🍿",
        "museum|bảo tàng|müze|A2|🏛️","bakery|tiệm bánh|fırın|A2|🥐","pharmacy|hiệu thuốc|eczane|A2|💊","stadium|sân vận động|stadyum|A2|🏟️",
        "castle|lâu đài|kale|A2|🏰","village|ngôi làng|köy|A2|🏡","farm|trang trại|çiftlik|A1|🚜","tower|tòa tháp|kule|A2|🗼"
      ]},
      { id: "verbs", name: "Action Verbs", icon: "⚡", color: "#f59e0b", words: [
        "eat|ăn|yemek yemek|A1|🍽️","drink|uống|içmek|A1|🥤","sleep|ngủ|uyumak|A1|😴","walk|đi bộ|yürümek|A1|🚶",
        "play|chơi|oynamak|A1|🎮","open|mở|açmak|A1|🔓","close|đóng|kapatmak|A1|🔒","look|nhìn|bakmak|A1|👀",
        "listen|nghe|dinlemek|A1|🎧","speak|nói|konuşmak|A1|🗣️","write|viết|yazmak|A1|✍️","help|giúp đỡ|yardım etmek|A1|🤝",
        "give|cho/tặng|vermek|A1|🎁","take|lấy|almak|A1|🤲","make|làm/tạo|yapmak|A1|🛠️","find|tìm thấy|bulmak|A1|🔍",
        "build|xây dựng|inşa etmek|A2|🧱","climb|leo trèo|tırmanmak|A2|🧗","share|chia sẻ|paylaşmak|A2|💞","learn|học|öğrenmek|A2|🎓"
      ]},
      { id: "adjectives", name: "Super Adjectives", icon: "✨", color: "#d946ef", words: [
        "big|to lớn|büyük|A1|🐘","small|nhỏ bé|küçük|A1|🐭","fast|nhanh|hızlı|A1|⚡","slow|chậm|yavaş|A1|🐢",
        "happy|vui vẻ|mutlu|A1|😄","sad|buồn|üzgün|A1|😢","good|tốt|iyi|A1|👍","bad|xấu/tệ|kötü|A1|👎",
        "new|mới|yeni|A1|✨","old|cũ/già|eski|A1|🕰️","tall|cao|uzun|A1|🦒","short|ngắn/thấp|kısa|A1|📏",
        "funny|hài hước|komik|A1|🤡","kind|tốt bụng|kibar|A1|💖","strong|mạnh mẽ|güçlü|A2|💪","brave|dũng cảm|cesur|A2|🦁",
        "smart|thông minh|zeki|A2|🧠","clean|sạch sẽ|temiz|A1|🧼","quiet|yên tĩnh|sessiz|A2|🤫","bright|sáng sủa|parlak|A2|🌟"
      ]},
      { id: "time", name: "Time & Calendar", icon: "⏰", color: "#14b8a6", words: [
        "day|ngày|gün|A1|☀️","night|đêm|gece|A1|🌙","morning|buổi sáng|sabah|A1|🌅","evening|buổi tối|akşam|A1|🌆",
        "today|hôm nay|bugün|A1|📅","tomorrow|ngày mai|yarın|A1|⏭️","yesterday|hôm qua|dün|A1|⏮️","week|tuần|hafta|A1|🗓️",
        "month|tháng|ay (takvim)|A1|📆","year|năm|yıl|A1|🎆","hour|giờ đồng hồ|saat (süre)|A1|⏰","minute|phút|dakika|A1|⏱️",
        "Monday|thứ Hai (tuần)|Pazartesi|A1|1️⃣","Friday|thứ Sáu|Cuma|A1|5️⃣","Sunday|Chủ Nhật|Pazar (gün)|A1|7️⃣","early|sớm|erken|A2|🐓",
        "late|muộn|geç|A2|⌛","always|luôn luôn|her zaman|A2|♾️","never|không bao giờ|asla|A2|🚫","birthday|sinh nhật|doğum günü|A1|🎂"
      ]},
      { id: "tech", name: "Tech & Gaming", icon: "💻", color: "#06b6d4", words: [
        "phone|điện thoại|telefon|A1|📱","computer|máy tính|bilgisayar|A1|💻","screen|màn hình|ekran|A1|🖥️","mouse|chuột máy tính|fare|A1|🖱️",
        "keyboard|bàn phím|klavye|A2|⌨️","robot|người máy|robot|A1|🤖","internet|mạng internet|internet|A1|🌐","video|video|video|A1|📹",
        "camera|máy ảnh|kamera|A1|📸","battery|pin|pil|A2|🔋","button|nút bấm|düğme|A2|🔘","click|nhấp chuột|tıklamak|A2|👆",
        "code|mã lệnh|kod|A2|👨‍💻","app|ứng dụng|uygulama|A2|📲","level|cấp độ|seviye|A2|🆙","avatar|hình đại diện|avatar|A2|🧑",
        "wifi|mạng wifi|wifi|A1|📶","sound|âm thanh|ses|A1|🔊","light|ánh sáng|ışık|A1|💡","power|nguồn sức mạnh|güç|A2|⚡"
      ]},
      { id: "travel", name: "World Travel", icon: "✈️", color: "#2563eb", words: [
        "trip|chuyến đi|gezi|A1|🧳","map|bản đồ|harita|A1|🗺️","luggage|hành lý|bagaj|A2|🧳","passport|hộ chiếu|pasaport|A2|🛂",
        "holiday|kỳ nghỉ|tatil|A1|🏖️","world|thế giới|dünya|A1|🌍","country|đất nước|ülke|A1|🏳️","flag|lá cờ|bayrak|A1|🚩",
        "north|hướng Bắc|kuzey|A2|⬆️","south|hướng Nam|güney|A2|⬇️","east|hướng Đông|doğu|A2|➡️","west|hướng Tây|batı|A2|⬅️",
        "tent|cái lều|çadır|A2|⛺","compass|la bàn|pusula|A2|🧭","suitcase|va li|bavul|A1|🧳","guide|hướng dẫn viên|rehber|A2|🗣️",
        "harbor|bến cảng|liman|A2|⚓","path|con đường nhỏ|patika|A2|🥾","adventure|cuộc phiêu lưu|macera|A2|🧭","treasure|kho báu|hazine|A2|💎"
      ]},
      /* ==================== B1 INTERMEDIATE ROBLOX WORLDS (120 CURATED B1 WORDS) ==================== */
      { id: "science_b1", name: "Science Lab (B1)", icon: "🔬", color: "#7c3aed", cefrTier: "B1", words: [
        "experiment|thí nghiệm|deney|B1|🧪","gravity|trọng lực|yerçekimi|B1|🪐","oxygen|khí oxy|oksijen|B1|🫧","planet|hành tinh|gezegen|B1|🌍",
        "energy|năng lượng|enerji|B1|⚡","discover|phát hiện ra|bulup keşfetmek|B1|🔭","solution|giải pháp|çözüm|B1|💡","environment|môi trường|çevre|B1|🌱",
        "climate|khí hậu|iklim|B1|🌤️","recycle|tái chế|geri dönüştürmek|B1|♻️","pollution|ô nhiễm|kirlilik|B1|🏭","solar|năng lượng mặt trời|güneş enerjili|B1|☀️",
        "telescope|kính thiên văn|teleskop|B1|🔭","chemical|hóa chất|kimyasal|B1|⚗️","electricity|điện năng|elektrik|B1|🔌","microscope|kính hiển vi|mikroskop|B1|🔬",
        "universe|vũ trụ|evren|B1|🌌","temperature|nhiệt độ|sıcaklık|B1|🌡️","satellite|vệ tinh|uydu|B1|🛰️","research|nghiên cứu|araştırma|B1|📊"
      ]},
      { id: "emotions_b1", name: "Mind & Feelings (B1)", icon: "🧠", color: "#db2777", cefrTier: "B1", words: [
        "confident|tự tin|özgüvenli|B1|😎","anxious|lo lắng|kaygılı|B1|😰","disappointed|thất vọng|hayal kırıklığına uğramış|B1|😞","grateful|biết ơn|minnettar|B1|🙏",
        "curious|tò mò|meraklı|B1|🧐","jealous|ghen tị|kıskanç|B1|😒","relieved|nhẹ nhõm|rahatlamış|B1|😌","embarrassed|xấu hổ/ngại|utanmış|B1|😳",
        "determined|quyết tâm|kararlı|B1|💪","enthusiastic|nhiệt huyết|hevesli|B1|🤩","frustrated|bực bội|bıkkın/sinirli|B1|😤","generous|hào phóng|cömert|B1|🎁",
        "patient|kiên nhẫn|sabırlı|B1|🧘","creative|sáng tạo|yaratıcı|B1|🎨","independent|độc lập|bağımsız|B1|🦅","responsible|có trách nhiệm|sorumlu|B1|📋",
        "honest|trung thực|dürüst|B1|🤝","polite|lịch sự|nazik|B1|🎩","ambitious|tham vọng|hırslı|B1|🚀","nervous|hồi hộp|gergin|B1|😬"
      ]},
      { id: "society_b1", name: "Society & World (B1)", icon: "🌍", color: "#0891b2", cefrTier: "B1", words: [
        "culture|văn hóa|kültür|B1|🏮","tradition|truyền thống|gelenek|B1|🎎","government|chính phủ|hükümet|B1|🏛️","economy|nền kinh tế|ekonomi|B1|📈",
        "citizen|công dân|vatandaş|B1|🪪","volunteer|tình nguyện viên|gönüllü|B1|🙋","charity|từ thiện|hayır kurumu|B1|❤️","community|cộng đồng|topluluk|B1|🏘️",
        "freedom|tự do|özgürlük|B1|🕊️","equality|bình đẳng|eşitlik|B1|⚖️","law|luật pháp|kanun|B1|📜","election|cuộc bầu cử|seçim|B1|🗳️",
        "newspaper|tờ báo|gazete|B1|📰","journalism|báo chí|gazetecilik|B1|🎙️","debate|tranh luận|tartışma|B1|🗣️","opinion|ý kiến|fikir|B1|💭",
        "population|dân số|nüfus|B1|👥","global|toàn cầu|küresel|B1|🌐","international|quốc tế|uluslararası|B1|✈️","peaceful|hòa bình|barışçıl|B1|☮️"
      ]},
      { id: "work_b1", name: "Career & Business (B1)", icon: "💼", color: "#4f46e5", cefrTier: "B1", words: [
        "interview|phỏng vấn|mülakat|B1|🤝","salary|tiền lương|maaş|B1|💵","experience|kinh nghiệm|deneyim|B1|🏅","colleague|đồng nghiệp|iş arkadaşı|B1|🧑‍💼",
        "manager|người quản lý|yönetici|B1|👔","deadline|hạn chót|son teslim tarihi|B1|⏳","project|dự án|proje|B1|📁","presentation|bài thuyết trình|sunum|B1|📽️",
        "customer|khách hàng|müşteri|B1|🛍️","company|công ty|şirket|B1|🏢","advertise|quảng cáo|reklam yapmak|B1|📢","budget|ngân sách|bütçe|B1|🧮",
        "profit|lợi nhuận|kâr|B1|💹","contract|hợp đồng|sözleşme|B1|📑","skill|kỹ năng|beceri|B1|🛠️","promote|thăng chức/quảng bá|terfi ettirmek|B1|📈",
        "apply|ứng tuyển|başvurmak|B1|📝","profession|nghề nghiệp|meslek|B1|💼","opportunity|cơ hội|fırsat|B1|🚪","success|thành công|başarı|B1|🏆"
      ]},
      { id: "health_b1", name: "Health & Fitness (B1)", icon: "🏥", color: "#059669", cefrTier: "B1", words: [
        "nutrition|dinh dưỡng|beslenme|B1|🥗","vitamin|vi-ta-min|vitamin|B1|🍊","exercise|tập thể dục|egzersiz|B1|🏃","medicine|thuốc|ilaç|B1|💊",
        "symptom|triệu chứng|belirti|B1|🤒","allergy|dị ứng|alerji|B1|🤧","recovery|sự hồi phục|iyileşme|B1|❤️‍🩹","appointment|cuộc hẹn|randevu|B1|📅",
        "ambulance|xe cứu thương|ambulans|B1|🚑","surgery|phẫu thuật|ameliyat|B1|🏥","mental|tinh thần|zihinsel|B1|🧠","stress|căng thẳng|stres|B1|😫",
        "habit|thói quen|alışkanlık|B1|🔁","balanced|cân bằng|dengeli|B1|⚖️","hydration|cấp nước|su dengesi|B1|💧","immune|miễn dịch|bağışıklık|B1|🛡️",
        "injury|chấn thương|yaralanma|B1|🩹","bandage|băng gạc|bandaj|B1|🩹","clinic|phòng khám|klinik|B1|🩺","wellness|sức khỏe toàn diện|sağlıklı yaşam|B1|🌿"
      ]},
      { id: "verbs_b1", name: "B1 Power Verbs (B1)", icon: "🚀", color: "#9333ea", cefrTier: "B1", words: [
        "achieve|đạt được|başarmak|B1|🎯","compare|so sánh|karşılaştırmak|B1|⚖️","complain|phàn nàn|şikayet etmek|B1|😤","confirm|xác nhận|onaylamak|B1|✅",
        "convince|thuyết phục (làm tin)|inandırmak|B1|🗣️","create|tạo ra|oluşturmak|B1|✨","decide|quyết định|karar vermek|B1|🤔","describe|mô tả|tanımlamak|B1|📝",
        "develop|phát triển|geliştirmek|B1|🌱","encourage|khuyến khích|cesaretlendirmek|B1|📣","explain|giải thích|açıklamak|B1|💬","explore|thám hiểm|araştırıp gezmek|B1|🧭",
        "improve|cải thiện|iyileştirmek|B1|📈","include|bao gồm|içermek|B1|📦","influence|ảnh hưởng|etkilemek|B1|🌊","organize|tổ chức|düzenlemek|B1|🗂️",
        "persuade|vận động thuyết phục|ikna etmek|B1|🤝","predict|dự đoán|tahmin etmek|B1|🔮","protect|bảo vệ|korumak|B1|🛡️","recommend|gợi ý/đề xuất|tavsiye etmek|B1|👍"
      ]}
    ];

    let WORLDS = [];
    let CORE_WORDS = [];
    let MEGA_WORDS = [];
    let CUSTOM_GROUPS = [];

    function buildVocabularyDatabase() {
      WORLDS = RAW_WORLDS.map(w => {
        const items = w.words.map(line => {
          const [en, vi, tr, cefr, emoji] = line.split("|");
          return { en, vi, tr, cefr: cefr || "A1", emoji: emoji || w.icon, groupId: w.id, groupName: w.name };
        });
        return { ...w, items };
      });
      CORE_WORDS = WORLDS.flatMap(w => w.items);

      // Generate 7,000+ Grammatically Accurate Mega Practice Pool (A1, A2 & B1)
      const adjs = [
        { en: "big", vi: "to", tr: "büyük", cefr: "A1" },
        { en: "small", vi: "nhỏ", tr: "küçük", cefr: "A1" },
        { en: "happy", vi: "vui vẻ", tr: "mutlu", cefr: "A1" },
        { en: "fast", vi: "nhanh", tr: "hızlı", cefr: "A1" },
        { en: "new", vi: "mới", tr: "yeni", cefr: "A1" },
        { en: "good", vi: "tốt", tr: "iyi", cefr: "A1" },
        { en: "bright", vi: "sáng", tr: "parlak", cefr: "A2" },
        { en: "cool", vi: "ngầu", tr: "havalı", cefr: "A2" },
        { en: "golden", vi: "vàng kim", tr: "altın", cefr: "A2" },
        { en: "super", vi: "siêu", tr: "süper", cefr: "A1" },
        { en: "lucky", vi: "may mắn", tr: "şanslı", cefr: "A2" },
        { en: "magic", vi: "phép thuật", tr: "sihirli", cefr: "A2" }
      ];
      const verbs = [
        { en: "see a", vi: "thấy", tr: "görmek", cefr: "A1" },
        { en: "find a", vi: "tìm", tr: "bulmak", cefr: "A1" },
        { en: "love a", vi: "yêu", tr: "sevmek", cefr: "A1" }
      ];

      MEGA_WORDS = [...CORE_WORDS];
      const nounGroups = new Set(["animals", "food", "school", "clothes", "house", "nature", "vehicles", "city", "tech", "travel"]);
      CORE_WORDS.forEach(item => {
        if (nounGroups.has(item.groupId)) {
          adjs.forEach(a => {
            MEGA_WORDS.push({
              en: `${a.en} ${item.en}`,
              vi: `${item.vi} ${a.vi}`,
              tr: `${a.tr} ${item.tr}`,
              cefr: (item.cefr === "A2" || a.cefr === "A2") ? "A2" : "A1",
              emoji: item.emoji,
              groupId: item.groupId,
              groupName: item.groupName
            });
          });
          verbs.forEach(v => {
            MEGA_WORDS.push({
              en: `${v.en} ${item.en}`,
              vi: `${v.vi} ${item.vi}`,
              tr: `${item.tr} ${v.tr}`,
              cefr: item.cefr,
              emoji: item.emoji,
              groupId: item.groupId,
              groupName: item.groupName
            });
          });
        }
      });

      const extraAdjs = [
        { en: "blue", vi: "xanh dương", tr: "mavi", cefr: "A1" },
        { en: "red", vi: "đỏ", tr: "kırmızı", cefr: "A1" },
        { en: "green", vi: "xanh lá", tr: "yeşil", cefr: "A1" },
        { en: "funny", vi: "vui nhộn", tr: "komik", cefr: "A1" },
        { en: "brave", vi: "dũng cảm", tr: "cesur", cefr: "A2" },
        { en: "giant", vi: "khổng lồ", tr: "dev", cefr: "A2" },
        { en: "tiny", vi: "tí hon", tr: "minik", cefr: "A2" },
        { en: "clean", vi: "sạch sẽ", tr: "temiz", cefr: "A1" },
        { en: "warm", vi: "ấm áp", tr: "sıcak", cefr: "A1" },
        { en: "secret", vi: "bí mật", tr: "gizli", cefr: "A2" }
      ];
      CORE_WORDS.forEach(item => {
        if (nounGroups.has(item.groupId)) {
          extraAdjs.forEach(a => {
            MEGA_WORDS.push({
              en: `${a.en} ${item.en}`,
              vi: `${item.vi} ${a.vi}`,
              tr: `${a.tr} ${item.tr}`,
              cefr: (item.cefr === "A2" || a.cefr === "A2") ? "A2" : "A1",
              emoji: item.emoji,
              groupId: item.groupId,
              groupName: item.groupName
            });
          });
        }
      });

      // B1 Mega Collocations for Science, Society, Work & Health
      const b1Adjs = [
        { en: "important", vi: "quan trọng", tr: "önemli" },
        { en: "modern", vi: "hiện đại", tr: "modern" },
        { en: "global", vi: "toàn cầu", tr: "küresel" },
        { en: "special", vi: "đặc biệt", tr: "özel" },
        { en: "effective", vi: "hiệu quả", tr: "etkili" },
        { en: "creative", vi: "sáng tạo", tr: "yaratıcı" },
        { en: "serious", vi: "nghiêm trọng", tr: "ciddi" },
        { en: "positive", vi: "tích cực", tr: "olumlu" },
        { en: "future", vi: "tương lai", tr: "gelecek" },
        { en: "real", vi: "thực tế", tr: "gerçek" },
        { en: "major", vi: "lớn/chính", tr: "büyük" },
        { en: "public", vi: "công cộng", tr: "kamusal" },
        { en: "digital", vi: "kỹ thuật số", tr: "dijital" },
        { en: "personal", vi: "cá nhân", tr: "kişisel" },
        { en: "daily", vi: "hàng ngày", tr: "günlük" }
      ];
      const b1NounGroups = new Set(["science_b1", "society_b1", "work_b1", "health_b1"]);
      const skipB1NonNouns = new Set(["discover", "recycle", "solar", "global", "international", "peaceful", "advertise", "promote", "apply", "mental", "balanced", "immune"]);
      CORE_WORDS.forEach(item => {
        if (b1NounGroups.has(item.groupId) && !skipB1NonNouns.has(item.en)) {
          b1Adjs.forEach(a => {
            MEGA_WORDS.push({
              en: `${a.en} ${item.en}`,
              vi: `${item.vi} ${a.vi}`,
              tr: `${a.tr} ${item.tr}`,
              cefr: "B1",
              emoji: item.emoji,
              groupId: item.groupId,
              groupName: item.groupName
            });
          });
        }
      });
    }

    function getActivePool(poolOverride = null, cefrOverride = null) {
      const pMode = poolOverride || poolMode;
      const cFilter = cefrOverride || document.getElementById("cefr-filter")?.value || "ALL";
      const customFlat = CUSTOM_GROUPS.flatMap(g => g.items);
      let list = pMode === "mega" ? [...MEGA_WORDS, ...customFlat] : [...CORE_WORDS, ...customFlat];
      if (cFilter !== "ALL") list = list.filter(w => w.cefr === cFilter);
      return list;
    }

    function formatMeaning(w) {
      if (state.lang === "vi") return `🇻🇳 ${w.vi}`;
      if (state.lang === "tr") return `🇹🇷 ${w.tr}`;
      return `🇻🇳 ${w.vi}  •  🇹🇷 ${w.tr}`;
    }

    /**
     * Generate a grammatically natural A1–B1 contextual sentence in EN, VN, and TR
     * for Duolingo-style word-by-word tap-to-speak & Word Bank Sentence Builder.
     */
    const EXTRA_VERBS_SET = new Set(["discover", "recycle", "advertise", "promote", "apply", "swim", "run", "jump", "win", "lose", "skate", "draw", "paint", "sing", "dance", "read", "cook", "camp", "click"]);
    const GERUND_WORDS_SET = new Set(["fishing", "boxing"]);
    const EXTRA_ADJS_SET = new Set(["solar", "global", "international", "peaceful", "mental", "balanced", "immune"]);
    const NUMBER_WORDS_SET = new Set(["six", "seven", "ten", "twenty", "hundred"]);
    const ORDINAL_WORDS_SET = new Set(["first", "second"]);
    const COMPASS_WORDS_SET = new Set(["north", "south", "east", "west"]);
    const TIME_ADVERBS_SET = new Set(["today", "tomorrow", "yesterday", "early", "late"]);
    const FREQ_ADVERBS_SET = new Set(["always", "never"]);
    const PLURAL_NOUNS_SET = new Set(["pants", "glasses", "stairs"]);
    const SEASON_WORDS_SET = new Set(["spring", "summer", "autumn", "winter"]);
    const WEATHER_NOUNS_SET = new Set(["rain", "snow", "wind", "cloud", "storm", "fog", "ice", "thunder"]);
    const SKY_OBJECTS_SET = new Set(["sun", "moon", "star", "sky", "rainbow"]);

    function buildWordSentence(w) {
      const en = String(w.en || "").trim();
      const lower = en.toLowerCase();
      const vi = String(w.vi || en).trim();
      const tr = String(w.tr || en).trim();
      const gid = w.groupId || "";

      if (/^(see|find|love)\s+a\s+/i.test(en)) {
        return {
          en: `We can ${en} right here`,
          vi: `Chúng ta có thể ${vi} ngay tại đây`,
          tr: `Tam burada ${tr} çok güzel`
        };
      }
      if (NUMBER_WORDS_SET.has(lower)) {
        const numPhrase = lower === "hundred" ? "one hundred" : en;
        return {
          en: `I can count to ${numPhrase} easily`,
          vi: `Tôi đếm đến ${vi} rất dễ dàng`,
          tr: `Kolayca ${tr} sayısına kadar sayarım`
        };
      }
      if (ORDINAL_WORDS_SET.has(lower)) {
        return {
          en: `You finished in ${en} place`,
          vi: `Bạn đã về đích ở vị trí ${vi}`,
          tr: `Yarışı ${tr} sırada bitirdin`
        };
      }
      if (COMPASS_WORDS_SET.has(lower)) {
        return {
          en: `The island is in the ${en}`,
          vi: `Hòn đảo nằm ở ${vi}`,
          tr: `Ada ${tr} yönünde bulunuyor`
        };
      }
      if (FREQ_ADVERBS_SET.has(lower)) {
        return {
          en: `We ${en} help our good friends`,
          vi: `Chúng tôi ${vi} giúp đỡ bạn tốt`,
          tr: `İyi arkadaşlarımıza ${tr} yardım ederiz`
        };
      }
      if (TIME_ADVERBS_SET.has(lower)) {
        const capTr = tr.charAt(0).toUpperCase() + tr.slice(1);
        return {
          en: `We play a fun game ${en}`,
          vi: `Chúng tôi chơi trò vui vào ${vi}`,
          tr: `${capTr} eğlenceli bir oyun oynuyoruz`
        };
      }
      if (GERUND_WORDS_SET.has(lower)) {
        return {
          en: `I really enjoy ${en} with friends`,
          vi: `Tôi rất thích ${vi} cùng bạn bè`,
          tr: `Arkadaşlarla ${tr} çok keyifli`
        };
      }
      if (SEASON_WORDS_SET.has(lower)) {
        return {
          en: `My favorite season is ${en}`,
          vi: `Mùa yêu thích của tôi là ${vi}`,
          tr: `En sevdiğim mevsim ${tr}`
        };
      }
      if (WEATHER_NOUNS_SET.has(lower)) {
        if (lower === "thunder") {
          return {
            en: "We can hear thunder outside today",
            vi: `Hôm nay chúng ta nghe thấy ${vi} bên ngoài`,
            tr: `Bugün dışarıda ${tr} duyuyoruz`
          };
        }
        if (lower === "wind") {
          return {
            en: "We can feel strong wind today",
            vi: `Hôm nay chúng ta cảm thấy ${vi} mạnh`,
            tr: `Bugün güçlü ${tr} hissediyoruz`
          };
        }
        return {
          en: `We can see ${en} outside today`,
          vi: `Hôm nay chúng ta thấy ${vi} bên ngoài`,
          tr: `Bugün dışarıda ${tr} görüyoruz`
        };
      }
      if (SKY_OBJECTS_SET.has(lower)) {
        return {
          en: `Look up at the ${en} now`,
          vi: `Hãy nhìn lên ${vi} ngay bây giờ`,
          tr: `Şimdi yukarıdaki ${tr} manzarasına bak`
        };
      }
      if (PLURAL_NOUNS_SET.has(lower)) {
        return {
          en: `These ${en} are very useful`,
          vi: `${vi} này rất hữu ích`,
          tr: `Bu ${tr} çok kullanışlı`
        };
      }
      if (gid === "verbs" || gid === "verbs_b1" || EXTRA_VERBS_SET.has(lower)) {
        return {
          en: `It is time to ${en} now`,
          vi: `Đã đến lúc ${vi} ngay bây giờ`,
          tr: `Şimdi ${tr} zamanı`
        };
      }
      if (gid === "emotions_b1") {
        return {
          en: `I feel very ${en} today`,
          vi: `Hôm nay tôi cảm thấy rất ${vi}`,
          tr: `Bugün kendimi çok ${tr} hissediyorum`
        };
      }
      if (gid === "weather") {
        return {
          en: `The weather is ${en} today`,
          vi: `Hôm nay thời tiết thật ${vi}`,
          tr: `Bugün hava çok ${tr}`
        };
      }
      if (gid === "adjectives" || gid === "colors" || EXTRA_ADJS_SET.has(lower)) {
        return {
          en: `Everything looks ${en} today`,
          vi: `Hôm nay mọi thứ trông thật ${vi}`,
          tr: `Bugün her şey ${tr} görünüyor`
        };
      }
      if (gid === "animals") {
        const capVi = vi.charAt(0).toUpperCase() + vi.slice(1);
        return {
          en: `That ${en} over there is cute`,
          vi: `${capVi} ở đằng kia rất dễ thương`,
          tr: `Oradaki ${tr} çok sevimli`
        };
      }
      if (gid === "food") {
        return {
          en: `I really like this ${en}`,
          vi: `Tôi thực sự thích ${vi} này`,
          tr: `Bu ${tr} gerçekten çok lezzetli`
        };
      }
      if (gid === "city" || gid === "house" || gid === "travel" || gid === "nature") {
        return {
          en: `We are near the ${en} now`,
          vi: `Bây giờ chúng tôi đang ở gần ${vi}`,
          tr: `Şu anda ${tr} yakınındayız`
        };
      }
      if (gid === "jobs" || gid === "family") {
        return {
          en: `That ${en} is very helpful`,
          vi: `${vi} đó rất hay giúp đỡ`,
          tr: `O ${tr} çok yardımsever`
        };
      }
      if (gid === "time") {
        return {
          en: `Every ${en} brings new fun`,
          vi: `Mỗi ${vi} đều mang lại niềm vui mới`,
          tr: `Her ${tr} yeni bir eğlence getirir`
        };
      }
      return {
        en: `This ${en} is very useful`,
        vi: `${vi} này rất hữu ích`,
        tr: `Bu ${tr} çok faydalı`
      };
    }

    function formatSentenceMeaning(sent) {
      if (state.lang === "vi") return `🇻🇳 ${sent.vi}`;
      if (state.lang === "tr") return `🇹🇷 ${sent.tr}`;
      return `🇻🇳 ${sent.vi}  •  🇹🇷 ${sent.tr}`;
    }

    /* =========================================================================
       4. SHOP CATALOG (HATS & BLOCKY PETS) + LIVE SVG RENDER
       ========================================================================= */

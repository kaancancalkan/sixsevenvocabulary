    /* =========================================================================
       1. I18N, ROBLOX RANK SYSTEM & PERSISTENT STATE
       ========================================================================= */
    const I18N = {
      vi: {
        brandTitle: "Từ vựng 6-7",
        footerRights: "Bảo lưu mọi quyền.",
        navPath: "Lộ trình", navArcade: "Đấu trường", navMap: "Lộ trình", navCards: "Thẻ từ", navLib: "Từ điển", navShop: "Cửa hàng", navImport: "Nhập CSV",
        pos_noun: "danh từ", pos_verb: "động từ", pos_adj: "tính từ", pos_adv: "trạng từ", pos_phrase: "cụm từ",
        charsUnit: "ký tự",
        resumeModePath: "LỘ TRÌNH", resumeModeSrs: "ÔN TẬP", resumeModeArcade: "ĐẤU TRƯỜNG",
        weakReviewTitle: "Ôn tập từ yếu & đến hạn",
        weakReviewReadyDesc: "từ cần ôn tập ngay để giữ trí nhớ dài hạn",
        weakReviewEmptyDesc: "Chưa có từ yếu hay đến hạn — hãy học bài mới trên lộ trình!",
        weakReviewBtn: "Ôn tập ngay",
        unitLabel: "Chặng",
        lessonLabel: "Bài",
        lessonStartBtn: "Học ngay",
        lessonPracticeBtn: "Ôn lại",
        lessonCurrentBadge: "TIẾP THEO",
        lessonDoneBadge: "ĐÃ XONG",
        stepHearMeaning: "Nghe & chọn nghĩa đúng",
        stepMeaningPickEn: "Chọn từ tiếng Anh phù hợp",
        stepListening: "Nghe và chọn từ bạn nghe được",
        stepMatchPairs: "Ghép các cặp từ & nghĩa",
        stepSentenceBuilder: "Sắp xếp các từ thành câu đúng",
        stepTyping: "Gõ từ tiếng Anh tương ứng",
        requeueBadge: "ÔN LẠI CÂU SAI",
        threeMissRevealMsg: "Đã sai 3 lần — hệ thống mở đáp án để bạn đi tiếp và đánh dấu vào Ôn tập từ yếu.",
        cantListenBtn: "Không nghe được? Xem gợi ý phiên âm",
        typingPlaceholder: "Gõ từ tiếng Anh tại đây...",
        checkAnswerBtn: "Kiểm tra",
        continueBtn: "Tiếp tục",
        correctHeading: "Chính xác!",
        wrongHeading: "Chưa đúng",
        arcadeTitle: "Đấu trường Arcade 6-7",
        arcadeSubtitle: "Luyện phản xạ tốc độ cao với từ vựng A1–B1 đã xác thực",
        arcadeDeckLabel: "Bộ từ:",
        arcadePlayBtn: "Vào chơi",
        modeMatchMadnessTitle: "Ghép cặp siêu tốc",
        modeMatchMadnessDesc: "Ghép nhanh 5 cặp từ liên hoàn • Chạm để nghe phát âm",
        questsBtn: "Nhiệm vụ", questsTitle: "Nhiệm vụ & Cây kỹ năng",
        questsTabDaily: "Hàng ngày", questsTabTree: "Cây nhiệm vụ",
        topbarSub: "Lộ trình tiếng Anh A1–B1",
        feverBanner: "CHẾ ĐỘ 6-7 • X2 ĐIỂM THƯỞNG",
        modesBadge: "8 CHẾ ĐỘ",
        modesHeading: "8 Chế độ chơi Duolingo & Roblox 6-7 (Bấm để chơi ngay)",
        cefrAll: "Tất cả cấp độ (A1–B1)", cefrA1: "A1 Cơ bản", cefrA2: "A2 Sơ trung", cefrB1: "B1 Trung cấp",
        quickPlay: "Chơi nhanh",
        modeBlitzTitle: "Obby Blitz", modeBlitzDesc: "Từ EN + câu mẫu → chọn nghĩa đúng",
        modeEnpickTitle: "Chọn từ EN", modeEnpickDesc: "Xem nghĩa → chạm thẻ phát âm EN",
        modeListenTitle: "Nghe Obby", modeListenDesc: "Nghe giọng chuẩn → chọn từ EN",
        modePairsTitle: "Ghép cặp siêu tốc", modePairsDesc: "Bảng 5×5 chạm để nghe & ghép cặp",
        modeSentenceTitle: "Ghép câu", modeSentenceDesc: "Chạm khối từ để ghép câu hoàn chỉnh",
        modeSpeedrunTitle: "Đua Tháp 45s", modeSpeedrunDesc: "Tháp 45s • Đúng +3s / Sai -4s • 2x Bux",
        modeBossTitle: "Săn Boss 6-7", modeBossDesc: "Hạ Boss 100 HP • Rương +150 Bux",
        modeSpellTitle: "Đánh vần Luau", modeSpellDesc: "Nghe & chạm từng chữ cái để đánh vần",
        wordsUnit: "từ", learnedUnit: "đã thuộc", mixedServerTitle: "Máy chủ Obby tổng hợp",
        backMap: "Bản đồ", listenBtn: "Nghe",
        inmodeBlitz: "🏃 Blitz", inmodeEnpick: "🎯 Chọn EN", inmodeListen: "🔊 Nghe", inmodePairs: "🧩 Ghép cặp",
        inmodeSentence: "🧱 Ghép câu", inmodeSpeedrun: "⚡ Đua 45s", inmodeBoss: "🐉 Boss", inmodeSpell: "⌨️ Đánh vần",
        speedrunBadge: "⚡ ĐUA THÁP 45S", speedrunRules: "Đúng +3s • Sai -4s • 2x Bux",
        bossName: "TRÙM 6-7 MEGA NOOB", bossRules: "Đánh trúng -20 HP • Trùm phản đòn -25 HP",
        bossHpLabel: "Máu Boss", bossRaidTag: "Săn Boss 6-7", bossSquadLabel: "Đội 6-7 của bạn",
        speakBtn: "Phát âm (R)", slowBtn: "Chậm (S)", slowTurtleBtn: "Đọc chậm (S)",
        hintBlitz: "Chạm bất kỳ từ tiếng Anh nào để nghe • Chọn nghĩa đúng (Phím 1–4)",
        hintSpeedrun: "⚡ Đua Tháp 45s: Đúng +3s • Sai -4s • Nhân đôi BloxBux! (Phím 1–4)",
        hintBoss: "🐉 Săn Boss 6-7: Đúng -20 máu Boss • Sai -25 máu Đội! (Phím 1–4)",
        hintListen: "Nghe giọng đọc chuẩn và chọn từ tiếng Anh bạn nghe được! (Phím 1–4)",
        hintEnpick: "Chạm từ tiếng Anh phù hợp — mỗi thẻ đều phát âm khi chạm! (Phím 1–4)",
        hintSentence: "Chạm các khối từ tiếng Anh để ghép câu — mỗi từ đều phát âm!",
        hintSpell: "Nghe & chạm các khối chữ để đánh vần từ tiếng Anh (chạm lại để bỏ)",
        pairsHint: "Chạm thẻ tiếng Anh để nghe & ghép với nghĩa tiếng Việt tương ứng",
        pairsBoardPrefix: "Bảng",
        sentencePlaceholder: "Chạm các từ tiếng Anh bên dưới để ghép thành câu...",
        resetWordsBtn: "Xếp lại từ", checkSentenceBtn: "Kiểm tra câu",
        resetTilesBtn: "Xếp lại chữ", submitWordBtn: "Gửi đáp án",
        nextPlatformBtn: "Chặng tiếp theo",
        checkpointCleared: "Hoàn thành màn chơi!",
        tapRecapHint: "Chạm vào bất kỳ từ nào để nghe phát âm",
        playAgainBtn: "Chơi lại", backToMapBtn: "Về bản đồ",
        completedWordsPrefix: "Hoàn thành", earnedPrefix: "Nhận được",
        bossDefeatedToast: "🐉 Đã hạ gục Boss! +150 BloxBux Rương Boss!",
        levelLabel: "Cấp", levelUpBonusSuffix: "Thưởng BloxBux", levelUnlockedToast: "Đã mở khóa Cấp",
        duoDanceTitle: "NHẢY 6-7 CHÍNH XÁC!", duoCryTitle: "CHƯA ĐÚNG RỒI!", comboSuffix: "CHUỖI",
        fcMixedWorlds: "Tất cả thế giới", fcAllCefr: "A1 + A2 + B1", fcAutoSpeak: "Tự động đọc",
        fcDeckBadge: "BỘ THẺ 6-7",
        fcCardHint: "Chọn nghĩa đúng bên dưới như Duolingo • hoặc chạm thẻ để lật",
        fcBackLabel: "Thẻ dịch nghĩa 6-7", fcBackLegend: "← Học lại • Đã thuộc →",
        fcStudyAgain: "Học lại (←)", fcFlipCard: "Lật thẻ", fcGotIt: "Đã thuộc! (→)",
        fcDeckComplete: "Hoàn thành bộ thẻ!", fcDeckBonus: "Thưởng +100 BloxBux & +100 XP", fcNewDeck: "Bộ 12 thẻ mới",
        libTitle: "Từ điển từ vựng", libEntriesSuffix: "mục • Chạm từ tiếng Anh để nghe đọc chuẩn hoặc đọc chậm 🐢",
        libSearchPlaceholder: "Tìm tiếng Anh hoặc Tiếng Việt...",
        libAllWorlds: "Tất cả thế giới", libAllCefr: "Mọi cấp độ",
        libThEn: "Tiếng Anh (Chạm để nghe)", libThLevel: "Cấp độ", libThAudio: "Âm thanh",
        libPrev: "Trước", libNext: "Sau", libPageLabel: "Trang",
        shopKicker: "PHIÊN BẢN GIỚI HẠN • PHỤ KIỆN AVATAR",
        shopCrateTitle: "Rương Bí Ẩn 6-7",
        shopCrateDesc: "Mở ngẫu nhiên Mũ, Dominus, Cánh hoặc Thú cưng bay. Trùng đồ hoàn lại 60 Bux.",
        shopUnboxBtn: "Mở Rương", shopHatsTitle: "Mũ & Cánh Avatar", shopPetsTitle: "Thú cưng đồng hành",
        shopEquipped: "Đang dùng", shopEquip: "Trang bị",
        shopNeedBuxToast: "Cần thêm BloxBux — hãy hoàn thành màn Obby hoặc thẻ 3D!",
        shopCrateNeedBux: "Cần 100 BloxBux để mở Rương Bí Ẩn.",
        shopCrateDupPrefix: "Trùng vật phẩm", shopCrateDupSuffix: "— hoàn lại +60 BloxBux",
        shopCrateUnlockPrefix: "Đã mở khóa & trang bị:",
        importTitle: "Trình nhập từ vựng 5.000+",
        importDesc: "Nhập danh sách CSV (en,vi,tr,group,cefr,emoji) hoặc JSON vào bộ nhớ trình duyệt.",
        importSampleBtn: "Tải CSV mẫu", importClearBtn: "Xóa từ đã nhập", importBuildBtn: "Tạo thế giới riêng",
        importClearedMsg: "Đã xóa toàn bộ từ vựng tùy chỉnh.",
        importNoRowsMsg: "Không tìm thấy dòng dữ liệu hợp lệ.",
        importErrorMsg: "Lỗi định dạng: hãy kiểm tra lại CSV hoặc JSON.",
        importSuccessPrefix: "Đã nhập", importSuccessMid: "từ (tổng cộng", importSuccessSuffix: "từ tùy chỉnh).",
        questsStreakLabel: "Chuỗi ngày:", questsResetsIn: "Làm mới sau", questsDayUnit: "ngày",
        questsGrandTitle: "Rương Hoàn Thành Hàng Ngày (5/5)",
        questsGrandDesc: "+500 BloxBux, +150 XP & Rương Bí Ẩn 6-7 miễn phí",
        questsTreeSubtitle: "3 Nhánh Kỹ Năng Roblox (Bậc I → II → III)",
        questsClaimed: "Đã nhận", questsClaimedCheck: "Đã nhận ✓", questsLocked: "Đã khóa",
        questsClaimBtn: "Nhận", questsClaim500: "Nhận 500 Bux", questsClaimedSuffix: "đã nhận",
        questCompleteToastPrefix: "Hoàn thành nhiệm vụ:", questCompleteToastSuffix: "Bux sẵn sàng nhận",
        questTreeToastPrefix: "Cây nhiệm vụ:",
        answerLabel: "Đáp án",
        welcome: "Chọn bài học trên lộ trình bên dưới để bắt đầu — nhân vật 6-7 sẽ nhảy khi đúng!",
        feverMsg: "6-7 FEVER! Nhân đôi BloxBux & XP đang kích hoạt!",
        levelUpTitle: "LÊN CẤP ROBLOX!",
        resumeBannerLabel: "Tiếp tục màn chơi đang dở",
        resumeBtn: "Tiếp tục ngay",
        resetProgressBtn: "Chơi lại",
        savedBadge: "Đang chơi",
        resumedToast: "Đã tiếp tục từ câu",
        cloudTitle: "Đồng bộ đám mây Firebase",
        cloudLocalOnly: "Cục bộ",
        cloudConnecting: "Đang kết nối...",
        cloudSyncing: "Đang lưu...",
        cloudSynced: "Đám mây",
        cloudOffline: "Ngoại tuyến",
        cloudError: "Lỗi",
        cloudLastSyncLabel: "Lần đồng bộ cuối:",
        cloudConfigLabel: "Cấu hình Firebase Web (JSON / JS)",
        cloudResetBtn: "Đặt lại",
        cloudGuestLabel: "ID khách đám mây",
        cloudNotConnectedDesc: "Chưa kết nối Firebase (đang lưu trên máy).",
        cloudSignInGoogle: "Đăng nhập Google",
        cloudSyncNow: "Đồng bộ ngay",
        cloudSignOut: "Đăng xuất",
        cloudSaveConfig: "Kết nối Firebase",
        cloudConfigSaved: "Đã kết nối Firebase Cloud!",
        cloudNeedConfig: "Hãy dán cấu hình Firebase trước.",
        cloudInvalidConfig: "Cấu hình Firebase không hợp lệ (cần apiKey và projectId).",
        cloudSignedInToast: "Đã đăng nhập Google & đồng bộ đám mây!",
        cloudSignedOutToast: "Đã đăng xuất tài khoản Google.",
        cloudRestoredToast: "Đã tải tiến độ mới nhất từ đám mây!",
        happy67: ["6-7 nhảy cực sung! Chuẩn nhịp rồi, giữ chuỗi combo nhé!", "SIX-SEVEN DANCE! Vũ điệu chiến thắng mượt như pro!", "6-7! Vừa nhảy vừa ăn điểm XP!"],
        oofMsg: ["Hu hu... sai mất rồi! Nhân vật đang khóc nhè, xem đáp án bên dưới nhé!", "Oa oa! Trượt câu này rồi, lau nước mắt thử lại nào!", "Hu hu! Đừng buồn, xem từ đúng rồi nhảy tiếp nhé!"]
      },
      tr: {
        brandTitle: "6-7 Kelime",
        footerRights: "Tüm hakları saklıdır.",
        navPath: "Yol", navArcade: "Oyunlar", navMap: "Yol", navCards: "Kartlar", navLib: "Sözlük", navShop: "Mağaza", navImport: "CSV Yükle",
        pos_noun: "isim", pos_verb: "fiil", pos_adj: "sıfat", pos_adv: "zarf", pos_phrase: "kalıp",
        charsUnit: "harf",
        resumeModePath: "YOL", resumeModeSrs: "TEKRAR", resumeModeArcade: "OYUN",
        weakReviewTitle: "Zayıf ve Tekrarı Gelen Kelimeler",
        weakReviewReadyDesc: "kelime uzun süreli hafıza için tekrar bekliyor",
        weakReviewEmptyDesc: "Şu an zayıf veya tekrarı gelen kelime yok — yoldan yeni derse başla!",
        weakReviewBtn: "Tekrar Yap",
        unitLabel: "Ünite",
        lessonLabel: "Ders",
        lessonStartBtn: "Başla",
        lessonPracticeBtn: "Tekrar Et",
        lessonCurrentBadge: "SIRADAKİ",
        lessonDoneBadge: "TAMAM",
        stepHearMeaning: "Dinle ve doğru anlamı seç",
        stepMeaningPickEn: "Doğru İngilizce kelimeyi seç",
        stepListening: "Dinle ve duyduğun kelimeyi seç",
        stepMatchPairs: "Kelime ve anlam çiftlerini eşleştir",
        stepSentenceBuilder: "Kelimeleri sıralayarak cümleyi kur",
        stepTyping: "Karşılık gelen İngilizce kelimeyi yaz",
        requeueBadge: "HATA TEKRARI",
        threeMissRevealMsg: "3 kez hata yapıldı — doğru cevap açıldı ve kelime Zayıf Kelime Tekrarına eklendi.",
        cantListenBtn: "Dinleyemiyor musun? Telaffuz ipucunu göster",
        typingPlaceholder: "İngilizce kelimeyi buraya yaz...",
        checkAnswerBtn: "Kontrol Et",
        continueBtn: "Devam Et",
        correctHeading: "Doğru!",
        wrongHeading: "Yanlış Cevap",
        arcadeTitle: "6-7 Arcade Arenası",
        arcadeSubtitle: "Doğrulanmış A1–B1 kelimelerle yüksek tempolu refleks modları",
        arcadeDeckLabel: "Kelime Grubu:",
        arcadePlayBtn: "Hemen Oyna",
        modeMatchMadnessTitle: "Eşleştirme Fırtınası",
        modeMatchMadnessDesc: "5'li kelime-anlam çiftlerini hızla eşleştir • Tıkla ve dinle",
        questsBtn: "Görevler", questsTitle: "Görevler & Görev Ağacı",
        questsTabDaily: "Günlük Görevler", questsTabTree: "Görev Ağacı",
        topbarSub: "A1–B1 İngilizce Öğrenme Yolu",
        feverBanner: "6-7 MODU • 2X PUAN AKTİF",
        modesBadge: "8 MOD",
        modesHeading: "8 Duolingo & Roblox 6-7 Oyun Modu (Tıkla ve Hemen Oyna)",
        cefrAll: "Tüm Seviyeler (A1–B1)", cefrA1: "A1 Başlangıç", cefrA2: "A2 Temel", cefrB1: "B1 Orta",
        quickPlay: "Hızlı Oyna",
        modeBlitzTitle: "Obby Blitz", modeBlitzDesc: "EN kelime + cümle → doğru anlamı seç",
        modeEnpickTitle: "EN Seç", modeEnpickDesc: "Anlama bak → sesli EN kartına tıkla",
        modeListenTitle: "Dinleme Obby", modeListenDesc: "Stüdyo sesini dinle → EN kelimeyi seç",
        modePairsTitle: "Eşleştirme", modePairsDesc: "5×5 sesli kelime-anlam eşleştirme",
        modeSentenceTitle: "Cümle Kur", modeSentenceDesc: "Kelime bloklarına tıklayıp cümle kur",
        modeSpeedrunTitle: "Kule Yarışı", modeSpeedrunDesc: "45sn Kule • Doğru +3sn / Yanlış -4sn • 2x Bux",
        modeBossTitle: "6-7 Boss Savaşı", modeBossDesc: "100 HP Boss'u yen • +150 Bux Sandık",
        modeSpellTitle: "Luau Hecele", modeSpellDesc: "Dinle & harf bloklarıyla kelimeyi yaz",
        wordsUnit: "kelime", learnedUnit: "öğrenildi", mixedServerTitle: "Karışık Obby Sunucusu",
        backMap: "Harita", listenBtn: "Dinle",
        inmodeBlitz: "🏃 Blitz", inmodeEnpick: "🎯 EN Seç", inmodeListen: "🔊 Dinle", inmodePairs: "🧩 Eşleştir",
        inmodeSentence: "🧱 Cümle", inmodeSpeedrun: "⚡ 45sn Yarış", inmodeBoss: "🐉 Boss", inmodeSpell: "⌨️ Hecele",
        speedrunBadge: "⚡ KULE YARIŞI", speedrunRules: "Doğru +3sn • Yanlış -4sn • 2x Bux",
        bossName: "6-7 MEGA NOOB BOSS", bossRules: "Vuruş -20 HP • Boss Karşılığı -25 HP",
        bossHpLabel: "Boss Canı", bossRaidTag: "6-7 Baskın", bossSquadLabel: "6-7 Takımın",
        speakBtn: "Dinle (R)", slowBtn: "Yavaş (S)", slowTurtleBtn: "Yavaş Dinle (S)",
        hintBlitz: "Telaffuzu duymak için İngilizce kelimeye tıkla • Anlamı seç (Tuş 1–4)",
        hintSpeedrun: "⚡ Kule Yarışı: Doğru +3sn • Yanlış -4sn • 2x BloxBux! (Tuş 1–4)",
        hintBoss: "🐉 6-7 Boss Savaşı: Doğru -20 Boss HP • Yanlış -25 Takım HP! (Tuş 1–4)",
        hintListen: "Stüdyo sesini dinle ve duyduğun İngilizce kelimeyi seç! (Tuş 1–4)",
        hintEnpick: "Doğru İngilizce kelimeye tıkla — her kart tıklanınca sesli okunur! (Tuş 1–4)",
        hintSentence: "İngilizce kelime bloklarına tıklayarak cümleyi kur — her kelime sesli okunur!",
        hintSpell: "Dinle ve harf bloklarına tıklayarak İngilizce kelimeyi yaz (geri almak için harfe tıkla)",
        pairsHint: "İngilizce karta tıklayıp dinle ve Türkçe karşılığıyla eşleştir",
        pairsBoardPrefix: "Tahta",
        sentencePlaceholder: "Cümleyi kurmak için aşağıdaki İngilizce kelimelere tıkla...",
        resetWordsBtn: "Kelimeleri Sıfırla", checkSentenceBtn: "Cümleyi Kontrol Et",
        resetTilesBtn: "Harfleri Sıfırla", submitWordBtn: "Cevabı Gönder",
        nextPlatformBtn: "Sonraki Platform",
        checkpointCleared: "Bölüm Tamamlandı!",
        tapRecapHint: "Telaffuzu dinlemek için herhangi bir kelimeye tıkla",
        playAgainBtn: "Tekrar Oyna", backToMapBtn: "Haritaya Dön",
        completedWordsPrefix: "Tamamlandı:", earnedPrefix: "Kazanılan:",
        bossDefeatedToast: "🐉 Boss Yenildi! +150 BloxBux Boss Sandığı!",
        levelLabel: "Seviye", levelUpBonusSuffix: "BloxBux Bonusu", levelUnlockedToast: "Yeni Seviye Açıldı:",
        duoDanceTitle: "6-7 DOĞRU CEVAP!", duoCryTitle: "YANLIŞ CEVAP!", comboSuffix: "SERİ",
        fcMixedWorlds: "Tüm Dünyalar (Karışık)", fcAllCefr: "A1 + A2 + B1", fcAutoSpeak: "Otomatik Oku",
        fcDeckBadge: "6-7 DESTE",
        fcCardHint: "Duolingo gibi anlamı aşağıdan seç • veya kartı çevirmek için tıkla",
        fcBackLabel: "6-7 Çeviri Kartı", fcBackLegend: "← Tekrar Çalış • Bildim →",
        fcStudyAgain: "Tekrar (←)", fcFlipCard: "Kartı Çevir", fcGotIt: "Bildim! (→)",
        fcDeckComplete: "Deste Tamamlandı!", fcDeckBonus: "+100 BloxBux & +100 XP Bonus Kazandın", fcNewDeck: "Yeni 12 Kartlık Deste",
        libTitle: "Kelime Kütüphanesi", libEntriesSuffix: "kayıt • Normal veya yavaş 🐢 telaffuz için İngilizce kelimeye tıkla",
        libSearchPlaceholder: "İngilizce veya Türkçe ara...",
        libAllWorlds: "Tüm Dünyalar", libAllCefr: "Tüm Seviyeler",
        libThEn: "İngilizce (Tıkla & Dinle)", libThLevel: "Seviye", libThAudio: "Ses",
        libPrev: "Önceki", libNext: "Sonraki", libPageLabel: "Sayfa",
        shopKicker: "SINIRLI SERİ • AVATAR EKİPMANI",
        shopCrateTitle: "Gizemli 6-7 Sandık",
        shopCrateDesc: "Rastgele Şapka, Dominus, Kanat veya Evcil Hayvan çıkar. Aynı eşya çıkarsa 60 Bux iade edilir.",
        shopUnboxBtn: "Sandık Aç", shopHatsTitle: "Avatar Şapka & Kanatlar", shopPetsTitle: "Uçan Yoldaşlar",
        shopEquipped: "Takılı", shopEquip: "Tak",
        shopNeedBuxToast: "Yeterli BloxBux yok — Obby bölümleri veya 3D kartlarla kazan!",
        shopCrateNeedBux: "Gizemli Sandık açmak için 100 BloxBux gerekiyor.",
        shopCrateDupPrefix: "Aynı eşya çıktı:", shopCrateDupSuffix: "— +60 BloxBux iade edildi",
        shopCrateUnlockPrefix: "Açıldı ve Takıldı:",
        importTitle: "Toplu Kelime Yükleyici (5.000+)",
        importDesc: "Özel CSV (en,vi,tr,group,cefr,emoji) veya JSON kelime listelerini tarayıcıya yükle.",
        importSampleBtn: "Örnek CSV", importClearBtn: "Özel Listeyi Sil", importBuildBtn: "Özel Dünyaları Oluştur",
        importClearedMsg: "Tüm özel yüklenen kelimeler temizlendi.",
        importNoRowsMsg: "Geçerli kelime satırı bulunamadı.",
        importErrorMsg: "Biçim hatası: CSV veya JSON formatını kontrol edin.",
        importSuccessPrefix: "Toplam", importSuccessMid: "kelime eklendi (toplam", importSuccessSuffix: "özel kayıt).",
        questsStreakLabel: "Seri:", questsResetsIn: "Yenilenmesine", questsDayUnit: "gün",
        questsGrandTitle: "Günlük Tamamlama Sandığı (5/5)",
        questsGrandDesc: "+500 BloxBux, +150 XP & Ücretsiz Gizemli 6-7 Sandık",
        questsTreeSubtitle: "3 Roblox Ustalık Dalı (Kademe I → II → III)",
        questsClaimed: "Alındı", questsClaimedCheck: "Alındı ✓", questsLocked: "Kilitli",
        questsClaimBtn: "Al", questsClaim500: "500 Bux Al", questsClaimedSuffix: "alındı",
        questCompleteToastPrefix: "Görev Tamamlandı:", questCompleteToastSuffix: "Bux alınmaya hazır",
        questTreeToastPrefix: "Görev Ağacı:",
        answerLabel: "Doğru Cevap",
        welcome: "Aşağıdaki öğrenme yolundan bir ders seç — doğru yanıtlarda 6-7 karakterleri dans eder!",
        feverMsg: "6-7 FEVER AKTİF! 2x BloxBux ve 2x XP kazanıyorsun!",
        levelUpTitle: "SEVİYE ATLADIN!",
        resumeBannerLabel: "Kaldığın Yerden Devam Et",
        resumeBtn: "Devam Et",
        resetProgressBtn: "Baştan Başla",
        savedBadge: "Devam",
        resumedToast: "Kaldığın yerden devam ediliyor:",
        cloudTitle: "Firebase Bulut Senkronizasyon",
        cloudLocalOnly: "Yerel",
        cloudConnecting: "Bağlanıyor...",
        cloudSyncing: "Kaydediliyor...",
        cloudSynced: "Bulut",
        cloudOffline: "Çevrimdışı",
        cloudError: "Hata",
        cloudLastSyncLabel: "Son Eşitleme:",
        cloudConfigLabel: "Firebase Web Yapılandırması (JSON / JS)",
        cloudResetBtn: "Sıfırla",
        cloudGuestLabel: "Misafir Bulut ID",
        cloudNotConnectedDesc: "Firebase bağlı değil (veriler yerel kaydediliyor).",
        cloudSignInGoogle: "Google ile Giriş Yap",
        cloudSyncNow: "Şimdi Eşitle",
        cloudSignOut: "Çıkış Yap",
        cloudSaveConfig: "Firebase Bağla",
        cloudConfigSaved: "Firebase Bulut bağlantısı kuruldu!",
        cloudNeedConfig: "Önce Firebase yapılandırmasını yapıştırın.",
        cloudInvalidConfig: "Geçersiz Firebase yapılandırması (apiKey ve projectId gerekli).",
        cloudSignedInToast: "Google ile giriş yapıldı, bulut kaydı aktif!",
        cloudSignedOutToast: "Google hesabından çıkış yapıldı.",
        cloudRestoredToast: "En güncel ilerleme buluttan geri yüklendi!",
        happy67: ["6-7 DANS ŞOV! Tam isabet, karakter pistin tozunu atıyor!", "SIX-SEVEN! Hem dans hem 6-7 kombosu, seriyi bozma!", "6-7! Harika ritim, BloxBux ve XP eklendi!"],
        oofMsg: ["Ühüü... yanlış oldu, karakter hüngür hüngür ağlıyor! Doğru cevaba göz at.", "Bööhüü! Gözyaşları sel oldu... Doğrusunu öğrenip bir sonrakinde dans edelim!", "Ühüü! Bu soru kaçtı, gözyaşlarını silip devam et!"]
      }
    };

    const STORAGE_KEY = "roblox_67_vocab_obby_v5";
    let state = {
      lang: "vi",
      bux: 150,
      xp: 0,
      level: 1,
      muted: false,
      ownedHats: ["none"],
      equippedHat: "none",
      ownedPets: ["none"],
      equippedPet: "none",
      wordProgress: {},
      lessonProgress: {},
      mastered: {},
      stageStars: {},
      feverCount: 0,
      audioCount: 0,
      questTreeClaimed: {},
      daily: { date: "", streak: 1, grandClaimed: false, quests: [] }
    };

    const ROBLOX_RANKS = [
      { minLv: 1,  title: "Bacon Hair",        icon: "🥓" },
      { minLv: 3,  title: "Guest 67",          icon: "🧱" },
      { minLv: 6,  title: "Obby Runner",       icon: "🏃" },
      { minLv: 10, title: "Tower of Hell Pro", icon: "🔥" },
      { minLv: 15, title: "Bloxburg Builder",  icon: "🏠" },
      { minLv: 20, title: "Dominus Legend",    icon: "😈" },
      { minLv: 30, title: "Roblox Admin",      icon: "👑" }
    ];

    // Matches Master Design Guideline: XP for Level L -> L+1 is 100 + (L - 1) * 50
    function getXPForLevel(lvl) {
      if (lvl <= 1) return 0;
      return Math.floor(100 * (lvl - 1) + 25 * (lvl - 1) * (lvl - 2));
    }

    function getRankForLevel(lvl) {
      let chosen = ROBLOX_RANKS[0];
      for (const r of ROBLOX_RANKS) {
        if (lvl >= r.minLv) chosen = r;
      }
      return chosen;
    }

    function getLevelInfo(xp = state.xp) {
      let lvl = 1;
      while (xp >= getXPForLevel(lvl + 1) && lvl < 99) {
        lvl++;
      }
      const curFloor = getXPForLevel(lvl);
      const nextFloor = getXPForLevel(lvl + 1);
      const xpInLevel = xp - curFloor;
      const xpNeeded = Math.max(1, nextFloor - curFloor);
      const progressPct = Math.min(100, Math.round((xpInLevel / xpNeeded) * 100));
      return {
        level: lvl,
        currentLevelXP: curFloor,
        nextLevelXP: nextFloor,
        xpInLevel,
        xpNeeded,
        progressPct,
        rank: getRankForLevel(lvl)
      };
    }

    function addXP(amount) {
      if (!amount || amount <= 0) return;
      const oldLevel = getLevelInfo(state.xp).level;
      state.xp += amount;
      const info = getLevelInfo(state.xp);
      state.level = info.level;

      if (info.level > oldLevel) {
        let bonusBux = 0;
        for (let lv = oldLevel + 1; lv <= info.level; lv++) {
          bonusBux += 50 * lv;
        }
        state.bux += bonusBux;
        saveState();
        if (typeof triggerLevelUpCelebration === "function") {
          triggerLevelUpCelebration(info.level, bonusBux, info.rank);
        }
      } else {
        saveState();
      }
      if (typeof updateQuestHUD === "function") updateQuestHUD();
      if (typeof updateHUD === "function") updateHUD();
    }

    function loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (typeof migrateSavedStateToV4 === "function") {
            state = migrateSavedStateToV4(parsed);
          } else {
            state = {
              ...state,
              ...parsed,
              wordProgress: parsed.wordProgress || {},
              lessonProgress: parsed.lessonProgress || {},
              mastered: parsed.mastered || {},
              stageStars: parsed.stageStars || {},
              questTreeClaimed: parsed.questTreeClaimed || {},
              audioCount: Number(parsed.audioCount) || 0,
              daily: { ...state.daily, ...(parsed.daily || {}) }
            };
          }
        }
        state.lang = state.lang === "tr" ? "tr" : "vi";
        state.level = getLevelInfo(state.xp).level;
      } catch (e) {}
    }
    function saveState() {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) {}
      if (window.CloudSync) window.CloudSync.schedulePush("state");
    }
    function t(key) {
      return (I18N[state.lang] && I18N[state.lang][key]) || I18N.vi[key] || key;
    }

    /* =========================================================================
       1B. LOCAL CACHE FOR MID-LEVEL CHECKPOINT RESUME (localStorage)
       ========================================================================= */
    const LEVEL_CACHE_KEY = "roblox_67_level_cache_v1";
    const LevelCache = {
      _default() {
        return {
          lastView: "map",
          gameMode: "blitz",
          cefrFilter: "ALL",
          lastSessionKey: null,
          sessions: {}
        };
      },
      load() {
        try {
          const raw = localStorage.getItem(LEVEL_CACHE_KEY);
          if (!raw) return this._default();
          const parsed = JSON.parse(raw);
          const merged = {
            ...this._default(),
            ...parsed,
            sessions: parsed && typeof parsed.sessions === "object" && parsed.sessions ? parsed.sessions : {}
          };
          return typeof sanitizeLevelCacheToV4 === "function" ? sanitizeLevelCacheToV4(merged) : merged;
        } catch (e) {
          return this._default();
        }
      },
      save(data) {
        try { localStorage.setItem(LEVEL_CACHE_KEY, JSON.stringify(data)); } catch (e) {}
        if (window.CloudSync) window.CloudSync.schedulePush("levelCache");
      },
      makeKey(groupId, mode) {
        return `${groupId}::${mode}`;
      },
      _isValidSession(s) {
        if (!s || typeof s !== "object") return false;
        if (s.kind === "lesson" || Array.isArray(s.exercises)) {
          return Boolean(
            Array.isArray(s.exercises) && s.exercises.length > 0 &&
            typeof s.exerciseIndex === "number" && s.exerciseIndex >= 0 && s.exerciseIndex < s.exercises.length
          );
        }
        return Boolean(
          Array.isArray(s.words) && s.words.length > 0 &&
          typeof s.index === "number" && s.index >= 0 && s.index < s.words.length
        );
      },
      saveLessonSession(sess) {
        if (!sess || !Array.isArray(sess.exercises) || !sess.exercises.length) return;
        const data = this.load();
        const key = this.makeKey(sess.lessonId || sess.groupId, "lesson");
        const nextExIdx = sess.answered ? sess.exerciseIndex + 1 : sess.exerciseIndex;
        if (nextExIdx >= sess.exercises.length) {
          delete data.sessions[key];
          if (data.lastSessionKey === key) data.lastSessionKey = null;
          this.save(data);
          return;
        }
        data.sessions[key] = {
          kind: "lesson",
          lessonId: sess.lessonId,
          unitId: sess.unitId || null,
          groupId: sess.lessonId,
          gameMode: "lesson",
          title: sess.title,
          wordIds: Array.isArray(sess.wordIds) ? [...sess.wordIds] : [],
          exercises: sess.exercises.map(ex => ({ ...ex })),
          initialExerciseCount: Number(sess.initialExerciseCount) || sess.exercises.length,
          exerciseIndex: nextExIdx,
          correct: Number(sess.correct) || 0,
          mistakes: Number(sess.mistakes) || 0,
          streak: Number(sess.streak) || 0,
          hearts: typeof sess.hearts === "number" ? sess.hearts : 5,
          buxEarned: Number(sess.buxEarned) || 0,
          xpEarned: Number(sess.xpEarned) || 0,
          missedWordIds: Array.isArray(sess.missedWordIds) ? [...sess.missedWordIds] : [],
          creditedWordIds: Array.isArray(sess.creditedWordIds) ? [...sess.creditedWordIds] : [],
          pairsMatched: !sess.answered && Array.isArray(sess.pairsMatched) ? [...sess.pairsMatched] : [],
          updatedAt: Date.now()
        };
        data.lastSessionKey = key;
        const keys = Object.keys(data.sessions);
        if (keys.length > 30) {
          keys
            .sort((a, b) => (data.sessions[a]?.updatedAt || 0) - (data.sessions[b]?.updatedAt || 0))
            .slice(0, keys.length - 30)
            .forEach(k => delete data.sessions[k]);
        }
        this.save(data);
      },
      setPrefs(prefs = {}) {
        const data = this.load();
        if (prefs.lastView) data.lastView = prefs.lastView;
        if (prefs.gameMode) data.gameMode = prefs.gameMode;
        if (prefs.cefrFilter) data.cefrFilter = prefs.cefrFilter;
        this.save(data);
      },
      saveSession(sess, mode, extra = {}) {
        if (!sess || !Array.isArray(sess.words) || !sess.words.length) return;
        const data = this.load();
        const key = this.makeKey(sess.groupId, mode);
        const nextIdx = sess.answered ? sess.index + 1 : sess.index;
        if (nextIdx >= sess.words.length) {
          delete data.sessions[key];
          if (data.lastSessionKey === key) data.lastSessionKey = null;
          this.save(data);
          return;
        }
        data.sessions[key] = {
          groupId: sess.groupId,
          title: sess.title,
          gameMode: mode,
          words: sess.words,
          index: nextIdx,
          correct: Number(sess.correct) || 0,
          mistakes: Number(sess.mistakes) || 0,
          streak: Number(sess.streak) || 0,
          buxEarned: Number(sess.buxEarned) || 0,
          xpEarned: Number(sess.xpEarned) || 0,
          speedrunSeconds: typeof extra.speedrunSeconds === "number" ? extra.speedrunSeconds : 45,
          bossState: extra.bossState ? { ...extra.bossState } : null,
          pairsBatchStart: typeof extra.pairsBatchStart === "number" ? extra.pairsBatchStart : 0,
          pairsMatched: Array.isArray(extra.pairsMatched) ? extra.pairsMatched : [],
          updatedAt: Date.now()
        };
        data.lastSessionKey = key;
        data.gameMode = mode;
        // Keep cache bounded to 30 most recent stages
        const keys = Object.keys(data.sessions);
        if (keys.length > 30) {
          keys
            .sort((a, b) => (data.sessions[a]?.updatedAt || 0) - (data.sessions[b]?.updatedAt || 0))
            .slice(0, keys.length - 30)
            .forEach(k => delete data.sessions[k]);
        }
        this.save(data);
      },
      getSession(groupId, mode) {
        const data = this.load();
        const s = data.sessions[this.makeKey(groupId, mode)];
        return this._isValidSession(s) ? s : null;
      },
      getBestSessionForGroup(groupId, preferredMode = null) {
        const data = this.load();
        if (preferredMode) {
          const exact = data.sessions[this.makeKey(groupId, preferredMode)];
          if (this._isValidSession(exact)) return exact;
        }
        const matches = Object.values(data.sessions)
          .filter(s => s && s.groupId === groupId && this._isValidSession(s))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        return matches[0] || null;
      },
      getLastActiveSession() {
        const data = this.load();
        if (data.lastSessionKey && this._isValidSession(data.sessions[data.lastSessionKey])) {
          return data.sessions[data.lastSessionKey];
        }
        const all = Object.values(data.sessions)
          .filter(s => this._isValidSession(s))
          .sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
        return all[0] || null;
      },
      clearSession(groupId, mode = null) {
        const data = this.load();
        if (mode) {
          const key = this.makeKey(groupId, mode);
          delete data.sessions[key];
          if (data.lastSessionKey === key) data.lastSessionKey = null;
        } else {
          for (const k of Object.keys(data.sessions)) {
            if (data.sessions[k]?.groupId === groupId) {
              delete data.sessions[k];
              if (data.lastSessionKey === k) data.lastSessionKey = null;
            }
          }
        }
        this.save(data);
      }
    };
    window.LevelCache = LevelCache;

    /* =========================================================================
       2. WEB AUDIO SYNTHESIZER & SPEECH API (ROBLOX FX)
       ========================================================================= */
    const Sound = {
      ctx: null,
      init() {
        if (!this.ctx) this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        if (this.ctx.state === "suspended") this.ctx.resume?.().catch?.(() => {});
      },
      tone(freq, dur, type = "sine", vol = 0.14, delay = 0) {
        if (state.muted || vol <= 0) return;
        try {
          this.init();
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t0 = this.ctx.currentTime + delay;
          osc.type = type;
          osc.frequency.setValueAtTime(freq, t0);
          gain.gain.setValueAtTime(Math.max(0.002, vol), t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + dur);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.onended = () => {
            try { osc.disconnect(); gain.disconnect(); } catch {}
          };
          osc.start(t0);
          osc.stop(t0 + dur);
        } catch (e) {}
      },
      jump() {
        // Classic Roblox Boing / Spring Coil jump sweep
        if (state.muted) return;
        try {
          this.init();
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t0 = this.ctx.currentTime;
          osc.type = "triangle";
          osc.frequency.setValueAtTime(260, t0);
          osc.frequency.exponentialRampToValueAtTime(620, t0 + 0.14);
          gain.gain.setValueAtTime(0.14, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.16);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch {} };
          osc.start(t0);
          osc.stop(t0 + 0.16);
        } catch (e) {}
      },
      coin() {
        // BloxBux Stud crystal chime
        this.tone(987, 0.09, "sine", 0.14, 0);
        this.tone(1318, 0.18, "sine", 0.15, 0.07);
        this.tone(1975, 0.14, "triangle", 0.08, 0.12);
      },
      combo(n) { const base = 440 + Math.min(n, 10) * 55; this.tone(base, 0.11, "triangle", 0.14); this.tone(base * 1.25, 0.17, "triangle", 0.15, 0.07); },
      sixSeven() {
        // Iconic bouncy 6-7 Roblox dance groove (bass punch + "SIX-SEVEN!" 2-step synth riff)
        this.tone(130, 0.11, "triangle", 0.16, 0);
        this.tone(523, 0.09, "square", 0.09, 0);
        this.tone(659, 0.12, "triangle", 0.15, 0.1);
        this.tone(146, 0.11, "triangle", 0.16, 0.22);
        this.tone(587, 0.09, "square", 0.09, 0.22);
        this.tone(784, 0.14, "triangle", 0.16, 0.32);
        this.tone(1046, 0.24, "triangle", 0.16, 0.44);
      },
      cry() {
        // Roblox blocky thud + dramatic cartoon "wah-wah-waaah" sobbing descending notes
        if (state.muted) return;
        this.tone(180, 0.1, "sawtooth", 0.12, 0);
        try {
          this.init();
          const notes = [
            { f1: 480, f2: 390, t: 0.04, d: 0.22 },
            { f1: 420, f2: 330, t: 0.28, d: 0.24 },
            { f1: 360, f2: 220, t: 0.55, d: 0.44 }
          ];
          for (const n of notes) {
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            osc.type = "triangle";
            osc.frequency.setValueAtTime(n.f1, this.ctx.currentTime + n.t);
            osc.frequency.linearRampToValueAtTime(n.f2, this.ctx.currentTime + n.t + n.d);
            gain.gain.setValueAtTime(0.16, this.ctx.currentTime + n.t);
            gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + n.t + n.d);
            osc.connect(gain);
            gain.connect(this.ctx.destination);
            osc.onended = () => {
              try { osc.disconnect(); gain.disconnect(); } catch {}
            };
            osc.start(this.ctx.currentTime + n.t);
            osc.stop(this.ctx.currentTime + n.t + n.d);
          }
        } catch (e) {}
      },
      bossHit() {
        // Roblox Linked Sword / Laser Boss Strike
        if (state.muted) return;
        try {
          this.init();
          const osc = this.ctx.createOscillator();
          const gain = this.ctx.createGain();
          const t0 = this.ctx.currentTime;
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(840, t0);
          osc.frequency.exponentialRampToValueAtTime(220, t0 + 0.18);
          gain.gain.setValueAtTime(0.14, t0);
          gain.gain.exponentialRampToValueAtTime(0.001, t0 + 0.2);
          osc.connect(gain);
          gain.connect(this.ctx.destination);
          osc.onended = () => { try { osc.disconnect(); gain.disconnect(); } catch {} };
          osc.start(t0);
          osc.stop(t0 + 0.2);
        } catch (e) {}
        this.tone(1174, 0.14, "triangle", 0.12, 0.08);
      },
      bossWin() {
        [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.22, "triangle", 0.16, i * 0.08));
      },
      towerTick() {
        this.tone(880, 0.05, "square", 0.07, 0);
      },
      listenChime() {
        this.tone(660, 0.09, "sine", 0.11, 0);
        this.tone(880, 0.13, "sine", 0.11, 0.07);
      },
      hype() { this.tone(523, 0.12, "sawtooth", 0.11); this.tone(659, 0.12, "sawtooth", 0.11, 0.1); this.tone(784, 0.26, "sawtooth", 0.12, 0.2); },
      oof() {
        // Classic Roblox-inspired descending OOF! thud
        this.tone(290, 0.11, "sawtooth", 0.18, 0);
        this.tone(195, 0.16, "sawtooth", 0.19, 0.07);
        this.tone(125, 0.26, "triangle", 0.18, 0.15);
      },
      respawn() { this.tone(360, 0.12, "sine", 0.1); this.tone(540, 0.14, "sine", 0.1, 0.09); this.tone(720, 0.18, "sine", 0.1, 0.18); },
      emote() { this.tone(494, 0.09, "triangle", 0.12); this.tone(659, 0.11, "triangle", 0.12, 0.08); this.tone(784, 0.14, "triangle", 0.12, 0.16); },
      levelUp() {
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, "triangle", 0.16, i * 0.09));
      },
      crate() { [440, 554, 659, 880].forEach((f, i) => this.tone(f, 0.18, "triangle", 0.15, i * 0.08)); },

      // Realistic Duolingo-Style Voice Engine:
      // 1) Real human studio pronunciation via Free Dictionary API (cached, AbortSignal.timeout)
      // 2) Pitch-preserved Slow Turtle Mode (0.68x) + Neural SpeechSynthesis fallback
      // 3) Live .is-speaking visual waveform state on clicked word chips
      audioCache: new Map(),
      currentAudio: null,
      preferredVoice: null,
      _voicesInitialized: false,
      _speakingEls: new Set(),
      _speakSeq: 0,

      initVoices() {
        if (this._voicesInitialized || !("speechSynthesis" in window)) return;
        this._voicesInitialized = true;
        const pickBest = () => {
          const voices = window.speechSynthesis.getVoices() || [];
          if (!voices.length) return;
          const badNames = /albert|bad news|bahh|bells|boing|bubbles|cellos|fred|good news|hysterical|jester|junior|kathy|organ|ralph|superstar|trinoids|whisper|wobble|zarvox|espeak/i;
          const enVoices = voices.filter(v => /^en[-_]/i.test(v.lang) && !badNames.test(v.name));
          if (!enVoices.length) return;

          const score = (v) => {
            let s = 0;
            const n = v.name || "";
            if (/en[-_]US/i.test(v.lang)) s += 20;
            else if (/en[-_]GB/i.test(v.lang)) s += 15;
            else s += 8;

            if (/natural|neural/i.test(n)) s += 100;
            if (/online/i.test(n) && /microsoft/i.test(n)) s += 90;
            if (/premium|enhanced|siri/i.test(n)) s += 85;
            if (/aria|jenny|guy|emma|ava|zoe|allison|nicky|andrew|brian/i.test(n)) s += 45;
            if (/google us english/i.test(n)) s += 75;
            if (/google uk english/i.test(n)) s += 65;
            if (/samantha|alex|daniel|karen|moira|tessa/i.test(n)) s += 40;
            if (!v.localService) s += 15;
            return s;
          };

          const ranked = enVoices.toSorted((a, b) => score(b) - score(a));
          this.preferredVoice = ranked[0];
        };

        pickBest();
        if (typeof window.speechSynthesis.onvoiceschanged !== "undefined") {
          window.speechSynthesis.onvoiceschanged = pickBest;
        }
      },

      _markSpeaking(cleanText, triggerEl, active) {
        if (!active) {
          for (const el of this._speakingEls) el.classList.remove("is-speaking");
          this._speakingEls.clear();
          return;
        }
        const targets = [];
        if (triggerEl && triggerEl.classList) targets.push(triggerEl);
        const norm = cleanText.toLowerCase();
        document.querySelectorAll("[data-speak]").forEach(el => {
          if ((el.getAttribute("data-speak") || "").trim().toLowerCase() === norm) {
            targets.push(el);
          }
        });
        for (const el of targets) {
          el.classList.add("is-speaking");
          this._speakingEls.add(el);
        }
      },

      stopSpeech() {
        this._markSpeaking("", null, false);
        if (this.currentAudio) {
          try {
            this.currentAudio.pause();
            this.currentAudio.currentTime = 0;
          } catch (e) {}
          this.currentAudio = null;
        }
        if ("speechSynthesis" in window) {
          try { window.speechSynthesis.cancel(); } catch (e) {}
        }
      },

      speakNeuralFallback(text, { slow = false, triggerEl = null } = {}) {
        if (state.muted || !("speechSynthesis" in window)) return;
        try {
          this.initVoices();
          window.speechSynthesis.cancel();
          const u = new SpeechSynthesisUtterance(text);
          u.lang = this.preferredVoice ? this.preferredVoice.lang : "en-US";
          if (this.preferredVoice) u.voice = this.preferredVoice;
          u.rate = slow ? 0.62 : 0.96;
          u.pitch = 1.0;
          u.volume = 1.0;
          this._markSpeaking(text, triggerEl, true);
          const clear = () => this._markSpeaking("", null, false);
          u.onend = clear;
          u.onerror = clear;
          window.speechSynthesis.speak(u);
        } catch (e) {
          this._markSpeaking("", null, false);
        }
      },

      async fetchHumanAudioUrl(word) {
        if (typeof navigator !== "undefined" && navigator.onLine === false) return null;
        const key = word.toLowerCase().trim();
        if (this.audioCache.has(key)) return this.audioCache.get(key);

        try {
          const signal = typeof AbortSignal !== "undefined" && AbortSignal.timeout
            ? AbortSignal.timeout(1400)
            : undefined;
          const res = await fetch(
            `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(key)}`,
            signal ? { signal } : undefined
          );
          if (!res.ok) {
            this.audioCache.set(key, null);
            return null;
          }
          const data = await res.json();
          const phonetics = [];
          for (const entry of data || []) {
            if (Array.isArray(entry.phonetics)) phonetics.push(...entry.phonetics);
          }
          const urls = phonetics
            .map(p => p && p.audio)
            .filter(Boolean)
            .map(u => (u.startsWith("//") ? "https:" + u : u));
          const bestUrl =
            urls.find(u => /-us\.mp3/i.test(u)) ||
            urls.find(u => /-uk\.mp3/i.test(u)) ||
            urls[0] ||
            null;

          this.audioCache.set(key, bestUrl);
          return bestUrl;
        } catch (e) {
          return null;
        }
      },

      async speak(text, opts = {}) {
        try {
          const clean = String(text ?? "").trim();
          if (!clean) return false;
          const slow = Boolean(opts && opts.slow);
          const triggerEl = (opts && opts.triggerEl) || null;

          if (opts && opts.trackQuest) {
            state.audioCount = (state.audioCount || 0) + 1;
            saveState();
            if (typeof trackQuestProgress === "function") trackQuestProgress("audio_ear", 1);
            else if (typeof updateQuestHUD === "function") updateQuestHUD();
          }

          if (state.muted) return false;

          this.initVoices();
          this.stopSpeech();
          const seq = ++this._speakSeq;

          // Strip outer punctuation so sentence-edge words still match real human dictionary MP3s
          const strippedWord = clean.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "");
          const isSingleWord = /^[a-zA-Z'-]+$/.test(strippedWord);
          if (isSingleWord && typeof Audio !== "undefined") {
            const url = await this.fetchHumanAudioUrl(strippedWord);
            if (seq !== this._speakSeq || state.muted) return false;
            if (url) {
              try {
                const audio = new Audio(url);
                audio.volume = 1.0;
                if ("preservesPitch" in audio) audio.preservesPitch = true;
                if ("webkitPreservesPitch" in audio) audio.webkitPreservesPitch = true;
                audio.playbackRate = slow ? 0.68 : 1.0;
                this.currentAudio = audio;
                this._markSpeaking(strippedWord, triggerEl, true);
                const clear = () => {
                  if (this.currentAudio === audio) this.currentAudio = null;
                  if (seq === this._speakSeq) this._markSpeaking("", null, false);
                };
                audio.addEventListener("ended", clear, { once: true });
                audio.addEventListener("error", clear, { once: true });
                await audio.play();
                return true;
              } catch (e) {
                if (seq === this._speakSeq) this._markSpeaking("", null, false);
              }
            }
          }

          if (seq !== this._speakSeq || state.muted) return false;
          this.speakNeuralFallback(clean, { slow, triggerEl });
          return true;
        } catch (err) {
          this._markSpeaking("", null, false);
          return false;
        }
      }
    };

    // Preload voices early so the best neural voice is ready on first click
    window.Sound = Sound;
    Sound.initVoices();

    /**
     * Escape HTML special chars safely for attributes and text
     */
    function escapeHtmlAttr(str) {
      return String(str ?? "")
        .replace(/&/g, "&amp;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");
    }

    /**
     * Render Duolingo-style tappable English word token(s).
     * Every individual English word in a phrase (or single word) is clickable
     * and pronounces itself immediately with a subtle animated audio underline & wave!
     */
    function renderSpeakableWords(enText, extraCls = "", stopProp = true) {
      const raw = String(enText ?? "").trim();
      if (!raw) return "";
      const stopAttr = stopProp ? ' data-stop-flip="1"' : "";
      const parts = raw.split(/\s+/);
      if (parts.length === 1) {
        const safe = escapeHtmlAttr(raw);
        return `<button type="button" data-speak="${safe}"${stopAttr} class="duo-word-chip ${extraCls}" title="Tap to pronounce &quot;${safe}&quot;">
          <span class="duo-word-text">${safe}</span>
          <span class="duo-wave" aria-hidden="true"><i></i><i></i><i></i></span>
        </button>`;
      }
      // Multi-word phrase: each word token is a native sibling button + whole-phrase speaker button
      const tokensHtml = parts.map(tok => {
        const cleanTok = tok.replace(/^[^a-zA-Z0-9'-]+|[^a-zA-Z0-9'-]+$/g, "") || tok;
        const safeTok = escapeHtmlAttr(cleanTok);
        const safeDisp = escapeHtmlAttr(tok);
        return `<button type="button" data-speak="${safeTok}"${stopAttr} class="duo-word-chip ${extraCls}" title="Tap to pronounce &quot;${safeTok}&quot;"><span class="duo-word-text">${safeDisp}</span></button>`;
      }).join(" ");
      const safeFull = escapeHtmlAttr(raw);
      return `<span style="display:inline-flex; flex-wrap:wrap; align-items:center; gap:5px;">${tokensHtml}<button type="button" data-speak="${safeFull}"${stopAttr} class="duo-phrase-speaker" aria-label="Pronounce ${safeFull}"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg></button></span>`;
    }

    // Global Event Delegation for Duolingo-style tap-to-speak anywhere in the DOM
    document.addEventListener("click", e => {
      const target = e.target.closest("[data-speak]");
      if (!target) return;
      if (target.hasAttribute("data-stop-flip")) {
        e.stopPropagation();
      }
      const word = target.getAttribute("data-speak");
      const isSlow = target.getAttribute("data-speak-slow") === "1";
      if (word) {
        Sound.speak(word, { slow: isSlow, triggerEl: target, trackQuest: true });
      }
    });

    document.addEventListener("keydown", e => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target.closest?.("[data-speak]");
      if (!target || target.tagName === "BUTTON") return;
      e.preventDefault();
      e.stopPropagation();
      const word = target.getAttribute("data-speak");
      const isSlow = target.getAttribute("data-speak-slow") === "1";
      if (word) {
        Sound.speak(word, { slow: isSlow, triggerEl: target, trackQuest: true });
      }
    });

    /* =========================================================================
       3. 26 THEMATIC ROBLOX WORLD GROUPS (520 CURATED A1-B1 WORDS) + 6,500+ MEGA POOL
       ========================================================================= */

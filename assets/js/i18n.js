// Terjemahan ditulis tangan. Satu baris = [Indonesia (teks asli di halaman), English, العربية, 中文, 日本語].
// Teks baru di HTML atau projects.js: tambahkan satu baris di sini. Yang tidak ada di daftar tampil apa adanya.
const LANGUAGES = [['id', 'Indonesia'], ['en', 'English'], ['ar', 'العربية'], ['zh', '中文'], ['ja', '日本語']];

const I18N = [
  // settings, sidebar, navigation
  ['Pengaturan', 'Settings', 'الإعدادات', '设置', '設定'],
  ['Tampilan', 'Appearance', 'المظهر', '外观', '外観'],
  ['Gelap', 'Dark', 'داكن', '深色', 'ダーク'],
  ['Terang', 'Light', 'فاتح', '浅色', 'ライト'],
  ['Animasi', 'Animation', 'الحركة', '动画', 'アニメーション'],
  ['Gaya', 'Style', 'النمط', '风格', 'スタイル'],
  ['Standar', 'Standard', 'قياسي', '标准', '標準'],
  ['Retro 90s', 'Retro 90s', 'ريترو التسعينات', '90年代复古', '90年代レトロ'],
  ['Ghibli', 'Ghibli', 'جيبلي', '吉卜力', 'ジブリ'],
  ['Shonen', 'Shonen', 'شونين', '少年漫画', '少年マンガ'],
  ['Aktif', 'On', 'مفعّلة', '开启', 'オン'],
  ['Mati', 'Off', 'متوقفة', '关闭', 'オフ'],
  ['Lihat Kontak', 'Show Contacts', 'عرض جهات الاتصال', '查看联系方式', '連絡先を表示'],
  ['Email', 'Email', 'البريد الإلكتروني', '电子邮箱', 'メール'],
  ['Lokasi', 'Location', 'الموقع', '所在地', '所在地'],
  ['Padang Lawas, Sumatera Utara, Indonesia', 'Padang Lawas, North Sumatra, Indonesia', 'بادانغ لاواس، سومطرة الشمالية، إندونيسيا', '印度尼西亚北苏门答腊省巴东拉瓦斯', 'インドネシア 北スマトラ州 パダン・ラワス'],
  ['Tentang', 'About', 'نبذة', '关于', '概要'],
  ['Resume', 'Resume', 'السيرة', '简历', '経歴'],
  ['Project', 'Projects', 'المشاريع', '项目', 'プロジェクト'],
  ['Perjalanan', 'Journey', 'المسيرة', '历程', '歩み'],
  ['Kontak', 'Contact', 'التواصل', '联系', '連絡'],
  ['Tutup', 'Close', 'إغلاق', '关闭', '閉じる'],

  // about
  ['Tentang Saya', 'About Me', 'نبذة عني', '关于我', '自己紹介'],
  ['Saya Riyan, mahasiswa semester 7 jurusan Pengelolaan Perkebunan di Politeknik LPP Yogyakarta, asal Padang Lawas, Sumatera Utara. Saya juga seorang programmer yang senang membuat hal yang benar-benar bisa dipakai: game yang bisa dimainkan, aplikasi Android untuk pekerjaan lapangan di kebun kelapa sawit, sampai alat IoT berbasis ESP8266 dan ESP32 yang dikendalikan dari HP.',
    "I'm Riyan, a seventh-semester Plantation Management student at Politeknik LPP Yogyakarta, originally from Padang Lawas, North Sumatra. I'm also a programmer who likes building things people can actually use: playable games, Android apps for field work on oil palm estates, and ESP8266 and ESP32 IoT devices controlled from a phone.",
    'أنا رِيان، طالب في الفصل السابع بتخصص إدارة المزارع في معهد LPP التقني في يوغياكارتا، من بادانغ لاواس في سومطرة الشمالية. وأنا أيضًا مبرمج يحب صنع أشياء يمكن استخدامها فعلًا: ألعاب قابلة للعب، وتطبيقات أندرويد للعمل الميداني في مزارع نخيل الزيت، وأجهزة إنترنت الأشياء المبنية على ESP8266 وESP32 والمتحكم بها من الهاتف.',
    '我叫 Riyan，来自北苏门答腊省巴东拉瓦斯，现就读于日惹 LPP 理工学院种植园管理专业第七学期。我同时也是一名程序员，喜欢做真正用得上的东西：可以玩的游戏、用于油棕园田间作业的安卓应用，以及用手机控制的 ESP8266 和 ESP32 物联网设备。',
    'Riyanです。北スマトラ州パダン・ラワス出身で、ジョグジャカルタのLPPポリテクニックで農園経営を学ぶ7学期生です。プログラマーとして、実際に使えるものを作るのが好きです。遊べるゲーム、アブラヤシ農園の現場作業向けAndroidアプリ、スマホで操作するESP8266・ESP32のIoT機器などです。'],
  ['Sejak 2023 saya terus belajar, mulai dari halaman web sederhana sampai aplikasi yang saya rilis dalam bentuk APK. Dalam membangun project, saya juga memanfaatkan asisten AI sebagai rekan belajar dan ngoding.',
    "I've been learning since 2023, from simple web pages to apps I release as APKs. When building projects I also use AI assistants as learning and coding partners.",
    'أتعلم باستمرار منذ عام 2023، بدءًا من صفحات ويب بسيطة وصولًا إلى تطبيقات أنشرها بصيغة APK. وأستعين أثناء بناء المشاريع بمساعدات الذكاء الاصطناعي رفيقًا في التعلم والبرمجة.',
    '自 2023 年以来我一直在学习，从简单的网页做到以 APK 形式发布的应用。开发项目时，我也把 AI 助手当作学习和编程的伙伴。',
    '2023年から学び続け、簡単なウェブページから、APKとして公開するアプリまで作ってきました。開発ではAIアシスタントも学習とコーディングの相棒として活用しています。'],
  ['Bisa dicoba di web', 'Try in browser', 'قابلة للتجربة هنا', '可在网页试用', 'ブラウザで試せる'],
  ['Video demo', 'Demo videos', 'فيديوهات توضيحية', '演示视频', 'デモ動画'],
  ['Yang Saya Kerjakan', 'What I Do', 'ما أعمل عليه', '我做什么', '取り組んでいること'],
  ['Pengembangan Game', 'Game Development', 'تطوير الألعاب', '游戏开发', 'ゲーム開発'],
  ['Game web dan Android: catur, teka-teki, arcade, sampai billiard dan monopoli dengan Godot.', 'Web and Android games: chess, puzzles, arcade, plus billiards and a property board game built with Godot.', 'ألعاب للويب وأندرويد: شطرنج وألغاز وألعاب أركيد، إضافةً إلى البلياردو ولعبة لوحية عقارية بمحرك Godot.', '网页和安卓游戏：国际象棋、益智、街机，还有用 Godot 制作的台球和大富翁类游戏。', 'WebとAndroidのゲーム：チェス、パズル、アーケード、Godot製のビリヤードやボードゲームまで。'],
  ['Lihat project', 'View projects', 'عرض المشاريع', '查看项目', 'プロジェクトを見る'],
  ['Aplikasi Android', 'Android Apps', 'تطبيقات أندرويد', '安卓应用', 'Androidアプリ'],
  ['Aplikasi lapangan: sensus kebun dengan GPS, manajemen panen, dan buku SOP interaktif.', 'Field apps: GPS estate censuses, harvest management, and an interactive SOP book.', 'تطبيقات ميدانية: إحصاء المزارع بنظام GPS، وإدارة الحصاد، ودليل إجراءات تفاعلي.', '田间应用：带 GPS 的园区普查、收获管理和互动操作规程手册。', '現場向けアプリ：GPSによる農園調査、収穫管理、対話型の作業手順書。'],
  ['Web & PWA', 'Web & PWA', 'الويب وPWA', '网页与 PWA', 'Web・PWA'],
  ['Web yang membantu pekerjaan: konversi dokumen, laporan foto otomatis, dan dashboard.', 'Web tools that help with work: document conversion, automatic photo reports, and dashboards.', 'أدوات ويب تسهّل العمل: تحويل المستندات، وتقارير الصور التلقائية، ولوحات المتابعة.', '辅助工作的网页工具：文档转换、照片报告自动生成和仪表盘。', '仕事を助けるWebツール：文書変換、写真レポートの自動作成、ダッシュボード。'],
  ['Internet of Things', 'Internet of Things', 'إنترنت الأشياء', '物联网', 'IoT'],
  ['ESP8266 dan ESP32 dengan sensor, relay, MQTT, Telegram, dan dashboard pemantauan.', 'ESP8266 and ESP32 with sensors, relays, MQTT, Telegram, and monitoring dashboards.', 'ESP8266 وESP32 مع الحساسات والمرحّلات وMQTT وتيليغرام ولوحات المراقبة.', '基于 ESP8266 和 ESP32：传感器、继电器、MQTT、Telegram 和监控面板。', 'ESP8266とESP32にセンサー、リレー、MQTT、Telegram、監視ダッシュボードを組み合わせています。'],
  ['Catatan tentang Analytical Engine, 1843', 'Notes on the Analytical Engine, 1843', 'ملاحظات حول المحرك التحليلي، 1843', '分析机笔记，1843 年', '解析機関に関する注釈、1843年'],

  // resume
  ['Pendidikan', 'Education', 'التعليم', '教育经历', '学歴'],
  ['2023 — Sekarang', '2023 — Present', '2023 — الآن', '2023 年至今', '2023年 — 現在'],
  ['Jurusan Pengelolaan Perkebunan, semester 7', 'Plantation Management, semester 7', 'تخصص إدارة المزارع، الفصل السابع', '种植园管理专业，第七学期', '農園経営学科、7学期'],
  ['Sekolah Menengah Kejuruan', 'Vocational High School', 'المدرسة الثانوية المهنية', '职业高中', '職業高校'],
  ['Sekolah Menengah Pertama', 'Junior High School', 'المدرسة المتوسطة', '初中', '中学校'],
  ['Sekolah Dasar', 'Elementary School', 'المدرسة الابتدائية', '小学', '小学校'],
  ['Keahlian', 'Skills', 'المهارات', '技能', 'スキル'],
  ['Angkanya dihitung otomatis dari project yang saya kerjakan, bukan persentase perkiraan. Klik nama project untuk melihat buktinya.', "The numbers are counted from projects I've built, not estimated percentages. Click a project name to see the proof.", 'تُحسب الأرقام تلقائيًا من المشاريع التي أنجزتها، وليست نسبًا تقديرية. اضغط على اسم المشروع لرؤية الدليل.', '数字根据我做过的项目自动统计，而不是估算的百分比。点击项目名称即可查看实例。', '数値は実際に作ったプロジェクトから自動集計したもので、推定の割合ではありません。名前をクリックすると確認できます。'],
  ['project', 'projects', 'مشروع', '个项目', '件'],

  // projects page
  ['Semua Project', 'All Projects', 'كل المشاريع', '全部项目', 'すべてのプロジェクト'],
  ['Semua', 'All', 'الكل', '全部', 'すべて'],
  ['Game', 'Games', 'ألعاب', '游戏', 'ゲーム'],
  ['Aplikasi', 'Apps', 'تطبيقات', '应用', 'アプリ'],
  ['Web', 'Web', 'ويب', '网页', 'Web'],
  ['Pilih kategori', 'Choose a category', 'اختر فئة', '选择类别', 'カテゴリを選択'],
  ['▶ Video', '▶ Video', '▶ فيديو', '▶ 视频', '▶ 動画'],
  ['Bisa dicoba', 'Playable', 'قابل للتجربة', '可试用', '試せる'],
  ['Masalah', 'Problem', 'المشكلة', '问题', '課題'],
  ['Solusi', 'Solution', 'الحل', '解决方案', '解決策'],
  ['Hasil', 'Result', 'النتيجة', '成果', '成果'],
  ['Lihat detail', 'View details', 'عرض التفاصيل', '查看详情', '詳細を見る'],
  ['Coba Sekarang', 'Try It Now', 'جرّبه الآن', '立即试用', '今すぐ試す'],
  ['Unduh APK', 'Download APK', 'تنزيل APK', '下载 APK', 'APKをダウンロード'],
  ['Lihat Live', 'View Live', 'عرض مباشر', '在线查看', '公開ページを見る'],

  ['Kuis latihan ujian: konservasi alam.', 'Exam practice quiz: nature conservation.', 'اختبار تدريبي للامتحان: حفظ الطبيعة.', '考试练习题：自然保护。', '試験対策クイズ：自然保護。'],
  ['Kuis latihan ujian: manajemen lingkungan sosial perkebunan.', 'Exam practice quiz: plantation environmental and social management.', 'اختبار تدريبي للامتحان: الإدارة البيئية والاجتماعية للمزارع.', '考试练习题：种植园环境与社会管理。', '試験対策クイズ：農園の環境・社会マネジメント。'],
  ['Kuis latihan ujian: analisa usahatani dan ekonomi pertanian.', 'Exam practice quiz: farm analysis and agricultural economics.', 'اختبار تدريبي للامتحان: تحليل المزارع والاقتصاد الزراعي.', '考试练习题：农场经营分析与农业经济。', '試験対策クイズ：営農分析と農業経済。'],
  ['Kuis latihan ujian: MSDM dan hubungan industrial.', 'Exam practice quiz: HR management and industrial relations.', 'اختبار تدريبي للامتحان: إدارة الموارد البشرية والعلاقات الصناعية.', '考试练习题：人力资源管理与劳资关系。', '試験対策クイズ：人事管理と労使関係。'],
  ['Diperbarui', 'Updated', 'آخر تحديث', '更新于', '更新日'],

  ['Lihat Project', 'View Projects', 'عرض المشاريع', '查看项目', 'プロジェクトを見る'],
  ['Hubungi Saya', 'Contact Me', 'تواصل معي', '联系我', '連絡する'],
  ['Unduh CV', 'Download CV', 'تنزيل السيرة الذاتية', '下载简历', '履歴書をダウンロード'],
  ['Cari project…', 'Search projects…', 'ابحث في المشاريع…', '搜索项目…', 'プロジェクトを検索…'],
  ['Cari project', 'Search projects', 'البحث في المشاريع', '搜索项目', 'プロジェクト検索'],
  ['Tidak ada project yang cocok.', 'No matching projects.', 'لا توجد مشاريع مطابقة.', '没有匹配的项目。', '該当するプロジェクトはありません。'],
  ['Salin link', 'Copy link', 'انسخ الرابط', '复制链接', 'リンクをコピー'],
  ['Link disalin', 'Link copied', 'تم نسخ الرابط', '链接已复制', 'コピーしました'],

  ['Semua game, aplikasi, dan web saya tersimpan di sini: coba langsung di browser atau unduh APK-nya.', 'All my games, apps, and websites are kept here: try them in the browser or download the APK.', 'كل ألعابي وتطبيقاتي ومواقعي محفوظة هنا: جرّبها في المتصفح أو نزّل ملف APK.', '我的所有游戏、应用和网页都在这里：可在浏览器中直接试用，或下载 APK。', 'ゲーム、アプリ、Webはすべてここに。ブラウザで試すか、APKをダウンロードできます。'],
  ['Coba', 'Play', 'جرّب', '试玩', '試す'],
  ['Buka', 'Open', 'افتح', '打开', '開く'],
  ['Game kartu 3D di meja sungguhan: lawan AI atau mabar dengan teman.', '3D card game at a real table: play against AI or with friends.', 'لعبة ورق ثلاثية الأبعاد على طاولة حقيقية: ضد الحاسوب أو مع الأصدقاء.', '真实牌桌上的 3D 卡牌游戏：对战电脑或与朋友联机。', '本物のテーブルで遊ぶ3Dカードゲーム。AI戦や友達との対戦ができます。'],

  // tambahan: project tools, resume, gallery, map (ar/zh/ja belum dicek penutur asli)
  ['Tampilan project', 'Project view', 'طريقة عرض المشاريع', '项目视图', 'プロジェクトの表示'],
  ['Pilihan', 'Highlights', 'المختارة', '精选', '厳選'],
  ['Urutkan', 'Sort by', 'الترتيب', '排序', '並び順'],
  ['Disarankan', 'Recommended', 'المقترحة', '推荐', 'おすすめ'],
  ['Terbaru', 'Newest', 'الأحدث', '最新', '新しい順'],
  ['A–Z', 'A–Z', 'A–Z', 'A–Z', 'A–Z'],
  ['Pengalaman', 'Experience', 'الخبرة', '经历', '職務経験'],
  ['Magang.', 'Internship.', 'تدريب عملي.', '实习。', 'インターンシップ。'],
  ['1 Agustus – 30 November 2026', 'August 1 – November 30, 2026', '1 أغسطس – 30 نوفمبر 2026', '2026年8月1日 – 11月30日', '2026年8月1日〜11月30日'],
  ['Sertifikat', 'Certificates', 'الشهادات', '证书', '資格・修了証'],
  ['Lihat sertifikat', 'View certificate', 'عرض الشهادة', '查看证书', '証明書を見る'],
  ['Gambar', 'Image', 'صورة', '图片', '画像'],
  ['Gambar sebelumnya', 'Previous image', 'الصورة السابقة', '上一张图片', '前の画像'],
  ['Gambar berikutnya', 'Next image', 'الصورة التالية', '下一张图片', '次の画像'],
  ['Peta gagal dimuat. Pesan tetap bisa dikirim.', 'The map could not load. You can still send your message.', 'تعذّر تحميل الخريطة. لا يزال بإمكانك إرسال رسالتك.', '地图加载失败，仍可发送消息。', '地図を読み込めませんでした。メッセージは送信できます。'],

  // banner versi baru dan halaman offline (ar/zh/ja belum dicek penutur asli)
  ['Kamu sedang offline', 'You are offline', 'أنت غير متصل بالإنترنت', '你已离线', 'オフラインです'],
  ['Halaman ini belum tersimpan. Periksa koneksimu lalu coba lagi.', 'This page is not saved yet. Check your connection and try again.', 'هذه الصفحة غير محفوظة بعد. تحقق من اتصالك ثم حاول مرة أخرى.', '此页面尚未保存。请检查网络后重试。', 'このページはまだ保存されていません。接続を確認してもう一度お試しください。'],
  ['Coba lagi', 'Try again', 'حاول مرة أخرى', '重试', '再試行'],
  ['Ke beranda', 'Back to home', 'الصفحة الرئيسية', '返回首页', 'ホームへ'],

  // templat pesan cepat (ar/zh/ja belum dicek penutur asli)
  ['Templat cepat', 'Quick templates', 'قوالب سريعة', '快捷模板', '定型文'],
  ['Tawaran kerja/magang', 'Job or internship offer', 'عرض عمل أو تدريب', '工作/实习邀约', '仕事・インターンのご相談'],
  ['Kolaborasi project', 'Project collaboration', 'تعاون في مشروع', '项目合作', 'プロジェクトの協力'],
  ['Tanya teknis', 'Technical question', 'سؤال تقني', '技术咨询', '技術的な質問'],
  ['Saya ingin menawarkan kesempatan kerja atau magang. Boleh kita diskusikan lebih lanjut?', 'I would like to offer you a job or internship opportunity. Could we discuss it further?', 'أود أن أعرض عليك فرصة عمل أو تدريب. هل يمكننا مناقشتها؟', '我想向你提供一个工作或实习机会，可以进一步聊聊吗？', '仕事またはインターンの機会をご提案したいです。詳しくお話しできますか？'],
  ['Saya tertarik mengajak kolaborasi sebuah project. Apakah ada waktu untuk membahasnya?', 'I am interested in collaborating on a project. Do you have time to talk about it?', 'يهمني التعاون معك في مشروع. هل لديك وقت لمناقشته؟', '我想邀请你合作一个项目，有时间聊聊吗？', 'プロジェクトでご一緒したいと考えています。お話しする時間はありますか？'],
  ['Saya ingin bertanya soal teknis salah satu projectmu. Boleh dibantu?', 'I have a technical question about one of your projects. Could you help?', 'لدي سؤال تقني حول أحد مشاريعك. هل يمكنك المساعدة؟', '我想请教你某个项目的技术问题，可以帮忙吗？', 'あなたのプロジェクトについて技術的な質問があります。教えていただけますか？'],
  ['Ganti pesan yang sudah kamu tulis dengan templat?', 'Replace the message you typed with the template?', 'هل تريد استبدال رسالتك المكتوبة بالقالب؟', '要用模板替换你已输入的消息吗？', '入力したメッセージを定型文に置き換えますか？'],

  // jumlah hasil dan reset (ar/zh/ja belum dicek penutur asli)
  ['Menampilkan {n} dari {total} project', 'Showing {n} of {total} projects', 'عرض {n} من {total} مشروعًا', '显示 {total} 个项目中的 {n} 个', '{total}件中{n}件を表示'],
  ['Reset Filter', 'Reset filters', 'إعادة ضبط التصفية', '重置筛选', '絞り込みをリセット'],

  // lightbox (ar/zh/ja belum dicek penutur asli)
  ['Foto', 'Photo', 'صورة', '照片', '写真'],

  // perangkat, salin email, bagikan (ar/zh/ja belum dicek penutur asli)
  ['HP', 'Phone', 'الهاتف', '手机', 'スマホ'],
  ['Komputer', 'Computer', 'الحاسوب', '电脑', 'パソコン'],
  ['Keyboard', 'Keyboard', 'لوحة المفاتيح', '键盘', 'キーボード'],
  ['Butuh kamera', 'Needs a camera', 'يحتاج إلى كاميرا', '需要摄像头', 'カメラが必要'],
  ['Bisa offline', 'Works offline', 'يعمل دون اتصال', '可离线使用', 'オフライン対応'],
  ['Salin Email', 'Copy email', 'نسخ البريد', '复制邮箱', 'メールをコピー'],
  ['Email disalin', 'Email copied', 'تم نسخ البريد', '邮箱已复制', 'メールをコピーしました'],
  ['Salin manual', 'Copy it manually', 'انسخه يدويًا', '请手动复制', '手動でコピーしてください'],
  ['Bagikan', 'Share', 'مشاركة', '分享', '共有'],

  // aktivitas GitHub (ar/zh/ja belum dicek penutur asli)
  ['Aktivitas GitHub Terbaru', 'Recent GitHub activity', 'أحدث نشاط على GitHub', '最近的 GitHub 动态', '最近の GitHub アクティビティ'],
  ['Kode', 'Code', 'الشيفرة', '代码', 'コード'],

  // preview saja (ar/zh/ja belum dicek penutur asli)
  ['Preview', 'Preview', 'معاينة', '预览', 'プレビュー'],
  ['Profil', 'Profile', 'الملف', '简介', 'プロフィール'],
  ['Selamat datang', 'Welcome', 'أهلاً وسهلاً', '欢迎光临', 'ようこそ'],
  ['Lihat Preview', 'View preview', 'عرض المعاينة', '查看预览', 'プレビューを見る'],
  ['Hanya preview tampilan — tidak terhubung ke perangkat IoT asli dan tidak menjalankan kontrol live.', 'Interface preview only — not connected to real IoT hardware and runs no live control.', 'معاينة للواجهة فقط — غير متصلة بأجهزة إنترنت الأشياء الحقيقية ولا تنفّذ أي تحكم مباشر.', '仅为界面预览——未连接真实的物联网设备，也不执行任何实时控制。', '画面のプレビューのみです。実際のIoT機器には接続されておらず、ライブ操作も行いません。'],

  // specs, terkait, arsip (ar/zh/ja belum dicek penutur asli)
  ['Alur', 'Flow', 'مسار البيانات', '流程', 'データの流れ'],
  ['Aktuator', 'Actuator', 'المشغّل', '执行器', 'アクチュエーター'],
  ['Cadangan', 'Fallback', 'البديل', '备用', '予備'],
  ['Integrasi', 'Integrations', 'التكاملات', '集成', '連携'],
  ['Kontrol', 'Control', 'التحكم', '控制', '制御'],
  ['Keamanan', 'Security', 'الأمان', '安全', 'セキュリティ'],
  ['Jaringan', 'Network', 'الشبكة', '网络', 'ネットワーク'],
  ['Arsip', 'Archived', 'مؤرشف', '已归档', 'アーカイブ'],
  ['Project terkait', 'Related projects', 'مشاريع ذات صلة', '相关项目', '関連プロジェクト'],
  ['Sensor ultrasonik → WeMos D1 Mini → MQTT → aplikasi Android atau web', 'Ultrasonic sensor → WeMos D1 Mini → MQTT → Android app or web', 'مستشعر فوق صوتي ← WeMos D1 Mini ← MQTT ← تطبيق Android أو الويب', '超声波传感器 → WeMos D1 Mini → MQTT → Android 应用或网页', '超音波センサー → WeMos D1 Mini → MQTT → Androidアプリまたはウェブ'],
  ['Relay pompa air', 'Water pump relay', 'مرحّل مضخة الماء', '水泵继电器', '給水ポンプ用リレー'],
  ['Tombol fisik', 'Physical button', 'زر فعلي', '实体按键', '物理ボタン'],
  ['Sensor IR dan DHT22 → ESP8266 → dashboard', 'IR and DHT22 sensors → ESP8266 → dashboard', 'مستشعرا IR وDHT22 ← ESP8266 ← لوحة المتابعة', 'IR 与 DHT22 传感器 → ESP8266 → 仪表板', 'IR・DHT22センサー → ESP8266 → ダッシュボード'],
  ['Lampu UV dan relay terjadwal', 'UV lamp and scheduled relay', 'مصباح UV ومرحّل مجدول', '紫外线灯与定时继电器', 'UVランプとスケジュールリレー'],
  ['RTC, Telegram, pemantauan baterai', 'RTC, Telegram, battery monitoring', 'RTC وTelegram ومراقبة البطارية', 'RTC、Telegram、电池监测', 'RTC、Telegram、バッテリー監視'],
  ['Sensor laser pintu → ESP32 → notifikasi Telegram', 'Door laser sensor → ESP32 → Telegram notification', 'مستشعر ليزر للباب ← ESP32 ← إشعار Telegram', '门口激光传感器 → ESP32 → Telegram 通知', 'ドアのレーザーセンサー → ESP32 → Telegram通知'],
  ['Kipas jarak jauh', 'Remote fan', 'مروحة عن بُعد', '远程风扇', 'ファンの遠隔操作'],
  ['ESP8266 dan perangkat Bluetooth → aplikasi Android atau PWA', 'ESP8266 and Bluetooth devices → Android app or PWA', 'أجهزة ESP8266 وBluetooth ← تطبيق Android أو PWA', 'ESP8266 与蓝牙设备 → Android 应用或 PWA', 'ESP8266とBluetooth機器 → AndroidアプリまたはPWA'],
  ['Dikunci PIN', 'PIN locked', 'مقفل برمز PIN', 'PIN 锁定', 'PINロック'],
  ['Sensor DHT dan IR → ESP8266 → penyimpanan lokal → HTTPS', 'DHT and IR sensors → ESP8266 → local storage → HTTPS', 'مستشعرا DHT وIR ← ESP8266 ← تخزين محلي ← HTTPS', 'DHT 与 IR 传感器 → ESP8266 → 本地存储 → HTTPS', 'DHT・IRセンサー → ESP8266 → ローカル保存 → HTTPS'],
  ['Sensor DHT → WeMos D1 Mini → MQTT', 'DHT sensor → WeMos D1 Mini → MQTT', 'مستشعر DHT ← WeMos D1 Mini ← MQTT', 'DHT 传感器 → WeMos D1 Mini → MQTT', 'DHTセンサー → WeMos D1 Mini → MQTT'],
  ['Banyak jaringan Wi-Fi', 'Multiple Wi-Fi networks', 'عدة شبكات Wi-Fi', '多个 Wi-Fi 网络', '複数のWi-Fiネットワーク'],
  ['Halaman web → Wi-Fi → ESP8266 → mobil mainan', 'Web page → Wi-Fi → ESP8266 → toy car', 'صفحة ويب ← Wi-Fi ← ESP8266 ← سيارة لعبة', '网页 → Wi-Fi → ESP8266 → 玩具车', 'ウェブページ → Wi-Fi → ESP8266 → おもちゃの車'],

  // halaman statis p/ (ar/zh/ja belum dicek penutur asli)
  ['Beranda', 'Home', 'الرئيسية', '首页', 'ホーム'],
  ['Teknologi', 'Technology', 'التقنيات', '技术', '技術'],
  ['Perangkat', 'Devices', 'الأجهزة', '设备', '対応機器'],
  ['Coba di Browser', 'Try in browser', 'جرّب في المتصفح', '在浏览器中试用', 'ブラウザで試す'],
  ['Buka Web Live', 'Open live site', 'فتح الموقع المباشر', '打开在线网站', '公開サイトを開く'],
  ['Buka di Portofolio Interaktif', 'Open in the interactive portfolio', 'افتح في المعرض التفاعلي', '在互动作品集中打开', 'インタラクティブ版で開く'],
  ['Buka di portofolio:', 'Open in the portfolio:', 'افتح في المعرض:', '在作品集中打开：', 'ポートフォリオで開く：'],
  ['Salin link ini:', 'Copy this link:', 'انسخ هذا الرابط:', '复制此链接：', 'このリンクをコピー：'],

  // warna aksen (ar/zh/ja belum dicek penutur asli)
  ['Warna aksen', 'Accent colour', 'لون التمييز', '强调色', 'アクセントカラー'],
  ['Emas', 'Gold', 'ذهبي', '金色', 'ゴールド'],
  ['Zamrud', 'Emerald', 'زمردي', '翠绿', 'エメラルド'],
  ['Biru', 'Blue', 'أزرق', '蓝色', 'ブルー'],
  ['Koral', 'Coral', 'مرجاني', '珊瑚色', 'コーラル'],
  ['Kembali ke atas', 'Back to top', 'العودة إلى الأعلى', '返回顶部', 'トップへ戻る'],

  // about (ar/zh/ja belum dicek penutur asli)
  ['Karya Pilihan', 'Selected work', 'أعمال مختارة', '精选作品', '注目の作品'],
  ['Lihat Semua Project', 'See all projects', 'عرض كل المشاريع', '查看全部项目', 'すべてのプロジェクトを見る'],

  // project dan dialog (ar/zh/ja belum dicek penutur asli)
  ['Kisi', 'Grid', 'شبكة', '网格', 'グリッド'],
  ['Ringkas', 'Compact', 'مختصر', '紧凑', 'コンパクト'],
  ['Bentuk daftar', 'List layout', 'شكل القائمة', '列表样式', '一覧の表示形式'],
  ['Saring cepat', 'Quick filters', 'مرشحات سريعة', '快速筛选', 'クイック絞り込み'],
  ['Ada APK', 'Has APK', 'يتوفر APK', '有 APK', 'APKあり'],
  ['Ada Video', 'Has video', 'يتوفر فيديو', '有视频', '動画あり'],
  ['Preview IoT', 'IoT preview', 'معاينة IoT', 'IoT 预览', 'IoTプレビュー'],
  ['Perbesar', 'Zoom', 'تكبير', '放大', '拡大'],
  ['Project sebelumnya', 'Previous project', 'المشروع السابق', '上一个项目', '前のプロジェクト'],
  ['Project berikutnya', 'Next project', 'المشروع التالي', '下一个项目', '次のプロジェクト'],

  // palette dan favorit (ar/zh/ja belum dicek penutur asli)
  ['Cari', 'Search', 'بحث', '搜索', '検索'],
  ['Cari halaman, project, dan aksi', 'Search pages, projects and actions', 'ابحث في الصفحات والمشاريع والإجراءات', '搜索页面、项目和操作', 'ページ・プロジェクト・操作を検索'],
  ['Tidak ada yang cocok.', 'Nothing matches.', 'لا توجد نتائج مطابقة.', '没有匹配项。', '一致する項目はありません。'],
  ['Pintasan keyboard', 'Keyboard shortcuts', 'اختصارات لوحة المفاتيح', '键盘快捷键', 'キーボードショートカット'],
  ['Kotak cari di halaman Project', 'Search box on the Project page', 'مربع البحث في صفحة المشاريع', '项目页面的搜索框', 'プロジェクトページの検索欄'],
  ['Ganti gambar atau project', 'Change picture or project', 'تغيير الصورة أو المشروع', '切换图片或项目', '画像またはプロジェクトを切り替え'],
  ['Ganti project saat ada galeri', 'Change project when there is a gallery', 'تغيير المشروع عند وجود معرض صور', '有图库时切换项目', 'ギャラリーがあるときにプロジェクトを切り替え'],
  ['Katalog project (halaman statis)', 'Project catalogue (static pages)', 'فهرس المشاريع (صفحات ثابتة)', '项目目录（静态页面）', 'プロジェクト一覧（静的ページ）'],
  ['Ganti ke tema gelap', 'Switch to dark theme', 'التبديل إلى المظهر الداكن', '切换到深色主题', 'ダークテーマに切り替え'],
  ['Ganti ke tema terang', 'Switch to light theme', 'التبديل إلى المظهر الفاتح', '切换到浅色主题', 'ライトテーマに切り替え'],
  ['Matikan animasi', 'Turn animation off', 'إيقاف الحركة', '关闭动画', 'アニメーションをオフ'],
  ['Nyalakan animasi', 'Turn animation on', 'تشغيل الحركة', '开启动画', 'アニメーションをオン'],
  ['Bahasa', 'Language', 'اللغة', '语言', '言語'],
  ['Lihat daftar favorit', 'Show favourites', 'عرض المفضلة', '查看收藏', 'お気に入りを表示'],
  ['Favorit', 'Favourites', 'المفضلة', '收藏', 'お気に入り'],
  ['Sisipkan project favorit ke pesan', 'Add favourite projects to the message', 'أضف المشاريع المفضلة إلى الرسالة', '将收藏的项目插入消息', 'お気に入りのプロジェクトをメッセージに追加'],
  ['Project favorit', 'Favourite projects', 'المشاريع المفضلة', '收藏的项目', 'お気に入りのプロジェクト'],

  // kontak (ar/zh/ja belum dicek penutur asli)
  ['Gagal menyalin, pilih teks di pratinjau.', 'Could not copy, select the text in the preview.', 'تعذر النسخ، حدد النص في المعاينة.', '复制失败，请在预览中选择文字。', 'コピーできません。プレビューの文章を選択してください。'],
  ['Pesan siap dikirim.', 'Message is ready to send.', 'الرسالة جاهزة للإرسال.', '消息已可发送。', '送信の準備ができました。'],
  ['Isi nama dan pesan dulu.', 'Fill in your name and message first.', 'أدخل اسمك ورسالتك أولاً.', '请先填写姓名和消息。', 'まず名前とメッセージを入力してください。'],

  // hp dan pwa (ar/zh/ja belum dicek penutur asli)

  // filter hp (ar/zh/ja belum dicek penutur asli)
  ['Filter', 'Filter', 'تصفية', '筛选', '絞り込み'],
  ['Tampilkan hasil', 'Show results', 'عرض النتائج', '显示结果', '結果を表示'],
  ['Hapus saringan', 'Remove filter', 'إزالة المرشح', '移除筛选', '絞り込みを解除'],
  ['Lebih nyaman di laptop', 'Better on a laptop', 'أفضل على الحاسوب', '建议在电脑上使用', 'パソコン推奨'],
  ['Project ini dibuat untuk layar besar atau keyboard.', 'This project is made for a large screen or a keyboard.', 'صُمم هذا المشروع لشاشة كبيرة أو لوحة مفاتيح.', '此项目适用于大屏幕或键盘。', 'このプロジェクトは大きな画面かキーボード向けです。'],
  ['Tetap Coba', 'Try anyway', 'جرّب على أي حال', '仍然试用', 'このまま試す'],

  // link, riwayat, daftar favorit (ar/zh/ja belum dicek penutur asli)
  ['Salin link filter', 'Copy filter link', 'نسخ رابط التصفية', '复制筛选链接', '絞り込みリンクをコピー'],
  ['Salin daftar favorit', 'Copy favourites list', 'نسخ قائمة المفضلة', '复制收藏列表', 'お気に入り一覧をコピー'],
  ['Bagikan daftar favorit', 'Share favourites list', 'مشاركة قائمة المفضلة', '分享收藏列表', 'お気に入り一覧を共有'],
  ['Daftar favorit disalin', 'Favourites list copied', 'تم نسخ قائمة المفضلة', '收藏列表已复制', 'お気に入り一覧をコピーしました'],
  ['Terakhir dilihat', 'Recently viewed', 'شوهد مؤخرًا', '最近查看', '最近見た項目'],
  ['Hapus riwayat', 'Clear history', 'مسح السجل', '清除历史记录', '履歴を削除'],

  // peta (ar/zh/ja belum dicek penutur asli)
  ['Kunci Peta', 'Lock map', 'قفل الخريطة', '锁定地图', '地図をロック'],
  ['Aktifkan Geser Peta', 'Unlock map dragging', 'تفعيل تحريك الخريطة', '启用地图拖动', '地図の移動を有効化'],

  // etalase (ar/zh/ja belum dicek penutur asli)
  ['Tentang Pembuat', 'About the maker', 'عن المطوّر', '关于作者', '作者について'],
  ['Aplikasi & game buatan saya.', 'Apps and games I built.', 'تطبيقات وألعاب من صنعي.', '我制作的应用和游戏。', '自作のアプリとゲーム。'],
  ['Coba di browser atau unduh APK-nya.', 'Try them in the browser or download the APK.', 'جرّبها في المتصفح أو نزّل ملف APK.', '在浏览器中试用，或下载 APK。', 'ブラウザーで試すか、APKをダウンロードできます。'],
  ['Main Sekarang', 'Play now', 'العب الآن', '立即游玩', '今すぐ遊ぶ'],
  ['Unduh Aplikasi', 'Download apps', 'نزّل التطبيقات', '下载应用', 'アプリをダウンロード'],
  ['Aplikasi APK', 'APK apps', 'تطبيقات APK', 'APK 应用', 'APKアプリ'],
  ['Lihat Semua', 'See all', 'عرض الكل', '查看全部', 'すべて見る'],
  ['Lebih Sedikit', 'Show less', 'عرض أقل', '收起', '閉じる'],
  ['Cara pasang APK', 'How to install an APK', 'طريقة تثبيت APK', '如何安装 APK', 'APKのインストール方法'],
  ['Profil & Resume', 'Profile & Resume', 'الملف الشخصي والسيرة', '简介与履历', 'プロフィールと経歴'],

  // status project (ar/zh/ja belum dicek penutur asli)
  ['Dalam Pengembangan', 'In development', 'قيد التطوير', '开发中', '開発中'],
  ['Sedang Dikembangkan', 'In the works', 'قيد العمل حالياً', '正在开发', '開発中のプロジェクト'],

  // momo dan rimba (ar/zh/ja belum dicek penutur asli)
  ['Platformer 2D bergaya piksel: 50 level, 13 karakter dengan jurus masing-masing, boss, dan mabar.', 'Pixel-art 2D platformer: 50 levels, 13 characters with their own skills, bosses, and multiplayer.', 'لعبة منصات ثنائية الأبعاد بأسلوب البكسل: 50 مرحلة و13 شخصية بمهارات خاصة وزعماء ولعب جماعي.', '像素风 2D 平台游戏：50 个关卡、13 名各有技能的角色、首领战和多人联机。', 'ドット絵の2Dアクション：50ステージ、固有スキルを持つ13キャラ、ボス戦、マルチプレイ。'],
  ['Game arcade tebang pohon: babak 60 detik, perburuan bos, petualangan, dan mabar.', 'Arcade tree-chopping game: 60-second rounds, boss hunts, adventure, and multiplayer.', 'لعبة أركيد لقطع الأشجار: جولات 60 ثانية وصيد الزعماء ومغامرة ولعب جماعي.', '砍树街机游戏：60 秒回合、猎杀首领、冒险模式和多人联机。', '木こりアーケード：60秒ラウンド、ボス狩り、アドベンチャー、マルチプレイ。'],

  // tombol kembali (ar/zh/ja belum dicek penutur asli)
  ['Kembali', 'Back', 'رجوع', '返回', '戻る'],

  // featured stories
  ['Sensus di kebun (gulma, hama, pokok abnormal, produksi) dicatat manual lalu direkap ulang, padahal sinyal di blok sering hilang.', 'Estate censuses (weeds, pests, abnormal palms, production) were written down by hand and then retyped, while signal in the blocks often drops.', 'كانت إحصاءات المزرعة (الأعشاب الضارة والآفات والنخيل غير الطبيعي والإنتاج) تُسجَّل يدويًا ثم يُعاد إدخالها، مع انقطاع الإشارة كثيرًا في القطع.', '园区普查（杂草、病虫害、异常植株、产量）靠手工记录后再重新汇总，而地块里经常没有信号。', '農園の調査（雑草、病害虫、異常樹、生産量）は手書きで記録して後で入力し直していましたが、圃場では電波がよく途切れます。'],
  ['Aplikasi Android dengan mode jalan per pokok, titik GPS, simpan tanpa sinyal lalu sinkron, peta TPH, dan ekspor Excel.', 'An Android app with a palm-by-palm walking mode, GPS points, offline saving with later sync, a collection-point map, and Excel export.', 'تطبيق أندرويد بوضع تجوّل لكل نخلة، ونقاط GPS، وحفظ دون إشارة ثم مزامنة، وخريطة نقاط التجميع، وتصدير إلى Excel.', '安卓应用：逐株巡查模式、GPS 定位点、离线保存后同步、集果点地图和 Excel 导出。', '1本ごとに巡回するモード、GPS記録、オフライン保存と後からの同期、集荷場の地図、Excel出力を備えたAndroidアプリ。'],
  ['Dirilis sebagai APK versi 1.16.0 dengan pembaruan langsung dari dalam aplikasi.', 'Released as APK version 1.16.0 with in-app updates.', 'صدر بصيغة APK بالإصدار 1.16.0 مع التحديث من داخل التطبيق.', '已发布 1.16.0 版 APK，支持应用内更新。', 'バージョン1.16.0のAPKとして公開し、アプリ内更新に対応。'],
  ['Rotasi panen, produksi harian, dan buah restan di TPH memakai data yang sama, tetapi mudah tercatat berulang di tempat berbeda.', 'Harvest rotation, daily production, and uncollected fruit share the same data, yet it easily gets recorded several times in different places.', 'تعتمد دورة الحصاد والإنتاج اليومي والثمار المتأخرة على البيانات نفسها، لكنها تُسجَّل بسهولة أكثر من مرة في أماكن مختلفة.', '收获轮次、每日产量和滞留果实用的是同一批数据，却容易在不同地方重复记录。', '収穫ローテーション、日次生産、未回収の果房は同じデータを使うのに、別々の場所で重複して記録されがちでした。'],
  ['Satu kali isi untuk tiga fitur: menu sesuai peran, bisa dipakai tanpa sinyal, peringatan restan lebih dari 24 jam, dan laporan PDF/Excel.', 'Enter once for all three: role-based menus, offline use, alerts for fruit left over 24 hours, and PDF/Excel reports.', 'إدخال واحد لثلاث وظائف: قوائم حسب الدور، والعمل دون إشارة، وتنبيه للثمار المتروكة أكثر من 24 ساعة، وتقارير PDF/Excel.', '一次录入，三项功能通用：按角色显示菜单、离线可用、滞留超过 24 小时预警、PDF/Excel 报表。', '一度の入力で3機能に反映。役割別メニュー、オフライン利用、24時間超の滞留通知、PDF/Excelレポート。'],
  ['Versi 3.3.2 berjalan di Android dan web untuk mandor, KCS, asisten, dan manajer kebun.', 'Version 3.3.2 runs on Android and web for foremen, fruit clerks, assistants, and estate managers.', 'يعمل الإصدار 3.3.2 على أندرويد والويب للمشرفين وكتبة الثمار والمساعدين ومديري المزارع.', '3.3.2 版可在安卓和网页端运行，供工头、记果员、助理和园区经理使用。', 'バージョン3.3.2はAndroidとWebで動作し、現場監督、果房記録係、副管理者、農園マネージャー向けです。'],
  ['Pompa air harus dinyalakan dan dimatikan manual, dan isi tandon tidak kelihatan dari jauh.', "The water pump had to be switched on and off by hand, and the tank level couldn't be seen from a distance.", 'كان تشغيل مضخة الماء وإيقافها يتم يدويًا، ولا يمكن معرفة مستوى الخزان من بعيد.', '水泵只能手动开关，也无法远程查看水塔水位。', 'ポンプは手動でオン・オフする必要があり、離れた場所からタンクの水位が分かりませんでした。'],
  ['WeMos D1 Mini dengan sensor ultrasonik mengukur air dan mengatur relay, dikendalikan lewat MQTT dari aplikasi Android atau web, dengan tombol fisik sebagai cadangan.', 'A WeMos D1 Mini with an ultrasonic sensor measures the water and drives a relay, controlled over MQTT from an Android app or the web, with physical buttons as backup.', 'لوحة WeMos D1 Mini مع حساس فوق صوتي تقيس الماء وتتحكم بالمرحّل، وتُدار عبر MQTT من تطبيق أندرويد أو الويب، مع أزرار يدوية احتياطية.', 'WeMos D1 Mini 配超声波传感器测量水位并控制继电器，可通过安卓应用或网页经 MQTT 操控，并保留实体按键备用。', '超音波センサー付きWeMos D1 Miniが水位を測ってリレーを制御。AndroidアプリやWebからMQTTで操作でき、予備の物理ボタンもあります。'],
  ['Firmware versi 2.8.1, aplikasi Android 3.6.0, dan dashboard web yang bisa diakses online.', 'Firmware 2.8.1, Android app 3.6.0, and a web dashboard available online.', 'البرنامج الثابت 2.8.1، وتطبيق أندرويد 3.6.0، ولوحة ويب متاحة على الإنترنت.', '固件 2.8.1、安卓应用 3.6.0，以及可在线访问的网页面板。', 'ファームウェア2.8.1、Androidアプリ3.6.0、オンラインで使えるWebダッシュボード。'],

  // journey
  ['Disusun dari riwayat upload project saya di GitHub.', 'Compiled from the upload history of my projects on GitHub.', 'مُعدّة من سجل رفع مشاريعي على GitHub.', '根据我在 GitHub 上的项目上传记录整理。', 'GitHubへのアップロード履歴からまとめました。'],
  ['Jun 2023', 'Jun 2023', 'يونيو 2023', '2023 年 6 月', '2023年6月'],
  ['Sep 2024', 'Sep 2024', 'سبتمبر 2024', '2024 年 9 月', '2024年9月'],
  ['Jun – Jul 2025', 'Jun – Jul 2025', 'يونيو – يوليو 2025', '2025 年 6–7 月', '2025年6〜7月'],
  ['Nov – Des 2025', 'Nov – Dec 2025', 'نوفمبر – ديسمبر 2025', '2025 年 11–12 月', '2025年11〜12月'],
  ['Mei – Jun 2026', 'May – Jun 2026', 'مايو – يونيو 2026', '2026 年 5–6 月', '2026年5〜6月'],
  ['Jul 2026', 'Jul 2026', 'يوليو 2026', '2026 年 7 月', '2026年7月'],
  ['Nov – Des 2026', 'Nov – Dec 2026', 'نوفمبر – ديسمبر 2026', '2026 年 11–12 月', '2026年11〜12月'],
  ['Web pertama', 'First website', 'أول موقع', '第一个网页', '最初のウェブサイト'],
  ['Membuat dan mengunggah halaman profil portofolio pertama.', 'Built and published my first portfolio profile page.', 'أنشأت ونشرت أول صفحة تعريفية لأعمالي.', '制作并上传了第一个个人作品页面。', '初めてのポートフォリオページを作って公開。'],
  ['Mulai membuat game', 'Started making games', 'البدء بصنع الألعاب', '开始做游戏', 'ゲーム制作を開始'],
  ['Gunting Batu Kertas dan Menyusun Tower versi web.', 'Web versions of Rock Paper Scissors and Tower Stacker.', 'نسخ ويب من لعبة حجر ورقة مقص ولعبة بناء البرج.', '网页版的石头剪刀布和叠高楼。', 'じゃんけんとタワー積みのWeb版。'],
  ['Game bertema sawit dan puzzle', 'Palm oil and puzzle games', 'ألعاب عن نخيل الزيت وألغاز', '油棕主题与益智游戏', 'アブラヤシ題材とパズルのゲーム'],
  ['Pemanen Sawit, Kuis Sawit & Energi, Space Adventure, dan Catur Master.', 'Palm Harvester, Palm Oil & Energy Quiz, Space Adventure, and Chess Master.', 'حاصد النخيل، ومسابقة النخيل والطاقة، وSpace Adventure، وCatur Master.', '油棕采收、油棕与能源问答、Space Adventure 和 Catur Master。', 'アブラヤシ収穫ゲーム、油ヤシとエネルギーのクイズ、Space Adventure、Catur Master。'],
  ['Masuk ke IoT dan AI', 'Moving into IoT and AI', 'دخول عالم إنترنت الأشياء والذكاء الاصطناعي', '进入物联网和 AI', 'IoTとAIの世界へ'],
  ['Hand Tracker, sensor suhu dan dashboard ESP8266, Tile Explorer, serta Rimba Tycoon 3D.', 'Hand Tracker, ESP8266 temperature sensors and dashboard, Tile Explorer, and Rimba Tycoon 3D.', 'متتبع اليد، وحساسات حرارة ولوحة ESP8266، وTile Explorer، وRimba Tycoon 3D.', '手部追踪、ESP8266 温度传感器与面板、Tile Explorer 和 Rimba Tycoon 3D。', 'ハンドトラッカー、ESP8266の温度センサーとダッシュボード、Tile Explorer、Rimba Tycoon 3D。'],
  ['IoT yang terintegrasi', 'Integrated IoT', 'إنترنت أشياء متكامل', '一体化物联网', '統合型IoT'],
  ['Dashboard Tangkapan Ngengat dan Smart Sanyo Control, lengkap dengan aplikasi Android.', 'Moth Catch Dashboard and Smart Sanyo Control, each with an Android app.', 'لوحة صيد العث وSmart Sanyo Control، مع تطبيقات أندرويد.', '诱蛾监测面板和 Smart Sanyo Control，均配有安卓应用。', '蛾の捕獲ダッシュボードとSmart Sanyo Control、Androidアプリ付き。'],
  ['Aplikasi lapangan', 'Field applications', 'تطبيقات ميدانية', '田间应用', '現場向けアプリ'],
  ['Manajemen Panen Sawit, SafeRoute, deteksi kematangan TBS, dan buku SOP interaktif.', 'Palm Harvest Management, SafeRoute, fruit bunch ripeness detection, and an interactive SOP book.', 'إدارة حصاد النخيل، وSafeRoute، وكشف نضج عناقيد الثمار، ودليل إجراءات تفاعلي.', '油棕收获管理、SafeRoute、果串成熟度检测和互动操作规程手册。', '収穫管理、SafeRoute、果房の熟度判定、対話型の作業手順書。'],
  ['Rilis APK untuk pengguna', 'APK releases for users', 'إصدار تطبيقات للمستخدمين', '向用户发布 APK', 'ユーザー向けにAPKを公開'],
  ['SMART Sensus, Billiard Mabar, dan Sky Stacker dirilis dengan halaman unduh sendiri.', 'SMART Sensus, Billiard Mabar, and Sky Stacker released with their own download pages.', 'أُصدرت SMART Sensus وBilliard Mabar وSky Stacker بصفحات تنزيل خاصة بها.', 'SMART Sensus、Billiard Mabar 和 Sky Stacker 已发布，并有各自的下载页面。', 'SMART Sensus、Billiard Mabar、Sky Stackerを専用ダウンロードページ付きで公開。'],
  ['Di Luar Ngoding: Fotografi', 'Beyond Code: Photography', 'بعيدًا عن البرمجة: التصوير', '编程之外：摄影', 'コーディング以外：写真'],
  ['Matahari terbenam di Sumatera', 'Sunset in Sumatra', 'غروب الشمس في سومطرة', '苏门答腊的日落', 'スマトラの夕日'],
  ['Masjid di malam hari', 'A mosque at night', 'مسجد ليلًا', '夜晚的清真寺', '夜のモスク'],
  ['Tempat wisata di Sumatera', 'A tourist spot in Sumatra', 'معلم سياحي في سومطرة', '苏门答腊的景点', 'スマトラの観光地'],
  ['Senja di pantai', 'Dusk at the beach', 'الغسق على الشاطئ', '海滩黄昏', '浜辺の夕暮れ'],
  ['Suasana kota di malam hari', 'The city at night', 'المدينة ليلًا', '城市夜景', '夜の街'],
  ['Langit merah muda di pagi hari', 'A pink morning sky', 'سماء الصباح الوردية', '清晨的粉色天空', 'ピンク色の朝の空'],

  // contact
  ['Kirim Pesan', 'Send a Message', 'أرسل رسالة', '发送消息', 'メッセージを送る'],
  ['Lokasimu (opsional): terdeteksi otomatis, atau klik peta untuk memilih sendiri', 'Your location (optional): detected automatically, or click the map to choose', 'موقعك (اختياري): يُحدَّد تلقائيًا، أو اضغط على الخريطة لتختاره بنفسك', '你的位置（可选）：自动检测，或点击地图自行选择', '現在地（任意）：自動で検出されます。地図をクリックして選ぶこともできます'],
  ['Lokasi yang dipilih dikirim ke OpenStreetMap untuk mencari alamatnya.', 'The chosen location is sent to OpenStreetMap to look up its address.', 'يُرسل الموقع المختار إلى OpenStreetMap للبحث عن عنوانه.', '所选位置会发送到 OpenStreetMap 以查询地址。', '選択した場所は住所検索のためOpenStreetMapに送信されます。'],
  ['Gunakan lokasi saya', 'Use my location', 'استخدم موقعي', '使用我的位置', '現在地を使う'],
  ['Mencari lokasimu…', 'Finding your location…', 'جارٍ تحديد موقعك…', '正在定位…', '現在地を取得中…'],
  ['Izin lokasi ditolak atau tidak tersedia. Klik peta untuk memilih sendiri.', 'Location permission denied or unavailable. Click the map to choose yourself.', 'تم رفض إذن الموقع أو أنه غير متاح. اضغط على الخريطة لتختاره بنفسك.', '位置权限被拒绝或不可用。请点击地图自行选择。', '位置情報の許可がないか利用できません。地図をクリックして選んでください。'],
  ['Hapus lokasi', 'Remove location', 'إزالة الموقع', '移除位置', '位置情報を削除'],
  ['Mencari alamat…', 'Looking up the address…', 'جارٍ البحث عن العنوان…', '正在查询地址…', '住所を検索中…'],
  ['Alamat tidak ditemukan, hanya titik peta yang disertakan.', 'No address found, only the map point is included.', 'لم يُعثر على عنوان، ستُرفق نقطة الخريطة فقط.', '未找到地址，仅附上地图坐标。', '住所が見つからないため、地図の地点のみを添付します。'],
  ['Nama kamu', 'Your name', 'اسمك', '你的名字', 'お名前'],
  ['Mau ngobrol soal apa?', 'What would you like to talk about?', 'عمّ تريد أن نتحدث؟', '想聊什么？', 'ご相談の内容は？'],
  ['Website', 'Website', 'موقع ويب', '网站', 'ウェブサイト'],
  ['IoT', 'IoT', 'إنترنت الأشياء', '物联网', 'IoT'],
  ['Lainnya', 'Other', 'أخرى', '其他', 'その他'],
  ['Tulis pesanmu', 'Write your message', 'اكتب رسالتك', '写下你的留言', 'メッセージを入力'],
  ['Pratinjau pesan', 'Message preview', 'معاينة الرسالة', '消息预览', 'メッセージのプレビュー'],
  ['Kirim', 'Send', 'إرسال', '发送', '送信'],
  ['Halo Riyan, saya', 'Hello Riyan, I am', 'مرحبًا رِيان، أنا', '你好 Riyan，我是', 'こんにちはRiyanさん、私は'],
  ['Topik', 'Topic', 'الموضوع', '主题', '用件'],

  // project descriptions
  ['Catur 3D Android: 6 tingkat lawan komputer, mabar internet dan WiFi, jam catur, dan papan peringkat.', '3D chess for Android: 6 computer levels, online and Wi-Fi multiplayer, chess clock, and leaderboard.', 'شطرنج ثلاثي الأبعاد لأندرويد: 6 مستويات ضد الحاسوب، ولعب جماعي عبر الإنترنت وWi-Fi، وساعة شطرنج، ولوحة متصدرين.', '安卓 3D 国际象棋：6 档人机难度、互联网和 Wi-Fi 对战、棋钟和排行榜。', 'Android向け3Dチェス：CPU6段階、ネット・Wi-Fi対戦、対局時計、ランキング。'],
  ['Empat mode teka-teki matematika: Arcade Blitz, Logic Puzzle, Equation, dan Crossmath.', 'Four maths puzzle modes: Arcade Blitz, Logic Puzzle, Equation, and Crossmath.', 'أربعة أنماط من ألغاز الرياضيات: Arcade Blitz وLogic Puzzle وEquation وCrossmath.', '四种数学谜题模式：Arcade Blitz、Logic Puzzle、Equation 和 Crossmath。', '数学パズル4モード：Arcade Blitz、Logic Puzzle、Equation、Crossmath。'],
  ['Game mencocokkan ubin bertingkat dengan banyak level.', 'A layered tile-matching game with many levels.', 'لعبة مطابقة قطع متعددة الطبقات بمراحل كثيرة.', '多层消除配对游戏，关卡丰富。', '多数のレベルがある積層タイルのマッチングゲーム。'],
  ['Hindari hujan meteor dan bertahan selama mungkin di luar angkasa.', 'Dodge the meteor shower and survive in space as long as you can.', 'تفادَ وابل النيازك وابقَ في الفضاء أطول مدة ممكنة.', '躲避流星雨，在太空中尽可能久地生存。', '隕石群をよけて、宇宙でできるだけ長く生き残ろう。'],
  ['Tangkap tandan buah segar (TBS), hindari kelapa. Ada fakta seputar kelapa sawit.', 'Catch the fresh fruit bunches and dodge the coconuts, with facts about oil palm.', 'التقط عناقيد الثمار الطازجة وتجنّب جوز الهند، مع معلومات عن نخيل الزيت.', '接住新鲜果串、避开椰子，还附带油棕知识。', 'アブラヤシの果房をキャッチし、ココナッツを避けよう。豆知識付き。'],
  ['Kuis wawasan kelapa sawit dan energi terbarukan.', 'A quiz on oil palm and renewable energy.', 'مسابقة معلومات عن نخيل الزيت والطاقة المتجددة.', '油棕与可再生能源知识问答。', 'アブラヤシと再生可能エネルギーのクイズ。'],
  ['Game mencari pasangan gambar hewan darat, laut, dan udara.', 'Find matching pairs of land, sea, and air animals.', 'ابحث عن أزواج صور حيوانات البر والبحر والجو.', '寻找陆地、海洋和天空动物的配对图片。', '陸・海・空の動物の絵合わせゲーム。'],
  ['Kuis biologi interaktif tiga tingkat: dasar, sel & organ, genetika.', 'An interactive biology quiz with three levels: basics, cells & organs, genetics.', 'مسابقة أحياء تفاعلية بثلاثة مستويات: الأساسيات، والخلايا والأعضاء، والوراثة.', '三级互动生物问答：基础、细胞与器官、遗传学。', '基礎・細胞と器官・遺伝の3段階の生物クイズ。'],
  ['Suit klasik melawan komputer dengan efek suara.', 'Classic rock paper scissors against the computer, with sound effects.', 'لعبة حجر ورقة مقص الكلاسيكية ضد الحاسوب مع مؤثرات صوتية.', '经典石头剪刀布，对战电脑，带音效。', 'コンピューター相手の定番じゃんけん（効果音付き）。'],
  ['Susun lantai setinggi mungkin: 10 level, lawan komputer, dan peringkat online.', 'Stack floors as high as you can: 10 levels, a computer opponent, and online rankings.', 'ابنِ الطوابق لأعلى ما يمكن: 10 مراحل ومنافسة الحاسوب وترتيب عبر الإنترنت.', '尽可能把楼叠高：10 个关卡、人机对战和在线排行。', 'できるだけ高く積もう。全10レベル、CPU対戦、オンラインランキング。'],
  ['Billiard 8-ball & 9-ball: lawan komputer, 2 pemain 1 HP, Wi-Fi/hotspot, dan online.', '8-ball and 9-ball billiards: versus computer, two players on one phone, Wi-Fi/hotspot, and online.', 'بلياردو 8 و9 كرات: ضد الحاسوب، أو لاعبان على هاتف واحد، أو عبر Wi-Fi ونقطة الاتصال، أو عبر الإنترنت.', '八球和九球台球：人机对战、单机双人、Wi-Fi/热点和在线对战。', '8ボール・9ボールのビリヤード：CPU戦、1台で2人、Wi-Fi/テザリング、オンライン対戦。'],
  ['Game papan ala monopoli bertema Nusantara.', 'A property board game themed around the Indonesian archipelago.', 'لعبة لوحية عقارية بطابع الأرخبيل الإندونيسي.', '以印尼群岛为主题的大富翁类棋盘游戏。', 'インドネシア群島を舞台にした資産ボードゲーム。'],
  ['Rotasi panen, produksi vs target, dan pantauan restan TPH untuk mandor hingga manajer kebun.', 'Harvest rotation, production against target, and uncollected fruit tracking, from foreman to estate manager.', 'دورة الحصاد، والإنتاج مقابل المستهدف، ومتابعة الثمار المتأخرة، من المشرف إلى مدير المزرعة.', '收获轮次、产量与目标对比、滞留果实监控，覆盖工头到园区经理。', '収穫ローテーション、目標対生産、滞留果房の監視。現場監督から農園マネージャーまで。'],
  ['Aplikasi sensus kebun dengan peta TPH dari GPS, jalur sensus, dan tren data.', 'An estate census app with a GPS collection-point map, census routes, and data trends.', 'تطبيق لإحصاء المزارع مع خريطة نقاط التجميع بنظام GPS ومسارات الإحصاء واتجاهات البيانات.', '园区普查应用：GPS 集果点地图、普查路线和数据趋势。', 'GPSの集荷場地図、調査ルート、データ傾向を備えた農園調査アプリ。'],
  ['Buku SOP interaktif kebun kelapa sawit dengan kuis dan progres tersimpan.', 'An interactive oil palm SOP book with quizzes and saved progress.', 'دليل إجراءات تفاعلي لمزارع نخيل الزيت مع اختبارات وحفظ للتقدم.', '油棕园互动操作规程手册，带测验并保存进度。', 'クイズと進捗保存のあるアブラヤシ農園の対話型作業手順書。'],
  ['Aplikasi Android penilai kematangan tandan sawit dari foto: deteksi langsung di HP, riwayat, dan statistik.', 'An Android app that grades oil palm fruit ripeness from a photo: on-device detection, history and statistics.', 'تطبيق أندرويد يقيّم نضج عذوق نخيل الزيت من صورة: كشف على الهاتف مباشرة وسجل وإحصاءات.', '通过照片评估油棕果串成熟度的 Android 应用：手机端直接检测、历史记录与统计。', '写真からアブラヤシ果房の熟度を判定する Android アプリ：端末上で検出し、履歴と統計も表示。'],
  ['Keamanan pribadi: peta zona rawan, rute pejalan kaki yang menghindarinya, dan tombol panik SMS.', 'Personal safety: a map of risk zones, walking routes that avoid them, and an SMS panic button.', 'للأمان الشخصي: خريطة المناطق الخطرة، ومسارات مشي تتجنبها، وزر استغاثة برسالة SMS.', '人身安全应用：风险区域地图、避开风险的步行路线和短信求救按钮。', '身の安全のために：危険エリア地図、回避する徒歩ルート、SMS緊急ボタン。'],
  ['Shortcut HP untuk merekap foto kegiatan.', 'A phone shortcut for compiling activity photos.', 'اختصار في الهاتف لتجميع صور الأنشطة.', '用于汇总活动照片的手机快捷工具。', '活動写真をまとめるスマホ用ショートカット。'],
  ['Ubah gambar ke Word/Excel, gabung PDF, dan alat PPT.', 'Turn images into Word/Excel, merge PDFs, and handle PowerPoint files.', 'تحويل الصور إلى Word/Excel، ودمج ملفات PDF، وأدوات PowerPoint.', '图片转 Word/Excel、合并 PDF 和 PPT 工具。', '画像をWord/Excelに変換、PDF結合、PPTツール。'],
  ['Hitung jari lewat kamera secara real-time. Butuh izin kamera.', 'Counts fingers through the camera in real time. Camera permission required.', 'يعدّ الأصابع عبر الكاميرا في الوقت الفعلي. يتطلب إذن الكاميرا.', '通过摄像头实时数手指。需要摄像头权限。', 'カメラで指の本数をリアルタイムに数えます。カメラの許可が必要です。'],
  ['Monitoring real-time light trap penangkap ngengat: sensor IR, lampu UV, relay terjadwal, dan baterai.', 'Real-time monitoring of a moth light trap: IR sensor, UV lamp, scheduled relay, and battery.', 'مراقبة لحظية لمصيدة العث الضوئية: حساس IR، ومصباح UV، ومرحّل مجدول، والبطارية.', '实时监控诱蛾灯：红外传感器、紫外灯、定时继电器和电池。', '蛾のライトトラップをリアルタイム監視：赤外線センサー、UVランプ、タイマーリレー、バッテリー。'],
  ['Monitoring level tandon dan kontrol otomatis pompa air dari web atau aplikasi Android.', 'Tank level monitoring and automatic water pump control from the web or an Android app.', 'مراقبة مستوى الخزان والتحكم التلقائي بمضخة الماء من الويب أو تطبيق أندرويد.', '通过网页或安卓应用监测水塔水位并自动控制水泵。', 'WebやAndroidアプリからタンク水位の監視とポンプの自動制御。'],
  ['Sensor laser pintu dengan notifikasi Telegram dan kendali kipas jarak jauh.', 'A laser door sensor with Telegram alerts and remote fan control.', 'حساس ليزر للباب مع تنبيهات تيليغرام وتحكم بالمروحة عن بعد.', '激光门禁传感器，带 Telegram 通知和风扇远程控制。', 'Telegram通知とファン遠隔操作付きのドア用レーザーセンサー。'],
  ['Satu aplikasi untuk memantau dan mengendalikan perangkat ESP8266 serta alat Bluetooth, dikunci PIN.', 'One PIN-locked app to monitor and control ESP8266 devices and Bluetooth gadgets.', 'تطبيق واحد مقفل برقم سري لمراقبة أجهزة ESP8266 وأجهزة البلوتوث والتحكم بها.', '一个带 PIN 锁的应用，监控 ESP8266 设备和蓝牙设备。', 'ESP8266機器とBluetooth機器をまとめて監視・操作する、PINロック付きアプリ。'],
  ['Perekam data sensor yang menyimpan lokal dan mengirim lewat HTTPS.', 'A sensor data logger that stores locally and uploads over HTTPS.', 'مسجّل بيانات حساسات يحفظ محليًا ويرسل عبر HTTPS.', '本地保存并通过 HTTPS 上传的传感器数据记录器。', 'ローカル保存し、HTTPSで送信するセンサーデータロガー。'],
  ['Pemantau suhu kulkas mini lewat MQTT dengan dukungan banyak jaringan Wi-Fi.', 'A mini fridge temperature monitor over MQTT with support for multiple Wi-Fi networks.', 'مراقب حرارة الثلاجة الصغيرة عبر MQTT مع دعم عدة شبكات Wi-Fi.', '通过 MQTT 监测迷你冰箱温度，支持多个 Wi-Fi 网络。', 'MQTTでミニ冷蔵庫の温度を監視。複数のWi-Fiに対応。'],
  ['Mobil mainan yang dikendalikan dari halaman web lewat Wi-Fi.', 'A toy car driven from a web page over Wi-Fi.', 'سيارة لعبة تُقاد من صفحة ويب عبر Wi-Fi.', '通过 Wi-Fi 用网页操控的玩具车。', 'Wi-Fi経由でウェブページから操作するおもちゃの車。'],

  // stepper cara pasang APK
  ['Unduh', 'Download', 'التنزيل', '下载', 'ダウンロード'],
  ['Tekan Unduh APK. File diambil dari rilis resmi di GitHub.', 'Tap Download APK. The file comes from the official release on GitHub.', 'اضغط على تنزيل APK. الملف يأتي من الإصدار الرسمي على GitHub.', '点击下载 APK。文件来自 GitHub 上的官方发布。', '「APKをダウンロード」をタップします。ファイルはGitHubの公式リリースから取得します。'],
  ['Izinkan sumber tak dikenal', 'Allow unknown sources', 'السماح بالمصادر غير المعروفة', '允许未知来源', '提供元不明のアプリを許可'],
  ['Bila diminta, aktifkan izin pasang dari sumber ini di setelan HP.', 'If asked, allow installs from this source in your phone settings.', 'إذا طُلب منك، فعّل إذن التثبيت من هذا المصدر في إعدادات الهاتف.', '如有提示，请在手机设置中允许从此来源安装。', '求められた場合は、端末の設定でこの提供元からのインストールを許可します。'],
  ['Pasang', 'Install', 'التثبيت', '安装', 'インストール'],
  ['Buka file APK yang terunduh, lalu pasang. Selesai.', 'Open the downloaded APK and install it. Done.', 'افتح ملف APK الذي نزّلته ثم ثبّته. انتهى.', '打开下载的 APK 并安装，即可完成。', 'ダウンロードしたAPKを開いてインストールすれば完了です。'],

  // rilis terbaru: rak, urutan, tab changelog
  ['Rilis Terbaru', 'Latest release', 'أحدث إصدار', '最新发布', '新しいリリース順'],
  ['Ringkasan', 'Summary', 'ملخص', '概要', '概要'],
  ['Changelog', 'Changelog', 'سجل التغييرات', '更新日志', '変更履歴'],
  ['unduhan', 'downloads', 'تنزيل', '次下载', '回ダウンロード'],
  ['Catatan rilis belum tersedia.', 'No release notes yet.', 'لا توجد ملاحظات إصدار بعد.', '暂无发布说明。', 'リリースノートはまだありません。'],

  // scan APK di HP
  ['Scan di HP', 'Scan with phone', 'امسح بالهاتف', '手机扫码下载', 'スマホで読み取る'],
  ['Salin link APK', 'Copy APK link', 'نسخ رابط APK', '复制 APK 链接', 'APKのリンクをコピー'],

  // laporan bug / saran
  ['Laporkan Bug / Saran', 'Report a bug / suggestion', 'أبلغ عن خطأ / اقتراح', '报告问题 / 建议', '不具合・要望を報告'],
  ['Laporan Bug / Saran', 'Bug report / suggestion', 'بلاغ خطأ / اقتراح', '问题报告 / 建议', '不具合報告・要望'],
  ['Laporan untuk', 'Report for', 'بلاغ بخصوص', '反馈项目', '対象'],
  ['Bug atau saran saya', 'My bug or suggestion', 'الخطأ أو اقتراحي', '我遇到的问题或建议', '不具合または要望'],
  ['HP / browser yang dipakai', 'Phone / browser used', 'الهاتف / المتصفح المستخدم', '使用的手机 / 浏览器', '使用している端末・ブラウザ'],

  // favorit
  ['Tersimpan', 'Saved', 'محفوظ', '已收藏', '保存済み'],
  ['Ditambahkan ke favorit', 'Added to favorites', 'أُضيف إلى المفضلة', '已加入收藏', 'お気に入りに追加しました'],
  ['Dihapus dari favorit', 'Removed from favorites', 'أُزيل من المفضلة', '已从收藏移除', 'お気に入りから削除しました'],

  // spotlight
  ['Main', 'Play', 'العب', '开玩', 'プレイ'],

  // updates
  ['2 Kolom', '2 columns', 'عمودان', '两列', '2列'],

  // changelog
  ['Catatan Rilis', 'Release notes', 'ملاحظات الإصدار', '发布说明', 'リリースノート'],

  // stats
  ['Statistik Etalase', 'Storefront statistics', 'إحصاءات المعرض', '展示统计', 'ショーケース統計'],
  ['Unduhan rilis terbaru', 'Downloads of the latest releases', 'تنزيلات أحدث الإصدارات', '最新版本下载量', '最新版のダウンロード数'],
  ['Rata-rata ukuran APK', 'Average APK size', 'متوسط حجم APK', 'APK 平均大小', 'APKの平均サイズ'],
  ['Per kategori', 'By category', 'حسب الفئة', '按类别', 'カテゴリ別'],
  ['Terakhir diperbarui', 'Last updated', 'آخر تحديث', '最近更新', '最終更新'],


  // badges
  ['Baru', 'New', 'جديد', '新', '新着'],
  ['Selengkapnya', 'Read more', 'اقرأ المزيد', '展开', 'もっと見る'],
  ['Baru!', 'New!', 'جديد!', '新品！', '新着！'],
  ['Hai!', 'Hi!', 'مرحبًا!', '嗨！', 'やあ！'],
  ['Ayo main!', 'Let\'s play!', 'هيا نلعب!', '来玩吧！', '遊ぼう！'],
  ['Kenalan, yuk!', 'Meet me!', 'لنتعارف!', '认识一下！', 'よろしくね！'],
  ['Ini ceritaku!', 'My story!', 'هذه قصتي!', '我的故事！', '私の物語！'],
  ['Kirim pesan!', 'Say hello!', 'أرسل رسالة!', '给我留言！', 'メッセージしてね！'],
  ['Populer', 'Popular', 'شائع', '热门', '人気'],
  ['Konsep', 'Concept', 'فكرة', '概念', 'コンセプト'],
  ['Alpha', 'Alpha', 'ألفا', 'Alpha', 'アルファ'],
  ['Beta', 'Beta', 'بيتا', 'Beta', 'ベータ'],

  // charts
  ['Peringkat unduhan APK', 'APK download ranking', 'ترتيب تنزيلات APK', 'APK 下载排行', 'APKダウンロード順位'],
  ['Cakupan: rilis terbaru', 'Scope: latest releases', 'النطاق: أحدث الإصدارات', '范围：最新版本', '対象：最新リリース'],
  ['Rilis per bulan', 'Releases per month', 'الإصدارات شهريًا', '每月发布数', '月ごとのリリース'],
  ['Cakupan: maks. 5 rilis terakhir per project', 'Scope: at most the last 5 releases per project', 'النطاق: آخر 5 إصدارات كحد أقصى لكل مشروع', '范围：每个项目最多最近 5 个版本', '対象：プロジェクトごとに直近最大5件'],
  ['Data rilis disinkronkan', 'Release data synced', 'تمت مزامنة بيانات الإصدارات', '版本数据同步于', 'リリースデータの同期'],

  // favorites shortcut and summary

  //   // donation
  ['Dukung pengembangan game', 'Support game development', 'ادعم تطوير الألعاب', '支持游戏开发', 'ゲーム開発を応援'],
  ['Suka gamenya? Traktir kopi biar saya terus membuat level dan game baru.', 'Enjoying the games? Buy me a coffee so I can keep making new levels and games.', 'هل أعجبتك الألعاب؟ ادعني على قهوة لأواصل صنع مراحل وألعاب جديدة.', '喜欢这些游戏吗？请我喝杯咖啡，让我继续制作新关卡和新游戏。', 'ゲームを気に入りましたか？コーヒーをおごって、新しいステージやゲーム作りを応援してください。'],
  ['Pindai pakai HP', 'Scan with your phone', 'امسح بهاتفك', '用手机扫描', 'スマホで読み取る'],

  // donation button
  ['Dukung', 'Support', 'ادعم', '支持', '応援'],

  // web version next to the app
  ['Main di Web', 'Play on the web', 'العب على الويب', '网页版游玩', 'ウェブで遊ぶ'],
  ['Disarankan main di aplikasi: lebih lancar.', 'We recommend the app: it runs more smoothly.', 'ننصح باللعب في التطبيق: أداؤه أكثر سلاسة.', '推荐使用应用游玩：运行更流畅。', 'アプリでのプレイがおすすめです。より滑らかに動きます。'],

  // visits
  ['Kunjungan web', 'Site visits', 'زيارات الموقع', '网站访问量', 'サイト訪問数'],
  ['Total', 'Total', 'الإجمالي', '总计', '合計'],
  ['Hari ini', 'Today', 'اليوم', '今天', '今日'],
  ['7 hari terakhir', 'Last 7 days', 'آخر 7 أيام', '最近 7 天', '過去7日間'],
  ['Diperbarui paling lambat 4 jam sekali.', 'Updated at least every 4 hours.', 'يُحدَّث كل 4 ساعات على الأكثر.', '最迟每 4 小时更新一次。', '遅くとも4時間ごとに更新されます。'],
  ['Data kunjungan belum tersedia.', 'Visit data is not available yet.', 'بيانات الزيارات غير متاحة بعد.', '暂无访问数据。', '訪問データはまだありません。'],
  ['Perangkat ini tidak lagi dihitung.', 'This device is no longer counted.', 'لم يعد هذا الجهاز يُحتسب.', '此设备不再计入统计。', 'この端末はカウントされなくなりました。'],

  // gallery and unfinished work
  ['Galeri Karya', 'Work gallery', 'معرض الأعمال', '作品展', '作品ギャラリー'],
  ['Sudah jadi', 'Finished', 'مكتملة', '已完成', '完成済み'],
  ['Terakhir dikerjakan', 'Last worked on', 'آخر عمل عليه', '最近开发于', '最終作業日'],
  ['Game pesta tebak mata-mata untuk 3 sampai 12 pemain: satu HP, WiFi, atau online.', 'A party game of finding the spy for 3 to 12 players: one phone, WiFi, or online.', 'لعبة جماعية لكشف الجاسوس من 3 إلى 12 لاعبًا: على هاتف واحد أو عبر الواي فاي أو الإنترنت.', '3 到 12 人的猜卧底派对游戏：单机传手机、WiFi 或在线。', '3〜12人で遊ぶスパイ当てパーティーゲーム。1台のスマホ、WiFi、オンラインに対応。'],
];

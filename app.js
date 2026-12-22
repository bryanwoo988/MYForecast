/* =====================================================================
   MYForecast (repository renamed from CompareCast in v3.49.0)
   Data: Open-Meteo forecast, geocoding and ERA5 archive APIs (CORS-enabled)
   ===================================================================== */
'use strict';

/* ---------- 1. Models (Open-Meteo model ids) ---------- */
/* Shown in About, and kept equal to sw.js's VERSION by tests/version.test.js.
   The old hardcoded "2.0" never moved, so the one place a user looks to check
   whether an update landed was the one place that could not tell them. */
const APP_VERSION = '3.57.0';

/* What changed, per release.

   Newest first. tests/releases.test.js fails the build if APP_VERSION has no
   entry here or the order slips, so a release cannot quietly ship without
   telling the user what it did. */
const RELEASES = [
  {v:'3.57.0', date:'2026-12-23', time:'00:05',
   zh:['底部导航栏换成浮动的圆角毛玻璃样式，选中的页面用柔和的底色标出。',
       '地图页的地图现在延伸到导航栏后面，看到的地图更多。'],
   en:['The bottom navigation is now a floating, rounded frosted-glass bar, with the open page marked by a soft fill.',
       'On the map page the map now runs on behind the bar, so you see more of it.'],
   ms:['Navigasi bawah kini bar terapung bersudut bulat seperti kaca kabur, dan halaman yang dibuka ditanda dengan warna lembut.',
       'Di halaman peta, peta kini bersambung di belakang bar, jadi lebih banyak peta kelihatan.']},
  {v:'3.56.0', date:'2026-12-13', time:'16:50',
   zh:['“现在”有没有下雨、雨多大，现在默认只看你那一点的雷达，不再取周围约 5 公里内最大的雨，免得把旁边的大雨算到你头上。',
       '设定里新增“雷达范围”：用滑杆从“只看这一点”调到 10 公里，每格 1 公里。范围越大越早看到附近的雨，但也可能把不在你这里的雨算进来。卡片、地点页和下一小时降雨都用这个设定。',
       '设定里新增“天空动画”：完整、省电（天空画得清晰度低一点）、关闭（只显示一张静止的图）。'],
   en:['Whether it is raining now, and how hard, now reads the radar at your spot only by default, instead of the heaviest rain within about 5 km, so heavy rain next door is no longer put on you.',
       'New “Radar range” in Settings: a slider from “This spot” up to 10 km, in 1 km steps. A bigger range spots nearby rain sooner but can count rain that isn’t at your spot. The cards, the place page and the next hour all use it.',
       'New “Sky animation” in Settings: Full, Battery saver (the sky drawn at a lower resolution) or Off (a still picture).'],
   ms:['Sama ada hujan sekarang, dan selebat mana, kini membaca radar di titik anda sahaja secara lalai, bukan hujan paling lebat dalam lingkungan kira-kira 5 km, jadi hujan lebat di sebelah tidak lagi dikira di tempat anda.',
       '“Julat radar” baharu dalam Tetapan: peluncur dari “Titik ini” hingga 10 km, setiap langkah 1 km. Julat lebih besar nampak hujan berdekatan lebih awal tetapi boleh mengira hujan yang tiada di tempat anda. Kad, halaman tempat dan sejam akan datang semuanya menggunakannya.',
       '“Animasi langit” baharu dalam Tetapan: Penuh, Jimat bateri (langit dilukis pada resolusi lebih rendah) atau Tutup (gambar pegun).']},
  {v:'3.55.4', date:'2026-12-13', time:'16:45',
   zh:['原来写“实时 · 雷达”的标签，现在写雷达图的时间，例如“雷达 16:20”。气象局的雷达图大约晚十几到二十几分钟才发布，写“实时”会让人以为是现在这一刻。',
       '地点页上方和首页卡片的雨势，现在跟“下一小时降雨”用同一套说法：小雨、中雨、大雨、暴雨。以前雷达看到最大一级时，上方写“大雨”，下面却写“暴雨”。'],
   en:['The “Live · Radar” label now shows the time of the radar image instead, for example “Radar 16:20”. MetMalaysia publishes each radar image some ten to twenty-odd minutes late, so “live” suggested this very moment.',
       'The rain at the top of the place page and on the home cards now uses the same words as the next-hour card: light, moderate, heavy and extreme rain. Before, at the radar’s top level the top said “Heavy rain” while the card below said “Extreme rain”.'],
   ms:['Label “Langsung · Radar” kini menunjukkan masa imej radar, contohnya “Radar 16:20”. MetMalaysia menerbitkan setiap imej radar kira-kira sepuluh hingga dua puluh lebih minit lewat, jadi “langsung” memberi gambaran masa sekarang.',
       'Hujan di bahagian atas halaman tempat dan pada kad utama kini menggunakan perkataan yang sama dengan kad hujan sejam akan datang: hujan ringan, sederhana, lebat dan sangat lebat. Sebelum ini, pada tahap tertinggi radar, bahagian atas menulis “Hujan lebat” manakala kad di bawah menulis “Hujan sangat lebat”.']},
  {v:'3.55.3', date:'2026-12-13', time:'16:27',
   zh:['更快、更省电：用 Best Match 的地点卡片，每张只向天气服务器发一个请求，以前是两个，所以打开 app 时的请求少了一半。',
       '首页卡片的天气数字更新时，背景的云和雨会接着动，不再整片重新开始；卡片内容没变时（例如雷达到了但天气一样），卡片完全不重画。',
       '设置里的全屏页面（提醒、版面、设置页）打开时，后面看不见的卡片动画会暂停，关掉后再继续。',
       '地点页往下滑时少做一次版面计算，滑动更顺。'],
   en:['Faster and lighter on battery: a place card using Best Match now makes one request to the weather service instead of two, so opening the app sends half as many.',
       'When a card’s figures update, its moving clouds and rain carry on instead of starting over; a card whose content has not changed (the radar arriving with the same weather, say) is not redrawn at all.',
       'The card animations pause while a full-screen page from Settings (reminders, layout, a settings page) covers them, and carry on when it closes.',
       'Scrolling a place page does one less layout pass per step, so it scrolls more smoothly.'],
   ms:['Lebih pantas dan jimat bateri: kad tempat yang menggunakan Best Match kini membuat satu permintaan kepada perkhidmatan cuaca, bukan dua, jadi membuka aplikasi menghantar separuh permintaan.',
       'Apabila angka kad dikemas kini, awan dan hujan yang bergerak terus bergerak, tidak bermula semula; kad yang kandungannya tidak berubah (contohnya radar tiba dengan cuaca yang sama) tidak dilukis semula langsung.',
       'Animasi kad berhenti seketika semasa halaman skrin penuh dari Tetapan (peringatan, susun atur, halaman tetapan) menutupnya, dan bersambung apabila ditutup.',
       'Menatal halaman tempat membuat satu kiraan susun atur kurang setiap langkah, jadi tatalan lebih lancar.']},
  {v:'3.55.2', date:'2026-12-13', time:'15:57',
   zh:['首页卡片上的“实时 · 雷达”标签移到右上角天气图标下面。雷达只决定图标和背景动画；“几点可能下雨”那句是模型预报，原来标签放在那句下面，看起来像那句也来自雷达。'],
   en:['On the home cards, the “Live · Radar” label now sits under the weather icon at the top right. Radar decides only the icon and the moving sky; the “Rain possible from…” line is the model’s forecast, and the label under it made it look as if that line came from radar.'],
   ms:['Pada kad skrin utama, label “Langsung · Radar” kini di bawah ikon cuaca di kanan atas. Radar hanya menentukan ikon dan langit bergerak; ayat “Mungkin hujan dari…” ialah ramalan model, dan label di bawahnya membuat ayat itu nampak seperti dari radar.']},
  {v:'3.55.1', date:'2026-12-13', time:'15:55',
   zh:['修正：在 iPhone 主屏幕上的 app 里往下滑，底部导航栏有时会跑到屏幕中间，要切出去再回来才恢复。这是 iPhone 系统（WebKit）已知的问题，不是 app 移动了导航栏；现在每次滑动停下或回到 app 时，app 会检查导航栏是不是贴在屏幕底部，不对就马上把它放回去。'],
   en:['Fixed: in the iPhone home-screen app, the bottom tab bar could jump to the middle of the screen after scrolling and stay there until you switched away and back. This is a known iPhone (WebKit) problem, not the app moving the bar. Now, each time scrolling stops or you come back to the app, it checks that the bar sits at the bottom of the screen and puts it back if not.'],
   ms:['Dibaiki: dalam aplikasi skrin utama iPhone, bar tab bawah kadang-kadang melompat ke tengah skrin selepas menatal dan kekal di situ sehingga anda keluar dan kembali. Ini masalah iPhone (WebKit) yang diketahui, bukan aplikasi yang mengalihkan bar. Kini, setiap kali tatalan berhenti atau anda kembali ke aplikasi, ia menyemak bar berada di bawah skrin dan meletakkannya semula jika tidak.']},
  {v:'3.55.0', date:'2026-12-13', time:'15:48',
   zh:['在马来西亚气象局雷达范围内，地点页上方的天气、首页卡片和地图上的图标，现在以雷达看到的“现在”为准：雷达没看到雨，就不再显示毛毛雨或下雨，改用云量显示晴、少云、多云或阴天；雷达看到雨，就按雨的大小显示小雨、中雨或大雨。不管选哪个预报模型都一样，旁边会标“实时 · 雷达”；温度和预报还是用你选的模型。雷达范围外，或雷达还没载入时，照旧用预报模型，也不会显示这个标签。雷达可能漏掉很小的毛毛雨，最新雷达图大约有二三十分钟的延迟。',
       '地点页的一句话摘要上面多了一个小标签，写这句话说的是哪一天，加上那天的天气图标，例如“今天 · 12月13日”。摘要直接写几点到几点可能下雨，例如“15:00–17:00 可能下雨，最高 100%”，不再只写“下午有雨”。',
       '修正：大雨只剩最后一小时时，摘要会错写成“零星阵雨”。今天雨停后写“今天接下来降雨机率低”；热天时写的是接下来还会到的最高温，不再是中午已经过去的最高温。'],
   en:['Inside the MetMalaysia radar, the weather at the top of the place page, the home cards and the map pins now follow what the radar sees now. When the radar sees no rain they no longer show drizzle or rain, and show clear, partly cloudy, mostly cloudy or overcast from the cloud cover instead; when it sees rain they show light, moderate or heavy rain by its level. This holds whichever forecast model is chosen, marked “Live · Radar”; the temperature and forecasts still come from your model. Outside the radar, or before it loads, the forecast model is used as before and the label is not shown. The radar can miss the lightest drizzle, and its newest image is about twenty to thirty minutes old.',
       'The one-line summary on the place page now has a small label above it saying which day it is about, with that day’s weather icon, such as “Today · 13 Dec”. The line gives the hours it may rain, such as “Rain possible 15:00–17:00, up to 100%”, instead of only “Rain in the afternoon”.',
       'Fixed: heavy rain in its last hour was called “scattered showers”. After today’s rain it now says “Low chance of rain for the rest of today”, and on a hot day it gives the highest temperature still to come, not one from earlier in the day.'],
   ms:['Di dalam liputan radar MetMalaysia, cuaca di bahagian atas halaman tempat, kad di senarai utama dan ikon pada peta kini mengikut apa yang radar nampak sekarang. Jika radar tidak nampak hujan, ia tidak lagi menunjukkan gerimis atau hujan, sebaliknya cerah, sebahagian berawan, banyak berawan atau mendung mengikut litupan awan; jika radar nampak hujan, ia menunjukkan hujan ringan, sederhana atau lebat mengikut tahapnya. Ini sama walau model ramalan mana yang dipilih, ditandakan “Langsung · Radar”; suhu dan ramalan masih daripada model anda. Di luar liputan radar, atau sebelum radar dimuatkan, model ramalan digunakan seperti biasa dan label itu tidak ditunjukkan. Radar mungkin terlepas gerimis yang sangat ringan, dan imej terbarunya lewat kira-kira dua puluh hingga tiga puluh minit.',
       'Ringkasan satu baris di halaman tempat kini ada label kecil di atasnya yang menyebut hari mana, bersama ikon cuaca hari itu, contohnya “Hari ini · 13 Dis”. Baris itu menyebut jam yang mungkin hujan, contohnya “Mungkin hujan 15:00–17:00, sehingga 100%”, bukan sekadar “Hujan petang”.',
       'Dibaiki: hujan lebat pada jam terakhirnya disebut “hujan renyai”. Selepas hujan hari ini ia kini menyebut “Kebarangkalian hujan rendah untuk baki hari ini”, dan pada hari panas ia memberi suhu tertinggi yang masih akan datang, bukan suhu yang sudah berlalu.']},
  {v:'3.54.0', date:'2026-12-13', time:'13:55',
   zh:['首页的地点卡片也有和地点页一样的天空动画：晴天有阳光和光束，多云有飘动的云，下雨有雨丝，雷雨会闪电，夜晚有星星，雾和雪也一样。卡片的底色也跟地点页一样，阴天和下雨是灰色。',
       '只有画面上看得到的卡片才会动，打开地点页、切到地图、拖动卡片或 App 在后台时都会停下，开了“减少动态效果”就不动，地点再多也不会拖慢手机。'],
   en:['The place cards on the home list now have the same moving sky as the place page: sunlight and rays on a clear day, drifting clouds, falling rain, lightning in a storm, stars at night, and fog and snow too. Each card also takes its place page’s sky colour, so overcast and rain are grey.',
       'Only the cards on screen move, and they stop while a place page is open, on the map tab, while you drag a card, when the app is in the background, or with Reduce Motion on, so many places do not slow the phone down.'],
   ms:['Kad tempat di senarai utama kini mempunyai langit bergerak yang sama seperti halaman tempat: cahaya matahari dan sinarnya pada hari cerah, awan yang berarak, hujan turun, kilat semasa ribut, bintang pada waktu malam, serta kabus dan salji. Setiap kad juga mengikut warna langit halaman tempatnya, jadi mendung dan hujan berwarna kelabu.',
       'Hanya kad yang kelihatan di skrin akan bergerak, dan ia berhenti semasa halaman tempat dibuka, di tab peta, semasa anda mengheret kad, ketika aplikasi di latar belakang, atau apabila Kurangkan Gerakan dihidupkan, jadi banyak tempat tidak memperlahankan telefon.']},
  {v:'3.53.1', date:'2026-12-13', time:'13:47',
   zh:['晴天时，地点页背后的阳光更强了：右上角的太阳有白亮的光心，暖光照亮整片天空上方，光束更宽更亮，会慢慢转动和明暗变化，还加了淡淡的镜头光晕。晴天的蓝色也调深了一点，让阳光更显眼。',
       '大致晴朗时，天上的云调淡了，不会盖住阳光。'],
   en:['On a sunny day the sunlight behind the place page is much stronger: the sun at the top right has a bright white core, a warm glow lights the top of the sky, and the rays are wider and brighter, turning slowly as they brighten and fade, with a faint lens flare. The clear-sky blue is a little deeper so the light stands out.',
       'On a mostly clear day the clouds are fainter, so they no longer dull the sunlight.'],
   ms:['Pada hari cerah, cahaya matahari di belakang halaman tempat kini jauh lebih terang: matahari di kanan atas mempunyai teras putih yang terang, cahaya hangat menerangi bahagian atas langit, dan sinarnya lebih lebar dan terang, berpusing perlahan sambil terang dan malap, dengan silauan kanta yang samar. Biru langit cerah dibuat sedikit lebih gelap supaya cahaya lebih menonjol.',
       'Pada hari kebanyakannya cerah, awan dibuat lebih samar supaya tidak lagi menutup cahaya matahari.']},
  {v:'3.53.0', date:'2026-12-13', time:'12:49',
   zh:['两部手机几乎同时改地点或设定时，两边的改动都会留在 Google 帐号里。以前后同步的那部可能把另一部刚加的地点盖掉。',
       '如果浏览器自己换了推送订阅，App 会马上把新的交给提醒服务器，不用等你下次打开 App。目前只有 Android 的 Chrome 这类浏览器会这样做，iPhone 还不支持。'],
   en:['When two phones change places or settings at almost the same moment, both changes now stay in your Google account. Before, the phone that synced second could overwrite a place the other had just added.',
       'If the browser replaces this phone’s push subscription by itself, the app now sends the new one to the reminder server straight away instead of waiting until you next open the app. Browsers such as Chrome on Android do this; iPhone does not support it yet.'],
   ms:['Apabila dua telefon menukar tempat atau tetapan hampir serentak, kedua-dua perubahan kini kekal dalam akaun Google anda. Sebelum ini, telefon yang menyegerak kemudian boleh menimpa tempat yang baru ditambah oleh telefon lain.',
       'Jika pelayar menukar langganan pemberitahuan telefon ini dengan sendirinya, aplikasi kini terus menghantar yang baharu kepada pelayan peringatan tanpa menunggu anda membuka aplikasi lagi. Pelayar seperti Chrome di Android berbuat begini; iPhone belum menyokongnya.']},
  {v:'3.52.3', date:'2026-12-13', time:'10:42',
   zh:['“使用说明与关于”里的版本时间，现在和设置里的版本卡片一样，用马来西亚时间的发布时间，两边不会再差几分钟或差几个小时。',
       '在一个地点开着的时候点了提醒，或从已关掉的页面打开地点，按返回不会再要多按一次。更新后重新打开 App 也一样。',
       '“添加地点”用 GPS 读取位置时关掉这一页，GPS 会马上停，不会在后面继续跑。',
       '欢迎页往下滑，不会再拉出主画面的下拉更新。'],
   en:['The version time in Help & about now matches the version card in Settings: the release time in Malaysian time, so the two no longer differ by minutes or hours.',
       'Opening a place from a tapped reminder while another place is showing, or from a page already closed, no longer needs an extra Back. The same after the app reopens on an update.',
       'Closing Add Location while it is reading your position now stops the GPS straight away instead of leaving it running.',
       'Swiping down on the welcome page no longer pulls the main screen’s refresh.'],
   ms:['Masa versi dalam Panduan & perihal kini sama dengan kad versi dalam Tetapan: masa keluaran dalam waktu Malaysia, jadi kedua-duanya tidak lagi berbeza beberapa minit atau jam.',
       'Membuka tempat dari peringatan yang diketik semasa tempat lain dipaparkan, atau dari halaman yang sudah ditutup, tidak lagi memerlukan satu Kembali tambahan. Begitu juga selepas aplikasi dibuka semula kerana kemas kini.',
       'Menutup Tambah Lokasi semasa ia membaca kedudukan anda kini menghentikan GPS serta-merta dan tidak membiarkannya terus berjalan.',
       'Meleret ke bawah pada halaman alu-aluan tidak lagi menarik muat semula skrin utama.']},
  {v:'3.52.2', date:'2026-12-13', time:'10:23',
   zh:['从一页打开的另一页，关掉后会回到原来那一页，停在原来的位置，像 iPhone 一样：设置里的“使用说明与关于”和“更新内容”按“完成”或“知道了”会回到设置；“使用说明与关于”里的“更新记录”会回到使用说明；通知记录里打开的提醒，或从通知记录、提醒打开的地点，返回后会回到通知记录或提醒。手机的返回手势也一样。'],
   en:['A page opened from another page now closes back to that page, where you left it, like the iPhone: Help & about and What\u2019s new in Settings go back to Settings on Done or Got it; What\u2019s new inside Help & about goes back to Help & about; a reminder opened from Past notifications, or a place opened from Past notifications or a reminder, goes back there. The phone\u2019s own back gesture does the same.'],
   ms:['Halaman yang dibuka dari halaman lain kini ditutup kembali ke halaman itu, di tempat anda tinggalkan, seperti iPhone: Panduan & perihal dan Apa yang baharu dalam Tetapan kembali ke Tetapan apabila Selesai atau Faham ditekan; Apa yang baharu dalam Panduan & perihal kembali ke Panduan & perihal; peringatan yang dibuka dari Makluman lepas, atau tempat yang dibuka dari Makluman lepas atau peringatan, kembali ke situ. Gerak isyarat kembali telefon juga sama.']},
  {v:'3.52.1', date:'2026-12-13', time:'10:16',
   zh:['在“通知提醒”、“详情页排版”、“对比哪些模式”和“单位”这几页按返回，会回到设置原来的位置，像 iPhone 的设置一样，不再直接回到主画面。','“详情页排版”、“对比哪些模式”和“单位”的列表现在放在和设置一样的卡片里。'],
   en:['Back on Reminders, Detail page layout, Models to compare and Units now returns to Settings where you left it, like the iPhone\u2019s own Settings, instead of going straight to the main screen.','Detail page layout, Models to compare and Units now show their lists on the same cards as Settings.'],
   ms:['Butang Kembali pada Peringatan, Susun atur halaman butiran, Model untuk dibanding dan Unit kini kembali ke Tetapan di tempat anda tinggalkan, seperti Tetapan iPhone, dan tidak lagi terus ke skrin utama.','Susun atur halaman butiran, Model untuk dibanding dan Unit kini memaparkan senarainya dalam kad yang sama seperti Tetapan.']},
  {v:'3.52.0', date:'2026-12-13', time:'10:11',
   zh:['从旧的 CompareCast 网址或图标打开时，会跳出一个说明：App 改名为 MYForecast，教你怎样把新图标加到主屏幕（先登录 Google，复制新网址，用 Safari 打开，共享 → 添加到主屏幕，再删掉旧图标），还有一个“复制新网址”按钮。',
       '设置里的“对比哪些模式”和“单位”各收成一行：一行写着你选了哪些模式，另一行写着 °C · km/h · mm 这类单位。点进去才打开自己的一页去勾选或换单位，和“通知提醒”“详情页排版”一样，用左上角的返回键回去。'],
   en:['Opening the old CompareCast address or icon now shows a note that the app is now MYForecast and how to add the new icon to your home screen (sign in with Google, copy the new address, open it in Safari, Share → Add to Home Screen, then delete the old icon), with a Copy new address button.',
       'In Settings, Models to compare and Units are now one row each: one shows the models you ticked, the other the units, such as °C · km/h · mm. Tap a row to open its own page to tick models or change units, like Reminders and Detail page layout, and use the Back button at the top left to return.'],
   ms:['Membuka alamat atau ikon CompareCast yang lama kini memaparkan nota bahawa aplikasi ini kini MYForecast dan cara menambah ikon baharu ke skrin utama (log masuk dengan Google, salin alamat baharu, buka dalam Safari, Kongsi → Tambah ke Skrin Utama, kemudian padam ikon lama), dengan butang Salin alamat baharu.',
       'Dalam Tetapan, Model untuk dibanding dan Unit kini satu baris setiap satu: satu menunjukkan model yang anda tanda, satu lagi unit, seperti °C · km/h · mm. Ketik baris untuk membuka halamannya sendiri bagi menanda model atau menukar unit, seperti Peringatan dan Susun atur halaman butiran, dan guna butang Kembali di kiri atas untuk kembali.']},
  {v:'3.51.0', date:'2026-12-13', time:'10:07',
   zh:['语言也跟着帐号同步了：在一支手机换了中文、English 或 Bahasa Melayu，登录同一个 Google 帐号的其他手机下次同步时也会换过去。设置里“立即同步”下面的说明也加上了“语言”。'],
   en:['The language now syncs with your account too: switch to 中文, English or Bahasa Melayu on one phone, and your other phones signed in to the same Google account switch at their next sync. The line under \u201cSync now\u201d in Settings now lists language as well.'],
   ms:['Bahasa kini turut diselaraskan dengan akaun anda: tukar kepada 中文, English atau Bahasa Melayu pada satu telefon, dan telefon lain yang log masuk dengan akaun Google yang sama akan bertukar pada penyelarasan seterusnya. Baris di bawah \u201cSelaraskan\u201d dalam Tetapan kini turut menyenaraikan bahasa.']},
  {v:'3.50.0', date:'2026-12-13', time:'09:54',
   zh:['欢迎页改成和 Bible app 一样的排法：上面是图标和 MYForecast，右上角一个语言按钮，按一下会跳出中文、English、Bahasa Melayu 让你选；下面一张卡片从底部滑上来，有“使用 Google 登录”、“或”，和“先不登录，直接开始”。', '登录服务一时连不上、但手机其实有网络时，账户不会再写“离线”，而是写“这次没同步成功，稍后会再试”。'],
   en:['The welcome page now follows the Bible app: the icon and MYForecast at the top, one language button at the top right that opens a menu with 中文, English and Bahasa Melayu, and a card that slides up from the bottom with Continue with Google, \u201cor\u201d, and Start without signing in.', 'If the sign-in service can\u2019t be reached while the phone is online, the account no longer says \u201cOffline\u201d; it says the sync didn\u2019t work this time and will try again.'],
   ms:['Halaman alu-aluan kini mengikut aplikasi Bible: ikon dan MYForecast di atas, satu butang bahasa di penjuru kanan atas yang membuka menu 中文, English dan Bahasa Melayu, dan kad yang naik dari bawah dengan Teruskan dengan Google, \u201catau\u201d, dan Mula tanpa log masuk.', 'Jika perkhidmatan log masuk tidak dapat dicapai semasa telefon dalam talian, akaun tidak lagi menulis \u201cLuar talian\u201d; ia menulis penyelarasan tidak berjaya kali ini dan akan cuba lagi.']},
  {v:'3.49.0', date:'2026-12-13', time:'06:36',
   zh:['App 改名叫 MYForecast。标题、主屏幕名字、通知、分享和设置里的版本卡片都换成新名字。', '网址也换成 bryanwoo988.github.io/MYForecast/，设置最下面的二维码和分享链接都是新网址。', '主屏幕上的旧图标请删掉，用新网址重新加到主屏幕。新图标要重新允许通知，然后登录 Google，你的地点和设定会自动回来。'],
   en:['The app is now called MYForecast. The title, home screen name, notifications, sharing and the version card in Settings all use the new name.', 'The address is now bryanwoo988.github.io/MYForecast/, and the QR code and share link at the bottom of Settings point to it.', 'Remove the old home screen icon and add the new address to your home screen. In the new icon, allow notifications again and sign in with Google, and your places and settings come back by themselves.'],
   ms:['Aplikasi ini kini bernama MYForecast. Tajuk, nama di skrin utama, pemberitahuan, perkongsian dan kad versi dalam Tetapan semuanya menggunakan nama baharu.', 'Alamatnya kini bryanwoo988.github.io/MYForecast/, dan kod QR serta pautan kongsi di bahagian bawah Tetapan menghala ke situ.', 'Buang ikon lama di skrin utama dan tambah alamat baharu ke skrin utama. Dalam ikon baharu, benarkan pemberitahuan semula dan log masuk dengan Google, dan tempat serta tetapan anda kembali dengan sendirinya.']},
  {v:'3.48.0', date:'2026-12-13', time:'06:27',
   zh:['设置页重新整理，学 Bible app：每一区的标题放在卡片上面，顺序是 账户、版本、提醒和排版、天气模式、单位、语言、关于、分享。常用的提醒和排版放到前面，两个模式设定合成一张卡。没有拿掉任何设定。', '设置最上面的账户改成和 Bible app 一样：头像、名字和电邮旁边显示“已同步”；“立即同步”下面写着上次同步的日期和时间，以及同步哪些东西；登出前会先问你一次。', '版本也改成一张卡片：CompareCast 的图标、版本号、发布的日期和时间，右边显示“已是最新”或“更新”。点一下会马上检查有没有新版本。下面的“更新内容”可以看每一版改了什么。', '设置最下面加了“分享这个 App”：二维码、网址和“分享 App 链接”按钮，别人用手机相机扫一下就能打开。', '你选的默认模型现在也会跟着帐号同步。'],
   en:['Settings is reorganised like the Bible app: each section\u2019s title sits above its card, in this order: account, version, reminders and layout, weather models, units, language, about, share. Reminders and layout, the ones changed most, come first, and the two model settings share one card. No setting was removed.', 'The account at the top of Settings now looks like the Bible app\u2019s: your picture, name and email with \u201cSynced\u201d beside them; under \u201cSync now\u201d, the date and time of the last sync and what syncs; and signing out asks you first.', 'The version is now a card too: the CompareCast icon, the version number, the date and time it was published, and \u201cUp to date\u201d or \u201cUpdate\u201d on the right. Tap it to check for a new version straight away. \u201cWhat\u2019s new\u201d below it shows what changed in each version.', 'Settings now ends with \u201cShare this app\u201d: a QR code, the address and a \u201cShare the app link\u201d button, so others can open it by scanning with a phone camera.', 'The default model you choose now syncs with your account too.'],
   ms:['Tetapan disusun semula seperti aplikasi Bible: tajuk setiap bahagian di atas kadnya, mengikut susunan ini: akaun, versi, peringatan dan susun atur, model cuaca, unit, bahasa, perihal, kongsi. Peringatan dan susun atur, yang paling kerap ditukar, didahulukan, dan dua tetapan model berkongsi satu kad. Tiada tetapan dibuang.', 'Akaun di bahagian atas Tetapan kini seperti dalam aplikasi Bible: gambar, nama dan e-mel anda dengan \u201cDiselaraskan\u201d di sebelahnya; di bawah \u201cSelaraskan\u201d, tarikh dan masa penyelarasan terakhir dan apa yang diselaraskan; dan log keluar bertanya dahulu.', 'Versi kini juga sekeping kad: ikon CompareCast, nombor versi, tarikh dan masa ia diterbitkan, dan \u201cTerkini\u201d atau \u201cKemas kini\u201d di sebelah kanan. Ketik untuk menyemak versi baharu dengan segera. \u201cApa yang baharu\u201d di bawahnya menunjukkan apa yang berubah dalam setiap versi.', 'Tetapan kini diakhiri dengan \u201cKongsi aplikasi ini\u201d: kod QR, alamat dan butang \u201cKongsi pautan aplikasi\u201d, supaya orang lain boleh membukanya dengan mengimbas menggunakan kamera telefon.', 'Model lalai yang anda pilih kini turut diselaraskan dengan akaun anda.']},
  {v:'3.47.0', date:'2026-12-13', time:'06:17',
   zh:['登录 Google 后，除了地点，这些设定也会跟着你的帐号：地点页面卡片的排序和隐藏、提醒的时段（早上、下午、晚上、凌晨）和条件，还有单位和对比的模型。换新手机登录后，会自动用回你的设定。', '两支手机改了不同的设定时，用最后改的那一个。每个地点勾选的提醒时段本来就跟着地点同步。', '提醒开不开、语言和地图样式还是每支手机自己选，因为每支手机都要自己允许通知。'],
   en:['Once you sign in with Google, these settings now follow your account as well as your places: the order and hiding of the cards on the place page, the reminder times (morning, afternoon, evening, overnight) and their conditions, and the units and models compared. Sign in on a new phone and your settings come back by themselves.', 'If two phones change a setting differently, the latest change wins. The reminder times ticked for each place already synced with the place.', 'Whether reminders are on, the language and the map style are still chosen on each phone, since each phone has to allow notifications itself.'],
   ms:['Selepas log masuk dengan Google, tetapan ini kini mengikut akaun anda selain tempat anda: susunan dan kad yang disembunyikan di halaman tempat, waktu peringatan (pagi, petang, malam, dini hari) dan syaratnya, serta unit dan model yang dibandingkan. Log masuk di telefon baharu dan tetapan anda kembali dengan sendirinya.', 'Jika dua telefon menukar tetapan secara berbeza, perubahan terkini yang digunakan. Waktu peringatan yang ditanda bagi setiap tempat sudah pun diselaraskan bersama tempat itu.', 'Sama ada peringatan dihidupkan, bahasa dan gaya peta masih dipilih di setiap telefon, kerana setiap telefon perlu membenarkan pemberitahuan sendiri.']},
  {v:'3.46.4', date:'2026-12-13', time:'06:05',
   zh:['“用 Google 继续”不会再一直停在“正在打开 Google…”。打开设置或欢迎页时，app 会先把 Google 登录准备好，按下按钮就直接开登录窗口。', '如果登录没有成功，按钮下面会写出原因，按钮也会变回来，可以再按一次。最多等两分钟，不会一直卡住。'],
   en:['Continue with Google no longer stays on \u201cOpening Google\u2026\u201d. The app now gets Google sign-in ready when Settings or the welcome page opens, so tapping the button opens the sign-in window straight away.', 'If sign-in doesn\u2019t work, the reason now shows under the button and the button comes back so you can tap it again. It waits two minutes at most and never stays stuck.'],
   ms:['Teruskan dengan Google tidak lagi tersekat pada \u201cMembuka Google\u2026\u201d. Aplikasi kini menyediakan log masuk Google apabila Tetapan atau halaman alu-aluan dibuka, jadi mengetik butang terus membuka tetingkap log masuk.', 'Jika log masuk tidak berjaya, sebabnya kini dipaparkan di bawah butang dan butang kembali seperti biasa supaya anda boleh mengetiknya semula. Ia menunggu paling lama dua minit dan tidak akan tersekat.']},
  {v:'3.46.3', date:'2026-12-13', time:'05:57',
   zh:['Google 登录改用 CompareCast 自己的 Firebase 项目，不再借用 English app 的。已经登录的人会被登出一次，请在设置最上面再登录一次。手机上的地点不会不见，登录后会自动存到新的地方。'],
   en:['Sign in with Google now uses CompareCast\u2019s own Firebase project instead of the English app\u2019s. If you were signed in, you are signed out once: sign in again at the top of Settings. Your places stay on this phone and are saved to the new place once you sign in.'],
   ms:['Log masuk dengan Google kini menggunakan projek Firebase CompareCast sendiri, bukan lagi projek aplikasi English. Jika anda sudah log masuk, anda akan dilog keluar sekali: log masuk semula di bahagian atas Tetapan. Tempat anda kekal di telefon ini dan disimpan ke tempat baharu selepas anda log masuk.']},
  {v:'3.46.2', date:'2026-12-13', time:'05:32',
   zh:['地点详情页最上面不再有一条深色的横线：页面在最上面时，天空一直连到屏幕顶端，像苹果天气。往下滑之后，按钮后面才会出现深色底，让内容看得清楚。', '日期那一条改成半透明，云和天空会在后面继续，不再被切成上下两段。滑到顶部贴住时，才变回深色底，让下面滑过的卡片不会挡到日期。'],
   en:['No more dark band across the top of the place page: at the top of the page the sky now runs right up to the top of the screen, like Apple Weather. The dark backing behind the buttons only appears once you scroll, so content stays readable.', 'The date strip is now see-through, so the sky and clouds carry on behind it instead of being cut in two. It turns solid only when it sticks at the top, so cards scrolling under it don’t show through the dates.'],
   ms:['Tiada lagi jalur gelap di bahagian atas halaman tempat: di atas halaman, langit kini sampai ke bahagian atas skrin, seperti Apple Weather. Latar gelap di belakang butang hanya muncul selepas anda menatal, supaya kandungan mudah dibaca.', 'Jalur tarikh kini lut sinar, jadi langit dan awan bersambung di belakangnya dan tidak lagi terbelah dua. Ia menjadi pekat hanya apabila melekat di atas, supaya kad yang ditatal di bawahnya tidak kelihatan menembusi tarikh.']},
  {v:'3.46.1', date:'2026-12-13', time:'05:13',
   zh:['天空背景的颜色现在跟着天气换，像苹果天气：阴天是灰色，下雨更深的灰，雷阵雨最暗，晚上的阴天是深灰色，不再一律是蓝色。', '阴天、下雨、雷阵雨和雾时，整片天空都铺着会飘的云。以前晚上的云是深色画在深蓝色上，几乎看不见；现在用浅灰色的云，白天晚上都看得清楚。', '上面的按钮、日期条和卡片的底色也跟着天空变灰，不会在灰色天空上出现蓝色的方块。'],
   en:['The sky colour behind the place page now follows the weather, like Apple Weather: grey when it is cloudy, darker grey in rain, darkest in thunderstorms, and dark grey on a cloudy night, instead of always blue.', 'Cloudy, rainy, stormy and foggy skies are now covered with drifting cloud. At night the clouds used to be dark on dark blue and could hardly be seen; they are now light grey, so you can see them day and night.', 'The buttons, date strip and cards now take on the sky’s grey too, so they no longer show as blue blocks on a grey sky.'],
   ms:['Warna langit di belakang halaman tempat kini mengikut cuaca, seperti Apple Weather: kelabu ketika mendung, kelabu lebih gelap ketika hujan, paling gelap ketika ribut petir, dan kelabu gelap pada malam mendung, bukan lagi sentiasa biru.', 'Langit mendung, hujan, ribut dan berkabus kini dilitupi awan yang berarak. Pada waktu malam awan dahulu gelap di atas biru gelap dan hampir tidak kelihatan; kini ia kelabu cerah, jadi anda boleh melihatnya siang dan malam.', 'Butang, jalur tarikh dan kad kini turut menjadi kelabu mengikut langit, jadi ia tidak lagi kelihatan seperti blok biru di atas langit kelabu.']},
  {v:'3.46.0', date:'2026-12-13', time:'05:20',
   zh:['地点详情页的背景会动了，像苹果天气那样：晴天有太阳光，晚上有星星，云会飘，下雨有雨滴，雷阵雨会闪电，还有雾和雪。跟着页面上方显示的天气（模式的现在天气）换。手机开了「减少动态效果」就不会动；离开页面或 App 在背景时会停，省电。'],
   en:['The place page background now moves, like Apple Weather: sunlight on clear days, stars at night, drifting clouds, falling rain, lightning in thunderstorms, and fog and snow. It follows the weather shown at the top of the page (the model\u2019s current weather). It stays still when the phone has Reduce Motion on, and stops when you leave the page or the app is in the background, to save battery.'],
   ms:['Latar halaman tempat kini bergerak, seperti Apple Weather: cahaya matahari ketika cerah, bintang pada waktu malam, awan berarak, hujan turun, kilat ketika ribut petir, serta kabus dan salji. Ia mengikut cuaca yang ditunjukkan di atas halaman (cuaca semasa model). Ia tidak bergerak apabila telefon menghidupkan Kurangkan Gerakan, dan berhenti apabila anda meninggalkan halaman atau aplikasi di latar belakang, untuk menjimatkan bateri.']},
  {v:'3.45.2', date:'2026-12-13', time:'05:05',
   zh:['温度图和降雨机率图按住拖动时，也不会再跳出 iPhone 的放大镜。手指在这些图表上往上或往下滑，照样可以滑动页面，左右拖是看每个时间的数值。下一小时降雨的图表也一样可以上下滑页面了。'],
   en:['Holding and dragging on the temperature and rain-chance charts no longer brings up the iPhone magnifier. Swiping up or down on these charts still scrolls the page, and dragging sideways reads each time. The next-hour rain chart now scrolls the page the same way.'],
   ms:['Menekan dan menyeret pada carta suhu dan peluang hujan tidak lagi memunculkan kanta pembesar iPhone. Meleret ke atas atau ke bawah pada carta ini masih menatal halaman, dan menyeret ke tepi membaca setiap masa. Carta hujan sejam akan datang kini menatal halaman dengan cara yang sama.']},
  {v:'3.45.1', date:'2026-12-12', time:'23:05',
   zh:['在「下一小时降雨」图表上按住拖动，不会再跳出 iPhone 的放大镜。', '拖动时显示时间和雨量的小框改在图表里面，不再盖住上面那句总结。'],
   en:['Holding and dragging on the Next-hour rain chart no longer brings up the iPhone magnifier.', 'The box with the time and rain while you drag now sits inside the chart, so it no longer covers the summary above it.'],
   ms:['Menekan dan menyeret pada carta Hujan sejam akan datang tidak lagi memunculkan kanta pembesar iPhone.', 'Kotak masa dan hujan semasa menyeret kini berada di dalam carta, jadi ia tidak lagi menutup ringkasan di atasnya.']},
  {v:'3.45.0', date:'2026-12-12', time:'22:55',
   zh:['详情页新增「降雨地图」卡片，像苹果天气那样：显示这个地点附近最新一张 MetMalaysia 雷达图。点一下就打开地图，可以看过去的雷达和未来 1 小时，或切换到 12 小时（用这个地点选的模式）。可以在「排列卡片」里移动或关掉。', '地图的 1 小时降雨先播过去约 50 分钟的雷达实测，再接 App 往前推算的 1 小时。', '卡片的「13:00 起有雨」改成「13:00 起可能有雨」，因为那是模式预报。雷达没看到雨、但预报机率高时，只写出预报机率，不再叫你带伞。', '说明写清楚哪些是 App 自己定的规则：降雨机率 30% 以上才显示雨的图标；提醒的雨势分级是 App 自己的分法，不是气象局标准。毛毛雨每小时不到 0.5 mm 也是 App 定的，美国气象学会的毛毛雨是看雨滴大小。'],
   en:['New Rain map card on the place page, like Apple Weather: the newest MetMalaysia radar image around this place. Tap it to open the map with past radar and the next hour, or switch to 12 hours with this place\u2019s model. You can move it or turn it off under the card layout.', 'The map\u2019s 1-hour rain now plays about the last 50 minutes of observed radar first, then the hour the app carries forward.', 'The card\u2019s \u201cRain from 13:00\u201d now reads \u201cRain possible from 13:00\u201d, because it is a model forecast. When radar sees no rain but the forecast chance is high, the card gives only the chance and no longer tells you to bring an umbrella.', 'The notes now say which rules are the app\u2019s own: a rain icon only at a 30% chance or more, and the reminders\u2019 rain levels, which are not MetMalaysia\u2019s scale. The drizzle cut-off of 0.5 mm an hour is the app\u2019s too; the American Meteorological Society defines drizzle by drop size.'],
   ms:['Kad Peta hujan baharu di halaman tempat, seperti Apple Weather: imej radar MetMalaysia terbaru di sekitar tempat ini. Ketik untuk membuka peta dengan radar lepas dan sejam akan datang, atau tukar ke 12 jam dengan model tempat ini. Anda boleh mengalih atau mematikannya dalam susunan kad.', 'Hujan 1 jam pada peta kini memainkan kira-kira 50 minit radar cerapan dahulu, kemudian sejam yang diunjurkan oleh aplikasi.', '\u201cHujan dari 13:00\u201d pada kad kini \u201cMungkin hujan dari 13:00\u201d, kerana ia ramalan model. Apabila radar tidak nampak hujan tetapi peluang ramalan tinggi, kad hanya memberi peluang itu dan tidak lagi menyuruh anda membawa payung.', 'Nota kini menyatakan peraturan mana yang ditetapkan oleh aplikasi sendiri: ikon hujan hanya pada peluang 30% ke atas, dan tahap hujan peringatan, yang bukan skala MetMalaysia. Had gerimis 0.5 mm sejam juga ditetapkan oleh aplikasi; American Meteorological Society menentukan gerimis mengikut saiz titisan.']},
  {v:'3.44.2', date:'2026-12-12', time:'22:50',
   zh:['天气字眼按正式来源：英文 Overcast 改成 Apple 天气资料用的 Cloudy，Thunderstorm 改成 Thunderstorms；中文「雷雨」改成中国天气网用的「雷阵雨」。', '雷达图的时间前面加上「约」：气象局的雷达图没有写每一张的时间，App 是按图的更新时间算的。'],
   en:['Weather words follow official sources: Overcast is now Cloudy and Thunderstorm is Thunderstorms, the names Apple’s weather data uses.', 'Radar times now say “about”: MetMalaysia’s radar image does not give each frame’s time, so the app works it out from when the image was updated.'],
   ms:['Perkataan cuaca mengikut sumber rasmi: dalam bahasa Inggeris Overcast kini Cloudy dan Thunderstorm kini Thunderstorms, nama yang digunakan data cuaca Apple.', 'Masa radar kini berbunyi “kira-kira”: imej radar MetMalaysia tidak memberi masa setiap imej, jadi aplikasi mengiranya daripada masa imej dikemas kini.']},
  {v:'3.44.1', date:'2026-12-12', time:'22:45',
   zh:['资料来源写清楚了：雨图「过去」那几张标「雷达实测 · MetMalaysia」，「未来 1 小时」标「雷达推算（App 算的）」，因为往前推算是本 App 自己做的，不是气象局的预报；「未来 12 小时」写出用的模式和 Open-Meteo。', '「下一小时降雨」的说明也改了：写明推算是 App 做的，图上的毫米数是按雷达颜色估的。设置里的「资料来源」写明卡片「现在」的温度、风、湿度是模式算出的值，不是气象站实测。'],
   en:['Sources are now stated plainly: the rain map’s past frames say “radar, observed · MetMalaysia”, the next hour says “radar carried forward by the app”, because this app does the carrying forward and it is not MetMalaysia’s forecast, and the next 12 hours name the model and Open-Meteo.', 'The next-hour rain note now says the app does the carrying forward and that the mm on the chart are estimated from the radar colours. Data sources in Settings say that Now on the cards (temperature, wind, humidity) is the model’s value, not a weather-station reading.'],
   ms:['Sumber kini dinyatakan dengan jelas: imej lalu pada peta hujan berbunyi “radar, cerapan · MetMalaysia”, sejam akan datang berbunyi “radar diunjurkan oleh aplikasi”, kerana aplikasi ini yang mengunjurkannya dan ia bukan ramalan MetMalaysia, dan 12 jam akan datang menyebut model dan Open-Meteo.', 'Nota hujan sejam akan datang kini menyebut aplikasi yang mengunjurkan dan nilai mm pada carta dianggarkan daripada warna radar. Sumber data dalam Tetapan menyebut Kini pada kad (suhu, angin, kelembapan) ialah nilai model, bukan bacaan stesen cuaca.']},
  {v:'3.44.0', date:'2026-12-12', time:'22:40',
   zh:['雨的动画地图「未来 12 小时」现在用你那个地点选的预报模式：地点设成 ECMWF，地图就画 ECMWF。地图上没有存过的地点时，用设置里的默认模式。', '改了模式，回到地图会自动换成新的模式重画；那个模式在这一区没有资料时，改用 Best Match，标题会写明用的是哪个。'],
   en:['The rain map’s Next 12 hours now uses the model chosen for the place you are looking at: a place set to ECMWF draws ECMWF. With no saved place in view it uses the default model from Settings.', 'After you change a model, the map redraws with it when you come back; if that model has no data for the area it uses Best Match, and the title says which one is shown.'],
   ms:['12 jam akan datang pada peta hujan kini menggunakan model yang dipilih untuk lokasi yang anda lihat: lokasi yang ditetapkan ke ECMWF melukis ECMWF. Tanpa lokasi simpanan dalam paparan, ia menggunakan model lalai dalam Tetapan.', 'Selepas anda menukar model, peta dilukis semula dengannya apabila anda kembali; jika model itu tiada data bagi kawasan tersebut ia menggunakan Best Match, dan tajuk menyebut yang mana ditunjukkan.']},
  {v:'3.43.2', date:'2026-12-12', time:'22:35',
   zh:['按住或拖动图表、卡片时，不会再选到文字或跳出「复制」，按住地点卡片上下移动时也一样；搜索框和输入地名的地方照常可以选字。'],
   en:['Holding or dragging on a chart or a card, including holding a place card to move it up or down, no longer selects text or brings up Copy; search and place-name boxes still let you select text.'],
   ms:['Menekan atau menyeret pada carta atau kad, termasuk menekan kad lokasi untuk mengalihkannya ke atas atau ke bawah, tidak lagi memilih teks atau memaparkan Salin; kotak carian dan nama lokasi masih boleh memilih teks.']},
  {v:'3.43.1', date:'2026-12-12', time:'22:30',
   zh:['拿掉了地点下面「接下来几小时」那一格，只留「＋ 新增地点」。'],
   en:['Removed the “Next few hours” box under the places; only “＋ Add a place” stays.'],
   ms:['Kotak “Beberapa jam lagi” di bawah lokasi dibuang; hanya “＋ Tambah lokasi” kekal.']},
  {v:'3.43.0', date:'2026-12-12', time:'22:20',
   zh:['底部导航栏下面不会再出现一条白色，导航栏也放低了，贴近手机底部，像 iPhone 自己的 App 一样。', '只存了一两个地点时，地点下面有「＋ 新增地点」。'],
   en:['No more white band under the bottom bar, and the bar now sits lower, close to the bottom of the phone, like iPhone apps do.', 'With one or two saved places, an “＋ Add a place” button now sits under them.'],
   ms:['Tiada lagi jalur putih di bawah bar bawah, dan bar kini lebih rendah, dekat dengan bahagian bawah telefon, seperti aplikasi iPhone.', 'Dengan satu atau dua lokasi disimpan, butang “＋ Tambah lokasi” kini ada di bawahnya.']},
  {v:'3.42.0', date:'2026-12-12', time:'22:25',
   zh:['「下一小时降雨」的图可以互动了：按住图表左右拖，会出现一条线，显示那个时间、小雨／中雨／大雨和大约几毫米一小时；手指放开就消失。'],
   en:['The next-hour rain chart is now interactive: touch and drag along it and a line shows the time, light, moderate or heavy rain, and about how many mm an hour; it goes when you lift your finger.'],
   ms:['Carta hujan sejam akan datang kini interaktif: sentuh dan seret sepanjangnya dan satu garis menunjukkan masa, hujan ringan, sederhana atau lebat, dan kira-kira berapa mm sejam; ia hilang apabila jari diangkat.']},
  {v:'3.41.0', date:'2026-12-12', time:'22:45',
   zh:['可以用 Google 登录了（不登录也照常使用）。登录后，你存的地点会在每支手机自动同步，换新手机登录就找得回来。', '第一次登录时，这支手机上已经存的地点会合并上去，不会不见；在一支手机删掉的地点，其他手机也会删掉。', '登录后，右下角「设置」的图标会变成你的 Google 头像。', '开 App 时，开场画面之后会有一个欢迎页，可以选语言、用 Google 登录，或按「先不登录」。'],
   en:['You can now sign in with Google (everything still works without it). Once signed in, your saved places stay in step on every phone, and come back when you sign in on a new one.', 'On your first sign-in, the places already on this phone are added to your account, not lost; a place deleted on one phone is deleted on the others too.', 'When you are signed in, the Settings button at bottom right shows your Google picture.', 'After the splash screen there is now a welcome page where you can pick the language, sign in with Google, or choose Not now.'],
   ms:['Kini anda boleh log masuk dengan Google (semuanya masih berfungsi tanpanya). Selepas log masuk, lokasi simpanan anda diselaraskan di setiap telefon, dan kembali apabila anda log masuk di telefon baharu.', 'Pada log masuk pertama, lokasi yang sudah ada di telefon ini ditambah ke akaun anda, tidak hilang; lokasi yang dipadam di satu telefon dipadam di telefon lain juga.', 'Semasa log masuk, butang Tetapan di kanan bawah menunjukkan gambar Google anda.', 'Selepas skrin pembuka kini ada halaman alu-aluan untuk memilih bahasa, log masuk dengan Google, atau pilih Bukan sekarang.']},
  {v:'3.40.2', date:'2026-12-12', time:'22:20',
   zh:['「下一小时降雨」现在写明是几点到几点，例如「21:55 到 22:55 不会下雨」或「22:10 开始小雨，22:30 停」。', '图从「现在」开始，画到一小时后，不再从过去的时间开始。', '卡片下面写着雷达是几点更新的；App 开着的时候，每 10 分钟自动读一次最新雷达，打开 App 时也会更新。'],
   en:['Next-hour rain now names the exact times, such as “No rain from 21:55 to 22:55” or “Light rain from 22:10, stopping around 22:30”.', 'The chart starts at Now and runs one hour ahead, instead of starting in the past.', 'The card shows when the radar was last updated, and while the app is open it reads the newest radar every 10 minutes, and again when you come back to the app.'],
   ms:['Hujan sejam akan datang kini menyebut masa yang tepat, seperti “Tiada hujan dari 21:55 hingga 22:55” atau “Hujan ringan dari 22:10, berhenti kira-kira 22:30”.', 'Carta bermula pada Kini dan menjangkau sejam ke hadapan, bukan lagi bermula pada masa lalu.', 'Kad itu menunjukkan bila radar dikemas kini, dan semasa aplikasi terbuka ia membaca radar terbaru setiap 10 minit, dan sekali lagi apabila anda kembali ke aplikasi.']},
  {v:'3.40.1', date:'2026-12-12', time:'22:05',
   zh:['「下一小时降雨」没有雨时不再画一张空的图，只写一句话。', '雷达没看到雨云、但预报说这个钟头机率很高时，卡片会直接写出来，例如「不过预报说这个钟头有 89% 机率下雨」，不会跟下面的每小时预报看起来互相矛盾。'],
   en:['When no rain is coming in the next hour, the next-hour card now says so in one line instead of drawing an empty chart.', 'When radar sees no rain clouds but the forecast gives this hour a high chance, the card says so, such as “But the forecast gives this hour an 89% chance of rain”, so it no longer looks like it disagrees with the hourly forecast below.'],
   ms:['Apabila tiada hujan dalam sejam akan datang, kad itu kini menyebutnya dalam satu ayat dan tidak lagi melukis carta kosong.', 'Apabila radar tidak nampak awan hujan tetapi ramalan memberi jam ini peluang yang tinggi, kad itu menyebutnya, seperti “Tetapi ramalan memberi jam ini 89% peluang hujan”, jadi ia tidak lagi nampak bercanggah dengan ramalan setiap jam di bawahnya.']},
  {v:'3.40.0', date:'2026-12-12', time:'21:55',
   zh:['「下一小时降雨」改成像苹果天气那样：一条平滑的蓝色雨量曲线，越高雨越大；背后三条虚线标出小雨、中雨、大雨。', '标题写出整个小时，例如「14:40 开始小雨，14:50 转大雨」或「现在小雨，14:20 停」。', '时间轴每 10 分钟一个刻度，并标出「现在」。资料来源的说明收进右上角的 ⓘ 按钮，图不再被挤小。'],
   en:['The next-hour rain chart now looks like Apple Weather’s: one smooth blue curve, higher for heavier rain, with dashed lines for light, moderate and heavy rain behind it.', 'The title says the whole hour, such as “Light rain from 14:40, heavy rain from 14:50” or “Light rain now, stopping around 14:20”.', 'The time axis has a mark every 10 minutes and shows Now. The note on the data source moved behind the ⓘ button at top right, so the chart has more room.'],
   ms:['Carta hujan sejam akan datang kini seperti Apple Weather: satu lengkung biru yang licin, lebih tinggi bermakna hujan lebih lebat, dengan garis putus-putus untuk hujan ringan, sederhana dan lebat di belakangnya.', 'Tajuknya menyebut sepanjang jam, seperti “Hujan ringan dari 14:40, menjadi hujan lebat pada 14:50” atau “Hujan ringan sekarang, berhenti kira-kira 14:20”.', 'Paksi masa ada tanda setiap 10 minit dan menunjukkan Kini. Nota sumber data dipindahkan ke butang ⓘ di kanan atas, jadi carta lebih luas.']},
  {v:'3.39.1', date:'2026-12-12', time:'14:05',
   zh:['「下一小时降雨」的柱子下面加了雨量图例（小雨、中雨、大雨、暴雨），跟地图用同一套颜色：蓝色是小雨，紫色是中雨，黄色是大雨，越接近白色雨越大。'],
   en:['The next-hour rain chart now has a legend under its bars (light, moderate, heavy, extreme), the same colours as the map: blue is light rain, purple moderate, yellow heavy, and nearer white is heavier still.'],
   ms:['Carta hujan sejam akan datang kini ada petunjuk di bawah barnya (ringan, sederhana, lebat, sangat lebat), warna yang sama seperti peta: biru hujan ringan, ungu sederhana, kuning lebat, dan lebih putih lebih lebat.']},
  {v:'3.39.0', date:'2026-12-12', time:'13:30',
   zh:['详情页顶部那句总结跟每小时图标用同一个规则：有雨图标的小时才算雨，一个小时是阵雨，连续两个小时以上是有雨。以前总结要 50% 才算，图标 30% 就显示雨，可能总结说不下雨，下面却有雨图标。', '地图的「雷达」改用跟「降雨预报」同一套颜色和图例，同样大的雨在两个图层看起来一样。', '地图上每个地点的点加上天气图标；很可能下雨时，下面写出降雨机率，现在没下的话写几点开始，跟首页卡片一样。', '卡片用的不是 Best Match 时，标签会写「机率 Best Match」，说明降雨机率来自哪里。「下一小时降雨」的来源说明也写清楚：它用雷达，卡片的「几点起有雨」用模式预报，两者可能不同。', '雷达、降雨预报和下一小时降雨的时间一律用马来西亚时间，跟每小时预报一致；手机设在别的时区时，地图会注明「马来西亚时间」。', '准确度排名加进 Best Match，用它自己过去的预报来核对。'],
   en:['The sentence at the top of the detail page now follows the same rule as the hourly icons: only an hour with a rain icon counts, one such hour is a shower and two or more in a row is rain. It used to need a 50% chance while the icons showed rain from 30%, so it could say no rain above hours with rain icons.', 'The map’s “Radar” layer now uses the same colours and legend as “Rain forecast”, so the same rain looks the same on both.', 'Each place on the map now shows a weather icon, and when rain is likely its chance underneath, with the start time if it is dry now, the same as its home card.', 'A card on a model other than Best Match now says “chance Best Match”, so it is clear where the chance of rain comes from. The next-hour chart now says it uses the radar while a card’s “Rain from” uses the model forecast, so the two can differ.', 'Times on the radar, the rain forecast and the next-hour chart are Malaysia time, the same as the hourly forecast; on a phone set to another zone the map says “Malaysia time”.', 'The accuracy ranking now includes Best Match, checked from its own past forecasts.'],
   ms:['Ayat di bahagian atas halaman butiran kini mengikut peraturan yang sama dengan ikon setiap jam: hanya jam dengan ikon hujan dikira, satu jam begitu ialah hujan sekejap dan dua jam atau lebih berturut-turut ialah hujan. Dahulu ia perlukan peluang 50% sedangkan ikon menunjukkan hujan dari 30%, jadi ia boleh kata tiada hujan di atas jam yang ada ikon hujan.', 'Lapisan “Radar” pada peta kini menggunakan warna dan petunjuk yang sama seperti “Ramalan hujan”, jadi hujan yang sama kelihatan sama pada kedua-duanya.', 'Setiap tempat pada peta kini menunjukkan ikon cuaca, dan apabila hujan mungkin turun, peluangnya di bawah, dengan masa mula jika kering sekarang, sama seperti kadnya di skrin utama.', 'Kad yang menggunakan model selain Best Match kini menulis “peluang Best Match”, jadi jelas dari mana peluang hujan datang. Carta sejam akan datang kini menyatakan ia menggunakan radar sedangkan “Hujan dari” pada kad menggunakan ramalan model, jadi kedua-duanya boleh berbeza.', 'Masa pada radar, ramalan hujan dan carta sejam akan datang ialah waktu Malaysia, sama seperti ramalan setiap jam; pada telefon yang ditetapkan ke zon lain, peta menulis “waktu Malaysia”.', 'Kedudukan ketepatan kini termasuk Best Match, disemak daripada ramalan lalunya sendiri.']},
  {v:'3.38.0', date:'2026-12-12', time:'13:05',
   zh:['详情页新增「下一小时降雨」：像苹果天气那样，每 10 分钟一格，写出大约几点开始下或几点停。用气象局雷达按雨的移动往前推算，只限马来西亚、新加坡和汶莱一带，只在今天显示。', '详情页新增「空气质量」：美国 AQI 数值和等级、PM2.5、PM10 和今天最高，资料来自 Open-Meteo 的 CAMS 模式。', '首页卡片加上今天的最高和最低温，模式标签写成「模式 · Best Match」，一看就知道卡片用哪一个模式。', '地图的 12 小时降雨预报改用你设定的默认模式（跟卡片一样），上面写出模式名字。以前用 ECMWF，卡片用 Best Match，可能地图没雨卡片却说有雨。', '首页卡片的图标改回只看这一小时：这一小时降雨机率 30% 以上才是雨的图标，稍后的雨照样写在温度旁边，例如「13:00 起有雨 · 70%」。打开过详情页之后卡片的降雨机率不再消失。'],
   en:['New \u201cNext-hour rain\u201d on the detail page: like Apple Weather, a bar every 10 minutes and about when rain starts or stops. It carries MetMalaysia\u2019s radar forward along the rain\u2019s motion, so it covers Malaysia, Singapore and Brunei only, and shows on today only.', 'New \u201cAir quality\u201d on the detail page: the US AQI and its level, PM2.5, PM10 and today\u2019s high, from Open-Meteo\u2019s CAMS model.', 'Home cards show today\u2019s high and low, and the model badge now reads \u201cModel \u00b7 Best Match\u201d, so it is clear which model a card uses.', 'The map\u2019s 12-hour rain forecast now uses your default model, the same as the cards, and names it. It used to be ECMWF while the cards were Best Match, so the map could show no rain where a card said rain.', 'The home card icon is the hour now again: a rain icon only when this hour\u2019s chance is 30% or more; rain later today is still named next to the temperature, such as \u201cRain from 13:00 \u00b7 70%\u201d. A card no longer loses its chance of rain after the detail page has been opened.'],
   ms:['Baharu \u201cHujan sejam akan datang\u201d pada halaman butiran: seperti Apple Weather, satu bar setiap 10 minit dan kira-kira bila hujan bermula atau berhenti. Ia mengunjurkan radar MetMalaysia mengikut pergerakan hujan, jadi hanya untuk Malaysia, Singapura dan Brunei, dan hanya untuk hari ini.', 'Baharu \u201cKualiti udara\u201d pada halaman butiran: AQI AS dan tahapnya, PM2.5, PM10 dan tertinggi hari ini, daripada model CAMS Open-Meteo.', 'Kad di skrin utama menunjukkan suhu tertinggi dan terendah hari ini, dan label model kini berbunyi \u201cModel \u00b7 Best Match\u201d, jadi jelas model mana yang digunakan kad.', 'Ramalan hujan 12 jam pada peta kini menggunakan model lalai anda, sama seperti kad, dan menamakannya. Dahulu ia ECMWF sedangkan kad Best Match, jadi peta boleh tunjuk tiada hujan di tempat kad kata hujan.', 'Ikon kad di skrin utama kembali mengikut jam sekarang: ikon hujan hanya apabila peluang jam ini 30% atau lebih; hujan lewat hari ini masih disebut di sebelah suhu, seperti \u201cHujan dari 13:00 \u00b7 70%\u201d. Kad tidak lagi hilang peluang hujannya selepas halaman butiran dibuka.']},
  {v:'3.37.1', date:'2026-12-12', time:'12:45',
   zh:['首页的地点卡片也照每小时的规则：现在下雨就显示雨的图标和降雨机率；现在没下但今天稍后很可能有雨，就显示那场雨的图标，写「15:00 起有雨 · 80%」。以前卡片只看此刻的天气，所以「今日降雨 23 mm」上面还写局部多云。', '地点名字下面的州和国家改成跟着 app 选的语言显示。以前是加地点那天 app 用什么语言就一直是那个语言，所以切到英文还写「雪兰莪, 马来西亚」；旧的地点会自动查一次换成新语言。'],
   en:['Location cards on the home screen follow the hourly rule too: raining now shows the rain icon and the chance of rain; dry now but rain likely later today shows that rain\u2019s icon and \u201cRain from 15:00 \u00b7 80%\u201d. Before, a card looked only at the weather this moment, so it could say partly cloudy above \u201cRain today 23 mm\u201d.', 'The state and country under each place name now follow the language picked in the app. Before, they stayed in whatever language the app was in when the place was added, so an English app could still show \u201c雪兰莪, 马来西亚\u201d; places already saved are looked up once in the new language.'],
   ms:['Kad lokasi di skrin utama juga mengikut peraturan setiap jam: jika hujan sekarang, ikon hujan dan peluang hujan ditunjukkan; jika kering sekarang tetapi hujan mungkin turun lewat hari ini, ikon hujan itu dan \u201cHujan dari 15:00 \u00b7 80%\u201d ditunjukkan. Dahulu, kad hanya melihat cuaca pada saat itu, jadi ia boleh menulis sebahagian berawan di atas \u201cHujan hari ini 23 mm\u201d.', 'Negeri dan negara di bawah nama setiap tempat kini mengikut bahasa yang dipilih dalam aplikasi. Dahulu ia kekal dalam bahasa aplikasi semasa tempat itu ditambah, jadi aplikasi dalam bahasa Inggeris masih boleh menunjukkan \u201c雪兰莪, 马来西亚\u201d; tempat yang sudah disimpan dicari sekali dalam bahasa baharu.']},
  {v:'3.37.0', date:'2026-12-12', time:'12:25',
   zh:['地图新增「降雨预报」图层（左下角图层按钮）：像苹果天气那样播放雨区怎样移动，可以切换 1 小时和 12 小时，下面有时间轴和播放键，图例分小雨、中雨、大雨、暴雨（跟提醒用同一套每小时 mm 标准）。', '1 小时：把气象局雷达上的雨按它现在的方向和速度往前推，每 10 分钟一帧，只限马来西亚、新加坡和汶莱一带；雨变大或变小推算不出来。12 小时：ECMWF 9 公里模式每小时的雨量，取地图上一格一格的点画成，移动地图到别处会自动换成那里的预报。', '十天预报的温度条改成像苹果天气：最低温在左、最高温在右，每一天的条放在整周最低到最高的同一条轨道上，颜色按温度（越热越橙红）；今天的条上有一个白点，标出现在的温度。'],
   en:['New \u201cRain forecast\u201d layer on the map (layer button at bottom left): it plays how the rain will move, like Apple Weather, with a 1-hour and a 12-hour view, a timeline with a play button, and a legend of light, moderate, heavy and extreme rain (the same mm-an-hour scale as the reminders).', '1 hour: the rain on MetMalaysia\u2019s radar moved along its current track and speed, a frame every 10 minutes, for Malaysia, Singapore and Brunei only; rain growing or dying out cannot be shown this way. 12 hours: hourly rain from the ECMWF 9 km model, drawn from a grid of points over the map; move the map elsewhere and it fetches the forecast there.', 'The ten-day temperature bars now look like Apple Weather\u2019s: the low on the left, the high on the right, each day\u2019s bar on one track from the week\u2019s lowest to highest, coloured by temperature (warmer is more orange and red); today\u2019s bar has a white dot at the temperature now.'],
   ms:['Lapisan baharu \u201cRamalan hujan\u201d pada peta (butang lapisan di kiri bawah): ia memainkan pergerakan hujan seperti Apple Weather, dengan paparan 1 jam dan 12 jam, garis masa dengan butang main, dan petunjuk hujan ringan, sederhana, lebat dan sangat lebat (skala mm sejam yang sama seperti peringatan).', '1 jam: hujan pada radar MetMalaysia digerakkan mengikut arah dan laju semasa, satu imej setiap 10 minit, untuk Malaysia, Singapura dan Brunei sahaja; hujan membesar atau reda tidak dapat ditunjukkan dengan cara ini. 12 jam: hujan setiap jam daripada model ECMWF 9 km, dilukis daripada grid titik di atas peta; alihkan peta ke tempat lain dan ramalan di situ akan dimuatkan.', 'Bar suhu sepuluh hari kini seperti Apple Weather: suhu terendah di kiri, tertinggi di kanan, bar setiap hari di atas satu landasan dari suhu terendah hingga tertinggi minggu itu, diwarnakan mengikut suhu (lebih panas lebih jingga dan merah); bar hari ini ada titik putih pada suhu sekarang.']},
  {v:'3.36.0', date:'2026-12-12', time:'12:10',
   zh:['每小时的天气图标改成跟苹果天气一样：降雨机率低于 30% 的小时显示云，不再显示雨；有雨的小时，在图标和温度中间写出降雨机率。十天预报每一天也一样：图标按当天最湿的一小时和最高降雨机率，有雨的日子在图标下面写出机率。降雨机率来自 Open-Meteo 综合最佳，所以选 ECMWF 这种每 3 小时才有一次雨量的模式时，也不会因为雨量被分到每小时而整天都是雨。'],
   en:['Hourly weather icons now work like Apple Weather: an hour with under a 30% chance of rain shows cloud instead of rain, and a rain hour shows its chance of rain between the icon and the temperature. The ten-day list does the same for each day: the icon follows the day\u2019s wettest hour and highest chance, and a wet day shows its chance under the icon. The chance comes from Open-Meteo Best Match, so a model like ECMWF, whose rain comes in 3-hour steps spread over each hour, no longer shows rain all day.'],
   ms:['Ikon cuaca setiap jam kini seperti Apple Weather: jam dengan peluang hujan bawah 30% menunjukkan awan, bukan hujan, dan jam hujan menunjukkan peluang hujannya di antara ikon dan suhu. Senarai sepuluh hari juga begitu untuk setiap hari: ikon mengikut jam paling basah dan peluang tertinggi hari itu, dan hari hujan menunjukkan peluangnya di bawah ikon. Peluang itu daripada Open-Meteo Padanan Terbaik, jadi model seperti ECMWF, yang hujannya datang setiap 3 jam dan dibahagikan ke setiap jam, tidak lagi menunjukkan hujan sepanjang hari.']},
  {v:'3.35.0', date:'2026-12-12', time:'11:30',
   zh:['降雨提醒先讲雨有多大：毛毛雨、小雨、中雨、大雨或雷雨，并写大约几点最大（雷雨写几点开始），后面才是降雨机率和每小时最多几 mm。分级看时段里最湿的那一小时，用美国气象学会的标准：小雨每小时到 2.5 mm，中雨 2.6 到 7.6 mm，大雨超过 7.6 mm；预报有雷暴就算雷雨。', '提醒条件新增「雨势」，默认中雨或以上就提醒。「降雨机率」照旧；如果不想只有毛毛雨也收到提醒，可以把它关掉。', '每小时的天气图标和文字也用同一套标准：一小时不到 0.1 mm 不再显示「小雨」，不到 0.5 mm 显示毛毛雨。以前预报只要有一点点雨就标成小雨，大热天也每小时都是小雨。'],
   en:['Rain reminders now say how heavy the rain is first: drizzle, light, moderate or heavy rain, or a thunderstorm, with about when it peaks (or when a storm starts), then the chance of rain and the most rain in one hour. The level comes from the wettest hour in the window, on the American Meteorological Society\u2019s scale: light up to 2.5 mm an hour, moderate 2.6 to 7.6 mm, heavy above 7.6 mm; a forecast thunderstorm counts as a thunderstorm.', 'New \u201cRain level\u201d condition, on by default at moderate rain or heavier. \u201cRain chance\u201d stays as it was; switch it off if you want no reminder for a mere drizzle.', 'Hourly weather icons and labels use the same scale: an hour with under 0.1 mm no longer shows \u201clight rain\u201d, and under 0.5 mm shows drizzle. Before, any trace of forecast rain was labelled light rain, so even a hot dry day showed light rain every hour.'],
   ms:['Peringatan hujan kini menyebut dahulu betapa lebat hujannya: gerimis, hujan ringan, sederhana atau lebat, atau ribut petir, dengan kira-kira bila paling lebat (atau bila ribut bermula), kemudian peluang hujan dan hujan paling banyak dalam sejam. Tahapnya diambil daripada jam paling basah dalam tempoh itu, mengikut skala American Meteorological Society: ringan sehingga 2.5 mm sejam, sederhana 2.6 hingga 7.6 mm, lebat melebihi 7.6 mm; ribut petir dalam ramalan dikira sebagai ribut petir.', 'Syarat baharu \u201cTahap hujan\u201d, aktif secara lalai pada hujan sederhana atau lebih lebat. \u201cPeluang hujan\u201d kekal seperti dahulu; matikannya jika anda tidak mahu peringatan untuk gerimis sahaja.', 'Ikon dan label cuaca setiap jam menggunakan skala yang sama: jam dengan kurang 0.1 mm tidak lagi menunjukkan \u201chujan ringan\u201d, dan kurang 0.5 mm menunjukkan gerimis. Dahulu, sedikit sahaja hujan dalam ramalan sudah dilabel hujan ringan, jadi hari panas dan kering pun menunjukkan hujan ringan setiap jam.']},
  {v:'3.34.0', date:'2026-12-12', time:'09:05',
   zh:['打开 App 时，地点卡片马上显示上次的天气，不用再等网络；新数据到了会自动换上。没网时打开也看得到今天稍早的数字（标明更新时间）。', '详情页加载更快：降雨概率、模式对比图和气象局预报现在跟主预报同时请求，不再排在后面等。'],
   en:['Opening the app now shows each place\u2019s last weather right away instead of waiting for the network; fresh figures replace it as they arrive. Opened without internet, you still see today\u2019s earlier figures (with the time they were updated).', 'The detail page loads faster: rain chance, the model comparison chart and the MetMalaysia forecast are now fetched together with the main forecast instead of after it.'],
   ms:['Apabila aplikasi dibuka, setiap kad lokasi kini terus memaparkan cuaca terakhir tanpa menunggu rangkaian; angka baharu menggantikannya sebaik tiba. Jika dibuka tanpa internet, angka awal hari ini masih dipaparkan (dengan masa ia dikemas kini).', 'Halaman butiran dimuatkan lebih cepat: peluang hujan, carta perbandingan model dan ramalan MetMalaysia kini diambil serentak dengan ramalan utama, bukan selepasnya.']},
  {v:'3.33.2', date:'2026-12-01', time:'13:35',
   zh:['修好：没网时从主屏幕打开的次数，有时会被算到另一个 App 上，现在每个 App 只算自己的。'],
   en:['Fixed: opens from the home screen made without internet were sometimes counted for another app; each app now counts only its own.'],
   ms:['Dibaiki: bukaan dari skrin utama tanpa internet kadangkala dikira untuk aplikasi lain; kini setiap aplikasi hanya mengira bukaannya sendiri.']},
  {v:'3.33.1', date:'2026-12-01', time:'12:19',
   zh:['开始统计从手机主屏幕打开这个 App 的次数（用 GoatCounter，不用 Cookie，不记录个人资料），让我们知道哪些 App 最常用。'],
   en:['The app now counts how often it is opened from the phone’s home screen (with GoatCounter: no cookies, no personal data), so we can see which apps people use most.'],
   ms:['Aplikasi kini mengira berapa kali ia dibuka dari skrin utama telefon (dengan GoatCounter: tanpa kuki, tiada data peribadi), supaya kami tahu aplikasi mana yang paling banyak digunakan.']},
  {v:'3.33.0', date:'2026-11-27', time:'21:23',
   zh:['通知页新增「公告栏」：看 Public InfoBanjir 的洪水预测和洪水警告海报（全部州），以及气象局目前生效的警告，并可一键打开两个网站', 'InfoBanjir 有新公告时会通知你（设置 → 通知里可以关掉），点通知直接打开公告栏'],
   en:['New \u201cNotice board\u201d tab on the Alerts page: Public InfoBanjir\u2019s flood forecast and flood warning posters (every state) and MetMalaysia\u2019s warnings in force, with buttons to open both websites', 'You are told when InfoBanjir posts a new notice (can be turned off under Settings \u2192 Notifications); tapping it opens the board'],
   ms:['Tab \u201cPapan notis\u201d baharu di halaman Makluman: poster ramalan banjir dan amaran banjir Public InfoBanjir (semua negeri) serta amaran MetMalaysia yang berkuat kuasa, dengan butang untuk membuka kedua-dua laman', 'Anda diberitahu apabila InfoBanjir menyiarkan notis baharu (boleh dimatikan di Tetapan \u2192 Makluman); mengetiknya membuka papan notis']},
  {v:'3.32.1', date:'2026-11-13', time:'18:55',
   zh:['警告通知改用最高优先级发送，手机省电时不会再被延后；万一迟到、警告已经结束，标题会写「已结束」'],
   en:['Warnings are now sent at the highest priority so a phone saving power does not hold them back; if one still arrives after the warning has ended, its title says \u201cEnded\u201d'],
   ms:['Amaran kini dihantar pada keutamaan tertinggi supaya telefon yang menjimatkan bateri tidak menangguhkannya; jika masih tiba selepas amaran tamat, tajuknya menyatakan \u201cTamat\u201d']},
  {v:'3.32.0', date:'2026-11-13', time:'00:20',
   zh:['地点详情页右上角新增「分享」：一键把这块地的预报做成图片，直接发 WhatsApp。图片有今天和明天每 2 小时的天气、雨量和下雨机率，接下来 5 天，以及气象局的预报'],
   en:['New \u201cShare\u201d button at the top of each place\u2019s page: turns its forecast into a picture to send on WhatsApp, with today and tomorrow in two-hour blocks (weather, rain, chance of rain), the next five days, and MetMalaysia\u2019s forecast'],
   ms:['Butang \u201cKongsi\u201d baharu di atas halaman setiap tempat: menjadikan ramalannya gambar untuk dihantar melalui WhatsApp, dengan hari ini dan esok setiap dua jam (cuaca, hujan, peluang hujan), lima hari seterusnya dan ramalan MetMalaysia']},
  {v:'3.31.1', date:'2026-11-12', time:'07:42',
   zh:['逐小时列表不再自己跳回「现在」：打开页面后马上滑动，之前会被后到的数据拉回去',
       '气象局官方预报更稳：没网络时查不到县，恢复网络后 1 分钟就会重试（之前要等 6 小时）；刷新失败时保留原来的预报；沙巴、砂拉越对不上县时改用省（Bahagian）预报'],
   en:['The hourly strip no longer jumps back to \u201cnow\u201d by itself: scrolling it right after opening a page used to be undone when more data arrived',
       'MetMalaysia forecast is steadier: a district lookup that failed offline is retried after a minute (it used to wait six hours); a failed refresh keeps the forecast already shown; in Sabah and Sarawak an unmatched district falls back to the division forecast'],
   ms:['Jalur setiap jam tidak lagi melompat sendiri ke \u201csekarang\u201d: menatalnya sejurus selepas membuka halaman dahulu dibatalkan apabila data lain tiba',
       'Ramalan MetMalaysia lebih stabil: carian daerah yang gagal semasa luar talian dicuba semula selepas seminit (dahulu enam jam); muat semula yang gagal mengekalkan ramalan sedia ada; di Sabah dan Sarawak, daerah yang tidak sepadan menggunakan ramalan bahagian']},
  {v:'3.31.0', date:'2026-11-11', time:'15:04',
   zh:['地点详情页新增「气象局官方预报」：MetMalaysia 对这个县未来 7 天的早／午／晚预报和最高／最低温，可以跟各个模型对照'],
   en:['Each place\u2019s page now shows MetMalaysia\u2019s own 7-day forecast for its district: morning, afternoon and night, with the low and high, to compare with the models'],
   ms:['Halaman setiap tempat kini menunjukkan ramalan 7 hari MetMalaysia untuk daerahnya: pagi, petang dan malam, dengan suhu terendah dan tertinggi, untuk dibandingkan dengan model']},
  {v:'3.30.2', date:'2026-11-11', time:'14:01',
   zh:['修好：地图最下面一小截被底部导航栏盖住，来源说明的第二行看不到；来源说明也缩短成一行'],
   en:['Fixed: the bottom of the map sat just under the navigation bar, hiding the second line of the credits; the credits are also shorter now'],
   ms:['Dibaiki: bahagian bawah peta terlindung sedikit oleh bar navigasi, menyembunyikan baris kedua kredit; kredit juga kini lebih pendek']},
  {v:'3.30.1', date:'2026-11-11', time:'13:53',
   zh:['天气图层写清楚了：雷达看的是正在下的雨，卫星看的是云；选单、时间轴和图例都有说明，最新一帧会标「最新」'],
   en:['The weather layers now say what they show: radar is rain falling now, satellite is cloud; the menu, timeline and legend explain it, and the newest frame is marked \u201clatest\u201d'],
   ms:['Lapisan cuaca kini menerangkan apa yang ditunjukkan: radar ialah hujan yang sedang turun, satelit ialah awan; menu, garis masa dan petunjuk menerangkannya, dan imej terbaharu ditanda \u201cterkini\u201d']},
  {v:'3.30.0', date:'2026-11-11', time:'13:36',
   zh:['地图新增「天气图层」（左下角按钮）：MetMalaysia 雷达看过去 1 小时的雨区，日本气象厅 Himawari 卫星看过去 3 小时的云（红外或可见光）',
       '按 ▶ 播放动画，看雨和云往哪里移动；图层默认关着，用到时才下载'],
   en:['New weather layers on the map (button at bottom left): MetMalaysia radar shows rain over the last hour, and JMA\u2019s Himawari satellite shows cloud over the last 3 hours (infrared or visible)',
       'Press \u25b6 to play them and see where the rain and cloud are heading; layers are off until you choose one, and only then downloaded'],
   ms:['Lapisan cuaca baharu pada peta (butang di kiri bawah): radar MetMalaysia menunjukkan hujan sejam lepas, dan satelit Himawari JMA menunjukkan awan 3 jam lepas (inframerah atau cahaya nampak)',
       'Tekan \u25b6 untuk memainkannya dan lihat ke mana hujan dan awan bergerak; lapisan ditutup sehingga anda memilih satu, dan hanya dimuat turun ketika itu']},
  {v:'3.29.2', date:'2026-11-11', time:'08:56',
   zh:['新版本通知变短了：只写版本号和「点开查看更新内容」，改了什么在打开 App 后完整显示'],
   en:['New version notices are shorter: just the version and \u201cTap to see what\u2019s new\u201d; the changes are shown in full when the app opens'],
   ms:['Makluman versi baharu lebih ringkas: hanya nombor versi dan \u201cKetik untuk lihat apa yang baharu\u201d; perubahan ditunjukkan sepenuhnya apabila aplikasi dibuka']},
  {v:'3.29.1', date:'2026-11-11', time:'07:49',
   zh:['「关于」新增隐私说明：写明存在手机里的是什么、同步到服务器的是什么、不存什么，以及关掉提醒后怎么处理'],
   en:['About now has a privacy note: what stays on the phone, what is synced to the server, what is not kept, and what happens when Reminders are turned off'],
   ms:['Perihal kini mempunyai nota privasi: apa yang kekal dalam telefon, apa yang disegerakkan ke pelayan, apa yang tidak disimpan, dan apa yang berlaku apabila Peringatan dimatikan']},
  {v:'3.29.0', date:'2026-11-11', time:'07:34',
   zh:['新版本推出时会通知你，写出版本号和改了什么；点开通知就会更新',
       '开关在「通知提醒」最下面；如果你已经打开过新版本，就不会再收到这条通知'],
   en:['You are now notified when a new version comes out, with its number and what changed; tap the notice to update',
       'The switch is at the bottom of Reminders; if you have already opened the new version, you are not told'],
   ms:['Anda kini dimaklumkan apabila versi baharu keluar, dengan nombor versi dan perubahannya; ketik makluman untuk mengemas kini',
       'Suisnya di bahagian bawah Peringatan; jika anda sudah membuka versi baharu itu, anda tidak dimaklumkan']},
  {v:'3.28.2', date:'2026-11-08', time:'19:44',
   zh:['修好：预报服务限流时，App 会立刻加倍重新请求（对比图甚至一次多发 8 个），让限流更严重；现在只有真正需要时才重试',
       '预报服务限流时，会照实说明并在限流结束后自动重新载入，不再误导你去检查网络',
       '修好：地图载入失败时，标题还停在「我的地点」',
       '服务器把河水检查分到另一个时段跑，每一轮都留出更多余量，通知更不容易因为超时而发不出去'],
   en:['Fixed: when the forecast service was limiting requests, the app immediately asked again (eight times over for the compare chart), making it worse; it now retries only when that can help',
       'When the forecast service is limiting requests the app now says so and reloads by itself once the limit is over, instead of telling you to check your connection',
       'Fixed: if the map failed to load, the title still said My Locations',
       'The server now checks river levels in a round of their own, leaving more headroom in each round so notifications are less likely to be held up'],
   ms:['Dibaiki: apabila perkhidmatan ramalan mengehadkan permintaan, aplikasi terus meminta semula (lapan kali ganda untuk carta perbandingan) dan memburukkannya; kini ia hanya mencuba semula apabila berguna',
       'Apabila perkhidmatan ramalan mengehadkan permintaan, aplikasi kini memberitahu dengan jelas dan memuat semula sendiri selepas had tamat, bukan menyuruh anda menyemak sambungan',
       'Dibaiki: jika peta gagal dimuatkan, tajuk masih menunjukkan Lokasi Saya',
       'Pelayan kini menyemak paras sungai dalam pusingan tersendiri, memberi lebih ruang dalam setiap pusingan supaya makluman kurang berkemungkinan tertangguh']},
  {v:'3.28.1', date:'2026-11-08', time:'19:05',
   zh:['修好：从地图页打开提醒、设置或地块详情时，地图的版权标示（Leaflet、Esri）会浮在页面上'],
   en:['Fixed: opening Reminders, Settings or a location from the map left the map\u2019s credit line (Leaflet, Esri) floating over the page'],
   ms:['Dibaiki: membuka Peringatan, Tetapan atau sesuatu lokasi dari peta meninggalkan baris kredit peta (Leaflet, Esri) terapung di atas halaman']},
  {v:'3.28.0', date:'2026-11-08', time:'18:32',
   zh:['新增连续降雨警告：MetMalaysia 对地块所在的区发出连续降雨警告时通知你，写出等级（注意、恶劣天气、危险）和期限；等级升高或期限延长时再通知，原样重发的不再通知',
       '通知变短了：标题直接写地块名，内容只写时间和区名，河水通知只留站名、距离和水位数字',
       '修好：森美兰的地块收不到雷暴警告；砂拉越和沙巴有些县的雷暴警告配对不到'],
   en:['New continuous rain warnings: when MetMalaysia issues one for a location\u2019s district you are told its level (Alert, Bad weather, Danger) and how long it lasts; again if the level rises or it is extended, not for an unchanged reissue',
       'Shorter notifications: the location is in the title, the body has just the times and the district, and river alerts keep only the station, distance and levels',
       'Fixed: locations in Negeri Sembilan never got thunderstorm warnings, and some districts in Sarawak and Sabah were not matched'],
   ms:['Amaran hujan berterusan baharu: apabila MetMalaysia mengeluarkannya untuk daerah lokasi anda, anda diberitahu tahapnya (Waspada, Buruk, Bahaya) dan tempohnya; sekali lagi jika tahap naik atau dilanjutkan, bukan untuk keluaran semula yang sama',
       'Makluman lebih ringkas: nama lokasi dalam tajuk, kandungan hanya masa dan daerah, dan amaran sungai hanya nama stesen, jarak dan paras',
       'Dibaiki: lokasi di Negeri Sembilan tidak pernah menerima amaran ribut petir, dan sesetengah daerah di Sarawak dan Sabah tidak dipadankan']},
  {v:'3.27.0', date:'2026-11-08', time:'17:22',
   zh:['新的底部导航栏：地点 · 地图 · ＋ · 通知 · 设置',
       '新增「通知」：这台手机收到的每条通知都会留在这里 30 天（最多 100 条），未读的会显示数字；点一下可以打开那块地，或看完整内容',
       '语言和使用说明搬进「设置」',
       '更新记录现在写出每一版的日期和时间（马来西亚时间）',
       '修好：每一页底部都有一道渐暗，最下面还露出一截白色横条'],
   en:['New navigation bar at the bottom: Saved · Map · + · Alerts · Settings',
       'New Alerts tab: every notification this phone receives stays there for 30 days (100 at most), with a count of unread ones; tap one to open its location or read it in full',
       'Language and Help have moved into Settings',
       'The update history now shows the date and time of each version (Malaysian time)',
       'Fixed: the bottom of every page was shaded dark, with the edge of a white bar showing below it'],
   ms:['Bar navigasi baharu di bawah: Lokasi · Peta · + · Makluman · Tetapan',
       'Tab Makluman baharu: setiap makluman yang diterima telefon ini disimpan di sana selama 30 hari (paling banyak 100), dengan bilangan yang belum dibaca; ketik untuk membuka lokasinya atau membacanya sepenuhnya',
       'Bahasa dan Panduan kini dalam Tetapan',
       'Sejarah kemas kini kini menunjukkan tarikh dan masa setiap versi (waktu Malaysia)',
       'Dibaiki: bahagian bawah setiap halaman berlorek gelap, dengan hujung bar putih kelihatan di bawahnya']},
  {v:'3.26.2', date:'2026-11-08', time:'16:54',
   zh:['「关于」的数据来源补上 MetMalaysia（雷暴警告、雷达）、data.gov.my、JPS（河流水位）和 OpenStreetMap（地块所在的区）'],
   en:['The data sources in About now list MetMalaysia (thunderstorm warnings, radar), data.gov.my, JPS (river levels) and OpenStreetMap (each location\u2019s district)'],
   ms:['Sumber data dalam Perihal kini menyenaraikan MetMalaysia (amaran ribut petir, radar), data.gov.my, JPS (paras sungai) dan OpenStreetMap (daerah setiap lokasi)']},
  {v:'3.26.1', date:'2026-11-08', time:'16:42',
   zh:['修好：河水提醒读取 JPS 数据太耗时，可能让同一轮的定时提醒和雷暴警告一起发不出去；现在只读需要的部分'],
   en:['Fixed: reading the JPS river data took long enough that it could stop that round\u2019s reminders and storm warnings from going out; only the part needed is read now'],
   ms:['Dibaiki: membaca data sungai JPS mengambil masa terlalu lama sehingga boleh menghalang peringatan dan amaran ribut pusingan itu daripada dihantar; kini hanya bahagian yang diperlukan dibaca']},
  {v:'3.26.0', date:'2026-11-08', time:'16:40',
   zh:['新增雷达提醒：MetMalaysia 雷达看到强降雨（每小时 >20 mm）往你的地块移过来时通知你，写明从哪个方向来、多远、大约几点到',
       '新增河水提醒：地块 10 km 内的 JPS 水位站达到「警告」或「危险」水位时通知你',
       '「雷暴提醒」改名为「恶劣天气提醒」，四种来源各有开关，地块的开关共用'],
   en:['New radar alerts: when MetMalaysia\u2019s radar shows heavy rain (over 20 mm an hour) moving towards a location, you are told which direction it is coming from, how far it is and roughly when it will arrive',
       'New river alerts: when a JPS river station within 10 km of a location reaches its Warning or Danger level',
       '\u201cStorm alerts\u201d is now \u201cSevere weather alerts\u201d, with a switch for each of the four sources and one switch per location for all of them'],
   ms:['Amaran radar baharu: apabila radar MetMalaysia menunjukkan hujan lebat (lebih 20 mm sejam) bergerak ke arah lokasi anda, anda diberitahu dari arah mana, sejauh mana dan anggaran masa tiba',
       'Amaran sungai baharu: apabila stesen sungai JPS dalam lingkungan 10 km dari lokasi mencapai paras Amaran atau Bahaya',
       '\u201cAmaran ribut\u201d kini \u201cAmaran cuaca buruk\u201d, dengan suis bagi setiap empat sumber dan satu suis bagi setiap lokasi untuk semuanya']},
  {v:'3.25.0', date:'2026-11-08', time:'11:07',
   zh:['新增雷暴提醒（在「通知提醒」最下面，逐块地打开）',
       'MetMalaysia 对地块所在的区发出雷暴警告时会通知你，写明从几点到几点有效、几点发布；只限马来西亚的地块，所在的区会显示在地块名下面',
       '7 个模式里有 3 个以上显示未来 3 小时有雷雨时也会提醒，并写明几个模式同意；这是模式推测，不是官方警告，同一块地 3 小时内最多一次'],
   en:['New storm alerts (at the bottom of Reminders, switched on per location)',
       'You are told when MetMalaysia issues a thunderstorm warning for a location\u2019s district, with the time it is in effect from and until and when it was issued; Malaysian locations only, and the district is shown under each location\u2019s name',
       'You are also told when 3 or more of the 7 models show thunderstorms in the next 3 hours, with how many agreed; this is a model estimate, not an official warning, and comes at most once every 3 hours per location'],
   ms:['Amaran ribut baharu (di bahagian bawah Peringatan, dihidupkan bagi setiap lokasi)',
       'Anda diberitahu apabila MetMalaysia mengeluarkan amaran ribut petir untuk daerah sesuatu lokasi, dengan masa ia berkuat kuasa dari dan hingga serta masa dikeluarkan; lokasi di Malaysia sahaja, dan daerah ditunjukkan di bawah nama setiap lokasi',
       'Anda juga diberitahu apabila 3 atau lebih daripada 7 model menunjukkan ribut petir dalam 3 jam akan datang, dengan bilangan model yang bersetuju; ini anggaran model, bukan amaran rasmi, dan paling banyak sekali setiap 3 jam bagi setiap lokasi']},
  {v:'3.24.0', date:'2026-10-13', time:'10:55',
   zh:['「关于」里的版本号旁边会显示这一版的更新日期和时间'],
   en:['About shows the date and time of this update next to the version'],
   ms:['Perihal menunjukkan tarikh dan masa kemas kini ini di sebelah versi']},
  {v:'3.23.0', date:'2026-10-13', time:'10:21',
   zh:['更新说明现在会写出每一版的发布日期',
       '在「关于」里可以随时查看全部更新记录'],
   en:['The release notes now show the date of each version',
       'The full list of updates is available any time from About'],
   ms:['Nota keluaran kini menunjukkan tarikh setiap versi',
       'Senarai penuh kemas kini boleh dilihat bila-bila masa dari Perihal']},
  {v:'3.22.2', date:'2026-10-09', time:'07:23',
   zh:['「定位到我」和用 GPS 加地点更准了：以前直接用手机给的第一个位置，那常常是 Wi-Fi 或基站估的，可能差几百米；现在会等几秒、取最准的那个（最多 15 秒）',
       '地图上的蓝点外面多了一圈，圈的大小就是误差范围',
       '精度超过 ±100 米时会提醒你到室外，或打开手机设置里的「精确位置」'],
   en:['\u201cLocate me\u201d and adding a location by GPS are more accurate: they used to take the phone\u2019s first reading, often a Wi-Fi or cell-tower estimate hundreds of metres out; they now wait a few seconds for the best fix (15 s at most)',
       'The blue dot on the map now has a ring around it showing how far off the reading may be',
       'If the reading is worse than \u00b1100 m you are told to step outside or switch on Precise Location in your phone settings'],
   ms:['\u201cCari lokasi saya\u201d dan menambah lokasi dengan GPS kini lebih tepat: dahulu ia mengambil bacaan pertama telefon, selalunya anggaran Wi-Fi atau menara sel yang tersasar ratusan meter; kini ia menunggu beberapa saat untuk bacaan terbaik (paling lama 15 saat)',
       'Titik biru pada peta kini dikelilingi bulatan yang menunjukkan julat ralat bacaan',
       'Jika bacaan lebih teruk daripada \u00b1100 m, anda diminta keluar ke kawasan lapang atau menghidupkan Lokasi Tepat dalam tetapan telefon']},
  {v:'3.22.1', date:'2026-10-08', time:'19:26',
   zh:['修好：换了语言、单位或地块的模式之后，提醒还是用旧的语言、单位和模式发出来；现在一改就会同步到服务器',
       '修好：模式准度核对进行中时离开 App、过一阵再回来，那张卡会一直停在「正在取…」',
       '修好：某个模式没有当前气温时，详情页顶部会写成 0°；现在显示 —'],
   en:['Fixed: after changing language, units or a location’s model, reminders kept arriving in the old language, units and model; the change now reaches the server straight away',
       'Fixed: leaving the app while the model accuracy check was running, and coming back later, left that card stuck on loading',
       'Fixed: a model with no current temperature showed 0° at the top of the detail page; it now shows —'],
   ms:['Dibaiki: selepas menukar bahasa, unit atau model sesuatu lokasi, peringatan masih tiba dalam bahasa, unit dan model lama; perubahan kini terus sampai ke pelayan',
       'Dibaiki: meninggalkan aplikasi semasa semakan ketepatan model berjalan, kemudian kembali, menyebabkan kad itu tersekat pada memuatkan',
       'Dibaiki: model tanpa suhu semasa memaparkan 0° di atas halaman butiran; kini memaparkan —']},
  {v:'3.22.0', date:'2026-09-30', time:'18:57',
   zh:['更新检查改成看网站上的 index.html 有没有新版本：以后每次上传新版，打开中的 App 都会自己发现并更新，不需要再手动改任何版本号',
       '修好：更新后偶尔会「一半新、一半旧」（新的页面配上旧的程序），现在每个文件都跟着页面的版本走'],
   en:['Update checks now look at whether a newer index.html is live: every new upload is picked up by open apps on its own, with no version number to change by hand',
       'Fixed: an update could occasionally come out half new, half old (the new page running the old code); every file now follows the page\u2019s revision'],
   ms:['Semakan kemas kini kini melihat sama ada index.html yang lebih baharu sudah ada: setiap muat naik baharu dikesan sendiri oleh aplikasi yang sedang dibuka, tanpa perlu menukar nombor versi',
       'Dibaiki: kemas kini kadangkala separuh baharu, separuh lama (halaman baharu dengan kod lama); kini setiap fail mengikut versi halaman']},
  {v:'3.21.1', date:'2026-09-30', time:'16:13',
   zh:['拿掉了下雨、太阳、云和星星的背景动画，比较省电；每种天气的背景颜色照旧，启动画面也保留'],
   en:['Removed the rain, sun, cloud and star background animations to save battery; each weather keeps its background colour, and the splash screen stays'],
   ms:['Animasi latar hujan, matahari, awan dan bintang dibuang untuk menjimatkan bateri; warna latar setiap cuaca kekal, dan skrin pembuka dikekalkan']},
  {v:'3.21.0', date:'2026-09-30', time:'16:02',
   zh:['以后更新不用清缓存、也不用关掉重开：刚打开或回到 App 时自动换成新版本，并回到你原来那一页；正在操作时只在底部提示，不会打断你',
       '打开 App 时有启动画面',
       '「关于」里加了 Created by Bryan Woo 和二维码：别人扫一下就能用手机浏览器直接打开这个 App，也可以直接分享链接'],
   en:['Updates no longer need a cleared cache or a close-and-reopen: the app switches to the new version when it is opened or brought back, and returns you to the page you were on; while you are busy it only offers the update at the bottom, without interrupting',
       'A splash screen when the app opens',
       'About now shows Created by Bryan Woo and a QR code: anyone can scan it to open the app straight in a phone browser, or you can share the link'],
   ms:['Kemas kini tidak lagi perlu cache dikosongkan atau aplikasi ditutup dan dibuka semula: aplikasi bertukar ke versi baharu apabila dibuka atau dikembalikan, dan membawa anda kembali ke halaman tadi; semasa anda sibuk ia hanya menawarkan kemas kini di bawah tanpa mengganggu',
       'Skrin pembuka apabila aplikasi dibuka',
       'Perihal kini memaparkan Created by Bryan Woo dan kod QR: sesiapa boleh mengimbasnya untuk membuka aplikasi terus dalam pelayar telefon, atau anda boleh berkongsi pautan']},
  {v:'3.20.0', date:'2026-09-30', time:'08:16',
   zh:['地块多的时候，提醒改成紧凑排版：按条件分组、一行放好几个地块、最严重的排最前面，弹出来就能看到最要紧的',
       '「每天摘要」的提醒把降雨机率最高的地块排最前面，标题直接写出最高值',
       '点开提醒会进到 App 里的一页，列出这条提醒涵盖的每个地块和完整数字，点任何一个地块就能进去看'],
   en:['With many locations, reminders are now compact: grouped by limit, several locations to a line, worst first, so the banner shows what matters most',
       'Daily summary reminders put the wettest location first and show the peak in the title',
       'Tapping a reminder opens a page in the app listing every location it covers with the full figures; tap any one to open it'],
   ms:['Dengan banyak lokasi, peringatan kini padat: dikumpul mengikut had, beberapa lokasi sebaris, paling teruk dahulu, jadi sepanduk menunjukkan yang paling penting',
       'Peringatan ringkasan harian meletakkan lokasi paling basah di hadapan dan menunjukkan nilai tertinggi dalam tajuk',
       'Mengetik peringatan membuka halaman dalam aplikasi yang menyenaraikan setiap lokasi berserta angka penuh; ketik mana-mana untuk membukanya']},
  {v:'3.19.0', date:'2026-09-30', time:'08:05',
   zh:['「模式准度」改成真正的预报准度：比较各模式提前 1 天、提前 3 天的预报。以前量到的是起始分析，会把排名排错——在吉隆坡，旧方法排第一的 ECMWF，真正的提前 1 天预报只排第三',
       '每张卡和详情页都写着「更新于几点」；超过三小时的数据会变灰并写明多久以前。App 回到前台时，超过半小时的数据会自动重新读取',
       '切换单位或模式时，慢回来的旧数据不会再盖掉新数据（例如卡片卡在 30° 而不是 86°F）',
       '某个模式在这天没有数据、或只有部分小时时，图表下面会写明；模式之间的差异只用完整一天来比',
       '存储的资料有一笔坏掉时，App 照样能打开，好的地块都还在',
       '地图函式库改成打开地图时才载入，列表更快出来；载入失败会提示并可重试',
       '第一次打开时先选语言；可以放大缩小画面；灰色小字更清楚；按钮更好按',
       '改名时打的字不会被刷新吃掉；两个分页同时开着不会互相覆盖；存储失败会提示'],
   en:['\u201cModel accuracy\u201d now measures real forecasts, made 1 and 3 days ahead. It used to measure starting analyses and could rank models wrongly \u2014 in Kuala Lumpur the old method put ECMWF first, while in real 1-day forecasts it came third',
       'Every card and the detail page say when they were updated; data older than three hours is greyed and says how old. Coming back to the app re-reads anything older than half an hour',
       'Changing units or model can no longer leave an older reply on screen (e.g. a card stuck on 30\u00b0 instead of 86\u00b0F)',
       'The chart says when a model has no data, or only part of the day; the spread between models uses full days only',
       'A damaged entry in saved data no longer stops the app from opening, and the good locations are all still there',
       'The map library loads when the map is opened, so the list appears sooner; if it fails to load you are told and can retry',
       'Choose your language on first launch; pinch-zoom works; dim text is easier to read; buttons are easier to tap',
       'Typing in the rename box is no longer wiped by a refresh; two open tabs no longer overwrite each other; a failed save is reported'],
   ms:['\u201cKetepatan model\u201d kini mengukur ramalan sebenar, dibuat 1 dan 3 hari lebih awal. Dahulu ia mengukur analisis permulaan dan boleh menyusun model dengan salah \u2014 di Kuala Lumpur kaedah lama meletakkan ECMWF di tempat pertama, sedangkan dalam ramalan 1 hari sebenar ia ketiga',
       'Setiap kad dan halaman butiran menyatakan masa kemas kini; data lebih tiga jam dikelabukan dan dinyatakan umurnya. Kembali ke aplikasi membaca semula data lebih setengah jam',
       'Menukar unit atau model tidak lagi meninggalkan jawapan lama di skrin (cth. kad tersekat pada 30\u00b0 bukannya 86\u00b0F)',
       'Carta menyatakan apabila sesuatu model tiada data atau hanya sebahagian hari; perbezaan antara model menggunakan hari penuh sahaja',
       'Satu entri rosak dalam data tersimpan tidak lagi menghalang aplikasi dibuka, dan lokasi yang baik masih ada',
       'Pustaka peta dimuatkan apabila peta dibuka, jadi senarai muncul lebih cepat; jika gagal, anda diberitahu dan boleh cuba lagi',
       'Pilih bahasa semasa pelancaran pertama; zum cubit berfungsi; teks malap lebih jelas; butang lebih mudah ditekan',
       'Teks dalam kotak nama tidak lagi hilang semasa segar semula; dua tab tidak lagi menulis ganti satu sama lain; kegagalan simpan dimaklumkan']},
  {v:'3.18.0', date:'2026-09-30', time:'07:45',
   zh:['跨午夜的提醒时段（例如 22:00–02:00）现在读的是当晚到次日凌晨那几个小时。以前会读错小时',
       '把某个地块用到的时段全部关掉后，服务器上的旧提醒会一并撤掉。以前旧排程会留着继续发',
       '一小时内都取不到某地块的预报时，会发一条「暂时查不到预报」，不再沉默——沉默容易被当成没事',
       '只讲一个地块的提醒，点开会直接打开那个地块',
       '提醒设置页写明了：提醒里的数字用的是每个地块自己选的模式',
       '没有 randomUUID 的旧手机，以前永远登记不上提醒，现在可以了',
       '同步失败会自动重试几次；服务器端也更严格地检查推送密钥'],
   en:['Reminder windows that cross midnight (e.g. 22:00\u201302:00) now read that evening and the early hours after it; they used to read the wrong hours',
       'Switching off every window a location uses now withdraws its reminders from the server; the old schedule used to stay and keep sending',
       'If a location\u2019s forecast cannot be fetched for a whole hour, a \u201cforecast unavailable\u201d notice is sent instead of silence, which could be mistaken for all clear',
       'A reminder about a single location opens that location when tapped',
       'The reminder page now says that reminder figures use each location\u2019s own model',
       'Older phones without randomUUID could never register for reminders; now they can',
       'Failed syncs retry a few times on their own, and the server checks push keys more strictly'],
   ms:['Tempoh peringatan yang merentasi tengah malam (cth. 22:00\u201302:00) kini membaca malam itu dan awal pagi selepasnya; dahulu ia membaca jam yang salah',
       'Mematikan semua tempoh yang digunakan sesuatu lokasi kini menarik balik peringatannya dari pelayan; jadual lama dahulu kekal dan terus menghantar',
       'Jika ramalan sesuatu lokasi tidak dapat diperoleh selama sejam, notis \u201cramalan tidak dapat diperoleh\u201d dihantar, bukan diam',
       'Peringatan tentang satu lokasi membuka lokasi itu apabila diketik',
       'Halaman peringatan kini menyatakan angka peringatan menggunakan model setiap lokasi',
       'Telefon lama tanpa randomUUID tidak pernah dapat mendaftar; kini boleh',
       'Penyegerakan yang gagal dicuba semula beberapa kali, dan pelayan menyemak kunci push dengan lebih ketat']},
  {v:'3.17.0', date:'2026-09-30', time:'06:52',
   zh:['同一时段的提醒合成一条通知，列出所有地块。以前每个地块各发一条，而且会互相覆盖——十个地块只看得到最后一个',
       '晚上设的提醒现在讲的是接下来的时段。以前晚上九点提醒「早上时段」，报的是当天已经过去的那个早上',
       '提醒发送失败（网络或服务器一时不通）会在一小时内自动补发，不再当天直接丢掉',
       '提醒里的数字跟 App 对得上：地块选了哪个模式，提醒就用哪个模式；降雨机率照旧来自 Best Match',
       '服务器加了防护：只接受真正的推送服务，限制请求大小和设备数量',
       '更新下载不完整时，不会再把离线版本弄坏'],
   en:['Reminders for the same window now arrive as one notification listing every location. Each location used to get its own, and they replaced each other \u2014 with ten locations you only saw the last one',
       'An evening reminder now describes the window still ahead. A 9 pm reminder for the morning window used to report the morning that had already gone',
       'A reminder that fails to send (network or server hiccup) is retried for up to an hour instead of being lost for the day',
       'Reminder figures match the app: each location uses the model it is set to, with chance of rain still from Best Match',
       'The server now accepts only real push services and limits request size and device count',
       'An incomplete update download can no longer break the offline copy'],
   ms:['Peringatan untuk tempoh yang sama kini tiba sebagai satu pemberitahuan yang menyenaraikan semua lokasi. Dahulu setiap lokasi mendapat satu, dan ia saling menggantikan \u2014 dengan sepuluh lokasi anda hanya nampak yang terakhir',
       'Peringatan waktu malam kini menerangkan tempoh yang akan datang. Dahulu peringatan jam 9 malam untuk tempoh pagi melaporkan pagi yang sudah berlalu',
       'Peringatan yang gagal dihantar dicuba semula sehingga sejam, tidak lagi hilang untuk hari itu',
       'Angka dalam peringatan sepadan dengan aplikasi: setiap lokasi guna model yang ditetapkan, kebarangkalian hujan masih dari Best Match',
       'Pelayan kini hanya menerima perkhidmatan push sebenar dan mengehadkan saiz permintaan serta bilangan peranti',
       'Muat turun kemas kini yang tidak lengkap tidak lagi merosakkan salinan luar talian']},
  {v:'3.16.1', date:'2026-09-29', time:'23:32',
   zh:['修好设置页滑不顺：在弹层里往下滑会被误判成下拉刷新，刷新逻辑再把弹层自己的滚动挡掉。现在弹层和覆盖页一律不触发下拉刷新',
       '全 App 的滚动更顺了：挡滚动的监听器以前一直挂着，现在只在真的在拖动或下拉时才挂',
       '修好今天那句白话结论说错话：它只看当前时间之后，却写「全天无雨」——明明早上下过 1.1mm。现在写「接下来降雨机率低」',
       '「无雨」改成「降雨机率低」：机率 49% 也会被判成这一类，说死了不负责任',
       '降雨那一页加了一行说明：柱子是所选模式的雨量，百分比来自 Best Match',
       '排版页拖动结束时不会再误触到那一行的开关'],
   en:['Fixed the settings page scrolling badly: a downward swipe inside a sheet was read as a pull-to-refresh, and the refresh logic then blocked the sheet\u2019s own scroll. Sheets and overlay pages no longer arm the pull',
       'Scrolling is smoother everywhere: the listener that blocks scrolling used to stay attached at all times, and is now attached only while a drag or pull is actually running',
       'Fixed today\u2019s plain-language line contradicting the page: it only looks at the hours ahead but said \u201cno rain all day\u201d with 1.1 mm already fallen. It now says \u201clow chance from here on\u201d',
       '\u201cNo rain\u201d became \u201clow chance of rain\u201d \u2014 a 49% hour landed in that branch, and stating it as a fact was not honest',
       'The precipitation view now says where its two numbers come from: bars are the selected model\u2019s amounts, percentages are Best Match',
       'Ending a drag in the layout editor no longer flips that row\u2019s switch'],
   ms:['Membaiki halaman tetapan yang sukar diskrol: leretan ke bawah dalam helaian disalahanggap sebagai tarik-untuk-muat-semula, dan logik itu menyekat skrol helaian itu sendiri',
       'Skrol lebih lancar di seluruh aplikasi: pendengar yang menyekat skrol kini dipasang hanya semasa seretan atau tarikan benar-benar berjalan',
       'Membaiki ayat ringkas hari ini yang bercanggah: ia hanya melihat jam di hadapan tetapi menulis \u201ctiada hujan sepanjang hari\u201d sedangkan 1.1 mm sudah turun',
       '\u201cTiada hujan\u201d ditukar kepada \u201ckebarangkalian hujan rendah\u201d',
       'Paparan hujan kini menyatakan sumber kedua-dua nombornya',
       'Menamatkan seretan dalam penyunting susunan tidak lagi menogol suis baris itu']},
  {v:'3.16.0', date:'2026-09-29', time:'23:08',
   zh:['详情页现在可以自己排版：设置 → 详情页排版，长按一行拖动排序，右边的开关决定显示或隐藏',
       '喷药看风、收成看雨——把你最常看的那块拖到最上面就好，不用每次滑到下面去找',
       '可排的有八块：一句白话结论、实况、十天、数据卡片、当天数据格、气温对比图、降雨概率图、准确度',
       '顶部的温度和日期条固定不动，所以不管怎么排都不会卡在某一天出不来',
       '以后新增的卡片会自动出现在你的排版里，不用重排'],
   en:['The detail page can be rearranged: Settings \u2192 Detail page layout. Press and hold a row to drag it; the switch on the right shows or hides that section',
       'Spraying wants wind, harvesting wants rain \u2014 put the section you actually open the page for at the top instead of scrolling to it',
       'Eight sections can be moved: the plain-language line, Conditions, ten days, data cards, day figures, the temperature comparison, the rain chance chart, accuracy',
       'The temperature header and the date strip stay fixed, so no arrangement can strand you on one day',
       'Sections added in later releases appear in your arrangement on their own \u2014 no need to redo it']},
  {v:'3.15.1', date:'2026-09-29', time:'22:30',
   zh:['十天卡片挪到实况卡片正下方，跟 iPhone 一样——小时和十天是同一个问题的两个尺度，本来就该连着看；数据格子和对比图往下挪'],
   en:['The ten-day card now sits directly under the Conditions card, the way iPhone has it \u2014 hours and days are the same question at two scales, so they belong together; the data cards and comparison charts moved down'],
   ms:['Kad sepuluh hari kini betul-betul di bawah kad Keadaan, sama seperti iPhone \u2014 jam dan hari ialah soalan sama pada dua skala; kad data dan graf perbandingan turun ke bawah']},
  {v:'3.15.0', date:'2026-09-29', time:'22:22',
   zh:['切到水滴，小时条变成降雨强度柱：柱高就是雨量，全天同一把尺，底下是降雨机率',
       '切到风，小时条变成一条贯穿全天的风速曲线，现在之前虚线、现在一个圆点，浅色带是阵风',
       '每小时的风向箭头现在是真的风向，按当时风往哪吹转',
       '气温页不再显示降雨百分比（那是降雨页的事）',
       '十天列表跟着切换：降雨看当天逐时柱状 + 总雨量 + 机率，风看曲线 + 风速范围',
       '十天那个「未来 10 天」标题拿掉了，十行日期本来就说得清楚'],
   en:['The droplet tab turns the hourly strip into precipitation bars \u2014 bar height is the amount, one scale for the whole day, chance of rain underneath',
       'The wind tab turns it into one speed line across the day: dashed before now, a dot at now, a lighter band for gusts',
       'The hourly wind arrows now show the real direction for that hour',
       'The temperature tab no longer prints rain percentages \u2014 those belong to the rain tab',
       'The ten-day list follows the same switch: hourly bars + total + chance for rain, a line + a speed range for wind',
       'Dropped the \u201cNext 10 days\u201d heading; ten dated rows already say it']},
  {v:'3.14.0', date:'2026-09-29', time:'22:03',
   zh:['详情页重新排序，学 iOS 天气：实况小时条排在前面，十天概览接着，多模式对比图挪到下面',
       '实况卡片加了气温 / 降雨 / 风速三个切换，按一下就看接下来每小时的那一项',
       '风速视图的每小时图标换成风向箭头'],
   en:['The detail page follows iOS Weather\u2019s order now: the hourly Conditions card first, the ten-day list next, the model-comparison charts moved further down',
       'The Conditions card has temperature / precipitation / wind toggles \u2014 tap one to read that metric hour by hour',
       'On the wind view each hour shows a direction arrow instead of a weather icon']},
  {v:'3.13.1', date:'2026-09-29', time:'21:50',
   zh:['风向与气压两张卡片重做：密齿刻度环，风向用「来向圆点 + 去向箭头」，四个方位都标'],
   en:['Rebuilt the wind and pressure cards: a proper tick ring, wind shown as a dot for where it comes from and an arrow for where it goes'],
   ms:['Kad angin dan tekanan dibina semula: cincin penanda sebenar, angin ditunjuk dengan titik arah datang dan anak panah arah tuju']},
  {v:'3.13.0', date:'2026-09-29', time:'21:42',
   zh:['详情页顶部加了一句白话结论，例如「下午有雨，最高 86%」——不用自己从一堆数字里推',
       '数据格子改成卡片：风向罗盘、气压表盘、日出日落弧线、紫外线色阶条',
       '加回十天概览，而且现在可以点，点哪天就看哪天',
       '补上能见度与露点'],
   en:['A plain-language line at the top of the detail page, e.g. "Rain in the afternoon, peaking at 86%"',
       'The data cells became cards: a wind compass, a pressure dial, a sunrise arc, a UV scale',
       'The ten-day overview is back, and tapping a row now selects that day',
       'Added visibility and dew point'],
   ms:['Satu baris kesimpulan di atas halaman perincian, contoh "Hujan petang, tertinggi 86%"',
       'Sel data menjadi kad: kompas angin, tolok tekanan, lengkung matahari, skala UV',
       'Gambaran sepuluh hari kembali, dan mengetik baris kini memilih hari itu',
       'Menambah penglihatan dan takat embun']},
  {v:'3.12.0', date:'2026-09-29', time:'21:25',
   zh:['修好「当前实况」里降雨概率和紫外线显示全天最高值的问题——晚上九点不会再写着 100% 下雨、紫外线 9',
       '其他日期的这两格改称「最高降雨概率」「最高紫外线」，说清楚是全天值'],
   en:['Fixed rain chance and UV under "Right now" showing the whole day\u2019s peak — 9pm no longer claims 100% rain and UV 9',
       'On other days those two now read "Peak rain chance" and "Peak UV", so it is clear they are daily figures'],
   ms:['Membaiki peluang hujan dan UV di bawah "Sekarang" yang memaparkan nilai tertinggi harian',
       'Pada hari lain kedua-duanya kini "Peluang hujan tertinggi" dan "UV tertinggi"']},
  {v:'3.11.1', date:'2026-09-29', time:'20:33',
   zh:['修好了一处会让离线与通知一起失效的隐患', '清掉 66 条没人用的旧文案，应用包更小'],
   en:['Fixed a fault that could have taken offline support and notifications down together',
       'Removed 66 unused strings, so the app downloads smaller'],
   ms:['Membaiki kelemahan yang boleh melumpuhkan sokongan luar talian dan pemberitahuan sekali gus',
       'Membuang 66 teks tidak terpakai, jadi aplikasi lebih kecil']},
  {v:'3.11.0', date:'2026-09-29', time:'20:24',
   zh:['详情页加了天气动画：下雨会下雨、阴天有云飘、晴天有阳光、夜晚有星星',
       '晴天以前没有专属配色，现在有了'],
   en:['The detail page now animates the weather: rain falls, clouds drift, sun glows, stars twinkle',
       'Clear days finally have their own colour scheme'],
   ms:['Halaman perincian kini beranimasi mengikut cuaca: hujan turun, awan hanyut, matahari bersinar, bintang berkelip',
       'Hari cerah kini ada skema warna tersendiri']},
  {v:'3.10.0', date:'2026-09-29', time:'19:04',
   zh:['更新现在开一次就到位，不用再开两次'],
   en:['Updates now land on the first launch instead of the second'],
   ms:['Kemas kini kini tiba pada lancaran pertama, bukan kedua']},
  {v:'3.9.0', date:'2026-09-29', time:'18:26',
   zh:['更新后会弹出这张说明，告诉你这一版改了什么',
       '修好了设定提醒时间时，时间选择器会自己收起来的问题',
       '修好了拖动排序时，后台刷新会让拖拽失效的问题',
       '一个地块都没勾时不再报错，改为提示你去勾一个',
       '从设定进通知页后，返回键现在能正常退回'],
   en:['This panel now appears after an update, listing what changed',
       'Fixed the time picker closing by itself while setting a reminder time',
       'Fixed drag-to-reorder silently failing when a background refresh landed',
       'Ticking no locations no longer shows an error — it explains what to do',
       'The back button now works after opening reminders from settings'],
   ms:['Panel ini kini muncul selepas kemas kini, menyenaraikan apa yang berubah',
       'Pemilih masa tidak lagi tertutup sendiri semasa menetapkan masa peringatan',
       'Susun-seret tidak lagi gagal senyap apabila muat semula latar tiba',
       'Tiada lokasi ditanda tidak lagi dipaparkan sebagai ralat',
       'Butang kembali kini berfungsi selepas membuka peringatan dari tetapan']},
  {v:'3.8.0', date:'2026-09-29', time:'15:20',
   zh:['通知登记状态不再谎报成功，失败会说明原因', '登记失败后会自动重试'],
   en:['Reminder registration no longer claims success when it failed, and says why',
       'A failed registration now retries by itself'],
   ms:['Pendaftaran peringatan tidak lagi mendakwa berjaya apabila gagal',
       'Pendaftaran yang gagal kini mencuba semula sendiri']},
  {v:'3.7.0', date:'2026-09-29', time:'14:59',
   zh:['提醒改用地块所在时区，「早上 6 点」指的是田里的 6 点', '「关于」里的版本号现在是真的'],
   en:['Reminders follow each location\u2019s own time zone', 'The version in About is now the real one'],
   ms:['Peringatan mengikut zon waktu lokasi itu sendiri', 'Versi dalam Perihal kini yang sebenar']},
  {v:'3.6.0', date:'2026-09-29', time:'14:33',
   zh:['天气提醒上线：按时段、按地块推送'],
   en:['Weather reminders are live: per time window, per location'],
   ms:['Peringatan cuaca kini aktif: ikut tempoh masa dan lokasi']},
  {v:'3.3.0', date:'2026-09-29', time:'07:54',
   zh:['下拉刷新，并会顺带检查有没有新版本'],
   en:['Pull to refresh, which also checks for a new version'],
   ms:['Tarik untuk muat semula, sekali gus menyemak versi baharu']},
  {v:'3.2.0', date:'2026-09-29', time:'07:43',
   zh:['长按地点可拖动排序，排最前的成为地图默认视角'],
   en:['Hold a location to drag it into order; the first becomes the map\u2019s default view'],
   ms:['Tekan dan tahan lokasi untuk menyusunnya']},
  {v:'3.1.0', date:'2026-09-29', time:'06:57',
   zh:['地图加了定位、加点与地名搜索', '修好了地图手势与页面滚动打架'],
   en:['The map gained locate, add and place search', 'Fixed map gestures fighting page scroll'],
   ms:['Peta kini ada cari lokasi, tambah dan carian tempat']},
  {v:'3.0.0', date:'2026-09-29', time:'05:22',
   zh:['详情页改为按日期组织，图表可触摸查值'],
   en:['The detail page is organised by date, with touch-readable charts'],
   ms:['Halaman perincian disusun mengikut tarikh']}
];

const MODELS = [
  {id:'best_match', short:'Best Match', color:'#38bdf8',
   full:{zh:'综合最佳',en:'Best Match',ms:'Padanan Terbaik'},
   org:{zh:'Open-Meteo 混合',en:'Blended · Open-Meteo',ms:'Gabungan · Open-Meteo'},
   ds:{zh:'Open-Meteo 自动挑选该地点分辨率最高的模式并拼接。',
       en:'Open-Meteo picks the highest-resolution model available for the spot and stitches them.',
       ms:'Open-Meteo pilih model resolusi tertinggi untuk lokasi itu dan gabungkannya.'}},
  {id:'ecmwf_ifs025', short:'ECMWF', color:'#a78bfa',
   full:{zh:'ECMWF IFS',en:'ECMWF IFS',ms:'ECMWF IFS'},
   org:{zh:'ECMWF · 欧洲',en:'ECMWF · Europe',ms:'ECMWF · Eropah'},
   ds:{zh:'欧洲中期天气预报中心。中期预报公认最准的全球模式，开放数据 0.25°。',
       en:'European Centre for Medium-Range Weather Forecasts. Widely regarded as the strongest medium-range global model. Open data at 0.25°.',
       ms:'Pusat Ramalan Cuaca Jangka Sederhana Eropah. Model global terkuat untuk jangka sederhana. Data terbuka 0.25°.'}},
  {id:'gfs_seamless', short:'GFS', color:'#60a5fa',
   full:{zh:'GFS 全球预报系统',en:'Global Forecast System',ms:'Global Forecast System'},
   org:{zh:'NOAA · 美国',en:'NOAA · United States',ms:'NOAA · Amerika Syarikat'},
   ds:{zh:'美国 NOAA 全球模式，约 13 km，每 6 小时更新一次。',
       en:'Global model from NOAA. About 13 km, updated every 6 hours.',
       ms:'Model global NOAA. Kira-kira 13 km, dikemas kini setiap 6 jam.'}},
  {id:'icon_seamless', short:'ICON', color:'#fbbf24',
   full:{zh:'ICON',en:'ICON',ms:'ICON'},
   org:{zh:'DWD · 德国',en:'DWD · Germany',ms:'DWD · Jerman'},
   ds:{zh:'德国气象局二十面体网格模式，约 11 km，欧洲表现强。',
       en:"DWD's icosahedral grid model, about 11 km. Strong over Europe.",
       ms:'Model grid ikosahedron DWD, kira-kira 11 km. Kuat di Eropah.'}},
  {id:'gem_seamless', short:'GEM', color:'#f87171',
   full:{zh:'GEM 全球环境多尺度模式',en:'Global Environmental Multiscale',ms:'Global Environmental Multiscale'},
   org:{zh:'ECCC · 加拿大',en:'ECCC · Canada',ms:'ECCC · Kanada'},
   ds:{zh:'加拿大环境部主力模式，约 15 km，北美表现强。',
       en:"Environment Canada's flagship model, about 15 km. Strong over North America.",
       ms:'Model utama Alam Sekitar Kanada, kira-kira 15 km. Kuat di Amerika Utara.'}},
  {id:'meteofrance_seamless', short:'ARPEGE', color:'#2dd4bf',
   full:{zh:'ARPEGE',en:'Météo-France ARPEGE',ms:'Météo-France ARPEGE'},
   org:{zh:'Météo-France · 法国',en:'Météo-France · France',ms:'Météo-France · Perancis'},
   ds:{zh:'法国气象局全球模式，欧洲加密网格。',
       en:'Global model from Météo-France, with a finer grid over Europe.',
       ms:'Model global Météo-France, grid lebih halus di Eropah.'}},
  {id:'jma_seamless', short:'JMA', color:'#f472b6',
   full:{zh:'日本气象厅 GSM',en:'Japan Meteorological Agency',ms:'Agensi Meteorologi Jepun'},
   org:{zh:'JMA · 日本',en:'JMA · Japan',ms:'JMA · Jepun'},
   ds:{zh:'日本气象厅全球模式，东亚与西太平洋表现好。',
       en:'Global model from JMA. Good over East Asia and the western Pacific.',
       ms:'Model global JMA. Baik di Asia Timur dan Pasifik barat.'}},
  {id:'ukmo_seamless', short:'UKMO', color:'#4ade80',
   full:{zh:'英国气象局统一模式',en:'Met Office Unified Model',ms:'Met Office Unified Model'},
   org:{zh:'Met Office · 英国',en:'Met Office · United Kingdom',ms:'Met Office · UK'},
   ds:{zh:'英国气象局全球模式，约 10 km。',
       en:'UK Met Office global model, about 10 km.',
       ms:'Model global Met Office UK, kira-kira 10 km.'}}
];
const M = id => MODELS.find(m => m.id === id) || MODELS[0];

/* ---------- 2. Language ---------- */
const T = {
zh:{
  app:'MYForecast', subSaved:'我的地点', subMap:'天气地图', tabSaved:'地点', tabMap:'地图',
  addLoc:'添加地点', done:'完成', settings:'设置', info:'使用说明', loading:'读取中…',
  empty:'还没有地点。<br>加一个园区或田块，开始比对各家预报。',
  mGps:'当前位置', mSearch:'搜索城市', mManual:'经纬度',
  gpsDesc:'用手机 GPS 读取你此刻站的位置，误差通常在 10–50 米内。在田里直接取点最准。',
  gpsBtn:'读取我的位置', gpsWait:'正在读取…',
  gpsDenied:'定位被拒绝。请到手机设置里允许本页使用位置。',
  gpsFail:'读不到位置。到室外空旷处再试一次。',
  gpsBetter:'正在提高精度…', gpsCoarse:(m)=>`精度只有 ±${m} 米。到室外空旷处，并确认手机设置里这个 App 的「精确位置」是开着的。`,
  gpsInsecure:'定位需要 HTTPS。用 https:// 打开这个网址再试。',
  myLoc:'我的位置', searchPh:'搜索城市、城镇或地区', searchEmpty:'输入名字，搜全世界的城市',
  searching:'搜索中…', noResult:'找不到这个地方。换个写法或改用经纬度。',
  searchHint:'城市搜索会落在市镇中心点。园区离市镇较远时，建议改用 GPS 或手动经纬度。',
  fName:'名称', fLat:'纬度 Latitude', fLon:'经度 Longitude', saveLoc:'保存地点',
  namePh:'例如：A 区 12 号地块',
  manualHint:'用十进制度数，南纬和西经加负号。纬度 −90 至 90，经度 −180 至 180。',
  errLat:'纬度要在 −90 到 90 之间。', errLon:'经度要在 −180 到 180 之间。',
  errNum:'请输入数字。', dupLoc:'这个位置已经加过了。',
  bmSat:'卫星', bmStreet:'街道', bmDark:'暗色',
  dragHint:'长按地点可拖动排序，排在最前的会成为地图的默认视角',
  sumRain:(p,pk)=>`${p}有雨，最高 ${pk}%`, sumShowers:(p,pk)=>`${p}可能有零星阵雨，最高 ${pk}%`,
  sumHot:(t)=>`全天降雨机率低，最高 ${t}`, sumCalm:'全天降雨机率低', sumUnknown:'暂无足够数据',
  sumHotRest:(t)=>`今天接下来降雨机率低，气温最高还会到 ${t}`, sumCalmRest:'今天接下来降雨机率低',
  sumRainH:(h,pk)=>`${h} 可能下雨` + (pk !== null ? `，最高 ${pk}%` : ''), sumShowersH:(h,pk)=>`${h} 可能有阵雨` + (pk !== null ? `，最高 ${pk}%` : ''),
  sumJoin:a => a.join('、'), radarAt:h => '雷达 ' + h,
  pNight:'凌晨', pMorning:'早上', pAfternoon:'下午', pEvening:'晚上',
  condT:'实况', vRain:'降雨', vWind:'风速', sInten:'强度', sChance:'降雨机率',
  lyEntry:'详情页排版', lyDesc:'长按一行拖动排序，右边的开关决定显示或隐藏。顶部的温度和日期条固定不动。',
  lySummary:'一句白话结论', lyTenday:'十天', lyCards:'数据卡片', lyCells:'当天数据格',
  lyChartT:'气温对比图', lyChartP:'降雨机率图', lyAccuracy:'准确度', lyOfficial:'气象局官方预报',
  shBtn:'分享', shToday:'今天', shTomorrow:'明天', shNext:'接下来几天', shMade:'更新于', shRain:'雨量', shChance:'下雨机率',
  shMet:'气象局', shFoot:'模型预报，仅供参考。', shFail:'分享不成，请再试一次。', shWait:'数据还没读好，请稍等。', shSaved:'图片已存下。',
  ofTitle:'气象局官方预报', ofAm:'早', ofPm:'午', ofNight:'晚', ofLoading:'正在读取气象局预报…',
  ofFail:'暂时读不到气象局预报。', ofState:'找不到这个地点的县，显示的是范围更大的预报（右上角写着是哪里）。',
  ofNote:'MetMalaysia 的县级文字预报（经 data.gov.my），每天更新。说的是整个县，不是这块地；跟上面的模型对照着看。',
  lyChipNote:'模式选择在这张卡里。藏起来之后，改对比模式要来设置这边。',
  lyReset:'恢复默认排版', lyHidden:'已隐藏', lyAllHidden:'中间的区块全部藏起来了，详情页只剩顶部和底部。',
  lyOn:'显示', lyOff:'隐藏',
  lyDefault:'默认', lyCustom:'已自定义', lyHiddenN:n => `已自定义 · 藏了 ${n} 项`,
  srcRain:'雨量柱来自所选模式；降雨机率来自 Best Match，因为只有它每个地点都有这一项。降雨机率 30% 以上才显示下雨的图标，这个 30% 是 App 自己定的。雨势：每小时到 2.5 mm 是小雨，2.6 到 7.6 mm 是中雨，超过 7.6 mm 是大雨，按美国气象学会（AMS）；不到 0.1 mm 算没雨、不到 0.5 mm 算毛毛雨是 App 自己定的（AMS 的毛毛雨看雨滴大小，模式没有这项资料）。',
  cWind:'风', cPress:'气压', cSun:'日出日落', cUV:'紫外线', cHumid:'湿度', cVis:'能见度', cRain:'降雨',
  dewPoint:(v)=>`露点 ${v}`, visClear:'视野通透', visOk:'一般', visPoor:'有雾或霾',
  uvLow:'低', uvMid:'中等', uvHigh:'高', uvVeryHigh:'很高', uvExtreme:'极高',
  pressLow:'低', pressHigh:'高', today:'今天',
  ntEntry:'通知提醒', ntOff:'未开启', ntSummary:(b,w)=>`${b} 个地块 · ${w} 个时段`,
  ntMaster:'启用提醒', ntWindows:'时段', ntRules:'提醒条件', ntBlocks:'地块',
  wMorning:'早上', wAfternoon:'下午', wEvening:'晚上', wNight:'凌晨',
  ntFrom:'起', ntTo:'止', ntAt:'提醒时间', ntCross:'此时段跨天',
  ntTzNote:(z)=>`时间按地块所在时区计算（${z}）`,
  ntModelNote:'提醒里的温度、雨量和风，用的是每个地块自己选的模式；降雨机率来自 Best Match，跟详情页一样。',
  bdTab:'公告栏', bdInbox:'通知记录', bdTitle:'📢 InfoBanjir 公告栏', bdSwitch:'InfoBanjir 有新公告时通知我',
  bdNote:'JPS 在 Public InfoBanjir 发的洪水预测和洪水警告海报，全部州都会通知。每 15 分钟检查一次。',
  bdJps:'InfoBanjir 公告（JPS）', bdMet:'气象局目前的警告', bdNone:'目前没有公告。', bdMetNone:'目前没有生效的警告。',
  bdFail:'暂时读不到，请稍后再试。', bdLoading:'正在读取…', bdOpenJps:'打开 Public InfoBanjir 网站', bdOpenMet:'打开 MetMalaysia 网站',
  bdForecast:'洪水预测', bdNotice:'公告', bdUp:'上架', bdDown:'下架', bdValid:'有效', bdTapPoster:'点海报看大图',
  bdSrc:'海报来自 JPS Public InfoBanjir；警告来自 MetMalaysia（经 data.gov.my）。',
  upTitle:'🆕 新版本通知', upSwitch:'App 有新版本时通知我',
  upNote:'每次推出新版本都会通知你，写出版本号和改了什么；点开通知就会更新。如果你已经打开过新版本，就不会再通知。',
  stTitle:'⚠️ 恶劣天气提醒', stIntro:'跟上面的时段无关，随时在检查：官方警告和河水每 15 分钟，雷达每 5 分钟，模式每小时。',
  stRadar:'MetMalaysia 雷达：强降雨接近',
  stRadarNote:'雷达看到强降雨（每小时 >20 mm）在地块约 10 km 内，或预计一小时内移到这里时通知你，写明方向、距离和大约几点到。雷达看的是雨，不是闪电；雷达图本身晚约 11 分钟，位置误差约几公里。同一块地 2 小时内最多一次。只限马来西亚、新加坡、汶莱一带。',
  stFlood:'JPS 河水水位',
  stFloodNote:'地块 10 km 内的河流水位站达到「警告」或「危险」水位时通知你，写明站名、水位和警戒线。同一个站同一级一天只发一次，升到危险会再发。只限马来西亚。',
  stOfficial:'MetMalaysia 官方警告：雷暴、连续降雨',
  stOfficialNote:'气象局对地块所在的区发出雷暴警告或连续降雨警告时通知你，写明有效期限和发布时间；连续降雨警告会写出等级（注意、恶劣天气、危险），等级升高或期限延长时会再通知。只限马来西亚的地块。',
  stModel:'模式雷雨提醒',
  stModelNote:'7 个模式里至少 3 个显示未来 3 小时有雷雨，就通知你：直接预报雷暴，或大雨（每小时 ≥5 mm）加上大气不稳定（CAPE ≥1000）。这是模式推测，会有误报和漏报，不是官方警告；同一块地 3 小时内最多一次。',
  stPlots:'要提醒的地块', stLooking:'正在查询所在的区…', stNotMy:'不在马来西亚：只有模式提醒',
  stGeoFail:'查不到所在的区，稍后再试；暂时只有模式提醒', stOsm:'区名来自 OpenStreetMap',
  qrCap:'扫描二维码，就能用手机浏览器直接打开这个 App', qrAlt:'打开这个 App 的二维码', shareApp:'分享 App 链接', shareText:'多模式天气对比，按地块发提醒', linkCopied:'链接已复制',
  shareSec:'分享这个 App', secShow:'提醒和排版', secModels:'天气模式', updLatest:'已是最新', updChecking:'检查中…', updGet:'更新', updNone:'已经是最新版本', updOffline:'没有网络，联网后再检查', published:w => '发布于 ' + w, whatsNew:'更新内容',
  updReady:'新版本已准备好', updNow:'立即更新', updLater:'稍后',
  noticeAt:(w)=>`提醒送达于 ${w}`, noticeMore:(n)=>`还有 ${n} 个地块放不进这条通知，请到地块列表查看。`, noticeGone:'这个地块已经删除',
  mapLoading:'正在载入地图…', mapFail:'地图没载入成功。',
  updAt:(w)=>`更新于 ${w}`, updAgo:(h)=>`${h} 小时前`,
  saveFail:'保存失败：手机储存空间可能已满，刚才的更改可能没有存下来。',
  covNone:(s)=>`这天没有数据：${s}`, covPart:(s)=>`这天只有部分小时，不计入上面的差异：${s}`, covUntil:(d)=>`只到 ${d}`, covHours:(h)=>`${h} 小时`,
  ntDigest:'每天摘要', ntThreshold:'仅超阈值',
  rRainLevel:'雨势', rainLvNames:['没雨', '毛毛雨', '小雨', '中雨', '大雨', '雷雨'],
  ntLevelNote:'看时段里最湿的那一小时，用模式预报的雨量。这是 App 自己的分级，不是气象局的标准：毛毛雨每小时不到 0.5 mm，小雨到 2.5 mm，中雨 2.6 到 7.6 mm，大雨超过 7.6 mm（小、中、大雨的界线参考美国气象学会）；预报有雷暴就算雷雨。',
  rRainProb:'降雨机率', rRainSum:'降雨量', rTMax:'最高温', rTMin:'最低温', rWind:'风速', rGust:'阵风',
  ntNoLoc:'还没有地点。先加一个，才能设定要提醒哪一块。',
  ntNoWin:'四个时段都关闭了。上面至少打开一个，才有东西可以勾。',
  ntPermOn:'已允许通知', ntPermAsk:'允许通知', ntPermDenied:'通知被系统拒绝了。要改的话，去手机设置里找到这个网站或应用，重新允许。',
  ntTest:'发一条测试通知', ntTestTitle:'MYForecast', ntTestBody:'通知通路正常。定时提醒会按你的设定由服务器送出。',
  ntTestFail:'这个浏览器发不出通知。',
  ntSynced:'已登记，提醒会按上面的设定送达。',
  ntSyncing:'正在登记…', ntSyncFail:'登记失败，稍后会自动重试。检查一下网络。',
  ntNeedPerm:'打开主开关并允许通知后，提醒才会送达。',
  ntNoBlocksSel:'还没有勾选任何地块。在下面的表格里选一个，提醒才有对象。',
  ntNoActive:'勾选的地块用到的时段都关着，目前不会发任何提醒。打开对应的时段就会恢复。',
  ntIosHint:'iPhone 必须先把这个应用「加到主屏幕」，只在浏览器里开着收不到通知。',
  mapHint:'按 + 放置一个地点，或在上方搜索地名', locsUnit:n=>'个地点',
  railLocate:'定位到我', railAdd:'加一个地点', railLayer:'底图', mapSearchPh:'搜索地名',
  placeName:'名称（留空则用坐标）',
  placeConfirm:'放在这里', placeCancel:'取消',
  pickModel:'预报模式', pickModelD:'选择由哪个模式驱动这个地点。',
  unavail:'这个地点没有该模式数据', avail:'可用',
  now:'当前实况', humid:'湿度', wind:'风速', gust:'阵风', press:'气压',
  myTime:'马来西亚时间', hiLo:'最高/最低', modelWord:'模式', chanceBM:'机率 Best Match', lyNextHour:'下一小时降雨', lyRainMap:'降雨地图', rmOpen:'点开看动画', rmOut:'这里不在 MetMalaysia 雷达范围内。点开可以看 12 小时降雨预报。', lyAir:'空气质量',
  nhTitle:'下一小时降雨', nhDry:'未来一小时不会下雨', nhRadarDry:'雷达这一小时没看到雨云', nhDryWin:(a, b) => a + ' 到 ' + b + ' 不会下雨', nhRadarDryWin:(a, b) => '雷达看 ' + a + ' 到 ' + b + ' 没有雨云', nhAllWin:(lv, a, b) => a + ' 到 ' + b + ' 都是' + lv, nhStill:b => '到 ' + b + ' 还在下', nhUpd:h => '雷达最新一张约 ' + h, nhNoRain:'没有雨', nhTouch:'按住图表左右拖，可以看每个时间的雨量。', nhButModel:p => '不过模式预报说这个钟头有 ' + p + '% 机率下雨。雷达只看得到已经形成的雨云。', nhRain:'未来一小时都会下雨', nhStarts:h => '约 ' + h + ' 开始下雨', nhStops:h => '雨约 ' + h + ' 停',
  nhLv:['', '小雨', '中雨', '大雨', '暴雨'], nhStartAt:(h, lv) => h + ' 开始' + lv, nhTurnAt:(h, lv) => h + ' 转' + lv,
  nhStopAt:h => h + ' 停', nhNowIs:lv => '现在' + lv, nhAll:lv => '未来一小时都是' + lv, nhJoin:'，', nhInfo:'资料说明',
  nhFail:'暂时读不到雷达', nhSrc:h => 'MetMalaysia 雷达实测（' + h + '）。往后一小时是本 App 按最近 20 分钟雨的移动往前推算的，不是气象局的预报，算不出雨变大或变小；图上的毫米数是按雷达颜色估的。首页卡片「几点起可能有雨」用的是模式预报，所以两者可能不同',
  acctTitle:'账户', acctSub:'用 Google 登录，换手机也能找回你存的地点、提醒和排版。不登录也可以照常使用。', signInG:'使用 Google 登录', signOut:'登出', syncNow:'立即同步',
  syncWhat:'地点、提醒、排版、单位、模型、语言', lastSync:w => '上次同步 ' + w, notSynced:'还没同步', stOk:'已同步', stBusy:'同步中', stOff:'离线', stErr:'未同步', stDenied:'未开通', outAskT:'要登出吗？', outAsk:'这支手机上的地点和设定会留着。用同一个 Google 帐号再登录，就会继续同步。', outNo:'取消',
  syncing:'同步中…', synced:'地点已同步', syncOffline:'没有网络，联网后会同步', syncError:'这次没同步成功，稍后会再试', syncDenied:'云端还没开通，地点先存在这支手机', syncOn:'同步已开启',
  signedIn:n => '已登录 ' + n + '，地点会自动同步', signedOut:'已登出，地点还留在这支手机', signInFail:'登录没有成功，请再试一次', signInSlow:'Google 太久没有回应。请再点一次按钮试试。', signInBlocked:'手机挡住了 Google 登录窗口。请再点一次按钮。', signInOffline:'要联网才能登录',
  wTag:'各家气象预报，并排比较', wWait:'正在打开 Google…',
  wTitle:'欢迎', wLead:'全球各家气象模式的预报并排比较，还可以按地块设定下雨提醒。', wGSub:'你存的地点、提醒和排版会在每支手机之间同步', wOr:'或', wGuest:'先不登录，直接开始', wFoot:'之后也可以在「设置」里登录或登出。',
  airTitle:'空气质量', airLv:['良好','中等','对敏感人群不健康','不健康','非常不健康','危险'], airMax:v => '今天最高 ' + v,
  airFail:'暂时读不到空气质量', airSrc:'Open-Meteo 空气质量 · CAMS 模式。用美国 AQI 标准，跟大马的 API 指数不完全一样',
  rainFrom:h => h + ' 起可能有雨', rainToday:'今日降雨', rainChance:'降雨机率', rainChanceMax:'最高降雨机率', uv:'紫外线', uvMax:'最高紫外线', dir:'风向', sunrise:'日出', sunset:'日落',
  probSrc:'降雨机率与紫外线来自 Best Match 混合模式，因为有几个模式不输出这两项。',
  now2:'现在',
  glAdd:'新增地点',
  tMax:'最高气温', tMin:'最低气温', rainSum:'降雨总量', windMax:'最大风速',
  vTemp:'气温', hiMark:'高', loMark:'低',
  spreadTxt:(a,b,ut,ur)=>`各家模式对这一天最高气温的最大差距是 ${a} ${ut}，全日累计降雨的差距是 ${b} ${ur}。差距越大，预报越不确定。`,
  accT7:'模式预报准度',
  accIdle:'核对要另外取数（各模式过去的预报 + ERA5 再分析），所以不在打开页面时自动进行。',
  accRun:'开始核对', accSub:'对照 ERA5 再分析',
  accLoading:'正在取各模式过去的预报，和 ERA5 再分析比对…',
  accWindow:(a,b,n)=>`核对区间：${a} 至 ${b}（UTC），每个模式都用同样的 ${n} 个整点`,
  accMethodEra:'方法：对区间里的每个整点，取各模式「提前 1 天」和「提前 3 天」对这一刻做的预报，和 ECMWF ERA5 再分析比，算平均绝对误差（MAE）。所有模式用同一组整点。数字越小，这个模式在你这里预报得越准。按提前 1 天排序。',
  accEraNote:'三点提醒：一、ERA5 是再分析（同化观测后重算的），不是你园区的实测值，也不能代替雨量筒；它由 ECMWF 制作，对 ECMWF 可能略有利。二、ERA5 大约晚一周发布，所以这里核对的是一到两周前，样本只有一周多，只能当参考。三、Best Match 也上榜，用它自己过去的预报核对；如果读到的其实是 ERA5 本身（误差 0），那就不列出。',
  accNone:'ERA5 对照数据或各模式过去的预报读不到（ERA5 大约晚一周发布，或接口暂时无回应），所以这里改用「与多模式共识的偏离」来排序。这不是准确度评分。',
  accCons:'与共识的偏离', accConsD:'每个模式跟所有模式平均值的平均差距（未来 48 小时气温）。偏离小只代表跟大多数一致，不代表更准。',
  accBest:'提前 1 天误差最小', accMae:'误差 · 提前 1 天 / 3 天',
  accMissing:(s)=>`没有足够的过去预报可比，不在榜上：${s}`,
  editName:'重命名', rename:'新名称', rmLoc:'删除这个地点', failLoad:'读不到预报，请稍后再试。', failBusy:'预报服务暂时限制了这个网络的请求（同一网络的用户太多），稍后会自动重新载入。',
  retry:'重试', offline:'目前离线，显示的是上次读到的数据。', noNet:'目前离线，连上网络后再试。',
  unitSection:'单位', tempU:'温度', windU:'风速', rainU:'降雨',
  defModel:'新地点默认模式', defModelD:'加新地点时先用这个模式。之后每个地点都能单独改。',
  cmpSection:'对比哪些模式', cmpD:'勾选的模式会出现在每个地点的对比图和准度核对里。',
  about:'关于', version:'版本',
  relAll:'更新记录', relTitle:'这一版有什么变化', relDone:'知道了', dataSrc:'数据来源', savedOk:'已保存', deleted:'已删除',
  movedTitle:'CompareCast 改名为 MYForecast',
  movedLead:'你是从旧的 CompareCast 网址或图标打开的。App 改了名字，网址也换了。旧图标暂时还能用，但以后请改用新图标：',
  movedSignIn:'先在设置最上面登录 Google，地点和设定会存到帐号里。',
  movedSignedIn:'你已经登录 Google，地点和设定已经存在帐号里。',
  movedSteps:['复制下面的新网址，用 Safari 打开（Android 用 Chrome）。',
    'iPhone：点共享 → 添加到主屏幕。Android：点右上角 ⋮ → 添加到主屏幕。',
    '打开新图标，登录同一个 Google 帐号，地点和设定会自动回来。要收提醒的话，在新图标里再允许一次通知。',
    '最后删掉旧的 CompareCast 图标。'],
  movedCopy:'复制新网址',
  ovLayer:'天气图层', ovOff:'关', ovRadar:'雷达', ovIr:'卫星 · 红外', ovVis:'卫星 · 可见光', ovFc:'降雨预报',
  ovMenuNote:'来源：雷达 MetMalaysia；卫星 日本气象厅 Himawari；12 小时预报 Open-Meteo（跟卡片一样，用你设定的默认模式）。1 小时预报是把雷达上的雨按它现在的方向和速度往前推，算不出雨变大或变小。',
  ovSub:{fc:'未来 1 小时和 12 小时', radar:'正在下的雨 · 过去 1 小时', ir:'云，日夜都看得到 · 过去 3 小时', vis:'云，只有白天 · 过去 3 小时'},
  ovFcWhat:{'1h':'过去：MetMalaysia 雷达实测 · 未来 1 小时：App 按雨的移动往前推算', '12h':m => '未来 12 小时 · ' + m + ' 模式（Open-Meteo）'},
  ovAbout:'约 ', ovObserved:'雷达实测 · MetMalaysia', ovPredicted:'雷达推算（App 算的）', ovNow:'现在', ovIn:m => `+${m} 分`,
  ovLv:['小雨', '中雨', '大雨', '暴雨'], ovFcOut:'这里在雷达范围外：雷达只看得到马来西亚、新加坡和汶莱一带。',
  ovWhat:{radar:'雷达实测（MetMalaysia）：正在下的雨', ir:'卫星红外：云（越白越高越冷）', vis:'卫星可见光：云（只有白天）'}, ovNewest:'最新',
  ovLoading:'正在载入图层…', ovFail:'读不到这个图层，稍后再试。', ovAgo:m => m < 1 ? '刚刚' : `${m} 分钟前`,
  ovRain:'小雨', ovHeavy:'暴雨', ovWarm:'晴或低云', ovCold:'高云，可能有雷雨', ovDark:'晴', ovBright:'厚云',
  ovPlay:'播放', ovPause:'暂停',
  privTitle:'隐私',
  privItems:['你的地点、设定和通知记录，平时都只存在这台手机里。没有账号，也不收集姓名、电邮或电话。',
    '只有开启「通知提醒」后，才会把下面这些同步到推送服务器（Cloudflare）：手机的推送地址（由 Apple 或 Google 提供）、你勾选的地块的名称、坐标和所在的区、提醒设定、语言、单位和 App 版本号。用一个随机编号识别。',
    '服务器不存通知的内容，也不存你的位置记录。',
    '查天气时，手机会把地点的坐标发给 Open-Meteo，查所在的区时发给 OpenStreetMap，地图图块来自 Esri；服务器检查警报时也会用坐标向 Open-Meteo 取预报。',
    '关掉「启用提醒」，服务器会删除你的记录；用来避免重复通知的少量标记（只含随机编号）会自动过期，最长半年。'],
  tabInbox:'通知', inboxTitle:'通知记录', inboxClear:'清除', inboxEmpty:'还没有通知。\n从 3.27.0 起，这台手机收到的每条通知都会留在这里 30 天（最多 100 条）。',
  inboxNote:'只存在这台手机里；删掉 App 或清除 Safari 网站数据会一并清空。', inboxCleared:'通知记录已清除',
  saSection:'天空动画', saOpts:['完整', '省电', '关闭'],
  saNote:'省电：天空画得清晰度低一点，比较省电。关闭：天空不动，只显示一张静止的图。',
  rrSection:'雷达范围', rrSpot:'只看这一点',
  rrNote:'“现在”的雨看这个范围内最大的雨。范围越大，越早看到附近的雨，但可能把不在你这里的雨也算进来。',
  langSection:'语言', aboutEntry:'使用说明与关于', yesterday:'昨天'
},
en:{
  app:'MYForecast', subSaved:'My Locations', subMap:'Weather Map', tabSaved:'Saved', tabMap:'Map',
  addLoc:'Add Location', done:'Done', settings:'Settings', info:'How it works', loading:'Loading…',
  empty:'No locations yet.<br>Add a field or estate to start comparing forecasts.',
  mGps:'Current', mSearch:'Search city', mManual:'Coordinates',
  gpsDesc:'Reads where your phone is right now, usually within 10–50 m. Most accurate way to pin a field.',
  gpsBtn:'Read my location', gpsWait:'Reading…',
  gpsDenied:'Location was blocked. Allow this page to use location in your phone settings.',
  gpsFail:'Could not get a fix. Step outside and try again.',
  gpsBetter:'Improving accuracy…', gpsCoarse:(m)=>`Only accurate to ±${m} m. Step outside, and check that Precise Location is on for this app in your phone settings.`,
  gpsInsecure:'Location needs HTTPS. Open this page over https:// and try again.',
  myLoc:'My location', searchPh:'Search city, town, or area', searchEmpty:'Find any city in the world',
  searching:'Searching…', noResult:'No match. Try another spelling, or enter coordinates.',
  searchHint:'City search lands on the town centre. If your estate is far from town, use GPS or coordinates instead.',
  fName:'Name', fLat:'Latitude', fLon:'Longitude', saveLoc:'Save location',
  namePh:'e.g. Block 12, Zone A',
  manualHint:'Decimal degrees. Minus sign for south and west. Latitude −90 to 90, longitude −180 to 180.',
  errLat:'Latitude must be between −90 and 90.', errLon:'Longitude must be between −180 and 180.',
  errNum:'Enter a number.', dupLoc:'That spot is already saved.',
  bmSat:'Satellite', bmStreet:'Street', bmDark:'Dark',
  dragHint:'Hold a location to drag it into order — the first one becomes the map\u2019s default view',
  sumRain:(p,pk)=>`Rain ${p}, peaking at ${pk}%`, sumShowers:(p,pk)=>`Scattered showers possible ${p}, up to ${pk}%`,
  sumHot:(t)=>`Low chance of rain, high of ${t}`, sumCalm:'Low chance of rain all day', sumUnknown:'Not enough data yet',
  sumHotRest:(t)=>`Low chance of rain for the rest of today, still up to ${t}`, sumCalmRest:'Low chance of rain for the rest of today',
  sumRainH:(h,pk)=>`Rain possible ${h}` + (pk !== null ? `, up to ${pk}%` : ''), sumShowersH:(h,pk)=>`Showers possible ${h}` + (pk !== null ? `, up to ${pk}%` : ''),
  sumJoin:a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join(''), radarAt:h => 'Radar ' + h,
  pNight:'overnight', pMorning:'in the morning', pAfternoon:'in the afternoon', pEvening:'in the evening',
  condT:'Conditions', vRain:'Precipitation', vWind:'Wind', sInten:'Intensity', sChance:'Chance of rain',
  lyEntry:'Detail page layout', lyDesc:'Press and hold a row to drag it. The switch on the right shows or hides that section. The temperature header and the date strip stay at the top.',
  lySummary:'Plain-language line', lyTenday:'Ten days', lyCards:'Data cards', lyCells:'Day figures',
  lyChartT:'Temperature comparison', lyChartP:'Rain chance chart', lyAccuracy:'Accuracy', lyOfficial:'MetMalaysia forecast',
  shBtn:'Share', shToday:'Today', shTomorrow:'Tomorrow', shNext:'Next few days', shMade:'Updated', shRain:'Rain', shChance:'Chance of rain',
  shMet:'MetMalaysia', shFoot:'Model forecast, for reference only.', shFail:'Could not share. Please try again.', shWait:'Still loading, please wait.', shSaved:'Picture saved.',
  ofTitle:'MetMalaysia forecast', ofAm:'AM', ofPm:'PM', ofNight:'Night', ofLoading:'Reading MetMalaysia\u2019s forecast…',
  ofFail:'MetMalaysia\u2019s forecast cannot be read right now.', ofState:'This place\u2019s district was not found, so this is the forecast for a wider area (named at the top right).',
  ofNote:'MetMalaysia\u2019s written forecast for the district (via data.gov.my), updated daily. It covers the whole district, not this plot; read it alongside the models above.',
  lyChipNote:'The model picker lives in this card. Hide it and models are changed from settings instead.',
  lyReset:'Restore the default order', lyHidden:'Hidden', lyAllHidden:'Every middle section is hidden; the detail page is just the header and the footer.',
  lyOn:'Shown', lyOff:'Hidden',
  lyDefault:'Default', lyCustom:'Customised', lyHiddenN:n => `Customised · ${n} hidden`,
  srcRain:'The bars are the selected model\u2019s amounts; the percentages come from Best Match, the one source that always has them. An hour shows a rain icon only at a 30% chance or more; that 30% is this app\u2019s own rule. Rain levels: up to 2.5 mm an hour is light, 2.6 to 7.6 mm moderate, above 7.6 mm heavy, as the American Meteorological Society (AMS) defines them; under 0.1 mm as no rain and under 0.5 mm as drizzle are this app\u2019s own cut-offs (the AMS defines drizzle by drop size, which models do not give).',
  cWind:'Wind', cPress:'Pressure', cSun:'Sun', cUV:'UV index', cHumid:'Humidity', cVis:'Visibility', cRain:'Rain',
  dewPoint:(v)=>`Dew point ${v}`, visClear:'Clear view', visOk:'Moderate', visPoor:'Haze or fog',
  uvLow:'Low', uvMid:'Moderate', uvHigh:'High', uvVeryHigh:'Very high', uvExtreme:'Extreme',
  pressLow:'Low', pressHigh:'High', today:'Today',
  ntEntry:'Reminders', ntOff:'Off', ntSummary:(b,w)=>`${b} location${b===1?'':'s'} · ${w} window${w===1?'':'s'}`,
  ntMaster:'Enable reminders', ntWindows:'Time windows', ntRules:'Alert when', ntBlocks:'Locations',
  wMorning:'Morning', wAfternoon:'Afternoon', wEvening:'Evening', wNight:'Overnight',
  ntFrom:'From', ntTo:'To', ntAt:'Notify at', ntCross:'This window crosses midnight',
  ntTzNote:(z)=>`Times are in each location's own time zone (${z})`,
  ntModelNote:'Reminder temperatures, rainfall and wind use each location\u2019s own model; chance of rain comes from Best Match, as on the detail page.',
  bdTab:'Notice board', bdInbox:'Past notifications', bdTitle:'📢 InfoBanjir notice board', bdSwitch:'Tell me when InfoBanjir posts a notice',
  bdNote:'The flood forecast and flood warning posters JPS puts up on Public InfoBanjir, every state. Checked every 15 minutes.',
  bdJps:'InfoBanjir notices (JPS)', bdMet:'MetMalaysia warnings now', bdNone:'No notices right now.', bdMetNone:'No warnings in force.',
  bdFail:'Cannot be read right now. Please try again later.', bdLoading:'Loading…', bdOpenJps:'Open the Public InfoBanjir website', bdOpenMet:'Open the MetMalaysia website',
  bdForecast:'Flood forecast', bdNotice:'Notice', bdUp:'Up', bdDown:'Down', bdValid:'Valid', bdTapPoster:'Tap a poster to see it full size',
  bdSrc:'Posters from JPS Public InfoBanjir; warnings from MetMalaysia (via data.gov.my).',
  upTitle:'🆕 New version notices', upSwitch:'Tell me when a new version is out',
  upNote:'You are told each time a new version comes out, with its number and what changed; tap the notice to update. If you have already opened the new version, you are not told.',
  stTitle:'⚠️ Severe weather alerts', stIntro:'Separate from the time windows above and checked all day: official warnings and rivers every 15 minutes, radar every 5 minutes, models every hour.',
  stRadar:'MetMalaysia radar: heavy rain approaching',
  stRadarNote:'Tells you when the radar shows heavy rain (over 20 mm an hour) within about 10 km of a location, or moving there within the hour, with its direction, distance and rough arrival time. Radar sees rain, not lightning; the image is about 11 minutes old when published and positions are off by a few km. At most once every 2 hours per location. Malaysia, Singapore and Brunei only.',
  stFlood:'JPS river levels',
  stFloodNote:'Tells you when a river station within 10 km of a location reaches its Warning or Danger level, with the station, the level and the threshold. Each station once per level per day, again if it rises to Danger. Malaysia only.',
  stOfficial:'MetMalaysia warnings: thunderstorm, continuous rain',
  stOfficialNote:'Tells you when MetMalaysia issues a thunderstorm or continuous rain warning for a location\u2019s district, with how long it lasts and when it was issued; continuous rain warnings give their level (Alert, Bad weather, Danger) and come again if the level rises or the end moves later. Malaysian locations only.',
  stModel:'Model thunderstorm heads-up',
  stModelNote:'Tells you when at least 3 of the 7 models show thunderstorms in the next 3 hours: a thunderstorm forecast outright, or heavy rain (\u22655 mm in an hour) in an unstable atmosphere (CAPE \u22651000). This is a model estimate with false alarms and misses, not an official warning; at most once every 3 hours per location.',
  stPlots:'Locations to alert', stLooking:'Looking up the district\u2026', stNotMy:'Outside Malaysia: model heads-up only',
  stGeoFail:'Could not look up the district, will retry later; model heads-up only for now', stOsm:'District names from OpenStreetMap',
  qrCap:'Scan to open this app straight in a phone browser', qrAlt:'QR code that opens this app', shareApp:'Share the app link', shareText:'Multi-model weather comparison with per-plot reminders', linkCopied:'Link copied',
  shareSec:'Share this app', secShow:'Reminders & layout', secModels:'Weather models', updLatest:'Up to date', updChecking:'Checking…', updGet:'Update', updNone:'You have the latest version', updOffline:'You\u2019re offline. Check again once you\u2019re connected', published:w => 'Published ' + w, whatsNew:'What\u2019s new',
  updReady:'A new version is ready', updNow:'Update now', updLater:'Later',
  noticeAt:(w)=>`Delivered ${w}`, noticeMore:(n)=>`${n} more locations did not fit in this notification; see them in the location list.`, noticeGone:'This location has been deleted',
  mapLoading:'Loading the map\u2026', mapFail:'The map did not load.',
  updAt:(w)=>`Updated ${w}`, updAgo:(h)=>`${h} h ago`,
  saveFail:'Could not save: the phone\u2019s storage may be full, so the last change may not have been kept.',
  covNone:(s)=>`No data for this day: ${s}`, covPart:(s)=>`Only part of this day, left out of the spread above: ${s}`, covUntil:(d)=>`ends ${d}`, covHours:(h)=>`${h} h`,
  ntDigest:'Daily summary', ntThreshold:'Only when exceeded',
  rRainLevel:'Rain level', rainLvNames:['No rain', 'Drizzle', 'Light rain', 'Moderate rain', 'Heavy rain', 'Thunderstorm'],
  ntLevelNote:'From the wettest hour in the window, using the model\u2019s forecast amounts. These levels are this app\u2019s own, not MetMalaysia\u2019s: drizzle under 0.5 mm an hour, light rain up to 2.5 mm, moderate 2.6 to 7.6 mm, heavy above 7.6 mm (the light, moderate and heavy limits follow the American Meteorological Society); a forecast thunderstorm counts as a thunderstorm.',
  rRainProb:'Rain chance', rRainSum:'Rainfall', rTMax:'High temp', rTMin:'Low temp', rWind:'Wind', rGust:'Gusts',
  ntNoLoc:'No locations yet. Add one first, then choose which ones to be reminded about.',
  ntNoWin:'All four windows are off. Turn at least one on above and it will appear here.',
  ntPermOn:'Notifications allowed', ntPermAsk:'Allow notifications', ntPermDenied:'Notifications are blocked by the system. To change it, find this site or app in your phone settings and allow them again.',
  ntTest:'Send a test notification', ntTestTitle:'MYForecast', ntTestBody:'The notification path works. Scheduled reminders are sent by the server on the times you set.',
  ntTestFail:'This browser cannot show notifications.',
  ntSynced:'Registered — reminders will arrive as configured above.',
  ntSyncing:'Registering…', ntSyncFail:'Registration failed; it will retry. Check your connection.',
  ntNeedPerm:'Turn the switch on and allow notifications, then reminders will arrive.',
  ntNoBlocksSel:'No locations ticked yet. Pick one in the table below and reminders will have something to report on.',
  ntNoActive:'The windows your ticked locations use are all switched off, so no reminders will be sent. Switch one back on to resume.',
  ntIosHint:'On iPhone the app must be added to the Home Screen first — notifications never arrive while it only runs in the browser.',
  mapHint:'Press + to place a location, or search for a place above', locsUnit:n=>n === 1 ? 'location' : 'locations',
  railLocate:'Locate me', railAdd:'Add a location', railLayer:'Basemap', mapSearchPh:'Search for a place',
  placeName:'Name (blank uses the coordinates)',
  placeConfirm:'Place it here', placeCancel:'Cancel',
  pickModel:'Forecast model', pickModelD:'Choose which model powers this location.',
  unavail:'No data for this location', avail:'Available',
  now:'Right now', humid:'Humidity', wind:'Wind', gust:'Gusts', press:'Pressure',
  myTime:'Malaysia time', hiLo:'High/Low', modelWord:'Model', chanceBM:'chance Best Match', lyNextHour:'Next-hour rain', lyRainMap:'Rain map', rmOpen:'Tap for animation', rmOut:'This place is outside MetMalaysia\u2019s radar. Tap to see the 12-hour rain forecast.', lyAir:'Air quality',
  nhTitle:'Next-hour rain', nhDry:'No rain in the next hour', nhRadarDry:'Radar sees no rain clouds for the next hour', nhDryWin:(a, b) => 'No rain from ' + a + ' to ' + b, nhRadarDryWin:(a, b) => 'Radar sees no rain clouds from ' + a + ' to ' + b, nhAllWin:(lv, a, b) => lv + ' from ' + a + ' to ' + b, nhStill:b => 'still raining at ' + b, nhUpd:h => 'Newest radar frame about ' + h, nhNoRain:'No rain', nhTouch:'Touch and drag along the chart to read the rain at each time. ', nhButModel:p => 'But the model forecast gives this hour a ' + p + '% chance of rain. Radar only sees rain clouds that have already formed.', nhRain:'Rain for the whole next hour', nhStarts:h => 'Rain starting around ' + h, nhStops:h => 'Rain stopping around ' + h,
  nhLv:['', 'light rain', 'moderate rain', 'heavy rain', 'extreme rain'], nhStartAt:(h, lv) => lv + ' from ' + h, nhTurnAt:(h, lv) => lv + ' from ' + h,
  nhStopAt:h => 'stopping around ' + h, nhNowIs:lv => lv + ' now', nhAll:lv => lv + ' for the whole hour', nhJoin:', ', nhInfo:'About this data',
  nhFail:'Radar not available right now', nhSrc:h => 'MetMalaysia radar, observed (' + h + '). The hour ahead is carried forward by this app along the rain\u2019s motion over the last 20 minutes; it is not MetMalaysia\u2019s forecast and cannot show rain growing or dying out. The mm on the chart are estimated from the radar colours. The home card\u2019s \u201cRain possible from\u201d comes from the model forecast, so the two can differ',
  acctTitle:'Account', acctSub:'Sign in with Google and your saved places, reminders and layout come back on a new phone. Everything works the same without signing in.', signInG:'Continue with Google', signOut:'Sign out', syncNow:'Sync now',
  syncWhat:'places, reminders, layout, units, models, language', lastSync:w => 'Last synced ' + w, notSynced:'Not synced yet', stOk:'Synced', stBusy:'Syncing', stOff:'Offline', stErr:'Not synced', stDenied:'Not set up', outAskT:'Sign out?', outAsk:'Your places and settings stay on this phone. Sign in again with the same Google account to sync again.', outNo:'Cancel',
  syncing:'Syncing…', synced:'Places in sync', syncOffline:'Offline; will sync when back online', syncError:'Couldn\u2019t sync this time; will try again', syncDenied:'Cloud sync isn\u2019t switched on yet; places stay on this phone', syncOn:'Sync is on',
  signedIn:n => 'Signed in as ' + n + '; places will sync', signedOut:'Signed out; your places stay on this phone', signInFail:'Sign-in didn\u2019t work. Please try again', signInSlow:'Google took too long to answer. Tap the button to try again.', signInBlocked:'Your phone blocked the Google sign-in window. Tap the button again.', signInOffline:'You need a connection to sign in',
  wTag:'Every forecast, side by side', wWait:'Opening Google…',
  wTitle:'Welcome', wLead:'Forecasts from weather models around the world, side by side, with rain reminders for each plot.', wGSub:'Your saved places, reminders and layout stay in sync on every phone you use', wOr:'or', wGuest:'Start without signing in', wFoot:'You can sign in or out later in Settings.',
  airTitle:'Air quality', airLv:['Good','Moderate','Unhealthy for sensitive groups','Unhealthy','Very unhealthy','Hazardous'], airMax:v => 'today\u2019s high ' + v,
  airFail:'Air quality not available right now', airSrc:'Open-Meteo air quality · CAMS model. US AQI scale, not quite the same as Malaysia\u2019s API',
  rainFrom:h => 'Rain possible from ' + h, rainToday:'Rain today', rainChance:'Rain chance', rainChanceMax:'Peak rain chance', uv:'UV index', uvMax:'Peak UV', dir:'Direction', sunrise:'Sunrise', sunset:'Sunset',
  probSrc:'Rain chance and UV come from the blended Best Match model, because several models do not produce them.',
  now2:'Now',
  glAdd:'Add a place',
  tMax:'High', tMin:'Low', rainSum:'Total rain', windMax:'Max wind',
  vTemp:'Temperature', hiMark:'H', loMark:'L',
  spreadTxt:(a,b,ut,ur)=>`For this day the models differ by up to ${a} ${ut} on the high temperature and ${b} ${ur} on total rainfall. A wider spread means a less certain forecast.`,
  accT7:'Forecast accuracy by model',
  accIdle:'This check fetches each model\u2019s past forecasts and the ERA5 reanalysis separately, so it does not run just because the page opened.',
  accRun:'Run the check', accSub:'against ERA5 reanalysis',
  accLoading:'Fetching each model\u2019s past forecasts and comparing them with ERA5 reanalysis\u2026',
  accWindow:(a,b,n)=>`Window checked: ${a} to ${b} (UTC), the same ${n} hours for every model`,
  accMethodEra:'Method: for every hour in the window, the forecast each model made 1 day ahead and 3 days ahead is compared with ECMWF ERA5 reanalysis for that hour, as mean absolute error (MAE). Every model is scored on the same hours. Smaller means that model forecast better here. Ranked by the 1-day-ahead error.',
  accEraNote:'Three cautions. ERA5 is a reanalysis, recomputed after assimilating observations, not a measurement at your plot and no substitute for a rain gauge; it is made by ECMWF and may slightly favour ECMWF. ERA5 is published about a week late, so this checks one to two weeks back on little more than a week of data: treat it as a guide. Best Match is ranked too, from its own past forecasts; if what comes back is ERA5 itself (an error of 0), it is left out.',
  accNone:'ERA5 or the models\u2019 past forecasts could not be read (ERA5 is published about a week late, or the endpoint did not respond), so this list falls back to how far each model sits from the multi-model consensus. That is agreement, not accuracy.',
  accCons:'Distance from consensus', accConsD:'Average gap between each model and the mean of all models, over the next 48 hours of temperature. A small gap only means it agrees with the majority.',
  accBest:'Smallest 1-day-ahead error', accMae:'Error · 1 day / 3 days ahead',
  accMissing:(s)=>`Not enough past forecasts to score, left out: ${s}`,
  editName:'Rename', rename:'New name', rmLoc:'Remove this location', failLoad:'Could not load the forecast. Please try again shortly.', failBusy:'The forecast service is limiting requests from this network for now (too many on the same network); the app will reload by itself.',
  retry:'Retry', offline:'Offline — showing the last data that loaded.', noNet:'You are offline. Try again once you are back online.',
  unitSection:'Units', tempU:'Temperature', windU:'Wind', rainU:'Precipitation',
  defModel:'Default model for new locations', defModelD:'Used when you add a location. You can still change it per location.',
  cmpSection:'Models to compare', cmpD:'Ticked models appear in the compare chart and the accuracy check.',
  about:'About', version:'Version',
  relAll:'What\'s new', relTitle:'What changed', relDone:'Got it', dataSrc:'Data sources', savedOk:'Saved', deleted:'Removed',
  movedTitle:'CompareCast is now MYForecast',
  movedLead:'You opened the old CompareCast address or icon. The app has a new name and a new address. The old icon still works for now, but please switch to a new one:',
  movedSignIn:'First sign in with Google at the top of Settings, so your places and settings are saved to your account.',
  movedSignedIn:'You are signed in with Google, so your places and settings are already saved to your account.',
  movedSteps:['Copy the new address below and open it in Safari (Chrome on Android).',
    'iPhone: tap Share → Add to Home Screen. Android: tap ⋮ at the top right → Add to Home screen.',
    'Open the new icon and sign in with the same Google account; your places and settings come back by themselves. For reminders, allow notifications again in the new icon.',
    'Then delete the old CompareCast icon.'],
  movedCopy:'Copy new address',
  ovLayer:'Weather layer', ovOff:'Off', ovRadar:'Radar', ovIr:'Satellite · infrared', ovVis:'Satellite · visible', ovFc:'Rain forecast',
  ovMenuNote:'Sources: radar from MetMalaysia; satellite from JMA Himawari; the 12-hour forecast from Open-Meteo (the same default model as your cards). The 1-hour forecast moves the rain on the radar along its current track and speed, so it cannot show rain growing or dying out.',
  ovSub:{fc:'next hour and next 12 hours', radar:'rain falling now · last hour', ir:'cloud, day and night · last 3 hours', vis:'cloud, daylight only · last 3 hours'},
  ovFcWhat:{'1h':'Past: MetMalaysia radar, observed · next hour: carried forward by the app along the rain\u2019s motion', '12h':m => 'Next 12 hours · ' + m + ' model (Open-Meteo)'},
  ovAbout:'about ', ovObserved:'radar, observed · MetMalaysia', ovPredicted:'radar carried forward by the app', ovNow:'Now', ovIn:m => `+${m} min`,
  ovLv:['Light', 'Moderate', 'Heavy', 'Extreme'], ovFcOut:'This area is outside the radar: it covers only Malaysia, Singapore and Brunei.',
  ovWhat:{radar:'Radar, observed (MetMalaysia): rain falling now', ir:'Satellite infrared: cloud (whiter = higher, colder)', vis:'Satellite visible: cloud (daylight only)'}, ovNewest:'latest',
  ovLoading:'Loading the layer\u2026', ovFail:'Could not load this layer. Try again shortly.', ovAgo:m => m < 1 ? 'just now' : `${m} min ago`,
  ovRain:'light rain', ovHeavy:'downpour', ovWarm:'clear or low cloud', ovCold:'high cloud, storms likely', ovDark:'clear', ovBright:'thick cloud',
  ovPlay:'Play', ovPause:'Pause',
  privTitle:'Privacy',
  privItems:['Your locations, settings and notification history normally stay on this phone only. There is no account, and no name, email or phone number is collected.',
    'Only once you turn on Reminders are these synced to the push server (Cloudflare): the phone\u2019s push address (issued by Apple or Google), the name, coordinates and district of each location you ticked, your reminder settings, language, units and the app version. A random ID identifies the phone.',
    'The server does not keep the contents of notifications, and does not keep a history of your positions.',
    'To get the weather the phone sends a location\u2019s coordinates to Open-Meteo, and to OpenStreetMap to find its district; map tiles come from Esri. The server also uses the coordinates to ask Open-Meteo for forecasts when it checks for alerts.',
    'Turning Reminders off deletes your record from the server; the few markers that stop repeat notices (a random ID only) expire by themselves, after six months at most.'],
  tabInbox:'Alerts', inboxTitle:'Past notifications', inboxClear:'Clear', inboxEmpty:'No notifications yet.\nFrom 3.27.0 on, every notification this phone receives stays here for 30 days (100 at most).',
  inboxNote:'Kept on this phone only; deleting the app or clearing Safari\u2019s website data empties it.', inboxCleared:'Notifications cleared',
  saSection:'Sky animation', saOpts:['Full', 'Battery saver', 'Off'],
  saNote:'Battery saver draws the sky at a lower resolution to use less power. Off shows a still picture instead.',
  rrSection:'Radar range', rrSpot:'This spot',
  rrNote:'The rain now is the heaviest rain within this range. A bigger range spots nearby rain sooner, but can count rain that isn\u2019t at your spot.',
  langSection:'Language', aboutEntry:'Help & about', yesterday:'Yesterday'
},
ms:{
  app:'MYForecast', subSaved:'Lokasi Saya', subMap:'Peta Cuaca', tabSaved:'Lokasi', tabMap:'Peta',
  addLoc:'Tambah Lokasi', done:'Selesai', settings:'Tetapan', info:'Panduan', loading:'Memuatkan…',
  empty:'Belum ada lokasi.<br>Tambah ladang atau petak untuk mula banding ramalan.',
  mGps:'Lokasi semasa', mSearch:'Cari bandar', mManual:'Koordinat',
  gpsDesc:'Baca kedudukan telefon anda sekarang, biasanya tepat 10–50 m. Cara paling tepat untuk tanda petak ladang.',
  gpsBtn:'Baca lokasi saya', gpsWait:'Sedang membaca…',
  gpsDenied:'Lokasi disekat. Benarkan halaman ini guna lokasi dalam tetapan telefon.',
  gpsFail:'Tidak dapat kedudukan. Keluar ke kawasan lapang dan cuba lagi.',
  gpsBetter:'Meningkatkan ketepatan…', gpsCoarse:(m)=>`Ketepatan hanya ±${m} m. Keluar ke kawasan lapang, dan pastikan Lokasi Tepat dihidupkan untuk aplikasi ini dalam tetapan telefon.`,
  gpsInsecure:'Lokasi perlukan HTTPS. Buka halaman ini melalui https:// dan cuba lagi.',
  myLoc:'Lokasi saya', searchPh:'Cari bandar, pekan atau kawasan', searchEmpty:'Cari mana-mana bandar di dunia',
  searching:'Mencari…', noResult:'Tiada padanan. Cuba ejaan lain atau masukkan koordinat.',
  searchHint:'Carian bandar jatuh di pusat pekan. Jika ladang jauh dari pekan, guna GPS atau koordinat.',
  fName:'Nama', fLat:'Latitud', fLon:'Longitud', saveLoc:'Simpan lokasi',
  namePh:'cth: Blok 12, Zon A',
  manualHint:'Darjah perpuluhan. Tanda tolak untuk selatan dan barat. Latitud −90 hingga 90, longitud −180 hingga 180.',
  errLat:'Latitud mesti antara −90 dan 90.', errLon:'Longitud mesti antara −180 dan 180.',
  errNum:'Masukkan nombor.', dupLoc:'Tempat itu sudah disimpan.',
  bmSat:'Satelit', bmStreet:'Jalan', bmDark:'Gelap',
  dragHint:'Tekan dan tahan lokasi untuk menyusunnya — yang pertama menjadi paparan asal peta',
  sumRain:(p,pk)=>`Hujan ${p}, tertinggi ${pk}%`, sumShowers:(p,pk)=>`Mungkin hujan renyai ${p}, sehingga ${pk}%`,
  sumHot:(t)=>`Kebarangkalian hujan rendah, tertinggi ${t}`, sumCalm:'Kebarangkalian hujan rendah sepanjang hari', sumUnknown:'Data belum cukup',
  sumHotRest:(t)=>`Kebarangkalian hujan rendah untuk baki hari ini, suhu masih boleh mencecah ${t}`, sumCalmRest:'Kebarangkalian hujan rendah untuk baki hari ini',
  sumRainH:(h,pk)=>`Mungkin hujan ${h}` + (pk !== null ? `, sehingga ${pk}%` : ''), sumShowersH:(h,pk)=>`Mungkin hujan renyai ${h}` + (pk !== null ? `, sehingga ${pk}%` : ''),
  sumJoin:a => a.length > 1 ? a.slice(0, -1).join(', ') + ' dan ' + a[a.length - 1] : a.join(''), radarAt:h => 'Radar ' + h,
  pNight:'dini hari', pMorning:'pagi', pAfternoon:'petang', pEvening:'malam',
  condT:'Keadaan', vRain:'Hujan', vWind:'Angin', sInten:'Keamatan', sChance:'Kebarangkalian hujan',
  lyEntry:'Susunan halaman butiran', lyDesc:'Tekan dan tahan satu baris untuk seretnya. Suis di sebelah kanan menunjuk atau menyembunyikan bahagian itu. Suhu di atas dan jalur tarikh kekal di tempatnya.',
  lySummary:'Ayat ringkas', lyTenday:'Sepuluh hari', lyCards:'Kad data', lyCells:'Angka hari itu',
  lyChartT:'Graf perbandingan suhu', lyChartP:'Graf kebarangkalian hujan', lyAccuracy:'Ketepatan', lyOfficial:'Ramalan MetMalaysia',
  shBtn:'Kongsi', shToday:'Hari ini', shTomorrow:'Esok', shNext:'Beberapa hari lagi', shMade:'Dikemas kini', shRain:'Hujan', shChance:'Peluang hujan',
  shMet:'MetMalaysia', shFoot:'Ramalan model, untuk rujukan sahaja.', shFail:'Tidak dapat dikongsi. Sila cuba lagi.', shWait:'Masih dimuatkan, sila tunggu.', shSaved:'Gambar disimpan.',
  ofTitle:'Ramalan MetMalaysia', ofAm:'Pagi', ofPm:'Ptg', ofNight:'Mlm', ofLoading:'Membaca ramalan MetMalaysia…',
  ofFail:'Ramalan MetMalaysia tidak dapat dibaca sekarang.', ofState:'Daerah tempat ini tidak ditemui, jadi ini ramalan untuk kawasan yang lebih luas (dinamakan di penjuru kanan atas).',
  ofNote:'Ramalan bertulis MetMalaysia untuk daerah (melalui data.gov.my), dikemas kini setiap hari. Ia meliputi seluruh daerah, bukan plot ini; bandingkan dengan model di atas.',
  lyChipNote:'Pemilih model ada dalam kad ini. Jika disembunyikan, model ditukar dari tetapan.',
  lyReset:'Pulihkan susunan asal', lyHidden:'Disembunyikan', lyAllHidden:'Semua bahagian tengah disembunyikan; halaman butiran tinggal bahagian atas dan bawah.',
  lyOn:'Ditunjuk', lyOff:'Disembunyi',
  lyDefault:'Asal', lyCustom:'Diubah suai', lyHiddenN:n => `Diubah suai · ${n} disembunyikan`,
  srcRain:'Bar ialah jumlah hujan model yang dipilih; peratusan datang dari Best Match, satu-satunya sumber yang sentiasa ada. Ikon hujan hanya ditunjukkan pada peluang 30% ke atas; had 30% itu ditetapkan oleh aplikasi ini sendiri. Tahap hujan: sehingga 2.5 mm sejam ringan, 2.6 hingga 7.6 mm sederhana, melebihi 7.6 mm lebat, mengikut American Meteorological Society (AMS); kurang 0.1 mm sebagai tiada hujan dan kurang 0.5 mm sebagai gerimis ditetapkan oleh aplikasi ini (AMS menentukan gerimis mengikut saiz titisan, yang tiada dalam model).',
  cWind:'Angin', cPress:'Tekanan', cSun:'Matahari', cUV:'Indeks UV', cHumid:'Kelembapan', cVis:'Penglihatan', cRain:'Hujan',
  dewPoint:(v)=>`Takat embun ${v}`, visClear:'Pandangan jelas', visOk:'Sederhana', visPoor:'Jerebu atau kabus',
  uvLow:'Rendah', uvMid:'Sederhana', uvHigh:'Tinggi', uvVeryHigh:'Sangat tinggi', uvExtreme:'Ekstrem',
  pressLow:'Rendah', pressHigh:'Tinggi', today:'Hari ini',
  ntEntry:'Peringatan', ntOff:'Tidak aktif', ntSummary:(b,w)=>`${b} lokasi · ${w} tempoh`,
  ntMaster:'Aktifkan peringatan', ntWindows:'Tempoh masa', ntRules:'Beritahu apabila', ntBlocks:'Lokasi',
  wMorning:'Pagi', wAfternoon:'Petang', wEvening:'Malam', wNight:'Dini hari',
  ntFrom:'Dari', ntTo:'Hingga', ntAt:'Beritahu pada', ntCross:'Tempoh ini melepasi tengah malam',
  ntTzNote:(z)=>`Masa mengikut zon waktu lokasi itu sendiri (${z})`,
  ntModelNote:'Suhu, hujan dan angin dalam peringatan menggunakan model setiap lokasi; kebarangkalian hujan dari Best Match, sama seperti halaman butiran.',
  bdTab:'Papan notis', bdInbox:'Makluman lepas', bdTitle:'📢 Papan notis InfoBanjir', bdSwitch:'Beritahu saya apabila InfoBanjir menyiarkan notis',
  bdNote:'Poster ramalan banjir dan amaran banjir yang disiarkan JPS di Public InfoBanjir, semua negeri. Disemak setiap 15 minit.',
  bdJps:'Notis InfoBanjir (JPS)', bdMet:'Amaran MetMalaysia sekarang', bdNone:'Tiada notis buat masa ini.', bdMetNone:'Tiada amaran berkuat kuasa.',
  bdFail:'Tidak dapat dibaca sekarang. Sila cuba lagi nanti.', bdLoading:'Memuatkan…', bdOpenJps:'Buka laman Public InfoBanjir', bdOpenMet:'Buka laman MetMalaysia',
  bdForecast:'Ramalan banjir', bdNotice:'Notis', bdUp:'Disiarkan', bdDown:'Tamat', bdValid:'Sah', bdTapPoster:'Ketik poster untuk saiz penuh',
  bdSrc:'Poster dari JPS Public InfoBanjir; amaran dari MetMalaysia (melalui data.gov.my).',
  upTitle:'🆕 Makluman versi baharu', upSwitch:'Beritahu saya apabila versi baharu keluar',
  upNote:'Anda diberitahu setiap kali versi baharu keluar, dengan nombor versi dan perubahannya; ketik makluman untuk mengemas kini. Jika anda sudah membuka versi baharu itu, anda tidak diberitahu.',
  stTitle:'⚠️ Amaran cuaca buruk', stIntro:'Berasingan daripada tempoh masa di atas dan disemak sepanjang hari: amaran rasmi dan sungai setiap 15 minit, radar setiap 5 minit, model setiap jam.',
  stRadar:'Radar MetMalaysia: hujan lebat menghampiri',
  stRadarNote:'Memberitahu anda apabila radar menunjukkan hujan lebat (lebih 20 mm sejam) dalam lingkungan kira-kira 10 km dari lokasi, atau bergerak ke sana dalam masa sejam, dengan arah, jarak dan anggaran masa tiba. Radar melihat hujan, bukan kilat; imej berusia kira-kira 11 minit semasa diterbitkan dan kedudukan boleh tersasar beberapa km. Paling banyak sekali setiap 2 jam bagi setiap lokasi. Malaysia, Singapura dan Brunei sahaja.',
  stFlood:'Paras sungai JPS',
  stFloodNote:'Memberitahu anda apabila stesen paras sungai dalam lingkungan 10 km dari lokasi mencapai paras Amaran atau Bahaya, dengan nama stesen, paras dan had. Setiap stesen sekali bagi setiap tahap sehari, sekali lagi jika naik ke Bahaya. Malaysia sahaja.',
  stOfficial:'Amaran MetMalaysia: ribut petir, hujan berterusan',
  stOfficialNote:'Memberitahu anda apabila MetMalaysia mengeluarkan amaran ribut petir atau hujan berterusan untuk daerah sesuatu lokasi, dengan tempoh dan masa dikeluarkan; amaran hujan berterusan menyatakan tahapnya (Waspada, Buruk, Bahaya) dan dihantar semula jika tahap naik atau tempoh dilanjutkan. Lokasi di Malaysia sahaja.',
  stModel:'Isyarat ribut petir daripada model',
  stModelNote:'Memberitahu anda apabila sekurang-kurangnya 3 daripada 7 model menunjukkan ribut petir dalam 3 jam akan datang: ramalan ribut petir terus, atau hujan lebat (\u22655 mm sejam) dalam atmosfera tidak stabil (CAPE \u22651000). Ini anggaran model yang boleh tersilap atau terlepas, bukan amaran rasmi; paling banyak sekali setiap 3 jam bagi setiap lokasi.',
  stPlots:'Lokasi untuk diberi amaran', stLooking:'Mencari daerah\u2026', stNotMy:'Di luar Malaysia: isyarat model sahaja',
  stGeoFail:'Daerah tidak dapat dicari, akan dicuba lagi; buat masa ini isyarat model sahaja', stOsm:'Nama daerah daripada OpenStreetMap',
  qrCap:'Imbas untuk membuka aplikasi ini terus dalam pelayar telefon', qrAlt:'Kod QR untuk membuka aplikasi ini', shareApp:'Kongsi pautan aplikasi', shareText:'Perbandingan cuaca pelbagai model dengan peringatan setiap petak', linkCopied:'Pautan disalin',
  shareSec:'Kongsi aplikasi ini', secShow:'Peringatan & susun atur', secModels:'Model cuaca', updLatest:'Terkini', updChecking:'Menyemak…', updGet:'Kemas kini', updNone:'Anda sudah ada versi terkini', updOffline:'Tiada talian. Semak semula apabila dalam talian', published:w => 'Diterbitkan ' + w, whatsNew:'Apa yang baharu',
  updReady:'Versi baharu sudah sedia', updNow:'Kemas kini', updLater:'Nanti',
  noticeAt:(w)=>`Dihantar ${w}`, noticeMore:(n)=>`${n} lagi lokasi tidak muat dalam pemberitahuan ini; lihat dalam senarai lokasi.`, noticeGone:'Lokasi ini telah dipadam',
  mapLoading:'Memuatkan peta\u2026', mapFail:'Peta gagal dimuatkan.',
  updAt:(w)=>`Dikemas kini ${w}`, updAgo:(h)=>`${h} jam lalu`,
  saveFail:'Gagal simpan: storan telefon mungkin penuh, jadi perubahan terakhir mungkin tidak disimpan.',
  covNone:(s)=>`Tiada data untuk hari ini: ${s}`, covPart:(s)=>`Hanya sebahagian hari ini, tidak dikira dalam perbezaan di atas: ${s}`, covUntil:(d)=>`hingga ${d}`, covHours:(h)=>`${h} jam`,
  ntDigest:'Ringkasan harian', ntThreshold:'Hanya bila melebihi',
  rRainLevel:'Tahap hujan', rainLvNames:['Tiada hujan', 'Gerimis', 'Hujan ringan', 'Hujan sederhana', 'Hujan lebat', 'Ribut petir'],
  ntLevelNote:'Daripada jam paling basah dalam tempoh itu, menggunakan jumlah hujan ramalan model. Tahap ini ditetapkan oleh aplikasi ini sendiri, bukan MetMalaysia: gerimis kurang 0.5 mm sejam, hujan ringan sehingga 2.5 mm, sederhana 2.6 hingga 7.6 mm, lebat melebihi 7.6 mm (had ringan, sederhana dan lebat mengikut American Meteorological Society); ribut petir dalam ramalan dikira sebagai ribut petir.',
  rRainProb:'Peluang hujan', rRainSum:'Jumlah hujan', rTMax:'Suhu tertinggi', rTMin:'Suhu terendah', rWind:'Angin', rGust:'Tiupan',
  ntNoLoc:'Belum ada lokasi. Tambah satu dahulu, kemudian pilih yang mana hendak diperingatkan.',
  ntNoWin:'Keempat-empat tempoh dimatikan. Hidupkan sekurang-kurangnya satu di atas.',
  ntPermOn:'Pemberitahuan dibenarkan', ntPermAsk:'Benarkan pemberitahuan', ntPermDenied:'Pemberitahuan disekat oleh sistem. Cari tapak atau aplikasi ini dalam tetapan telefon dan benarkan semula.',
  ntTest:'Hantar pemberitahuan ujian', ntTestTitle:'MYForecast', ntTestBody:'Laluan pemberitahuan berfungsi. Peringatan berjadual dihantar oleh pelayan pada masa yang anda tetapkan.',
  ntTestFail:'Pelayar ini tidak boleh memaparkan pemberitahuan.',
  ntSynced:'Didaftarkan — peringatan akan sampai mengikut tetapan di atas.',
  ntSyncing:'Mendaftar…', ntSyncFail:'Pendaftaran gagal; ia akan cuba lagi. Semak sambungan anda.',
  ntNeedPerm:'Hidupkan suis dan benarkan pemberitahuan, barulah peringatan akan sampai.',
  ntNoBlocksSel:'Belum ada lokasi ditanda. Pilih satu dalam jadual di bawah.',
  ntNoActive:'Tempoh yang digunakan oleh lokasi bertanda semuanya dimatikan, jadi tiada peringatan dihantar. Hidupkan semula untuk sambung.',
  ntIosHint:'Pada iPhone, aplikasi mesti ditambah ke Skrin Utama dahulu — pemberitahuan tidak sampai jika hanya dibuka dalam pelayar.',
  mapHint:'Tekan + untuk letak lokasi, atau cari nama tempat di atas', locsUnit:n=>'lokasi',
  railLocate:'Cari saya', railAdd:'Tambah lokasi', railLayer:'Peta asas', mapSearchPh:'Cari nama tempat',
  placeName:'Nama (kosong guna koordinat)',
  placeConfirm:'Letak di sini', placeCancel:'Batal',
  pickModel:'Model ramalan', pickModelD:'Pilih model yang menjana lokasi ini.',
  unavail:'Tiada data untuk lokasi ini', avail:'Ada',
  now:'Sekarang', humid:'Kelembapan', wind:'Angin', gust:'Tiupan', press:'Tekanan',
  myTime:'waktu Malaysia', hiLo:'Tinggi/Rendah', modelWord:'Model', chanceBM:'peluang Best Match', lyNextHour:'Hujan sejam akan datang', lyRainMap:'Peta hujan', rmOpen:'Ketik untuk animasi', rmOut:'Tempat ini di luar radar MetMalaysia. Ketik untuk melihat ramalan hujan 12 jam.', lyAir:'Kualiti udara',
  nhTitle:'Hujan sejam akan datang', nhDry:'Tiada hujan dalam sejam akan datang', nhRadarDry:'Radar tidak nampak awan hujan untuk sejam akan datang', nhDryWin:(a, b) => 'Tiada hujan dari ' + a + ' hingga ' + b, nhRadarDryWin:(a, b) => 'Radar tidak nampak awan hujan dari ' + a + ' hingga ' + b, nhAllWin:(lv, a, b) => lv + ' dari ' + a + ' hingga ' + b, nhStill:b => 'masih hujan pada ' + b, nhUpd:h => 'Imej radar terbaru kira-kira ' + h, nhNoRain:'Tiada hujan', nhTouch:'Sentuh dan seret sepanjang carta untuk melihat hujan pada setiap masa. ', nhButModel:p => 'Tetapi ramalan model memberi jam ini ' + p + '% peluang hujan. Radar hanya nampak awan hujan yang sudah terbentuk.', nhRain:'Hujan sepanjang sejam akan datang', nhStarts:h => 'Hujan bermula kira-kira ' + h, nhStops:h => 'Hujan berhenti kira-kira ' + h,
  nhLv:['', 'hujan ringan', 'hujan sederhana', 'hujan lebat', 'hujan sangat lebat'], nhStartAt:(h, lv) => lv + ' dari ' + h, nhTurnAt:(h, lv) => 'menjadi ' + lv + ' pada ' + h,
  nhStopAt:h => 'berhenti kira-kira ' + h, nhNowIs:lv => lv + ' sekarang', nhAll:lv => lv + ' sepanjang sejam', nhJoin:', ', nhInfo:'Tentang data ini',
  nhFail:'Radar tidak dapat dibaca sekarang', nhSrc:h => 'Radar MetMalaysia, cerapan (' + h + '). Sejam ke hadapan diunjurkan oleh aplikasi ini mengikut pergerakan hujan dalam 20 minit terakhir; ia bukan ramalan MetMalaysia dan tidak dapat menunjukkan hujan membesar atau reda. Nilai mm pada carta dianggarkan daripada warna radar. \u201cMungkin hujan dari\u201d pada kad utama datang dari ramalan model, jadi kedua-duanya boleh berbeza',
  acctTitle:'Akaun', acctSub:'Log masuk dengan Google dan lokasi simpanan, peringatan dan susun atur anda kembali di telefon baharu. Semuanya berfungsi sama tanpa log masuk.', signInG:'Teruskan dengan Google', signOut:'Log keluar', syncNow:'Selaraskan',
  syncWhat:'lokasi, peringatan, susun atur, unit, model, bahasa', lastSync:w => 'Terakhir diselaraskan ' + w, notSynced:'Belum diselaraskan', stOk:'Diselaraskan', stBusy:'Menyelaraskan', stOff:'Luar talian', stErr:'Tidak diselaraskan', stDenied:'Belum disediakan', outAskT:'Log keluar?', outAsk:'Lokasi dan tetapan anda kekal di telefon ini. Log masuk semula dengan akaun Google yang sama untuk menyelaraskan lagi.', outNo:'Batal',
  syncing:'Menyelaraskan…', synced:'Lokasi diselaraskan', syncOffline:'Tiada talian; akan diselaraskan apabila dalam talian', syncError:'Tidak dapat diselaraskan kali ini; akan cuba lagi', syncDenied:'Penyelarasan awan belum dihidupkan; lokasi kekal di telefon ini', syncOn:'Penyelarasan dihidupkan',
  signedIn:n => 'Log masuk sebagai ' + n + '; lokasi akan diselaraskan', signedOut:'Log keluar; lokasi anda kekal di telefon ini', signInFail:'Log masuk tidak berjaya. Sila cuba lagi', signInSlow:'Google terlalu lama menjawab. Ketik butang untuk cuba lagi.', signInBlocked:'Telefon anda menyekat tetingkap log masuk Google. Ketik butang sekali lagi.', signInOffline:'Perlu talian untuk log masuk',
  wTag:'Semua ramalan, sebelah-menyebelah', wWait:'Membuka Google…',
  wTitle:'Selamat datang', wLead:'Ramalan daripada model cuaca di seluruh dunia, bersebelahan, dengan peringatan hujan bagi setiap petak.', wGSub:'Tempat, peringatan dan susun atur anda kekal selaras di setiap telefon anda', wOr:'atau', wGuest:'Mula tanpa log masuk', wFoot:'Anda boleh log masuk atau keluar kemudian dalam Tetapan.',
  airTitle:'Kualiti udara', airLv:['Baik','Sederhana','Tidak sihat untuk golongan sensitif','Tidak sihat','Sangat tidak sihat','Berbahaya'], airMax:v => 'tertinggi hari ini ' + v,
  airFail:'Kualiti udara tidak dapat dibaca sekarang', airSrc:'Kualiti udara Open-Meteo · model CAMS. Skala AQI AS, tidak sama dengan IPU Malaysia',
  rainFrom:h => 'Mungkin hujan dari ' + h, rainToday:'Hujan hari ini', rainChance:'Peluang hujan', rainChanceMax:'Peluang hujan tertinggi', uv:'Indeks UV', uvMax:'UV tertinggi', dir:'Arah', sunrise:'Matahari naik', sunset:'Matahari turun',
  probSrc:'Peluang hujan dan UV datang dari model gabungan Best Match, kerana beberapa model tidak mengeluarkannya.',
  now2:'Sekarang',
  glAdd:'Tambah lokasi',
  tMax:'Tertinggi', tMin:'Terendah', rainSum:'Jumlah hujan', windMax:'Angin maksimum',
  vTemp:'Suhu', hiMark:'T', loMark:'R',
  spreadTxt:(a,b,ut,ur)=>`Untuk hari ini, model berbeza sehingga ${a} ${ut} pada suhu tertinggi dan ${b} ${ur} pada jumlah hujan. Jurang lebih besar bermakna ramalan kurang pasti.`,
  accT7:'Ketepatan ramalan mengikut model',
  accIdle:'Semakan ini mengambil ramalan lalu setiap model dan analisis semula ERA5 secara berasingan, jadi ia tidak berjalan hanya kerana halaman dibuka.',
  accRun:'Jalankan semakan', accSub:'berbanding analisis semula ERA5',
  accLoading:'Mengambil ramalan lalu setiap model dan membandingkannya dengan analisis semula ERA5\u2026',
  accWindow:(a,b,n)=>`Tempoh disemak: ${a} hingga ${b} (UTC), ${n} jam yang sama untuk setiap model`,
  accMethodEra:'Kaedah: untuk setiap jam dalam tempoh itu, ramalan setiap model yang dibuat 1 hari dan 3 hari lebih awal dibandingkan dengan analisis semula ERA5 ECMWF bagi jam itu, sebagai ralat mutlak purata (MAE). Semua model dinilai pada jam yang sama. Lebih kecil bermakna model itu meramal lebih tepat di sini. Disusun mengikut ralat 1 hari lebih awal.',
  accEraNote:'Tiga peringatan. ERA5 ialah analisis semula, bukan ukuran di petak anda dan bukan ganti tolok hujan; ia dihasilkan oleh ECMWF dan mungkin sedikit memihak kepada ECMWF. ERA5 diterbitkan kira-kira seminggu lewat, jadi semakan ini melihat satu hingga dua minggu lalu dengan data lebih sedikit daripada dua minggu: jadikan panduan sahaja. Best Match turut disenaraikan, berdasarkan ramalan lalunya sendiri; jika yang diterima sebenarnya ERA5 itu sendiri (ralat 0), ia tidak disenaraikan.',
  accNone:'ERA5 atau ramalan lalu model tidak dapat dibaca (ERA5 diterbitkan kira-kira seminggu lewat, atau titik akhir tidak menjawab), jadi senarai ini beralih kepada jarak setiap model dari konsensus. Itu persetujuan, bukan ketepatan.',
  accCons:'Jarak dari konsensus', accConsD:'Purata beza antara setiap model dengan purata semua model, untuk suhu 48 jam akan datang. Jurang kecil hanya bermakna ia sepakat dengan majoriti.',
  accBest:'Ralat 1 hari terkecil', accMae:'Ralat · 1 hari / 3 hari lebih awal',
  accMissing:(s)=>`Tiada cukup ramalan lalu untuk dinilai, tidak disenaraikan: ${s}`,
  editName:'Tukar nama', rename:'Nama baharu', rmLoc:'Buang lokasi ini', failLoad:'Gagal memuatkan ramalan. Sila cuba sebentar lagi.', failBusy:'Perkhidmatan ramalan sedang mengehadkan permintaan dari rangkaian ini (terlalu ramai dalam rangkaian yang sama); aplikasi akan memuat semula sendiri.',
  retry:'Cuba lagi', offline:'Di luar talian — data terakhir dipaparkan.', noNet:'Anda di luar talian. Cuba lagi bila ada sambungan.',
  unitSection:'Unit', tempU:'Suhu', windU:'Angin', rainU:'Hujan',
  defModel:'Model asal untuk lokasi baharu', defModelD:'Digunakan bila anda tambah lokasi. Boleh tukar untuk setiap lokasi.',
  cmpSection:'Model untuk dibanding', cmpD:'Model bertanda muncul dalam carta banding dan semakan ketepatan.',
  about:'Perihal', version:'Versi',
  relAll:'Apa yang baharu', relTitle:'Apa yang berubah', relDone:'Faham', dataSrc:'Sumber data', savedOk:'Disimpan', deleted:'Dibuang',
  movedTitle:'CompareCast kini MYForecast',
  movedLead:'Anda membuka alamat atau ikon CompareCast yang lama. Aplikasi ini ada nama baharu dan alamat baharu. Ikon lama masih berfungsi buat masa ini, tetapi sila tukar kepada ikon baharu:',
  movedSignIn:'Mula-mula log masuk dengan Google di bahagian atas Tetapan, supaya tempat dan tetapan anda disimpan dalam akaun.',
  movedSignedIn:'Anda sudah log masuk dengan Google, jadi tempat dan tetapan anda sudah disimpan dalam akaun.',
  movedSteps:['Salin alamat baharu di bawah dan bukanya dalam Safari (Chrome pada Android).',
    'iPhone: ketik Kongsi → Tambah ke Skrin Utama. Android: ketik ⋮ di penjuru kanan atas → Tambah ke skrin Utama.',
    'Buka ikon baharu dan log masuk dengan akaun Google yang sama; tempat dan tetapan anda kembali dengan sendirinya. Untuk peringatan, benarkan pemberitahuan semula dalam ikon baharu.',
    'Kemudian padam ikon CompareCast yang lama.'],
  movedCopy:'Salin alamat baharu',
  ovLayer:'Lapisan cuaca', ovOff:'Tutup', ovRadar:'Radar', ovIr:'Satelit · inframerah', ovVis:'Satelit · cahaya nampak', ovFc:'Ramalan hujan',
  ovMenuNote:'Sumber: radar dari MetMalaysia; satelit dari Himawari JMA; ramalan 12 jam dari Open-Meteo (model lalai yang sama seperti kad anda). Ramalan 1 jam menggerakkan hujan pada radar mengikut arah dan laju semasa, jadi ia tidak dapat menunjukkan hujan membesar atau reda.',
  ovSub:{fc:'sejam dan 12 jam akan datang', radar:'hujan yang sedang turun · sejam lepas', ir:'awan, siang dan malam · 3 jam lepas', vis:'awan, siang sahaja · 3 jam lepas'},
  ovFcWhat:{'1h':'Lepas: radar MetMalaysia, cerapan · sejam akan datang: diunjurkan oleh aplikasi mengikut pergerakan hujan', '12h':m => '12 jam akan datang · model ' + m + ' (Open-Meteo)'},
  ovAbout:'kira-kira ', ovObserved:'radar, cerapan · MetMalaysia', ovPredicted:'radar diunjurkan oleh aplikasi', ovNow:'Kini', ovIn:m => `+${m} min`,
  ovLv:['Ringan', 'Sederhana', 'Lebat', 'Sangat lebat'], ovFcOut:'Kawasan ini di luar radar: radar hanya meliputi Malaysia, Singapura dan Brunei.',
  ovWhat:{radar:'Radar, cerapan (MetMalaysia): hujan yang sedang turun', ir:'Satelit inframerah: awan (lebih putih = lebih tinggi, lebih sejuk)', vis:'Satelit cahaya nampak: awan (siang sahaja)'}, ovNewest:'terkini',
  ovLoading:'Memuatkan lapisan\u2026', ovFail:'Lapisan ini tidak dapat dimuatkan. Cuba sebentar lagi.', ovAgo:m => m < 1 ? 'baru sahaja' : `${m} minit lalu`,
  ovRain:'hujan renyai', ovHeavy:'hujan sangat lebat', ovWarm:'cerah atau awan rendah', ovCold:'awan tinggi, mungkin ribut', ovDark:'cerah', ovBright:'awan tebal',
  ovPlay:'Main', ovPause:'Jeda',
  privTitle:'Privasi',
  privItems:['Lokasi, tetapan dan sejarah makluman anda biasanya hanya disimpan dalam telefon ini. Tiada akaun, dan tiada nama, e-mel atau nombor telefon dikumpulkan.',
    'Hanya apabila anda menghidupkan Peringatan, perkara berikut disegerakkan ke pelayan tolakan (Cloudflare): alamat tolakan telefon (dikeluarkan oleh Apple atau Google), nama, koordinat dan daerah setiap lokasi yang ditanda, tetapan peringatan, bahasa, unit dan versi aplikasi. ID rawak mengenal pasti telefon.',
    'Pelayan tidak menyimpan kandungan makluman, dan tidak menyimpan sejarah kedudukan anda.',
    'Untuk mendapatkan cuaca, telefon menghantar koordinat lokasi ke Open-Meteo, dan ke OpenStreetMap untuk mencari daerahnya; jubin peta datang dari Esri. Pelayan juga menggunakan koordinat untuk meminta ramalan daripada Open-Meteo semasa menyemak amaran.',
    'Mematikan Peringatan memadam rekod anda daripada pelayan; beberapa penanda yang menghalang makluman berulang (ID rawak sahaja) tamat sendiri, selepas enam bulan paling lama.'],
  tabInbox:'Makluman', inboxTitle:'Makluman lepas', inboxClear:'Kosongkan', inboxEmpty:'Belum ada makluman.\nMulai 3.27.0, setiap makluman yang diterima telefon ini disimpan di sini selama 30 hari (paling banyak 100).',
  inboxNote:'Disimpan dalam telefon ini sahaja; memadam aplikasi atau mengosongkan data laman web Safari akan mengosongkannya.', inboxCleared:'Makluman dikosongkan',
  saSection:'Animasi langit', saOpts:['Penuh', 'Jimat bateri', 'Tutup'],
  saNote:'Jimat bateri melukis langit pada resolusi lebih rendah untuk menjimatkan kuasa. Tutup menunjukkan gambar pegun sahaja.',
  rrSection:'Julat radar', rrSpot:'Titik ini',
  rrNote:'Hujan sekarang ialah hujan paling lebat dalam julat ini. Julat lebih besar nampak hujan berdekatan lebih awal, tetapi boleh mengira hujan yang tiada di tempat anda.',
  langSection:'Bahasa', aboutEntry:'Panduan & perihal', yesterday:'Semalam'
}};

/* ---------- 3. Weather codes + icons ---------- */
const WMO = {
  0:{zh:'晴',en:'Clear',ms:'Cerah',i:'sun',s:'clear'},
  1:{zh:'大致晴朗',en:'Mostly clear',ms:'Cerah berawan',i:'sun',s:'clear'},
  2:{zh:'局部多云',en:'Partly cloudy',ms:'Sebahagian berawan',i:'part',s:'cloud'},
  3:{zh:'阴',en:'Cloudy',ms:'Mendung',i:'cloud',s:'cloud'},
  45:{zh:'雾',en:'Fog',ms:'Kabus',i:'fog',s:'cloud'},
  48:{zh:'冻雾',en:'Rime fog',ms:'Kabus beku',i:'fog',s:'cloud'},
  51:{zh:'小毛毛雨',en:'Light drizzle',ms:'Gerimis ringan',i:'driz',s:'rain'},
  53:{zh:'毛毛雨',en:'Drizzle',ms:'Gerimis',i:'driz',s:'rain'},
  55:{zh:'大毛毛雨',en:'Heavy drizzle',ms:'Gerimis lebat',i:'driz',s:'rain'},
  56:{zh:'冻毛毛雨',en:'Freezing drizzle',ms:'Gerimis beku',i:'driz',s:'rain'},
  57:{zh:'冻毛毛雨',en:'Freezing drizzle',ms:'Gerimis beku',i:'driz',s:'rain'},
  61:{zh:'小雨',en:'Light rain',ms:'Hujan ringan',i:'rain',s:'rain'},
  63:{zh:'中雨',en:'Rain',ms:'Hujan',i:'rain',s:'rain'},
  65:{zh:'大雨',en:'Heavy rain',ms:'Hujan lebat',i:'rain',s:'rain'},
  66:{zh:'冻雨',en:'Freezing rain',ms:'Hujan beku',i:'rain',s:'rain'},
  67:{zh:'冻雨',en:'Freezing rain',ms:'Hujan beku',i:'rain',s:'rain'},
  71:{zh:'小雪',en:'Light snow',ms:'Salji ringan',i:'snow',s:'rain'},
  73:{zh:'雪',en:'Snow',ms:'Salji',i:'snow',s:'rain'},
  75:{zh:'大雪',en:'Heavy snow',ms:'Salji lebat',i:'snow',s:'rain'},
  77:{zh:'雪粒',en:'Snow grains',ms:'Butir salji',i:'snow',s:'rain'},
  80:{zh:'阵雨',en:'Rain showers',ms:'Hujan renyai',i:'rain',s:'rain'},
  81:{zh:'中阵雨',en:'Rain showers',ms:'Hujan renyai',i:'rain',s:'rain'},
  82:{zh:'强阵雨',en:'Violent showers',ms:'Hujan lebat',i:'rain',s:'rain'},
  85:{zh:'阵雪',en:'Snow showers',ms:'Salji renyai',i:'snow',s:'rain'},
  86:{zh:'强阵雪',en:'Snow showers',ms:'Salji renyai',i:'snow',s:'rain'},
  95:{zh:'雷阵雨',en:'Thunderstorms',ms:'Ribut petir',i:'storm',s:'rain'},
  96:{zh:'雷阵雨伴有冰雹',en:'Thunderstorm, hail',ms:'Ribut petir, hujan batu',i:'storm',s:'rain'},
  99:{zh:'雷阵雨伴有大冰雹',en:'Severe thunderstorm',ms:'Ribut petir kuat',i:'storm',s:'rain'}
};
const wmo = c => WMO[c] || {zh:'—',en:'—',ms:'—',i:'cloud',s:'cloud'};

const _iconCache = {};
function icon(kind, size){
  const ck = kind + '@' + size;
  if(_iconCache[ck] !== undefined) return _iconCache[ck];
  return (_iconCache[ck] = buildIcon(kind, size));
}
function buildIcon(kind, size){
  const s = size || 64, S = `width="${s}" height="${s}" viewBox="0 0 64 64" fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const cl = '<path d="M18 44h26a9 9 0 0 0 .6-18A13 13 0 0 0 20 28a8 8 0 0 0-2 15.8z" fill="rgba(255,255,255,.92)"/>';
  switch(kind){
    case 'sun': return `<svg ${S}><circle cx="32" cy="32" r="12" fill="#ffd76e"/><g stroke="#ffd76e" stroke-width="3.4"><path d="M32 9v6M32 49v6M9 32h6M49 32h6M16 16l4 4M44 44l4 4M48 16l-4 4M20 44l-4 4"/></g></svg>`;
    case 'moon': return `<svg ${S}><path d="M40 8a24 24 0 1 0 16 44A26 26 0 0 1 40 8z" fill="#e9eeff"/></svg>`;
    case 'part': return `<svg ${S}><circle cx="24" cy="24" r="9.5" fill="#ffd76e"/><g stroke="#ffd76e" stroke-width="3"><path d="M24 6v5M6 24h5M37 22h5M11 11l3.5 3.5M37 11l-3.5 3.5"/></g>${cl}</svg>`;
    case 'partn': return `<svg ${S}><path d="M32 8a16 16 0 1 0 10 28A17 17 0 0 1 32 8z" fill="#e9eeff"/>${cl}</svg>`;
    case 'cloud': return `<svg ${S}>${cl}</svg>`;
    case 'fog': return `<svg ${S}>${cl}<g stroke="rgba(255,255,255,.75)" stroke-width="3.4"><path d="M14 51h36M20 58h26"/></g></svg>`;
    case 'driz': return `<svg ${S}>${cl}<g stroke="#9fd4ff" stroke-width="3.4"><path d="M24 50v4M34 50v5M44 50v4"/></g></svg>`;
    case 'rain': return `<svg ${S}>${cl}<g stroke="#7cc4ff" stroke-width="3.6"><path d="M23 49l-3 8M33 49l-3 9M43 49l-3 8"/></g></svg>`;
    case 'snow': return `<svg ${S}>${cl}<g stroke="#dff1ff" stroke-width="3.2"><path d="M23 52v6M20 55h6M37 52v6M34 55h6"/></g></svg>`;
    case 'storm': return `<svg ${S}>${cl}<path d="M34 47l-9 10h8l-3 8 10-11h-8l4-7z" fill="#ffd76e"/><g stroke="#7cc4ff" stroke-width="3.4"><path d="M22 49l-2 7M45 49l-2 7"/></g></svg>`;
    default: return `<svg ${S}>${cl}</svg>`;
  }
}
const iconFor = (code, isDay) => {
  const w = wmo(code);
  if(isDay === 0 && (w.i === 'sun' || w.i === 'part')) return w.i === 'sun' ? 'moon' : 'partn';
  return w.i;
};

/* ---------- 4. Storage ---------- */
const KEY = 'predictweather:v2';
const store = {
  async get(k){
    try{ const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; }
    catch(e){ return null; }
  },
  /* true when it stuck; a full or blocked storage used to fail in silence */
  async set(k, v){
    try{ localStorage.setItem(k, JSON.stringify(v)); return true; }
    catch(e){ return false; }
  }
};
let S = {
  lang:'zh', locations:[], defaultModel:'best_match',
  compare:MODELS.map(m => m.id),
  units:{temp:'celsius', wind:'kmh', rain:'mm'},
  basemap:'sat',
  /* how far round a place the radar's "now" looks for rain, in km; 0 is
     the place's own radar pixel (Bryan, 2026-12-13) */
  radarKm:0,
  /* the moving sky: 'full', 'save' (drawn at lower resolution) or 'off'
     (one still picture) (Bryan, 2026-12-13) */
  skyAnim:'full',
  /* null means "whatever the build's default order is" — resolved against the
     section registry on every render, never frozen into a list (layout.js) */
  layout:null
};
/* said once per session: a failed save means the change is gone on the next
   launch, and the user would otherwise find out only then */
let saveWarned = false;
const save = () => {
  /* tells the sign-in sync (account.js) when the places or a synced setting changed */
  if(typeof acctNoteSave === 'function') acctNoteSave();
  return saveNow();
};
const saveNow = () => store.set(KEY, S).then(ok => {
  if(ok || saveWarned) return;
  saveWarned = true;
  toast(t('saveFail'));
});
const t = k => T[S.lang][k];

/* ---------- 4b. Reminder settings ----------
   Thresholds are stored in metric (°C, km/h, mm) and converted only for
   display, so switching units never has to migrate stored numbers and a 35
   can never be reinterpreted as 35°F. */
const NOTIFY_DEFAULTS = {
  enabled:false,
  windows:[
    {id:'morning',   on:true,  from:'06:00', to:'12:00', at:'06:00', mode:'threshold'},
    {id:'afternoon', on:true,  from:'12:00', to:'18:00', at:'12:00', mode:'threshold'},
    {id:'evening',   on:false, from:'18:00', to:'23:59', at:'18:00', mode:'digest'},
    {id:'night',     on:false, from:'00:00', to:'06:00', at:'00:00', mode:'digest'}
  ],
  rules:{
    /* how heavy, by the wettest hour: 1 drizzle … 3 moderate … 5 thunderstorm
       (notifylogic.js rainLevelOf). Moderate and up by default: a chance of
       rain said nothing about whether it was a drizzle or a downpour. */
    rainLevel:{on:true, v:3},
    rainProb:{on:true,  v:60},
    rainSum: {on:false, v:5},
    tMax:    {on:false, v:35},
    tMin:    {on:false, v:22},
    wind:    {on:true,  v:20},
    gust:    {on:false, v:35}
  },
  /* which storm sources to use; each plot still has to be ticked (l.storm) */
  storm:{official:true, model:true, radar:true, flood:true},
  /* a push when a new version of the app is out */
  app:true,
  /* a push when InfoBanjir puts up a new notice (all states) */
  board:true
};
const NOTIFY_RULES = ['rainLevel', 'rainProb','rainSum','tMax','tMin','wind','gust'];
const clone = o => JSON.parse(JSON.stringify(o));

/* Repairs S.notify in place. The time inputs hand back '' when cleared and
   localStorage can hold anything at all, so nothing here is trusted. */
function normalizeNotify(){
  if(!S.notify || typeof S.notify !== 'object') S.notify = clone(NOTIFY_DEFAULTS);
  const N = S.notify;
  N.enabled = !!N.enabled;

  const byId = {};
  if(Array.isArray(N.windows)) N.windows.forEach(w => { if(w && w.id) byId[w.id] = w; });
  N.windows = NOTIFY_DEFAULTS.windows.map(def => {
    const w = byId[def.id] || {};
    const time = (v, fb) => minutesOf(v) < 0 ? fb : v;
    return {
      id:def.id,
      on:typeof w.on === 'boolean' ? w.on : def.on,
      from:time(w.from, def.from),
      to:time(w.to, def.to),
      at:time(w.at, def.at),
      mode:(w.mode === 'digest' || w.mode === 'threshold') ? w.mode : def.mode
    };
  });

  const r = (N.rules && typeof N.rules === 'object') ? N.rules : {};
  /* The chance rule is left as it is. A push server older than 3.35.0
     drops the rain level it does not know, so switching the chance off here
     would have left such a server with no rain rule at all. Someone who
     wants no reminder for a mere drizzle switches the chance off themselves. */
  N.rules = {};
  NOTIFY_RULES.forEach(k => {
    const def = NOTIFY_DEFAULTS.rules[k], got = r[k] || {};
    N.rules[k] = {
      on:typeof got.on === 'boolean' ? got.on : def.on,
      v:Number.isFinite(+got.v) ? +got.v : def.v
    };
  });

  const st = (N.storm && typeof N.storm === 'object') ? N.storm : {};
  N.storm = {
    official:typeof st.official === 'boolean' ? st.official : NOTIFY_DEFAULTS.storm.official,
    model:typeof st.model === 'boolean' ? st.model : NOTIFY_DEFAULTS.storm.model,
    radar:typeof st.radar === 'boolean' ? st.radar : NOTIFY_DEFAULTS.storm.radar,
    flood:typeof st.flood === 'boolean' ? st.flood : NOTIFY_DEFAULTS.storm.flood
  };
  N.app = typeof N.app === 'boolean' ? N.app : NOTIFY_DEFAULTS.app;
  N.board = typeof N.board === 'boolean' ? N.board : NOTIFY_DEFAULTS.board;

  /* a window that no longer exists must not keep a location subscribed to it */
  const ids = N.windows.map(w => w.id);
  S.locations.forEach(l => {
    l.notify = Array.isArray(l.notify) ? l.notify.filter(x => ids.includes(x)) : [];
    l.storm = l.storm === true;
    if(l.geo && typeof l.geo !== 'object') delete l.geo;
  });
}

function notifySummary(){
  if(!S.notify || !S.notify.enabled) return t('ntOff');
  const blocks = S.locations.filter(l => (l.notify || []).length || l.storm).length;
  const wins = S.notify.windows.filter(w => w.on).length;
  return t('ntSummary')(blocks, wins);
}
/* the settings row says whether anything was changed, and what was hidden —
   a layout the user forgot about is the likeliest reason a card "went missing" */
function layoutSummary(){
  if(isDefaultLayout(S.layout, sectionIds())) return t('lyDefault');
  const off = resolveLayout(S.layout, sectionIds()).filter(x => !x.on).length;
  return off ? t('lyHiddenN')(off) : t('lyCustom');
}

/* ---------- 5. Units ---------- */
const ULBL = {celsius:'°C', fahrenheit:'°F', kmh:'km/h', mph:'mph', kn:'kn', ms:'m/s', mm:'mm', inch:'in'};
const uT = () => ULBL[S.units.temp];
const uW = () => ULBL[S.units.wind];
const uR = () => ULBL[S.units.rain];
const nz = v => v !== null && v !== undefined && !Number.isNaN(v);
const fT = v => nz(v) ? Math.round(v) + '°' : '—';
const fW = v => nz(v) ? (S.units.wind === 'ms' ? v.toFixed(1) : Math.round(v)) + ' ' + uW() : '—';
const fR = v => nz(v) ? (S.units.rain === 'inch' ? v.toFixed(2) : v.toFixed(1)) + ' ' + uR() : '—';
/* bare numbers, for the places that print the unit once in a header instead of
   on every value; the API already answers in the user's units */
const rainOut   = v => S.units.rain === 'inch' ? v.toFixed(2) : v.toFixed(1);
const windShown = v => S.units.wind === 'ms' ? v.toFixed(1) : String(Math.round(v));
const compass = deg => {
  if(!nz(deg)) return '—';
  const pts = ['N','NNE','NE','ENE','E','ESE','SE','SSE','S','SSW','SW','WSW','W','WNW','NW','NNW'];
  return pts[Math.round(deg / 22.5) % 16];
};

/* ---------- 6. API (all endpoints are CORS-enabled for browsers) ---------- */
const API     = 'https://api.open-meteo.com/v1/forecast';
const AIR     = 'https://air-quality-api.open-meteo.com/v1/air-quality';
const GEO     = 'https://geocoding-api.open-meteo.com/v1/search';
const ARCHIVE = 'https://archive-api.open-meteo.com/v1/archive';

/* Open-Meteo's free tier limits each network address (per minute, hour and
   day) and answers 429 with how long to wait. Phones on a carrier share
   addresses, so this can happen to someone who has done nothing wrong. A
   wait of a few seconds is waited out once; a longer one is remembered, said
   on screen as what it is, and the cards reload when it is over. */
let busyUntil = 0;
const RETRY_WAIT_MAX_S = 8;
const failText = () => !navigator.onLine ? t('noNet') : (Date.now() < busyUntil ? t('failBusy') : t('failLoad'));
async function jget(url, ms, retried){
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), ms || 15000);
  try{
    const r = await fetch(url, {signal:ctrl.signal, cache:'no-store'});
    if(r.status === 429){
      const wait = parseInt(r.headers.get('Retry-After') || '', 10);
      const s = Number.isFinite(wait) && wait > 0 ? wait : 60;
      if(!retried && s <= RETRY_WAIT_MAX_S){
        clearTimeout(timer);
        await new Promise(res => setTimeout(res, s * 1000));
        return jget(url, ms, true);
      }
      busyUntil = Math.max(busyUntil, Date.now() + Math.min(s, 6 * 3600) * 1000);
    }
    if(!r.ok) throw new Error('HTTP ' + r.status);
    const j = await r.json();
    /* when it was fetched: nothing on screen used to say, so a day-old number
       looked exactly like a new one (reqlogic.js) */
    if(j && typeof j === 'object') j._at = Date.now();
    return j;
  } finally { clearTimeout(timer); }
}
/* Open-Meteo answers 400 when a model cannot produce a requested variable.
   Only that case is worth retrying with fewer variables. It used to match
   every 4xx, so a rate limit (429) was answered with a second request at
   once — and the compare chart with eight. */
const isBadRequest = e => /HTTP 400\b/.test(String(e && e.message));
function pick(obj, name, model, single){
  if(!obj) return null;
  if(single && obj[name] !== undefined) return obj[name];
  if(obj[name + '_' + model] !== undefined) return obj[name + '_' + model];
  return obj[name] !== undefined ? obj[name] : null;
}
const unitParams = () => ({
  temperature_unit:S.units.temp, wind_speed_unit:S.units.wind, precipitation_unit:S.units.rain
});

/* Variables every model in the list supports. Open-Meteo returns HTTP 400 —
   not nulls — when a model cannot produce a requested variable, so anything
   model-specific (precipitation_probability, uv_index) is fetched separately. */
const SAFE_CURRENT = 'temperature_2m,relative_humidity_2m,visibility,dew_point_2m,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,surface_pressure,precipitation,is_day';
const MIN_CURRENT  = 'temperature_2m,wind_speed_10m,is_day';
const SAFE_HOURLY  = 'temperature_2m,precipitation,weather_code,wind_speed_10m,wind_gusts_10m,wind_direction_10m,is_day';
const MIN_HOURLY   = 'temperature_2m,precipitation';
const SAFE_DAILY   = 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max,wind_gusts_10m_max,sunrise,sunset';
const MIN_DAILY    = 'temperature_2m_max,temperature_2m_min,precipitation_sum';

/* card summary: one model, small payload, with a reduced-variable retry */
/* The full variable set, retried with the minimum on a 400 — a model that
   cannot produce one of them. Offline or a timeout is not retried: it would
   fail the same way. The payload is tagged with the model it came from, so
   it can never be drawn under another model's badge. */
async function fullOrLite(loc, days, full, lite, ms){
  const model = loc.model || S.defaultModel;
  const q = vars => API + '?' + new URLSearchParams(Object.assign(
    {latitude:loc.lat, longitude:loc.lon, models:model, timezone:'auto', forecast_days:days}, unitParams(), vars));
  let j;
  try{ j = await jget(q(full), ms); }
  catch(e){ if(!isBadRequest(e)) throw e; j = await jget(q(lite), ms); }
  if(j && typeof j === 'object') j._model = model;
  return j;
}
/* card summary: one model, small payload, with today's hours so the card
   can say when rain is coming. The chance of rain comes from Best Match,
   as on the detail page; the card still loads without it. */
async function getSummary(loc){
  /* With Best Match as the card's model, the chance of rain and the cloud
     cover come in the same request: one call a card instead of two. */
  if((loc.model || S.defaultModel) === 'best_match'){
    const j = await fullOrLite(loc, '2',
      {current:SAFE_CURRENT + ',cloud_cover', hourly:'weather_code,precipitation,precipitation_probability',
       daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum'},
      {current:MIN_CURRENT, hourly:'precipitation', daily:MIN_DAILY});
    if(j && typeof j === 'object'){
      const h = j.hourly, c = j.current;
      if(h && Array.isArray(h.precipitation_probability)) j._prob = probByTime(h.time, h.precipitation_probability);
      if(c && nz(c.cloud_cover)) j._cc = c.cloud_cover;
    }
    return j;
  }
  const [main, ex] = await Promise.allSettled([
    fullOrLite(loc, '2',
      {current:SAFE_CURRENT, hourly:'weather_code,precipitation',
       daily:'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum'},
      {current:MIN_CURRENT, hourly:'precipitation', daily:MIN_DAILY}),
    jget(API + '?' + new URLSearchParams({latitude:loc.lat, longitude:loc.lon, timezone:'auto',
      forecast_days:'2', hourly:'precipitation_probability', current:'cloud_cover'}), 12000)
  ]);
  if(main.status !== 'fulfilled') throw main.reason;
  const j = main.value, eh = ex.status === 'fulfilled' && ex.value && ex.value.hourly;
  if(j && typeof j === 'object' && eh) j._prob = probByTime(eh.time, eh.precipitation_probability);
  const ec = ex.status === 'fulfilled' && ex.value && ex.value.current;
  if(j && typeof j === 'object' && ec && nz(ec.cloud_cover)) j._cc = ec.cloud_cover;
  return j;
}
/* full detail for the main model */
function getMain(loc){
  return fullOrLite(loc, '10',
    {current:SAFE_CURRENT, hourly:SAFE_HOURLY, daily:SAFE_DAILY},
    {current:MIN_CURRENT, hourly:MIN_HOURLY, daily:MIN_DAILY}, 20000);
}
/* precipitation probability and UV are produced by only some models, so they
   always come from Open-Meteo's blended best_match and are labelled as such */
function getExtras(loc){
  const p = Object.assign({
    latitude:loc.lat, longitude:loc.lon, timezone:'auto', forecast_days:'10',
    hourly:'precipitation_probability,uv_index', daily:'precipitation_probability_max,uv_index_max',
    current:'cloud_cover'
  }, unitParams());
  return jget(API + '?' + new URLSearchParams(p), 15000);
}

/* air quality now and through today: Open-Meteo's CAMS forecast */
function getAir(loc){
  const p = {latitude:loc.lat, longitude:loc.lon, timezone:'auto', forecast_days:'1',
    current:'us_aqi,pm2_5,pm10', hourly:'us_aqi'};
  return jget(AIR + '?' + new URLSearchParams(p), 15000);
}

/* merge single-model responses into one suffixed payload, so one failing
   model never blanks the whole compare chart */
function mergeModels(results, models){
  const out = {hourly:{}, daily:{}};
  let ok = 0;
  results.forEach((r, i) => {
    if(r.status !== 'fulfilled' || !r.value) return;
    ok++;
    const id = models[i], v = r.value;
    ['hourly','daily'].forEach(sec => {
      if(!v[sec]) return;
      if(!out[sec].time) out[sec].time = v[sec].time;
      Object.keys(v[sec]).forEach(k => {
        if(k === 'time') return;
        out[sec][k.endsWith('_' + id) ? k : k + '_' + id] = v[sec][k];
      });
    });
  });
  if(!ok) throw new Error('all models failed');
  out._at = Date.now();
  return out;
}
/* light multi-model payload for the compare chart */
async function getCompare(loc, models){
  const mk = list => Object.assign({
    latitude:loc.lat, longitude:loc.lon, models:list.join(','), timezone:'auto', forecast_days:'10',
    hourly:'temperature_2m,precipitation,wind_speed_10m',
    daily:'temperature_2m_max,precipitation_sum,wind_speed_10m_max'
  }, unitParams());
  try{ return await jget(API + '?' + new URLSearchParams(mk(models)), 25000); }
  catch(e){
    /* one model at a time only when one of them refused a variable; offline
       or rate-limited, eight more requests would fail the same way */
    if(!isBadRequest(e)) throw e;
    const rs = await Promise.allSettled(models.map(id => jget(API + '?' + new URLSearchParams(mk([id])), 20000)));
    return mergeModels(rs, models);
  }
}
/* each model's own hourly output over past days, fixed units, for verification */
/* What each model forecast for past hours, 1 and 3 days before them.

   This replaces past_days on the forecast API. For past hours that returns
   each model's latest run about them — a 0-6 hour nowcast, not a forecast
   made days earlier — so the old table ranked starting analyses, not
   forecast skill (review finding B1). Checked on Kuala Lumpur over the same
   216 hours before the change: the old method put ECMWF first; real 1-day
   forecasts put GFS first and ECMWF third. */
const PREV_RUNS = 'https://previous-runs-api.open-meteo.com/v1/forecast';
async function getPrevRuns(loc, models, startDate, endDate){
  const mk = list => ({
    latitude:loc.lat, longitude:loc.lon, models:list.join(','), timezone:'UTC',
    start_date:startDate, end_date:endDate, temperature_unit:'celsius',
    hourly:'temperature_2m_previous_day1,temperature_2m_previous_day3'
  });
  try{ return await jget(PREV_RUNS + '?' + new URLSearchParams(mk(models)), 25000); }
  catch(e){
    const rs = await Promise.allSettled(models.map(id => jget(PREV_RUNS + '?' + new URLSearchParams(mk([id])), 20000)));
    return mergeModels(rs, models);
  }
}
/* ERA5 reanalysis — the verification reference. models=era5 is explicit:
   without it the archive serves a blend of IFS, ERA5 and ERA5-Land, and the
   card was naming a reference it had not requested (finding A05). */
function getEra5(loc, startDate, endDate){
  const p = {
    latitude:loc.lat, longitude:loc.lon, start_date:startDate, end_date:endDate, models:'era5',
    hourly:'temperature_2m', timezone:'UTC', temperature_unit:'celsius'
  };
  return jget(ARCHIVE + '?' + new URLSearchParams(p), 25000);
}
function geoSearch(q){
  const p = {name:q, count:'12', language:geoLangOf(S.lang), format:'json'};
  return jget(GEO + '?' + new URLSearchParams(p), 12000);
}
const ymd = d => d.toISOString().slice(0,10);

/* ---------- 7. Helpers ---------- */
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const el = h => { const d = document.createElement('div'); d.innerHTML = h.trim(); return d.firstElementChild; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const coordText = l => `${(+l.lat).toFixed(4)}°, ${(+l.lon).toFixed(4)}°`;
const locale = () => S.lang === 'zh' ? 'zh-CN' : S.lang === 'ms' ? 'ms-MY' : 'en-GB';
let toastTimer;
function toast(msg){
  const n = $('#toast'); n.textContent = msg; n.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => n.classList.remove('on'), 2200);
}
const cache = {};

/* The cards' last figures, kept between launches (reqlogic.js cardSnapshot).
   Written a moment after the replies settle, so a launch that loads twelve
   cards writes once, not twelve times. Losing it costs nothing but a page of
   placeholders on the next launch, so a full storage is not reported. */
const CARDS_KEY = 'predictweather:cards';
let cardsTimer = null;
function saveCards(){
  clearTimeout(cardsTimer);
  cardsTimer = setTimeout(() => {
    const out = {};
    S.locations.forEach(l => {
      const d = cache[l.id];
      const snap = d && cardSnapshot(d, d._sig);
      if(snap) out[l.id] = snap;
    });
    try{ localStorage.setItem(CARDS_KEY, JSON.stringify(out)); }catch(e){}
  }, 1000);
}
function restoreCards(){
  let saved = null;
  try{ saved = JSON.parse(localStorage.getItem(CARDS_KEY) || 'null'); }catch(e){}
  const sigFor = id => { const l = S.locations.find(x => x.id === id); return l ? cardSig(l) : ''; };
  const ok = usableSnapshots(saved, sigFor, Date.now());
  Object.keys(ok).forEach(id => { if(cache[id] === undefined) cache[id] = ok[id]; });
}

/* The region line under a plot's name, in the app's language. A plot kept
   from before, or saved in another language, shows its old line until the
   line in this language has been looked up (listlogic.js regionIn). A plot
   with no region line (a dropped pin, "My location") shows its coordinates. */
function regionOf(l){
  if(!l.region) return coordText(l);
  const r = regionIn(l, S.lang);
  if(r) return r;
  queueRegion(l);
  return l.region;
}
/* one lookup at a time, a second apart, as OpenStreetMap asks; a plot that
   could not be found is not asked again until the app is opened anew */
const regionTried = new Set(), regionQueue = [];
let regionBusy = false;
function queueRegion(l){
  const k = l.id + '|' + S.lang;
  if(regionTried.has(k)) return;
  regionTried.add(k); regionQueue.push({id:l.id, lang:S.lang});
  if(!regionBusy) runRegions();
}
async function runRegions(){
  regionBusy = true;
  try{
    while(regionQueue.length){
      const {id, lang} = regionQueue.shift();
      const l = S.locations.find(x => x.id === id);
      if(!l || regionIn(l, lang)) continue;
      let line = '', cc = '', osm = false;
      try{
        const q = {name:l.name, count:'10', language:geoLangOf(lang), format:'json'};
        const j = await jget(GEO + '?' + new URLSearchParams(q), 12000);
        const r = nearestResult(j && j.results, l.lat, l.lon, 30);
        if(r){ line = regionText(r, lang); cc = r.country_code || ''; }
      }catch(e){}
      if(!line){
        osm = true;
        try{
          const lg = lang === 'zh' ? 'zh-CN' : lang;
          const r = await fetch(`${GEO_REV}?format=jsonv2&zoom=5&accept-language=${lg}&lat=${l.lat}&lon=${l.lon}`);
          if(r.ok){ const j = await r.json(); line = regionFromOsm(j, lang); cc = (j && j.address && j.address.country_code) || ''; }
        }catch(e){}
      }
      const now = S.locations.find(x => x.id === id);
      if(line && now){
        now.regions = Object.assign({}, now.regions, {[lang]:line});
        if(cc && !now.cc) now.cc = cc;
        save();
        if(lang === S.lang){
          updateCard(id);
          if(D.loc && D.loc.id === id && $('#detail').classList.contains('on')) $('#d-region').textContent = regionOf(now);
        }
      }
      if(osm) await new Promise(res => setTimeout(res, 1100));
    }
  }finally{ regionBusy = false; }
}

/* ---------- 8. Saved list ---------- */
/* "Updated 06:12", with the age once it is past three hours ago. The time is
   the phone's own clock: it answers "how old is this", not "what time is it
   at the plot". */
function updLabel(at){
  if(typeof at !== 'number') return '';
  const f = freshness(at, Date.now()), d = new Date(at);
  const hm = d.toLocaleTimeString(locale(), {hour:'2-digit', minute:'2-digit', hour12:false});
  const when = f.otherDay ? d.toLocaleDateString(locale(), {month:'short', day:'numeric'}) + ' ' + hm : hm;
  return t('updAt')(when) + (f.stale ? ' · ' + t('updAgo')(f.hours) : '');
}
const isStale = d => !!(d && freshness(d._at, Date.now()).stale);

function cardHTML(l){
  let d = cache[l.id];
  const m = M(l.model || S.defaultModel);
  /* a payload fetched for another model is not this card's data */
  if(d && d._model && d._model !== m.id) d = undefined;
  let cls = 'loc', ico = 'cloud', temp, meta, showsBM = false, sky = '', live = false;
  if(d && d.current){
    const c = d.current, day = pick(c,'is_day',m.id,true);
    /* the hour now, or the rain still to come today, with its chance — the
       same rule as the hourly strip — with the radar's now over the model's */
    const o = cardNow(l, d, m);
    const code = o.code, w = wmo(code); ico = iconFor(code, day);
    live = o.radar ? o.radarAt : false;
    cls += ' ' + (w.s === 'rain' ? 'rain' : day === 0 ? 'night' : w.s === 'cloud' ? 'cloud' : '');
    /* the card's sky, colour and motion, as on its place page */
    if(typeof code === 'number'){ cls += ' sky-' + skyTone(code, day); sky = ` data-sky="${code},${day === 0 ? 0 : 1}"`; }
    const rh = pick(c,'relative_humidity_2m',m.id,true);
    const ps = pick(d.daily,'precipitation_sum',m.id,true);
    const what = (o.from ? t('rainFrom')(o.from) : condWord(code, o.lv)) + (nz(o.p) ? ' · ' + Math.round(o.p) + '%' : '');
    /* the chance is always Best Match's (it is the one source that has it
       everywhere), so a card on another model says so */
    showsBM = nz(o.p) && m.id !== 'best_match';
    temp = `<b>${fT(pick(c,'temperature_2m',m.id,true))}</b><span>${esc(what)}</span>`;
    const hi = pick(d.daily,'temperature_2m_max',m.id,true), lo = pick(d.daily,'temperature_2m_min',m.id,true);
    meta = `<span><i>${t('hiLo')}</i> ${fT(hi && hi[0])} / ${fT(lo && lo[0])}</span>
            <span><i>${t('rainToday')}</i> ${ps && nz(ps[0]) ? fR(ps[0]) : '—'}</span>
            <span><i>${t('wind')}</i> ${fW(pick(c,'wind_speed_10m',m.id,true))}</span>
            <span><i>${t('humid')}</i> ${nz(rh) ? Math.round(rh) + '%' : '—'}</span>`;
    if(isStale(d)) cls += ' stale';
  } else if(d === null){
    temp = `<b>—</b><span>${failText()}</span>`; meta = '';
  } else {
    temp = `<b class="skel">28°</b><span class="skel">${t('loading')}</span>`;
    meta = `<span class="skel">${t('loading')}</span>`;
  }
  return `<button class="${cls}" data-id="${l.id}"${sky}>${sky ? '<canvas class="loc-sky" aria-hidden="true"></canvas>' : ''}
      <div class="loc-top">
        <div class="loc-name"><h2>${esc(l.name)}</h2><p>${esc(regionOf(l))}</p></div>
        <div class="loc-side"><div class="loc-ico">${icon(ico, 66)}</div>${live ? `<em class="live">${esc(t('radarAt')(hhmm(live)))}</em>` : ''}</div>
      </div>
      <div class="loc-temp">${temp}</div>
      <div class="loc-meta">${meta}</div>
      <div class="loc-foot">
        <span class="badge"><span class="dot" style="background:${m.color}"></span>${t('modelWord')} · ${m.short}${showsBM ? ' · ' + t('chanceBM') : ''}</span>
        <span class="upd">${d && d._at ? esc(updLabel(d._at)) : coordText(l)}</span>
      </div></button>`;
}
function cardNow(l, d, m){
  const c = d.current, dh = d.hourly;
  const look = nowCode => cardOutlook(c.time, nowCode, nowCode === undefined ? pick(c,'precipitation',m.id,true) : 0,
    dh && dh.time, dh && pick(dh,'weather_code',m.id,true), dh && pick(dh,'precipitation',m.id,true), d._prob);
  const o = cardOutlook(c.time, pick(c,'weather_code',m.id,true), pick(c,'precipitation',m.id,true),
    dh && dh.time, dh && pick(dh,'weather_code',m.id,true), dh && pick(dh,'precipitation',m.id,true), d._prob);
  const lv = radarLevelFor(l), rc = radarCode(o.code, lv, d._cc), radar = lv !== null;
  /* the time of the radar image the card reads, shown in place of "live" */
  const radarAt = radar && NC ? NC.tNewest : null;
  if(rc === o.code) return Object.assign(o, {radar, radarAt, lv});
  /* radar sees rain now: say so, with this hour's chance if the model had it */
  if(lv > 0) return {code:rc, p:o.from ? null : o.p, from:null, radar, radarAt, lv};
  /* radar sees none: read the card as a dry hour, rain later still named */
  return Object.assign(look(rc), {radar, radarAt, lv});
}
/* the radar for the cards: one image for all of them, then each card again */
function cardRadar(){
  if(!S.locations.some(l => fcLatLonPx(l.lat, l.lon, OVL_LAT0, OVL_LON0, OVL_PX_LAT, OVL_PX_LON, OVL_MAP_W, OVL_MAP_H))) return;
  radarNowcast().then(() => S.locations.forEach(l => { updateCard(l.id); updatePin(l.id); })).catch(() => {});
}
function makeCard(l, prev, html){
  html = html || cardHTML(l);
  const node = el(html);
  node._html = html;
  node.addEventListener('click', () => openDetail(l.id));
  if(node.dataset.sky){
    /* the same sky as the card it replaces: its canvas and clouds carry on,
       instead of a new sky starting from scratch every time a figure lands */
    const o = prev && prev._sky, cv = node.querySelector('canvas.loc-sky');
    if(o && cv && prev.dataset.sky === node.dataset.sky){
      cv.replaceWith(o.cv); node._sky = o;
      if(CSKY.io){ CSKY.io.unobserve(prev); CSKY.io.observe(node); }
      if(CSKY.vis.delete(prev)){ CSKY.vis.add(node); cardSkyRun(); }
    } else {
      if(o){ cardSkyDrop(prev); if(CSKY.io) CSKY.io.unobserve(prev); }
      cardSkyAdd(node);
    }
  } else if(prev && prev._sky){ cardSkyDrop(prev); if(CSKY.io) CSKY.io.unobserve(prev); }
  return node;
}
function renderList(){
  const box = $('#loc-list'); box.innerHTML = '';
  const hint = $('#list-hint');
  if(hint){
    hint.textContent = t('dragHint');
    hint.style.display = S.locations.length >= 3 ? 'block' : 'none';
  }
  if(!S.locations.length){ box.appendChild(el(`<p class="empty">${t('empty')}</p>`)); paintListExtra(); return; }
  S.locations.forEach(l => box.appendChild(makeCard(l)));
  paintListExtra();
}
/* With one or two places, a quiet way to add another under the cards. Three
   places or more fill the screen themselves, so it goes away. */
function paintListExtra(){
  const box = $('#list-extra');
  if(!box) return;
  const n = S.locations.length;
  if(!n || n > 2){ box.innerHTML = ''; return; }
  box.innerHTML = `<button class="gl-add" id="gl-add"><b>＋</b><span>${t('glAdd')}</span></button>`;
  box.querySelector('#gl-add').addEventListener('click', () => $('#btn-add').click());
}
/* swap a single card in place — a finished request no longer rebuilds
   every card and every map marker on the page */
/* ids whose refresh landed while their card was under the user's finger */
const deferredCards = new Set();

function updateCard(id){
  const l = S.locations.find(x => x.id === id);
  const old = document.querySelector(`#loc-list [data-id="${id}"]`);
  if(!l || !old){ if(!(drag && drag.on)) renderList(); return; }
  /* Replacing the node being dragged detaches it: the transform goes, the
     handler holds a dead element, and the drop silently does nothing. A pull
     to refresh followed by a drag hits this every time, so the refresh waits. */
  if(drag && drag.on && drag.card === old){ deferredCards.add(id); return; }
  /* nothing on the card changed (the radar arriving with the same weather,
     say): the card is left alone */
  const html = cardHTML(l);
  if(old._html === html) return;
  old.replaceWith(makeCard(l, old, html));
}

function flushDeferredCards(){
  if(!deferredCards.size) return;
  const ids = [...deferredCards];
  deferredCards.clear();
  ids.forEach(updateCard);
}
/* A card reply is written only if it is still the latest request for that
   card and the units and model it was asked in are still the ones in use.
   Clearing the cache on a unit change did not stop an older Celsius reply
   landing after the Fahrenheit one and leaving the card on "30°" (review
   finding A03). A failure never replaces data that loaded. */
const cardReq = makeLatest();
const cardSig = l => [l.model || S.defaultModel, S.units.temp, S.units.wind, S.units.rain].join('|');
async function loadCard(l){
  const fresh = cardReq.begin(l.id), sig = cardSig(l);
  let r, ok = true;
  try{ r = await getSummary(l); }catch(e){ ok = false; }
  if(!fresh() || cardSig(l) !== sig) return;
  if(!S.locations.some(x => x.id === l.id)) return;   // deleted while loading
  if(ok){
    if(r && typeof r === 'object') r._sig = sig;
    cache[l.id] = r; saveCards();
  }
  else if(!cache[l.id]) cache[l.id] = null;
  updateCard(l.id); updatePin(l.id);
  if(!ok && Date.now() < busyUntil) reloadWhenFree();
}
/* one timer for every card, set for when the rate limit lifts (a minute at
   least, so a limit without a stated end is not hammered) */
let freeTimer = null;
function reloadWhenFree(){
  if(freeTimer) return;
  freeTimer = setTimeout(() => { freeTimer = null; loadAll(); }, Math.max(60000, busyUntil - Date.now() + 2000));
}
function loadAll(){ S.locations.forEach(loadCard); cardRadar(); }

/* ---------- 8b. Drag to reorder ----------
   Press and hold a card, then drag. The order is the array order, and position
   one also decides where the map opens, so this is how a location is made the
   default view.

   A plain press must still open the detail page and a plain swipe must still
   scroll the list, so the hold is what separates the three: move too early and
   it was a scroll, release too early and it was a tap. */
const HOLD_MS = 350, SLOP = 10, EDGE = 90;
let drag = null, suppressClick = false;

/* touch-action cannot be changed mid-gesture, so a running drag or pull has to
   block scrolling with preventDefault — which needs a non-passive listener.
   Left registered on document permanently it would cost every scroll in the
   app its passive fast path, for gestures that are almost never running, so it
   is attached for the length of the gesture and taken off again. */
const blockScroll = e => e.preventDefault();
let scrollBlocked = 0;
function holdScroll(on){
  if(on){ if(scrollBlocked++) return; document.addEventListener('touchmove', blockScroll, {passive:false}); }
  else  { if(!scrollBlocked || --scrollBlocked) return; document.removeEventListener('touchmove', blockScroll, {passive:false}); }
}

function cardMetrics(){
  const cards = Array.from(document.querySelectorAll('#loc-list .loc'));
  const sy = window.scrollY;
  return cards.map(c => {
    const r = c.getBoundingClientRect();
    return {el:c, top:r.top + sy, h:r.height, centre:r.top + sy + r.height / 2};
  });
}

function beginDrag(){
  if(!drag) return;
  const m = cardMetrics();
  const from = m.findIndex(x => x.el === drag.card);
  if(from < 0){ drag = null; return; }
  drag.on = true;
  drag.from = from;
  /* anything the hold managed to select goes, so no copy menu rides along */
  try{ const sel = window.getSelection && window.getSelection(); if(sel) sel.removeAllRanges(); }catch(e){}
  drag.to = from;
  drag.metrics = m;
  /* the gap the card leaves behind is its own outer height, so every card it
     passes shifts by exactly that much whatever its own height is */
  drag.slot = m[from].h + 14;
  drag.card.classList.add('dragging');
  drag.card.style.transform = 'translateY(0px) scale(1.03)';
  $('#loc-list').classList.add('reordering');
  holdScroll(true);
  drag.autoTimer = setInterval(autoScroll, 16);
}

function autoScroll(){
  if(!drag || !drag.on) return;
  const y = drag.clientY;
  let d = 0;
  if(y < EDGE) d = -Math.ceil((EDGE - y) / 6);
  else if(y > window.innerHeight - EDGE) d = Math.ceil((y - (window.innerHeight - EDGE)) / 6);
  if(d){ window.scrollBy(0, d); paintDrag(); }
}

function paintDrag(){
  if(!drag || !drag.on) return;
  const dy = (drag.clientY + window.scrollY) - drag.startPageY;
  drag.card.style.transform = `translateY(${dy}px) scale(1.03)`;
  const centre = drag.metrics[drag.from].centre + dy;
  const to = targetIndex(drag.metrics.map(x => x.centre), centre);
  drag.to = to;
  drag.metrics.forEach((x, i) => {
    if(i === drag.from) return;
    let shift = 0;
    if(drag.from < to && i > drag.from && i <= to) shift = -drag.slot;
    else if(drag.from > to && i >= to && i < drag.from) shift = drag.slot;
    x.el.style.transform = shift ? `translateY(${shift}px)` : '';
  });
}

function endDrag(){
  if(!drag) return;
  clearTimeout(drag.holdTimer);
  clearInterval(drag.autoTimer);
  const d = drag;
  drag = null;
  if(!d.on) return;
  holdScroll(false);
  $('#loc-list').classList.remove('reordering');
  d.metrics.forEach(x => { x.el.style.transform = ''; });
  d.card.classList.remove('dragging');
  /* a drag ends over a card, and that card's click must not open it */
  suppressClick = true;
  setTimeout(() => { suppressClick = false; }, 60);
  if(d.to !== d.from){
    S.locations = moveItem(S.locations, d.from, d.to);
    save(); renderList(); refreshPins();
    deferredCards.clear();          // renderList already rebuilt every card
  } else {
    flushDeferredCards();
  }
}

function initReorder(){
  const list = $('#loc-list');
  list.addEventListener('pointerdown', e => {
    if(e.button !== undefined && e.button !== 0) return;
    const card = e.target.closest('.loc');
    if(!card) return;
    drag = {card, on:false, clientY:e.clientY,
            startPageY:e.clientY + window.scrollY, startClientY:e.clientY,
            pointerId:e.pointerId};
    drag.holdTimer = setTimeout(beginDrag, HOLD_MS);
  });
  list.addEventListener('pointermove', e => {
    if(!drag) return;
    drag.clientY = e.clientY;
    if(!drag.on){
      /* moved before the hold completed: the user is scrolling, not dragging */
      if(Math.abs(e.clientY - drag.startClientY) > SLOP){ clearTimeout(drag.holdTimer); drag = null; }
      return;
    }
    paintDrag();
  });
  ['pointerup','pointercancel'].forEach(ev => list.addEventListener(ev, endDrag));
  window.addEventListener('pointerup', endDrag);
  list.addEventListener('click', e => {
    if(!suppressClick) return;
    e.stopPropagation(); e.preventDefault();
  }, true);
}

/* ---------- 8c. Pull to refresh ----------
   Two jobs on one gesture: re-read the weather, and ask GitHub whether a newer
   build of the app itself exists. The second is the reason this exists — the
   shell is fetched network-first on each launch, but a page already open
   keeps running the code it started with until something makes it look. */
const PULL_MAX = 90, PULL_TRIGGER = 52, UPDATE_WAIT_MS = 4000;
let pull = null, refreshing = false;

function pullEls(){ return {box:$('#ptr'), ring:$('#ptr-ring')}; }

function paintPull(offset, ready){
  const {box, ring} = pullEls();
  if(!box) return;
  box.style.transform = `translate(-50%, ${offset}px)`;
  box.style.opacity = Math.min(1, offset / 28).toFixed(2);
  box.classList.toggle('ready', !!ready);
  /* the ring turns with the pull, so the gesture feels connected to it even
     before the threshold is reached */
  if(ring) ring.style.transform = `rotate(${offset * 4}deg)`;
}

function resetPull(){
  const {box, ring} = pullEls();
  if(!box) return;
  box.classList.add('snap');
  box.classList.remove('ready', 'spinning');
  box.style.transform = 'translate(-50%, 0px)';
  box.style.opacity = '0';
  if(ring) ring.style.transform = '';
  setTimeout(() => box.classList.remove('snap'), 260);
}

async function runRefresh(){
  if(refreshing) return;
  refreshing = true;
  const {box} = pullEls();
  if(box){
    box.classList.remove('snap');
    box.classList.add('spinning');
    box.style.transform = `translate(-50%, ${PULL_TRIGGER}px)`;
    box.style.opacity = '1';
  }
  /* the user asked for fresh data, so a newer build — if there is one — is
     applied straight away rather than offered */
  const checked = checkForUpdate({asked:true});
  Object.keys(cache).forEach(k => delete cache[k]);
  renderList();
  loadAll();
  if(D.loc && $('#detail').classList.contains('on')){ D.acc = null; D.ext = null; loadDetail(); }
  await Promise.race([checked, new Promise(r => setTimeout(r, UPDATE_WAIT_MS))]);
  await new Promise(r => setTimeout(r, 400));
  refreshing = false;
  resetPull();
}

/* ---------- 8d. Updates ----------
   A new build used to reach an open app only through pull-to-refresh or a
   close-and-reopen, and an iPhone resumes a home-screen app far more often
   than it relaunches one — so people cleared their cache to get it. Now the
   page asks the server which build is live when it opens, whenever it comes
   back to the screen, and every quarter hour in use; updatelogic.js decides
   whether to apply it at once or offer it. The service worker revalidates
   every file with the server, so a reload always brings the new build. */
let visibleSince = Date.now(), updateReady = null, lastUpdateCheck = 0;
/* the revision of index.html live on the server (updatelogic.js) */
async function liveRevision(){
  try{
    const r = await fetch('./index.html', {method:'HEAD', cache:'no-cache'});
    return r.ok ? r.headers.get('last-modified') : null;
  }catch(e){ return null; }
}
async function checkForUpdate(opts){
  const asked = !!(opts && opts.asked);
  if(!navigator.onLine) return false;
  if(!asked && Date.now() - lastUpdateCheck < 60e3) return !!updateReady;
  lastUpdateCheck = Date.now();
  /* the worker too, so it is ready with the new files by the time we reload */
  try{
    const reg = 'serviceWorker' in navigator && await navigator.serviceWorker.getRegistration();
    if(reg) reg.update().catch(() => {});
  }catch(e){}
  /* document.lastModified is the Last-Modified of the index.html this page
     is running, whether it came from the network or the offline copy */
  const live = await liveRevision();
  if(!newerRevision(document.lastModified, live)) return false;
  updateReady = live;
  paintVer();
  actOnUpdate(asked);
  return true;
}
/* someone in the middle of something: a sheet or page open, a field being
   typed in, a drag, a pull, or a pin being placed on the map */
function appBusy(){
  const a = document.activeElement;
  return !!openSheetId || $('#notify').classList.contains('on') || $('#layout').classList.contains('on')
    || $('#setpage').classList.contains('on')
    || !!(a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))
    || !!(drag && drag.on) || !!(lyDrag && lyDrag.on) || !!pull || !!(P && P.on);
}
function actOnUpdate(asked){
  if(!updateReady) return;
  const what = updateAction({hidden:document.visibilityState !== 'visible',
                             sinceVisibleMs:Date.now() - visibleSince, busy:appBusy(), asked:!!asked});
  if(what === 'apply') applyUpdate(false);
  else if(what === 'banner') showUpdateBar();
}
/* reload into the new build, back on the same page. An automatic one is
   tried once per version per ten minutes (updatelogic.js: no reload loops);
   the user's own tap always goes through. */
function applyUpdate(byUser){
  let tried = null;
  try{ tried = JSON.parse(sessionStorage.getItem('pw:tried') || 'null'); }catch(e){}
  if(byUser !== true && !mayAutoReload(tried, updateReady, Date.now())){ showUpdateBar(); return; }
  try{ sessionStorage.setItem('pw:tried', JSON.stringify({v:updateReady, at:Date.now()})); }catch(e){}
  try{
    sessionStorage.setItem('pw:resume', JSON.stringify({
      loc:$('#detail').classList.contains('on') && D.loc ? D.loc.id : null,
      day:D.day || 0, map:document.body.classList.contains('map-mode')}));
  }catch(e){}
  location.reload();
}
/* Settings card, as in the Bible app: the version, when it was published
   (the release's own date and time, Malaysian time), and whether it is the
   newest. A tap checks again, or puts the update in when one is waiting. */
let verChecking = false;
function verCard(){
  const r = RELEASES[0] || {};
  const pill = updateReady ? `<span class="v-up">${t('updGet')}</span>`
    : verChecking ? `<span class="v-chk">${t('updChecking')}</span>`
    : `<span class="v-ok">\u2713 ${t('updLatest')}</span>`;
  return `<button class="verc" id="verc"><img src="icon-192.png" alt="">
    <span class="v-t"><b>MYForecast v${esc(APP_VERSION)}</b><small>${esc(t('published')((r.date || '') + (r.time ? ' ' + r.time : '')))}</small></span>${pill}</button>`;
}
function paintVer(){ const el = $('#verc'); if(el) el.outerHTML = verCard(); }
async function verCheckNow(){
  if(updateReady) return applyUpdate(true);
  if(verChecking) return;
  if(!navigator.onLine){ toast(t('updOffline')); return; }
  verChecking = true; paintVer();
  let found = false;
  try{ found = await Promise.race([checkForUpdate({asked:true}), new Promise(r => setTimeout(() => r(false), 8000))]); }catch(e){}
  verChecking = false; paintVer();
  if(!found && !updateReady) toast(t('updNone'));
}
document.addEventListener('click', e => { if(e.target.closest('#verc')) verCheckNow(); });
function showUpdateBar(){
  const bar = $('#upd-bar');
  if(!bar || bar.classList.contains('on')) return;
  $('#upd-text').textContent = t('updReady');
  $('#upd-go').textContent = t('updNow');
  bar.classList.add('on');
}
$('#upd-go').addEventListener('click', () => applyUpdate(true));
/* "later" only hides the bar: the update still lands the next time the app
   comes back to the screen */
$('#upd-later').addEventListener('click', () => $('#upd-bar').classList.remove('on'));
document.addEventListener('visibilitychange', () => {
  if(document.visibilityState !== 'visible') return;
  visibleSince = Date.now();
  if(updateReady) actOnUpdate(); else checkForUpdate();
});
setInterval(() => { if(document.visibilityState === 'visible') checkForUpdate(); }, 15 * 60e3);

function initPullRefresh(){
  /* Anything laid over the list scrolls itself, and the body behind it is
     parked at the top — so `window.scrollY <= 0` alone read every downward
     swipe inside a sheet as a pull, and the preventDefault below then ate
     that sheet's own scroll. Overlays have to be excluded explicitly. */
  const overlaid = () => !!openSheetId
                      || $('#detail').classList.contains('on')
                      || $('#notify').classList.contains('on')
                      || $('#layout').classList.contains('on')
                      || $('#setpage').classList.contains('on')
                      || !!$('#welcome');
  const armed = () => !overlaid()
                   && !document.body.classList.contains('map-mode')
                   && !(drag && drag.on)
                   && !refreshing
                   && window.scrollY <= 0;
  window.addEventListener('pointerdown', e => {
    if(!armed()) return;
    pull = {startY:e.clientY, offset:0, active:false};
  }, {passive:true});
  window.addEventListener('pointermove', e => {
    if(!pull) return;
    const dy = e.clientY - pull.startY;
    if(dy <= 0 || !armed()){ if(pull.active){ holdScroll(false); resetPull(); } pull = null; return; }
    if(!pull.active && dy < 6) return;
    /* the browser would otherwise rubber-band the page while we are drawing
       our own indicator, which is the blank white area this replaces */
    if(!pull.active) holdScroll(true);
    pull.active = true;
    pull.offset = pullOffset(dy, PULL_MAX);
    paintPull(pull.offset, pull.offset >= PULL_TRIGGER);
  }, {passive:true});
  const release = () => {
    if(!pull) return;
    const go = pull.active && pull.offset >= PULL_TRIGGER;
    if(pull.active) holdScroll(false);
    pull = null;
    if(go) runRefresh(); else resetPull();
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', release);

}

/* ---------- 9. Map ---------- */
let map, myLayer, mapCentred = false;
/* Leaflet loads when the map is first opened, not before the app can draw.
   As a blocking <script> ahead of app.js, a slow CDN held the plot list back
   by the same delay though the list never uses the map, and a CDN that never
   answered left `L is not defined` and a blank map (finding B14).

   Integrity-checked: a tampered or truncated copy is refused rather than run,
   and the crossorigin request it needs is also what lets the service worker
   see the real status instead of an opaque one. */
const LEAFLET = {
  js:{src:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js',
      sri:'sha512-puJW3E/qXDqYp9IfhAI54BJEaWIfloJ7JWs7OeD5i6ruC9JZL1gERT1wjtwXFlh7CjE7ZJ+/vcRZRkIYIb6p4g=='},
  css:{href:'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
       sri:'sha512-h9FcoyWjHcOcmEVkxOfTLnmZFWIH0iZhZT1H2TbOq55xssQGEJHEaIm+PgoUaZbRvQTNTluNOEfb1ZRy6D3BOw=='}
};
let leafletLoad = null;
function loadLeaflet(){
  if(window.L) return Promise.resolve();
  if(leafletLoad) return leafletLoad;
  leafletLoad = new Promise((ok, fail) => {
    if(!document.querySelector('link[data-leaflet]')){
      const css = document.createElement('link');
      css.rel = 'stylesheet'; css.href = LEAFLET.css.href; css.integrity = LEAFLET.css.sri;
      css.crossOrigin = 'anonymous'; css.dataset.leaflet = '1';
      document.head.appendChild(css);
    }
    const js = document.createElement('script');
    js.src = LEAFLET.js.src; js.integrity = LEAFLET.js.sri; js.crossOrigin = 'anonymous';
    js.onload = () => (window.L ? ok() : fail(new Error('leaflet')));
    js.onerror = () => { js.remove(); fail(new Error('leaflet')); };
    document.head.appendChild(js);
  }).catch(e => { leafletLoad = null; throw e; });    // a later tap tries again
  return leafletLoad;
}
function openMap(){
  if(map){ initMap(); return; }
  const note = $('#map-load');
  note.textContent = t('mapLoading'); note.classList.add('on');
  loadLeaflet().then(() => { note.classList.remove('on'); initMap(); })
    .catch(() => {
      note.innerHTML = `${esc(navigator.onLine ? t('mapFail') : t('noNet'))} <button class="retry" id="map-retry">${t('retry')}</button>`;
      const r = $('#map-retry'); if(r) r.addEventListener('click', openMap);
    });
}

function initMap(){
  if(map){ setTimeout(() => map.invalidateSize(), 80); return; }
  const c = S.locations.length ? [S.locations[0].lat, S.locations[0].lon] : [4.2105, 101.9758];
  map = L.map('map', {zoomControl:false, zoomSnap:0}).setView(c, S.locations.length ? 9 : 6);
  /* the credit line is short on a phone: Leaflet's name without its flag */
  map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
  setBasemap(S.basemap || 'sat');
  myLayer = L.layerGroup().addTo(map);
  bindRail();
  bindMapSearch();
  /* weather layers sit in a pane of their own: above the basemap, under
     the pins and the map's own labels lose to them, which is the point */
  map.createPane('wx');
  map.getPane('wx').style.zIndex = 350;
  map.getPane('wx').style.pointerEvents = 'none';
  drawOvlButton();
  map.on('moveend', fcOnMove);
  refreshPins();
  setTimeout(() => map.invalidateSize(), 120);
}
/* Basemaps. Satellite is the default: on a plantation you want to see the
   actual blocks, and the dark tiles are close to unreadable on a phone. */
const BASEMAPS = {
  sat:{ name:'bmSat', cls:'bm-sat', maxZoom:19,
        url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        labels:'https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}',
        attr:'Tiles © Esri · Earthstar Geographics' },
  /* CARTO now serves a 2KB "API KEY REQUIRED" placeholder on these endpoints at
     both 1x and 2x, so street and dark were silently blank. Esri needs no key and
     already backs the satellite layer, so all three basemaps share one provider
     and one attribution. */
  street:{ name:'bmStreet', cls:'bm-street', maxZoom:19,
        url:'https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}',
        attr:'Tiles © Esri' },
  dark:{ name:'bmDark', cls:'bm-dark', maxZoom:16,
        url:'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
        attr:'Tiles © Esri' }
};
let baseTiles = [];
function setBasemap(id){
  const b = BASEMAPS[id] || BASEMAPS.sat;
  const next = BASEMAPS[id] ? id : 'sat';
  if(S.basemap !== next){ S.basemap = next; save(); }
  const wrap = $('#map');
  /* swap only our own basemap class: assigning className outright also wiped
     Leaflet's (leaflet-container, leaflet-touch-drag...), which is where the
     container gets overflow:hidden and touch-action:none. Without them the
     tiles spilled past the map and the browser's native panning fought
     Leaflet's drag handler. */
  if(wrap){
    Object.keys(BASEMAPS).forEach(k => wrap.classList.remove(BASEMAPS[k].cls));
    wrap.classList.add(b.cls);
  }
  if(map){
    baseTiles.forEach(l => map.removeLayer(l));
    baseTiles = [];
    const opts = {maxZoom:b.maxZoom, attribution:b.attr};
    if(b.subdomains) opts.subdomains = b.subdomains;
    baseTiles.push(L.tileLayer(b.url, opts).addTo(map));
    if(b.labels) baseTiles.push(L.tileLayer(b.labels, {maxZoom:b.maxZoom, attribution:''}).addTo(map));
    // keep the pins drawn above the tiles
    if(myLayer && map.hasLayer(myLayer)){ map.removeLayer(myLayer); myLayer.addTo(map); }
  }
  drawBasemapSwitch();
}
function drawBasemapSwitch(){
  const host = $('#basemaps');
  if(!host) return;
  host.innerHTML = Object.keys(BASEMAPS)
    .map(id => `<button data-bm="${id}" class="${S.basemap === id ? 'on' : ''}">${t(BASEMAPS[id].name)}</button>`).join('');
  host.querySelectorAll('[data-bm]').forEach(b =>
    b.addEventListener('click', () => {
      setBasemap(b.dataset.bm);
      host.classList.remove('on');
      const lb = $('[data-rail="layer"]'); if(lb) lb.classList.remove('on');
    }));
}

/* ---------- 9c. Weather layers: radar and satellite ----------
   Off unless chosen, and not remembered between visits: the map opens
   quick and light, and a layer is fetched only when it is asked for. */
const OVL = {kind:'off', frames:[], i:0, layer:null, sat:{}, timer:null, token:0,
  /* rain forecast: which view, the grid on screen, model answers by area */
  fcMode:'12h', grid:null, fcCache:{}, fcMove:null};
const OVL_KINDS = ['off', 'fc', 'radar', 'ir', 'vis'];
const OVL_NAME = {off:'ovOff', fc:'ovFc', radar:'ovRadar', ir:'ovIr', vis:'ovVis'};
const OVL_ICON = '<svg viewBox="0 0 24 24"><path d="m12 3 9 4.6-9 4.6-9-4.6L12 3z"/><path d="m3.6 12.4 8.4 4.3 8.4-4.3M3.6 16.9l8.4 4.3 8.4-4.3"/></svg>';
const RADAR_ATTR = 'Radar © <a href="https://www.met.gov.my" target="_blank" rel="noopener">MetMalaysia</a>';
/* JMA asks for exactly this credit; nothing more is needed beside it */
const SAT_ATTR = '<a href="https://www.jma.go.jp/bosai/map.html#contents=himawari" target="_blank" rel="noopener">出典：気象庁ホームページ</a>';
/* Open-Meteo's data is CC BY 4.0; the map shows it blended between points */
const FC_ATTR = 'Forecast © <a href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a> (CC BY 4.0)';
const FC_RADAR_MM = fcRadarBandMm(OVL_RAIN);
/* The 12-hour map uses the model of the place it is looking at: the saved
   place in view nearest the middle of the map, with that place's own model
   (a place set to ECMWF on its page shows ECMWF here). With no saved place in
   view it is the app's default model. It used to be the default model only,
   so a place switched to ECMWF still drew Best Match on the map. */
function fcModel(){
  let best = null, bd = Infinity;
  if(map && map.getBounds){
    const b = map.getBounds(), c = map.getCenter();
    S.locations.forEach(l => {
      if(!(l.lat <= b.getNorth() && l.lat >= b.getSouth() && l.lon <= b.getEast() && l.lon >= b.getWest())) return;
      const d = (l.lat - c.lat) ** 2 + (l.lon - c.lng) ** 2;
      if(d < bd){ bd = d; best = l; }
    });
  }
  const id = (best && best.model) || S.defaultModel || 'best_match';
  return MODELS.some(m => m.id === id) ? id : 'best_match';
}
/* true when an answer holds at least one rain value: a model with no data
   for this area answers with nothing but nulls, which would draw as dry */
const fcHasData = json => (Array.isArray(json) ? json : [json]).some(p =>
  p && p.hourly && Array.isArray(p.hourly.precipitation) && p.hourly.precipitation.some(v => v !== null && v !== undefined));
const FC_KEEP_MS = 20 * 60000;      // an area's model answer is reused this long

function drawOvlButton(){
  const btn = $('#ovl-btn'), menu = $('#ovl-menu');
  if(!btn || !menu) return;
  btn.classList.toggle('on', OVL.kind !== 'off');
  btn.innerHTML = OVL_ICON + `<span>${OVL.kind === 'off' ? t('ovLayer') : t(OVL_NAME[OVL.kind])}</span>`;
  menu.innerHTML = OVL_KINDS.map(k => `<button data-ovl="${k}" class="${OVL.kind === k ? 'on' : ''}">${t(OVL_NAME[k])}`
      + (k === 'off' ? '' : `<span class="ovl-sub">${t('ovSub')[k]}</span>`) + `</button>`).join('')
    + `<small>${t('ovMenuNote')}</small>`;
  btn.onclick = e => { e.stopPropagation(); menu.classList.toggle('on'); };
  menu.querySelectorAll('[data-ovl]').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation();
    menu.classList.remove('on');
    setOverlay(b.dataset.ovl);
  }));
}
document.addEventListener('click', e => {
  const menu = $('#ovl-menu');
  if(menu && !e.target.closest('#ovl-menu')) menu.classList.remove('on');
});

function ovlClear(){
  ovlPause();
  if(map){
    if(OVL.layer) map.removeLayer(OVL.layer);
    Object.values(OVL.sat).forEach(l => map.removeLayer(l));
  }
  OVL.layer = null; OVL.sat = {}; OVL.frames = []; OVL.i = 0; OVL.grid = null;
  clearTimeout(OVL.fcMove);
}
/* the hint line and the layer bar share the bottom of the map */
function ovlShowBar(on){
  const bar = $('#ovl-bar'), foot = $('#map-foot');
  if(bar) bar.classList.toggle('hide', !on);
  if(foot && !foot.classList.contains('placing')) foot.classList.toggle('hide', on);
  /* the forecast bar is taller: it has the 1h/12h switch and time labels */
  const tall = on && OVL.kind === 'fc';
  ['#ovl-btn', '#ovl-menu'].forEach(s => { const n = $(s); if(n){ n.classList.toggle('lift', on && !tall); n.classList.toggle('lift2', tall); } });
}

async function setOverlay(kind){
  if(!map || !OVL_KINDS.includes(kind)) return;
  ovlClear();
  OVL.kind = kind;
  const token = ++OVL.token;
  drawOvlButton();
  if(kind === 'off'){ ovlShowBar(false); return; }
  ovlShowBar(true);
  $('#ovl-bar').innerHTML = fcHeadHtml() + `<p class="ovl-msg">${t('ovLoading')}</p>`;
  bindFcSeg();
  try{
    if(kind === 'fc') await (OVL.fcMode === '1h' ? loadNowcastFrames(token) : loadGridFrames(token));
    else if(kind === 'radar') await loadRadarFrames(token);
    else await loadSatFrames(kind, token);
    if(token !== OVL.token) return;
    if(!OVL.frames.length) throw new Error('no frames');
    /* the past layers open on the newest frame; the forecast on now, and plays */
    OVL.i = kind === 'fc' ? fcNowIndex() : OVL.frames.length - 1;
    showFrame(OVL.i);
    drawOvlBar();
    if(kind === 'fc') ovlPlay();
  }catch(e){
    if(token !== OVL.token) return;
    const why = kind === 'fc' && OVL.fcMode === '12h' && Date.now() < busyUntil ? t('failBusy') : t('ovFail');
    $('#ovl-bar').innerHTML = fcHeadHtml() + `<p class="ovl-msg">${why} <button class="retry" id="ovl-retry">${t('retry')}</button></p>`;
    bindFcSeg();
    $('#ovl-retry').addEventListener('click', () => setOverlay(kind));
  }
}

/* ---- rain forecast (forecastlogic.js) ---- */

/* the title line and the 1h / 12h switch, shown above the forecast bar */
function fcHeadHtml(){
  if(OVL.kind !== 'fc') return '';
  return `<div class="fc-head"><p class="ovl-what">${esc(OVL.fcMode === '12h' ? t('ovFcWhat')['12h'](M(OVL.fcUsed || fcModel()).short) : t('ovFcWhat')['1h'])}</p>
    <div class="fc-seg" role="group">${['1h', '12h'].map(m =>
      `<button data-fcm="${m}" class="${OVL.fcMode === m ? 'on' : ''}" aria-pressed="${OVL.fcMode === m}">${m}</button>`).join('')}</div></div>`;
}
function bindFcSeg(){
  document.querySelectorAll('#ovl-bar [data-fcm]').forEach(b => b.addEventListener('click', () => {
    if(OVL.fcMode === b.dataset.fcm) return;
    OVL.fcMode = b.dataset.fcm;
    setOverlay('fc');
  }));
}
/* the frame nearest to now (12h: the hour under way, which is the first) */
function fcNowIndex(){
  if(OVL.fcMode === '12h') return 0;
  const now = Date.now();
  let best = 0;
  OVL.frames.forEach((f, i) => { if(Math.abs(f.ms - now) < Math.abs(OVL.frames[best].ms - now)) best = i; });
  return best;
}
const fcCanvasUrl = (px, w, h) => {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  cv.getContext('2d').putImageData(new ImageData(px, w, h), 0, 0);
  return cv.toDataURL('image/png');
};
const fcYield = () => new Promise(res => setTimeout(res, 0));

/* Next hour: the radar's newest frame and that frame carried forward. The
   motion comes from the newest frame and the one twenty minutes before it. */
/* The radar's newest frame and how its rain is moving, shared by the map's
   next-hour view and the detail page's next-hour bars; kept five minutes */
let NC = null, ncLoading = null;
function radarNowcast(){
  if(NC && Date.now() - NC.at < 5 * 60000) return Promise.resolve(NC);
  if(ncLoading) return ncLoading;
  ncLoading = (async () => {
    const r = await fetch(PUSH_API + '/radar', {cache:'no-store'});
    if(!r.ok) throw new Error('HTTP ' + r.status);
    const lm = Date.parse(r.headers.get('Last-Modified') || '');
    const maps = radarFrameMaps(new Uint8Array(await r.arrayBuffer()));
    if(!maps || !maps.length) throw new Error('undecodable');
    const times = radarFrameTimes(isFinite(lm) ? lm : Date.now(), maps.length);
    const n = maps.length, k0 = Math.max(0, n - 3), newest = maps[n - 1];
    const gap = n > 1 ? (times[n - 1] - times[k0]) / 60000 : 10;
    await fcYield();
    /* km a pixel at 4°N, the middle of the radar */
    const field = fcMotionField(maps[k0], newest, OVL_MAP_W, OVL_MAP_H, gap || 10,
      [111.32 * Math.cos(4 * Math.PI / 180) / OVL_PX_LON, 110.57 / OVL_PX_LAT]);
    /* the frames before the newest, so the map's 1h layer can show the
       past radar before carrying the newest forward (Bryan, 2026-12-12) */
    const past = maps.slice(0, n - 1).map((m, i) => ({m, ms:times[i]}));
    NC = {at:Date.now(), newest, field, tNewest:times[n - 1], past};
    return NC;
  })();
  ncLoading.then(() => { ncLoading = null; }, () => { ncLoading = null; });
  return ncLoading;
}
async function loadNowcastFrames(token){
  const nc = await radarNowcast();
  if(token !== OVL.token) return;
  const frames = [];
  /* observed first: the radar's earlier frames, labelled as observed (k 0) */
  for(const p of nc.past || []){
    if(token !== OVL.token) return;
    frames.push({ms:p.ms, k:0, url:fcCanvasUrl(fcBandRgba(p.m, FC_RADAR_MM), OVL_MAP_W, OVL_MAP_H), bounds:OVL_BOUNDS});
    await fcYield();
  }
  for(const st of fcNowcastTimes(nc.tNewest, Date.now())){
    if(token !== OVL.token) return;
    const m = st.k ? fcAdvect(nc.newest, OVL_MAP_W, OVL_MAP_H, nc.field, st.k * 10) : nc.newest;
    frames.push({ms:st.ms, k:st.k, url:fcCanvasUrl(fcBandRgba(m, FC_RADAR_MM), OVL_MAP_W, OVL_MAP_H), bounds:OVL_BOUNDS});
    await fcYield();     // one frame at a time, so the page keeps answering
  }
  OVL.frames = frames;
}

/* Next twelve hours: the default model at a grid of points over the map, one request */
function fcViewNow(){
  const b = map.getBounds(), c = map.getCenter();
  return {lat:c.lat, lon:c.lng, sLat:b.getNorth() - b.getSouth(), sLon:b.getEast() - b.getWest()};
}
async function loadGridFrames(token){
  const v = fcViewNow();
  const grid = fcGridFor(v.lat, v.lon, v.sLat, v.sLon);
  const model = fcModel(), ckey = model + '|' + grid.key;
  OVL.fcAsked = model;
  let hit = OVL.fcCache[ckey];
  if(!hit || Date.now() - hit.at > FC_KEEP_MS){
    /* a model that refuses this request, or has no data here, falls back to
       Best Match, and the title says which one is drawn */
    let json = null, used = model;
    try{ json = await jget(fcGridUrl(API, grid, model), 20000); }
    catch(e){ if(!isBadRequest(e)) throw e; }
    if(model !== 'best_match' && (!json || !fcHasData(json))){
      used = 'best_match';
      json = await jget(fcGridUrl(API, grid, 'best_match'), 20000);
    }
    hit = {at:Date.now(), json, used};
    OVL.fcCache[ckey] = hit;
    /* a few areas at most: each holds 81 points × 14 hours */
    const keys = Object.keys(OVL.fcCache).sort((a, b) => OVL.fcCache[a].at - OVL.fcCache[b].at);
    while(keys.length > 4) delete OVL.fcCache[keys.shift()];
  }
  if(token !== OVL.token) return;
  const hours = fcGridFrames(hit.json, grid, Date.now());
  const scale = 14, frames = [];
  for(const h of hours){
    const img = fcGridRgba(h.mm, grid.n, scale);
    frames.push({ms:h.start, end:h.end, url:fcCanvasUrl(img.px, img.size, img.size), bounds:grid.bounds});
  }
  OVL.grid = grid;
  OVL.fcUsed = hit.used || model;
  OVL.frames = frames;
}

/* panned or zoomed well away from the area fetched: fetch the new area,
   keeping the hour on screen and whether it was playing */
function fcOnMove(){
  if(OVL.kind !== 'fc' || OVL.fcMode !== '12h' || !OVL.grid || !map) return;
  const v = fcViewNow();
  if(fcGridCovers(OVL.grid, v.lat, v.lon, v.sLat, v.sLon) && fcModel() === OVL.fcAsked) return;
  fcReloadGrid(700);
}
/* the model on the map is out of date (a place's or the default model was
   changed, or the map moved to another place): redraw with the right one */
function fcCheckModel(){
  if(OVL.kind !== 'fc' || OVL.fcMode !== '12h' || !OVL.grid || !map) return;
  if(fcModel() !== OVL.fcAsked) fcReloadGrid(0);
}
function fcReloadGrid(wait){
  clearTimeout(OVL.fcMove);
  OVL.fcMove = setTimeout(async () => {
    if(OVL.kind !== 'fc' || OVL.fcMode !== '12h') return;
    const token = ++OVL.token, i = OVL.i, playing = !!OVL.timer;
    ovlPause();
    try{
      await loadGridFrames(token);
      if(token !== OVL.token || !OVL.frames.length) return;
      showFrame(Math.min(i, OVL.frames.length - 1));
      drawOvlBar();      // the hour labels may have moved on
      if(playing) ovlPlay();
    }catch(e){ /* the old area stays on screen; the next move tries again */ }
  }, wait);
}

/* MetMalaysia's GIF, through the push worker (it does not let other sites
   read it), each frame turned into a transparent image of the rain alone */
async function loadRadarFrames(token){
  const r = await fetch(PUSH_API + '/radar', {cache:'no-store'});
  if(!r.ok) throw new Error('HTTP ' + r.status);
  const lm = Date.parse(r.headers.get('Last-Modified') || '');
  const maps = radarFrameMaps(new Uint8Array(await r.arrayBuffer()));
  if(token !== OVL.token) return;
  if(!maps) throw new Error('undecodable');
  const times = radarFrameTimes(isFinite(lm) ? lm : Date.now(), maps.length);
  const cv = document.createElement('canvas');
  cv.width = OVL_MAP_W; cv.height = OVL_MAP_H;
  const cx = cv.getContext('2d');
  OVL.frames = maps.map((m, i) => {
    /* on the rain forecast's colour scale, so the same rain looks the same
       on both layers and one legend fits both */
    cx.putImageData(new ImageData(fcBandRgba(m, FC_RADAR_MM), OVL_MAP_W, OVL_MAP_H), 0, 0);
    return {ms:times[i], url:cv.toDataURL('image/png')};
  });
}

/* JMA's Himawari tiles, the last three hours */
async function loadSatFrames(kind, token){
  const r = await fetch(SAT_TIMES_URL, {cache:'no-store'});
  if(!r.ok) throw new Error('HTTP ' + r.status);
  const list = satFrames(await r.json(), 3);
  if(token !== OVL.token) return;
  OVL.frames = list.map(f => ({ms:f.ms, bt:f.bt, kind}));
}

function showFrame(i){
  const f = OVL.frames[i];
  if(!f || !map) return;
  OVL.i = i;
  if(OVL.kind === 'fc'){
    if(OVL.layer){ OVL.layer.setUrl(f.url); OVL.layer.setBounds(L.latLngBounds(f.bounds)); }
    else OVL.layer = L.imageOverlay(f.url, f.bounds, {pane:'wx', opacity:0.85, interactive:false,
      className:'fc-img', attribution:OVL.fcMode === '1h' ? RADAR_ATTR : FC_ATTR}).addTo(map);
  } else if(OVL.kind === 'radar'){
    if(OVL.layer) OVL.layer.setUrl(f.url);
    else OVL.layer = L.imageOverlay(f.url, OVL_BOUNDS, {pane:'wx', opacity:0.9, interactive:false, attribution:RADAR_ATTR}).addTo(map);
  } else {
    /* one tile layer per time, kept once made, shown by opacity: swapping a
       layer's URL blanks the map between frames while the tiles reload */
    if(!OVL.sat[f.bt]) OVL.sat[f.bt] = L.tileLayer(satTileUrl(f.kind, f.bt),
      {pane:'wx', maxNativeZoom:SAT_MAX_ZOOM, maxZoom:19, opacity:0, attribution:SAT_ATTR}).addTo(map);
    Object.keys(OVL.sat).forEach(bt => OVL.sat[bt].setOpacity(bt === f.bt ? 0.72 : 0));
  }
  paintOvlWhen();
}

/* The radar, the rain forecast map and the next-hour chart are all
   MetMalaysia's area, which keeps one clock (UTC+8), so their times are
   Malaysia time, the same as the hourly forecast of any place on them. They
   used to follow the phone's clock, so on a phone set to another zone they
   disagreed with the detail page. When the phone is on another zone the
   map says which clock it uses. */
const MY_OFF_MIN = 480;
const hhmm = ms => { const d = new Date(ms + MY_OFF_MIN * 60000), p = x => String(x).padStart(2, '0'); return `${p(d.getUTCHours())}:${p(d.getUTCMinutes())}`; };
const myTimeTag = () => (-new Date().getTimezoneOffset() !== MY_OFF_MIN ? ` <span class="ovl-tz">${esc(t('myTime'))}</span>` : '');
function paintFcWhen(f, el2){
  const now = OVL.i === fcNowIndex() ? ` <span class="ovl-new">${esc(t('ovNow'))}</span>` : '';
  const tz = myTimeTag();
  if(OVL.fcMode === '12h') el2.innerHTML = `<b>${hhmm(f.ms)}–${hhmm(f.end)}</b>${tz}${now}`;
  else if(!f.k) el2.innerHTML = `${esc(t('ovObserved'))} · ${esc(t('ovAbout'))}<b>${hhmm(f.ms)}</b>${tz} · ${esc(t('ovAgo')(Math.max(0, Math.round((Date.now() - f.ms) / 60000))))}${now}`;
  else el2.innerHTML = `${esc(t('ovPredicted'))} · <b>${hhmm(f.ms)}</b>${tz}${now}`;
  const rg = $('#ovl-range'); if(rg) rg.value = String(OVL.i);
}
function paintOvlWhen(){
  const f = OVL.frames[OVL.i], el2 = $('#ovl-when');
  if(!f || !el2) return;
  if(OVL.kind === 'fc'){ paintFcWhen(f, el2); return; }
  const newest = OVL.i === OVL.frames.length - 1;
  /* MetMalaysia's GIF carries no frame times: they are worked out from the
     file's update time (radarFrameTimes), so the radar's are marked as about.
     The satellite's come from JMA's own list and are exact. */
  const about = OVL.kind === 'radar' ? esc(t('ovAbout')) : '';
  el2.innerHTML = `${esc(t('ovAgo')(Math.max(0, Math.round((Date.now() - f.ms) / 60000))))} · ${about}<b>${hhmm(f.ms)}</b>${myTimeTag()}`
    + (newest ? ` <span class="ovl-new">${esc(t('ovNewest'))}</span>` : '');
  const rg = $('#ovl-range'); if(rg) rg.value = String(OVL.i);
}

/* the rain scale shared by the map layers and the next-hour chart: the
   bands' names where each band starts along the bar */
function rainScaleHtml(){
  const labs = FC_BANDS.map((b, i) => `<span style="left:${(fcLegendPos(b[1]) * 100).toFixed(1)}%">${esc(t('ovLv')[i])}</span>`).join('');
  return `<i style="background:${fcLegendGradient()}"></i><div class="fc-labs">${labs}</div>`;
}
function ovlLegend(){
  if(OVL.kind === 'fc' || OVL.kind === 'radar') return rainScaleHtml();
  return OVL.kind === 'ir'
    ? `<span>${t('ovWarm')}</span><i style="background:linear-gradient(90deg,#222,#fff)"></i><span>${t('ovCold')}</span>`
    : `<span>${t('ovDark')}</span><i style="background:linear-gradient(90deg,#222,#fff)"></i><span>${t('ovBright')}</span>`;
}

const PLAY_SVG = '<svg viewBox="0 0 24 24"><path d="M7 4.5v15l12-7.5z"/></svg>';
const PAUSE_SVG = '<svg viewBox="0 0 24 24"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z"/></svg>';
function drawOvlBar(){
  const bar = $('#ovl-bar'); if(!bar) return;
  const fc = OVL.kind === 'fc';
  const out = fc && OVL.fcMode === '1h' && map && !L.latLngBounds(OVL_BOUNDS).contains(map.getCenter())
    ? `<p class="fc-out">${esc(t('ovFcOut'))}</p>` : '';
  bar.innerHTML = (fc ? fcHeadHtml() : `<p class="ovl-what">${esc(t('ovWhat')[OVL.kind] || '')}</p>`) + `
    <p class="ovl-when" id="ovl-when"></p>
    <div class="ovl-row">
      <button class="ovl-play" id="ovl-play" aria-label="${t('ovPlay')}">${PLAY_SVG}</button>
      <input class="ovl-range" id="ovl-range" type="range" min="0" max="${OVL.frames.length - 1}" step="1" value="${OVL.i}">
    </div>${fc ? fcTicksHtml() : ''}${out}
    <div class="ovl-legend${fc || OVL.kind === 'radar' ? ' fc-legend' : ''}">${ovlLegend()}</div>`;
  if(fc) bindFcSeg();
  $('#ovl-play').addEventListener('click', () => (OVL.timer ? ovlPause() : ovlPlay()));
  $('#ovl-range').addEventListener('input', e => { ovlPause(); showFrame(+e.target.value); });
  paintOvlWhen();
}

/* labels under the slider: now, then hours (12h) or minutes from now (1h) */
function fcTicksHtml(){
  const n = OVL.frames.length, now = fcNowIndex();
  const at = i => n > 1 ? (i / (n - 1) * 100).toFixed(1) : 0;
  let idx, lab;
  if(OVL.fcMode === '12h'){
    idx = fcTicks(n, 5);
    lab = i => (i === 0 ? t('ovNow') : hhmm(OVL.frames[i].ms));
  } else {
    idx = [];
    for(let i = now; i < n; i += 2) idx.push(i);
    lab = i => (i === now ? t('ovNow') : t('ovIn')(Math.round((OVL.frames[i].ms - OVL.frames[now].ms) / 600000) * 10));
  }
  return `<div class="fc-ticks">${idx.map(i => `<span style="left:${at(i)}%">${esc(lab(i))}</span>`).join('')}</div>`;
}

/* through the frames and round again, holding on the newest a little */
function ovlPlay(){
  if(OVL.timer || OVL.frames.length < 2) return;
  const btn = $('#ovl-play');
  if(btn){ btn.innerHTML = PAUSE_SVG; btn.setAttribute('aria-label', t('ovPause')); }
  if(OVL.i >= OVL.frames.length - 1) showFrame(0);
  const step = () => {
    const last = OVL.i >= OVL.frames.length - 1;
    showFrame(last ? 0 : OVL.i + 1);
    OVL.timer = setTimeout(step, OVL.i === OVL.frames.length - 1 ? 1600 : 650);
  };
  OVL.timer = setTimeout(step, 650);
}
function ovlPause(){
  if(OVL.timer){ clearTimeout(OVL.timer); OVL.timer = null; }
  const btn = $('#ovl-play');
  if(btn){ btn.innerHTML = PLAY_SVG; btn.setAttribute('aria-label', t('ovPlay')); }
}

/* the location count used to be a chip floating on the map; on a page where
   every pixel of map counts it belongs in the header line instead */
function updateSub(){
  const el2 = $('#app-sub'); if(!el2) return;
  const onMap = document.body.classList.contains('map-mode');
  el2.textContent = onMap
    ? `${t('subMap')} · ${S.locations.length} ${t('locsUnit')(S.locations.length)}`
    : t('subSaved');
}

const RAIL = [
  ['locate', 'railLocate', '<circle cx="12" cy="12" r="3.4"/><circle cx="12" cy="12" r="7.6"/><path d="M12 1.6v3M12 19.4v3M22.4 12h-3M4.6 12h-3"/>'],
  ['add',    'railAdd',    '<path d="M12 5v14M5 12h14"/>'],
  ['layer',  'railLayer',  '<path d="m12 3 9 4.6-9 4.6-9-4.6L12 3z"/><path d="m3.6 12.4 8.4 4.3 8.4-4.3M3.6 16.9l8.4 4.3 8.4-4.3"/>']
];
function renderRail(){
  return RAIL.map(([id, key, path]) =>
    `<button data-rail="${id}" aria-label="${t(key)}" title="${t(key)}">
      <svg viewBox="0 0 24 24">${path}</svg></button>`).join('');
}
function bindRail(){
  const host = $('#map-rail'); if(!host) return;
  host.innerHTML = renderRail();
  host.querySelector('[data-rail="locate"]').addEventListener('click', locateMe);
  host.querySelector('[data-rail="layer"]').addEventListener('click', e => {
    const box = $('#basemaps'), btn = e.currentTarget;
    const open = box.classList.toggle('on');
    btn.classList.toggle('on', open);
  });
  host.querySelector('[data-rail="add"]').addEventListener('click',
    () => P.on ? exitPlace() : enterPlace(null));
}

/* Search results and "locate me" are long jumps. flyTo animates them over
   requestAnimationFrame, which browsers throttle in a backgrounded or
   non-compositing tab — the flight then never lands and the map silently stays
   put. These jumps are instant instead, which is also what the big map apps do
   for a search result. */
function jumpTo(lat, lon, minZoom){
  if(!map) return;
  map.setView([lat, lon], Math.max(map.getZoom(), minZoom), {animate:false});
}

/* Place search, shared by the add-location sheet and the map's search bar.
   They were near-copies (finding: copies drift, so a fix has to reach every
   one). 350 ms debounce, and the latest query wins: a slow reply for an
   abandoned query cannot paint over a newer one — nor, now, over an input
   that was cleared while it was in flight, which both copies allowed. The
   caller renders; every name it is handed is still untrusted text. */
const placeReq = makeLatest(), placeTimers = {};
function cancelPlaceSearch(key){ clearTimeout(placeTimers[key]); placeReq.begin(key); }
function placeSearch(key, q, on){
  clearTimeout(placeTimers[key]);
  const fresh = placeReq.begin(key);
  placeTimers[key] = setTimeout(async () => {
    try{
      const j = await geoSearch(q), rs = (j && j.results) || [];
      if(!fresh()) return;
      if(!rs.length) return on.empty();
      on.results(rs.map(r => ({r, region:regionText(r, S.lang),
        at:`${(+r.latitude).toFixed(3)}°, ${(+r.longitude).toFixed(3)}°`})));
    }catch(e){
      if(!fresh()) return;
      on.fail(failText());
    }
  }, 350);
}

function bindMapSearch(){
  const inp = $('#map-q'), out = $('#map-q-out');
  if(!inp || !out || inp.dataset.bound) return;
  inp.dataset.bound = '1';
  inp.placeholder = t('mapSearchPh');
  const clear = () => { out.className = 'ms-out'; out.innerHTML = ''; };
  const msg = txt => { out.className = 'ms-out on'; out.innerHTML = `<p>${txt}</p>`; };

  inp.addEventListener('input', e => {
    const q = e.target.value.trim();
    if(q.length < 2){ cancelPlaceSearch('map'); clear(); return; }
    msg(t('searching'));
    placeSearch('map', q, {
      empty:() => msg(t('noResult')),
      fail:msg,
      results:list => {
        out.className = 'ms-out on';
        out.innerHTML = '';
        list.slice(0, 6).forEach(({r, region, at}) => {
          const b = el(`<button class="ms-row"><span style="flex:1;min-width:0"><b>${esc(r.name)}</b>
            <small>${esc(region)} · ${at}</small></span><span class="go">›</span></button>`);
          b.addEventListener('click', () => {
            inp.value = ''; inp.blur(); clear();
            jumpTo(+r.latitude, +r.longitude, 12);
            if(typeof enterPlace === 'function') enterPlace({name:r.name, region});
          });
          out.appendChild(b);
        });
      }
    });
  });
}

/* Placement mode.

   The crosshair is fixed at the centre of the screen and the map moves under
   it, rather than the user tapping a spot: a finger covers the target it is
   trying to hit, and tap-to-place is what made every pan end in an accidental
   pin. Purely transient — never written to S. */
let P = {on:false, name:'', region:''};

function enterPlace(seed){
  if(!map) return;
  P = {on:true, name:(seed && seed.name) || '', region:(seed && seed.region) || ''};
  $('#map-cross').classList.add('on');
  const btn = $('[data-rail="add"]'); if(btn) btn.classList.add('on');
  map.on('move', syncPlaceCoords);
  renderPlaceBar();
}
function exitPlace(){
  P = {on:false, name:'', region:''};
  const cross = $('#map-cross'); if(cross) cross.classList.remove('on');
  const btn = $('[data-rail="add"]'); if(btn) btn.classList.remove('on');
  if(map) map.off('move', syncPlaceCoords);
  dropRail();
  const foot = $('#map-foot');
  if(foot){ foot.classList.remove('placing'); foot.textContent = t('mapHint'); }
  /* the layer bar and button come back once the confirm bar has gone */
  const ob = $('#ovl-btn'); if(ob) ob.classList.remove('hide');
  ovlShowBar(OVL.kind !== 'off');
}
/* On a short screen — landscape, or a small phone — the vertically centred rail
   runs into the confirm bar and its bottom button becomes unpressable. Lift it
   only when the two would actually meet, so tall screens keep the centred
   position the rail was designed around. */
function liftRailClear(){
  const rail = $('#map-rail'), foot = $('#map-foot');
  if(!rail || !foot) return;
  rail.style.top = ''; rail.style.bottom = ''; rail.style.transform = '';
  const r = rail.getBoundingClientRect(), f = foot.getBoundingClientRect();
  if(r.bottom <= f.top - 8) return;
  rail.style.top = 'auto';
  rail.style.transform = 'none';
  rail.style.bottom = Math.round(f.height + 32) + 'px';
}
function dropRail(){
  const rail = $('#map-rail');
  if(rail){ rail.style.top = ''; rail.style.bottom = ''; rail.style.transform = ''; }
}

function syncPlaceCoords(){
  const out = $('#place-coords');
  if(!out || !map) return;
  const c = map.getCenter();
  out.textContent = `${c.lat.toFixed(4)}°, ${c.lng.toFixed(4)}°`;
}
function renderPlaceBar(){
  const foot = $('#map-foot'); if(!foot) return;
  const c = map.getCenter();
  /* the confirm bar takes the bottom of the map: the layer bar and its
     button step aside until it is done */
  const ob = $('#ovl-btn'); if(ob) ob.classList.add('hide');
  const obar = $('#ovl-bar'); if(obar) obar.classList.add('hide');
  $('#ovl-menu') && $('#ovl-menu').classList.remove('on');
  foot.classList.remove('hide');
  foot.classList.add('placing');
  foot.innerHTML = `
    <div class="pb-top"><span id="place-coords">${c.lat.toFixed(4)}°, ${c.lng.toFixed(4)}°</span></div>
    <input id="place-name" type="text" placeholder="${esc(t('placeName'))}" value="${esc(P.name)}">
    <div class="pb-row">
      <button class="pb-cancel" id="place-cancel">${t('placeCancel')}</button>
      <button class="pb-ok" id="place-ok">${t('placeConfirm')}</button>
    </div>`;
  liftRailClear();
  $('#place-cancel').addEventListener('click', exitPlace);
  $('#place-ok').addEventListener('click', () => {
    const c2 = map.getCenter();
    const lat = +c2.lat.toFixed(5), lon = +c2.lng.toFixed(5);
    const typed = $('#place-name').value.trim();
    addLocation({name:typed || `${lat.toFixed(3)}, ${lon.toFixed(3)}`,
                 region:typed ? P.region : '', lat, lon}, {stay:true});
    exitPlace();
  });
}

/* Watch the position and keep the most accurate fix (maplogic.js): the first
   reading is usually a Wi-Fi or cell estimate, hundreds of metres out, and
   taking it — or a cached one up to 30 s old, as the map button did — is why
   "locate me" landed in the wrong place. onFix sees every improvement,
   onDone the final fix; returns a function that stops early. */
function trackFix(onFix, onDone, onError){
  const geo = navigator.geolocation;
  let best = null, id = null, over = false;
  const finish = () => {
    if(over) return;
    stop();
    if(best) onDone(best); else onError({code:3});
  };
  const timer = setTimeout(finish, FIX_MAX_MS);
  const stop = () => {
    if(over) return;
    over = true; clearTimeout(timer);
    if(id !== null) geo.clearWatch(id);
  };
  id = geo.watchPosition(pos => {
    if(over) return;
    const next = betterFix(best, asFix(pos));
    if(next === best) return;
    best = next; onFix(best);
    if(fixDone(best)) finish();
  }, err => {
    if(over) return;
    /* a fix in hand beats an error later in the watch */
    if(best){ finish(); return; }
    stop(); onError(err);
  }, {enableHighAccuracy:true, maximumAge:0, timeout:FIX_MAX_MS});
  if(over) geo.clearWatch(id);
  return stop;
}

let myDot = null, myRing = null, stopLocate = null;
/* navigates only — saving the spot is a separate, deliberate act (press +) */
function locateMe(){
  const btn = $('[data-rail="locate"]');
  if(!navigator.geolocation){ toast(t('gpsFail')); return; }
  if(!window.isSecureContext){ toast(t('gpsInsecure')); return; }
  if(stopLocate) stopLocate();
  if(btn) btn.classList.add('busy');
  let first = true;
  stopLocate = trackFix(fix => {
    /* added to the map, not to myLayer, which refreshPins clears; the ring
       is the error circle, so a rough fix looks rough */
    if(myDot) map.removeLayer(myDot);
    if(myRing) map.removeLayer(myRing);
    myRing = L.circle([fix.lat, fix.lon], {radius:fix.acc, interactive:false, weight:1,
      color:'#4d9dff', fillColor:'#4d9dff', fillOpacity:.15}).addTo(map);
    myDot = L.marker([fix.lat, fix.lon], {interactive:false,
      icon:L.divIcon({className:'', html:'<div class="me-dot"></div>', iconSize:[0,0]})}).addTo(map);
    map.fitBounds(myRing.getBounds(), {maxZoom:17, animate:false});
    if(first){ first = false; if(!fixDone(fix)) toast(t('gpsBetter')); }
  }, fix => {
    stopLocate = null;
    if(btn) btn.classList.remove('busy');
    if(fixCoarse(fix)) toast(t('gpsCoarse')(Math.round(fix.acc)));
  }, err => {
    stopLocate = null;
    if(btn) btn.classList.remove('busy');
    toast(err && err.code === 1 ? t('gpsDenied') : t('gpsFail'));
  });
}

const pins = {};
/* A map point says what its card says: the same weather icon for the hour
   now, and, when rain is likely, the same chance (with its start time when
   it is dry now), all by cardOutlook. */
function pinIcon(l){
  let d = cache[l.id];
  const m = M(l.model || S.defaultModel);
  if(d && d._model && d._model !== m.id) d = undefined;
  let temp = '—', ico = '', rain = '';
  if(d && d.current){
    const c = d.current, dh = d.hourly;
    temp = fT(pick(c,'temperature_2m',m.id,true));
    const o = cardNow(l, d, m);
    ico = icon(iconFor(o.code, pick(c,'is_day',m.id,true)), 20);
    if(nz(o.p) && (o.from || isWetCode(o.code)))
      rain = `<em>${DROP}${o.from ? esc(o.from) + ' · ' : ''}${Math.round(o.p)}%</em>`;
  }
  return L.divIcon({className:'', iconSize:[0,0],
    html:`<div class="pin${isStale(d) ? ' stale' : ''}"><b style="background:${m.color}">${ico}${temp}</b>${rain}<small>${esc(l.name)}</small></div>`});
}
function updatePin(id){
  const l = S.locations.find(x => x.id === id);
  if(!l || !pins[id]) return;
  pins[id].setIcon(pinIcon(l));
}
function refreshPins(){
  updateSub();
  if(!myLayer) return;
  myLayer.clearLayers();
  Object.keys(pins).forEach(k => delete pins[k]);
  S.locations.forEach(l => {
    pins[l.id] = L.marker([l.lat, l.lon], {icon:pinIcon(l)})
      .on('click', () => openDetail(l.id)).addTo(myLayer);
  });
  if(map && !mapCentred && S.locations.length){
    mapCentred = true;
    map.setView([S.locations[0].lat, S.locations[0].lon], Math.max(map.getZoom(), 9));
  }
}

/* ---------- 10. Sheets ---------- */
/* A sheet opened from another sheet (Help & about or What's new from
   Settings, What's new from Help & about, a reminder from Past
   notifications) closes back to the one it came from, scrolled where it
   was, as on the iPhone. sheetStack holds the sheets underneath; they all
   share the one history entry pushed when the first sheet opened. */
let openSheetId = null;
let sheetStack = [];
function sheetBody(id){ return $(id + ' .sheet-body'); }
function redrawSheet(id){
  if(id === '#sheet-set') drawSettings();
  else if(id === '#sheet-inbox') drawInbox();
}
function show(id){
  if(openSheetId && openSheetId !== id){
    const b = sheetBody(openSheetId);
    sheetStack.push({id:openSheetId, top:b ? b.scrollTop : 0});
    $(openSheetId).classList.remove('on');
  }else if(!openSheetId && !(history.state && history.state.pw === 'sheet')){
    try{ history.pushState({pw:'sheet'}, ''); }catch(e){}
  }
  openSheetId = id; $(id).classList.add('on'); $('#scrim').classList.add('on');
  const b = sheetBody(id); if(b) b.scrollTop = 0;
}
/* the sheet underneath comes back, redrawn where its figures may have changed */
function sheetBack(){
  const prev = sheetStack.pop();
  if(openSheetId) $(openSheetId).classList.remove('on');
  openSheetId = prev.id;
  redrawSheet(prev.id);
  $(prev.id).classList.add('on'); $('#scrim').classList.add('on');
  const b = sheetBody(prev.id); if(b) b.scrollTop = prev.top;
}
/* closes without touching history — used by the popstate handler */
function closeSheetNow(){
  /* the add-location GPS stops with its sheet instead of running on */
  if(openSheetId === '#sheet-add' && stopGps){ stopGps(); stopGps = null; }
  if(openSheetId) $(openSheetId).classList.remove('on');
  openSheetId = null; sheetStack = []; $('#scrim').classList.remove('on');
}
function hide(){
  if(sheetStack.length){ sheetBack(); return; }
  if(history.state && history.state.pw === 'sheet') history.back();
  else closeSheetNow();
}
/* A place opened from a sheet (Past notifications, or a reminder about
   several places) goes back to that sheet when it closes. */
let detailFrom = null;
function detailFromSheet(id){
  detailFrom = openSheetId ? {id:openSheetId, stack:sheetStack.slice(), top:(sheetBody(openSheetId) || {}).scrollTop || 0} : null;
  closeSheetNow();
  openDetail(id, true);
}
function backToDetailSheet(){
  const f = detailFrom; detailFrom = null;
  if(!f) return;
  redrawSheet(f.id);
  show(f.id);
  sheetStack = f.stack;
  const b = sheetBody(f.id); if(b) b.scrollTop = f.top;
}
$('#scrim').addEventListener('click', hide);
$$('[data-close]').forEach(b => b.addEventListener('click', hide));

$$('.picker button').forEach(b => b.addEventListener('click', () => {
  $$('.picker button').forEach(x => x.classList.remove('on'));
  b.classList.add('on');
  ['gps','search','manual'].forEach(m => $('#mode-' + m).classList.toggle('hide', m !== b.dataset.mode));
}));
$('#btn-add').addEventListener('click', () => {
  if(stopGps){ stopGps(); stopGps = null; }
  $('#gps-out').innerHTML = '';
  $('#q').value = '';
  $('#q-out').innerHTML = `<p class="searching">${t('searchEmpty')}</p>`;
  $('#m-err').innerHTML = '';
  show('#sheet-add');
});

/* the add-location GPS: the fix shown and saved is the best one so far, and
   keeps improving while the sheet is open (trackFix) */
let stopGps = null;
$('#btn-gps').addEventListener('click', () => {
  const out = $('#gps-out');
  if(!window.isSecureContext){ out.innerHTML = `<p class="err">${t('gpsInsecure')}</p>`; return; }
  if(!navigator.geolocation){ out.innerHTML = `<p class="err">${t('gpsFail')}</p>`; return; }
  if(stopGps) stopGps();
  out.innerHTML = `<p class="hint">${t('gpsWait')}</p>`;
  let best = null;
  const line = done => {
    const p = $('#g-fix'); if(!p || !best) return;
    const coarse = done && fixCoarse(best);
    p.className = coarse ? 'err' : 'hint';
    p.textContent = `${best.lat.toFixed(5)}°, ${best.lon.toFixed(5)}° · ±${Math.round(best.acc)} m`
      + (done ? (coarse ? ' · ' + t('gpsCoarse')(Math.round(best.acc)) : '') : ' · ' + t('gpsBetter'));
  };
  stopGps = trackFix(fix => {
    const firstFix = !best;
    best = fix;
    if(firstFix){
      out.innerHTML = `<div class="field" style="margin-top:16px"><label>${t('fName')}</label>
          <input id="g-name" type="text" value="${esc(t('myLoc'))}"></div>
        <p id="g-fix" class="hint" style="margin-bottom:12px"></p>
        <button class="cta" id="g-save">${t('saveLoc')}</button>`;
      $('#g-save').addEventListener('click', () => {
        if(stopGps){ stopGps(); stopGps = null; }
        addLocation({name:$('#g-name').value.trim() || t('myLoc'),
                     lat:+best.lat.toFixed(5), lon:+best.lon.toFixed(5), region:''});
      });
    }
    line(false);
  }, () => { stopGps = null; line(true); }, err => {
    stopGps = null;
    out.innerHTML = `<p class="err">${err && err.code === 1 ? t('gpsDenied') : t('gpsFail')}</p>`;
  });
});

$('#q').addEventListener('input', e => {
  const q = e.target.value.trim(), out = $('#q-out');
  const note = txt => { out.innerHTML = `<p class="searching">${txt}</p>`; };
  if(q.length < 2){ cancelPlaceSearch('sheet'); note(t('searchEmpty')); return; }
  note(t('searching'));
  placeSearch('sheet', q, {
    empty:() => note(t('noResult')),
    fail:note,
    results:list => {
      out.innerHTML = '';
      list.forEach(({r, region, at}) => {
        const b = el(`<button class="result"><span style="flex:1"><b>${esc(r.name)}</b>
          <small>${esc(region)} · ${at}</small></span><span class="go">›</span></button>`);
        b.addEventListener('click', () => addLocation({
          name:r.name, region, cc:r.country_code, lat:+(+r.latitude).toFixed(5), lon:+(+r.longitude).toFixed(5)}));
        out.appendChild(b);
      });
    }
  });
});

$('#btn-manual').addEventListener('click', () => {
  const latS = $('#m-lat').value.trim(), lonS = $('#m-lon').value.trim(), err = $('#m-err');
  const lat = Number(latS), lon = Number(lonS);
  if(!latS || !lonS || Number.isNaN(lat) || Number.isNaN(lon)){ err.innerHTML = `<p class="err">${t('errNum')}</p>`; return; }
  if(!(lat >= -90 && lat <= 90)){ err.innerHTML = `<p class="err">${t('errLat')}</p>`; return; }
  if(!(lon >= -180 && lon <= 180)){ err.innerHTML = `<p class="err">${t('errLon')}</p>`; return; }
  err.innerHTML = '';
  addLocation({name:$('#m-name').value.trim() || `${lat.toFixed(3)}, ${lon.toFixed(3)}`, lat, lon, region:''});
  $('#m-name').value = $('#m-lat').value = $('#m-lon').value = '';
});

/* opts.stay keeps the caller where it is — the map pins several places in a
   row, and jumping to the saved list after each one is unusable there.
   Returns the new location, or null when it duplicates an existing pin. */
function addLocation(o, opts){
  const stay = !!(opts && opts.stay);
  const dup = findNearby(S.locations, +o.lat, +o.lon);
  if(dup){
    toast(t('dupLoc'));
    if(!stay){
      hide();
      $('#m-name').value = $('#m-lat').value = $('#m-lon').value = '';
    }
    return null;
  }
  const l = {id:'l' + Date.now() + Math.floor(Math.random()*99), name:o.name, region:o.region || '',
             lat:+o.lat, lon:+o.lon, model:S.defaultModel, notify:[]};
  /* the region line was made in the language the app is in now */
  if(l.region) l.regions = {[S.lang]:l.region};
  if(typeof o.cc === 'string' && o.cc) l.cc = o.cc;
  S.locations.push(l); save(); renderList(); refreshPins();
  if(!stay){ hide(); setTab('saved'); }
  loadCard(l);
  return l;
}

/* ---------- 11. Detail page ---------- */
let D = {loc:null, main:null, cmp:null, cmpIds:null, ext:null, acc:null, off:null, day:0, hvar:'temp', busy:false, seq:0};
let detailSeq = 0;

/* the bar's backing shows only once the page is scrolled, and the date strip
   turns solid only while it is stuck under the bar (see .d-bar::before, .d-days) */
function detailChrome(){
  const page = $('#detail'), dd = page.querySelector('.d-days'), bar = page.querySelector('.d-bar');
  /* layout read first, classes written after: reading after a write made
     the browser lay the page out again on every scroll event */
  const top = page.scrollTop, stuck = dd && bar ? dd.getBoundingClientRect().top <= bar.getBoundingClientRect().bottom + 1 : null;
  page.classList.toggle('scrolled', top > 4);
  if(stuck !== null) dd.classList.toggle('stuck', stuck);
}
$('#detail').addEventListener('scroll', detailChrome, {passive:true});
function openDetail(id, fromSheet){
  const loc = S.locations.find(x => x.id === id); if(!loc) return;
  if(!fromSheet) detailFrom = null;
  const wasOn = $('#detail').classList.contains('on');
  const st = history.state && history.state.pw;
  /* a new location always opens on today; D.day survives everything else */
  D = {loc, main:null, cmp:null, cmpIds:null, ext:null, acc:null, off:offNow(loc), nh:null, air:null, day:0, hvar:'temp', busy:false, seq:++detailSeq};
  paintHead();
  const page = $('#detail');
  page.scrollTop = 0;
  page.classList.add('on');
  skyRun();
  detailChrome();
  document.body.style.overflow = 'hidden';
  try{
    /* one place page, one history entry: opening a place while one is
       already showing (a reminder tapped then), or over the entry of a sheet
       that has already been closed, takes that entry over. Pushing another
       left an entry behind that needed an extra Back to get past. */
    if((wasOn && st === 'detail') || (!fromSheet && !openSheetId && st === 'sheet')) history.replaceState({pw:'detail'}, '');
    else history.pushState({pw:'detail'}, '');
  }catch(e){}
  loadDetail();
}
function closeDetail(){
  $('#detail').classList.remove('on');
  skyStop();
  cardSkyRun();
  document.body.style.overflow = '';
}
/* always leave through here so the history entry pushed on open is consumed */
function exitDetail(){
  if(history.state && history.state.pw === 'detail') history.back();
  else { closeDetail(); backToDetailSheet(); }
}
$('#d-back').addEventListener('click', exitDetail);
$('#nt-back').addEventListener('click', exitNotify);
$('#ly-back').addEventListener('click', exitLayout);
$('#sp-back').addEventListener('click', exitSetPage);
$('#d-modelbtn').addEventListener('click', () => { drawModelPicker(); show('#sheet-model'); });

function paintHead(){
  const loc = D.loc, m = M(loc.model || S.defaultModel), sum = D.main || cache[loc.id];
  $('#d-name').textContent = loc.name;
  $('#d-region').textContent = regionOf(loc);
  $('#d-modelname').textContent = m.short;
  $('#d-share').setAttribute('aria-label', t('shBtn'));
  $('#d-badge').innerHTML = `<span class="dot" style="background:${m.color}"></span>${m.short}`;
  const page = $('#detail');
  page.classList.remove(...SKY_TONES);
  if(sum && sum.current){
    const c = sum.current, day = pick(c,'is_day',m.id,true);
    const P = extProbs(), at = typeof c.time === 'string' ? c.time.slice(0, 13) + ':00' : '';
    const ex = D.ext && D.ext !== 'fail' ? D.ext : null;
    const cc = ex && ex.current && nz(ex.current.cloud_cover) ? ex.current.cloud_cover : sum._cc;
    const lv = D.nh && typeof D.nh === 'object' ? radarLevelNow(D.nh.steps) : null;
    const code = radarCode(shownCodeP(pick(c,'weather_code',m.id,true), pick(c,'precipitation',m.id,true),
                            P && nz(P[at]) ? P[at] : null), lv, cc);
    const w = wmo(code);
    $('#d-icon').innerHTML = icon(iconFor(code, day), 110);
    /* a model with no current temperature used to read as a confident 0° */
    const tc = pick(c,'temperature_2m',m.id,true);
    $('#d-temp').innerHTML = nz(tc)
      ? `${Math.round(tc)}<span style="font-size:30px;letter-spacing:-1px">${uT()}</span>` : '—';
    /* whatever model is chosen, "now" follows the radar where there is one,
       and says so (Bryan, 2026-12-13); the model keeps the temperature */
    $('#d-cond').innerHTML = esc(condWord(code, lv)) + (lv !== null ? `<span class="live">${esc(t('radarAt')(hhmm(D.nh.tNewest)))}</span>` : '');
    skySet(code, day);
    page.classList.add(skyTone(code, day));
  } else {
    skySet(null, 1);
    $('#d-icon').innerHTML = icon('cloud', 110);
    $('#d-temp').textContent = '—'; $('#d-cond').textContent = t('loading');
  }
  paintUpdated();
}
/* ----- Sky: weather that moves behind the place page -----
   Apple Weather style (Bryan, 2026-12-12): sun, stars, clouds, rain,
   thunder, fog or snow behind the place page, from the same weather code the
   header shows, so the picture never says something the header does not.
   One canvas, at most 30 frames a second, stopped whenever the page is shut,
   the app is in the background, or the phone has Reduce Motion on. */
const SKY = {cv:null, cx:null, k:'', amt:0, night:false, raf:0, last:0, w:0, h:0, dpr:1,
             drops:[], flakes:[], clouds:[], stars:[], flash:0, nextFlash:0, bolt:null};
/* the cloud stamps, made once and shared by the page and every card */
let SKY_SPR = null;
function skySprites(){
  if(!SKY_SPR) SKY_SPR = {light:skySprite('255,255,255'), grey:skySprite('196,204,216'), dark:skySprite('52,60,72'),
                          streak:skySprite('214,221,232', true), dstreak:skySprite('44,50,60', true)};
  return SKY_SPR;
}
const skyReduce = () => !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
function skyKind(code){
  if(code >= 95) return {k:'storm', amt:1.3};
  if([71, 73, 75, 77, 85, 86].includes(code)) return {k:'snow', amt:code === 75 || code === 86 ? 1.4 : 0.8};
  if([51, 53, 55, 56, 57].includes(code)) return {k:'rain', amt:0.35};
  if([61, 66, 80].includes(code)) return {k:'rain', amt:0.7};
  if([63, 81].includes(code)) return {k:'rain', amt:1};
  if([65, 67, 82].includes(code)) return {k:'rain', amt:1.5};
  if(code === 45 || code === 48) return {k:'fog', amt:1};
  if(code === 3) return {k:'cloud', amt:1};
  if(code === 2) return {k:'cloud', amt:0.5};
  return {k:'clear', amt:code === 1 ? 0.25 : 0};
}
/* the page's own sky colour (CSS .page.<tone>), from the same code: a covered
   sky is grey, rain darker grey, thunder darkest, and night darker again */
const SKY_TONES = ['clear', 'cloud', 'over', 'rain', 'storm', 'night', 'night-over', 'night-rain'];
function skyTone(code, day){
  const {k, amt} = skyKind(code), night = day === 0;
  if(k === 'storm') return night ? 'night-rain' : 'storm';
  if(k === 'rain' || k === 'snow') return night ? 'night-rain' : 'rain';
  if(k === 'fog' || (k === 'cloud' && amt >= 1)) return night ? 'night-over' : 'over';
  if(night) return 'night';
  return k === 'cloud' ? 'cloud' : 'clear';
}
/* a soft cloud drawn once and stamped, cheaper than gradients every frame */
function skySprite(rgb, streak){
  const c = document.createElement('canvas');
  c.width = 320; c.height = 140;
  const x = c.getContext('2d');
  /* every puff stays inside the sprite, or its edge shows as a straight cut;
     a streak is the same puffs squashed flat, the long wisps of a covered sky */
  const puffs = streak
    ? [[60, 74, 50], [110, 66, 56], [165, 72, 60], [220, 64, 54], [265, 74, 48], [140, 80, 44], [195, 82, 46]]
    : [[80, 82, 52], [155, 70, 64], [235, 82, 52], [120, 88, 48], [195, 90, 48]];
  if(streak){ x.translate(0, 70); x.scale(1, 0.45); x.translate(0, -70); }
  puffs.forEach(([cx, cy, r]) => {
    const g = x.createRadialGradient(cx, cy, 0, cx, cy, r);
    g.addColorStop(0, `rgba(${rgb},.6)`); g.addColorStop(0.55, `rgba(${rgb},.32)`); g.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, Math.PI * 2); x.fill();
  });
  return c;
}
function skySet(code, day){
  if(!SKY.cv){
    SKY.cv = $('#d-sky');
    if(!SKY.cv || !SKY.cv.getContext) return;
    SKY.cx = SKY.cv.getContext('2d');
    if(!SKY.cx) return;
    skySprites();
  }
  const s = typeof code === 'number' ? skyKind(code) : {k:'', amt:0};
  const night = day === 0;
  if(s.k !== SKY.k || s.amt !== SKY.amt || night !== SKY.night){
    SKY.k = s.k; SKY.amt = s.amt; SKY.night = night; SKY.w = 0;   // rebuild on the next frame
  }
  skyRun();
}
function skyStop(){
  cancelAnimationFrame(SKY.raf); SKY.raf = 0;
}
function skyRun(){
  skyStop();
  if(!SKY.cx) return;
  if(!SKY.k || skyReduce() || document.hidden || !$('#detail').classList.contains('on')){
    SKY.cx.clearRect(0, 0, SKY.cv.width, SKY.cv.height);
    return;
  }
  /* animation off in Settings: one still picture, drawn once */
  if(S.skyAnim === 'off'){
    SKY.raf = requestAnimationFrame(now => { SKY.raf = 0; skyDraw(SKY, now, 0); });
    return;
  }
  SKY.raf = requestAnimationFrame(skyFrame);
}
function skyBuild(o){
  const cv = o.cv, w = cv.clientWidth, h = cv.clientHeight;
  /* battery saver in Settings: the page's sky at 1.5x instead of 2x, a
     card's at 1x instead of 1.5x */
  const dmax = S.skyAnim === 'save' ? (o.dprMax ? 1 : 1.5) : (o.dprMax || 2);
  o.dpr = Math.min(dmax, window.devicePixelRatio || 1);
  cv.width = Math.round(w * o.dpr); cv.height = Math.round(h * o.dpr);
  o.w = w; o.h = h;
  const r = Math.random, area = w * h / (390 * 844) * (o.dens || 1), sc = o.sc || 1;
  const wet = o.k === 'rain' || o.k === 'storm';
  /* a covered sky (overcast, rain, thunder, fog) gets a whole deck of big,
     flat clouds across the top half, so the cover reads at a glance; a partly
     cloudy one keeps a few separate puffs with sky between them */
  const deck = wet || o.k === 'fog' || (o.k === 'cloud' && o.amt >= 1);
  const span = Math.max(1, w / 390);
  o.deck = deck;
  if(deck){
    const n = Math.round(14 * span);
    o.clouds = Array.from({length:n}, (_, i) => {
      const s = (1.3 + r() * 1.4) * sc;
      return {x:r() * (w + 320 * s) - 320 * s, y:(i / n) * h * 0.55 - 60 * sc + r() * 40 * sc, s, v:(3 + r() * 6) * sc,
              a:0.45 + r() * 0.45, spr:r() < 0.6 ? 'streak' : (r() < 0.5 ? 'grey' : 'dstreak')};
    });
  } else {
    const nc = o.k === 'clear' ? Math.round(o.amt * 8) : Math.round(3 + 5 * Math.min(1, o.amt));
    o.clouds = Array.from({length:nc}, () => ({x:r() * (w + 320 * sc) - 320 * sc, y:r() * h * 0.45 - 40 * sc,
      s:(0.7 + r() * 0.9) * sc, v:(4 + r() * 8) * sc, a:(o.k === 'clear' && !o.night ? 0.22 + r() * 0.2 : 0.4 + r() * 0.4), spr:o.night ? 'grey' : 'light'}));
  }
  o.stars = o.night && (o.k === 'clear' || (o.k === 'cloud' && o.amt < 1))
    ? Array.from({length:Math.round(70 * area)}, () => ({x:r() * w, y:r() * h * 0.6, r:0.5 + r() * 1.1, p:r() * 6.3, f:0.6 + r() * 1.6})) : [];
  o.drops = wet ? Array.from({length:Math.round(110 * o.amt * area)}, () => ({x:r() * w, y:r() * h, l:(10 + r() * 14) * (o.vs || 1), v:(620 + r() * 380) * (o.vs || 1)})) : [];
  o.flakes = o.k === 'snow' ? Array.from({length:Math.round(80 * o.amt * area)}, () => ({x:r() * w, y:r() * h, r:1 + r() * 2.2, v:(30 + r() * 40) * (o.vs || 1), p:r() * 6.3})) : [];
  o.nextFlash = performance.now() + 2500 + r() * 5000;
}
function skyFrame(now){
  SKY.raf = requestAnimationFrame(skyFrame);
  if(now - SKY.last < 32) return;            // about 30 frames a second
  const dt = Math.min(0.1, (now - (SKY.last || now)) / 1000);
  SKY.last = now;
  skyDraw(SKY, now, dt);
}
/* one frame of one sky: the place page's, or a card's on the list */
function skyDraw(o, now, dt){
  const cv = o.cv, x = o.cx;
  if(!o.w || cv.clientWidth !== o.w || cv.clientHeight !== o.h) skyBuild(o);
  if(!o.w || !o.h) return;
  const w = o.w, h = o.h, t = now / 1000;
  x.setTransform(o.dpr, 0, 0, o.dpr, 0, 0);
  x.clearRect(0, 0, w, h);
  /* the sun, top right: a white-hot core, a wide warm wash over the sky,
     broad rays that turn slowly and breathe, and a faint lens flare, all
     added as light ('lighter') so they brighten the blue instead of
     covering it. Partly cloudy keeps the sun at about two thirds. */
  if(!o.night && (o.k === 'clear' || (o.k === 'cloud' && o.amt < 1))) skySun(x, w, h, t, o.k === 'clear' ? 1 : 0.65, o.sc || 1);
  o.stars.forEach(s => {
    x.globalAlpha = 0.35 + 0.45 * (0.5 + 0.5 * Math.sin(t * s.f + s.p));
    x.fillStyle = '#fff'; x.beginPath(); x.arc(s.x, s.y, s.r, 0, Math.PI * 2); x.fill();
  });
  x.globalAlpha = 1;
  /* clouds drift right and come back round; light cloud on the darker sky
     colour is what makes the cover visible, day or night (dark cloud on a
     dark night sky was the reason it could not be seen) */
  const dim = o.night ? 0.55 : 1, wet = o.k === 'rain' || o.k === 'storm';
  o.clouds.forEach(c => {
    c.x += c.v * dt;
    if(c.x > w + 20) c.x = -320 * c.s;
    const spr = c.spr === 'dstreak' && !wet && !o.night ? 'grey' : c.spr;
    x.globalAlpha = c.a * (spr === 'dstreak' ? 1 : dim);
    x.drawImage(SKY_SPR[spr], c.x, c.y, 320 * c.s, 140 * c.s * (o.deck ? 0.8 : 1));
  });
  x.globalAlpha = 1;
  if(o.k === 'fog'){
    for(let i = 0; i < 4; i++){
      const y = h * (0.15 + i * 0.2), off = ((t * (8 + i * 3)) % (w * 2)) - w, bh = Math.min(60, h * 0.15);
      const g = x.createLinearGradient(0, y - bh, 0, y + bh);
      g.addColorStop(0, 'rgba(230,236,245,0)'); g.addColorStop(0.5, 'rgba(230,236,245,.16)'); g.addColorStop(1, 'rgba(230,236,245,0)');
      x.fillStyle = g; x.fillRect(off, y - bh, w * 2, bh * 2);
    }
  }
  if(o.drops.length){
    x.strokeStyle = 'rgba(210,225,245,.45)'; x.lineWidth = 1.1; x.lineCap = 'round';
    x.beginPath();
    o.drops.forEach(d => {
      d.y += d.v * dt; d.x -= d.v * dt * 0.08;
      if(d.y > h){ d.y = -d.l; d.x = Math.random() * (w + 40); }
      x.moveTo(d.x, d.y); x.lineTo(d.x + d.l * 0.08, d.y - d.l);
    });
    x.stroke();
  }
  if(o.flakes.length){
    x.fillStyle = 'rgba(255,255,255,.8)';
    o.flakes.forEach(f => {
      f.y += f.v * dt; f.x += Math.sin(t + f.p) * 12 * dt;
      if(f.y > h){ f.y = -4; f.x = Math.random() * w; }
      x.beginPath(); x.arc(f.x, f.y, f.r, 0, Math.PI * 2); x.fill();
    });
  }
  /* thunder: a flash, sometimes a second flicker, now and then a bolt */
  if(o.k === 'storm'){
    if(now > o.nextFlash){
      o.flash = 1;
      o.bolt = Math.random() < 0.6 ? skyBolt(w, h) : null;
      o.nextFlash = now + (Math.random() < 0.3 ? 180 : 3000 + Math.random() * 6000);
    }
    if(o.flash > 0){
      x.fillStyle = `rgba(235,240,255,${(0.32 * o.flash).toFixed(3)})`;
      x.fillRect(0, 0, w, h);
      if(o.bolt && o.flash > 0.4){
        x.strokeStyle = `rgba(255,255,255,${o.flash.toFixed(3)})`; x.lineWidth = 2;
        x.beginPath(); o.bolt.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.stroke();
      }
      o.flash = Math.max(0, o.flash - dt * 3.5);
    }
  }
}
/* ray widths and phases, fixed so the rays keep their shape as they turn */
const SKY_RAYS = [[30, 0.0], [12, 1.7], [22, 3.1], [9, 4.4], [34, 5.2], [14, 0.9], [26, 2.6], [10, 3.8], [20, 5.9], [16, 1.2], [28, 4.9], [11, 2.2]];
function skySun(x, w, h, t, k, sc){
  sc = sc || 1;
  const sx = w * 0.8, sy = h * 0.06, R = Math.max(w, h), pulse = 1 + Math.sin(t * 0.8) * 0.05;
  x.save();
  x.globalCompositeOperation = 'lighter';
  /* the warm wash that lights the whole top of the sky */
  let g = x.createRadialGradient(sx, sy, 0, sx, sy, R * 0.8 * pulse);
  g.addColorStop(0, `rgba(255,238,190,${0.5 * k})`);
  g.addColorStop(0.28, `rgba(255,224,160,${0.2 * k})`);
  g.addColorStop(0.6, `rgba(255,214,150,${0.06 * k})`);
  g.addColorStop(1, 'rgba(255,214,150,0)');
  x.fillStyle = g; x.fillRect(0, 0, w, h);
  /* rays: wide, soft at the end, each brightening and dimming on its own */
  x.save(); x.translate(sx, sy); x.rotate(t * 0.035);
  const L = R * 1.05;
  SKY_RAYS.forEach(([wd, ph], i) => {
    const a = (0.1 + 0.08 * (0.5 + 0.5 * Math.sin(t * 0.7 + ph))) * k;
    x.save(); x.rotate(i * Math.PI * 2 / SKY_RAYS.length + ph * 0.05);
    const rg = x.createLinearGradient(0, 0, L, 0);
    rg.addColorStop(0, `rgba(255,250,228,${a})`); rg.addColorStop(0.45, `rgba(255,246,220,${a * 0.4})`); rg.addColorStop(1, 'rgba(255,246,220,0)');
    x.fillStyle = rg;
    x.beginPath(); x.moveTo(0, -2); x.lineTo(L, -wd * 1.6); x.lineTo(L, wd * 1.6); x.lineTo(0, 2); x.closePath(); x.fill();
    x.restore();
  });
  x.restore();
  /* the core: white in the middle, warm at the edge */
  const cr = Math.min(w, 430) * 0.32 * pulse * (sc < 1 ? 0.75 : 1);
  g = x.createRadialGradient(sx, sy, 0, sx, sy, cr);
  g.addColorStop(0, `rgba(255,255,255,${0.95 * k})`);
  g.addColorStop(0.15, `rgba(255,253,236,${0.85 * k})`);
  g.addColorStop(0.4, `rgba(255,236,186,${0.35 * k})`);
  g.addColorStop(1, 'rgba(255,226,170,0)');
  x.fillStyle = g; x.beginPath(); x.arc(sx, sy, cr, 0, Math.PI * 2); x.fill();
  /* a faint lens flare on the line from the sun through the middle */
  const fx = w * 0.3 - sx, fy = h * 0.5 - sy, drift = Math.sin(t * 0.3) * 0.02;
  [[0.38, 18, '255,244,214', 0.16], [0.62, 9, '214,236,255', 0.2], [0.85, 34, '255,236,200', 0.08]].forEach(([d, r, c, a]) => {
    const px = sx + fx * (d + drift), py = sy + fy * (d + drift);
    const fr = r * sc, fg = x.createRadialGradient(px, py, 0, px, py, fr);
    fg.addColorStop(0, `rgba(${c},${a * k})`); fg.addColorStop(0.7, `rgba(${c},${a * 0.5 * k})`); fg.addColorStop(1, `rgba(${c},0)`);
    x.fillStyle = fg; x.beginPath(); x.arc(px, py, fr, 0, Math.PI * 2); x.fill();
  });
  x.restore();
}
function skyBolt(w, h){
  let px = w * (0.2 + Math.random() * 0.6), py = 0;
  const pts = [[px, py]];
  while(py < h * 0.45){ py += 18 + Math.random() * 26; px += (Math.random() - 0.5) * 40; pts.push([px, py]); }
  return pts;
}
/* The same moving sky on each card of the list (Bryan, 2026-12-13), from the
   same weather code as the card's own icon. Many cards must not cost many
   animations, so: one shared loop at about 24 frames a second, drawing only
   the cards on screen (an IntersectionObserver keeps the list); a card that
   scrolls away gives its canvas memory back; nothing is drawn while a place
   page covers the list, while the map tab is open, while a card is being
   dragged, while the app is in the background, or with Reduce Motion on. */
const CSKY = {raf:0, last:0, vis:new Set(), io:null};
function cardSkyAdd(node){
  const cv = node.querySelector('canvas.loc-sky'), v = (node.dataset.sky || '').split(',');
  if(!cv || !cv.getContext || v.length !== 2) return;
  const cx = cv.getContext('2d');
  if(!cx) return;
  skySprites();
  const k = skyKind(+v[0]);
  /* smaller clouds, denser rain and stars, slower drops: a card is a fifth
     of the page's height, so the page's numbers would read as empty */
  node._sky = {cv, cx, k:k.k, amt:k.amt, night:v[1] === '0', w:0, h:0, dpr:1, dprMax:1.5,
               sc:0.5, dens:2.6, vs:0.55, drops:[], flakes:[], clouds:[], stars:[], flash:0, nextFlash:0, bolt:null};
  if(!CSKY.io && 'IntersectionObserver' in window){
    CSKY.io = new IntersectionObserver(es => {
      es.forEach(e => {
        if(e.isIntersecting) CSKY.vis.add(e.target);
        else cardSkyDrop(e.target);
      });
      cardSkyRun();
    });
  }
  if(CSKY.io) CSKY.io.observe(node);
  else { CSKY.vis.add(node); cardSkyRun(); }
}
function cardSkyDrop(node){
  CSKY.vis.delete(node);
  const o = node._sky;
  if(o && o.w){ o.cv.width = 0; o.cv.height = 0; o.w = 0; }   // give the memory back
}
function cardSkyLive(){
  const p = $('#pane-saved'), d = $('#detail');
  const covered = ['#notify', '#layout', '#setpage'].some(id => { const x = $(id); return x && x.classList.contains('on'); });
  return CSKY.vis.size && S.skyAnim !== 'off' && !skyReduce() && !document.hidden && !(d && d.classList.contains('on')) && !covered &&
    !!(p && p.classList.contains('on'));
}
function cardSkyRun(){
  if(S.skyAnim === 'off'){ cardSkyStill(); return; }
  if(CSKY.raf || !cardSkyLive()) return;
  CSKY.last = 0;
  CSKY.raf = requestAnimationFrame(cardSkyFrame);
}
function cardSkyFrame(now){
  CSKY.raf = 0;
  if(!cardSkyLive()) return;
  CSKY.raf = requestAnimationFrame(cardSkyFrame);
  if(now - CSKY.last < 40) return;
  const dt = Math.min(0.1, (now - (CSKY.last || now)) / 1000);
  CSKY.last = now;
  if(drag && drag.on) return;          // the finger comes first; the sky waits
  CSKY.vis.forEach(n => {
    if(!n.isConnected){ CSKY.vis.delete(n); if(CSKY.io) CSKY.io.unobserve(n); return; }
    if(n._sky) skyDraw(n._sky, now, dt);
  });
}
/* animation off in Settings: each card on screen gets one still picture,
   drawn when it comes into view */
function cardSkyStill(){
  if(CSKY.raf){ cancelAnimationFrame(CSKY.raf); CSKY.raf = 0; }   // a moving loop or an earlier still
  if(skyReduce() || document.hidden) return;
  CSKY.raf = requestAnimationFrame(now => {
    CSKY.raf = 0;
    CSKY.vis.forEach(n => {
      if(!n.isConnected){ CSKY.vis.delete(n); if(CSKY.io) CSKY.io.unobserve(n); return; }
      if(n._sky && !n._sky.w) skyDraw(n._sky, now, 0);
    });
  });
}
const rrLabel = k => k ? k + ' km' : t('rrSpot');
/* the sky setting changed: every card and the page sky start again */
function skyAnimChanged(){
  renderList();
  SKY.w = 0;
  if(SKY.cx && $('#detail').classList.contains('on')) skyRun();
}
function cardSkyKick(){ cardSkyRun(); }
document.addEventListener('visibilitychange', skyRun);
document.addEventListener('visibilitychange', cardSkyKick);
if(window.matchMedia){
  const mq = matchMedia('(prefers-reduced-motion: reduce)');
  if(mq.addEventListener){ mq.addEventListener('change', skyRun); mq.addEventListener('change', cardSkyKick); }
}

function paintUpdated(){
  const sum = D.main || cache[D.loc && D.loc.id], el = $('#d-upd');
  if(el) el.textContent = sum && sum._at ? updLabel(sum._at) : '';
  $('#detail').classList.toggle('stale', isStale(sum));
}

/* Every call starts a new sequence. It used to bump only while busy, and busy
   went false before the extras and compare replies had landed, so a reload
   could be overtaken by the replies of the load before it (finding B12).

   `quiet` is the refresh on return to the app: what is on screen stays up,
   greyed with its age, instead of dropping to a loading page, and a failure
   keeps it rather than replacing it with an error. */
async function loadDetail(opts){
  const quiet = !!(opts && opts.quiet);
  D.seq = ++detailSeq;
  D.busy = true;
  const seq = D.seq, loc = D.loc, sig = cardSig(loc);
  const current = () => D.seq === seq;
  if(!quiet) $('#d-body').innerHTML = `<div class="big-msg"><p>${t('loading')}</p></div>`;
  /* The extras, the compare chart and the official forecast need only the
     location, so they are asked for together with the main forecast instead
     of after it: the page used to wait two round trips for its last cards.
     A reply that lands before the main forecast is kept and drawn with it;
     until then nothing repaints, so an error page is never replaced by
     "loading". */
  getOfficial(loc).then(r => {
    if(!current() || r === D.off) return;
    /* a refresh that failed keeps the forecast already on screen */
    if(r === 'fail' && D.off && typeof D.off === 'object') return;
    D.off = r; if(D.main) paintOfficial();
  });
  loadNextHour(loc, current);
  getAir(loc).then(r => { if(!current()) return; D.air = r; if(D.main) paintDetail(); })
             .catch(() => { if(current() && !(D.air && typeof D.air === 'object')){ D.air = 'fail'; if(D.main) paintDetail(); } });
  getExtras(loc).then(r => {
    if(!current()) return;
    D.ext = r;
    const c = cache[loc.id];
    if(c && typeof c === 'object' && r && r.hourly){
      c._prob = probByTime(r.hourly.time, r.hourly.precipitation_probability);
      if(r.current && nz(r.current.cloud_cover)) c._cc = r.current.cloud_cover;
      saveCards(); updateCard(loc.id); updatePin(loc.id);
    }
    /* the header reads this hour's chance and the cloud cover from here */
    if(D.main || cache[loc.id]) paintHead();
    if(D.main) paintDetail();
  })
                .catch(() => { if(current() && !quiet){ D.ext = 'fail'; if(D.main) paintDetail(); } });
  fetchCompare(quiet);
  try{
    const main = await getMain(loc);
    if(!current()) return;
    D.main = main;
    /* the page's reply is the newest data for the card too: supersede any
       card request still in flight so it cannot write an older one back */
    cardReq.begin(loc.id);
    if(main && typeof main === 'object'){
      main._sig = sig;
      /* the card's chance of rain: the page's own if it has come, else the
         card's last one; without it the card lost its chance once the
         page had been opened */
      const ex = D.ext && D.ext !== 'fail' ? D.ext : null, old = cache[loc.id];
      main._prob = ex && ex.hourly ? probByTime(ex.hourly.time, ex.hourly.precipitation_probability)
        : (old && old._prob) || null;
      main._cc = ex && ex.current && nz(ex.current.cloud_cover) ? ex.current.cloud_cover : (old && old._cc);
    }
    cache[loc.id] = main; saveCards();
    paintHead(); updateCard(loc.id); updatePin(loc.id);
    paintDetail();
  }catch(e){
    if(!current()) return;
    if(cache[loc.id] === undefined){ cache[loc.id] = null; updateCard(loc.id); }
    if(quiet){ paintHead(); return; }
    $('#d-body').innerHTML = `<div class="big-msg"><b>${failText()}</b>
      <button class="retry" id="d-retry">${t('retry')}</button></div>`;
    const r = $('#d-retry'); if(r) r.addEventListener('click', () => loadDetail());
  }finally{
    if(current()) D.busy = false;
  }
}

/* ----- Day strip ----- */
/* Ten rows of weekday names repeat after seven, so the old list could not tell
   next Tuesday from the one after. Every cell here carries its date number. */
function renderDayStrip(){
  const dd = D.main && D.main.daily;
  if(!dd || !dd.time || !dd.time.length) return '';
  if(D.day >= dd.time.length) D.day = 0;
  /* parse at midday: the date string is a bare YYYY-MM-DD and midnight can
     land on the wrong side of a DST jump in some zones */
  const asDate = day => new Date(day + 'T12:00:00');
  const cells = dd.time.map((day, i) => {
    const wd = asDate(day).toLocaleDateString(locale(), {weekday:'narrow'});
    return `<button class="dcell${i === D.day ? ' on' : ''}${i === 0 ? ' today' : ''}" data-day="${i}">
      <span class="dw">${esc(wd)}</span><span class="dnum">${+day.slice(8,10)}</span></button>`;
  }).join('');
  const full = asDate(dd.time[D.day]).toLocaleDateString(locale(),
    {year:'numeric', month:'long', day:'numeric', weekday:'long'});
  return `<div class="d-days"><div class="dscroll">${cells}</div><div class="dfull">${esc(full)}</div></div>`;
}
function bindDayStrip(){
  $$('#d-body [data-day]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.day;
    if(i === D.day) return;
    D.day = i;
    paintDetail();
    const sel = $('#d-body .dcell.on');
    if(sel) sel.scrollIntoView({inline:'center', block:'nearest'});
  }));
}

/* ----- Plain-language summary -----
   One line that turns a screen of numbers into something you can act on.
   The judgement lives in summary.js so all three languages share it. */
function renderSummary(){
  const d = D.main, dd = d && d.daily, ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  /* the field, not just the object: a response that carried no probabilities
     used to reach .slice() and take the whole detail page down with it */
  if(!dd || !dd.time || !dd.time[D.day] || !ex || !ex.hourly
     || !Array.isArray(ex.hourly.time) || !Array.isArray(ex.hourly.precipitation_probability)) return '';
  const dayISO = dd.time[D.day];
  const {start, n} = sliceDay(ex.hourly.time, dayISO);
  if(start < 0) return '';
  const probs = ex.hourly.precipitation_probability.slice(start, start + n);
  /* on today, rain that already fell is not a decision to make */
  const nowAt = nowIndex(ex.hourly.time.slice(start, start + n), (d.current && d.current.time) || '');
  const m = M(D.loc.model || S.defaultModel);
  const mx = pick(dd, 'temperature_2m_max', m.id, true);
  /* the hourly strip's own verdict for each of these hours (rain icon or
     not), so the sentence and the icons follow one rule */
  let wet = null;
  const mh = d.hourly;
  if(mh && Array.isArray(mh.time)){
    const P = probByTime(ex.hourly.time, ex.hourly.precipitation_probability);
    const C = pick(mh, 'weather_code', m.id, true), R = pick(mh, 'precipitation', m.id, true);
    if(C){
      const at = {};
      mh.time.forEach((tm, i) => { at[tm] = i; });
      wet = ex.hourly.time.slice(start, start + n).map(tm => {
        const i = at[tm];
        return i === undefined ? false : isWetCode(shownCodeP(C[i], R ? R[i] : null, nz(P[tm]) ? P[tm] : null));
      });
    }
  }
  const from = nowAt >= 0 ? nowAt : 0;
  /* on today the hottest hour may already be behind us, so "high of" is the
     highest still to come, from the model's own hours */
  let tMax = mx && nz(mx[D.day]) ? mx[D.day] : null;
  if(from > 0 && mh && Array.isArray(mh.time)){
    const T = pick(mh, 'temperature_2m', m.id, true), hrs = ex.hourly.time.slice(start + from, start + n);
    if(Array.isArray(T)){
      const left = hrs.map(tm => T[mh.time.indexOf(tm)]).filter(nz);
      if(left.length) tMax = Math.max(...left);
    }
  }
  const sum = summarize({probs, wet, tMax, from});

  /* the hours it may rain, read off the clock: "15:00–17:00" (Bryan,
     2026-12-13: "Rain in the afternoon" could not say whether it had started) */
  const hrs = ex.hourly.time.slice(start, start + n);
  const hh = i => String(hrs[i] || '').slice(11, 16);
  const end = i => i + 1 < hrs.length ? hh(i + 1) : String(+hh(i).slice(0, 2) + 1).padStart(2, '0') + ':00';
  let txt;
  if(sum.kind === 'rain' || sum.kind === 'showers'){
    const sp = sum.spans.slice(0, 3).map(x => hh(x.from) + '–' + end(x.to));
    const pk = sum.peak > 0 ? Math.round(sum.peak) : null;
    txt = t(sum.kind === 'rain' ? 'sumRainH' : 'sumShowersH')(t('sumJoin')(sp), pk);
  }
  /* "all day" is only honest when the whole day was examined; on today the
     judgement starts at the current hour, so it says "the rest of today" */
  else if(sum.kind === 'hot')      txt = t(sum.rest ? 'sumHotRest' : 'sumHot')(fT(sum.tMax));
  else if(sum.kind === 'calm')     txt = t(sum.rest ? 'sumCalmRest' : 'sumCalm');
  else return '';
  /* which day the line is about, with that day's own weather icon, so a line
     under a selected Monday never reads as today's (Bryan, 2026-12-13) */
  const dt = new Date(dayISO + 'T12:00:00');
  const date = dt.toLocaleDateString(locale(), {month:'short', day:'numeric'});
  const lab = (D.day === 0 ? t('today') : dt.toLocaleDateString(locale(), {weekday:'short'})) + ' · ' + date;
  const dc = pick(dd, 'weather_code', m.id, true);
  const code = dc && nz(dc[D.day]) ? dc[D.day] : null;
  return `<div class="d-sum"><div class="d-sum-day">${code !== null ? `<span class="d-sum-ic">${icon(iconFor(code, 1), 22)}</span>` : ''}<span>${esc(lab)}</span></div>
    <p>${esc(txt)}</p></div>`;
}

/* ----- Card grid -----
   A number with no sense of scale is just a number: 1007 hPa means nothing
   without knowing where it sits, and "SE" means nothing without a dial. */
const card = (title, body) => `<div class="wcard"><h5>${title}</h5>${body}</div>`;

/* Bearing to a point on a circle: 0deg is north, which in SVG is straight up. */
const onRing = (deg, r, cx, cy) => {
  const t = (deg - 90) * Math.PI / 180;
  return [ (cx + r * Math.cos(t)), (cy + r * Math.sin(t)) ];
};

/* A dense ring of ticks, cardinals longer. Sparse ticks read as a clock face;
   the density is what makes it read as an instrument. */
function tickRing(from, to, step, rOuter, shortLen, longEvery, longLen){
  let out = '';
  for(let d = from; d <= to; d += step){
    const isLong = Math.round(d / step) % longEvery === 0;
    const len = isLong ? longLen : shortLen;
    const [x1, y1] = onRing(d, rOuter, 50, 50);
    const [x2, y2] = onRing(d, rOuter - len, 50, 50);
    out += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"
      stroke="rgba(255,255,255,${isLong ? '.5' : '.26'})" stroke-width="${isLong ? 1.5 : 1}" stroke-linecap="round"/>`;
  }
  return out;
}

function windCard(c, m){
  const g = k => pick(c, k, m.id, true);
  const sp = g('wind_speed_10m'), dir = g('wind_direction_10m'), gust = g('wind_gusts_10m');
  if(!nz(sp)) return '';
  const val = S.units.wind === 'ms' ? sp.toFixed(1) : String(Math.round(sp));

  let marks = '';
  if(nz(dir)){
    /* the dot sits where the wind comes FROM, the arrow shows where it goes —
       the pair is what makes the direction unambiguous */
    const [dx, dy] = onRing(dir, 33, 50, 50);
    const [ax, ay] = onRing(dir + 180, 33, 50, 50);
    marks = `<circle cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="3.2" fill="#fff"/>
      <g transform="translate(${ax.toFixed(1)} ${ay.toFixed(1)}) rotate(${(dir + 180).toFixed(1)})">
        <path d="M0 5 L-3.6 -2.5 L0 -1 L3.6 -2.5 Z" fill="#fff"/>
      </g>`;
  }
  const lab = (d, txt) => {
    const [x, y] = onRing(d, 23, 50, 50);
    return `<text x="${x.toFixed(1)}" y="${(y + 3).toFixed(1)}" fill="rgba(255,255,255,.72)"
      font-size="8.5" text-anchor="middle">${txt}</text>`;
  };
  return card(t('cWind'), `<div class="dial"><svg viewBox="0 0 100 100">
    ${tickRing(0, 355, 5, 40, 3.5, 6, 6)}
    ${lab(0,'N')}${lab(90,'E')}${lab(180,'S')}${lab(270,'W')}
    ${marks}
    <text x="50" y="50" fill="#fff" font-size="19" font-weight="600" text-anchor="middle">${val}</text>
    <text x="50" y="61" fill="rgba(255,255,255,.7)" font-size="8" text-anchor="middle">${uW()}</text>
    </svg></div><p class="cnote">${nz(gust) ? t('gust') + ' ' + fW(gust) : ''}${nz(dir) ? ' ' + compass(dir) : ''}</p>`);
}

/* Pressure sits on the same kind of ring rather than a car-style needle: the
   question is "where in the range is it", not "how fast is it going". */
function pressureCard(c, m){
  const v = pick(c, 'surface_pressure', m.id, true);
  if(!nz(v)) return '';
  const lo = 980, hi = 1040, SWEEP = 135;
  const frac = Math.max(0, Math.min(1, (v - lo) / (hi - lo)));
  const deg = -SWEEP + frac * SWEEP * 2;
  const [mx1, my1] = onRing(deg, 41, 50, 50);
  const [mx2, my2] = onRing(deg, 31, 50, 50);
  return card(t('cPress'), `<div class="dial"><svg viewBox="0 0 100 100">
    ${tickRing(-SWEEP, SWEEP, 5, 40, 3.5, 6, 6)}
    <line x1="${mx1.toFixed(1)}" y1="${my1.toFixed(1)}" x2="${mx2.toFixed(1)}" y2="${my2.toFixed(1)}"
      stroke="#fff" stroke-width="3.6" stroke-linecap="round"/>
    <text x="50" y="52" fill="#fff" font-size="17" font-weight="600" text-anchor="middle">${Math.round(v)}</text>
    <text x="50" y="63" fill="rgba(255,255,255,.7)" font-size="8" text-anchor="middle">hPa</text>
    <text x="16" y="92" fill="rgba(255,255,255,.55)" font-size="8">${t('pressLow')}</text>
    <text x="84" y="92" fill="rgba(255,255,255,.55)" font-size="8" text-anchor="end">${t('pressHigh')}</text>
    </svg></div>`);
}

function sunCard(dd, m, today){
  const sr = pick(dd, 'sunrise', m.id, true), ss = pick(dd, 'sunset', m.id, true);
  if(!sr || !ss || !sr[D.day] || !ss[D.day]) return '';
  const hm = t2 => t2.slice(11, 16);
  const mins = t2 => (+t2.slice(11, 13)) * 60 + (+t2.slice(14, 16));
  const a = mins(sr[D.day]), b = mins(ss[D.day]);
  let dot = '';
  if(today && D.main.current && D.main.current.time){
    const now = mins(D.main.current.time);
    const f = Math.max(0, Math.min(1, (now - a) / Math.max(1, b - a)));
    const x = 12 + f * 76, y = 54 - Math.sin(f * Math.PI) * 34;
    dot = `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#ffd76e"/>`;
  }
  return card(t('cSun'), `<div class="dial"><svg viewBox="0 0 100 66">
    <path d="M12 54 Q50 2 88 54" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="2" stroke-dasharray="3 3"/>
    <line x1="8" y1="54" x2="92" y2="54" stroke="rgba(255,255,255,.22)" stroke-width="1.4"/>${dot}
    <text x="12" y="64" fill="rgba(255,255,255,.75)" font-size="8.5">${hm(sr[D.day])}</text>
    <text x="88" y="64" fill="rgba(255,255,255,.75)" font-size="8.5" text-anchor="end">${hm(ss[D.day])}</text>
    </svg></div>`);
}

function uvCard(v){
  if(!nz(v)) return '';
  const lvl = v < 3 ? 'uvLow' : v < 6 ? 'uvMid' : v < 8 ? 'uvHigh' : v < 11 ? 'uvVeryHigh' : 'uvExtreme';
  const f = Math.max(0, Math.min(1, v / 12));
  return card(t('cUV'), `<div class="uvbox"><b>${Math.round(v)}</b><span>${t(lvl)}</span>
    <div class="uvbar"><i style="left:${(f * 100).toFixed(1)}%"></i></div></div>`);
}

function renderCardGrid(){
  const d = D.main; if(!d) return '';
  const m = M(D.loc.model || S.defaultModel);
  const c = d.current, dd = d.daily, today = D.day === 0;
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const eh = ex && ex.hourly ? ex.hourly : null;
  const k = (today && eh) ? nowIndex(eh.time, (c && c.time) || '') : -1;

  /* one value out of a series the reply may not carry: a missing series used
     to throw here and take the whole detail page down with it */
  const at = (arr, i) => (Array.isArray(arr) && nz(arr[i])) ? arr[i] : null;
  const exd = ex && ex.daily ? ex.daily : {};
  const uv = today
    ? (k >= 0 ? at(eh.uv_index, k) : null)
    : at(exd.uv_index_max, D.day);

  let cards = '';
  if(today && c){
    cards += windCard(c, m) + pressureCard(c, m);
  }
  cards += sunCard(dd, m, today) + uvCard(uv);
  if(today && c){
    const rh = pick(c, 'relative_humidity_2m', m.id, true), dp = pick(c, 'dew_point_2m', m.id, true);
    if(nz(rh)) cards += card(t('cHumid'),
      `<div class="cbig">${Math.round(rh)}%</div><p class="cnote">${nz(dp) ? t('dewPoint')(fT(dp)) : ''}</p>`);
    const vis = pick(c, 'visibility', m.id, true);
    if(nz(vis)){
      const km = vis / 1000;
      const q = km >= 10 ? 'visClear' : km >= 4 ? 'visOk' : 'visPoor';
      cards += card(t('cVis'), `<div class="cbig">${km >= 10 ? Math.round(km) : km.toFixed(1)} km</div><p class="cnote">${t(q)}</p>`);
    }
  }
  const ps = pick(dd, 'precipitation_sum', m.id, true);
  const prob = today
    ? (k >= 0 ? at(eh.precipitation_probability, k) : null)
    : at(exd.precipitation_probability_max, D.day);
  if(ps && nz(ps[D.day])) cards += card(t('cRain'),
    `<div class="cbig">${fR(ps[D.day])}</div><p class="cnote">${nz(prob) ? Math.round(prob) + '%' : ''}</p>`);

  return cards ? `<div class="wgrid">${cards}</div>` : '';
}

/* ----- Ten-day overview -----
   The date strip answers "which day"; this answers "what kind of week".
   Rows are tappable, so it is a second way into the same selection. */
/* The ten-day list answers the same question as the strip above it, one row
   per day instead of one per hour, so it shows whichever metric is selected —
   and carries no heading, because ten dated rows are not ambiguous. */
function renderTenDay(){
  const d = D.main, dd = d && d.daily, hh = d && d.hourly;
  if(!dd || !dd.time || !dd.time.length) return '';
  const m = M(D.loc.model || S.defaultModel);
  const g = k => pick(dd, k, m.id, true);
  const nameOf = (day, i) => i === 0 ? t('today')
    : new Date(day + 'T12:00:00').toLocaleDateString(locale(), {weekday:'short'});
  const rows = D.hvar === 'rain' ? tenDayRain(dd, hh, g, m, nameOf)
             : D.hvar === 'wind' ? tenDayWind(dd, hh, m, nameOf)
             : tenDayTemp(dd, hh, g, m, nameOf);
  return rows ? `<div class="glass tenday">${rows}</div>` : '';
}

function dayRow(i, name, inner){
  return `<button class="day${i === D.day ? ' on' : ''}" data-tenday="${i}">
    <span class="dn">${esc(name)}</span>${inner}</button>`;
}
/* hours of one day out of the ten-day hourly series */
function hoursOf(hh, day, arr){
  if(!hh || !hh.time || !arr) return null;
  const {start, n} = sliceDay(hh.time, day);
  if(start < 0) return null;
  const out = [];
  for(let k = 0; k < n; k++) out.push(nz(arr[start + k]) ? arr[start + k] : null);
  return out;
}

function tenDayTemp(dd, hh, g, m, nameOf){
  const mx = g('temperature_2m_max'), mn = g('temperature_2m_min');
  const cd = g('weather_code'), ps = g('precipitation_sum');
  /* the icon by the day's wettest hour (AMS) and the day's highest chance of
     rain, as the hourly strip does; the chance under it on a wet day */
  const H = hh ? pick(hh, 'precipitation', m.id, true) : null;
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const pp = ex && ex.daily && ex.daily.precipitation_probability_max;
  const dayCode = (day, i) => {
    const hrs = hoursOf(hh, day, H), wet = hrs ? hrs.filter(nz) : [];
    const p = pp && nz(pp[i]) ? pp[i] : null;
    return {code:shownCodeP(cd ? cd[i] : 3, wet.length ? Math.max.apply(null, wet) : null, p), p};
  };
  const all = [].concat(mx || [], mn || []).filter(nz);
  if(!all.length) return '';
  const lo = Math.min.apply(null, all), hi = Math.max.apply(null, all);
  /* Apple's layout: low, the bar on the week's track coloured by
     temperature, high; today's bar has a dot at the temperature now */
  const toC = S.units.temp === 'fahrenheit' ? (v => (v - 32) * 5 / 9) : null;
  const cur = D.main && D.main.current ? pick(D.main.current, 'temperature_2m', m.id, true) : null;
  const today = D.main && D.main.current && D.main.current.time ? String(D.main.current.time).slice(0, 10) : null;
  return dd.time.map((day, i) => {
    const a = mn ? mn[i] : null, b = mx ? mx[i] : null;
    const tb = tempBar(a, b, lo, hi, day === today && nz(cur) ? cur : null, toC);
    const dc = dayCode(day, i);
    return dayRow(i, nameOf(day, i),
      `<span class="di">${icon(wmo(dc.code).i, 28)}${isWetCode(dc.code) && dc.p !== null ? `<b class="dpc">${dc.p}%</b>` : ''}</span>
       <span class="dp">${ps && nz(ps[i]) && ps[i] > 0 ? fR(ps[i]) : ''}</span>
       <span class="dlo">${fT(a)}</span>
       <span class="bar">${tb ? `<i style="left:${tb.left}%;width:${tb.width}%;background:${tb.grad}"></i>`
         + (tb.dot !== null ? `<b class="bdot" style="left:${tb.dot}%"></b>` : '') : ''}</span>
       <span class="dhi">${fT(b)}</span>`);
  }).join('');
}

function tenDayRain(dd, hh, g, m, nameOf){
  const ps = g('precipitation_sum');
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const pp = ex && ex.daily && ex.daily.precipitation_probability_max;
  const H = hh ? pick(hh, 'precipitation', m.id, true) : null;
  /* one scale across all ten days, or a damp Friday would draw itself as
     heavily as a flooded Wednesday */
  let top = 0;
  const series = dd.time.map(day => {
    const a = hoursOf(hh, day, H);
    if(a) a.forEach(x => { if(nz(x) && x > top) top = x; });
    return a;
  });
  top = Math.max(top, 0.6);
  return dd.time.map((day, i) => dayRow(i, nameOf(day, i),
    `<span class="spark">${series[i] ? sparkBars(series[i], top) : ''}</span>
     <span class="dv">${ps && nz(ps[i]) && ps[i] > 0 ? rainOut(ps[i]) + ' ' + uR() : '—'}</span>
     <span class="dq">${pp && nz(pp[i]) ? DROP + pp[i] + '%' : ''}</span>`)).join('');
}

function tenDayWind(dd, hh, m, nameOf){
  const W2 = hh ? pick(hh, 'wind_speed_10m', m.id, true) : null;
  const G2 = hh ? pick(hh, 'wind_gusts_10m', m.id, true) : null;
  let lo = Infinity, hi = -Infinity;
  const series = dd.time.map(day => {
    const sp = hoursOf(hh, day, W2);
    if(!sp) return null;
    const gu = hoursOf(hh, day, G2) || sp.map(() => null);
    sp.concat(gu).forEach(x => { if(nz(x)){ if(x < lo) lo = x; if(x > hi) hi = x; } });
    return {sp, gu};
  });
  if(!isFinite(lo)) return '';
  return dd.time.map((day, i) => {
    const s = series[i];
    const vals = s ? s.sp.filter(nz) : [];
    const range = vals.length
      ? `${windShown(Math.min.apply(null, vals))} – ${windShown(Math.max.apply(null, vals))}`
      : '—';
    return dayRow(i, nameOf(day, i),
      `<span class="spark">${s ? sparkLine(s.sp, s.gu, lo, hi) : ''}</span>
       <span class="dv wide">${range} <em>${uW()}</em></span>`);
  }).join('');
}

const SPK_W = 96, SPK_H = 22;
function sparkBars(a, top){
  const step = SPK_W / a.length, bw = Math.max(1.5, step - 1.5);
  const bars = a.map((x, k) => {
    const wet = nz(x) && x > 0;
    const h = wet ? Math.max(2.5, x / top * SPK_H) : 2.5;
    return `<rect class="${wet ? 'wet' : 'dry'}" x="${(k * step).toFixed(1)}" y="${(SPK_H - h).toFixed(1)}"
      width="${bw.toFixed(1)}" height="${h.toFixed(1)}" rx="0.8"/>`;
  }).join('');
  return `<svg class="sbar" width="${SPK_W}" height="${SPK_H}" viewBox="0 0 ${SPK_W} ${SPK_H}">${bars}</svg>`;
}
function sparkLine(sp, gu, lo, hi){
  const n = sp.length;
  if(n < 2) return '';
  const x = k => (k / (n - 1) * SPK_W);
  const y = val => hi === lo ? SPK_H / 2
                 : SPK_H - 2 - (val - lo) / (hi - lo) * (SPK_H - 4);
  const pts = arr => arr.map((val, k) => nz(val) ? `${x(k).toFixed(1)},${y(val).toFixed(1)}` : null)
                        .filter(Boolean);
  const line = pts(sp), band = pts(gu);
  if(line.length < 2) return '';
  const shade = (band.length === line.length && gu.some((val, k) => nz(val) && nz(sp[k]) && val > sp[k] + 0.5))
    ? `<polygon class="wband" points="${band.concat(line.slice().reverse()).join(' ')}"/>` : '';
  return `<svg class="sline" width="${SPK_W}" height="${SPK_H}" viewBox="0 0 ${SPK_W} ${SPK_H}">
    ${shade}<polyline points="${line.join(' ')}"/></svg>`;
}

function bindTenDay(){
  $$('#d-body [data-tenday]').forEach(b => b.addEventListener('click', () => {
    const i = +b.dataset.tenday;
    if(i === D.day) return;
    D.day = i;
    paintDetail();
    /* the strip and the chart are above; jumping back makes the change visible */
    $('#detail').scrollTop = 0;
  }));
}

/* ----- Selected-day blocks ----- */
/* the heading every per-day block carries, so nothing on the page is ambiguous
   about which of the ten days it describes */
function dayLabel(){
  const dd = D.main && D.main.daily;
  if(!dd || !dd.time || !dd.time[D.day]) return '';
  return new Date(dd.time[D.day] + 'T12:00:00')
    .toLocaleDateString(locale(), {month:'long', day:'numeric', weekday:'short'});
}

/* ----- Conditions -----
   One card: which metric you are looking at, a switch for the other two, and
   the selected day's hours. Temperature is what most people want most of the
   time, so it leads; rain and wind are one tap away rather than a scroll. */
const HVARS = [
  ['temp', 'vTemp', '<path d="M14 14.8V5a2.5 2.5 0 0 0-5 0v9.8a5 5 0 1 0 5 0z"/>'],
  ['rain', 'vRain', '<path d="M12 3.2s5 5.6 5 8.8a5 5 0 0 1-10 0c0-3.2 5-8.8 5-8.8z"/>'],
  ['wind', 'vWind', '<path d="M3 8h10a2.6 2.6 0 1 0-2.6-2.6M3 12h14a2.6 2.6 0 1 1-2.6 2.6M3 16h8"/>']
];

/* Each metric is shown in the form that reads fastest, the way iOS does it:
   temperature as a glyph and a number, precipitation as intensity bars you can
   scan for the wet hours, wind as one continuous line carrying the day's shape.
   Copying the layout without copying that would miss the point. */
const HCOL_W = 62, HCOL_GAP = 6, RAIN_H = 46, WIND_H = 36;   /* must match index.html */
const DROP = '<svg class="hdrop" viewBox="0 0 24 24"><path d="M12 3.2s5 5.6 5 8.8a5 5 0 0 1-10 0c0-3.2 5-8.8 5-8.8z"/></svg>';
const xOf = k => k * (HCOL_W + HCOL_GAP) + HCOL_W / 2;

/* the hourly chance of rain (Best Match, D.ext) by time, and lined up with a
   list of times; null while it has not arrived */
function extProbs(){
  const ex = D.ext && D.ext !== 'fail' ? D.ext : null;
  return ex && ex.hourly ? probByTime(ex.hourly.time, ex.hourly.precipitation_probability) : null;
}
function probsFor(times){
  const P = extProbs();
  return P && Array.isArray(times) ? times.map(tm => nz(P[tm]) ? P[tm] : null) : null;
}

function renderHourStrip(){
  const d = D.main, m = M(D.loc.model || S.defaultModel);
  const hh = d && d.hourly, dd = d && d.daily;
  if(!hh || !hh.time || !dd || !dd.time || !dd.time[D.day]) return '';
  const {start, n} = sliceDay(hh.time, dd.time[D.day]);
  if(start < 0) return '';
  const nowAt = nowIndex(hh.time.slice(start, start + n), (d.current && d.current.time) || '');
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const P2 = {};
  if(ex && ex.hourly && ex.hourly.precipitation_probability)
    ex.hourly.time.forEach((tm, k) => { P2[tm] = ex.hourly.precipitation_probability[k]; });

  const v = D.hvar;
  const T2 = pick(hh,'temperature_2m',m.id,true);
  const R2 = pick(hh,'precipitation',m.id,true);
  const W2 = pick(hh,'wind_speed_10m',m.id,true);
  const G2 = pick(hh,'wind_gusts_10m',m.id,true);
  const Wd = pick(hh,'wind_direction_10m',m.id,true);
  const C2 = pick(hh,'weather_code',m.id,true), Dy = pick(hh,'is_day',m.id,true);
  const hourAt = k => k === nowAt ? t('now2') : hh.time[start + k].slice(11,16);
  const probAt = k => { const p = P2[hh.time[start + k]]; return nz(p) ? p : null; };
  const head = k => `<div class="hh">${hourAt(k)}</div>`;
  const cls = k => `hcol${k === nowAt ? ' nowcol' : ''}`;

  let cols = '', over = '', foot = '', sub;

  if(v === 'rain'){
    /* bars are read against each other, so one scale for the whole day — with a
       floor of 1 mm, or a drizzle would draw itself as a downpour */
    const mm = [];
    for(let k = 0; k < n; k++) mm.push(nz(R2 && R2[start + k]) ? R2[start + k] : 0);
    const top = Math.max(1, ...mm);
    for(let k = 0; k < n; k++){
      const h = mm[k] > 0 ? Math.max(4, Math.round(mm[k] / top * RAIN_H)) : 0;
      const p = probAt(k);
      cols += `<div class="${cls(k)}">${head(k)}
        <div class="hmm">${mm[k] > 0 ? rainOut(mm[k]) : ''}</div>
        <div class="hbar"><i style="height:${h}px"></i></div>
        <div class="hp">${p === null ? '' : DROP + p + '%'}</div></div>`;
    }
    sub = `${t('sInten')} (${uR()}) · ${t('sChance')}`;
    /* two quantities from two sources in one card: the bars are the selected
       model's, the percentages cannot be, and saying so here means it does not
       depend on the rain-chance chart further down being visible */
    foot = `<p class="note" style="margin:9px 0 0">${t('srcRain')}</p>`;

  } else if(v === 'wind'){
    const sp = [], gu = [];
    for(let k = 0; k < n; k++){
      sp.push(nz(W2 && W2[start + k]) ? W2[start + k] : null);
      gu.push(nz(G2 && G2[start + k]) ? G2[start + k] : null);
    }
    for(let k = 0; k < n; k++){
      /* the arrow points where the wind is going: a bearing is reported as the
         direction it blows FROM, so the glyph is turned the other way round */
      const dir = Wd && nz(Wd[start + k]) ? (Wd[start + k] + 180) % 360 : null;
      const turn = dir === null ? 'style="opacity:.35"' : `style="transform:rotate(${dir.toFixed(0)}deg)"`;
      cols += `<div class="${cls(k)}">${head(k)}
        <div class="harrowbox"><svg class="harrow" viewBox="0 0 24 24" ${turn}><path d="M12 19V6M12 6l-5 5M12 6l5 5"/></svg></div>
        <div class="ht">${nz(sp[k]) ? windShown(sp[k]) : '—'}</div>
        <div class="hu">${uW()}</div></div>`;
    }
    over = windLine(sp, gu, n, nowAt);
    sub = `${t('vWind')} (${uW()}) · ${t('gust')}`;

  } else {
    for(let k = 0; k < n; k++){
      const i = start + k, p = probAt(k);
      const code = C2 ? shownCodeP(C2[i], R2 ? R2[i] : null, p) : 3;
      cols += `<div class="${cls(k)}">${head(k)}
        <div class="hi">${icon(iconFor(code, Dy ? Dy[i] : 1), 30)}</div>
        <div class="hpc">${isWetCode(code) && p !== null ? p + '%' : ''}</div>
        <div class="ht">${fT(T2 ? T2[i] : null)}</div></div>`;
    }
    sub = `${t('vTemp')} (${uT()})`;
  }

  const sw2 = HVARS.map(([id, key, path]) =>
    `<button class="hsw${id === v ? ' on' : ''}" data-hvar="${id}" aria-label="${t(key)}" title="${t(key)}">
      <svg viewBox="0 0 24 24">${path}</svg></button>`).join('');
  const w = n * HCOL_W + (n - 1) * HCOL_GAP;

  return `<div class="glass cond">
    <div class="cond-hd">
      <div><h4 style="margin:0">${t('condT')}</h4>
        <p class="cond-sub">${esc(sub)}</p></div>
      <div class="hswrow">${sw2}</div>
    </div>
    <div class="hstrip ${v}"><div class="hrow" style="width:${w}px">${cols}${over}</div></div>${foot}</div>`;
}

/* One line across the whole day rather than a number per column: the shape is
   the information. Dashed behind the current hour, solid ahead of it, with the
   gust band shaded above so a calm average with violent gusts cannot hide. */
function windLine(sp, gu, n, nowAt){
  const seen = sp.concat(gu).filter(nz);
  if(seen.length < 2) return '';
  const lo = Math.min(...seen), hi = Math.max(...seen);
  const y = val => hi === lo ? WIND_H / 2
                 : WIND_H - 4 - (val - lo) / (hi - lo) * (WIND_H - 8);
  const at = (arr, k) => nz(arr[k]) ? `${xOf(k).toFixed(1)},${y(arr[k]).toFixed(1)}` : null;
  const run = (arr, from, to) => { const p = []; for(let k = from; k <= to; k++){ const q = at(arr, k); if(q) p.push(q); } return p; };

  const cut = (nowAt >= 0 && nowAt < n) ? nowAt : 0;
  const past = run(sp, 0, cut), future = run(sp, cut, n - 1);
  const gust = run(gu, 0, n - 1), speed = run(sp, 0, n - 1);

  let band = '';
  if(gust.length > 1 && speed.length === gust.length && gu.some((g, k) => nz(g) && nz(sp[k]) && g > sp[k] + 0.5))
    band = `<polygon class="wband" points="${gust.concat(speed.slice().reverse()).join(' ')}"/>`;

  const dot = (nowAt >= 0 && nz(sp[nowAt]))
    ? `<circle class="wdot" cx="${xOf(nowAt).toFixed(1)}" cy="${y(sp[nowAt]).toFixed(1)}" r="3.4"/>` : '';
  const w = n * HCOL_W + (n - 1) * HCOL_GAP;

  return `<svg class="hline" width="${w}" height="${WIND_H}" viewBox="0 0 ${w} ${WIND_H}">
    ${band}
    ${past.length > 1 ? `<polyline class="wpast" points="${past.join(' ')}"/>` : ''}
    ${future.length > 1 ? `<polyline class="wnow" points="${future.join(' ')}"/>` : ''}
    ${dot}</svg>`;
}

function bindHourStrip(){
  $$('#d-body [data-hvar]').forEach(b => b.addEventListener('click', () => {
    if(D.hvar === b.dataset.hvar) return;
    D.hvar = b.dataset.hvar;
    paintDetail();
  }));
}

/* Observations belong to today and only today. Showing this minute's pressure
   under a heading that says 3 October would be exactly the kind of ambiguity
   this rebuild exists to remove, so other days get that day's aggregates and
   the rows with no daily equivalent are dropped rather than filled with —. */
function renderCells(){
  const d = D.main; if(!d) return '';
  const m = M(D.loc.model || S.defaultModel);
  const g = (o,k) => pick(o, k, m.id, true);
  const dd = d.daily, i = D.day, today = i === 0;
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const pp = ex && ex.daily ? ex.daily.precipitation_probability_max : null;
  const uv = ex && ex.daily ? ex.daily.uv_index_max : null;
  const sr = g(dd,'sunrise'), ss = g(dd,'sunset');
  const at = (arr, f) => (arr && nz(arr[i])) ? f(arr[i]) : null;
  /* rain chance and UV always come from Best Match, but this card is headed
     with the chosen model's name — so those two cells say their own source */
  const bm = m.id === 'best_match' ? '' : ' <i class="src">Best Match</i>';
  const rows = [];
  if(today){
    const c = d.current;
    const dir = g(c,'wind_direction_10m');
    rows.push([t('humid'), nz(g(c,'relative_humidity_2m')) ? Math.round(g(c,'relative_humidity_2m')) + '%' : null]);
    rows.push([nz(dir) ? `${t('wind')} · ${t('dir')} ${compass(dir)}` : t('wind'),
               nz(g(c,'wind_speed_10m')) ? fW(g(c,'wind_speed_10m')) : null]);
    rows.push([t('gust'), nz(g(c,'wind_gusts_10m')) ? fW(g(c,'wind_gusts_10m')) : null]);
    rows.push([t('rainToday'), at(g(dd,'precipitation_sum'), fR)]);
    rows.push([t('press'), nz(g(c,'surface_pressure')) ? Math.round(g(c,'surface_pressure')) + ' hPa' : null]);
  } else {
    rows.push([t('tMax'), at(g(dd,'temperature_2m_max'), fT)]);
    rows.push([t('tMin'), at(g(dd,'temperature_2m_min'), fT)]);
    rows.push([t('windMax'), at(g(dd,'wind_speed_10m_max'), fW)]);
    rows.push([t('gust'), at(g(dd,'wind_gusts_10m_max'), fW)]);
    rows.push([t('rainSum'), at(g(dd,'precipitation_sum'), fR)]);
  }
  /* These two used to read the DAILY MAXIMUM while sitting under a heading
     that says "right now". At 21:00 on a clear evening the card announced a
     100% rain chance and a UV of 9 — both were today's peaks, from hours ago.
     Today now reads the current hour; other days keep the daily figure and
     say plainly that it is a maximum. */
  if(today){
    const eh = ex && ex.hourly ? ex.hourly : null;
    const k = eh ? nowIndex(eh.time, (d.current && d.current.time) || '') : -1;
    const hourly = (arr, f) => (k >= 0 && arr && nz(arr[k])) ? f(arr[k]) : null;
    rows.push([t('rainChance') + bm, hourly(eh && eh.precipitation_probability, v => Math.round(v) + '%')]);
    rows.push([t('uv') + bm, hourly(eh && eh.uv_index, v => String(Math.round(v)))]);
  } else {
    rows.push([t('rainChanceMax') + bm, at(pp, v => Math.round(v) + '%')]);
    rows.push([t('uvMax') + bm, at(uv, v => String(Math.round(v)))]);
  }
  rows.push([t('sunrise'), (sr && sr[i]) ? sr[i].slice(11,16) : null]);
  rows.push([t('sunset'), (ss && ss[i]) ? ss[i].slice(11,16) : null]);
  const cells = rows.filter(r => r[1] !== null && r[1] !== undefined)
    .map(r => `<div class="cell"><small>${r[0]}</small><b>${r[1]}</b></div>`).join('');
  if(!cells) return '';
  const head = today
    ? `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>${t('now')}`
    : esc(dayLabel());
  return `<div class="glass"><h4>${head}<span class="r">${m.short}</span></h4>
    <div class="grid2">${cells}</div></div>`;
}

/* ----- The detail page -----
   One linear read from top to bottom, every block describing the day selected
   in the strip. There are no tabs: the old three-way split was the reason the
   same weather lived in three places (spec §4.1).

   The order below is the DEFAULT, not the law. Everyday use is "what are the
   next few hours" and then "what about the rest of the week", so the hourly
   strip and the ten-day list — the same question at two scales — lead, and the
   multi-model comparison you open to interrogate them sits underneath. Which
   is right for most people and wrong for some: spraying wants wind at the top,
   harvesting wants accumulated rain. So this registry is what a saved layout
   is resolved against, and adding a row here is all a new section needs to
   reach people who already rearranged their page. */
/* ----- MetMalaysia's own forecast (metlogic.js) -----
   The official seven days for the plot's district, to read beside the
   models. Malaysia only: a plot elsewhere, or one whose place is not known
   yet, gets no card. Kept for three hours per plot; MetMalaysia issues it
   once or twice a day. */
const OFF_TTL = 3 * 3600 * 1000;
const offCache = {};
const myToday = () => new Date(Date.now() + 8 * 3600 * 1000).toISOString().slice(0, 10);

async function fetchJson(url, ms){
  const ac = new AbortController(), tm = setTimeout(() => ac.abort(), ms);
  try{
    const r = await fetch(url, {signal:ac.signal});
    if(!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  }finally{ clearTimeout(tm); }
}

/* the plot's district, looked up now if it never was (the storm alerts look
   up only the plots they watch) */
const GEO_RETRY_OPEN_MS = 60 * 1000;
async function geoFor(l){
  /* the storm alerts wait six hours before retrying a failed lookup, which
     runs unasked; here someone is looking at the page, so a minute */
  const stale = l.geo && l.geo.fail && l.geo.lat === l.lat && l.geo.lon === l.lon
    && Date.now() - (l.geo.at || 0) > GEO_RETRY_OPEN_MS;
  if(!needsGeo(l) && !stale) return l.geo;
  let j = null;
  try{ j = await fetchJson(`${GEO_REV}?format=jsonv2&zoom=10&accept-language=ms&lat=${l.lat}&lon=${l.lon}`, 12000); }catch(e){}
  l.geo = geoFrom(j, l);
  save();
  /* a plot the storm alerts watch: the server is waiting for its district */
  if(l.storm && !l.geo.fail){ paintStormPlots(); resyncReminders(); }
  return l.geo;
}

/* what can be shown before anything is fetched: a forecast still fresh, or
   the knowledge that the plot is outside Malaysia (no card, not a spinner) */
function offNow(l){
  const hit = offCache[l.id];
  if(hit && hit.key === l.lat + ',' + l.lon && Date.now() - hit.at < OFF_TTL) return hit.v;
  return (l.geo && l.geo.none && l.geo.lat === l.lat && l.geo.lon === l.lon) ? 'none' : null;
}

/* → {place, state, days} | 'none' (not in Malaysia) | 'fail'. Opening a
   page loads it more than once in quick succession; those share one lookup. */
const offBusy = {};
function getOfficial(l){
  const key = l.lat + ',' + l.lon, hit = offCache[l.id];
  if(hit && hit.key === key && Date.now() - hit.at < OFF_TTL) return Promise.resolve(hit.v);
  const run = offBusy[l.id];
  if(run && run.key === key) return run.p;
  const p = loadOfficial(l, key).finally(() => { if(offBusy[l.id] && offBusy[l.id].p === p) delete offBusy[l.id]; });
  offBusy[l.id] = {key, p};
  return p;
}
async function loadOfficial(l, key){
  try{
    const g = await geoFor(l);
    if(g.none) return 'none';
    if(g.fail) return 'fail';
    const places = metPlaces(g);
    if(!places.length) return 'none';
    for(const pl of places){
      const days = metDays(await fetchJson(metUrl(pl.name), 15000), pl.type, myToday());
      if(days.length){
        const v = {place:pl.name, state:pl.type !== 'Ds', days};
        offCache[l.id] = {key, at:Date.now(), v};
        return v;
      }
    }
    return 'fail';
  }catch(e){ return 'fail'; }
}

const OFF_ICON = {none:'part', cloud:'cloud', rain:'rain', storm:'storm'};
const offT = v => nz(v) ? fT(S.units.temp === 'fahrenheit' ? v * 9 / 5 + 32 : v) : '—';
/* The card alone is redrawn when its data lands: repainting the whole page
   would throw the hour strip back to "now" under a finger. */
function paintOfficial(){
  const el = $('#d-official');
  if(el) el.innerHTML = officialCard(); else paintDetail();
}
const renderOfficial = () => `<div id="d-official">${officialCard()}</div>`;
function officialCard(){
  const o = D.off;
  if(o === 'none') return '';
  const head = `<h4>${t('ofTitle')}${o && o.place ? `<span class="r">${esc(o.place)}</span>` : ''}</h4>`;
  if(!o) return `<div class="glass">${head}<p class="note" style="margin:0">${t('ofLoading')}</p></div>`;
  if(o === 'fail') return `<div class="glass">${head}<p class="note" style="margin:0">${t('ofFail')}</p></div>`;
  const today = myToday();
  /* read before midnight, looked at after: yesterday is no longer a forecast */
  const days = o.days.filter(d => d.date >= today);
  if(!days.length) return `<div class="glass">${head}<p class="note" style="margin:0">${t('ofFail')}</p></div>`;
  const rows = days.map(d => {
    const dt = new Date(d.date + 'T12:00:00');
    const name = d.date === today ? t('today') : dt.toLocaleDateString(locale(), {weekday:'short'});
    const when = metWhen(d.when, S.lang);
    /* the three parts of the day as icons; the words are in the line above,
       and each icon names its phrase for a long press or a screen reader */
    const part = (lbl, ph) => `<span title="${esc(metPhrase(ph, S.lang))}" aria-label="${esc(t(lbl) + ' ' + metPhrase(ph, S.lang))}"><b>${t(lbl)}</b>${icon(OFF_ICON[metKind(ph)], 20)}</span>`;
    return `<div class="of-day">
      <span class="of-dn">${esc(name)}<small>${dt.getDate()}</small></span>
      <span class="of-ic">${icon(OFF_ICON[metKind(d.sum)], 30)}</span>
      <span class="of-tx"><span class="of-sum">${esc(metPhrase(d.sum, S.lang))}${when && metKind(d.sum) !== 'none' ? ` <small>· ${esc(when)}</small>` : ''}</span>
        <span class="of-parts">${part('ofAm', d.am)}${part('ofPm', d.pm)}${part('ofNight', d.night)}</span></span>
      <span class="dt"><i>${offT(d.min)}</i>${offT(d.max)}</span></div>`;
  }).join('');
  return `<div class="glass official">${head}${rows}
    <p class="note" style="margin-bottom:0">${o.state ? t('ofState') + ' ' : ''}${t('ofNote')}</p></div>`;
}

/* ----- Sharing the forecast as a picture (sharelogic.js) -----
   One tap turns the page into a PNG for WhatsApp: today and tomorrow in
   two-hour blocks across the working day, the next five days, and
   MetMalaysia's own line when it has arrived. Drawn from what is already on
   the page, so it never fetches and always matches what was looked at. */
const SH_W = 540, SH_PAD = 26, SH_FROM = 6, SH_TO = 20, SH_STEP = 2;
const SH_FONT = '-apple-system, BlinkMacSystemFont, "PingFang SC", "Noto Sans SC", "Segoe UI", Roboto, sans-serif';

function svgImage(svg){
  return new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = rej;
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  });
}

/* what goes on the picture, or null while the page has no forecast */
function shareData(){
  const d = D.main;
  if(!d || !d.daily || !d.hourly || !d.daily.time || d.daily.time.length < 2) return null;
  const m = M(D.loc.model || S.defaultModel), g = (o, k) => pick(o, k, m.id, true);
  const ext = D.ext && D.ext !== 'fail' ? D.ext : null;
  const h = {time:d.hourly.time, temp:g(d.hourly, 'temperature_2m'), rain:g(d.hourly, 'precipitation'),
    code:shownCodesP(g(d.hourly, 'weather_code'), g(d.hourly, 'precipitation'), probsFor(d.hourly.time)), isDay:g(d.hourly, 'is_day'),
    prob:ext && ext.hourly ? probByTime(ext.hourly.time, ext.hourly.precipitation_probability) : null};
  const dd = d.daily, day = dd.time;
  const daily = {time:day, code:g(dd, 'weather_code'), min:g(dd, 'temperature_2m_min'), max:g(dd, 'temperature_2m_max'),
    rain:g(dd, 'precipitation_sum'), prob:ext && ext.daily ? ext.daily.precipitation_probability_max : null};
  const off = D.off && typeof D.off === 'object' ? D.off : null;
  return {
    name:D.loc.name, region:regionOf(D.loc), model:m.short, at:d._at || Date.now(),
    days:[{date:day[0], label:t('shToday'), blocks:shareStrip(h, day[0], SH_FROM, SH_TO, SH_STEP)},
          {date:day[1], label:t('shTomorrow'), blocks:shareStrip(h, day[1], SH_FROM, SH_TO, SH_STEP)}],
    next:shareDays(daily, 2, 5),
    met:off ? {place:off.place, days:off.days.filter(x => x.date === day[0] || x.date === day[1])} : null
  };
}

/* lines of `text` that fit `w` at the context's current font */
function wrapLines(ctx, text, w){
  const out = []; let line = '';
  /* Chinese has no spaces, so it breaks between characters; other
     scripts between words */
  const parts = /[㐀-鿿]/.test(text) ? Array.from(text) : text.split(/(\s+)/);
  parts.forEach(ch => {
    const next = line + ch;
    if(line && ctx.measureText(next).width > w){ out.push(line.trimEnd()); line = ch.trimStart(); }
    else line = next;
  });
  if(line.trim()) out.push(line.trim());
  return out;
}

async function drawShare(data){
  const kinds = new Set();
  const kindOf = (code, isDay) => code === null ? 'cloud' : iconFor(code, isDay);
  data.days.forEach(x => x.blocks.forEach(b => kinds.add(kindOf(b.code, b.isDay))));
  data.next.forEach(x => kinds.add(kindOf(x.code, 1)));
  const imgs = {};
  await Promise.all([...kinds].map(k => svgImage(icon(k, 64)).then(im => { imgs[k] = im; }).catch(() => {})));

  const W = SH_W, P = SH_PAD, colW = (W - P * 2) / Math.max(1, (SH_TO - SH_FROM) / SH_STEP);
  const metLines = [];
  const scratch = document.createElement('canvas').getContext('2d');
  scratch.font = `500 14px ${SH_FONT}`;
  if(data.met) data.met.days.forEach((x, i) => {
    const when = metWhen(x.when, S.lang);
    const txt = `${i === 0 ? t('shToday') : t('shTomorrow')}${S.lang === 'zh' ? '：' : ': '}${metPhrase(x.sum, S.lang)}${when && metKind(x.sum) !== 'none' ? ' · ' + when : ''}`;
    wrapLines(scratch, txt, W - P * 2 - 24).forEach(l => metLines.push(l));
  });
  const H = 112 + data.days.length * 168 + 40 + data.next.length * 46 + (metLines.length ? 46 + metLines.length * 21 : 0) + 64;

  const cv = document.createElement('canvas'), sc = 2;
  cv.width = W * sc; cv.height = H * sc;
  const c = cv.getContext('2d');
  c.scale(sc, sc);
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#24407e'); bg.addColorStop(1, '#0d1634');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  const text = (str, x, y, size, color, weight, align) => {
    c.font = `${weight || 500} ${size}px ${SH_FONT}`; c.fillStyle = color || '#fff';
    c.textAlign = align || 'left'; c.textBaseline = 'alphabetic'; c.fillText(str, x, y);
  };
  const fit = (str, w) => { let s2 = str; while(s2.length > 1 && c.measureText(s2).width > w) s2 = s2.slice(0, -2) + '…'; return s2; };
  const card = (y, h) => {
    c.fillStyle = 'rgba(255,255,255,.08)';
    c.beginPath(); if(c.roundRect) c.roundRect(P - 10, y, W - P * 2 + 20, h, 16); else c.rect(P - 10, y, W - P * 2 + 20, h); c.fill();
  };
  const dim = 'rgba(255,255,255,.66)', blue = '#9fd4ff';
  const pad2 = n => String(n).padStart(2, '0');
  const dayName = (iso, opts) => new Date(iso + 'T12:00:00').toLocaleDateString(locale(), opts);

  /* heading */
  c.font = `700 28px ${SH_FONT}`;
  text(fit(data.name, W - P * 2), P, 50, 28, '#fff', 700);
  c.font = `500 14px ${SH_FONT}`;
  const at = new Date(data.at);
  text(fit(`${data.region} · ${data.model} · ${t('shMade')} ${at.toLocaleDateString(locale(), {month:'short', day:'numeric'})} ${pad2(at.getHours())}:${pad2(at.getMinutes())}`, W - P * 2),
    P, 76, 14, dim);
  let y = 104;

  /* today and tomorrow in two-hour blocks */
  data.days.forEach(day => {
    text(`${day.label} · ${dayName(day.date, {month:'short', day:'numeric', weekday:'short'})}`, P, y + 14, 16, '#fff', 700);
    y += 26;
    card(y, 130);
    day.blocks.forEach((b, i) => {
      const cx = P + colW * i + colW / 2;
      text(`${pad2(b.hour)}:00`, cx, y + 22, 13, dim, 600, 'center');
      const im = imgs[kindOf(b.code, b.isDay)];
      if(im) c.drawImage(im, cx - 18, y + 28, 36, 36);
      text(fT(b.temp), cx, y + 84, 15, '#fff', 600, 'center');
      text(b.rain !== null && b.rain >= 0.05 ? fR(b.rain).replace(/\s.*/, '') : '—', cx, y + 104, 13, b.rain >= 0.05 ? blue : dim, 600, 'center');
      text(b.prob !== null ? b.prob + '%' : '', cx, y + 121, 12, dim, 500, 'center');
    });
    y += 142;
  });
  text(`${t('shRain')} (${uR()}) · ${t('shChance')} (%)`, W - P, y - 2, 11.5, dim, 500, 'right');

  /* the next days */
  text(t('shNext'), P, y + 24, 16, '#fff', 700);
  y += 36;
  card(y - 4, data.next.length * 46 + 4);
  data.next.forEach((x, i) => {
    const ry = y + i * 46;
    text(dayName(x.date, {weekday:'short', month:'short', day:'numeric'}), P + 4, ry + 28, 15, '#fff', 600);
    const im = imgs[kindOf(x.code, 1)];
    if(im) c.drawImage(im, P + 170, ry + 6, 32, 32);
    text(x.rain !== null && x.rain >= 0.05 ? fR(x.rain) : '—', P + 300, ry + 28, 14, x.rain >= 0.05 ? blue : dim, 600, 'right');
    text(x.prob !== null ? x.prob + '%' : '', P + 352, ry + 28, 13, dim, 500, 'right');
    text(`${fT(x.min)} / ${fT(x.max)}`, W - P - 4, ry + 28, 15, '#fff', 600, 'right');
  });
  y += data.next.length * 46 + 8;

  /* MetMalaysia's own words */
  if(metLines.length){
    text(`${t('shMet')} · ${data.met.place}`, P, y + 26, 15, '#ffd76e', 700);
    y += 36;
    metLines.forEach((l, i) => text(l, P, y + 16 + i * 21, 14, '#fff', 500));
    y += metLines.length * 21 + 10;
  }

  /* where it came from */
  text(`${t('shFoot')} ${t('app')}`, P, y + 30, 12, dim, 500);
  /* the height above is an upper bound; cut the picture to what was drawn */
  const used = Math.min(H, Math.ceil(y + 50));
  if(used >= H) return cv;
  const out = document.createElement('canvas');
  out.width = cv.width; out.height = used * sc;
  out.getContext('2d').drawImage(cv, 0, 0);
  return out;
}

let shareBusy = false;
async function shareDetail(){
  if(shareBusy) return;
  const data = shareData();
  if(!data){ toast(t('shWait')); return; }
  shareBusy = true;
  try{
    const cv = await drawShare(data);
    const blob = await new Promise((res, rej) => cv.toBlob(b => b ? res(b) : rej(new Error('no image')), 'image/png'));
    const file = new File([blob], shareFileName(data.name, data.days[0].date), {type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[file]})){
      try{ await navigator.share({files:[file], title:data.name}); }
      catch(e){ if(e && e.name !== 'AbortError') throw e; }
    } else {
      /* no share sheet (most desktops): save the picture instead */
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = file.name;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
      toast(t('shSaved'));
    }
  }catch(e){ toast(t('shFail')); }
  finally{ shareBusy = false; }
}
$('#d-share').addEventListener('click', shareDetail);

/* ----- Next hour, from the radar (forecastlogic.js) -----
   The rain at this place every ten minutes: the newest radar frame, then
   that rain carried forward along its motion, as on the map's 1-hour view.
   Only inside the MetMalaysia radar, and only on today. */
function loadNextHour(loc, current){
  const px = fcLatLonPx(loc.lat, loc.lon, OVL_LAT0, OVL_LON0, OVL_PX_LAT, OVL_PX_LON, OVL_MAP_W, OVL_MAP_H);
  if(!px){ D.nh = 'out'; return; }
  if(!(D.nh && typeof D.nh === 'object')) D.nh = 'loading';
  radarNowcast().then(nc => {
    if(!current()) return;
    const steps = radarSteps(loc, nc);
    D.nh = {steps, sum:fcNextHourSummary(steps, Date.now()), tNewest:nc.tNewest, at:Date.now()};
    paintHead();
    if(D.main) paintDetail();
  }).catch(() => {
    if(!current() || (D.nh && typeof D.nh === 'object')) return;
    D.nh = 'fail'; if(D.main) paintDetail();
  });
}
/* The place's rain every ten minutes, read within the radar range set in
   Settings (S.radarKm), at the place's exact spot in its pixel. */
const RADAR_KM_MAX = 10;
function radarSteps(loc, nc){
  const fx = (loc.lon - OVL_LON0) * OVL_PX_LON, fy = (OVL_LAT0 - loc.lat) * OVL_PX_LAT;
  const kmX = 111.32 * Math.cos(loc.lat * Math.PI / 180) / OVL_PX_LON, kmY = 110.57 / OVL_PX_LAT;
  return fcNowcastTimes(nc.tNewest, Date.now()).map(st => {
    const v = fcPointRainKm(nc.newest, OVL_MAP_W, OVL_MAP_H, nc.field, fx, fy, st.k * 10, S.radarKm, kmX, kmY);
    return {ms:st.ms, k:st.k, mm:v === null ? null : FC_RADAR_MM[v]};
  });
}
/* ----- What the sky is doing now: radar over the model -----
   The model's "now" is an hourly forecast: it can say Drizzle under a clear
   radar (Bryan, 2026-12-13, Manchis, hot and sunny). So inside the radar,
   the header, the card and the moving sky follow the radar's rain level now,
   the same one the next-hour card names. Radar sees no rain: a wet forecast
   code becomes the sky's cloud cover instead (Best Match, Open-Meteo).
   Radar sees rain: rain at its level, or the model's thunderstorm.
   Outside the radar, or when it has not loaded, the model stays. The radar
   can miss the lightest drizzle, and its newest image is up to about twenty
   to thirty minutes old, carried forward along its motion. */
function radarLevelNow(steps){
  const now = Date.now(), ev = fcNextHourEvents(fcWindowSteps(steps, now, 60), now);
  return ev ? ev.now : null;
}
/* The words for the sky now. Where the radar sees rain, its level's own
   name, the one the next-hour card uses, so the header and that card never
   name the same rain twice (Bryan, 2026-12-13: 大雨 above, 暴雨 below; the
   weather codes stop at heavy rain, the radar goes up to extreme).
   A thunderstorm keeps its name. */
function condWord(code, lv){
  if(lv > 0 && !(code >= 95)){
    const x = t('nhLv')[Math.min(4, lv)];
    if(x) return x.charAt(0).toUpperCase() + x.slice(1);
  }
  return wmo(code)[S.lang];
}
function radarCode(code, lv, cc){
  if(lv === null || lv === undefined || typeof code !== 'number') return code;
  if(lv > 0) return code >= 95 ? code : [61, 61, 63, 65, 65][Math.min(4, lv)];
  if(!isWetCode(code)) return code;
  if(!nz(cc)) return 3;
  return cc >= 85 ? 3 : cc >= 50 ? 2 : cc >= 20 ? 1 : 0;
}
/* the radar's level now at a saved place, for its card; null outside the
   radar or with no fresh radar */
function radarLevelFor(l){
  if(!NC || Date.now() - NC.at > 15 * 60000) return null;
  const px = fcLatLonPx(l.lat, l.lon, OVL_LAT0, OVL_LON0, OVL_PX_LAT, OVL_PX_LON, OVL_MAP_W, OVL_MAP_H);
  return px ? radarLevelNow(radarSteps(l, NC)) : null;
}
/* The radar range changed in Settings: the cards and the open place page
   read the radar again at the new range, from the radar already loaded. */
function radarRangeChanged(){
  S.locations.forEach(l => updateCard(l.id));
  if(!D.loc || !NC || !(D.nh && typeof D.nh === 'object')) return;
  const steps = radarSteps(D.loc, NC);
  D.nh = {steps, sum:fcNextHourSummary(steps, Date.now()), tNewest:NC.tNewest, at:Date.now()};
  paintHead();
  if(D.main) paintDetail();
}
/* The title says the whole hour in one line: when rain starts, what it
   turns into and when it stops, so the chart is there to look at, not to
   decode. */
function nhTitleText(steps){
  const ev = fcNextHourEvents(steps, Date.now());
  if(!ev) return t('nhFail');
  const lv = i => t('nhLv')[i];
  /* the window is named by the clock, so "the next hour" is never a guess */
  const a = hhmm(steps[0].ms), b = hhmm(steps[steps.length - 1].ms);
  const cap = x => x.charAt(0).toUpperCase() + x.slice(1);
  if(!ev.events.length) return cap(ev.now ? t('nhAllWin')(lv(ev.now), a, b) : t('nhDryWin')(a, b));
  const parts = [];
  let first = true;
  if(ev.now){ parts.push(t('nhNowIs')(lv(ev.now))); first = false; }
  ev.events.forEach(e => {
    const h = hhmm(e.ms);
    if(!e.level) parts.push(t('nhStopAt')(h));
    else if(first) parts.push(t('nhStartAt')(h, lv(e.level)));
    else parts.push(t('nhTurnAt')(h, lv(e.level)));
    first = false;
  });
  /* still raining at the end of the hour, and nothing changes after the
     last event named: say so, or a start alone reads as a short shower */
  const last = ev.events[ev.events.length - 1];
  if(last.level && steps.filter(st => st.ms >= last.ms && typeof st.mm === 'number').every(st => fcRainLevel(st.mm) === last.level))
    parts.push(t('nhStill')(b));
  const txt = parts.join(t('nhJoin'));
  return txt.charAt(0).toUpperCase() + txt.slice(1);
}

/* Next-hour chart, the way Apple Weather draws it: one smooth blue curve,
   its height the rain rate, with the light, moderate and heavy lines behind
   it, a tick every ten minutes and Now marked. The source note sits behind
   the info button so it does not squeeze the chart. */
const NH_W = 300, NH_H = 84;
/* the forecast's chance of rain for the hour we are in, from the same Best
   Match numbers the hour strip shows under Now */
const NH_HIGH = 50;
function nhModelChance(){
  const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
  const cur = D.main && D.main.current && D.main.current.time;
  if(!ex || !ex.hourly || !ex.hourly.precipitation_probability || !cur) return null;
  const k = ex.hourly.time.indexOf(cur.slice(0, 13) + ':00');
  const p = k < 0 ? null : ex.hourly.precipitation_probability[k];
  return nz(p) ? Math.round(p) : null;
}
function renderNextHour(){
  if(D.day !== 0 || !D.nh || D.nh === 'out') return '';
  const head = `<h4>${t('nhTitle')}</h4>`;
  if(D.nh === 'loading') return `<div class="glass nh">${head}<p class="nh-sum">${t('loading')}</p></div>`;
  if(D.nh === 'fail') return `<div class="glass nh">${head}<p class="nh-sum">${t('nhFail')}</p></div>`;
  const {tNewest} = D.nh;
  /* from now to an hour from now, whatever time the newest radar image is */
  const nowMs = Date.now();
  const steps = fcWindowSteps(D.nh.steps, nowMs, 60);
  D.nhWin = steps;
  const upd = `<p class="nh-upd">${esc(t('nhUpd')(hhmm(tNewest)))}</p>`;
  if(!steps.length) return `<div class="glass nh">${head}<p class="nh-sum">${t('nhFail')}</p></div>`;
  const infoFor = touch => `<details class="nh-info"><summary aria-label="${esc(t('nhInfo'))}">i</summary>
      <p class="src-note">${touch ? esc(t('nhTouch')) : ''}${esc(t('nhSrc')(hhmm(tNewest)))}</p></details>`;
  const info = infoFor(false);
  /* A dry hour gets no chart: a flat line under three empty level lines read
     as something to decode. And when the forecast still gives this hour a
     high chance, say so here, or the card and the hour strip under it look
     like they disagree (Bryan, 2026-12-12). */
  const ev = fcNextHourEvents(steps, Date.now());
  if(ev && !ev.now && !ev.events.length){
    const p = nhModelChance();
    const a = hhmm(steps[0].ms), b = hhmm(steps[steps.length - 1].ms);
    return `<div class="glass nh">${head}${info}
      <p class="nh-sum">${esc(p !== null && p >= NH_HIGH ? t('nhRadarDryWin')(a, b) : t('nhDryWin')(a, b))}</p>
      ${p !== null && p >= NH_HIGH ? `<p class="nh-but">${esc(t('nhButModel')(p))}</p>` : ''}${upd}</div>`;
  }
  const x0 = steps[0].ms, x1 = steps[steps.length - 1].ms, span = Math.max(1, x1 - x0);
  const xOfMs = ms => (ms - x0) / span * NH_W;
  const yOf = mm => NH_H - fcChartPos(nz(mm) ? mm : 0) * (NH_H - 4);
  const pts = steps.map(st => [xOfMs(st.ms), yOf(st.mm)]);
  const curve = fcSmoothPath(pts, 4, NH_H);
  const area = `${curve} L${NH_W} ${NH_H} L0 ${NH_H} Z`;
  /* the three lines, each at the rate where its level starts */
  const lines = FC_BANDS.slice(0, 3).map((b, i) => {
    const y = yOf(b[1]);
    return {y, svg:`<line x1="0" x2="${NH_W}" y1="${y.toFixed(1)}" y2="${y.toFixed(1)}" class="nh-line"/>`,
            lab:`<span style="top:${(y / NH_H * 100).toFixed(1)}%">${esc(t('ovLv')[i])}</span>`};
  });
  /* a mark every ten minutes from now; Now at the left edge, then the
     clock every twenty minutes to the end of the hour */
  const ticks = [0, 1, 2, 3, 4, 5, 6].map(k => `<i style="left:${(k / 6 * 100).toFixed(1)}%"></i>`).join('');
  const labs = `<span class="nh-now l" style="left:0%">${esc(t('ovNow'))}</span>`
    + [2, 4, 6].map(k => `<span${k === 6 ? ' class="r"' : ''} style="left:${(k / 6 * 100).toFixed(1)}%">${hhmm(nowMs + k * 600000)}</span>`).join('');
  return `<div class="glass nh">${head}
    ${infoFor(true)}
    <p class="nh-sum">${esc(nhTitleText(steps))}</p>
    <div class="nh-chart">
      <svg viewBox="0 0 ${NH_W} ${NH_H}" preserveAspectRatio="none" aria-hidden="true">
        <defs><linearGradient id="nh-fill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#5ac8fa" stop-opacity=".75"/><stop offset="1" stop-color="#5ac8fa" stop-opacity=".12"/>
        </linearGradient></defs>
        ${lines.map(l => l.svg).join('')}
        <path d="${area}" fill="url(#nh-fill)"/>
        <path d="${curve}" fill="none" stroke="#5ac8fa" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>
      </svg>
      <div class="nh-levels">${lines.map(l => l.lab).join('')}</div>
      <div class="nh-cur"></div><i class="nh-dot"></i><div class="nh-tip"></div>
    </div>
    <div class="nh-ticks">${ticks}</div>
    <div class="nh-axis2">${labs}</div>${upd}</div>`;
}

/* Touch the next-hour chart and drag: a line follows the finger with the
   time, the level and the rain rate at that moment, as in Apple Weather.
   It goes when the finger lifts. touch-action pan-y leaves an up-or-down
   swipe to the page, so the chart never traps the scroll. */
const nhRate = mm => S.units.rain === 'inch' ? (mm / 25.4).toFixed(2) + ' in/h' : mm.toFixed(1) + ' mm/h';
function nhAt(steps, ms){
  for(let i = 1; i < steps.length; i++){
    const a = steps[i - 1], b = steps[i];
    if(ms <= b.ms){
      const va = nz(a.mm) ? a.mm : 0, vb = nz(b.mm) ? b.mm : 0;
      return va + (vb - va) * (ms - a.ms) / Math.max(1, b.ms - a.ms);
    }
  }
  const last = steps[steps.length - 1];
  return last && nz(last.mm) ? last.mm : 0;
}
/* iOS opens its text magnifier on a finger held still on a chart, even where
   nothing can be selected (Bryan, 2026-12-12); only cancelling the touch
   itself stops it. Cancelling it also stops the page scrolling, so a mostly
   up-and-down drag that starts on the chart scrolls the page by hand, with a
   little glide after, and a sideways one is left to the chart's scrubbing. */
function noLoupe(el){
  if(!el || el.dataset.noLoupe) return;
  el.dataset.noLoupe = '1';
  let sx = 0, sy = 0, ly = 0, lt = 0, v = 0, mode = '', box = null, glide = 0;
  el.addEventListener('touchstart', ev => {
    if(ev.cancelable) ev.preventDefault();
    cancelAnimationFrame(glide);
    const p = ev.touches[0];
    sx = p.clientX; sy = ly = p.clientY; lt = performance.now(); v = 0; mode = '';
    box = el.closest('.page') || document.scrollingElement;
  }, {passive:false});
  el.addEventListener('touchmove', ev => {
    if(ev.cancelable) ev.preventDefault();
    const p = ev.touches[0];
    if(!mode && Math.hypot(p.clientX - sx, p.clientY - sy) > 8)
      mode = Math.abs(p.clientY - sy) > Math.abs(p.clientX - sx) * 1.2 ? 'y' : 'x';
    if(mode === 'y' && box){
      const now = performance.now(), dy = p.clientY - ly;
      box.scrollTop -= dy;
      v = dy / Math.max(1, now - lt);
      ly = p.clientY; lt = now;
    }
  }, {passive:false});
  el.addEventListener('touchend', () => {
    if(mode !== 'y' || !box || Math.abs(v) < 0.05) return;
    let last = performance.now();
    const step = now => {
      const dt = now - last; last = now;
      box.scrollTop -= v * dt;
      v *= Math.pow(0.995, dt);
      if(Math.abs(v) > 0.02) glide = requestAnimationFrame(step);
    };
    glide = requestAnimationFrame(step);
  });
}

function bindNextHour(){
  const box = $('#d-body .nh-chart'), steps = D.nhWin;
  if(!box || !steps || steps.length < 2) return;
  const cur = box.querySelector('.nh-cur'), dot = box.querySelector('.nh-dot'), tip = box.querySelector('.nh-tip');
  const x0 = steps[0].ms, x1 = steps[steps.length - 1].ms;
  let down = false;
  const at = ev => {
    const r = box.getBoundingClientRect();
    const f = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
    /* snap to the minute, so the time read out is a clock time */
    const ms = Math.round((x0 + f * (x1 - x0)) / 60000) * 60000;
    const mm = nhAt(steps, ms), lv = fcRainLevel(mm);
    const y = 1 - fcChartPos(lv ? mm : 0) * (NH_H - 4) / NH_H;
    const pct = (f * 100).toFixed(2) + '%';
    cur.style.left = dot.style.left = pct;
    dot.style.top = (y * 100).toFixed(2) + '%';
    const name = lv ? t('nhLv')[lv] : t('nhNoRain');
    tip.innerHTML = `<b>${hhmm(ms)}</b><span>${esc(name.charAt(0).toUpperCase() + name.slice(1))}${lv ? ' · ≈ ' + nhRate(mm) : ''}</span>`;
    tip.style.left = Math.max(16, Math.min(84, f * 100)).toFixed(2) + '%';
    /* inside the chart, never over the headline above it; at the bottom
       when the curve is high, so it does not hide the dot */
    if(y < 0.55){ tip.style.top = 'auto'; tip.style.bottom = '2px'; }
    else { tip.style.top = '2px'; tip.style.bottom = 'auto'; }
    box.classList.add('scrub');
  };
  const end = () => { down = false; box.classList.remove('scrub'); };
  noLoupe(box);
  box.addEventListener('pointerdown', ev => {
    down = true;
    try{ box.setPointerCapture(ev.pointerId); }catch(e){}
    at(ev);
  });
  box.addEventListener('pointermove', ev => { if(down || ev.pointerType === 'mouse') at(ev); });
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);
  box.addEventListener('pointerleave', ev => { if(ev.pointerType === 'mouse') end(); });
}

/* ----- Air quality (US AQI, Open-Meteo CAMS) ----- */
function renderAir(){
  if(D.day !== 0 || !D.air) return '';
  const head = `<h4>${t('airTitle')}</h4>`;
  const c = D.air !== 'fail' && D.air.current;
  if(!c || !nz(c.us_aqi)) return `<div class="glass air">${head}<p class="nh-sum">${t('airFail')}</p></div>`;
  const v = Math.round(c.us_aqi), lv = aqiLevel(v);
  const hh = D.air.hourly && Array.isArray(D.air.hourly.us_aqi) ? D.air.hourly.us_aqi.filter(nz) : [];
  const mx = hh.length ? Math.round(Math.max.apply(null, hh)) : null;
  const ug = x => nz(x) ? Math.round(x) + ' µg/m³' : '—';
  const pos = Math.min(100, v / 300 * 100);
  return `<div class="glass air">${head}
    <div class="air-row"><b style="color:${AQI_COLORS[lv]}">${v}</b>
      <div><span class="air-lv">${esc(t('airLv')[lv])}</span><small>US AQI</small></div></div>
    <div class="air-scale"><i style="left:${pos.toFixed(1)}%"></i></div>
    <p class="air-meta">PM2.5 ${ug(c.pm2_5)} · PM10 ${ug(c.pm10)}${mx !== null ? ' · ' + t('airMax')(mx) : ''}</p>
    <p class="src-note">${esc(t('airSrc'))}</p></div>`;
}

const SECTIONS = [
  {id:'summary',  key:'lySummary',  render:renderSummary},
  {id:'nexthour', key:'lyNextHour', render:renderNextHour},
  {id:'rainmap',  key:'lyRainMap',  render:renderRainMap},
  {id:'hourly',   key:'condT',      render:renderHourStrip},
  {id:'tenday',   key:'lyTenday',   render:renderTenDay},
  {id:'official', key:'lyOfficial', render:renderOfficial},
  {id:'cards',    key:'lyCards',    render:renderCardGrid},
  {id:'air',      key:'lyAir',      render:renderAir},
  {id:'cells',    key:'lyCells',    render:renderCells},
  {id:'chartT',   key:'lyChartT',   render:renderTempChart},
  {id:'chartP',   key:'lyChartP',   render:renderProbChart},
  {id:'accuracy', key:'lyAccuracy', render:renderAccuracyCard}
];
const sectionIds = () => SECTIONS.map(s => s.id);
const sectionById = id => SECTIONS.find(s => s.id === id);

function paintDetail(){
  if(!D.main){ $('#d-body').innerHTML = `<div class="big-msg"><p>${t('loading')}</p></div>`; return; }
  /* the extras and compare replies repaint the page after it has drawn, and
     used to wipe a name being typed into the rename box */
  const ri = $('#d-rename'), typing = !!ri && document.activeElement === ri;
  const caret = typing ? [ri.selectionStart, ri.selectionEnd] : null;
  /* likewise the hour strip: a reply landing a second after the page opened
     used to throw it back to "now" from wherever it had been dragged */
  const hsKey = D.loc.id + '|' + D.day, hs0 = $('#d-body .hstrip');
  const hsKeep = hs0 && hs0.dataset.k === hsKey ? hs0.scrollLeft : null;
  /* the day strip is fixed at the top: it and the ten-day list are the only
     two ways to change the selected day, and it is the one that cannot be
     hidden, so the page can never strand you on today */
  const body = resolveLayout(S.layout, sectionIds())
    .filter(x => x.on)
    .map(x => sectionById(x.id).render())
    .join('');
  $('#d-body').innerHTML = renderDayStrip() + body + `
    <div class="glass" style="padding-bottom:10px">
      <h4>${t('editName')}</h4>
      <div class="field" style="margin-bottom:10px"><label>${t('rename')}</label>
        <input id="d-rename" type="text" value="${esc(D.renameDraft !== undefined ? D.renameDraft : D.loc.name)}"></div>
      <button class="cta ghost" id="d-saveName" style="margin-bottom:12px">${t('saveLoc')}</button>
      <button class="dangerbtn" id="d-remove">${t('rmLoc')}</button>
    </div>`;
  bindDayStrip();
  bindHourStrip();
  bindNextHour();
  mountRainMap();
  detailChrome();
  bindTenDay();
  bindModelChips();
  buildChart('#ch-temp', {vari:'temp', fill:true, marks:true});
  buildChart('#ch-prob', {vari:'prob', fill:true, marks:false, yRange:[0,100]});
  /* the strip starts at 00:00 so the whole day is there, but on today that
     would open on the small hours — put the current hour in the middle */
  const hs = $('#d-body .hstrip'), nc = $('#d-body .hcol.nowcol');
  if(hs){
    hs.dataset.k = hsKey;
    if(hsKeep !== null) hs.scrollLeft = hsKeep;
    else if(nc) hs.scrollLeft = Math.max(0, nc.offsetLeft - (hs.clientWidth - nc.clientWidth) / 2);
  }
  paintAccuracyCard();
  const rn = $('#d-rename');
  rn.addEventListener('input', () => { D.renameDraft = rn.value; });
  if(typing){ rn.focus({preventScroll:true}); try{ rn.setSelectionRange(caret[0], caret[1]); }catch(e){} }
  $('#d-saveName').addEventListener('click', () => {
    const v = $('#d-rename').value.trim(); if(!v) return;
    D.renameDraft = undefined;
    /* the worker uses this as the notification title */
    D.loc.name = v; save(); paintHead(); renderList(); refreshPins(); scheduleSync(); toast(t('savedOk'));
  });
  $('#d-remove').addEventListener('click', () => {
    S.locations = S.locations.filter(x => x.id !== D.loc.id);
    delete cache[D.loc.id]; save(); renderList(); refreshPins(); scheduleSync(); exitDetail(); toast(t('deleted'));
  });
}

/* ----- Rain map card -----
   Apple Weather's Precipitation card (Bryan, 2026-12-12): the newest
   MetMalaysia radar frame around this place on a small map that does not
   move, with the place's pin. Tapping it opens the Map tab on this place with
   the rain layer: past radar and the next hour, or 12 hours of this place's
   model. The map is one element kept across repaints and moved into each new
   card, so a repaint does not reload its tiles. */
const RM = {el:null, map:null, ovl:null, ovlAt:0, pin:null, labels:null};
const RM_DARK_LABELS = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}';
function renderRainMap(){
  if(D.day !== 0 || !D.loc) return '';
  return `<div class="glass rmap" id="rmap" role="button" tabindex="0">
    <h4>${t('lyRainMap')}<span class="r">${esc(t('rmOpen'))} ›</span></h4>
    <div class="rmap-host" id="rmap-host"></div>
    <p class="src-note" id="rmap-note">${esc(t('loading'))}</p></div>`;
}
async function mountRainMap(){
  const host = $('#rmap-host');
  if(!host) return;
  const loc = D.loc, card = $('#rmap');
  card.addEventListener('click', () => openRainMap(loc));
  card.addEventListener('keydown', e => { if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); openRainMap(loc); } });
  if(!RM.el){ RM.el = document.createElement('div'); RM.el.className = 'rmap-map'; }
  host.appendChild(RM.el);
  const note = msg => { const n = $('#rmap-note'); if(n) n.textContent = msg; };
  try{ await loadLeaflet(); }catch(e){ note(navigator.onLine ? t('mapFail') : t('noNet')); return; }
  if(D.loc !== loc || !RM.el.isConnected) return;
  if(!RM.map){
    RM.map = L.map(RM.el, {zoomControl:false, dragging:false, touchZoom:false, scrollWheelZoom:false,
      doubleClickZoom:false, boxZoom:false, keyboard:false, tap:false, zoomSnap:0});
    RM.map.attributionControl.setPrefix(false);
    L.tileLayer(BASEMAPS.dark.url, {maxZoom:16, attribution:BASEMAPS.dark.attr}).addTo(RM.map);
    RM.map.createPane('wx'); RM.map.getPane('wx').style.zIndex = 350;
    RM.map.createPane('lbl'); RM.map.getPane('lbl').style.zIndex = 380;
    L.tileLayer(RM_DARK_LABELS, {maxZoom:16, pane:'lbl', attribution:''}).addTo(RM.map);
  }
  RM.map.setView([loc.lat, loc.lon], 8, {animate:false});
  RM.map.invalidateSize();
  if(RM.pin) RM.map.removeLayer(RM.pin);
  RM.pin = L.marker([loc.lat, loc.lon], {icon:pinIcon(loc), interactive:false, keyboard:false}).addTo(RM.map);
  if(!L.latLngBounds(OVL_BOUNDS).contains([loc.lat, loc.lon])){
    if(RM.ovl){ RM.map.removeLayer(RM.ovl); RM.ovl = null; }
    note(t('rmOut'));
    return;
  }
  try{
    const nc = await radarNowcast();
    if(D.loc !== loc || !RM.el.isConnected) return;
    if(!RM.ovl || RM.ovlAt !== nc.tNewest){
      if(RM.ovl) RM.map.removeLayer(RM.ovl);
      RM.ovl = L.imageOverlay(fcCanvasUrl(fcBandRgba(nc.newest, FC_RADAR_MM), OVL_MAP_W, OVL_MAP_H), OVL_BOUNDS,
        {pane:'wx', opacity:0.9, interactive:false, attribution:RADAR_ATTR}).addTo(RM.map);
      RM.ovlAt = nc.tNewest;
    }
    /* MetMalaysia's GIF carries no frame times, so this one is about */
    note(`${t('ovObserved')} · ${t('ovAbout')}${hhmm(nc.tNewest)} · ${t('ovAgo')(Math.max(0, Math.round((Date.now() - nc.tNewest) / 60000)))}`);
  }catch(e){ note(t('nhFail')); }
}
/* the Map tab on this place, with the rain layer on its 1h view */
function openRainMap(loc){
  const go = () => {
    mapCentred = true;
    map.setView([loc.lat, loc.lon], Math.max(map.getZoom(), 9), {animate:false});
    OVL.fcMode = '1h';
    setOverlay('fc');
  };
  exitDetail();
  setTab('map');
  if(map){ go(); return; }
  let n = 0;
  const iv = setInterval(() => { if(map){ clearInterval(iv); go(); } else if(++n > 150) clearInterval(iv); }, 100);
}

/* ----- Charts -----
   Every chart shows exactly one day: the one selected in the day strip. All of
   it is drawn from payloads already in hand, so changing the day or the model
   selection repaints and never fetches (spec §5). */

/* the card the temperature chart is painted into */
function renderTempChart(){
  return `<div class="glass">
    <h4>${t('vTemp')}<span class="r">${uT()}</span></h4>
    <div class="chartwrap" id="ch-temp"></div>
    ${renderModelChips()}
    <div class="mlist" id="ch-temp-list"></div>
    ${spreadNote()}${coverageNote()}
  </div>`;
}
/* Rain probability. One source (best_match) and one line, so it always gets
   the gradient. Nothing is drawn at all when D.ext failed — an empty axis
   would read as "0% all day", which is a different claim (spec §4.6). */
function renderProbChart(){
  if(!D.ext || D.ext === 'fail') return '';
  return `<div class="glass">
    <h4>${t('rainChance')}<span class="r">%</span></h4>
    <div class="chartwrap" id="ch-prob"></div>
    <p class="note" style="margin-bottom:0">${t('probSrc')}</p>
  </div>`;
}

/* Model selection, right beside the chart it drives. Reads and writes the same
   S.compare the settings page does.

   Every model is listed, not only the ones already fetched. Listing just the
   loaded set meant that narrowing to a single model made the whole row vanish,
   and the row is the only way back — a one-way trap out of which the settings
   page was the sole escape. Toggling a model that is already on board stays a
   pure repaint (spec §5); ticking one that is not genuinely needs its data, so
   that case — and only that case — refetches. */
function renderModelChips(){
  const dead = D.cmp === 'fail';
  return `<div class="mchips${dead ? ' dead' : ''}">` + MODELS.map(m => {
    const on = S.compare.includes(m.id);
    /* selected while the compare payload is in flight: the line appears when
       it lands, and the chip says so rather than looking inert */
    const pending = on && !D.cmp;
    return `<button class="mchip${on ? ' on' : ''}${pending ? ' pending' : ''}" data-mchip="${m.id}"${dead ? ' disabled' : ''}>
      <span class="mdot" style="background:${m.color}"></span>${esc(m.short)}</button>`;
  }).join('') + '</div>';
}
function bindModelChips(){
  $$('#d-body [data-mchip]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.mchip;
    const loaded = (D.cmpIds && D.cmpIds.length) ? D.cmpIds : [];
    /* same rule as the settings page: the chart never ends up with no line */
    if(S.compare.includes(id)){
      if(S.compare.length <= 1) return;
      S.compare = S.compare.filter(x => x !== id);
    } else {
      S.compare = MODELS.map(m => m.id).filter(x => S.compare.includes(x) || x === id);
    }
    save();
    if(S.compare.every(x => loaded.includes(x))){
      b.classList.toggle('on', S.compare.includes(id));
      buildChart('#ch-temp', {vari:'temp', fill:true, marks:true});
      return;
    }
    reloadCompare();
  }));
}

/* refetch the compare payload for the current selection; used when a model the
   page does not hold is ticked on */
/* The only way a compare payload is fetched. It used to be written in three
   places, and only one had the location guard (finding B12: "duplicated code
   drifts apart"). A reply counts only if it is for the page still open and
   is the latest compare request; the ids it records are the ones actually in
   the payload, not the selection at the moment it landed — otherwise a model
   dropped by a partial failure was marked as loaded and never refetched. */
const cmpReq = makeLatest();
function loadedIds(r, ids){
  const hh = r && r.hourly, single = ids.length === 1;
  if(!hh) return [];
  return ids.filter(id => { const v = pick(hh, 'temperature_2m', id, single); return Array.isArray(v) && v.some(nz); });
}
/* `keep`: a quiet refresh that fails leaves the chart already drawn */
function fetchCompare(keep){
  const seq = D.seq, loc = D.loc, ids = S.compare.slice(), fresh = cmpReq.begin('cmp');
  const ok = () => D.seq === seq && fresh();
  getCompare(loc, ids).then(r => {
    if(!ok()) return;
    D.cmp = r; D.cmpIds = loadedIds(r, ids); if(D.main) paintDetail();
  }).catch(() => {
    if(!ok() || (keep && D.cmp && D.cmp !== 'fail')) return;
    D.cmp = 'fail'; if(D.main) paintDetail();
  });
}
function reloadCompare(){
  D.cmp = null; D.cmpIds = null;
  paintDetail();
  fetchCompare();
}

/* 'temp' | 'rain' | 'wind' come from the multi-model compare payload;
   'prob' has a single source (best_match) and comes from D.ext. */
function seriesForDay(vari){
  const empty = {labels:[], series:[], nowAt:-1, codes:null, isDay:null};
  const dd = D.main && D.main.daily;
  if(!dd || !dd.time || !dd.time[D.day]) return empty;
  const dayISO = dd.time[D.day];
  const nowISO = (D.main.current && D.main.current.time) || '';

  if(vari === 'prob'){
    const ex = (D.ext && D.ext !== 'fail') ? D.ext : null;
    if(!ex || !ex.hourly || !ex.hourly.precipitation_probability) return empty;
    const {start, n} = sliceDay(ex.hourly.time, dayISO);
    if(start < 0) return empty;
    const times = ex.hourly.time.slice(start, start + n);
    const values = ex.hourly.precipitation_probability.slice(start, start + n).map(x => nz(x) ? +x : null);
    if(!values.some(nz)) return empty;
    return {labels:times.map(s => s.slice(11,16)),
            series:[{id:'best_match', name:M('best_match').short, color:M('best_match').color, values}],
            nowAt:nowIndex(times, nowISO), codes:null, isDay:null};
  }

  const key = {temp:'temperature_2m', rain:'precipitation', wind:'wind_speed_10m'}[vari];
  /* no compare payload: still draw, as one line from this location's own model
     rather than an empty box (spec §6) */
  const cmp = (D.cmp && D.cmp !== 'fail' && D.cmp.hourly) ? D.cmp : null;
  const src = cmp ? cmp.hourly : (D.main.hourly || null);
  const ids = cmp ? S.compare.slice() : [D.loc.model || S.defaultModel];
  if(!src || !src.time) return empty;
  const {start, n} = sliceDay(src.time, dayISO);
  if(start < 0) return empty;
  const times = src.time.slice(start, start + n);
  const single = ids.length === 1;
  const series = ids.map(id => {
    const v = pick(src, key, id, single);
    if(!v) return null;
    const values = v.slice(start, start + n).map(x => nz(x) ? +x : null);
    return values.some(nz) ? {id, name:M(id).short, color:M(id).color, values} : null;
  }).filter(Boolean);

  /* the icon in the floating label can only come from the main payload —
     the compare request does not ask for weather_code */
  let codes = null, isDay = null;
  const mh = D.main.hourly;
  if(mh && mh.time){
    const ms = sliceDay(mh.time, dayISO);
    if(ms.start >= 0){
      const mid = D.loc.model || S.defaultModel;
      const c = shownCodesP(pick(mh,'weather_code',mid,true), pick(mh,'precipitation',mid,true), probsFor(mh.time)), dy = pick(mh,'is_day',mid,true);
      if(c)  codes = c.slice(ms.start, ms.start + ms.n);
      if(dy) isDay = dy.slice(ms.start, ms.start + ms.n);
    }
  }
  return {labels:times.map(s => s.slice(11,16)), series, nowAt:nowIndex(times, nowISO), codes, isDay};
}

/* host: a '.chartwrap' selector. '<host>-list', when present, holds one row per
   model and is updated live while the finger moves. */
function buildChart(host, opts){
  const box = $(host); if(!box) return;
  const vari = opts.vari;
  const {labels, series, nowAt, codes, isDay} = seriesForDay(vari);
  const list = $(host + '-list');
  if(!series.length){
    box.innerHTML = `<p class="searching">—</p>`;
    if(list) list.innerHTML = '';
    return;
  }
  const unit = vari === 'temp' ? uT() : vari === 'rain' ? uR() : vari === 'wind' ? uW() : '%';
  const fmtV = v => !nz(v) ? '—'
    : vari === 'rain' ? (S.units.rain === 'inch' ? v.toFixed(2) : v.toFixed(1)) + ' ' + unit
    : vari === 'wind' ? (S.units.wind === 'ms' ? v.toFixed(1) : Math.round(v)) + ' ' + unit
    : vari === 'prob' ? Math.round(v) + '%'
    : Math.round(v) + unit;

  /* seven translucent fills stacked on each other read as mud, so the gradient
     and the H/L labels are single-line only */
  const solo = series.length === 1;
  const fill = solo && !!opts.fill, marks = solo && !!opts.marks;

  const W = Math.max(260, box.clientWidth || 300), H = 210, pl = 36, pr = 10, pt = 12, pb = 26;
  let lo = Infinity, hi = -Infinity;
  series.forEach(s => s.values.forEach(v => { if(nz(v)){ lo = Math.min(lo,v); hi = Math.max(hi,v); }}));
  if(vari === 'rain'){ lo = 0; hi = Math.max(hi, S.units.rain === 'inch' ? 0.2 : 2); }
  if(opts.yRange){ lo = opts.yRange[0]; hi = opts.yRange[1]; }
  else { const padv = (hi - lo) * 0.15 || 1; lo -= padv; hi += padv; }
  const n = labels.length, span = (hi - lo) || 1;
  const X = i => pl + (W - pl - pr) * (n === 1 ? .5 : i / (n - 1));
  const Y = v => pt + (H - pt - pb) * (1 - (v - lo) / span);
  const axisFmt = v => span < 2 ? v.toFixed(2) : span < 12 ? v.toFixed(1) : String(Math.round(v));

  let grid = '';
  for(let g = 0; g <= 4; g++){
    const v = lo + span * g / 4, y = Y(v);
    grid += `<line x1="${pl}" y1="${y.toFixed(1)}" x2="${W-pr}" y2="${y.toFixed(1)}" stroke="rgba(255,255,255,.16)" stroke-width="1"/>
      <text x="${pl-7}" y="${(y+4).toFixed(1)}" fill="rgba(255,255,255,.72)" font-size="10.5" text-anchor="end">${axisFmt(v)}</text>`;
  }
  let xl = '';
  const step = Math.max(1, Math.round(n / 5));
  for(let i = 0; i < n; i += step)
    xl += `<text x="${X(i).toFixed(1)}" y="${H-7}" fill="rgba(255,255,255,.72)" font-size="10.5" text-anchor="middle">${labels[i]}</text>`;

  const mainId = D.loc.model || S.defaultModel;
  const paths = series.map(s => {
    let dd2 = '', pen = false;
    s.values.forEach((v,i) => {
      if(!nz(v)){ pen = false; return; }
      const x = X(i).toFixed(1), y = Y(v).toFixed(1);
      if(pen) dd2 += 'L' + x + ' ' + y + ' ';
      else {
        // a lone point needs a zero-length segment, or round caps draw nothing
        const lone = !nz(s.values[i+1]);
        dd2 += 'M' + x + ' ' + y + ' ' + (lone ? 'L' + x + ' ' + y + ' ' : '');
      }
      pen = true;
    });
    return `<path d="${dd2}" fill="none" stroke="${s.color}" stroke-width="${s.id === mainId ? 3 : 1.7}"
      stroke-linecap="round" stroke-linejoin="round" opacity="${s.id === mainId ? 1 : .8}"/>`;
  }).join('');

  const gid = 'grad-' + host.replace(/[^a-zA-Z0-9]/g, '');
  let area = '', defs = '';
  if(fill){
    const pts = [];
    series[0].values.forEach((v,i) => { if(nz(v)) pts.push([X(i), Y(v)]); });
    if(pts.length > 1){
      const base = H - pb;
      const dline = pts.map((q,i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' ');
      area = `<path d="${dline} L${pts[pts.length-1][0].toFixed(1)} ${base} L${pts[0][0].toFixed(1)} ${base} Z" fill="url(#${gid})"/>`;
      defs = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${series[0].color}" stop-opacity=".38"/>
        <stop offset="1" stop-color="${series[0].color}" stop-opacity="0"/></linearGradient></defs>`;
    }
  }

  let hl = '';
  if(marks){
    const {hiIdx, loIdx} = extremaOf(series[0].values);
    [[hiIdx, t('hiMark'), -10], [loIdx, t('loMark'), 17]].forEach(([i, lbl, dy]) => {
      if(i < 0 || i === undefined) return;
      const x = X(i), y = Y(series[0].values[i]);
      hl += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.4" fill="#fff"/>
        <text x="${Math.max(pl+2, Math.min(W-pr-2, x)).toFixed(1)}" y="${(y+dy).toFixed(1)}" fill="#fff"
          font-size="11" font-weight="600" text-anchor="middle">${lbl} ${fmtV(series[0].values[i])}</text>`;
    });
  }

  const nowLine = nowAt >= 0
    ? `<line x1="${X(nowAt).toFixed(1)}" y1="${pt}" x2="${X(nowAt).toFixed(1)}" y2="${H-pb}"
        stroke="rgba(255,255,255,.35)" stroke-width="1" stroke-dasharray="3 3"/>` : '';

  box.innerHTML = `<div class="cval"></div><svg class="chart" viewBox="0 0 ${W} ${H}" height="${H}">${defs}${grid}${xl}${area}${nowLine}${paths}${hl}
    <line class="cursor" x1="0" y1="${pt}" x2="0" y2="${H-pb}" stroke="rgba(255,255,255,.65)" stroke-width="1" opacity="0"/></svg>`;

  if(list) list.innerHTML = solo ? '' : series.map(s =>
    `<div class="mrow" data-mrow="${s.id}"><span class="mdot" style="background:${s.color}"></span>
      <span class="mn">${s.name}</span><span class="mv">—</span></div>`).join('');

  const svg = box.querySelector('svg'), cur = svg.querySelector('.cursor'), cval = box.querySelector('.cval');
  const lead = series.find(s => s.id === mainId) || series[0];
  const at = i => {
    cur.setAttribute('x1', X(i)); cur.setAttribute('x2', X(i)); cur.setAttribute('opacity', 1);
    const ic = (vari === 'temp' && codes && nz(codes[i]))
      ? icon(iconFor(codes[i], isDay ? isDay[i] : 1), 19) : '';
    cval.innerHTML = `<span class="cvt">${labels[i]}</span>${ic}<b>${fmtV(lead.values[i])}</b>`;
    /* keep the label inside the card at both ends */
    cval.style.left = Math.max(14, Math.min(86, (X(i) / W) * 100)).toFixed(2) + '%';
    cval.style.opacity = 1;
    series.forEach(s => {
      const r = list && list.querySelector(`[data-mrow="${s.id}"] .mv`);
      if(r) r.textContent = fmtV(s.values[i]);
    });
  };
  const move = ev => {
    const rect = svg.getBoundingClientRect();
    const cx = (ev.touches ? ev.touches[0].clientX : ev.clientX) - rect.left;
    const rel = (cx / rect.width) * W;
    let i = Math.round((rel - pl) / ((W - pl - pr) / Math.max(1, n - 1)));
    at(Math.max(0, Math.min(n - 1, i)));
  };
  noLoupe(svg);
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointermove', ev => { if(ev.buttons || ev.pointerType === 'touch') move(ev); });
  /* the cursor deliberately stays where the finger left it — jumping back to
     midnight threw away the reading the user had just lined up */
  at(nowAt >= 0 ? nowAt : 0);
}

/* How far apart the models are on the selected day. Same idea as the old
   compare tab's spread card, but scoped to the day on screen and folded into
   the chart it describes rather than given a section of its own. */
/* Hours of temperature each compared model has on the selected day, and the
   last date it has any. Models reach different distances ahead: past the end
   of its range a model used to vanish from the chart with its chip still on
   and no word why, and on its last part-day its six hours were set against
   another model's twenty-four in the spread (finding B4). */
const FULL_DAY_H = 20;
function coverage(){
  const d = (D.cmp && D.cmp !== 'fail' && D.cmp.hourly) ? D.cmp : null;
  const dd = D.main && D.main.daily;
  if(!d || !dd || !dd.time || !dd.time[D.day]) return null;
  const {start, n} = sliceDay(d.hourly.time, dd.time[D.day]);
  if(start < 0) return null;
  const single = S.compare.length === 1;
  return S.compare.map(id => {
    const v = pick(d.hourly, 'temperature_2m', id, single) || [];
    let last = -1;
    for(let i = v.length - 1; i >= 0; i--) if(nz(v[i])){ last = i; break; }
    return {id, hours:v.slice(start, start + n).filter(nz).length,
            lastDay:last >= 0 ? String(d.hourly.time[last]).slice(0, 10) : null};
  });
}
function coverageNote(){
  const cov = coverage();
  if(!cov) return '';
  const date = iso => new Date(iso + 'T12:00:00').toLocaleDateString(locale(), {month:'short', day:'numeric'});
  const zh = S.lang === 'zh', paren = x => zh ? `（${x}）` : ` (${x})`, list = a => a.join(zh ? '、' : ', ');
  const none = cov.filter(c => c.hours === 0)
    .map(c => M(c.id).short + (c.lastDay ? paren(t('covUntil')(date(c.lastDay))) : ''));
  const part = cov.filter(c => c.hours > 0 && c.hours < FULL_DAY_H)
    .map(c => M(c.id).short + paren(t('covHours')(c.hours)));
  let out = '';
  if(none.length) out += `<p class="note" style="margin-bottom:0">${esc(t('covNone')(list(none)))}</p>`;
  if(part.length) out += `<p class="note" style="margin-bottom:0">${esc(t('covPart')(list(part)))}</p>`;
  return out;
}
function spreadNote(){
  const d = (D.cmp && D.cmp !== 'fail' && D.cmp.hourly) ? D.cmp : null;
  const dd = D.main && D.main.daily;
  if(!d || !dd || !dd.time || !dd.time[D.day] || S.compare.length < 2) return '';
  const {start, n} = sliceDay(d.hourly.time, dd.time[D.day]);
  if(start < 0) return '';
  const single = S.compare.length === 1;
  /* only models with the whole day: a part-day max or sum is not comparable */
  const full = new Set((coverage() || []).filter(c => c.hours >= FULL_DAY_H).map(c => c.id));
  if(full.size < 2) return '';
  let tLo = Infinity, tHi = -Infinity, rLo = Infinity, rHi = -Infinity, any = false, rAny = false;
  S.compare.filter(id => full.has(id)).forEach(id => {
    const tv = pick(d.hourly,'temperature_2m',id,single), rv = pick(d.hourly,'precipitation',id,single);
    if(tv){
      const q = tv.slice(start, start + n).filter(nz);
      if(q.length){ any = true; const mx = Math.max.apply(null,q); tLo = Math.min(tLo,mx); tHi = Math.max(tHi,mx); }
    }
    if(rv){
      const q = rv.slice(start, start + n).filter(nz);
      if(q.length){ rAny = true; const sum = q.reduce((a,b) => a + b, 0); rLo = Math.min(rLo,sum); rHi = Math.max(rHi,sum); }
    }
  });
  if(!any) return '';
  const dt = isFinite(tHi - tLo) ? (tHi - tLo).toFixed(1) : '—';
  const dr = rAny && isFinite(rHi - rLo) ? (rHi - rLo).toFixed(S.units.rain === 'inch' ? 2 : 1) : '—';
  return `<p class="note" style="margin-bottom:0">${t('spreadTxt')(dt, dr, uT(), uR())}</p>`;
}

/* ----- Accuracy tab: verify each model against ECMWF ERA5 reanalysis ----- */
/* The one block on this page that is NOT about the selected day: it scores the
   models over the past week. It is deliberately last, ruled off and on a darker
   background, and its title always says so — a date-keyed page could otherwise
   make it read as "this day's accuracy", which is the very confusion this
   rebuild removes (spec §3). */
function renderAccuracyCard(){
  return `<div class="accblock" id="acc-host"></div>`;
}

function accCardHTML(){
  if(!D.acc)
    return `<div class="glass"><h4>${t('accT7')}<span class="r">${t('accSub')}</span></h4>
      <p class="note" style="margin:0 0 12px">${t('accIdle')}</p>
      <button class="retry" id="a-run" style="width:100%">${t('accRun')}</button></div>`;
  if(D.acc === 'busy')
    return `<div class="glass"><h4>${t('accT7')}<span class="r">${t('accSub')}</span></h4>
      <p class="note" style="margin:0">${t('accLoading')}</p></div>`;
  const a = D.acc;
  if(!a.rows.length)
    return `<div class="glass"><h4>${t('accT7')}</h4>
      <p class="note" style="margin:0 0 12px">${t('accNone')}</p>
      <button class="retry" id="a-retry" style="width:100%">${t('retry')}</button></div>`;
  const skill = a.mode === 'skill';
  const rows = a.rows.map((r, i) => {
    const pct = a.max > 0 ? Math.min(100, (r.v / a.max) * 100) : 0;
    const val = skill ? `${r.v.toFixed(2)} / ${r.v3.toFixed(2)} ${a.unit}` : `${r.v.toFixed(2)} ${a.unit}`;
    return `<div class="mrow" style="display:block">
      <div style="display:flex;align-items:center;gap:11px">
        <span class="mdot" style="background:${r.color}"></span>
        <span class="mn">${i === 0 ? '<b>' + r.name + '</b>' : r.name}</span>
        <span class="mv">${val}</span>
      </div>
      <div class="accbar"><i style="width:${(100 - pct).toFixed(0)}%;background:${r.color}"></i></div>
    </div>`;
  }).join('');
  const missing = skill && a.missing.length
    ? `<p class="note">${esc(t('accMissing')(a.missing.map(id => M(id).short).join(S.lang === 'zh' ? '、' : ', ')))}</p>` : '';
  return `<div class="glass">
      <h4>${skill ? t('accT7') : t('accCons')}<span class="r">${skill ? t('accMae') : ''}</span></h4>
      <p class="note" style="margin:0 0 12px">${skill ? t('accWindow')(a.from, a.to, a.n) : t('accNone')}</p>
      <div class="mlist">${rows}</div>
      ${missing}
      <p class="note">${skill ? t('accMethodEra') : t('accConsD')}</p>
      <p class="note" style="margin-bottom:0"><b>${a.rows[0].name}</b> · ${a.rows[0].v.toFixed(2)} ${a.unit} — ${skill ? t('accBest') : t('accCons')}</p>
      ${skill ? `<p class="note">${t('accEraNote')}</p>` : ''}
      <button class="retry" id="a-retry" style="width:100%">${t('retry')}</button>
    </div>`;
}

/* fills the card in place, so a finished verification never repaints the page
   under the user's finger */
function paintAccuracyCard(){
  const host = $('#acc-host'); if(!host) return;
  host.innerHTML = accCardHTML();
  const r = host.querySelector('#a-retry');
  if(r) r.addEventListener('click', () => { D.acc = null; paintAccuracyCard(); });
  const run = host.querySelector('#a-run');
  if(run) run.addEventListener('click', () => { runAccuracy(); paintAccuracyCard(); });
  if(!D.acc) armAccuracy();
}

/* The check costs two slow requests — ERA5 plus every model's past output — and
   it sits at the bottom of a long page, so opening a location does not pay for a
   block the user may never reach. It starts when that block is scrolled near, and
   the idle card carries a button so it is never only reachable by scrolling. */
let accScroll = null;
function armAccuracy(){
  const page = $('#detail');
  const off = () => { if(accScroll){ page.removeEventListener('scroll', accScroll); accScroll = null; } };
  off();
  if(D.acc) return;
  const check = () => {
    const host = $('#acc-host');
    if(!host){ off(); return; }
    if(D.acc){ off(); return; }
    if(host.getBoundingClientRect().top > page.clientHeight + 140) return;
    off();
    runAccuracy();
    paintAccuracyCard();
  };
  accScroll = check;
  page.addEventListener('scroll', check, {passive:true});
  check();
}

async function runAccuracy(){
  D.acc = 'busy';
  /* This run's own token, not D.seq. The quiet refresh on returning to the
     app bumps D.seq without touching D.acc, so a check still in flight was
     thrown away and the card sat on "loading" for good. */
  const page = D, run = D.accRun = {};
  const loc = D.loc, models = S.compare.slice();
  let out = null;

  /* 1. real verification against ERA5 reanalysis.
     ERA5 lags a few days, so the window sits 7 to 4 days back. */
  /* Best Match is what the cards use by default, so it is scored too, from
     its own past forecasts. Where Open-Meteo answers with the reanalysis
     instead (the very series used as truth), it would score an impossible
     0.00 and top the table, so such a row is dropped below. */
  const scored = models.filter(id => id !== 'best_match').concat('best_match');

  try{
    if(!scored.length) throw new Error('no scorable model');
    const now = Date.now(), day = 86400000;
    /* ERA5 is published about a week late. The old window, days -7 to -4,
       often had one day of it; two weeks back to six days back leaves
       several full days, and the dates shown are the ones that came back. */
    const from = ymd(new Date(now - 14 * day)), to = ymd(new Date(now - 6 * day));
    const [era, prev] = await Promise.all([getEra5(loc, from, to), getPrevRuns(loc, scored, from, to)]);
    const truth = {};
    if(era && era.hourly && era.hourly.time)
      era.hourly.time.forEach((tm, i) => { const v = era.hourly.temperature_2m[i]; if(nz(v)) truth[tm.slice(0, 13)] = v; });
    const ph = prev && prev.hourly, nTruth = Object.keys(truth).length;
    if(nTruth >= 24 && ph && ph.time){
      const single = scored.length === 1;
      const lead = (id, n) => pick(ph, 'temperature_2m_previous_day' + n, id, single) || [];
      const idx = ph.time.map((tm, i) => ({k:tm.slice(0, 13), i})).filter(x => truth[x.k] !== undefined);
      /* a model missing most of the window is left out rather than shrinking
         everyone's sample to nothing */
      const usable = scored.filter(id => idx.filter(x => nz(lead(id, 1)[x.i]) && nz(lead(id, 3)[x.i])).length >= 0.8 * idx.length);
      /* every model scored on the same hours: each used to be averaged over
         its own set and then ranked against the others */
      const hours = idx.filter(x => usable.every(id => nz(lead(id, 1)[x.i]) && nz(lead(id, 3)[x.i])));
      if(usable.length && hours.length >= 24){
        /* MAE is a difference in °C; only the scale changes for °F */
        const conv = S.units.temp === 'fahrenheit' ? 1.8 : 1;
        const mae = (id, n) => hours.reduce((a, x) => a + Math.abs(lead(id, n)[x.i] - truth[x.k]), 0) / hours.length * conv;
        const rows = usable.map(id => ({id, name:M(id).short, color:M(id).color, v:mae(id, 1), v3:mae(id, 3)}))
          .filter(r => r.id !== 'best_match' || r.v >= 0.05 || r.v3 >= 0.05)
          .sort((a, b) => a.v - b.v);
        out = {mode:'skill', rows, unit:uT(), max:Math.max.apply(null, rows.map(r => Math.max(r.v, r.v3))),
               from:hours[0].k.slice(0, 10), to:hours[hours.length - 1].k.slice(0, 10), n:hours.length,
               missing:scored.filter(id => !usable.includes(id))};
      }
    }
  }catch(e){ /* fall through */ }

  /* 2. fallback: distance from the multi-model consensus, labelled as such */
  if(!out){
    try{
      const d = (D.cmp && D.cmp !== 'fail') ? D.cmp : await getCompare(loc, models);
      const single = models.length === 1, hh = d.hourly;
      const cols = models.map(id => ({id, v:pick(hh,'temperature_2m',id,single)})).filter(x => x.v);
      const n = Math.min(48, hh.time.length);
      const rows = cols.map(c => {
        let sum = 0, cnt = 0;
        for(let i = 0; i < n; i++){
          const vals = cols.map(x => x.v[i]).filter(nz);
          if(vals.length < 2 || !nz(c.v[i])) continue;
          sum += Math.abs(c.v[i] - vals.reduce((a,b) => a + b, 0) / vals.length); cnt++;
        }
        return cnt ? {id:c.id, name:M(c.id).short, color:M(c.id).color, v:sum / cnt} : null;
      }).filter(Boolean).sort((a,b) => a.v - b.v);
      if(rows.length) out = {mode:'consensus', rows, max:rows[rows.length-1].v, unit:uT()};
    }catch(e){}
  }

  /* a verification for a page the user has left, or one superseded by a
     change of units, models or model list (each resets D.acc), must never
     paint over what is on screen now */
  if(D !== page || D.accRun !== run || D.acc !== 'busy') return;
  D.acc = out || {mode:'consensus', rows:[], max:0, unit:uT()};
  if($('#detail').classList.contains('on')) paintAccuracyCard();
}

/* ---------- 11b. Reminder settings page ---------- */
const WIN_LABEL = {morning:'wMorning', afternoon:'wAfternoon', evening:'wEvening', night:'wNight'};
/* rule -> which unit it is shown in, and how to convert to and from metric */
const RULE_UNIT = {
  rainLevel:{unit:() => '',   out:v => v,              back:v => v},
  rainProb:{unit:() => '%',   out:v => v,              back:v => v},
  rainSum: {unit:uR,          out:v => S.units.rain === 'inch' ? v / 25.4 : v,
                              back:v => S.units.rain === 'inch' ? v * 25.4 : v},
  tMax:    {unit:uT,          out:v => S.units.temp === 'fahrenheit' ? v * 9 / 5 + 32 : v,
                              back:v => S.units.temp === 'fahrenheit' ? (v - 32) * 5 / 9 : v},
  wind:    {unit:uW,          out:v => windOut(v), back:v => windBack(v)},
  gust:    {unit:uW,          out:v => windOut(v), back:v => windBack(v)}
};
RULE_UNIT.tMin = RULE_UNIT.tMax;
const WIND_PER_KMH = {kmh:1, mph:0.621371, kn:0.539957, ms:0.277778};
const windOut  = v => v * (WIND_PER_KMH[S.units.wind] || 1);
const windBack = v => v / (WIND_PER_KMH[S.units.wind] || 1);
/* one decimal for the units where whole numbers would be too coarse */
const ruleShown = k => {
  const raw = RULE_UNIT[k].out(S.notify.rules[k].v);
  return (k === 'rainSum' && S.units.rain === 'inch') ? raw.toFixed(2)
       : String(Math.round(raw * 10) / 10);
};

function openNotify(){
  normalizeNotify();
  /* nothing used to re-try a failed registration; opening the page does */
  if(S.notify.enabled) scheduleSync(1);
  const page = $('#notify');
  page.scrollTop = 0;
  page.classList.add('on');
  document.body.style.overflow = 'hidden';
  try{
    /* Opened from the settings sheet, which already owns a history entry.
       hide()'s history.back() is async and used to land AFTER this push,
       swallowing it — leaving the page open with no way for the back button
       to close it and body scroll locked. One overlay, one entry. */
    if(history.state && history.state.pw === 'sheet') history.replaceState({pw:'notify'}, '');
    else history.pushState({pw:'notify'}, '');
  }catch(e){}
  paintNotify();
}
function closeNotify(){
  $('#notify').classList.remove('on');
  cardSkyKick();
  document.body.style.overflow = '';
  if(openSheetId === '#sheet-set') drawSettings();
}
function exitNotify(){
  if(history.state && history.state.pw === 'notify') history.back();
  else { closeNotify(); backToSettings(); }
}

/* ---------- 11c. Detail-page layout ----------
   The same press-and-hold drag as the locations list, over a list of sections
   instead of places. What is written back is the resolved override, so the
   stored value is always canonical and a section added in a later release
   still finds its way in (layout.js). */
function openLayout(){
  const page = $('#layout');
  page.scrollTop = 0;
  page.classList.add('on');
  document.body.style.overflow = 'hidden';
  try{
    /* same one-overlay-one-entry rule as the notify page */
    if(history.state && history.state.pw === 'sheet') history.replaceState({pw:'layout'}, '');
    else history.pushState({pw:'layout'}, '');
  }catch(e){}
  paintLayout();
}
function closeLayout(){
  $('#layout').classList.remove('on');
  cardSkyKick();
  document.body.style.overflow = '';
  if(openSheetId === '#sheet-set') drawSettings();
}
function exitLayout(){
  if(history.state && history.state.pw === 'layout') history.back();
  else { closeLayout(); backToSettings(); }
}

function layoutRows(){
  return resolveLayout(S.layout, sectionIds());
}
/* every write goes through here, so nothing but a normalized layout is ever
   stored and the detail page repaints only when it is actually open */
function commitLayout(next){
  S.layout = normalizeLayout(next, sectionIds());
  save();
  paintLayout();
  if($('#detail').classList.contains('on') && D.main) paintDetail();
}

function paintLayout(){
  const rows = layoutRows();
  const body = rows.map(r => {
    const sec = sectionById(r.id);
    const note = r.id === 'chartT' ? `<small class="ly-note">${t('lyChipNote')}</small>` : '';
    return `<div class="ly-row${r.on ? '' : ' off'}" data-ly="${r.id}">
      <span class="ly-grip" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M4 9h16M4 15h16"/></svg></span>
      <span class="ly-txt"><b>${esc(t(sec.key))}</b>${note}</span>
      <button class="ly-sw" data-lytoggle="${r.id}" role="switch" aria-checked="${r.on}"
        aria-label="${esc(t(sec.key))} · ${r.on ? t('lyOn') : t('lyOff')}">${sw(r.on)}</button>
    </div>`;
  }).join('');
  const none = rows.every(r => !r.on) ? `<p class="nt-note" style="margin:12px 0 0">${t('lyAllHidden')}</p>` : '';
  const dflt = isDefaultLayout(S.layout, sectionIds());
  $('#ly-body').innerHTML = `
    <div class="group">
      <p style="margin:0 0 12px">${t('lyDesc')}</p>
      <div id="ly-list">${body}</div>
      ${none}
    </div>
    <div class="group">
      <button class="cta ghost" id="ly-reset"${dflt ? ' disabled' : ''}>${t('lyReset')}</button>
    </div>`;

  $$('#ly-body [data-lytoggle]').forEach(b => b.addEventListener('click', () => {
    if(lySuppressClick) return;                   // the press that ended a drag
    const id = b.dataset.lytoggle;
    const cur = layoutRows();
    commitLayout({
      order:  cur.map(x => x.id),
      hidden: cur.filter(x => x.id === id ? x.on : !x.on).map(x => x.id)
    });
  }));
  const rb = $('#ly-reset');
  if(rb) rb.addEventListener('click', () => { S.layout = null; save(); paintLayout();
    if($('#detail').classList.contains('on') && D.main) paintDetail(); });
}

/* The locations list drags whole cards against the window scroll; this list
   drags uniform rows inside a page that scrolls itself. Same hold-then-move
   rule, same pure arithmetic from listlogic.js, different geometry. */
let lyDrag = null, lySuppressClick = false;
function lyMetrics(){
  const rows = Array.from(document.querySelectorAll('#ly-list .ly-row'));
  const st = $('#layout').scrollTop;
  return rows.map(el => {
    const r = el.getBoundingClientRect();
    return {el, h:r.height, centre:r.top + st + r.height / 2};
  });
}
function lyBegin(){
  if(!lyDrag) return;
  const m = lyMetrics();
  const from = m.findIndex(x => x.el === lyDrag.row);
  if(from < 0){ lyDrag = null; return; }
  lyDrag.on = true; lyDrag.from = from; lyDrag.to = from; lyDrag.metrics = m;
  lyDrag.slot = m[from].h;
  lyDrag.row.classList.add('dragging');
  $('#ly-list').classList.add('reordering');
  holdScroll(true);
}
function lyPaint(){
  if(!lyDrag || !lyDrag.on) return;
  const st = $('#layout').scrollTop;
  const dy = (lyDrag.clientY + st) - lyDrag.startPageY;
  lyDrag.row.style.transform = `translateY(${dy}px) scale(1.02)`;
  const to = targetIndex(lyDrag.metrics.map(x => x.centre), lyDrag.metrics[lyDrag.from].centre + dy);
  lyDrag.to = to;
  lyDrag.metrics.forEach((x, i) => {
    if(i === lyDrag.from) return;
    let shift = 0;
    if(lyDrag.from < to && i > lyDrag.from && i <= to) shift = -lyDrag.slot;
    else if(lyDrag.from > to && i >= to && i < lyDrag.from) shift = lyDrag.slot;
    x.el.style.transform = shift ? `translateY(${shift}px)` : '';
  });
}
function lyEnd(){
  if(!lyDrag) return;
  clearTimeout(lyDrag.holdTimer);
  const d = lyDrag;
  lyDrag = null;
  if(!d.on) return;
  holdScroll(false);
  $('#ly-list').classList.remove('reordering');
  d.metrics.forEach(x => { x.el.style.transform = ''; });
  d.row.classList.remove('dragging');
  /* a drag that ends over a row's switch must not also flip it */
  lySuppressClick = true;
  setTimeout(() => { lySuppressClick = false; }, 60);
  if(d.to === d.from) return;
  const cur = layoutRows();
  commitLayout({
    order:  moveItem(cur.map(x => x.id), d.from, d.to),
    hidden: cur.filter(x => !x.on).map(x => x.id)
  });
}
function initLayoutReorder(){
  const page = $('#layout');
  page.addEventListener('pointerdown', e => {
    if(e.button !== undefined && e.button !== 0) return;
    const row = e.target.closest('#ly-list .ly-row');
    if(!row) return;
    lyDrag = {row, on:false, clientY:e.clientY,
              startPageY:e.clientY + page.scrollTop, startClientY:e.clientY};
    lyDrag.holdTimer = setTimeout(lyBegin, HOLD_MS);
  });
  page.addEventListener('pointermove', e => {
    if(!lyDrag) return;
    lyDrag.clientY = e.clientY;
    if(!lyDrag.on){
      if(Math.abs(e.clientY - lyDrag.startClientY) > SLOP){ clearTimeout(lyDrag.holdTimer); lyDrag = null; }
      return;
    }
    lyPaint();
  });
  ['pointerup','pointercancel'].forEach(ev => page.addEventListener(ev, lyEnd));
  window.addEventListener('pointerup', lyEnd);
}

const sw = on => `<span class="sw${on ? ' on' : ''}"><i></i></span>`;

function renderPermission(){
  const supported = typeof Notification !== 'undefined';
  const perm = supported ? Notification.permission : 'unsupported';
  let top = '';
  if(supported && perm === 'default')
    top = `<button class="cta ghost" id="nt-ask" style="margin-bottom:12px">${t('ntPermAsk')}</button>`;
  else if(supported && perm === 'granted')
    top = `<p class="nt-note" style="margin-bottom:12px">✓ ${t('ntPermOn')}</p>`;
  else if(supported && perm === 'denied')
    top = `<p class="nt-note" style="margin-bottom:12px">${t('ntPermDenied')}</p>`;
  /* success has to be earned: syncMessage never reports ok for a device that
     has not actually registered */
  const m = syncMessage(syncState, !!S.notify.enabled, perm);
  let warn;
  if(m.kind === 'ok')        warn = `<p class="nt-ok">✓ ${t('ntSynced')}<br>${t('ntIosHint')}</p>`;
  else if(m.kind === 'busy') warn = `<p class="nt-warn">${t('ntSyncing')}</p>`;
  else if(m.kind === 'warn') warn = `<p class="nt-warn">${m.reason === 'noblocks' ? t(S.locations.some(l => (l.notify || []).length || l.storm) ? 'ntNoActive' : 'ntNoBlocksSel') : t('ntNeedPerm')}<br>${t('ntIosHint')}</p>`;
  else warn = `<p class="nt-warn">${t('ntSyncFail')}<br><code class="nt-why">${esc(m.reason)}${lastSyncError ? ' · ' + esc(lastSyncError) : ''}</code><br>${t('ntIosHint')}</p>`;
  const test = (supported && perm === 'granted')
    ? `<button class="cta ghost" id="nt-test">${t('ntTest')}</button>` : '';
  return top + warn + test;
}

function renderWindows(){
  return S.notify.windows.map(w => {
    const name = t(WIN_LABEL[w.id]);
    if(!w.on)
      return `<div class="nt-win"><div class="nt-win-hd"><b>${name}</b>
        <span data-wsw="${w.id}">${sw(false)}</span></div></div>`;
    const cross = minutesOf(w.to) <= minutesOf(w.from)
      ? `<div class="nt-cross">${t('ntCross')}</div>` : '';
    return `<div class="nt-win">
      <div class="nt-win-hd"><b>${name}</b><span data-wsw="${w.id}">${sw(true)}</span></div>
      <div class="nt-win-body">
        <div class="nt-times">
          <div class="nt-fld"><label>${t('ntFrom')}</label><input type="time" data-wt="${w.id}:from" value="${w.from}"></div>
          <div class="nt-fld"><label>${t('ntTo')}</label><input type="time" data-wt="${w.id}:to" value="${w.to}"></div>
        </div>
        <div class="nt-fld"><label>${t('ntAt')}</label><input type="time" data-wt="${w.id}:at" value="${w.at}"></div>
        ${cross}
        <div class="nt-mode">
          <button data-wm="${w.id}:digest" class="${w.mode === 'digest' ? 'on' : ''}">${t('ntDigest')}</button>
          <button data-wm="${w.id}:threshold" class="${w.mode === 'threshold' ? 'on' : ''}">${t('ntThreshold')}</button>
        </div>
      </div></div>`;
  }).join('');
}

function renderRules(){
  const LBL = {rainLevel:'rRainLevel', rainProb:'rRainProb', rainSum:'rRainSum', tMax:'rTMax', tMin:'rTMin', wind:'rWind', gust:'rGust'};
  return NOTIFY_RULES.map(k => {
    const r = S.notify.rules[k];
    /* tMin is a floor warning, so it reads ≤ while everything else reads ≥.
       Showing the operator is the only thing stopping people filling it in backwards. */
    const op = k === 'tMin' ? '≤' : '≥';
    /* the rain level is a choice of words, not a number to type */
    if(k === 'rainLevel') return `<div class="nt-rule${r.on ? '' : ' off'}">
      <span data-rsw="${k}">${sw(r.on)}</span>
      <span class="rn">${t(LBL[k])}</span>
      <span class="op">${op}</span>
      <select data-rl="${k}">${[1, 2, 3, 4, 5].map(lv =>
        `<option value="${lv}"${+r.v === lv ? ' selected' : ''}>${esc(t('rainLvNames')[lv])}</option>`).join('')}</select>
    </div>
    <p class="nt-note" style="margin:0 0 8px">${esc(t('ntLevelNote'))}</p>`;
    return `<div class="nt-rule${r.on ? '' : ' off'}">
      <span data-rsw="${k}">${sw(r.on)}</span>
      <span class="rn">${t(LBL[k])}</span>
      <span class="op">${op}</span>
      <input type="number" inputmode="decimal" data-rv="${k}" value="${ruleShown(k)}">
      <span class="un">${RULE_UNIT[k].unit()}</span>
    </div>`;
  }).join('');
}

function renderMatrix(){
  const wins = S.notify.windows.filter(w => w.on);
  if(!S.locations.length) return `<p class="nt-note">${t('ntNoLoc')}</p>`;
  if(!wins.length) return `<p class="nt-note">${t('ntNoWin')}</p>`;
  const head = wins.map(w =>
    `<th><button data-col="${w.id}">${t(WIN_LABEL[w.id])}</button></th>`).join('');
  const rows = S.locations.map(l => {
    const on = l.notify || [];
    const cells = wins.map(w => `<td><span class="nt-cell${on.includes(w.id) ? ' on' : ''}" data-mx="${l.id}:${w.id}">
      <svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></span></td>`).join('');
    return `<tr><td>${esc(l.name)}</td>${cells}</tr>`;
  }).join('');
  return `<table class="nt-mx"><thead><tr><th></th>${head}</tr></thead><tbody>${rows}</tbody></table>`;
}

/* the zone the reminders will actually use: the plots', when they agree */
function zoneLabel(){
  const zones = new Set(S.locations.filter(l => (l.notify || []).length)
    .map(l => (cache[l.id] && cache[l.id].timezone)).filter(Boolean));
  if(zones.size === 1) return [...zones][0];
  if(zones.size > 1) return [...zones].join(', ');
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
}

/* toggles the "crosses midnight" line for one card, in place */
function refreshCrossNote(w, inp){
  const card = inp.closest('.nt-win'); if(!card) return;
  const body = card.querySelector('.nt-win-body'); if(!body) return;
  const need = minutesOf(w.to) <= minutesOf(w.from);
  let note = card.querySelector('.nt-cross');
  if(need && !note){
    note = document.createElement('div');
    note.className = 'nt-cross';
    note.textContent = t('ntCross');
    body.insertBefore(note, body.querySelector('.nt-mode'));
  } else if(!need && note){
    note.remove();
  }
}

/* Refreshes only the status block.

   The sync lands three seconds after an edit, and repainting the whole page
   there tore out whatever time picker the user had open — the same fault as
   the change handler, just delayed enough to look like a different bug. */
function paintSyncStatus(){
  const host = $('#nt-status'); if(!host) return;
  host.innerHTML = renderPermission();
  bindStatusButtons();
}
function bindStatusButtons(){
  const ask = $('#nt-ask');
  if(ask) ask.addEventListener('click', () => {
    Notification.requestPermission().then(() => { paintSyncStatus(); scheduleSync(0); }).catch(() => {});
  });
  const test = $('#nt-test');
  if(test) test.addEventListener('click', sendTestNotification);
}

function paintNotify(){
  const N = S.notify;
  $('#nt-body').innerHTML = `
    <div class="nt-master"><b>${t('ntMaster')}</b><span id="nt-on">${sw(N.enabled)}</span></div>
    <div id="nt-status">${renderPermission()}</div>
    <div class="glass"><h4>${t('ntWindows')}</h4>
      <p class="nt-note" style="margin:-4px 0 12px">${esc(t('ntTzNote')(zoneLabel()))}</p>
      <p class="nt-note" style="margin:-4px 0 12px">${esc(t('ntModelNote'))}</p>
      ${renderWindows()}</div>
    <div class="glass"><h4>${t('ntRules')}</h4>${renderRules()}</div>
    <div class="glass"><h4>${t('ntBlocks')}</h4>${renderMatrix()}</div>
    <div class="glass"><h4>${t('stTitle')}</h4>${renderStorm()}</div>
    <div class="glass"><h4>${t('bdTitle')}</h4>
      <div class="nt-rule"><span id="bd-sw">${sw(N.board)}</span><span class="rn">${t('bdSwitch')}</span></div>
      <p class="nt-note" style="margin:4px 0 0">${t('bdNote')}</p></div>
    <div class="glass"><h4>${t('upTitle')}</h4>
      <div class="nt-rule"><span id="up-sw">${sw(N.app)}</span><span class="rn">${t('upSwitch')}</span></div>
      <p class="nt-note" style="margin:4px 0 0">${t('upNote')}</p></div>`;
  bindNotify();
  lookupGeo();
}

function bindNotify(){
  const redraw = () => { save(); scheduleSync(); paintNotify(); };
  $('#nt-on').addEventListener('click', () => { S.notify.enabled = !S.notify.enabled; redraw(); });

  $$('#nt-body [data-wsw]').forEach(el2 => el2.addEventListener('click', () => {
    const w = S.notify.windows.find(x => x.id === el2.dataset.wsw);
    /* deliberately does NOT touch l.notify: turning a window off hides its
       column, and turning it back on must bring the old ticks back */
    if(w){ w.on = !w.on; redraw(); }
  }));
  $$('#nt-body [data-wt]').forEach(inp => inp.addEventListener('change', () => {
    const [id, field] = inp.dataset.wt.split(':');
    const w = S.notify.windows.find(x => x.id === id);
    if(!w) return;
    /* A native time picker fires change while the wheel is still spinning.
       Repainting here tore the open picker out of the DOM mid-gesture, so
       this updates the model and touches only the one line that can change. */
    if(minutesOf(inp.value) < 0){ inp.value = w[field]; return; }
    w[field] = inp.value;
    save(); scheduleSync();
    refreshCrossNote(w, inp);
  }));
  $$('#nt-body [data-wm]').forEach(b => b.addEventListener('click', () => {
    const [id, mode] = b.dataset.wm.split(':');
    const w = S.notify.windows.find(x => x.id === id);
    if(w){ w.mode = mode; redraw(); }
  }));

  $$('#nt-body [data-rsw]').forEach(el2 => el2.addEventListener('click', () => {
    const r = S.notify.rules[el2.dataset.rsw];
    if(r){ r.on = !r.on; redraw(); }
  }));
  $$('#nt-body [data-rl]').forEach(sel => sel.addEventListener('change', () => {
    const n = parseInt(sel.value, 10);
    if(!(n >= 1 && n <= 5)) return;
    S.notify.rules[sel.dataset.rl].v = n;
    save(); scheduleSync();
  }));
  $$('#nt-body [data-rv]').forEach(inp => inp.addEventListener('change', () => {
    const k = inp.dataset.rv, n = parseFloat(inp.value);
    /* same reason: reset this one field rather than rebuilding the page
       around a control the user is still in */
    if(!Number.isFinite(n)){ inp.value = ruleShown(k); return; }
    S.notify.rules[k].v = RULE_UNIT[k].back(n);
    save(); scheduleSync();
  }));

  $$('#nt-body [data-mx]').forEach(el2 => el2.addEventListener('click', () => {
    const [lid, wid] = el2.dataset.mx.split(':');
    const l = S.locations.find(x => x.id === lid);
    if(!l) return;
    l.notify = l.notify || [];
    l.notify = l.notify.includes(wid) ? l.notify.filter(x => x !== wid) : l.notify.concat(wid);
    redraw();
  }));
  $$('#nt-body [data-col]').forEach(b => b.addEventListener('click', () => {
    const wid = b.dataset.col;
    const all = S.locations.every(l => (l.notify || []).includes(wid));
    S.locations.forEach(l => {
      l.notify = l.notify || [];
      l.notify = all ? l.notify.filter(x => x !== wid)
                     : (l.notify.includes(wid) ? l.notify : l.notify.concat(wid));
    });
    redraw();
  }));

  $('#up-sw').addEventListener('click', () => { S.notify.app = !S.notify.app; redraw(); });
  $('#bd-sw').addEventListener('click', () => { S.notify.board = !S.notify.board; redraw(); });
  $$('#nt-body [data-ss]').forEach(el2 => el2.addEventListener('click', () => {
    const k = el2.dataset.ss;
    S.notify.storm[k] = !S.notify.storm[k];
    redraw();
  }));
  bindStormPlots();
  bindStatusButtons();
}

/* ---------- 11b2. Storm alerts ----------
   Official MetMalaysia warnings name districts, so each ticked plot needs
   its state and district. Looked up once per plot from OpenStreetMap, in
   Malay, which spells districts the way MetMalaysia does; the result is
   shown next to the plot so a wrong district is visible, not silent. */
const GEO_REV = 'https://nominatim.openstreetmap.org/reverse';
const GEO_RETRY_MS = 6 * 3600 * 1000;

const needsGeo = l => !l.geo || l.geo.lat !== l.lat || l.geo.lon !== l.lon
  || (l.geo.fail && Date.now() - (l.geo.at || 0) > GEO_RETRY_MS);

function geoFrom(j, l){
  const base = {lat:l.lat, lon:l.lon, at:Date.now()};
  const a = j && j.address;
  if(!a) return Object.assign(base, {fail:true});
  if(a.country_code !== 'my' || !/^MY-\d{2}$/.test(a['ISO3166-2-lvl4'] || '')) return Object.assign(base, {none:true});
  return Object.assign(base, {iso:a['ISO3166-2-lvl4'], state:a.state || '',
    district:a.district || a.county || '', division:a.state_district || a.region || ''});
}

/* one at a time with a pause between, as OpenStreetMap's usage policy asks */
let geoBusy = false;
async function lookupGeo(){
  if(geoBusy || !S.notify.storm.official) return;
  geoBusy = true;
  try{
    for(;;){
      const l = S.locations.find(x => x.storm && needsGeo(x));
      if(!l) break;
      let j = null;
      try{
        const r = await fetch(`${GEO_REV}?format=jsonv2&zoom=10&accept-language=ms&lat=${l.lat}&lon=${l.lon}`);
        if(r.ok) j = await r.json();
      }catch(e){}
      l.geo = geoFrom(j, l);
      save();
      paintStormPlots();
      resyncReminders();
      await new Promise(res => setTimeout(res, 1100));
    }
  }finally{ geoBusy = false; }
}

function stormPlace(l){
  const g = l.geo;
  if(!g || g.lat !== l.lat || g.lon !== l.lon) return (l.storm && S.notify.storm.official) ? t('stLooking') : '';
  if(g.none) return t('stNotMy');
  if(g.fail) return t('stGeoFail');
  return [g.district, g.state].filter(Boolean).join(', ');
}

function renderStormPlots(){
  if(!S.locations.length) return `<p class="nt-note">${t('ntNoLoc')}</p>`;
  return S.locations.map(l => {
    const place = stormPlace(l);
    return `<div class="nt-rule${l.storm ? '' : ' off'}"><span data-st="${l.id}">${sw(l.storm)}</span>
      <span class="rn">${esc(l.name)}${place ? `<small class="st-geo">${esc(place)}</small>` : ''}</span></div>`;
  }).join('');
}

function renderStorm(){
  const N = S.notify;
  return `<p class="nt-note" style="margin:-4px 0 8px">${t('stIntro')}</p>
    <div class="nt-rule"><span data-ss="official">${sw(N.storm.official)}</span><span class="rn">${t('stOfficial')}</span></div>
    <p class="nt-note" style="margin:0 0 8px">${t('stOfficialNote')}</p>
    <div class="nt-rule"><span data-ss="radar">${sw(N.storm.radar)}</span><span class="rn">${t('stRadar')}</span></div>
    <p class="nt-note" style="margin:0 0 8px">${t('stRadarNote')}</p>
    <div class="nt-rule"><span data-ss="flood">${sw(N.storm.flood)}</span><span class="rn">${t('stFlood')}</span></div>
    <p class="nt-note" style="margin:0 0 8px">${t('stFloodNote')}</p>
    <div class="nt-rule"><span data-ss="model">${sw(N.storm.model)}</span><span class="rn">${t('stModel')}</span></div>
    <p class="nt-note" style="margin:0 0 12px">${t('stModelNote')}</p>
    <h4 style="margin-top:6px">${t('stPlots')}</h4>
    <div id="st-plots">${renderStormPlots()}</div>
    ${N.storm.official ? `<p class="nt-note" style="margin-top:8px">${t('stOsm')}</p>` : ''}`;
}

/* repaints only the plot list: a lookup landing must not tear out a time
   picker the user has open elsewhere on the page */
function paintStormPlots(){
  const host = $('#st-plots'); if(!host) return;
  host.innerHTML = renderStormPlots();
  bindStormPlots();
}
function bindStormPlots(){
  $$('#st-plots [data-st]').forEach(el2 => el2.addEventListener('click', () => {
    const l = S.locations.find(x => x.id === el2.dataset.st);
    if(!l) return;
    l.storm = !l.storm;
    save(); scheduleSync();
    paintStormPlots();
    lookupGeo();
  }));
}

/* the one thing on this page that really does fire today — it proves the
   permission and the service worker path, nothing more */
function sendTestNotification(){
  const body = {body:t('ntTestBody'), icon:'icon-192.png', badge:'icon-192.png', tag:'pw-test'};
  if('serviceWorker' in navigator){
    navigator.serviceWorker.getRegistration().then(reg => {
      if(reg && reg.showNotification) return reg.showNotification(t('ntTestTitle'), body);
      new Notification(t('ntTestTitle'), body);
    }).catch(() => toast(t('ntTestFail')));
    return;
  }
  try{ new Notification(t('ntTestTitle'), body); }catch(e){ toast(t('ntTestFail')); }
}

/* ---------- 11c. Push registration ----------
   The settings live on the phone; the worker needs its own copy to know who
   to wake and when. Anything that changes the schedule re-syncs. */
const PUSH_API = 'https://comparecast-push.hockhynnwoo.workers.dev';
const VAPID_PUBLIC = 'BBjBjJlP2b9oTWJFPK1CvEXXrrafJC0xmhlbOurC6GssgQQegLTVxAtfSk-iFVYmFPtkZqGIVTJhX3uRHP9TO1M';
/* 'unknown' until a registration actually succeeds — see syncMessage() */
let syncState = 'unknown', syncTimer = null, lastSyncError = '';

function deviceId(){
  /* also replaces an id saved by the old fallback, which the server refused
     forever because it carried a '.' (notifylogic.js) */
  if(!validDeviceId(S.deviceId)){
    S.deviceId = makeDeviceId(crypto);
    save();
  }
  return S.deviceId;
}

/* Withdraw this device from the worker. The response used to go unchecked,
   so a failed withdrawal looked exactly like a successful one while the old
   schedule kept sending. 404 means there was nothing to withdraw. */
async function withdrawDevice(){
  const res = await fetch(PUSH_API + '/sub', {method:'DELETE', headers:{'Content-Type':'application/json'},
    body:JSON.stringify({id:deviceId()})});
  if(!res.ok && res.status !== 404) throw new Error('HTTP ' + res.status);
}

/* A sync that failed for a reason time can fix — the network, a server
   error, a withdrawal that did not land — tries again a few times with a
   growing gap, instead of waiting for the next time the app is opened. */
let syncRetries = 0;
function retrySync(){
  if(syncRetries >= 5) return;
  syncRetries++;
  scheduleSync(30000 * syncRetries);
}

const b64ToBytes = b64 => {
  const pad = '='.repeat((4 - b64.length % 4) % 4);
  const raw = atob((b64 + pad).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, c => c.charCodeAt(0));
};
/* The last registration the worker on the server accepted, kept where the
   service worker can read it: if the browser swaps this phone's push
   subscription while the app is closed, sw.js sends the new one in this
   body's place straight away (its 'pushsubscriptionchange'). Cleared when
   reminders are withdrawn, so a phone that turned them off is not signed up
   again behind its back. */
function pushRegStore(v){
  return new Promise(res => {
    try{
      const o = indexedDB.open('myforecast-push', 1);
      o.onupgradeneeded = () => o.result.createObjectStore('reg');
      o.onerror = () => res(false);
      o.onsuccess = () => {
        try{
          const db = o.result, tx = db.transaction('reg', 'readwrite'), st = tx.objectStore('reg');
          if(v) st.put(v, 'last'); else st.delete('last');
          tx.oncomplete = () => { db.close(); res(true); };
          tx.onerror = () => { db.close(); res(false); };
        }catch(e){ res(false); }
      };
    }catch(e){ res(false); }
  });
}
const bytesToB64 = buf => btoa(String.fromCharCode.apply(null, new Uint8Array(buf)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

/* debounced: changing four settings in a row is one registration, not four */
function scheduleSync(ms){
  clearTimeout(syncTimer);
  syncTimer = setTimeout(syncPush, ms === undefined ? 3000 : ms);
}
/* The worker keeps its own copy of the language, the units and each plot's
   model, and writes reminders from that copy. Only the reminder page used to
   re-sync, so after switching to English or °F, or changing a plot's model,
   reminders kept arriving in the old language, units or model. */
function resyncReminders(){
  if(S.notify && S.notify.enabled){ scheduleSync(); lookupGeo(); }
}

async function syncPush(){
  const done = st => { syncState = st; if($('#notify').classList.contains('on')) paintSyncStatus(); };
  if(!('serviceWorker' in navigator) || typeof Notification === 'undefined'
     || typeof PushManager === 'undefined') return done('unsupported');
  /* `ready` rather than getRegistration(): on a cold start the worker may not
     have taken control yet, and the old code silently gave up in that window */
  let reg;
  try{ reg = await navigator.serviceWorker.ready; }catch(e){ return done('nosw'); }
  if(!reg || !reg.pushManager) return done('nosw');

  /* switched off, or permission gone: withdraw rather than leave the worker
     pushing at a device that no longer wants it */
  if(!S.notify.enabled || Notification.permission !== 'granted'){
    try{
      const old = await reg.pushManager.getSubscription();
      if(old) await old.unsubscribe();
      await withdrawDevice();
      await pushRegStore(null);
    }catch(e){
      lastSyncError = (e && e.message) || 'withdraw';
      retrySync();
      return done('withdraw');
    }
    syncRetries = 0;
    return done('unknown');
  }

  /* what the worker would actually send for: ticked windows that are also
     switched on. Ticks alone used to be enough to POST, and a plot whose
     windows were all off got the whole registration rejected while the old
     schedule stayed live on the server. */
  const blocks = effectiveBlocks(S.locations, S.notify.windows, S.notify.storm);
  /* with no plot to report on, a phone still registers if it wants to hear
     about new versions */
  if(!blocks.length && !S.notify.app && !S.notify.board){
    try{ await withdrawDevice(); await pushRegStore(null); }
    catch(e){
      lastSyncError = (e && e.message) || 'withdraw';
      retrySync();
      return done('withdraw');
    }
    syncRetries = 0;
    return done('noblocks');
  }

  done('syncing');
  let sub;
  try{
    sub = await reg.pushManager.getSubscription();
    if(!sub) sub = await reg.pushManager.subscribe(
      {userVisibleOnly:true, applicationServerKey:b64ToBytes(VAPID_PUBLIC)});
  }catch(e){
    /* iOS refuses this outright unless the app was opened from the Home
       Screen, and that refusal used to vanish into a bare catch */
    lastSyncError = (e && (e.name + ': ' + e.message)) || 'subscribe';
    return done('subscribe');
  }
  try{
    const keys = sub.toJSON().keys || {};
    const body = {
      id:deviceId(),
      tz:Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      lang:S.lang,
      units:S.units,
      sub:{endpoint:sub.endpoint, keys:{p256dh:keys.p256dh, auth:keys.auth}},
      notify:{windows:S.notify.windows, rules:S.notify.rules, storm:S.notify.storm, app:S.notify.app, board:S.notify.board},
      /* the version running here, so the server does not announce it */
      appv:APP_VERSION,
      /* the plot's own zone, so "6am" means 6am at the field — right even if
         the phone is somewhere else. Falls back to the device's zone only
         when the forecast for that plot has not loaded yet. */
      blocks:blocks.map(({loc:l, windows, storm}) =>
        ({id:l.id, name:l.name, lat:l.lat, lon:l.lon, windows, storm,
          /* the district official storm warnings are matched against */
          geo:(storm && l.geo && l.geo.iso && l.geo.lat === l.lat && l.geo.lon === l.lon)
            ? {iso:l.geo.iso, state:l.geo.state, district:l.geo.district, division:l.geo.division} : undefined,
          tz:(cache[l.id] && cache[l.id].timezone) || undefined,
          /* the plot's model, so a reminder quotes the figures its page shows */
          model:l.model || S.defaultModel}))
    };
    const res = await fetch(PUSH_API + '/sub', {method:'POST',
      headers:{'Content-Type':'application/json'}, body:JSON.stringify(body)});
    if(!res.ok){
      let why = '';
      try{ why = (await res.json()).error || ''; }catch(e2){}
      lastSyncError = 'HTTP ' + res.status + (why ? ' · ' + why : '');
      /* a 4xx will not fix itself; a 5xx might */
      if(res.status >= 500) retrySync();
      return done('http' + res.status);
    }
    await pushRegStore({api:PUSH_API, vapid:VAPID_PUBLIC, body});
    lastSyncError = '';
    syncRetries = 0;
    return done(blocks.length ? 'synced' : 'noblocks');
  }catch(e){
    retrySync();
    lastSyncError = (e && (e.name + ': ' + e.message)) || 'network';
    return done('failed');
  }
}

/* ---------- 12. Model picker ---------- */
function drawModelPicker(){
  const cur = D.loc ? (D.loc.model || S.defaultModel) : S.defaultModel;
  const avail = {};
  if(D.cmp && D.cmp !== 'fail' && D.cmp.hourly){
    const single = S.compare.length === 1;
    S.compare.forEach(id => {
      const v = pick(D.cmp.hourly,'temperature_2m',id,single);
      avail[id] = !!(v && v.some(nz));
    });
  }
  $('#model-list').innerHTML = MODELS.map(m => {
    const known = avail[m.id] !== undefined;
    const ok = avail[m.id];
    return `<button class="mcard ${m.id === cur ? 'on' : ''}" data-pick="${m.id}">
      <div class="h"><span class="mdot" style="background:${m.color}"></span><b>${m.full[S.lang]}</b>
        ${m.id === cur ? '<span class="tick"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></span>' : ''}</div>
      <div class="org">${m.org[S.lang]}</div>
      <div class="ds">${m.ds[S.lang]}</div>
      ${known ? `<div class="st ${ok ? 'ok' : ''}">${ok ? t('avail') : t('unavail')}</div>` : ''}
    </button>`;
  }).join('');
  $$('#model-list [data-pick]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.pick;
    if(D.loc){
      D.loc.model = id; save(); hide(); resyncReminders();
      /* the old model's payload goes with the old choice: repainting from it
         put its numbers under the new model's badge, and kept them there if
         the refetch then failed (finding B3) */
      D.acc = null; D.ext = null; D.main = null; delete cache[D.loc.id];
      paintHead(); updateCard(D.loc.id); updatePin(D.loc.id);
      loadDetail(); fcCheckModel();
    } else {
      S.defaultModel = id; save(); hide(); drawSettings(); resyncReminders(); fcCheckModel();
    }
  }));
}

/* ---------- 13. Settings ---------- */
const UNIT_SETS = {
  temp:{icon:'<path d="M14 14.8V5a2.5 2.5 0 0 0-5 0v9.8a5 5 0 1 0 5 0z"/><path d="M11.5 9v7"/>',
        opts:[['celsius','°C'],['fahrenheit','°F']]},
  wind:{icon:'<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h8"/>',
        opts:[['kmh','km/h'],['mph','mph'],['kn','knots'],['ms','m/s']]},
  rain:{icon:'<path d="M12 3.5S6 10.2 6 14a6 6 0 0 0 12 0c0-3.8-6-10.5-6-10.5z"/>',
        opts:[['mm','mm'],['inch','in']]}
};
function unitBlock(kind, label){
  const set = UNIT_SETS[kind];
  return `<div class="uline"><svg viewBox="0 0 24 24">${set.icon}</svg><b>${label}</b></div>
    <div class="useg">${set.opts.map(([v,l]) =>
      `<button class="${S.units[kind] === v ? 'on' : ''}" data-unit="${kind}" data-val="${v}">${l}</button>`).join('')}</div>`;
}
/* row icons in Settings, drawn like the Bible app's: a tinted tile, a label,
   the current value under it, and a chevron */
const SET_IC = {
  bell:'<svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 0 1 12 0v5l1.5 2h-15z"/><path d="M10 20a2 2 0 0 0 4 0"/></svg>',
  layout:'<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="6" rx="1.5"/><rect x="4" y="14" width="7" height="6" rx="1.5"/><rect x="13" y="14" width="7" height="6" rx="1.5"/></svg>',
  info:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.6v.2"/></svg>',
  chart:'<svg viewBox="0 0 24 24"><path d="M6 19v-7M12 19V5M18 19v-10"/></svg>',
  ruler:'<svg viewBox="0 0 24 24"><rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M7 8v3M11 8v4M15 8v3M19 8v3"/></svg>'
};
const setRow = (id, ic, label, val) => `<button class="lrow" id="${id}"><span class="mi">${SET_IC[ic]}</span>
  <span class="lbl">${label}${val ? `<small>${esc(val)}</small>` : ''}</span><span class="chev">›</span></button>`;
/* Settings, top to bottom: the account and the version (as in the Bible
   app), then what is changed most (reminders and layout), the models, units,
   language, help, and sharing. Each section's title sits above its card. */
function drawSettings(){
  const body = $('#set-body');
  body.innerHTML = `
    <h4 class="set-h">${t('acctTitle')}</h4>
    <div class="group" id="acct-box"></div>
    ${verCard()}
    <div class="ver-links"><a href="#" id="set-whatsnew">${t('whatsNew')}</a></div>
    <h4 class="set-h">${t('secShow')}</h4>
    <div class="group list">
      ${setRow('set-notify', 'bell', t('ntEntry'), notifySummary())}
      ${setRow('set-layout', 'layout', t('lyEntry'), layoutSummary())}
    </div>
    <h4 class="set-h">${t('secModels')}</h4>
    <div class="group">
      <div class="sub"><b>${t('defModel')}</b><p>${t('defModelD')}</p></div>
      <div class="chiprow mchips">
        ${MODELS.map(m => `<button class="${m.id === S.defaultModel ? 'on' : ''}" data-def="${m.id}">
          <span class="mdot" style="background:${m.color}"></span>${m.short}</button>`).join('')}
      </div>
      <div class="in-row">${setRow('set-cmp', 'chart', t('cmpSection'), cmpSummary())}</div>
    </div>
    <h4 class="set-h">${t('unitSection')}</h4>
    <div class="group list">${setRow('set-units', 'ruler', t('unitSection'), unitSummary())}</div>
    <h4 class="set-h">${t('rrSection')}</h4>
    <div class="group">
      <div class="rr-row"><b id="rr-val">${rrLabel(S.radarKm)}</b>
        <input type="range" id="rr-in" min="0" max="${RADAR_KM_MAX}" step="1" value="${S.radarKm}" aria-label="${esc(t('rrSection'))}"></div>
      <div class="sub"><p>${t('rrNote')}</p></div>
    </div>
    <h4 class="set-h">${t('saSection')}</h4>
    <div class="group">
      <div class="lang-row">${['full', 'save', 'off'].map((k, i) =>
        `<button data-sanim="${k}" class="${S.skyAnim === k ? 'on' : ''}">${t('saOpts')[i]}</button>`).join('')}</div>
      <div class="sub"><p>${t('saNote')}</p></div>
    </div>
    <h4 class="set-h">${t('langSection')}</h4>
    <div class="group">
      <div class="lang-row">${[['zh', '中文'], ['en', 'English'], ['ms', 'Bahasa Melayu']].map(([k, n]) =>
        `<button data-setlang="${k}" class="${S.lang === k ? 'on' : ''}">${n}</button>`).join('')}</div>
    </div>
    <h4 class="set-h">${t('about')}</h4>
    <div class="group list">${setRow('set-about', 'info', t('aboutEntry'), '')}</div>
    <h4 class="set-h">${t('shareSec')}</h4>
    <div class="group share-set">
      <img class="qr" src="qr.svg" alt="${esc(t('qrAlt'))}" width="200" height="200">
      <p class="share-cap">${t('qrCap')}</p>
      <p class="share-url">${esc(APP_URL.replace(/^https:\/\//, ''))}</p>
      <button class="cta" id="set-share">${t('shareApp')}</button>
    </div>`;
  wireAcct();
  /* the label follows the finger; the range is saved and applied on release */
  const rr = $('#rr-in');
  rr.addEventListener('input', () => { $('#rr-val').textContent = rrLabel(+rr.value); });
  rr.addEventListener('change', () => {
    const k = +rr.value;
    if(S.radarKm === k) return;
    S.radarKm = k; save(); radarRangeChanged();
  });
  $$('#set-body [data-sanim]').forEach(b => b.addEventListener('click', () => {
    if(S.skyAnim === b.dataset.sanim) return;
    S.skyAnim = b.dataset.sanim; save(); drawSettings(); skyAnimChanged();
  }));
  $$('#set-body [data-setlang]').forEach(b => b.addEventListener('click', () => {
    if(S.lang === b.dataset.setlang) return;
    S.lang = b.dataset.setlang; save(); applyLang(); resyncReminders();
  }));
  /* one sheet swaps for the other, as every sheet change here does */
  $('#set-about').addEventListener('click', () => { drawInfo(); show('#sheet-info'); });
  $('#set-share').addEventListener('click', shareApp);
  const nb = $('#set-notify');
  /* closeSheetNow, not hide: hide() rewinds history and would race the entry
     openNotify is about to take over */
  if(nb) nb.addEventListener('click', () => { leaveSettings(); openNotify(); });
  const lb = $('#set-layout');
  if(lb) lb.addEventListener('click', () => { leaveSettings(); openLayout(); });
  body.querySelectorAll('[data-def]').forEach(b => b.addEventListener('click', () => {
    S.defaultModel = b.dataset.def; save(); drawSettings(); resyncReminders(); fcCheckModel();
  }));
  $('#set-cmp').addEventListener('click', () => { leaveSettings(); openSetPage('cmp'); });
  $('#set-units').addEventListener('click', () => { leaveSettings(); openSetPage('units'); });
}
/* Reminders, the detail-page layout, the models and the units each open from
   a row in Settings, and their Back goes one level up, to Settings, where it
   was scrolled to, as in the iPhone's own Settings. */
let setScroll = 0;
function leaveSettings(){
  setScroll = $('#set-body').scrollTop;
  closeSheetNow();
}
function backToSettings(){
  drawSettings();
  show('#sheet-set');
  $('#set-body').scrollTop = setScroll;
}
/* what the two summary rows show: the models ticked, in the app's order,
   and the three units in use */
function cmpSummary(){
  return MODELS.filter(m => S.compare.includes(m.id)).map(m => m.short).join(', ');
}
function unitSummary(){
  return ['temp', 'wind', 'rain'].map(k => {
    const o = UNIT_SETS[k].opts.find(([v]) => v === S.units[k]);
    return o ? o[1] : '';
  }).filter(Boolean).join(' \u00B7 ');
}

/* ---------- 13a. Models to compare / Units pages ----------
   Each opens from its one row in Settings, the same way Reminders and the
   detail-page layout do: a page of its own with a round Back button. */
let setPageKind = 'cmp';
function openSetPage(kind){
  setPageKind = kind;
  const page = $('#setpage');
  page.scrollTop = 0;
  page.classList.add('on');
  document.body.style.overflow = 'hidden';
  try{
    if(history.state && history.state.pw === 'sheet') history.replaceState({pw:'setpage'}, '');
    else history.pushState({pw:'setpage'}, '');
  }catch(e){}
  paintSetPage();
}
function closeSetPage(){
  $('#setpage').classList.remove('on');
  cardSkyKick();
  document.body.style.overflow = '';
}
function exitSetPage(){
  if(history.state && history.state.pw === 'setpage') history.back();
  else { closeSetPage(); backToSettings(); }
}
function paintSetPage(){
  const body = $('#sp-body');
  if(setPageKind === 'units'){
    $('#sp-title').textContent = t('unitSection');
    body.innerHTML = `<div class="group units">
      ${unitBlock('temp', t('tempU'))}${unitBlock('wind', t('windU'))}${unitBlock('rain', t('rainU'))}
    </div>`;
  }else{
    $('#sp-title').textContent = t('cmpSection');
    body.innerHTML = `<p class="nt-note sp-lead">${t('cmpD')}</p>
    <div class="group">
      ${MODELS.map(m => `<div class="row">
        <span class="mdot" style="background:${m.color}"></span>
        <span class="txt"><b>${m.short}</b><small>${m.org[S.lang]}</small></span>
        <button class="check ${S.compare.includes(m.id) ? 'on' : ''}" data-cmp="${m.id}">
          <svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7"/></svg></button></div>`).join('')}
    </div>`;
  }
  body.querySelectorAll('[data-unit]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.unit;
    if(S.units[k] === b.dataset.val) return;
    S.units[k] = b.dataset.val; save(); paintSetPage(); resyncReminders();
    Object.keys(cache).forEach(x => delete cache[x]);
    renderList(); refreshPins(); loadAll();
    if(D.loc && $('#detail').classList.contains('on')){ D.acc = null; D.ext = null; loadDetail(); }
  }));
  body.querySelectorAll('[data-cmp]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.cmp;
    if(S.compare.includes(id)){ if(S.compare.length > 1) S.compare = S.compare.filter(x => x !== id); }
    else S.compare = MODELS.map(m => m.id).filter(x => S.compare.includes(x) || x === id);
    save(); paintSetPage();
    if(D.loc && $('#detail').classList.contains('on')){
      /* the accuracy table is derived from the same model list, so it has to be
         thrown away and rebuilt too, not just the compare chart */
      D.acc = null;
      reloadCompare();
    }
  }));
}

/* ---------- 13b. Account: Sign in with Google (account.js) ---------- */
const GOOGLE_G = `<svg class="g-logo" viewBox="0 0 48 48" width="20" height="20" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>`;
/* the person's Google picture, or their first letter while it cannot load */
function acctAvatar(u, cls){
  const initial = esc((u.name || u.email || '?').trim().charAt(0).toUpperCase());
  return `<span class="${cls}"><b>${initial}</b>${u.picture ? `<img src="${esc(u.picture)}" alt="" referrerpolicy="no-referrer">` : ''}</span>`;
}
function acctFixImgs(root){
  (root || document).querySelectorAll('.acct-av img, .dock-av img').forEach(img => {
    img.onerror = () => img.remove();
    if(img.complete && !img.naturalWidth) img.remove();
  });
}
/* Signed in, the Settings button shows the Google picture instead of the
   gear, as the Bible app does. */
let dockGear = null;
function paintDockAvatar(){
  const b = $('#btn-set'); if(!b) return;
  const cur = b.querySelector('svg, .dock-av');
  if(dockGear === null && cur && cur.tagName.toLowerCase() === 'svg') dockGear = cur.outerHTML;
  const u = acctUser();
  const html = u ? acctAvatar(u, 'dock-av') : dockGear;
  if(!html || !cur) return;
  cur.insertAdjacentHTML('beforebegin', html); cur.remove();
  acctFixImgs(b);
}
/* Signing in never leaves the button stuck on "Opening Google…": after two
   minutes it gives up, and every failure says why under the button, with
   Firebase's own error code, so the next tap is the retry. */
function acctErr(btn, msg){
  let p = btn.nextElementSibling;
  if(!p || !p.classList.contains('acct-err')){
    if(!msg) return;
    p = document.createElement('p'); p.className = 'acct-err'; p.setAttribute('role', 'alert');
    btn.after(p);
  }
  if(msg) p.textContent = msg; else p.remove();
}
async function acctTapSignIn(btn){
  if(!navigator.onLine){ acctErr(btn, t('signInOffline')); return; }
  const label = btn.querySelector('span'), was = label ? label.textContent : '';
  btn.disabled = true; if(label) label.textContent = t('wWait');
  acctErr(btn, '');
  try{ await acctTimed(acctSignIn(), 120000, 'auth/timeout'); }
  catch(e){
    console.warn(e);
    const code = (e && e.code) || '';
    acctErr(btn, !navigator.onLine ? t('signInOffline')
      : code === 'auth/popup-blocked' ? t('signInBlocked')
      : code === 'auth/timeout' || code === 'auth/load-timeout' ? t('signInSlow') + ' (' + code + ')'
      : t('signInFail') + (code ? ' (' + code + ')' : ''));
  }
  finally{ if(btn.isConnected){ btn.disabled = false; if(label) label.textContent = was; } }
}
const ACCT_IC = {
  sync:'<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 0 1-14.3 4.9M4 12a8 8 0 0 1 14.3-4.9"/><path d="M18.5 3v4.2h-4.2M5.5 21v-4.2h4.2"/></svg>',
  out:'<svg viewBox="0 0 24 24"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>',
  check:'<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>'
};
/* the chip beside the name, as in the Bible app's Settings */
function acctChip(){
  const st = acctState;
  if(st === 'synced') return `<span class="st ok">${ACCT_IC.check}${t('stOk')}</span>`;
  if(st === 'syncing' || (st === 'idle' && acctOnline())) return `<span class="st busy">${ACCT_IC.sync}${t('stBusy')}</span>`;
  if(st === 'offline') return `<span class="st warn">${t('stOff')}</span>`;
  if(st === 'denied') return `<span class="st warn">${t('stDenied')}</span>`;
  if(st === 'error') return `<span class="st warn">${t('stErr')}</span>`;
  return '';
}
/* under Sync now: the date and time of the last sync that went through, and
   what syncs; or why it is not syncing */
function acctSyncLine(){
  const st = acctState;
  if(st === 'syncing') return t('syncing');
  if(st === 'offline') return t('syncOffline');
  if(st === 'error') return t('syncError');
  if(st === 'denied') return t('syncDenied');
  const at = acctLastSync();
  const when = at ? t('lastSync')(new Date(at).toLocaleString(locale(), {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false})) : t('notSynced');
  return when + ' \u00b7 ' + t('syncWhat');
}
function acctPaintSync(){
  const chip = $('#acct-st'), sub = $('#acct-sub'), now = $('#acct-now');
  if(chip) chip.innerHTML = acctChip();
  if(sub) sub.textContent = acctSyncLine();
  if(now) now.classList.toggle('spin', acctState === 'syncing');
}
let acctAskOut = false;
function wireAcct(){
  const box = $('#acct-box'); if(!box) return;
  const u = acctUser();
  if(!u) acctAskOut = false;
  box.innerHTML = u
    ? `<div class="acct">
         <div class="acct-me">${acctAvatar(u, 'acct-av')}
           <span class="acct-main"><b>${esc(u.name || u.email)}</b>${u.name && u.email ? `<small>${esc(u.email)}</small>` : ''}</span>
           <span id="acct-st">${acctChip()}</span></div>
         <button id="acct-now" class="${acctState === 'syncing' ? 'spin' : ''}"><span class="mi">${ACCT_IC.sync}</span>
           <span class="lbl">${t('syncNow')}<small id="acct-sub">${esc(acctSyncLine())}</small></span></button>
         ${acctAskOut
           ? `<div class="ask"><p><b>${t('outAskT')}</b>${t('outAsk')}</p>
               <div class="row"><button id="out-no">${t('outNo')}</button><button class="danger" id="out-yes">${t('signOut')}</button></div></div>`
           : `<button class="out" id="acct-out"><span class="mi">${ACCT_IC.out}</span><span class="lbl">${t('signOut')}</span></button>`}
       </div>`
    : `<p>${t('acctSub')}</p>
       <button class="g-btn" id="acct-in">${GOOGLE_G}<span>${t('signInG')}</span></button>`;
  acctFixImgs(box);
  const out = $('#acct-out');
  if(out) out.addEventListener('click', () => { acctAskOut = true; wireAcct(); });
  const no = $('#out-no');
  if(no) no.addEventListener('click', () => { acctAskOut = false; wireAcct(); });
  const yes = $('#out-yes');
  if(yes) yes.addEventListener('click', async () => { yes.disabled = true; acctAskOut = false; await acctSignOut(); toast(t('signedOut')); });
  const now = $('#acct-now');
  if(now) now.addEventListener('click', () => {
    if(!navigator.onLine){ acctSetState('offline'); return; }
    acctFirebase().then(() => acctSync()).catch(() => acctSetState(acctOnline() ? 'error' : 'offline'));
  });
  const inb = $('#acct-in');
  if(inb){ inb.addEventListener('click', () => acctTapSignIn(inb)); acctWarm(); }
}
/* the account's places arriving on this phone */
function acctApplyPlaces(list){
  const before = new Set(S.locations.map(l => l.id));
  S.locations = list; saveNow();
  renderList(); refreshPins();
  list.filter(l => !before.has(l.id)).forEach(loadCard);
  if(D.loc){
    const still = list.find(l => l.id === D.loc.id);
    if(!still && $('#detail').classList.contains('on')) exitDetail();
    else if(still) D.loc = still;
  }
  if(S.notify && S.notify.enabled) scheduleSync();
}
/* Settings from the account (account.js acctApplySet): the card layout, the
   reminder times and rules, the units, the default model, the models
   compared and the language. Whether
   reminders are on stays this phone's, since each phone asks its own
   permission. */
function acctApplySettings(take){
  const units = JSON.stringify(S.units), model = S.defaultModel, lang = S.lang, rkm = S.radarKm, sanim = S.skyAnim;
  if('lang' in take && typeof take.lang === 'string' && T[take.lang]) S.lang = take.lang;
  if('layout' in take) S.layout = take.layout && typeof take.layout === 'object' ? take.layout : null;
  if('reminders' in take && take.reminders && typeof take.reminders === 'object')
    S.notify = Object.assign({}, take.reminders, {enabled:!!(S.notify && S.notify.enabled)});
  if('prefs' in take && take.prefs && typeof take.prefs === 'object'){
    if(take.prefs.units && typeof take.prefs.units === 'object') S.units = Object.assign({}, take.prefs.units);
    if(Array.isArray(take.prefs.compare)) S.compare = take.prefs.compare.slice();
    if(typeof take.prefs.defaultModel === 'string') S.defaultModel = take.prefs.defaultModel;
    if('radarKm' in take.prefs) S.radarKm = take.prefs.radarKm;
    if('skyAnim' in take.prefs) S.skyAnim = take.prefs.skyAnim;
  }
  sanitizeState(); saveNow();
  if(S.lang !== lang){
    applyLang();
    if($('#welcome')) drawWelcome();
  }
  if(JSON.stringify(S.units) !== units || S.defaultModel !== model){
    Object.keys(cache).forEach(x => delete cache[x]);
    renderList(); refreshPins(); loadAll();
    if(D.loc && $('#detail').classList.contains('on')){ D.acc = null; D.ext = null; loadDetail(); }
  }else if('layout' in take && D.loc && D.main && $('#detail').classList.contains('on')) paintDetail();
  if(S.radarKm !== rkm) radarRangeChanged();
  if(S.skyAnim !== sanim) skyAnimChanged();
  if($('#layout').classList.contains('on')) paintLayout();
  if($('#notify').classList.contains('on')) paintNotify();
  if($('#setpage').classList.contains('on')) paintSetPage();
  if(openSheetId === '#sheet-set') drawSettings();
  if('reminders' in take || 'prefs' in take || S.lang !== lang) resyncReminders();
}
acctListen(kind => {
  if(kind === 'status'){ acctPaintSync(); return; }
  if(kind === 'signedin' || kind === 'user'){
    paintDockAvatar();
    if(openSheetId === '#sheet-set') wireAcct();
  }
  if(kind === 'signedin'){
    const u = acctUser();
    if($('#welcome')) closeWelcome();
    if(u) toast(t('signedIn')(u.name || u.email));
  }
});

/* The welcome page: after the splash on a first launch (and once for
   people who already use the app), Sign in with Google or carry on
   without it. Laid out like the Bible app's: the app's mark and name on
   top, what signing in gets you, one big Google button and a quiet way
   past it. The language can be chosen here too, so a first launch asks
   nothing else. */
let welcomeFirst = false;
/* Laid out like the Bible app's welcome: the icon and name on the app's own
   background, one language button at the top right that opens a short menu,
   and a sheet at the bottom with Google, "or", and starting without. */
let welcomeMenu = false;
const WL_LANGS = [['zh', '中文'], ['en', 'English'], ['ms', 'Bahasa Melayu']];
function drawWelcome(){
  const w = $('#welcome'); if(!w) return;
  const off = navigator.onLine === false;
  const cur = WL_LANGS.find(([k]) => k === S.lang) || WL_LANGS[1];
  const globe = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>';
  const drawn = w.dataset.drawn === '1';
  w.innerHTML = `
    <button class="wl-lang" id="wl-lang" aria-haspopup="true" aria-expanded="${welcomeMenu}">${globe}<span>${cur[1]}</span><b>\u25BE</b></button>
    <div class="wl-hero">
      <div class="wl-rings">${[200, 300, 410, 530].map(d => `<i style="width:${d}px;height:${d}px"></i>`).join('')}</div>
      <img src="icon-512.png" alt="">
      <h1>${esc(t('app'))}</h1>
      <p>${esc(t('wTag'))}</p>
    </div>
    <div class="wl-card${drawn ? ' still' : ''}">
      <h2>${esc(t('wTitle'))}</h2>
      <p class="wl-lead">${esc(t('wLead'))}</p>
      <button class="g-btn wl-g" id="wl-in" ${off ? 'disabled' : ''}>${GOOGLE_G}<span>${esc(t('signInG'))}</span></button>
      ${off ? `<p class="wl-off">${esc(t('signInOffline'))}</p>` : `<p class="wl-sub">${esc(t('wGSub'))}</p>`}
      <div class="wl-or">${esc(t('wOr'))}</div>
      <button class="wl-skip" id="wl-skip">${esc(t('wGuest'))}</button>
      <p class="wl-fine">${esc(t('wFoot'))}</p>
    </div>
    ${welcomeMenu ? `<div class="wl-dim" id="wl-dim"></div><div class="wl-menu" role="menu">${WL_LANGS.map(([k, n]) =>
      `<button role="menuitem" data-wlang="${k}" class="${S.lang === k ? 'on' : ''}">${n}${S.lang === k ? '<span>\u2713</span>' : ''}</button>`).join('')}</div>` : ''}`;
  w.dataset.drawn = '1';
  $('#wl-lang').addEventListener('click', () => { welcomeMenu = !welcomeMenu; drawWelcome(); });
  const dim = $('#wl-dim');
  if(dim) dim.addEventListener('click', () => { welcomeMenu = false; drawWelcome(); });
  w.querySelectorAll('[data-wlang]').forEach(b => b.addEventListener('click', () => {
    welcomeMenu = false;
    if(S.lang !== b.dataset.wlang){ S.lang = b.dataset.wlang; save(); applyLang(); }
    drawWelcome();
  }));
  const inb = $('#wl-in');
  inb.addEventListener('click', () => acctTapSignIn(inb));
  acctWarm();
  $('#wl-skip').addEventListener('click', closeWelcome);
}
function openWelcome(first){
  if($('#welcome')) return;
  welcomeFirst = !!first;
  welcomeMenu = false;
  document.body.insertAdjacentHTML('beforeend', '<div id="welcome" class="wl" role="dialog" aria-modal="true"></div>');
  drawWelcome();
  requestAnimationFrame(() => { const w = $('#welcome'); if(w) w.classList.add('on'); });
}
function closeWelcome(){
  const w = $('#welcome'); if(!w) return;
  S.welcomed = APP_VERSION; save();
  w.classList.remove('on'); w.classList.add('away');
  setTimeout(() => w.remove(), 320);
  if(movedPending) setTimeout(showMoved, 360);
  else if(!welcomeFirst) setTimeout(maybeShowReleaseNotes, 360);
}
window.addEventListener('online', () => { if($('#welcome')) drawWelcome(); });
window.addEventListener('offline', () => { if($('#welcome')) drawWelcome(); });

/* ---------- 14. Info ---------- */
const INFO = {
zh:`<h4 class="info-h">这个 App 做什么</h4>
<p class="info-p">同一个地点，全球各家气象机构给出的预报并不一样。这个 App 把它们并排画在一张图上，让你自己看差距，而不是只信一家。各家越接近，预报越可信；差距越大，越要留余地。</p>
<h4 class="info-h">四种定位方式</h4>
<ul class="info-l">
<li><b>当前位置</b>：手机 GPS 直接取点，误差一般 10–50 米。站在田里取最准。需要用 https 打开网页。</li>
<li><b>搜索城市</b>：按名字找地方，落点是市镇中心。园区离镇上远的话会有偏差。</li>
<li><b>经纬度</b>：手动输入十进制度数，最适合固定地块。南纬、西经加负号。</li>
<li><b>点地图</b>：在地图页点任意位置，直接加成地点。</li>
</ul>
<h4 class="info-h">三个分页</h4>
<ul class="info-l">
<li><b>预报</b>：主模式的实况、未来 24 小时、10 天。</li>
<li><b>对比</b>：所有勾选模式画在一张图上。按住图表左右拖，可以读出每个时刻各家的数值。</li>
<li><b>准度</b>：取各模式「提前 1 天」和「提前 3 天」对过去某段时间做的预报，跟 ECMWF ERA5 再分析同一时刻的气温相比，算平均绝对误差（MAE）。所有模式用同一组整点，数字小的那家，在这个位置预报得比较准。</li>
</ul>
<h4 class="info-h">准度那一页要怎么看</h4>
<p class="info-p">对照基准是 ECMWF 的 ERA5 再分析：把全球地面站、探空气球和卫星观测同化进模式后重算出来的历史场，气象界拿它当标准参照。ERA5 大约晚一周才发布，所以核对的是两周前到六天前这一段，页面上写的日期就是实际拿到数据的那几天。</p>
<p class="info-p">要留意三点。一、这是对<b>过去</b>的核对，不是对未来的保证。二、ERA5 本身也是模式产品，不是你园区里的实测值，不能代替雨量筒和温度计；它由 ECMWF 制作，对 ECMWF 可能略有利。三、样本只有一周多，只能当参考。读不到数据时，这页会自动改成「与共识的偏离」并写明——那是一致度，不是准确度。</p>
<h4 class="info-h">要注意的限制</h4>
<ul class="info-l">
<li>全球模式的格点在 9–25 公里之间，一个格点代表一大片区域，不等于你园区里的实测值。</li>
<li>热带的对流性阵雨尺度小、变化快，任何模式的降雨量都只能当参考。</li>
<li>降雨机率只有部分模式输出，所以对比图用的是降雨量，各家都有。</li>
<li>预报不是观测。要核对实际下了多少雨，还是得看园区的雨量筒。</li>
<li>App 不缓存天气数据。App 开着的时候断网，会继续显示已经读到的内容，并写明是几点更新的；没有网络时重新打开，就没有预报可看。</li>
</ul>`,
en:`<h4 class="info-h">What this app does</h4>
<p class="info-p">For the same spot, different national weather services produce different forecasts. This app draws them on one chart so you can see the disagreement instead of trusting a single source. When models agree, confidence is higher. When they spread apart, leave yourself more margin.</p>
<h4 class="info-h">Four ways to set a location</h4>
<ul class="info-l">
<li><b>Current location</b>: phone GPS, usually within 10–50 m. Most accurate when you stand in the field. Needs the page opened over https.</li>
<li><b>Search city</b>: finds a place by name, but lands on the town centre.</li>
<li><b>Coordinates</b>: decimal degrees, best for a fixed plot. Minus sign for south and west.</li>
<li><b>Tap the map</b>: tap anywhere on the map page to add that exact spot.</li>
</ul>
<h4 class="info-h">The three tabs</h4>
<ul class="info-l">
<li><b>Forecast</b>: current conditions, next 24 hours and 10 days from the main model.</li>
<li><b>Compare</b>: every ticked model on one chart. Drag across the chart to read each model's value at that time.</li>
<li><b>Accuracy</b>: the forecasts each model made 1 day and 3 days ahead for a recent past stretch, compared with ECMWF ERA5 reanalysis at the same hour and scored as mean absolute error. Every model is scored on the same hours; the smaller figure forecast better at this location.</li>
</ul>
<h4 class="info-h">How to read the accuracy tab</h4>
<p class="info-p">The reference is ECMWF ERA5 reanalysis: a recomputed history of the atmosphere after assimilating surface stations, radiosondes and satellites worldwide. It is the standard reference in meteorology. ERA5 is published about a week late, so the check covers roughly two weeks back to six days back, and the dates shown are the ones that actually came back.</p>
<p class="info-p">Three things to keep in mind. It checks the <b>past</b> and promises nothing about the future. ERA5 is itself a model product, not a measurement at your plot, so it does not replace your rain gauge and thermometer; it is made by ECMWF and may slightly favour ECMWF. And little more than a week of data is indicative, not a ranking. If the data cannot be read, the tab falls back to distance from the multi-model consensus and says so — that is agreement, not accuracy.</p>
<h4 class="info-h">Limits worth knowing</h4>
<ul class="info-l">
<li>Global models run on 9–25 km grid cells. One cell covers a wide area and is not a measurement at your plot.</li>
<li>Tropical convective showers are small and fast. Rainfall totals from any model are indicative only.</li>
<li>Rain probability is produced by only some models, so the compare chart uses rainfall, which all models report.</li>
<li>A forecast is not an observation. To know what actually fell, read your rain gauge.</li>
<li>The app never caches weather data. If the connection drops while it is open, it keeps showing what it already loaded, with the time it was updated; opened with no connection, it has no forecast to show.</li>
</ul>`,
ms:`<h4 class="info-h">Apa aplikasi ini buat</h4>
<p class="info-p">Untuk tempat yang sama, agensi cuaca berbeza memberi ramalan berbeza. Aplikasi ini melukis semuanya dalam satu carta supaya anda nampak jurangnya, bukan hanya percaya satu sumber. Bila model sepakat, keyakinan lebih tinggi. Bila jurang lebar, beri lebih ruang dalam perancangan.</p>
<h4 class="info-h">Empat cara tetapkan lokasi</h4>
<ul class="info-l">
<li><b>Lokasi semasa</b>: GPS telefon, biasanya 10–50 m. Paling tepat bila anda berdiri di ladang. Perlu halaman dibuka melalui https.</li>
<li><b>Cari bandar</b>: cari ikut nama, tetapi jatuh di pusat pekan.</li>
<li><b>Koordinat</b>: darjah perpuluhan, sesuai untuk petak tetap. Tanda tolak untuk selatan dan barat.</li>
<li><b>Ketik peta</b>: ketik mana-mana tempat pada halaman peta.</li>
</ul>
<h4 class="info-h">Tiga tab</h4>
<ul class="info-l">
<li><b>Ramalan</b>: keadaan semasa, 24 jam dan 10 hari akan datang daripada model utama.</li>
<li><b>Banding</b>: semua model bertanda dalam satu carta. Seret pada carta untuk baca nilai setiap model.</li>
<li><b>Ketepatan</b>: ramalan yang dibuat setiap model 1 hari dan 3 hari lebih awal bagi satu tempoh lepas, dibandingkan dengan analisis semula ERA5 ECMWF pada jam yang sama dan dikira sebagai ralat mutlak purata. Semua model dinilai pada jam yang sama; angka lebih kecil meramal lebih tepat di lokasi ini.</li>
</ul>
<h4 class="info-h">Cara baca tab ketepatan</h4>
<p class="info-p">Rujukannya ialah analisis semula ERA5 ECMWF: sejarah atmosfera yang dikira semula selepas mengasimilasi stesen permukaan, belon radiosonde dan satelit seluruh dunia. Ia rujukan piawai dalam meteorologi. ERA5 diterbitkan kira-kira seminggu lewat, jadi semakan meliputi lebih kurang dua minggu hingga enam hari lepas, dan tarikh yang dipaparkan ialah tarikh data yang benar-benar diterima.</p>
<p class="info-p">Tiga perkara. Ia menyemak masa <b>lepas</b>, bukan jaminan masa depan. ERA5 sendiri produk model, bukan ukuran di petak anda, jadi ia tidak ganti tolok hujan dan termometer; ia dihasilkan oleh ECMWF dan mungkin sedikit memihak kepada ECMWF. Data lebih sedikit daripada dua minggu hanya panduan, bukan kedudukan rasmi. Jika data tidak dapat dibaca, tab ini beralih kepada jarak dari konsensus dan menyatakannya — itu persetujuan, bukan ketepatan.</p>
<h4 class="info-h">Had yang perlu diingat</h4>
<ul class="info-l">
<li>Model global guna sel grid 9–25 km. Satu sel meliputi kawasan luas, bukan ukuran di petak anda.</li>
<li>Hujan perolakan tropika kecil dan cepat berubah. Jumlah hujan hanya panduan.</li>
<li>Peluang hujan hanya dikeluarkan sebahagian model, jadi carta banding guna jumlah hujan.</li>
<li>Ramalan bukan cerapan. Untuk tahu jumlah sebenar, baca tolok hujan anda.</li>
<li>Aplikasi tidak menyimpan cache data cuaca. Jika sambungan terputus semasa ia dibuka, ia terus memaparkan data yang sudah dimuatkan berserta masa kemas kini; jika dibuka tanpa sambungan, tiada ramalan untuk dipaparkan.</li>
</ul>`};
const SOURCES = [
  {n:'Open-Meteo', d:{zh:'预报 API · 8 个模式 · 城市地理编码 · 定时提醒和模式雷雨提醒用的预报 · 地图上的 12 小时降雨预报（用地图上那个地点选的模式，没有存过的地点就用默认模式；CC BY 4.0）· 卡片和详情页「现在」的温度、风、湿度也是模式算出这一刻的值，不是气象站实测· 空气质量（CAMS 模式）',en:'Forecast API · 8 models · geocoding · the forecasts behind reminders and the model thunderstorm heads-up · the 12-hour rain forecast on the map (the model of the place in view, or your default model; CC BY 4.0) · the temperature, wind and humidity shown for Now on cards and pages are the model\u2019s value for this moment, not a weather-station reading · air quality (CAMS model)',ms:'API ramalan · 8 model · geokod · ramalan untuk peringatan dan isyarat ribut petir model · ramalan hujan 12 jam pada peta (model lokasi dalam paparan, atau model lalai anda; CC BY 4.0) · suhu, angin dan kelembapan Kini pada kad dan halaman ialah nilai model bagi masa ini, bukan bacaan stesen cuaca · kualiti udara (model CAMS)'}, u:'https://open-meteo.com/'},
  {n:'ECMWF ERA5', d:{zh:'再分析资料 · 准度核对的对照基准',en:'Reanalysis · reference for the accuracy check',ms:'Analisis semula · rujukan semakan ketepatan'}, u:'https://climate.copernicus.eu/climate-reanalysis'},
  {n:'ECMWF IFS', d:{zh:'欧洲中期天气预报中心 · 开放数据 CC-BY 4.0',en:'ECMWF open data · CC-BY 4.0',ms:'Data terbuka ECMWF · CC-BY 4.0'}, u:'https://www.ecmwf.int/'},
  {n:'NOAA GFS', d:{zh:'美国国家海洋和大气管理局',en:'US National Oceanic and Atmospheric Administration',ms:'NOAA Amerika Syarikat'}, u:'https://www.noaa.gov/'},
  {n:'DWD ICON', d:{zh:'德国气象局',en:'Deutscher Wetterdienst, Germany',ms:'Perkhidmatan Cuaca Jerman'}, u:'https://www.dwd.de/'},
  {n:'ECCC GEM', d:{zh:'加拿大环境部',en:'Environment and Climate Change Canada',ms:'Alam Sekitar Kanada'}, u:'https://weather.gc.ca/'},
  {n:'Météo-France ARPEGE', d:{zh:'法国气象局',en:'Météo-France',ms:'Météo-France'}, u:'https://meteofrance.com/'},
  {n:'JMA', d:{zh:'日本气象厅',en:'Japan Meteorological Agency',ms:'Agensi Meteorologi Jepun'}, u:'https://www.jma.go.jp/'},
  {n:'UKMO', d:{zh:'英国气象局',en:'UK Met Office',ms:'Met Office UK'}, u:'https://www.metoffice.gov.uk/'},
  {n:'MetMalaysia', d:{zh:'马来西亚气象局 · 雷暴和连续降雨警告 · 地图上的雷达图层（全国 12 个雷达的拼图，每 10 分钟一帧），以及本 App 由它按雨的移动往前推算的 1 小时降雨预报（推算是 App 做的，不是气象局的预报）',en:'Malaysian Meteorological Department · thunderstorm and continuous rain warnings · the radar layer on the map (composite of 12 radars, a frame every 10 minutes) and the 1-hour rain forecast this app carries forward from it (the app does the carrying forward; it is not MetMalaysia\u2019s forecast)',ms:'Jabatan Meteorologi Malaysia · amaran ribut petir dan hujan berterusan · lapisan radar pada peta (komposit 12 radar, satu imej setiap 10 minit) dan ramalan hujan 1 jam yang diunjurkan daripadanya oleh aplikasi ini (bukan ramalan MetMalaysia)'}, u:'https://www.met.gov.my/'},
  {n:'JMA Himawari', d:{zh:'日本气象厅 · 地图上的卫星图层（Himawari-9，红外和可见光，每 10 分钟一张）· 出典：気象庁ホームページ',en:'Japan Meteorological Agency · the satellite layer on the map (Himawari-9, infrared and visible, every 10 minutes) · 出典：気象庁ホームページ',ms:'Agensi Meteorologi Jepun · lapisan satelit pada peta (Himawari-9, inframerah dan cahaya nampak, setiap 10 minit) · 出典：気象庁ホームページ'}, u:'https://www.jma.go.jp/bosai/map.html#contents=himawari'},
  {n:'data.gov.my', d:{zh:'马来西亚政府开放数据平台 · 提供 MetMalaysia 雷暴警告的接口',en:'Malaysian government open data portal · serves MetMalaysia\u2019s thunderstorm warnings',ms:'Portal data terbuka kerajaan Malaysia · menyediakan amaran ribut petir MetMalaysia'}, u:'https://data.gov.my/'},
  {n:'JPS Public Infobanjir', d:{zh:'灌溉与排水局 · 全国河流水位站和警戒水位',en:'Department of Irrigation and Drainage · river-level stations and their warning levels',ms:'Jabatan Pengairan dan Saliran · stesen paras sungai dan paras amarannya'}, u:'https://publicinfobanjir.water.gov.my/'},
  {n:'OpenStreetMap', d:{zh:'地块所在的州和区（Nominatim 查询）· © OpenStreetMap 贡献者',en:'The state and district of each location (Nominatim) · © OpenStreetMap contributors',ms:'Negeri dan daerah setiap lokasi (Nominatim) · © penyumbang OpenStreetMap'}, u:'https://www.openstreetmap.org/copyright'},
  {n:'Esri', d:{zh:'地图底图：World Imagery、World Street Map、Dark Gray Canvas、边界与地名 · Esri、Maxar、Earthstar Geographics 及 GIS 用户社群',en:'Basemaps: World Imagery, World Street Map, Dark Gray Canvas, Boundaries & Places · Esri, Maxar, Earthstar Geographics and the GIS user community',ms:'Peta asas: World Imagery, World Street Map, Dark Gray Canvas, Sempadan & Tempat · Esri, Maxar, Earthstar Geographics dan komuniti pengguna GIS'}, u:'https://www.esri.com/'}
];
function drawInfo(){
  $('#info-body').innerHTML = INFO[S.lang] + `
    <div class="group" style="margin-top:22px"><h4>${t('dataSrc')}</h4>
      ${SOURCES.map(s => `<a class="src" href="${s.u}" target="_blank" rel="noopener">
        <span style="flex:1"><b>${s.n}</b><small>${s.d[S.lang]}</small></span><span class="go">↗</span></a>`).join('')}
    </div>
    <div class="group"><h4>${t('privTitle')}</h4>
      ${t('privItems').map(x => `<p style="margin-bottom:9px">${esc(x)}</p>`).join('')}
    </div>
    <div class="group"><h4>${t('about')}</h4>
      <p style="margin-bottom:4px">${t('app')} · ${t('version')} ${APP_VERSION} · ${esc(RELEASES[0].date + (RELEASES[0].time ? ' ' + RELEASES[0].time : ''))} · <a href="#" id="rel-all">${t('relAll')}</a></p>
      <p class="credit">Created by Bryan Woo</p>
      <div class="share-card">
        <img class="qr" src="qr.svg" alt="${esc(t('qrAlt'))}" width="200" height="200">
        <p class="share-cap">${t('qrCap')}</p>
        <p class="share-url">${esc(APP_URL.replace(/^https:\/\//, '').replace(/\/$/, ''))}</p>
        <button class="cta ghost" id="share-app">${t('shareApp')}</button>
      </div>
    </div>`;
  $('#share-app').addEventListener('click', shareApp);
}

/* Where the app lives. qr.svg encodes exactly this address — regenerate it
   (README) if the address ever changes. */
const APP_URL = 'https://bryanwoo988.github.io/MYForecast/';
/* for someone who is not standing next to you: the phone's own share sheet,
   or the link copied where there is none */
async function shareApp(){
  if(navigator.share){
    try{ await navigator.share({title:t('app'), text:t('shareText'), url:APP_URL}); }catch(e){}
    return;
  }
  try{ await navigator.clipboard.writeText(APP_URL); toast(t('linkCopied')); }
  catch(e){ toast(APP_URL); }
}

/* ---------- 14c. Moved from CompareCast ----------
   The old /CompareCast/ address forwards here with ?from=comparecast. People
   who come that way are still on the old home screen icon or bookmark, so
   they get a sheet on how to add the new one. It shows each time they come
   through the old address, since using the new icon is what ends it. */
let movedPending = false;
function takeMovedFlag(){
  const q = new URLSearchParams(location.search);
  if(q.get('from') !== 'comparecast') return;
  movedPending = true;
  q.delete('from');
  const rest = q.toString();
  try{ history.replaceState(history.state, '', location.pathname + (rest ? '?' + rest : '') + location.hash); }catch(e){}
}
function showMoved(){
  if(!movedPending) return;
  movedPending = false;
  const steps = [acctUser() ? t('movedSignedIn') : t('movedSignIn')].concat(t('movedSteps'));
  $('#moved-body').innerHTML = `
    <p class="moved-lead">${esc(t('movedLead'))}</p>
    <ol class="rel-l">${steps.map(x => `<li>${esc(x)}</li>`).join('')}</ol>
    <div class="share-card">
      <p class="share-url">${esc(APP_URL.replace(/^https:\/\//, '').replace(/\/$/, ''))}</p>
      <button class="cta ghost" id="moved-copy">${esc(t('movedCopy'))}</button>
    </div>`;
  $('#moved-copy').addEventListener('click', async () => {
    try{ await navigator.clipboard.writeText(APP_URL); toast(t('linkCopied')); }
    catch(e){ toast(APP_URL); }
  });
  show('#sheet-moved');
}
$('#moved-done').addEventListener('click', hide);

/* ---------- 14b. Release notes ----------
   An update lands by itself — the service worker swaps the shell and the next
   load is simply different. Without this the user has no idea anything moved,
   which is exactly what happened when the version in About stayed at 2.0. */
function drawReleases(list){
  $('#rel-body').innerHTML = list.map(r => `
    <div class="rel-v"><b>${esc(r.v)}</b>${r.date ? `<small>${esc(r.date + (r.time ? ' ' + r.time : ''))}</small>` : ''}</div>
    <ul class="rel-l">${(r[S.lang] || r.en).map(x => `<li>${esc(x)}</li>`).join('')}</ul>`).join('');
}

function maybeShowReleaseNotes(){
  const seen = S.seenVersion;
  /* a genuinely new install has nothing to catch up on; someone who already
     has locations but no record predates this feature, and does */
  const returning = S.locations.length > 0;
  if(seen === APP_VERSION){ return; }
  const list = notesSince(RELEASES, seen).slice(0, 4);
  S.seenVersion = APP_VERSION;
  save();
  if(!list.length || (!seen && !returning)) return;
  drawReleases(list);
  setTimeout(() => show('#sheet-rel'), 900);
}

$('#rel-done').addEventListener('click', hide);
/* About → the whole list, any time */
document.addEventListener('click', e => {
  if(!e.target.closest('#rel-all, #set-whatsnew')) return;
  e.preventDefault();
  drawReleases(RELEASES);
  show('#sheet-rel');
});

/* ---------- 15. Tabs, language, boot ---------- */
function setTab(which){
  const s = which === 'saved';
  $('#tab-saved').classList.toggle('on', s);
  $('#tab-map').classList.toggle('on', !s);
  $('#pane-saved').classList.toggle('on', s);
  $('#pane-map').classList.toggle('on', !s);
  /* the mode first: the subtitle reads it, and used to read the old one,
     so a map that failed to load was left titled "My Locations" */
  document.body.classList.toggle('map-mode', !s);
  updateSub();
  if(s && P.on) exitPlace();
  if(s){ ovlPause(); cardSkyRun(); }
  if(!s){ openMap(); fcCheckModel(); }
}
$('#tab-saved').addEventListener('click', () => setTab('saved'));
$('#tab-map').addEventListener('click', () => setTab('map'));
$('#btn-set').addEventListener('click', () => { drawSettings(); show('#sheet-set'); });
$('#btn-inbox').addEventListener('click', openInbox);

function applyLang(){
  document.documentElement.lang = S.lang;
  $('#app-name').textContent = t('app');
  document.title = t('app');
  $('#app-sub').textContent = $('#pane-saved').classList.contains('on') ? t('subSaved') : t('subMap');
  $$('[data-t]').forEach(n => n.textContent = t(n.dataset.t));
  $('#q').placeholder = t('searchPh');
  $('#m-name').placeholder = t('namePh');
  if(!$('#q').value) $('#q-out').innerHTML = `<p class="searching">${t('searchEmpty')}</p>`;
  renderList(); refreshPins();
  if(map) $('#map-foot').textContent = t('mapHint');
  if(map){ drawOvlButton(); if(OVL.frames.length) drawOvlBar(); }
  if($('#map-q')) $('#map-q').placeholder = t('mapSearchPh');
  if($('#map-rail')) bindRail();
  drawBasemapSwitch();
  if(openSheetId === '#sheet-info') drawInfo();
  if(openSheetId === '#sheet-set') drawSettings();
  if(openSheetId === '#sheet-model') drawModelPicker();
  if(openSheetId === '#sheet-inbox') drawInbox();
  if($('#detail').classList.contains('on')){ paintHead(); paintDetail(); }
}

window.addEventListener('online', () => { loadAll(); });
window.addEventListener('offline', () => toast(t('offline')));
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if(!$('#detail').classList.contains('on') || !D.main) return;
    /* the SVG is laid out in pixels, so a rotation has to redraw both charts */
    buildChart('#ch-temp', {vari:'temp', fill:true, marks:true});
    buildChart('#ch-prob', {vari:'prob', fill:true, marks:false, yRange:[0,100]});
  }, 160);
});
window.addEventListener('popstate', () => {
  if(openSheetId){
    /* the phone's own back on a sheet opened from another sheet: back to that
       one, which needs its history entry again */
    if(sheetStack.length){ sheetBack(); try{ history.pushState({pw:'sheet'}, ''); }catch(e){} }
    else closeSheetNow();
    return;
  }
  if($('#layout').classList.contains('on')){ closeLayout(); backToSettings(); return; }
  if($('#setpage').classList.contains('on')){ closeSetPage(); backToSettings(); return; }
  if($('#notify').classList.contains('on')){ closeNotify(); backToSettings(); return; }
  if($('#detail').classList.contains('on')){ closeDetail(); backToDetailSheet(); }
});

/* A reminder about a single plot opens that plot when tapped: the service
   worker either opens the app with ?loc= or, if it is already open, sends a
   message. Anything else on screen is closed first so the plot is what shows. */
/* An update reloads the page; this puts the user back where they were. */
function resumeAfterUpdate(){
  let r = null;
  try{ r = JSON.parse(sessionStorage.getItem('pw:resume') || 'null'); sessionStorage.removeItem('pw:resume'); }catch(e){}
  if(!r) return;
  if(r.map) setTab('map');
  if(r.loc && S.locations.some(l => l.id === r.loc)){
    openDetail(r.loc);
    if(r.day > 0) D.day = r.day;
  }
}
function openFromNotice(id){
  if(!id) return;
  try{ history.replaceState(history.state, '', location.pathname); }catch(e){}
  if(!S.locations.some(l => l.id === id)) return;
  if(openSheetId) closeSheetNow();
  if($('#notify').classList.contains('on')) closeNotify();
  if($('#layout').classList.contains('on')) closeLayout();
  if($('#setpage').classList.contains('on')) closeSetPage();
  openDetail(id);
}
/* A reminder about several plots, shown in full. The banner only ever shows
   its first few lines, whatever the phone; this page lists every plot the
   reminder covered with its complete figures, worst first, each one a way
   into that plot. */
function showNotice(n, fromInbox){
  if(!n || typeof n !== 'object') return;
  if(openSheetId && !fromInbox) closeSheetNow();
  if($('#notify').classList.contains('on')) closeNotify();
  if($('#layout').classList.contains('on')) closeLayout();
  if($('#setpage').classList.contains('on')) closeSetPage();
  $('#notice-title').textContent = String(n.title || '');
  const when = typeof n.at === 'number'
    ? new Date(n.at).toLocaleString(locale(), {month:'short', day:'numeric', hour:'2-digit', minute:'2-digit', hour12:false}) : '';
  let html = when ? `<p class="nt-when">${esc(t('noticeAt')(when))}</p>` : '';
  const rows = Array.isArray(n.detail) ? n.detail.filter(x => x && typeof x === 'object') : [];
  if(rows.length){
    html += rows.map(x => {
      const here = S.locations.some(l => l.id === x.id);
      return `<button class="nrow" data-notice-loc="${esc(String(x.id || ''))}"${here ? '' : ' disabled'}>
        <span class="nt"><b>${esc(String(x.name || ''))}</b><small>${esc(here ? String(x.text || '') : t('noticeGone'))}</small></span>
        ${here ? '<span class="go">›</span>' : ''}</button>`;
    }).join('');
  } else {
    /* sent before reminders carried the full detail: the text is all there is */
    html += `<p class="nbody">${esc(String(n.body || ''))}</p>`;
  }
  if(n.more > 0) html += `<p class="nt-note">${esc(t('noticeMore')(n.more))}</p>`;
  $('#notice-body').innerHTML = html;
  $$('#notice-body [data-notice-loc]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.noticeLoc;
    if(S.locations.some(l => l.id === id)) detailFromSheet(id);
  }));
  show('#sheet-notice');
}
$('#notice-done').addEventListener('click', hide);
/* ---------- 13c. Past notifications ----------
   Filed by the service worker as each push arrives (inbox.js); this only
   reads them. Opening the list marks everything read. */
let inboxCache = [];
async function readInbox(){
  if(typeof indexedDB === 'undefined' || typeof inboxAll !== 'function') return [];
  try{ return await inboxAll(); }catch(e){ return []; }
}
async function refreshInboxBadge(){
  inboxCache = await readInbox();
  const n = unreadCount(inboxCache), b = $('#inbox-badge');
  b.textContent = n > 99 ? '99+' : String(n);
  b.classList.toggle('hide', !n);
  try{ if(navigator.setAppBadge) n ? navigator.setAppBadge(n) : navigator.clearAppBadge(); }catch(e){}
}
/* today: the time; yesterday: the word and the time; older: the date too */
function inboxWhen(ms){
  const d = new Date(ms), now = new Date(), p = x => String(x).padStart(2, '0');
  const hm = `${p(d.getHours())}:${p(d.getMinutes())}`;
  const day = x => `${x.getFullYear()}-${p(x.getMonth() + 1)}-${p(x.getDate())}`;
  if(day(d) === day(now)) return hm;
  const y = new Date(now); y.setDate(now.getDate() - 1);
  if(day(d) === day(y)) return `${t('yesterday')} ${hm}`;
  return `${day(d)} ${hm}`;
}
/* ----- Notice board (the second tab of this sheet) -----
   InfoBanjir's posters through the push worker (it says why), and
   MetMalaysia's warnings in force straight from data.gov.my, with a way
   out to both websites. Read when the tab is opened, kept two minutes. */
const BOARD_SITE_JPS = 'https://publicinfobanjir.water.gov.my/', BOARD_SITE_MET = 'https://www.met.gov.my/';
const WARN_URL = 'https://api.data.gov.my/weather/warning/?limit=50';
let ibTab = 'inbox';
const BD = {at:0, jps:null, met:null, busy:false};
const boardFileUrl = name => PUSH_API + '/board/file?n=' + encodeURIComponent(name);
const boardWhen = s => (typeof s === 'string' && s.length >= 16) ? `${+s.slice(8, 10)}/${+s.slice(5, 7)} ${s.slice(11, 16)}` : '';
async function loadBoard(force){
  if(BD.busy || (!force && Date.now() - BD.at < 120000 && BD.jps && BD.met)) return;
  BD.busy = true;
  const jps = fetchJson(PUSH_API + '/board', 20000).then(j => (j && Array.isArray(j.items) ? j.items : 'fail')).catch(() => 'fail');
  const met = fetchJson(WARN_URL, 20000).then(list => {
    if(!Array.isArray(list)) return 'fail';
    const now = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 16);
    /* warnings over land: the strong wind and rough seas warnings are for
       the sea, and "No Advisory" is not a warning */
    return list.filter(w => w && w.valid_to && String(w.valid_to).slice(0, 16) > now
        && !/rough seas|laut bergelora|no advisory|tiada nasihat/i.test(String((w.warning_issue || {}).title_en) + ' ' + String((w.warning_issue || {}).title_bm)))
      .sort((a, b) => String(b.warning_issue && b.warning_issue.issued).localeCompare(String(a.warning_issue && a.warning_issue.issued)));
  }).catch(() => 'fail');
  [BD.jps, BD.met] = await Promise.all([jps, met]);
  BD.at = Date.now(); BD.busy = false;
  if(openSheetId === '#sheet-inbox' && ibTab === 'board') drawInbox();
}
function boardHtml(){
  const sec = (h, inner) => `<h4 class="bd-h">${h}</h4>${inner}`;
  const jps = BD.jps === null ? `<p class="bd-note">${t('bdLoading')}</p>`
    : BD.jps === 'fail' ? `<p class="bd-note">${t('bdFail')}</p>`
    : !BD.jps.length ? `<p class="bd-note">${t('bdNone')}</p>`
    : `<p class="bd-note">${t('bdTapPoster')}</p>` + BD.jps.map(x => {
        const label = x.title || [x.kind === 'forecast' ? t('bdForecast') : t('bdNotice')].concat(x.states.length ? [x.states.join(', ')] : []).join(' · ');
        const url = boardFileUrl(x.name);
        return `<div class="bd-item"><b>${esc(label)}</b>
          <small>${t('bdUp')} ${esc(boardWhen(x.at))}${x.to ? ` · ${t('bdDown')} ${esc(boardWhen(x.to))}` : ''}</small>
          ${x.mime && x.mime.startsWith('image/')
            ? `<a href="${esc(url)}" target="_blank" rel="noopener"><img src="${esc(url)}" alt="${esc(label)}" loading="lazy"></a>`
            : `<a class="bd-link" href="${esc(url)}" target="_blank" rel="noopener">${esc(x.name)}</a>`}</div>`;
      }).join('');
  const lang = S.lang === 'ms' ? 'bm' : 'en';
  const met = BD.met === null ? `<p class="bd-note">${t('bdLoading')}</p>`
    : BD.met === 'fail' ? `<p class="bd-note">${t('bdFail')}</p>`
    : !BD.met.length ? `<p class="bd-note">${t('bdMetNone')}</p>`
    : BD.met.map(w => {
        const wi = w.warning_issue || {};
        return `<div class="bd-item"><b>${esc(wi['title_' + lang] || wi.title_en || '')}</b>
          <small>${t('bdValid')} ${esc(boardWhen(String(w.valid_from || '').replace('T', ' ')))} – ${esc(boardWhen(String(w.valid_to || '').replace('T', ' ')))}</small>
          <p>${esc(w['text_' + lang] || w.text_en || '')}</p></div>`;
      }).join('');
  return sec(t('bdJps'), jps) + `<a class="cta ghost bd-out" href="${BOARD_SITE_JPS}" target="_blank" rel="noopener">${t('bdOpenJps')}</a>`
    + sec(t('bdMet'), met) + `<a class="cta ghost bd-out" href="${BOARD_SITE_MET}" target="_blank" rel="noopener">${t('bdOpenMet')}</a>`
    + `<p class="hint" style="margin-top:14px">${t('bdSrc')}</p>`;
}
function inboxTabs(){
  return `<div class="ib-tabs"><button data-ibt="inbox" class="${ibTab === 'inbox' ? 'on' : ''}">${t('bdInbox')}</button>
    <button data-ibt="board" class="${ibTab === 'board' ? 'on' : ''}">${t('bdTab')}</button></div>`;
}
function bindInboxTabs(){
  $$('#inbox-body [data-ibt]').forEach(b => b.addEventListener('click', () => {
    ibTab = b.dataset.ibt;
    drawInbox();
    if(ibTab === 'board') loadBoard();
  }));
}
async function openBoard(){
  ibTab = 'board';
  await openInbox();
  loadBoard(true);
}

function drawInbox(){
  const list = inboxCache;
  $('#inbox-clear').classList.toggle('hide', !list.length || ibTab !== 'inbox');
  $('#sheet-inbox h3').textContent = ibTab === 'board' ? t('bdTab') : t('inboxTitle');
  if(ibTab === 'board'){
    $('#inbox-body').innerHTML = inboxTabs() + boardHtml();
    bindInboxTabs();
    return;
  }
  $('#inbox-body').innerHTML = inboxTabs() + (list.length
    ? list.map((e, i) => `<button class="ib-item${e.read ? '' : ' unread'}" data-ib="${i}">
        <span class="ib-top"><b>${esc(e.title)}</b><time>${esc(inboxWhen(e.at))}</time></span>
        ${e.body ? `<p>${esc(e.body)}</p>` : ''}</button>`).join('')
    : `<p class="ib-empty">${esc(t('inboxEmpty')).split('\n').join('<br>')}</p>`)
    + `<p class="hint" style="margin-top:14px">${t('inboxNote')}</p>`;
  bindInboxTabs();
  $$('#inbox-body [data-ib]').forEach(b => b.addEventListener('click', () => {
    const e = list[+b.dataset.ib];
    if(!e) return;
    /* one plot opens it, the way tapping the banner does; several open the
       full list of them */
    if(e.loc && S.locations.some(l => l.id === e.loc)){ detailFromSheet(e.loc); return; }
    showNotice({title:e.title, body:e.body, detail:e.detail, more:e.more, at:e.at}, true);
  }));
}
async function openInbox(){
  inboxCache = await readInbox();
  drawInbox();
  show('#sheet-inbox');
  if(unreadCount(inboxCache)){
    try{ inboxCache = await inboxMarkRead(''); }catch(e){}
    refreshInboxBadge();
  }
}
$('#inbox-clear').addEventListener('click', async () => {
  try{ await inboxClear(); }catch(e){}
  inboxCache = [];
  drawInbox(); refreshInboxBadge(); toast(t('inboxCleared'));
});
document.addEventListener('visibilitychange', () => { if(!document.hidden) refreshInboxBadge(); });

/* opened by tapping a reminder while the app was closed: the service worker
   parked it, because it is too long for a URL */
async function openParkedNotice(){
  try{ history.replaceState(history.state, '', location.pathname); }catch(e){}
  try{
    const c = await caches.open('pw-notice'), r = await c.match('./__notice');
    if(!r) return;
    const n = await r.json();
    await c.delete('./__notice');
    showNotice(n);
  }catch(e){}
}
if('serviceWorker' in navigator)
  navigator.serviceWorker.addEventListener('message', e => {
    if(!e.data) return;
    if(e.data.type === 'open-loc') openFromNotice(String(e.data.loc || ''));
    if(e.data.type === 'open-notice') showNotice(e.data.notice);
    if(e.data.type === 'open-board') openBoard();
    if(e.data.type === 'inbox'){ refreshInboxBadge(); if(openSheetId === '#sheet-inbox') drawInbox(); }
  });

/* Whatever storage handed back, made safe to run on. Broken JSON was always
   handled; valid JSON of the wrong shape — {locations:[null]}, {units:'x'} —
   crashed startup before a single plot was drawn (finding B13). */
function sanitizeState(){
  S.locations = cleanLocations(S.locations);
  S.locations.forEach(l => { if(l.model && !MODELS.some(m => m.id === l.model)) delete l.model; });
  S.compare = (Array.isArray(S.compare) ? S.compare : []).filter(id => MODELS.some(m => m.id === id));
  if(!S.compare.length) S.compare = MODELS.map(m => m.id);
  if(!MODELS.some(m => m.id === S.defaultModel)) S.defaultModel = 'best_match';
  const OK = {temp:['celsius','fahrenheit'], wind:['kmh','mph','kn','ms'], rain:['mm','inch']};
  const FB = {temp:'celsius', wind:'kmh', rain:'mm'};
  if(!S.units || typeof S.units !== 'object' || Array.isArray(S.units)) S.units = {};
  Object.keys(OK).forEach(k => { if(!OK[k].includes(S.units[k])) S.units[k] = FB[k]; });
  if(!T[S.lang]) S.lang = 'zh';
  if(!BASEMAPS[S.basemap]) S.basemap = 'sat';
  if(!(Number.isInteger(S.radarKm) && S.radarKm >= 0 && S.radarKm <= RADAR_KM_MAX)) S.radarKm = 0;
  if(!['full', 'save', 'off'].includes(S.skyAnim)) S.skyAnim = 'full';
  normalizeNotify();
}

/* Another tab of the app saved. Every save writes the whole state, so without
   this the two tabs overwrote each other's plots; this one now adopts what
   the other wrote instead. */
window.addEventListener('storage', e => {
  if(e.key !== KEY || !e.newValue) return;
  let next;
  try{ next = JSON.parse(e.newValue); }catch(err){ return; }
  if(!next || typeof next !== 'object') return;
  S = Object.assign(S, next);
  sanitizeState();
  applyLang(); renderList(); refreshPins();
  if($('#detail').classList.contains('on')){
    const still = D.loc && S.locations.find(l => l.id === D.loc.id);
    if(!still) exitDetail();
    else { D.loc = still; paintHead(); if(D.main) paintDetail(); }
  }
});

/* Coming back to the app. A PWA can sit in memory for days, and nothing used
   to reload it, so yesterday's "now" stayed on screen as today's (A06/B2).
   Anything older than half an hour is fetched again; what is on screen stays
   up meanwhile, greyed with its age once it is past three hours. */
function refreshIfOld(){
  if(document.visibilityState !== 'visible') return;
  const now = Date.now();
  if(navigator.onLine){
    S.locations.forEach(l => {
      const d = cache[l.id];
      if(d === null || (d && freshness(d._at, now).refresh)) loadCard(l);
    });
    if($('#detail').classList.contains('on') && D.main && freshness(D.main._at, now).refresh)
      loadDetail({quiet:true});
    /* Next-hour rain is radar, new every ten minutes: on its own clock, not
       the forecast's, so the card keeps up while the page stays open */
    else if($('#detail').classList.contains('on') && D.loc && D.nh && typeof D.nh === 'object'
            && now - (D.nh.at || 0) > 9 * 60000){
      const seq = D.seq;
      loadNextHour(D.loc, () => D.seq === seq);
    }
  }
  /* ages move on even when nothing was fetched */
  S.locations.forEach(l => updateCard(l.id));
  if($('#detail').classList.contains('on')) paintUpdated();
}
document.addEventListener('visibilitychange', refreshIfOld);
window.addEventListener('pageshow', e => { if(e.persisted) refreshIfOld(); });
setInterval(refreshIfOld, 10 * 60e3);

/* The phone's own language, as a starting point for the first-launch picker. */
function guessLang(){
  const prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
    .map(x => String(x).toLowerCase());
  for(const p of prefs){
    if(p.startsWith('zh')) return 'zh';
    if(p.startsWith('ms')) return 'ms';
    if(p.startsWith('en')) return 'en';
  }
  return 'zh';
}
/* The splash goes once the plot list has drawn — held for a moment at least,
   so a fast start does not flash it, and removed after its fade. */
const SPLASH_MIN_MS = 700;
function hideSplash(){
  const el = document.getElementById('splash');
  if(!el) return;
  setTimeout(() => {
    document.documentElement.classList.add('booted');
    setTimeout(() => el.remove(), 450);
  }, Math.max(0, SPLASH_MIN_MS - performance.now()));
}

/* The floating tab bar dips into the home-indicator space, like iOS's own. Some iPhone
   versions already end a home-screen app's page above the indicator and
   still report the indicator's height, which lifted the bar twice and left
   a band under it. When the page is shorter than the screen by that much,
   only what is left of the indicator is kept under the bar. Pages whose
   top is not under the status bar are not touched: their missing height is
   at the top, not the bottom. */
function cssInset(side){
  const p = document.createElement('div');
  p.style.cssText = `position:fixed;left:0;top:0;width:0;visibility:hidden;height:env(safe-area-inset-${side},0px)`;
  document.body.appendChild(p);
  const h = p.offsetHeight; p.remove();
  return h;
}
function fitDock(){
  const root = document.documentElement;
  root.style.removeProperty('--dock-pad');
  const standalone = navigator.standalone === true ||
    !!(window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if(!standalone || !window.screen) return;
  const bottom = cssInset('bottom'), top = cssInset('top');
  if(!bottom || !top) return;
  const long = Math.max(screen.width, screen.height), short = Math.min(screen.width, screen.height);
  const gap = (innerHeight >= innerWidth ? long : short) - innerHeight;
  if(gap < 8 || gap > 140) return;
  root.style.setProperty('--dock-pad', Math.max(10, bottom - gap - 8) + 'px');
}
window.addEventListener('resize', () => fitDock());
window.addEventListener('orientationchange', () => setTimeout(fitDock, 300));

/* iOS home-screen apps have a known WebKit bug (Apple developer forums, WebKit
   bug 297779): a bar fixed to the bottom of the screen can be drawn too high
   after scrolling, and stays there until the app is switched away and back.
   Nothing in this app moves the bar; it is fixed to the bottom of <body>, with
   no transformed parent. So after each scroll settles, and when the app comes
   back, the bar's drawn edge is compared with where its CSS puts it. When
   they differ, the bar is laid out again and the page nudged by a pixel, which
   makes WebKit place fixed layers afresh. When they agree, nothing is done. */
let dockGuardT = 0;
function dockOff(){
  const d = document.getElementById('dock');
  if(!d || getComputedStyle(d).display === 'none') return 0;
  /* the bar floats: its own distance from the bottom is not an error */
  const own = parseFloat(getComputedStyle(d).bottom) || 0;
  return Math.round(window.innerHeight - own - d.getBoundingClientRect().bottom);
}
function dockFix(){
  if(document.hidden || document.body.classList.contains('map-mode')) return;
  /* with the keyboard up the bar is meant to stay where it is */
  const ae = document.activeElement;
  if(ae && ae.matches && ae.matches('input,textarea,select,[contenteditable="true"]')) return;
  if(Math.abs(dockOff()) < 4) return;
  const d = document.getElementById('dock');
  const fixed = ['dock', 'upd-bar'].map(id => document.getElementById(id)).filter(Boolean)
    .concat([...document.querySelectorAll('.toast')]);
  fixed.forEach(el => { el.style.display = 'none'; });
  void d.offsetHeight;
  fixed.forEach(el => { el.style.display = ''; });
  const y = window.scrollY;
  if(y > 0){ window.scrollTo(window.scrollX, y - 1); window.scrollTo(window.scrollX, y); }
  else { window.scrollTo(window.scrollX, 1); window.scrollTo(window.scrollX, 0); }
}
function dockGuard(){ clearTimeout(dockGuardT); dockGuardT = setTimeout(dockFix, 180); }
window.addEventListener('scroll', dockGuard, {passive:true});
if(window.visualViewport) visualViewport.addEventListener('resize', dockGuard);
document.addEventListener('visibilitychange', dockGuard);
window.addEventListener('pageshow', dockGuard);

/* a long press on a chart or map opens no menu (Android, desktop); text boxes keep theirs */
document.addEventListener('contextmenu', e => {
  const tg = e.target;
  if(tg && tg.closest && !tg.closest('input,textarea,[contenteditable="true"]')) e.preventDefault();
});
/* iOS can still start a selection on a long press (holding a place card to
   move it was the common case), so a selection outside a text box is refused */
document.addEventListener('selectstart', e => {
  const tg = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  if(!(tg && tg.closest && tg.closest('input,textarea,[contenteditable="true"]'))) e.preventDefault();
});

(async function boot(){
  /* a reload keeps the history entry of whatever was open before it (an
     update tapped in Settings, say); nothing is open now, so it is cleared,
     or it would count as a page and need an extra Back */
  try{ if(history.state && history.state.pw) history.replaceState(null, ''); }catch(e){}
  const saved = await store.get(KEY);
  const firstLaunch = !saved;
  if(saved && typeof saved === 'object') S = Object.assign(S, saved);
  sanitizeState();
  fitDock();
  acctStart();
  paintDockAvatar();
  /* last launch's figures, drawn at once and replaced as replies land */
  restoreCards();
  applyLang();
  initReorder();
  initLayoutReorder();
  initPullRefresh();
  loadAll();
  /* a subscription that failed in an earlier session repairs itself here */
  if(S.notify && S.notify.enabled){ scheduleSync(4000); lookupGeo(); }
  refreshInboxBadge();
  hideSplash();
  /* a first launch goes from the splash to the welcome page, which also
     asks the language; people who already use the app see it once */
  takeMovedFlag();
  if(firstLaunch){
    S.seenVersion = APP_VERSION;
    S.lang = guessLang(); applyLang(); save();
    openWelcome(true);
  }else if(!S.welcomed && !acctUser()) openWelcome(false);
  /* the release notes wait for the next launch; seenVersion is left as it is */
  else if(movedPending) setTimeout(showMoved, 900);
  else maybeShowReleaseNotes();
  /* a page served from the offline copy may be older than the live build */
  setTimeout(checkForUpdate, 1500);
  resumeAfterUpdate();
  openFromNotice(new URLSearchParams(location.search).get('loc'));
  if(new URLSearchParams(location.search).get('notice')) openParkedNotice();
  if(new URLSearchParams(location.search).get('board')){
    try{ history.replaceState(history.state, '', location.pathname); }catch(e){}
    openBoard();
  }
  /* the release-notes sheet says this and more, so no toast on top of it */
  try{ sessionStorage.removeItem('pw:updated'); }catch(e){}
  if('serviceWorker' in navigator && location.protocol !== 'file:'){
    /* updateViaCache 'none': the browser's own update checks go to the server
       for sw.js and what it imports, never to its HTTP cache */
    const reg = () => navigator.serviceWorker.register('sw.js', {updateViaCache:'none'}).catch(() => {});
    if(document.readyState === 'complete') reg();
    else window.addEventListener('load', reg);
  }
})();

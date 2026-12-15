# Mehr · P28

**Xayriya tashkilotlari uchun ehtiyojlar va yordam portali** · DIK1305

[Interaktiv demo](https://saidumar-cyber.github.io/p28-mehr/) · [Komponentlar diagrammasi](docs/arxitektura.md) · [Sinovlar](tests/mehr.test.js) · [Versiyalar](https://github.com/Saidumar-cyber/p28-mehr/releases)

Bir fondga topshirilishi kutilayotgan buyumlar bilan ombordagi buyumlar aralashib ketishi mumkin. Donor yordam taklif qiladi, koordinator vaqtni kelishadi va amalda kelgan miqdorni yozadi.

**Qoida.** Qoldiq = talab − amaldagi qabul. Bajarilmagan va’da = va’da − qabul. Yangi va’da uchun bo‘sh miqdor = talab − jami va’da. 10 ta kiyimdan 5 tasi va’da qilinib, 4 tasi kelsa, yana 6 ta kerak. Donor yana 1 ta topshirishi mumkin. Kelishuvsiz, kasr, nol va va’da qoldig‘idan ortiq qabul rad etiladi.

## Ochiq prototipni tekshirish

GitHub Pages’da har bir brauzer alohida o‘quv nusxasini saqlaydi. Joriy brauzerda demo koordinatoriga parolsiz kiriladi. Manzillar va telefonlar shartli. Haqiqiy ma’lumot kiritmang.

1. Koordinator → Panelga kirish → Noldan boshlash → Demoni tozalash. Bu faqat sizning demo yozuvlaringizni tiklaydi.
2. Qishki kiyimlar → Yordam berish. Miqdor 5, ism Ali, raqam 000000000. Va’da bering.
3. Koordinator panelida kelgusi vaqtni belgilang. Vaqt Toshkent bo‘yicha.
4. Qabul qilishda 6 kiriting. Xato chiqadi va hisob o‘zgarmaydi. 4 kiriting. Panelda 1 ta bajarilmagan va’da qoladi.
5. Ehtiyojlar kartasida 4 ta qabul, 5 ta va’da, 6 ta qoldiqni ko‘ring.

## Lokal server

Node.js 24 yoki yangiroq talab qilinadi. Tashqi npm paketi kerak emas.

```sh
git clone https://github.com/Saidumar-cyber/p28-mehr.git
cd p28-mehr
npm test
npm start
```

http://localhost:3000 manzilini oching. Koordinator uchun bir martalik ishga tushirish paroli terminalga chiqadi. Doimiy parol uchun MEHR_PASSWORD muhit o‘zgaruvchisini o‘rnating. Boshqa brauzerda donor sifatida ishlang. Yordamlarim bo‘limi shu brauzer cookie fayliga bog‘langan. Sahifani qayta ochganda yoki oynaga qaytganda ma’lumot yangilanadi.

SQLite bazasi data/mehr.db da saqlanadi. Bo‘sh hisobli alohida sinov uchun PowerShell’da quyidagilarni bajaring.

```powershell
$env:DB_PATH="data/sinov.db"
$env:EMPTY="1"
npm start
```

EMPTY faqat yangi bazaga ta’sir qiladi. Lokal server 127.0.0.1 bilan cheklangan. Ochiq xizmatga chiqarishdan oldin HTTPS, individual koordinator hisoblari, aloqa ma’lumotlarini o‘chirish muddati va zaxiralashni tashkil etish kerak.

## Reliz

Push va PR → Node 24 → npm test → sintaksis → mehr.tar.gz. Xato bo‘lsa paket va deploy to‘xtaydi. PR sinovlaridan so‘ng muallif main ga birlashtiradi. Main da yashil tekshiruvdan keyin faqat public/ GitHub Pages’ga yuboriladi. Server paketi lokal ishlaydi.

Qaytish uchun avvalgi ishlaydigan tegni alohida tarmoqda tiklang, testlardan o‘tkazing va PR orqali main ga qaytaring. Serverni to‘xtatib, data/mehr.db nusxasini oling. Eski kodni nusxadagi bazada tekshiring. Zaruratda mos zaxirani tiklang. Birinchi relizda oldingi barqaror versiya yo‘q bo‘lsa, Pages nashrini to‘xtating va tuzatishni qayta sinang.

Shrift Manrope va Lucide belgilarining litsenziyalari public/assets ichida. Rasmlar loyiha uchun sun’iy intellekt yordamida yaratildi.

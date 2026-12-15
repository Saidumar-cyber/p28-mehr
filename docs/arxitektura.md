# P28 · Komponentlar va ekranlar

```mermaid
flowchart LR
  D[Donor] -->|miqdor va aloqa| UI[HTML interfeys]
  K[Koordinator] -->|vaqt yoki qabul| UI
  UI -->|POST| API[Node.js HTTP va sessiya]
  API -->|buyruq| Q[domain.js · tekshirish va hisob]
  Q -->|yangi holat| API
  API <-->|tranzaksiya| S[(SQLite)]
  API -->|rolga mos JSON| UI
  UI -. Pages demo .-> Q
  Q -. faqat demo .-> L[(localStorage)]
```

1. Katalog → buyum, manzil va hisob → yordam shakli → tasdiq → Yordamlarim.
2. Koordinator → va’dalar → vaqtni belgilash → qabul shakli → yangilangan hisob.
3. Xato bo‘lsa shakl ochiq qoladi. Sabab va ruxsat etilgan oraliq ko‘rsatiladi.

Modulli monolit bitta fond uchun yetarli. Alohida xizmatlarda va’da va qabul o‘rtasidagi muvofiqlikni tarmoq orqali saqlash kerak. Bitta serverda buni bitta tranzaksiyada bajarish mumkin. GitHub Pages faqat mustaqil mashq uchun.

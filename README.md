# BilPlan

GDGoC Bilkent Mini Hackathon · Takım 4

BilPlan, Erasmus puanını hesaplar. Bölümünden hangi üniversitelere kaç puanla gidildiğini ve hibe için en düşük puanı görebilirsin.

## Kullanım

[index.html](index.html) dosyasını tarayıcıda aç. Kurulum veya internet gerekmez.

1. Bölümünü seç ve ortalamanı gir.
2. ENG 101 ve ENG 102 notlarını seç.
3. Puanını geçmiş sonuçlarla karşılaştır.

**Örnek:** 3,50 ortalama, ENG 101 A ve ENG 102 B ile puanın **73,33** olur.

**Clear** tarayıcıya kaydedilen bilgilerini siler.

## Veriler

[2026–2027 sonuçlarında](data/placements.js) 435 yerleşme var. [Geçmiş sonuçlar](data/history.js) beş dönemi kapsıyor. 2025–2026 verisi eksik.

Yalnızca yerleşen öğrencilerin anonim verileri kullanıldı. Önceki puanlar yerleşme veya hibe garantisi vermez. [Bilkent Erasmus kuralları](https://w3.bilkent.edu.tr/tr/uluslararasi-degisim-programlari-uygulama-esaslari/)

## Test

Node.js ile `node tests/check.cjs` çalıştır. Ayrıntılar [AGENTS.md](AGENTS.md) dosyasında.

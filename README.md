# BilPlan

GDGoC Bilkent Mini Hackathon · Takım 4

BilPlan, Bilkent öğrencilerinin Erasmus puanını hesaplar ve kendi bölümlerinde geçmiş yıllarda yerleşen öğrencilerin puanlarıyla karşılaştırır. Bölüm grafiğinde yıllara göre değişimi, üniversite listesinde ise hibeli ve hibesiz yerleşmeleri inceleyebilirsin.

## Çalıştırma

[index.html](index.html) dosyasını bilgisayarında bir tarayıcıyla aç. Kurulum, sunucu veya derleme gerekmez. Uygulama çevrimdışı çalışır.

1. Bölümünü seç ve not ortalamanı gir.
2. ENG 101 ve ENG 102 notlarını seç. Boş bıraktığın ders puana katkı yapmaz.
3. Puanını ve bölüm sonuçlarını incele. Örneğin 3,50 ortalama, ENG 101 için A ve ENG 102 için B ile sonuç 73,33 olur.

Tarayıcı izin verdiğinde profil bilgileri yerel olarak saklanır. **Clear** düğmesi kayıtlı profili temizler.

## Veriler ve kapsam

- [Yerleşme verileri](data/placements.js) 2026–2027 dönemine ait 435 kayıt içerir.
- [Geçmiş sonuçlar](data/history.js) 2021–2022 ile 2026–2027 arasındaki beş dönemi kapsar. 2025–2026 verisi eksiktir.
- Veriler Bilkent yerleşme sonuçlarından hazırlanmış ve öğrenci numaraları çıkarılmıştır. Reddedilen başvurular veri kümesinde yer almaz.

Geçmiş puan aralıkları yerleşme olasılığı veya hibe garantisi vermez. Başvuru öncesinde [Bilkent’in güncel uygulama esaslarını](https://w3.bilkent.edu.tr/tr/uluslararasi-degisim-programlari-uygulama-esaslari/) kontrol et.

## Geliştirme

Puan ve yerleşme hesaplarını test etmek için Node.js ile proje kökünde şu komutu çalıştır.

```sh
node tests/check.cjs
```

Kod yapısı ve tarayıcı kontrolleri [AGENTS.md](AGENTS.md) dosyasında yer alıyor.

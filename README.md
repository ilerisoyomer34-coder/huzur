# Huzur

Namaz takibi, anında vakit bildirimi, günün hadisi, haftalık görevler ve 50 oyun. Telefona uygulama gibi eklenir, internetsiz açılır.

**Site:** https://ilerisoyomer34-coder.github.io/huzur/

## 1. Siteyi yayına alma

**Settings → Pages → Branch: `main`, klasör: `/ (root)` → Save.**

Bu hâliyle bildirimler telefonun takvimi üzerinden çalışır (81 il).

## 2. Anında bildirim (Supabase, ücretsiz)

Uygulama kapalıyken “Akşam vakti girdi” bildirimi için küçük bir sunucu gerekir. Kod `supabase/` klasöründe hazırdır.

Sunucu kurulu: Supabase projesi `huzur` (Frankfurt, Free plan). Adresi `ayar.js` içinde yazılı.

Başka bir hesapta kurmak için: supabase.com → GitHub ile gir → **New project** → **Project Settings → Integrations → GitHub Integration** ile bu depoyu bağla, **Deploy to production** seçeneğini aç, sonra `ayar.js` içindeki proje adresini değiştir.

Ücretsiz projeler bir hafta kullanılmazsa durdurulabilir; Supabase panelinden yeniden başlatılır. Sunucu kodu değişince `npm install && npm run sunucu` ile yeniden derle.

**iPhone:** adresi Safari’de aç → Paylaş → Ana Ekrana Ekle → oradan aç → **Araçlar → Bildirimleri aç** (iOS 16.4+).

## Vakitler

- 81 il, 973 ilçe ve yaklaşık 9.000 dünya şehri; ya da cihaz konumu.
- **Konumumu takip et** açıkken uygulama her açıldığında yer, saat dilimi ve hesap yöntemi yenilenir, sunucudaki bildirim planı da değişir. Web uygulamaları kapalıyken konum okuyamaz; yolculukta uygulamayı bir kez açmak gerekir.
- Hesaplanan vakitler Türkiye’de Diyanet takviminden 1–2 dakika sapabilir. Yurt dışında, özellikle kuzeyde yazın fark büyüyebilir. Oruç ve ezanda bulunduğun yerin camisini esas al.

## Dosyalar

| Bölüm | Dosya |
|---|---|
| Vakit hesabı, saat dilimleri, takvim, oyun kilidi | `core.js` |
| 53 hafta kartı ve 30 oyun tanımı | `data.js` |
| Kıble: manyetik sapma (WMM2025) ve cihaz yönü | `pusula.js` |
| Günün hadisi (Buhârî ve Müslim, numaralı) | `hadis.js` |
| Oyunlar 1–30 | `engine.js`, `games1.js`, `games2.js` |
| Özel gün oyunları 31–50 | `games3.js`, `games4.js` |
| Arayüz | `app.js`, `art.js`, `style.css` |
| İlçeler ve dünya şehirleri | `ilceler.json`, `dunya.json` |
| Profil resimleri | `resim/` |
| Bildirim ve çevrimdışı | `push.js`, `sw.js`, `ayar.js` |
| Bildirim sunucusu | `sunucu/` (kaynak), `supabase/` (kurulan) |
| Takvim dosyaları ve üretici | `takvim/`, `araclar/takvim.mjs` |

**Gizlilik:** Profil (ad, resim, doğum tarihi, hedef), namaz kayıtları, notlar ve oyun sonuçları yalnızca cihazda durur. Sunucuda bildirim adresi, yaklaşık konum ve bildirim tercihleri saklanır; bildirimler kapatılınca silinir. Kıble haritası açılınca harita parçaları OpenStreetMap’ten yüklenir.

**Yıllık bakım:** Dinî günler yalnızca 2027 için tanımlı. Diyanet’in 2028 listesi `core.js`’e eklenmeli, takvimler `npm run takvim 2028-01-01 2028-12-31` ile yenilenmeli.

`npm test` kuralları sınar. Adresin sonuna `#gelistirici` eklenince kabul testleri ve oyun önizleme açılır.

Şehir verisi: GeoNames (CC BY 4.0). Hadis numaraları: fawazahmed0/hadith-api ile karşılaştırılmıştır.

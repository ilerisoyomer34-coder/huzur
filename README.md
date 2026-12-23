# Huzur

Namaz takibi, vakit bildirimleri, haftalık görevler ve günün oyunu. Telefona uygulama gibi eklenir, internetsiz açılır.

**Site:** https://ilerisoyomer34-coder.github.io/huzur/

## Yayına alma

**Settings → Pages → Branch: `main`, klasör: `/ (root)` → Save.** Birkaç dakika içinde açılır. `main` dalına gönderilen her değişiklik kendiliğinden yayınlanır.

## Bildirimler

Vakitler telefonun kendi takvimine eklenir, bildirimi telefon verir. Uygulama kapalıyken ve internet yokken de çalışır; sunucu ya da hesap gerekmez.

- **iPhone:** siteyi Safari'de aç → **Araçlar → Vakit bildirimleri → takvime ekle → Abone Ol**. Uyarıları kaldıran seçenek görürsen kapalı bırak.
- **Android:** aynı yerden dosyayı indir, Takvim uygulamasında içe aktar.

`takvim/` klasöründe 81 il için hazır dosyalar var (`-15` ile bitenler 15 dakika önceden de hatırlatır). 2027 sonuna kadar geçerlidir. Yenilemek için: `npm run takvim 2028-01-01 2028-12-31`

## Dosyalar

| Bölüm | Dosya |
|---|---|
| Vakit hesabı, takvim, oyun kilidi | `core.js` |
| 53 hafta kartı ve 30 oyun tanımı | `data.js` |
| Oyunlar | `engine.js`, `games1.js`, `games2.js` |
| Arayüz | `app.js`, `art.js`, `style.css` |
| İnternetsiz çalışma | `sw.js` |
| Takvim üretici | `araclar/takvim.mjs` |
| İsteğe bağlı anlık bildirim sunucusu (Cloudflare) | `sunucu/`, `wrangler.jsonc`, `push.js` |

**Gizlilik:** Namaz kayıtları, notlar ve oyun sonuçları yalnızca cihazda durur.

**Vakitler:** Hesaplanır, Diyanet takviminden 1–2 dakika sapabilir. Oruç ve ezanda yerel takvimi esas al.

**Yıllık bakım:** `core.js` içindeki özel gün paketi yalnızca 2027'yi kapsar. Diyanet'in 2028 listesi eklenene kadar o yıl için özel gün gösterilmez.

`npm test` kuralları sınar. Adresin sonuna `#gelistirici` eklenince kabul testleri ve oyun önizleme açılır.

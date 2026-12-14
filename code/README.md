# VeriPusula BI — yerel Chrome uzantısı

## Bu sürümde çalışanlar

- Manifest V3 yan paneli.
- CSV, TSV, TXT, JSON, JSONL, NDJSON ve XLSX dosyalarını yerel olarak içe aktarma; XLSX içinde sayfa seçme.
- CSV/TXT içe aktarımında ayraç, karakter kodlaması ve başlık satırını seçme; içe aktarmadan önce örnek satırları görme.
- Başlık/sütun profili, boş değer ve farklı değer sayısı özeti.
- Veri yapısı yerel olarak tanınır; aynı sütun yapısındaki yeni dosyalarda kayıtlı sütun eşleştirmeleri ve grafik şemaları tekrar kullanılabilir.
- Veri yüklenince yalnızca veride karşılığı bulunan otomatik KPI ve grafikler gösterilir; kullanılabilir analizler ilk ekranda sayılır.
- Aylık/yıllık satış, ürün, kategori ve tedarikçi özetleri gibi otomatik analizler desteklenir; olmayan müşteri, memnuniyet veya kâr alanları uydurulmaz.
- Deterministik toplam, ortalama, kayıt sayısı, kâr/zarar ve kâr marjı formülleri.
- İki tarih aralığı için toplam/ortalama/kayıt sayısı karşılaştırması; bitiş günü kapsanır.
- Sütun, çizgi, alan, pasta, halka, dağılım, OHLC mum ve tablo grafikleri oluşturma; şemayı yerel olarak saklama, tekrar açma ve silme.
- Grafik düzenleyicisinde birden fazla gruplama alanı, renge göre seri alanı ve en çok 8 hesap serisi seçilebilir. Toplam, ortalama, kayıt sayısı, kâr, zarar, marj, büyüme ve güvenli özel formül kullanılabilir; eksik alanlar seçilene kadar önizleme hesaplama motorunu çağırmaz.
- Grafiklerde renge göre en çok 8 kategori çizilir; renk sırası kategori adına göre sabittir. Ay ve yıl verileri kronolojik sıralanır, tek dönemli yıllık çizgiler görünür nokta işareti alır.
- Veri kümesini CSV/JSON olarak ve profil ile kayıtlı grafik özetlerini yazdırılabilir HTML raporu olarak dışa aktarma.
- OpenAI, Gemini, Claude, DeepSeek, Cohere, Groq, Mistral, xAI, OpenRouter, EVREN ve özel OpenAI uyumlu uç nokta için LLM sohbet bağlantısı; dış SDK/kütüphane yüklemez.
- Sağlayıcı API'sinden güncel model listesini isteğe bağlı olarak yenileme; kullanıcı listede olmayan özel model adını da yazabilir. EVREN için varsayılan model `deepseek-v4.1-flash` değeridir; API anahtarı kullanıcı tarafından girilir ve örnek anahtar koda eklenmez.
- İsteğe bağlı OpenAI web araması. Sayısal BI metriklerini LLM değil, yerel sabit formüller hesaplar.
- AI, açıkça izin verildiğinde sütun şemasına göre düzenlenebilir grafik önerisi üretir; yerel doğrulamadan geçmeden kaydedilmez.
- LLM anahtarı kullanıcı isteğiyle Chrome uzantısının yerel deposunda kalıcı tutulur; tarayıcı/cihaz yeniden başlatılınca korunur ve uzantı kaldırılınca Chrome tarafından silinir. Uygulama anahtarı ayrıca şifrelemez; cihaz/Chrome profili erişimi olan biri depolanan veriye erişebilir.
- AI özet paylaşımı ilk kullanımda açık gelir ve kullanıcı tarafından kapatılabilir. Açıkken sütun profilleri ve yerel sayısal özetler gönderilir; ham satırlar otomatik gönderilmez.
- Sağlayıcı alan adı izni, kurulum sırasında değil, kullanıcı AI bağlantısını kurarken isteğe bağlı olarak sorulur.
- İçe aktarılan veri IndexedDB'de, grafik şemaları Chrome yerel deposunda tutulur.
- Türkçe, İngilizce, İspanyolca, Fransızca, Almanca, Portekizce, Rusça, Çince, Japonca ve Arapça arayüz, otomatik KPI/grafik etiketleri ve rapor dili.
- Geliştirici yapısında işlem ayrıntıları, normal kullanımda yalnızca hatalar yerel hata günlüğüne yazılır. Hatalar otomatik gönderilmez; kullanıcı isterse destek için JSON olarak indirir.
- Kullanıcı hesabı veya sunucu yoktur; veri yalnızca bu Chrome profilinde kalır.

## Kod düzeni

- `src/frontend`: yan panel arayüzü ve etkileşimleri.
- `src/backend`: uzantı arka plan servis çalışanı.
- `src/integrations/llm`: sağlayıcı API biçimleri ve model listesi uyarlayıcıları.
- `src/services`: LLM istek/yanıt servisi.
- `src/analysis`: veri içe aktarma, profil ve hesaplama motoru.
- `src/charts`: grafik çizim bileşeni.
- `tests`: birim testleri.

## Edge/Chrome'da açma

1. Tarayıcıda `edge://extensions` veya `chrome://extensions` sayfasını açın.
2. Geliştirici modunu açın.
3. **Açılmışı yükle** seçeneğine basıp bu klasörü seçin.
4. Uzantı simgesinden VeriPusula BI yan panelini açın.

`Paket uzantısı` seçeneği bu kullanım için gerekli değildir; özel anahtar dosyası oluşturmayın.

## Test

```sh
node --test tests/*.test.mjs
```

## Henüz bağlı olmayan gereksinimler

Eski XLS ve SQL/veritabanı bağlayıcıları, 15+ format, PDF/Office dosyası üretimi ve gelişmiş panolar henüz tamamlanmadı. LLM sohbeti, model listesi, AI grafik önerisi ve OpenAI web araması yalnızca kullanıcı kendi sağlayıcı API anahtarını girip gerekli isteğe bağlı izni verirse çalışır. Rakip araştırması açık web kaynaklarını özetler; şirketlerin gerçek satış verisine erişmez ve bulunmayan satış rakamlarını hesaplamaz. Kullanıcı/kurum rolleri kapsam dışı olduğu için sunucu tarafı hesap ve yetkilendirme bulunmaz. Bu klasör hâlâ üretim dağıtımına hazır tam sürüm değildir.

## Boyut ve kurulum

Uzantı kaynakları küçük ve dış bağımlılıksız tutulur; AI SDK'sı veya yerel model indirilmez. Kullanıcının içe aktardığı veri uzantı kodundan ayrı olarak bu cihazın IndexedDB deposunda yer kaplar.

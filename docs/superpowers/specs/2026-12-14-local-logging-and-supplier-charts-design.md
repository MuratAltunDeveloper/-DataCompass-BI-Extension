# Yerel Loglama ve Tedarikçi Grafikleri Tasarımı

Tarih: 2026-12-14  
Durum: Ayrıntılı tasarım kullanıcı onayı bekliyor

## Amaç

Tedarikçi satışlarını ay ve yıl bazında güvenilir biçimde analiz etmek; LLM yanıtı, sütun eşleştirme, formül ve grafik sorunlarını birbirinden ayırmak; logları yalnızca kullanıcının cihazında saklamak.

## Mevcut mimari ve sorun

- Uygulama, arka plan service worker ve yan panelden oluşan Manifest V3 Chrome uzantısıdır. Uygulama sunucusu veya hesap sistemi yoktur.
- Veri, ayarlar ve grafik şemaları tarayıcı profilindeki yerel depolarda bulunur. Mevcut logger geliştirici konsoluna ayrıntı yazabilir ve hata kayıtlarını sınırlı şekilde saklar; log arşivi, arama ve otomatik bir aylık saklama politikası yoktur.
- LLM isteği başarılı HTTP yanıtı alsa bile yanıt adaptörü bilinen metin alanlarını bulamazsa `LLM sağlayıcısından yanıt metni alınamadı` hatası verir. Böylece grafik şeması ayrıştırma ve hesaplama başlamadan akış kesilir. Mevcut hata kaydı sağlayıcı yanıt biçimini ayırt edecek kadar ayrıntı içermediğinden ilk olayın boş yanıt, yalnızca muhakeme, ret veya uyumsuz yanıt biçiminden hangisi olduğunu geçmişe dönük kesinleştirmek mümkün değildir.
- `Sütun adları gönderilebilir; önce özet paylaşım iznini kontrol edin` metni gizlilik/izin bilgilendirmesidir. İzin kapalıysa LLM çağrısına geçilmemeli ve izin gereksinimi ayrı gösterilmelidir.
- Örnek veri kümesinde `YEAR`, `MONTH`, `SUPPLIER` ve `WAREHOUSE SALES` alanları vardır. 290 tedarikçinin her birini ayrı renk serisi yapmak okunaksızdır ve grafik serisi sınırını aşar.

## Kararlaştırılan yaklaşım

- Merkezi sunucu veya bulut kullanılmayacak. Hiçbir log ağ üzerinden gönderilmeyecek.
- Log deposu uzantının yerel **IndexedDB** veritabanı olacak. Bu, tarayıcı içindeki logları kategoriye göre listelemek, aramak, indirmek ve silmek için kullanılacak.
- Normal kullanıcı ortamında yalnızca hata olayları kaydedilecek.
- Developer ortamında LLM istek/yanıt aşamaları, sütun eşleştirme, formüller, analiz ve grafik işlemleri dahil ayrıntılı olaylar kaydedilecek.
- Her iki ortamda da olaylar 1 ay tutulacak; 1 aydan eski kayıtlar açılışta ve log yazımı sırasında otomatik temizlenecek. Tek seferlik temizlik hatası sonraki açılış/yazımlarda yeniden denenir.
- Log dışa aktarma JSONL dosyası olarak elle yapılacak. Logları silme ve dışa aktarma kontrolleri yerel arayüzden erişilebilir olacak.

## Log veri modeli ve gizlilik

Her kayıt şu alanları kullanır: zaman damgası, ortam (`user`/`developer`), seviye, kategori, hata/olay kodu, uzantı sürümü, güvenli işlem bağlamı ve arındırılmış teknik ayrıntılar.

Kategoriler:

- `llm.transport`: sağlayıcı ve model kimliği (gizli değilse), süre, HTTP durum kodu, isteğin başlayıp başlamadığı, istek kimliği ve içerik türü.
- `llm.response`: tanınan yanıt biçimi, metin alanı bulunup bulunmadığı, bitiş/ret durumu, yanıt boyutu ve güvenli alan yapısı.
- `mapping`: eşleştirme yöntemi, sütun kimlikleri/adları ve güven seviyesi.
- `formula`: formül kodu, operatörler ve kullanılan sütun kimlikleri.
- `analysis`: analiz türü, ölçü/gruplama alanları, satır sayısı ve güvenli sonuç özeti.
- `chart`: şema doğrulaması, tür, ölçüler, boyutlar, seri sayısı, renderer başarı/hata bilgisi.
- `storage`: IndexedDB açma, yazma, kota ve temizlik hataları.

API anahtarı, Authorization başlığı, ham satırlar, dosya yolu/adı, kullanıcı hesabı bilgisi ve sınırsız içerik gövdeleri loglanmaz. Developer ortamında LLM istek/yanıtlarının ayrıntılı gövde tanılaması istenir; bu nedenle logda sağlayıcıya giden/gelen metin bulunabilir. Gizli anahtarlar, kimlik bilgileri ve ham satırlar için arındırma uygulanır; veri setine ait değerlerin loglara girebileceği geliştirici arayüzünde açıkça belirtilir. Normal kullanıcı ortamında bu gövdeler hiçbir zaman loglanmaz.

IndexedDB ve tarayıcı profili cihazda yereldir; kullanıcı verisi uzantı silinene veya tarayıcı profili kaldırılana kadar kalabilir. Tarayıcı kotası işletim ortamına bağlıdır. Kota/yazma hatası olursa uygulama analizine engel olunmaz, geliştirici konsolunda güvenli bir uyarı gösterilir ve log dışa aktarma önerilir.

## LLM hatalarını ayırma ve düzeltme

- LLM adaptörü sağlayıcının yanıt biçimini normalize eder. Tanınan metin alanlarını ve yanıtın boş/ret/muhakeme-içerik türlerini ayrı sonuçlara dönüştürür.
- OpenAI uyumlu biçimlerde metin string'i yanında metin blokları dizisi ve Responses `output_text` biçimi ele alınır; mevcut Gemini ve Anthropic biçimleri korunur.
- Genel `LLM_EMPTY_TEXT` yerine HTTP hatası, timeout, ret, yalnızca muhakeme ve desteklenmeyen yanıt biçimleri ayrı kodlarla kullanıcıya açıklanır. Ham yanıt metni hata mesajına eklenmez.
- Tanılama, sağlayıcı/model seçimi, ilgili ayarın etkin olup olmadığı ve logdaki normalize biçim metadata'sıyla yapılır; API anahtarı asla gösterilmez.

## Tedarikçi ay/yıl grafiği

- “Tedarikçi satışlarını aylara/yıllara göre göster” isteğinde YEAR + MONTH veya uygun tarih alanı, SUPPLIER ve uygun satış ölçüsü belirlenir. Belirsiz birden fazla satış sütunu varsa kısa seçim sorusu gösterilir.
- Aylık grafik ayları kronolojik sıralar; yıl karşılaştırmasında yılları seri olarak, ayları dönem ekseninde kullanır. Birden çok yıl varsa seriler yıllara göre renklenir.
- Tedarikçiler yüzlerce seri olarak çizilmez. İlk görünüm en çok 8 tedarikçiyi gösterir ve tedarikçi filtresi/tercihi sunar. Kalanların hariç tutulduğu kullanıcıya belirtilir; toplamlar dışarıda kalanları sessizce yok saymış gibi etiketlenmez.
- Ay/yıl, tedarikçi, ölçü, filtre, top-N ve formül alanları var olan kalıcı grafik şemasına kaydedilir. Aynı veri yapısı tekrar yüklendiğinde şema AI çağrısı olmadan uygulanır; sütun parmak izi uyuşmazsa kullanıcıya yeniden eşleştirme yaptırılır.
- LLM metin çıkarımı başarısız olduğunda desteklenen basit dönem/tedarikçi/satış isteği için yerel eşleme yedeği çalışır. Güvenli şekilde belirlenemeyen ölçüler kullanıcıya sorulur; tahmin sessizce hesaplamaya dönüştürülmez.

## Alternatiflerin değerlendirmesi

1. `chrome.storage.local` içinde sınırlı dizi: kolaydır fakat kayıt büyüdükçe kota ve güncelleme maliyetleri sorun çıkarabilir.
2. IndexedDB yerel arşivi: seçilen yol; arama, olay ekleme ve yaşa göre temizleme için daha uygundur.
3. Yerel SQLite/harici dosya servisi: log sorgulaması güçlüdür ama ek araç, kurulum ve bakım ister; uzantı tek başına bu dosyalara doğrudan yazamaz.

## Uygulama aşamaları

1. Olay kodları ve üretim/developer log seviyelerini ayıran güvenli logger.
2. IndexedDB şeması, 1 aylık TTL temizliği, arama/filtre, JSONL dışa aktarma ve tüm logları silme.
3. LLM yanıt ayrıştırıcı hata sınıfları, anlaşılır kullanıcı hataları ve güvenli tanılama.
4. Tedarikçi ay/yıl şeması, 8 seri sınırı/top-N ve filtre, kalıcı eşleme, yerel LLM yedeği.
5. Gerçek CSV ve uç durumlarla doğrulama.

## Doğrulama planı

- Mevcut 30 bin satırlık CSV'de aylık ve yıllık tedarikçi satış toplamlarının yerel analiz formülleriyle hesaplandığını doğrula.
- Eksik/bozuk ay, boş tedarikçi, sayısal metin, yinelenen kayıt, sıfır ve negatif satış değerlerini kontrol et.
- 290 tedarikçide ilk 8/filtre davranışı, toplamların doğruluğu, renk-seri adedi ve kalıcı grafik şemasını doğrula.
- LLM örnekleri: OpenAI-compatible string, metin blokları, Responses `output_text`, Gemini, Anthropic, boş içerik, yalnızca muhakeme, ret, bozuk JSON, HTTP hata ve timeout.
- Kullanıcıda yalnızca hata; developer'da tüm seviyeler/aşamalar yazıldığını ve hassas anahtarların arındırıldığını kontrol et.
- 1 aydan eski logların başlangıçta ve yeni kayıt sırasında silindiğini; yeni logların kaldığını; silme/dışa aktarma ve IndexedDB kota hatası davranışını kontrol et.

## Onay gerektiren nokta

Bu belge, kullanıcının seçtiği yerel IndexedDB yaklaşımını ve 1 aylık saklama süresini uygulama tasarımına dönüştürür. Kod değişikliklerine başlamadan önce bu tasarımın onaylanması gerekir.

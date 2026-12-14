export const LANGUAGES=Object.freeze([
  {code:"tr",name:"Türkçe",direction:"ltr"},
  {code:"en",name:"English",direction:"ltr"},
  {code:"es",name:"Español",direction:"ltr"},
  {code:"fr",name:"Français",direction:"ltr"},
  {code:"de",name:"Deutsch",direction:"ltr"},
  {code:"pt",name:"Português",direction:"ltr"},
  {code:"ru",name:"Русский",direction:"ltr"},
  {code:"zh",name:"简体中文",direction:"ltr"},
  {code:"ja",name:"日本語",direction:"ltr"},
  {code:"ar",name:"العربية",direction:"rtl"}
]);

const KEYS=`app.title
language.label
nav.overview
nav.data
nav.analysis
nav.charts
nav.assistant
dashboard.eyebrow
dashboard.title
dashboard.description
dashboard.rowCount
dashboard.recordCount
dashboard.fieldCount
dashboard.columns
dashboard.dataSummary
dashboard.panelTitle
dashboard.savedCharts
dashboard.addData
dashboard.createChart
dashboard.noData
dashboard.automaticKpis
dashboard.autoReady
dashboard.localFootnote
assistant.eyebrow
assistant.title
assistant.connection
assistant.provider
assistant.model
assistant.baseUrl
assistant.refreshModels
assistant.apiKey
assistant.save
assistant.remove
assistant.keyNote
assistant.chat
assistant.chatDescription
assistant.shareSummary
assistant.webSearch
assistant.chatPlaceholder
assistant.send
assistant.competitorTitle
assistant.competitorCompany
assistant.competitorPrompt
assistant.competitorRun
assistant.competitorNote
charts.eyebrow
charts.title
charts.description
charts.aiRequest
charts.aiSuggest
charts.aiNote
charts.titleField
charts.type
charts.groupBy
charts.measure
charts.aggregate
charts.save
charts.previewEmpty
charts.saved
charts.edit
charts.delete
diagnostics.title
diagnostics.note
diagnostics.export
diagnostics.clear
diagnostics.empty
auto.kpi.recordCount
auto.kpi.revenue
auto.kpi.retailSales
auto.kpi.warehouseSales
auto.kpi.transfers
auto.kpi.cost
auto.kpi.profit
auto.kpi.margin
auto.kpi.units
auto.kpi.rating
auto.kpi.customers
auto.kpi.orders
auto.kpi.avgOrderValue
auto.kpi.products
auto.kpi.categories
auto.kpi.warehouses
auto.kpi.suppliers
auto.kpi.avgUnitPrice
auto.kpi.yearCount
auto.kpi.monthCount
auto.chart.revenueMonthly
auto.chart.revenueYearly
auto.chart.retailMonthly
auto.chart.retailYearly
auto.chart.warehouseMonthly
auto.chart.warehouseYearly
auto.chart.profitMonthly
auto.chart.profitYearly
auto.chart.topCustomers
auto.chart.topProducts
auto.chart.categories
auto.chart.warehouses
auto.chart.suppliers
auto.chart.productsByQuantity
report.generated
report.column
report.kind
report.empty
report.distinct
report.group
report.result
status.noneAvailable
status.modelsFound
status.modelsEmpty
status.errorsDownloaded
status.errorsCleared
status.competitorNeedsOpenAI
status.competitorSearching
status.competitorComplete`.split("\n");

// Each locale follows KEYS order. This keeps the shipped language bundle small and offline.
const LINES=Object.freeze({
  tr:`DataCompass BI
Dil
Genel Bakış
Veri
Analiz
Grafikler
AI Asistanı
YEREL PROJE
Genel Bakış
İçe aktarılan veriler bu tarayıcıda saklanır. AI özeti yalnızca onay verdiğinizde gönderilir.
Satır sayısı
İçe aktarılan kayıtlar
Veri alanı
Tanımlı sütun
Veri özeti
Gösterge paneli
Kayıtlı grafik şemaları
Veri ekle
Grafik oluştur
Henüz kayıtlı grafik yok.
Otomatik KPI'lar
{{kpis}} KPI ve {{charts}} grafik bulundu.
Ham satırlar yerelde kalır. AI'ya yalnızca siz gönderim başlattığınızda bağlanılır.
LLM DESTEKLİ YARDIM
AI Asistanı
Model bağlantısı
Sağlayıcı
Model adı
API Base URL
Modelleri listele / bağlantıyı dene
API anahtarı
Cihaza kaydet ve bağlan
Anahtarı sil ve bağlantıyı kes
Anahtar bu cihazın Chrome uzantı deposunda kalıcı saklanır; uzantı kaldırılınca silinir. Uygulama anahtarı ayrıca şifrelemez.
Sohbet
Hesaplamaları uygulamanın sabit formülleri yapar.
İzin ver: sütun adları, türleri ve yerel özetler AI sağlayıcısına gönderilsin. Ham satırlar eklenmez.
OpenAI ile web araması kullan (ücret doğurabilir).
Sorunuzu yazın…
Gönder
Rakip satışlarını web'de araştır
Şirket veya rakip adları
Örnek: şirket adı, rakip1, rakip2
Rakipleri araştır
Yalnızca herkese açık kaynaklar kullanılır; açıklanmayan satışlar tahmin edilmez.
ÖZELLEŞTİRİLEBİLİR GRAFİKLER
Grafik tasarla
Grafik tanımı kaydedilir ve veri yapısı hatırlanır.
AI ile grafik önerisi
Grafik şeması öner
Sütun adları gönderilebilir; önce özet paylaşım iznini kontrol edin.
Başlık
Grafik türü
Gruplama alanı
Hesaplanacak alan
Hesaplama
Grafiği kaydet
Grafik oluşturmak için önce veri ekleyin.
Kaydedilen grafikler
Düzenle
Sil
Hata kayıtları
Normal kullanımda yalnızca hatalar bu cihazda saklanır. Otomatik gönderim yoktur; dosyayı destek için bize iletebilirsiniz.
Hata dosyasını indir
Kayıtları sil
Henüz hata kaydı yok.
Kayıt sayısı
Toplam gelir
Perakende satışları
Depo satışları
Perakende transferleri
Toplam maliyet
Kâr / zarar
Kâr marjı
Satılan adet
Müşteri memnuniyeti
Müşteri sayısı
Sipariş sayısı
Ortalama sipariş tutarı
Ürün sayısı
Kategori sayısı
Depo sayısı
Tedarikçi sayısı
Ortalama birim fiyat
Yıl sayısı
Ay sayısı
Aylık gelir
Yıllık gelir
Aylık perakende satışları
Yıllık perakende satışları
Aylık depo satışları
Yıllık depo satışları
Aylık kârlılık
Yıllık kârlılık
En çok satış yapan müşteriler
En çok satış yapan ürünler
Kategori satışları
Depolara göre satışlar
Tedarikçilere göre satışlar
En çok satılan ürünler (adet)
Oluşturulma
Sütun
Tür
Boş değer
Farklı değer
Grup
Sonuç
Bu veriyle otomatik KPI veya grafik üretilemedi.
{{count}} model bulundu. Listeden seçebilir veya adını yazabilirsiniz.
Model listesi boş; model adını elle yazabilirsiniz.
Hata dosyası indirildi.
Yerel hata kayıtları silindi.
Rakip araştırması için OpenAI sağlayıcısını seçin.
Herkese açık web kaynakları aranıyor…
Araştırma tamamlandı. Kaynak bağlantılarını yanıtta inceleyin.`,
  en:`DataCompass BI
Language
Overview
Data
Analysis
Charts
AI Assistant
LOCAL PROJECT
Overview
Imported data stays in this browser. AI receives a summary only when you allow it.
Rows
Imported records
Data fields
Defined columns
Data profile
Dashboard
Saved chart definitions
Add data
Create chart
No saved charts yet.
Automatic KPIs
Found {{kpis}} KPIs and {{charts}} charts.
Raw rows stay on this device. AI is contacted only when you start a request.
LLM ASSISTANT
AI Assistant
Model connection
Provider
Model name
API Base URL
List models / test connection
API key
Save on this device and connect
Delete key and disconnect
The key stays in this device's Chrome extension storage and is removed when the extension is uninstalled. The app does not encrypt it separately.
Chat
Fixed formulas in the app perform calculations.
Allow column names, types, and local summaries to be sent to the AI provider. Raw rows are not added.
Use web search with OpenAI (may incur charges).
Write your question…
Send
Research competitor sales on the web
Company or competitor names
Example: your company, competitor 1, competitor 2
Research competitors
Uses public sources only. Undisclosed sales are not guessed.
CUSTOM CHARTS
Design a chart
Chart definitions are saved and the data structure is remembered.
Ask AI for a chart
Suggest chart definition
Column names may be sent; check summary sharing first.
Title
Chart type
Group by
Measure
Aggregation
Save chart
Add data to create a chart.
Saved charts
Edit
Delete
Error log
In normal use, only errors are stored on this device. Nothing is sent automatically; you can share the file with support.
Download error file
Clear errors
No errors recorded.
Record count
Total revenue
Retail sales
Warehouse sales
Retail transfers
Total cost
Profit / loss
Profit margin
Units sold
Customer satisfaction
Customers
Orders
Average order value
Products
Categories
Warehouses
Suppliers
Average unit price
Years
Months
Monthly revenue
Yearly revenue
Monthly retail sales
Yearly retail sales
Monthly warehouse sales
Yearly warehouse sales
Monthly profitability
Yearly profitability
Top customers by sales
Top products by sales
Sales by category
Sales by warehouse
Sales by supplier
Top products by units
Generated
Column
Type
Empty
Distinct
Group
Result
No automatic KPI or chart could be created from this data.
Found {{count}} models. Choose one or type a model name.
The model list is empty; enter a model name manually.
Error file downloaded.
Local error log cleared.
Select OpenAI to research competitors.
Searching public web sources…
Research complete. Review the source links in the answer.`,
  es:`DataCompass BI
Idioma
Resumen
Datos
Análisis
Gráficos
Asistente IA
PROYECTO LOCAL
Resumen
Los datos importados permanecen en este navegador. La IA recibe un resumen solo si lo permites.
Filas
Registros importados
Campos de datos
Columnas definidas
Perfil de datos
Panel
Definiciones de gráficos guardadas
Añadir datos
Crear gráfico
Todavía no hay gráficos guardados.
KPI automáticos
Se encontraron {{kpis}} KPI y {{charts}} gráficos.
Las filas originales permanecen en este dispositivo. La IA solo se contacta cuando inicias una solicitud.
ASISTENTE LLM
Asistente IA
Conexión del modelo
Proveedor
Nombre del modelo
URL base de API
Listar modelos / probar conexión
Clave API
Guardar en este dispositivo y conectar
Eliminar clave y desconectar
La clave permanece en el almacenamiento local de Chrome y se elimina al desinstalar la extensión. La aplicación no la cifra por separado.
Chat
La aplicación calcula con fórmulas fijas.
Permitir enviar nombres y tipos de columnas y resúmenes locales al proveedor de IA. No se añaden filas originales.
Buscar en la web con OpenAI (puede tener coste).
Escribe tu pregunta…
Enviar
Investigar ventas de competidores en la web
Empresa o competidores
Ejemplo: tu empresa, competidor 1, competidor 2
Investigar competidores
Solo usa fuentes públicas; no inventa ventas no publicadas.
GRÁFICOS PERSONALIZADOS
Diseña un gráfico
Se guardan las definiciones y se recuerda la estructura de datos.
Pedir un gráfico a la IA
Sugerir definición
Se pueden enviar nombres de columnas; revisa primero el permiso de resumen.
Título
Tipo de gráfico
Agrupar por
Medida
Agregación
Guardar gráfico
Añade datos para crear un gráfico.
Gráficos guardados
Editar
Eliminar
Registro de errores
En uso normal, solo los errores se guardan en este dispositivo. No se envían automáticamente; puedes compartir el archivo con soporte.
Descargar errores
Borrar errores
No hay errores registrados.
Número de registros
Ingresos totales
Ventas minoristas
Ventas de almacén
Transferencias minoristas
Coste total
Beneficio / pérdida
Margen de beneficio
Unidades vendidas
Satisfacción del cliente
Clientes
Pedidos
Valor medio del pedido
Productos
Categorías
Almacenes
Proveedores
Precio medio por unidad
Años
Meses
Ingresos mensuales
Ingresos anuales
Ventas minoristas mensuales
Ventas minoristas anuales
Ventas de almacén mensuales
Ventas de almacén anuales
Rentabilidad mensual
Rentabilidad anual
Clientes con más ventas
Productos con más ventas
Ventas por categoría
Ventas por almacén
Ventas por proveedor
Productos más vendidos por unidades
Generado
Columna
Tipo
Vacíos
Valores distintos
Grupo
Resultado
No se pudieron crear KPI o gráficos automáticos con estos datos.
Se encontraron {{count}} modelos. Elige uno o escribe el nombre.
La lista está vacía; escribe el nombre del modelo manualmente.
Archivo de errores descargado.
Registro local de errores borrado.
Selecciona OpenAI para investigar competidores.
Buscando fuentes web públicas…
Investigación terminada. Revisa los enlaces de fuentes en la respuesta.`,
  fr:`DataCompass BI
Langue
Vue d’ensemble
Données
Analyse
Graphiques
Assistant IA
PROJET LOCAL
Vue d’ensemble
Les données importées restent dans ce navigateur. L’IA ne reçoit un résumé que si vous l’autorisez.
Lignes
Enregistrements importés
Champs de données
Colonnes définies
Profil des données
Tableau de bord
Définitions de graphiques enregistrées
Ajouter des données
Créer un graphique
Aucun graphique enregistré.
KPI automatiques
{{kpis}} KPI et {{charts}} graphiques disponibles.
Les lignes brutes restent sur cet appareil. L’IA est contactée uniquement à votre demande.
ASSISTANT LLM
Assistant IA
Connexion du modèle
Fournisseur
Nom du modèle
URL de base API
Lister les modèles / tester la connexion
Clé API
Enregistrer sur cet appareil et connecter
Supprimer la clé et déconnecter
La clé reste dans le stockage local de Chrome et est supprimée à la désinstallation de l’extension. L’application ne la chiffre pas séparément.
Discussion
L’application calcule avec des formules fixes.
Autoriser l’envoi des noms/types de colonnes et des résumés locaux au fournisseur IA. Les lignes brutes ne sont pas ajoutées.
Rechercher sur le Web avec OpenAI (peut être payant).
Écrivez votre question…
Envoyer
Analyser les ventes des concurrents sur le Web
Entreprise ou concurrents
Exemple : votre entreprise, concurrent 1, concurrent 2
Analyser les concurrents
Sources publiques uniquement ; les ventes non publiées ne sont pas inventées.
GRAPHIQUES PERSONNALISÉS
Créer un graphique
Les définitions sont enregistrées et la structure des données est mémorisée.
Demander un graphique à l’IA
Suggérer une définition
Les noms de colonnes peuvent être envoyés ; vérifiez d’abord le partage du résumé.
Titre
Type de graphique
Regrouper par
Mesure
Agrégation
Enregistrer le graphique
Ajoutez des données pour créer un graphique.
Graphiques enregistrés
Modifier
Supprimer
Journal des erreurs
En usage normal, seules les erreurs sont stockées sur cet appareil. Rien n’est envoyé automatiquement ; vous pouvez transmettre le fichier au support.
Télécharger le journal
Effacer les erreurs
Aucune erreur enregistrée.
Nombre d’enregistrements
Chiffre d’affaires total
Ventes au détail
Ventes d’entrepôt
Transferts au détail
Coût total
Profit / perte
Marge bénéficiaire
Unités vendues
Satisfaction client
Clients
Commandes
Valeur moyenne de commande
Produits
Catégories
Entrepôts
Fournisseurs
Prix moyen unitaire
Années
Mois
Chiffre d’affaires mensuel
Chiffre d’affaires annuel
Ventes au détail mensuelles
Ventes au détail annuelles
Ventes d’entrepôt mensuelles
Ventes d’entrepôt annuelles
Rentabilité mensuelle
Rentabilité annuelle
Meilleurs clients par ventes
Meilleurs produits par ventes
Ventes par catégorie
Ventes par entrepôt
Ventes par fournisseur
Produits les plus vendus en quantité
Généré
Colonne
Type
Valeurs vides
Valeurs distinctes
Groupe
Résultat
Aucun KPI ou graphique automatique ne peut être créé avec ces données.
{{count}} modèles trouvés. Choisissez-en un ou saisissez son nom.
Liste vide ; saisissez le nom du modèle.
Fichier d’erreurs téléchargé.
Journal local effacé.
Sélectionnez OpenAI pour analyser les concurrents.
Recherche de sources Web publiques…
Recherche terminée. Consultez les liens des sources dans la réponse.`,
  de:`DataCompass BI
Sprache
Übersicht
Daten
Analyse
Diagramme
KI-Assistent
LOKALES PROJEKT
Übersicht
Importierte Daten bleiben in diesem Browser. Die KI erhält nur mit Ihrer Zustimmung eine Zusammenfassung.
Zeilen
Importierte Datensätze
Datenfelder
Definierte Spalten
Datenprofil
Dashboard
Gespeicherte Diagrammdefinitionen
Daten hinzufügen
Diagramm erstellen
Noch keine Diagramme gespeichert.
Automatische KPIs
{{kpis}} KPIs und {{charts}} Diagramme gefunden.
Rohdaten bleiben auf diesem Gerät. Die KI wird nur auf Ihre Anfrage kontaktiert.
LLM-ASSISTENT
KI-Assistent
Modellverbindung
Anbieter
Modellname
API-Basis-URL
Modelle abrufen / Verbindung testen
API-Schlüssel
Auf diesem Gerät speichern und verbinden
Schlüssel löschen und trennen
Der Schlüssel bleibt im lokalen Chrome-Erweiterungsspeicher und wird beim Entfernen der Erweiterung gelöscht. Die App verschlüsselt ihn nicht zusätzlich.
Chat
Die Anwendung berechnet mit festen Formeln.
Spaltennamen, Typen und lokale Zusammenfassungen an den KI-Anbieter senden. Rohzeilen werden nicht hinzugefügt.
Websuche mit OpenAI verwenden (kann Kosten verursachen).
Frage eingeben…
Senden
Wettbewerberumsätze im Web recherchieren
Unternehmen oder Wettbewerber
Beispiel: eigenes Unternehmen, Wettbewerber 1, Wettbewerber 2
Wettbewerber recherchieren
Nur öffentliche Quellen; nicht veröffentlichte Umsätze werden nicht erfunden.
EIGENE DIAGRAMME
Diagramm entwerfen
Definitionen werden gespeichert und die Datenstruktur wird wiedererkannt.
KI um ein Diagramm bitten
Definition vorschlagen
Spaltennamen können gesendet werden; prüfen Sie zuerst die Freigabe der Zusammenfassung.
Titel
Diagrammtyp
Gruppieren nach
Messwert
Aggregation
Diagramm speichern
Fügen Sie Daten hinzu, um ein Diagramm zu erstellen.
Gespeicherte Diagramme
Bearbeiten
Löschen
Fehlerprotokoll
Im normalen Betrieb werden nur Fehler auf diesem Gerät gespeichert. Es erfolgt keine automatische Übertragung; Sie können die Datei an den Support senden.
Fehlerdatei herunterladen
Fehler löschen
Keine Fehler gespeichert.
Datensätze
Gesamtumsatz
Einzelhandelsumsatz
Lagerumsatz
Einzelhandelstransfers
Gesamtkosten
Gewinn / Verlust
Gewinnspanne
Verkaufte Einheiten
Kundenzufriedenheit
Kunden
Bestellungen
Durchschnittlicher Bestellwert
Produkte
Kategorien
Lager
Lieferanten
Durchschnittlicher Stückpreis
Jahre
Monate
Monatsumsatz
Jahresumsatz
Monatlicher Einzelhandelsumsatz
Jährlicher Einzelhandelsumsatz
Monatlicher Lagerumsatz
Jährlicher Lagerumsatz
Monatliche Rentabilität
Jährliche Rentabilität
Umsatzstärkste Kunden
Umsatzstärkste Produkte
Umsatz nach Kategorie
Umsatz nach Lager
Umsatz nach Lieferant
Meistverkaufte Produkte nach Stückzahl
Erstellt
Spalte
Typ
Leerwerte
Eindeutige Werte
Gruppe
Ergebnis
Für diese Daten konnten keine automatischen KPIs oder Diagramme erstellt werden.
{{count}} Modelle gefunden. Wählen Sie eines oder geben Sie einen Namen ein.
Modellliste leer; geben Sie den Namen manuell ein.
Fehlerdatei heruntergeladen.
Lokales Fehlerprotokoll gelöscht.
Wählen Sie OpenAI für die Wettbewerbsrecherche.
Öffentliche Webquellen werden durchsucht…
Recherche abgeschlossen. Prüfen Sie die Quellenlinks in der Antwort.`,
  pt:`DataCompass BI
Idioma
Visão geral
Dados
Análise
Gráficos
Assistente de IA
PROJETO LOCAL
Visão geral
Os dados importados ficam neste navegador. A IA recebe um resumo apenas se você permitir.
Linhas
Registros importados
Campos de dados
Colunas definidas
Perfil dos dados
Painel
Definições de gráficos salvas
Adicionar dados
Criar gráfico
Ainda não há gráficos salvos.
KPIs automáticos
{{kpis}} KPIs e {{charts}} gráficos encontrados.
As linhas brutas ficam neste dispositivo. A IA só é contatada quando você inicia uma solicitação.
ASSISTENTE LLM
Assistente de IA
Conexão do modelo
Provedor
Nome do modelo
URL base da API
Listar modelos / testar conexão
Chave API
Salvar neste dispositivo e conectar
Excluir chave e desconectar
A chave fica no armazenamento local do Chrome e é removida ao desinstalar a extensão. O aplicativo não a criptografa separadamente.
Conversa
O aplicativo calcula usando fórmulas fixas.
Permitir o envio de nomes/tipos de colunas e resumos locais ao provedor de IA. As linhas brutas não são incluídas.
Usar pesquisa na web com OpenAI (pode gerar custos).
Escreva sua pergunta…
Enviar
Pesquisar vendas de concorrentes na web
Empresa ou concorrentes
Exemplo: sua empresa, concorrente 1, concorrente 2
Pesquisar concorrentes
Usa apenas fontes públicas; vendas não divulgadas não são inventadas.
GRÁFICOS PERSONALIZADOS
Criar gráfico
As definições são salvas e a estrutura dos dados é lembrada.
Pedir gráfico à IA
Sugerir definição
Nomes de colunas podem ser enviados; verifique primeiro a permissão de resumo.
Título
Tipo de gráfico
Agrupar por
Medida
Agregação
Salvar gráfico
Adicione dados para criar um gráfico.
Gráficos salvos
Editar
Excluir
Registro de erros
No uso normal, apenas erros são armazenados neste dispositivo. Nada é enviado automaticamente; você pode compartilhar o arquivo com o suporte.
Baixar erros
Limpar erros
Nenhum erro registrado.
Número de registros
Receita total
Vendas no varejo
Vendas do armazém
Transferências no varejo
Custo total
Lucro / prejuízo
Margem de lucro
Unidades vendidas
Satisfação do cliente
Clientes
Pedidos
Valor médio do pedido
Produtos
Categorias
Armazéns
Fornecedores
Preço médio unitário
Anos
Meses
Receita mensal
Receita anual
Vendas mensais no varejo
Vendas anuais no varejo
Vendas mensais do armazém
Vendas anuais do armazém
Rentabilidade mensal
Rentabilidade anual
Clientes com mais vendas
Produtos com mais vendas
Vendas por categoria
Vendas por armazém
Vendas por fornecedor
Produtos mais vendidos em unidades
Gerado
Coluna
Tipo
Vazios
Valores distintos
Grupo
Resultado
Não foi possível criar KPI ou gráfico automático com estes dados.
{{count}} modelos encontrados. Escolha um ou digite o nome.
A lista está vazia; digite o nome do modelo manualmente.
Arquivo de erros baixado.
Registro local de erros limpo.
Selecione OpenAI para pesquisar concorrentes.
Pesquisando fontes públicas na web…
Pesquisa concluída. Confira os links das fontes na resposta.`,
  ru:`DataCompass BI
Язык
Обзор
Данные
Анализ
Графики
ИИ-ассистент
ЛОКАЛЬНЫЙ ПРОЕКТ
Обзор
Импортированные данные остаются в этом браузере. ИИ получает сводку только с вашего разрешения.
Строки
Импортированные записи
Поля данных
Определённые столбцы
Профиль данных
Панель
Сохранённые схемы графиков
Добавить данные
Создать график
Сохранённых графиков пока нет.
Автоматические KPI
Найдено KPI: {{kpis}}, графиков: {{charts}}.
Исходные строки остаются на устройстве. ИИ вызывается только по вашему запросу.
LLM-АССИСТЕНТ
ИИ-ассистент
Подключение модели
Провайдер
Название модели
Базовый URL API
Список моделей / проверка соединения
Ключ API
Сохранить на устройстве и подключить
Удалить ключ и отключить
Ключ хранится в локальном хранилище Chrome и удаляется при удалении расширения. Приложение не шифрует его отдельно.
Чат
Расчёты выполняются фиксированными формулами приложения.
Разрешить отправку названий/типов столбцов и локальных сводок провайдеру ИИ. Исходные строки не добавляются.
Искать в вебе с OpenAI (может взиматься плата).
Введите вопрос…
Отправить
Исследовать продажи конкурентов в интернете
Компания или конкуренты
Пример: ваша компания, конкурент 1, конкурент 2
Исследовать конкурентов
Используются только открытые источники; неизвестные продажи не выдумываются.
СВОИ ГРАФИКИ
Создать график
Схемы сохраняются, структура данных запоминается.
Попросить ИИ создать график
Предложить схему
Названия столбцов могут быть отправлены; сначала проверьте разрешение на сводку.
Название
Тип графика
Группировка
Показатель
Агрегация
Сохранить график
Добавьте данные, чтобы создать график.
Сохранённые графики
Изменить
Удалить
Журнал ошибок
В обычном режиме ошибки хранятся только на этом устройстве. Автоматической отправки нет; файл можно передать службе поддержки.
Скачать ошибки
Очистить ошибки
Ошибок пока нет.
Количество записей
Общая выручка
Розничные продажи
Продажи со склада
Розничные перемещения
Общие затраты
Прибыль / убыток
Рентабельность
Проданные единицы
Удовлетворённость клиентов
Клиенты
Заказы
Средняя сумма заказа
Товары
Категории
Склады
Поставщики
Средняя цена за единицу
Годы
Месяцы
Выручка по месяцам
Выручка по годам
Розничные продажи по месяцам
Розничные продажи по годам
Продажи со склада по месяцам
Продажи со склада по годам
Прибыльность по месяцам
Прибыльность по годам
Клиенты с наибольшими продажами
Товары с наибольшими продажами
Продажи по категориям
Продажи по складам
Продажи по поставщикам
Самые продаваемые товары по количеству
Создано
Столбец
Тип
Пустые
Уникальные
Группа
Результат
Не удалось создать автоматические KPI или графики для этих данных.
Найдено моделей: {{count}}. Выберите модель или введите название.
Список моделей пуст; введите название вручную.
Файл ошибок загружен.
Локальный журнал ошибок очищен.
Для анализа конкурентов выберите OpenAI.
Поиск открытых источников в интернете…
Анализ завершён. Проверьте ссылки на источники в ответе.`,
  zh:`DataCompass BI
语言
概览
数据
分析
图表
AI 助手
本地项目
概览
导入的数据保存在此浏览器中。只有在你允许时，AI 才会收到汇总。
行数
导入记录
数据字段
已识别列
数据概况
仪表板
已保存的图表定义
添加数据
创建图表
尚无已保存图表。
自动 KPI
已识别 {{kpis}} 个 KPI 和 {{charts}} 个图表。
原始行保留在此设备。只有你发起请求时才会联系 AI。
LLM 助手
AI 助手
模型连接
提供商
模型名称
API 基础 URL
列出模型 / 测试连接
API 密钥
保存在此设备并连接
删除密钥并断开连接
密钥保存在 Chrome 扩展本地存储中，卸载扩展时删除。应用不会另行加密。
聊天
计算由应用中的固定公式完成。
允许将列名、类型和本地汇总发送给 AI 提供商。不会自动附加原始数据行。
使用 OpenAI 网页搜索（可能产生费用）。
输入问题…
发送
联网分析竞争对手销售
公司或竞争对手
例如：公司名称、竞争对手 1、竞争对手 2
研究竞争对手
仅使用公开来源；不猜测未披露的销售数据。
自定义图表
设计图表
保存图表定义并记住数据结构。
让 AI 建议图表
建议图表定义
可能发送列名；请先检查汇总共享权限。
标题
图表类型
分组字段
指标
聚合方式
保存图表
添加数据以创建图表。
已保存图表
编辑
删除
错误日志
正常使用时仅在此设备保存错误，不会自动发送；你可以将文件提供给支持人员。
下载错误文件
清除错误
没有错误记录。
记录数
总收入
零售销售额
仓库销售额
零售调拨
总成本
利润 / 亏损
利润率
销售数量
客户满意度
客户数
订单数
平均订单金额
产品数
类别数
仓库数
供应商数
平均单价
年份数
月份数
月收入
年收入
月零售销售额
年零售销售额
月仓库销售额
年仓库销售额
月度盈利能力
年度盈利能力
销售额最高的客户
销售额最高的产品
按类别销售
按仓库销售
按供应商销售
销量最高的产品
生成时间
列
类型
空值
唯一值
分组
结果
无法根据这些数据创建自动 KPI 或图表。
找到 {{count}} 个模型。请选择或输入模型名称。
模型列表为空，请手动输入名称。
错误文件已下载。
本地错误日志已清除。
请选择 OpenAI 来分析竞争对手。
正在搜索公开网页来源…
研究完成。请查看回答中的来源链接。`,
  ja:`DataCompass BI
言語
概要
データ
分析
グラフ
AI アシスタント
ローカルプロジェクト
概要
インポートしたデータはこのブラウザーに保存されます。許可した場合のみ、AI に要約を送信します。
行数
インポートしたレコード
データ項目
定義済み列
データ概要
ダッシュボード
保存済みグラフ定義
データを追加
グラフを作成
保存済みグラフはありません。
自動 KPI
KPI {{kpis}} 件、グラフ {{charts}} 件を検出しました。
元データの行はこの端末に保存されます。AI への送信は操作したときだけ行います。
LLM アシスタント
AI アシスタント
モデル接続
プロバイダー
モデル名
API ベース URL
モデル一覧 / 接続テスト
API キー
この端末に保存して接続
キーを削除して切断
キーは Chrome 拡張機能のローカルストレージに保存され、拡張機能を削除すると消去されます。アプリによる追加の暗号化はありません。
チャット
計算はアプリの固定数式で行います。
列名・型・ローカル集計の送信を許可します。元データの行は自動で追加されません。
OpenAI でウェブ検索（料金が発生する場合があります）。
質問を入力…
送信
ウェブで競合他社の売上を調査
会社名または競合他社
例：自社名、競合 1、競合 2
競合を調査
公開情報のみを使用し、非公開の売上は推測しません。
カスタムグラフ
グラフを設計
定義を保存し、データ構造を記憶します。
AI にグラフを依頼
定義を提案
列名が送信される場合があります。先に要約共有を確認してください。
タイトル
グラフの種類
グループ化
指標
集計
グラフを保存
グラフを作成するにはデータを追加してください。
保存済みグラフ
編集
削除
エラーログ
通常はエラーのみをこの端末に保存します。自動送信はありません。ログファイルをサポートへ共有できます。
エラーファイルをダウンロード
エラーを消去
エラーはありません。
レコード数
総売上
小売売上
倉庫売上
小売移動
総コスト
利益 / 損失
利益率
販売数量
顧客満足度
顧客数
注文数
平均注文額
商品数
カテゴリ数
倉庫数
仕入先数
平均単価
年数
月数
月別売上
年別売上
月別小売売上
年別小売売上
月別倉庫売上
年別倉庫売上
月別収益性
年別収益性
売上上位の顧客
売上上位の商品
カテゴリ別売上
倉庫別売上
仕入先別売上
販売数量上位の商品
作成日時
列
種類
空欄
個別値
グループ
結果
このデータから自動 KPI やグラフを作成できませんでした。
モデル {{count}} 件が見つかりました。選択するか名前を入力してください。
モデル一覧が空です。モデル名を手動で入力してください。
エラーファイルをダウンロードしました。
ローカルエラーログを消去しました。
競合調査には OpenAI を選択してください。
公開ウェブ情報を検索中…
調査が完了しました。回答の出典リンクを確認してください。`,
  ar:`DataCompass BI
اللغة
نظرة عامة
البيانات
التحليل
الرسوم البيانية
مساعد الذكاء الاصطناعي
مشروع محلي
نظرة عامة
تبقى البيانات المستوردة في هذا المتصفح. لا يتلقى الذكاء الاصطناعي ملخصًا إلا بموافقتك.
الصفوف
السجلات المستوردة
حقول البيانات
الأعمدة المحددة
ملف البيانات
لوحة المعلومات
تعريفات الرسوم المحفوظة
إضافة بيانات
إنشاء رسم
لا توجد رسوم محفوظة بعد.
مؤشرات تلقائية
تم العثور على {{kpis}} مؤشرات و{{charts}} رسوم.
تبقى الصفوف الخام على هذا الجهاز. لا يتم الاتصال بالذكاء الاصطناعي إلا عند بدء طلب.
مساعد النماذج اللغوية
مساعد الذكاء الاصطناعي
اتصال النموذج
المزوّد
اسم النموذج
عنوان API الأساسي
قائمة النماذج / اختبار الاتصال
مفتاح API
حفظ على هذا الجهاز والاتصال
حذف المفتاح وقطع الاتصال
يُحفظ المفتاح في التخزين المحلي لإضافة Chrome ويُحذف عند إزالة الإضافة. لا يشفّره التطبيق بشكل منفصل.
محادثة
تُجرى الحسابات باستخدام صيغ ثابتة في التطبيق.
السماح بإرسال أسماء الأعمدة وأنواعها والملخصات المحلية إلى مزوّد الذكاء الاصطناعي. لا تُرفق الصفوف الخام.
استخدام بحث الويب مع OpenAI (قد تترتب رسوم).
اكتب سؤالك…
إرسال
تحليل مبيعات المنافسين عبر الويب
الشركة أو المنافسون
مثال: شركتك، المنافس 1، المنافس 2
تحليل المنافسين
يستخدم مصادر عامة فقط ولا يخمّن المبيعات غير المعلنة.
رسوم مخصصة
تصميم رسم
تُحفظ التعريفات ويُتذكر هيكل البيانات.
طلب رسم من الذكاء الاصطناعي
اقتراح تعريف
قد تُرسل أسماء الأعمدة؛ تحقق من مشاركة الملخص أولًا.
العنوان
نوع الرسم
التجميع حسب
المقياس
التجميع
حفظ الرسم
أضف بيانات لإنشاء رسم.
الرسوم المحفوظة
تعديل
حذف
سجل الأخطاء
في الاستخدام العادي تُحفظ الأخطاء فقط على هذا الجهاز. لا يوجد إرسال تلقائي؛ يمكنك مشاركة الملف مع الدعم.
تنزيل ملف الأخطاء
مسح الأخطاء
لا توجد أخطاء مسجلة.
عدد السجلات
إجمالي الإيرادات
مبيعات التجزئة
مبيعات المستودع
تحويلات التجزئة
إجمالي التكلفة
الربح / الخسارة
هامش الربح
الوحدات المباعة
رضا العملاء
العملاء
الطلبات
متوسط قيمة الطلب
المنتجات
الفئات
المستودعات
الموردون
متوسط سعر الوحدة
السنوات
الأشهر
الإيرادات الشهرية
الإيرادات السنوية
مبيعات التجزئة الشهرية
مبيعات التجزئة السنوية
مبيعات المستودع الشهرية
مبيعات المستودع السنوية
الربحية الشهرية
الربحية السنوية
العملاء الأعلى مبيعًا
المنتجات الأعلى مبيعًا
المبيعات حسب الفئة
المبيعات حسب المستودع
المبيعات حسب المورد
المنتجات الأكثر مبيعًا بالوحدات
تاريخ الإنشاء
العمود
النوع
فارغ
قيم مميزة
المجموعة
النتيجة
تعذر إنشاء مؤشرات أو رسوم تلقائية لهذه البيانات.
تم العثور على {{count}} نموذجًا. اختر واحدًا أو اكتب الاسم.
قائمة النماذج فارغة؛ اكتب اسم النموذج يدويًا.
تم تنزيل ملف الأخطاء.
تم مسح سجل الأخطاء المحلي.
اختر OpenAI لتحليل المنافسين.
جارٍ البحث في مصادر الويب العامة…
اكتمل البحث. راجع روابط المصادر في الإجابة.`
});

const CATALOG=Object.fromEntries(Object.entries(LINES).map(([locale,line])=>{
  const values=line.split("\n");
  if(values.length!==KEYS.length)throw new Error(`${locale} translation catalog has ${values.length} rows; expected ${KEYS.length}.`);
  return [locale,Object.fromEntries(KEYS.map((key,index)=>[key,values[index]]))];
}));

const EXTRA_KEYS="chart.groupFields\nchart.seriesBy\nchart.seriesName\nchart.measureField\nchart.formula\nchart.revenueField\nchart.costField\nchart.expression\nchart.addMeasure\nchart.removeMeasure\nformula.sum\nformula.average\nformula.count\nformula.profit\nformula.loss\nformula.margin\nformula.growth\nformula.custom\nchart.type.bar\nchart.type.line\nchart.type.area\nchart.type.pie\nchart.type.donut\nchart.type.scatter\nchart.type.candlestick\nchart.type.table\ndata.type.number\ndata.type.text\ndata.type.date".split("\n");
const EXTRA_LINES={
  tr:"Gruplama alanları\nRenk / seri sütunu\nSeri adı\nÖlçü sütunu\nHesaplama formülü\nGelir sütunu\nMaliyet sütunu\nÖzel formül\nÖlçü ekle\nÖlçüyü sil\nToplam\nOrtalama\nKayıt sayısı\nKâr\nZarar\nKâr marjı\nBüyüme oranı\nÖzel formül\nSütun\nÇizgi\nAlan\nPasta\nHalka\nDağılım\nMum (OHLC)\nTablo\nSayı\nMetin\nTarih",
  en:"Grouping fields\nColor / series column\nSeries name\nMeasure column\nCalculation formula\nRevenue column\nCost column\nCustom formula\nAdd measure\nRemove measure\nSum\nAverage\nRecord count\nProfit\nLoss\nProfit margin\nGrowth rate\nCustom formula\nBar\nLine\nArea\nPie\nDonut\nScatter\nCandlestick (OHLC)\nTable\nNumber\nText\nDate",
  es:"Campos de agrupación\nColumna de color / serie\nNombre de serie\nColumna de medida\nFórmula de cálculo\nColumna de ingresos\nColumna de costes\nFórmula personalizada\nAñadir medida\nEliminar medida\nSuma\nPromedio\nRecuento de registros\nBeneficio\nPérdida\nMargen de beneficio\nTasa de crecimiento\nFórmula personalizada\nBarras\nLínea\nÁrea\nCircular\nAnillo\nDispersión\nVelas (OHLC)\nTabla\nNúmero\nTexto\nFecha",
  fr:"Champs de regroupement\nColonne couleur / série\nNom de la série\nColonne de mesure\nFormule de calcul\nColonne de revenus\nColonne de coûts\nFormule personnalisée\nAjouter une mesure\nSupprimer la mesure\nSomme\nMoyenne\nNombre d’enregistrements\nBénéfice\nPerte\nMarge bénéficiaire\nTaux de croissance\nFormule personnalisée\nBarres\nLigne\nAire\nCamembert\nAnneau\nNuage de points\nBougies (OHLC)\nTableau\nNombre\nTexte\nDate",
  de:"Gruppierungsfelder\nFarb-/Serienspalte\nSerienname\nMessspalte\nBerechnungsformel\nUmsatzspalte\nKostenspalte\nEigene Formel\nKennzahl hinzufügen\nKennzahl entfernen\nSumme\nDurchschnitt\nDatensatzanzahl\nGewinn\nVerlust\nGewinnspanne\nWachstumsrate\nEigene Formel\nSäule\nLinie\nFläche\nKreis\nRing\nPunktwolke\nKerzen (OHLC)\nTabelle\nZahl\nText\nDatum",
  pt:"Campos de agrupamento\nColuna de cor / série\nNome da série\nColuna de medida\nFórmula de cálculo\nColuna de receita\nColuna de custo\nFórmula personalizada\nAdicionar medida\nRemover medida\nSoma\nMédia\nContagem de registros\nLucro\nPrejuízo\nMargem de lucro\nTaxa de crescimento\nFórmula personalizada\nBarras\nLinha\nÁrea\nPizza\nRosca\nDispersão\nVelas (OHLC)\nTabela\nNúmero\nTexto\nData",
  ru:"Поля группировки\nСтолбец цвета / серии\nНазвание серии\nСтолбец показателя\nФормула расчёта\nСтолбец выручки\nСтолбец затрат\nСвоя формула\nДобавить показатель\nУдалить показатель\nСумма\nСреднее\nКоличество записей\nПрибыль\nУбыток\nРентабельность\nТемп роста\nСвоя формула\nСтолбцы\nЛиния\nОбласть\nКруговая\nКольцевая\nТочечная\nСвечи (OHLC)\nТаблица\nЧисло\nТекст\nДата",
  zh:"分组字段\n颜色 / 系列字段\n系列名称\n指标字段\n计算公式\n收入字段\n成本字段\n自定义公式\n添加指标\n删除指标\n总和\n平均值\n记录数\n利润\n亏损\n利润率\n增长率\n自定义公式\n柱状图\n折线图\n面积图\n饼图\n圆环图\n散点图\n蜡烛图 (OHLC)\n表格\n数字\n文本\n日期",
  ja:"グループ項目\n色 / 系列項目\n系列名\n指標列\n計算式\n売上列\n原価列\nカスタム式\n指標を追加\n指標を削除\n合計\n平均\nレコード数\n利益\n損失\n利益率\n成長率\nカスタム式\n棒\n折れ線\n面\n円\nドーナツ\n散布図\nローソク足 (OHLC)\n表\n数値\nテキスト\n日付",
  ar:"حقول التجميع\nحقل اللون / السلسلة\nاسم السلسلة\nحقل القياس\nصيغة الحساب\nحقل الإيرادات\nحقل التكلفة\nصيغة مخصصة\nإضافة مقياس\nإزالة المقياس\nالمجموع\nالمتوسط\nعدد السجلات\nالربح\nالخسارة\nهامش الربح\nمعدل النمو\nصيغة مخصصة\nأعمدة\nخطي\nمساحة\nدائري\nحلقي\nمبعثر\nشموع (OHLC)\nجدول\nرقم\nنص\nتاريخ"
};
const EXTRA=Object.fromEntries(Object.entries(EXTRA_LINES).map(([locale,line])=>{
  const values=line.split("\n");
  if(values.length!==EXTRA_KEYS.length)throw new Error(locale+" extra translations have "+values.length+"; expected "+EXTRA_KEYS.length+".");
  return [locale,Object.fromEntries(EXTRA_KEYS.map((key,index)=>[key,values[index]]))];
}));

const CHART_HINTS={
  tr:"Önizleme için gerekli alanları tamamlayın.",
  en:"Complete the required fields to preview this chart.",
  es:"Completa los campos obligatorios para previsualizar el gráfico.",
  fr:"Complétez les champs requis pour prévisualiser le graphique.",
  de:"Füllen Sie die erforderlichen Felder aus, um das Diagramm anzuzeigen.",
  pt:"Preencha os campos obrigatórios para pré-visualizar o gráfico.",
  ru:"Заполните обязательные поля, чтобы увидеть график.",
  zh:"请填写必填字段以预览图表。",
  ja:"グラフをプレビューするには必須項目を入力してください。",
  ar:"أكمل الحقول المطلوبة لمعاينة الرسم البياني."
};

export function translate(key,locale="tr",params={}){
  let text=key==="chart.completeFields"?(CHART_HINTS[locale]??CHART_HINTS.en):CATALOG[locale]?.[key]??EXTRA[locale]?.[key]??CATALOG.en[key]??EXTRA.en[key]??key;
  for(const [name,value] of Object.entries(params))text=text.replaceAll(`{{${name}}}`,String(value));
  return text;
}

export function languageName(locale="en"){
  return LANGUAGES.find(language=>language.code===locale)?.name??LANGUAGES[0].name;
}

export function applyTranslations(root=globalThis.document,locale="tr"){
  if(!root)return;
  const doc=root.nodeType===9?root:root.ownerDocument??globalThis.document;
  if(doc?.documentElement){const language=LANGUAGES.find(item=>item.code===locale)??LANGUAGES[0];doc.documentElement.lang=language.code;doc.documentElement.dir=language.direction;}
  for(const element of root.querySelectorAll?.("[data-i18n]")??[]){
    const value=translate(element.dataset.i18n,locale);
    const textChild=[...element.childNodes].find(node=>node.nodeType===3&&node.textContent.trim());
    if(element.children.length&&textChild)textChild.textContent=` ${value} `;
    else if(!element.children.length)element.textContent=value;
  }
  for(const [attribute,dataAttribute] of [["placeholder","i18nPlaceholder"],["title","i18nTitle"],["aria-label","i18nAriaLabel"]]){
    const selector=`[data-${dataAttribute.replace(/[A-Z]/g,char=>`-${char.toLowerCase()}`)}]`;
    for(const element of root.querySelectorAll?.(selector)??[])element.setAttribute(attribute,translate(element.dataset[dataAttribute],locale));
  }
  if(doc?.title)doc.title=translate("app.title",locale);
}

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

const UI_PHRASES={
  "Sütun seçin":{tr:"Sütun seçin",en:"Select a column",es:"Selecciona una columna",fr:"Sélectionnez une colonne",de:"Spalte auswählen",pt:"Selecione uma coluna",ru:"Выберите столбец",zh:"选择列",ja:"列を選択",ar:"اختر عمودًا"},
  "● Yerel":{tr:"● Yerel",en:"● Local",es:"● Local",fr:"● Local",de:"● Lokal",pt:"● Local",ru:"● Локально",zh:"● 本地",ja:"● ローカル",ar:"● محلي"},
  "Veri kaynakları":{tr:"Veri kaynakları",en:"Data sources",es:"Fuentes de datos",fr:"Sources de données",de:"Datenquellen",pt:"Fontes de dados",ru:"Источники данных",zh:"数据源",ja:"データソース",ar:"مصادر البيانات"},
  "Veri ekle":{tr:"Veri ekle",en:"Add data",es:"Añadir datos",fr:"Ajouter des données",de:"Daten hinzufügen",pt:"Adicionar dados",ru:"Добавить данные",zh:"添加数据",ja:"データを追加",ar:"إضافة بيانات"},
  "Dosyadan veri al":{tr:"Dosyadan veri al",en:"Import from file",es:"Importar desde archivo",fr:"Importer depuis un fichier",de:"Aus Datei importieren",pt:"Importar de arquivo",ru:"Импорт из файла",zh:"从文件导入",ja:"ファイルから取り込む",ar:"استيراد من ملف"},
  "Dosya seç":{tr:"Dosya seç",en:"Choose file",es:"Elegir archivo",fr:"Choisir un fichier",de:"Datei auswählen",pt:"Escolher arquivo",ru:"Выбрать файл",zh:"选择文件",ja:"ファイルを選択",ar:"اختر ملفًا"},
  "Önizlemeyi göster":{tr:"Önizlemeyi göster",en:"Show preview",es:"Mostrar vista previa",fr:"Afficher l’aperçu",de:"Vorschau anzeigen",pt:"Mostrar pré-visualização",ru:"Показать предварительный просмотр",zh:"显示预览",ja:"プレビューを表示",ar:"عرض المعاينة"},
  "Bu veriyi içe aktar":{tr:"Bu veriyi içe aktar",en:"Import this data",es:"Importar estos datos",fr:"Importer ces données",de:"Diese Daten importieren",pt:"Importar estes dados",ru:"Импортировать эти данные",zh:"导入此数据",ja:"このデータを取り込む",ar:"استيراد هذه البيانات"},
  "İçe aktarılan veri":{tr:"İçe aktarılan veri",en:"Imported data",es:"Datos importados",fr:"Données importées",de:"Importierte Daten",pt:"Dados importados",ru:"Импортированные данные",zh:"已导入数据",ja:"インポートしたデータ",ar:"البيانات المستوردة"},
  "Güncel dönem başlangıcı":{tr:"Güncel dönem başlangıcı",en:"Current period start",es:"Inicio del período actual",fr:"Début de la période actuelle",de:"Beginn des aktuellen Zeitraums",pt:"Início do período atual",ru:"Начало текущего периода",zh:"当前期间开始",ja:"現在期間の開始",ar:"بداية الفترة الحالية"},
  "Güncel dönem bitişi":{tr:"Güncel dönem bitişi",en:"Current period end",es:"Fin del período actual",fr:"Fin de la période actuelle",de:"Ende des aktuellen Zeitraums",pt:"Fim do período atual",ru:"Конец текущего периода",zh:"当前期间结束",ja:"現在期間の終了",ar:"نهاية الفترة الحالية"},
  "Önceki dönem başlangıcı":{tr:"Önceki dönem başlangıcı",en:"Previous period start",es:"Inicio del período anterior",fr:"Début de la période précédente",de:"Beginn des vorherigen Zeitraums",pt:"Início do período anterior",ru:"Начало предыдущего периода",zh:"上一期间开始",ja:"前期間の開始",ar:"بداية الفترة السابقة"},
  "Önceki dönem bitişi":{tr:"Önceki dönem bitişi",en:"Previous period end",es:"Fin del período anterior",fr:"Fin de la période précédente",de:"Ende des vorherigen Zeitraums",pt:"Fim do período anterior",ru:"Конец предыдущего периода",zh:"上一期间结束",ja:"前期間の終了",ar:"نهاية الفترة السابقة"},
  "En çok renk serisi":{tr:"En çok renk serisi",en:"Maximum color series",es:"Máximo de series de color",fr:"Nombre maximal de séries colorées",de:"Maximale Anzahl an Farbserien",pt:"Máximo de séries coloridas",ru:"Максимум цветовых рядов",zh:"颜色系列上限",ja:"色系列の上限",ar:"الحد الأقصى لسلاسل الألوان"},
  "Çok sayıda grup varsa yalnızca en yüksek toplamı olan gruplar çizilir.":{tr:"Çok sayıda grup varsa yalnızca en yüksek toplamı olan gruplar çizilir.",en:"When there are many groups, only those with the highest totals are charted.",es:"Si hay muchos grupos, solo se muestran los que tienen los totales más altos.",fr:"S’il y a beaucoup de groupes, seuls ceux dont le total est le plus élevé sont affichés.",de:"Bei vielen Gruppen werden nur die mit den höchsten Summen dargestellt.",pt:"Quando há muitos grupos, apenas os de maiores totais são exibidos.",ru:"Если групп много, на диаграмме будут только группы с наибольшими итогами.",zh:"分组较多时，只显示总计最高的组。",ja:"グループ数が多い場合、合計値が最も高いグループのみを表示します。",ar:"عند وجود مجموعات كثيرة، يُعرض فقط أصحاب الإجماليات الأعلى."},
  "Özel formül":{tr:"Özel formül",en:"Custom formula",es:"Fórmula personalizada",fr:"Formule personnalisée",de:"Benutzerdefinierte Formel",pt:"Fórmula personalizada",ru:"Пользовательская формула",zh:"自定义公式",ja:"カスタム数式",ar:"صيغة مخصصة"},
  "Hesapla":{tr:"Hesapla",en:"Calculate",es:"Calcular",fr:"Calculer",de:"Berechnen",pt:"Calcular",ru:"Рассчитать",zh:"计算",ja:"計算",ar:"احسب"},
  "Dönem karşılaştırması":{tr:"Dönem karşılaştırması",en:"Period comparison",es:"Comparación de períodos",fr:"Comparaison des périodes",de:"Zeitraumvergleich",pt:"Comparação de períodos",ru:"Сравнение периодов",zh:"期间比较",ja:"期間比較",ar:"مقارنة الفترات"},
  "Temel metrik":{tr:"Temel metrik",en:"Core metric",es:"Métrica principal",fr:"Indicateur principal",de:"Kernkennzahl",pt:"Métrica principal",ru:"Основной показатель",zh:"核心指标",ja:"主要指標",ar:"المقياس الأساسي"},
  "Tabloları oku":{tr:"Tabloları oku",en:"Load tables",es:"Cargar tablas",fr:"Charger les tables",de:"Tabellen laden",pt:"Carregar tabelas",ru:"Загрузить таблицы",zh:"加载表",ja:"テーブルを読み込む",ar:"تحميل الجداول"},
  "Kopyala ve bağlan":{tr:"Kopyala ve bağlan",en:"Copy and connect",es:"Copiar y conectar",fr:"Copier et connecter",de:"Kopieren und verbinden",pt:"Copiar e conectar",ru:"Скопировать и подключить",zh:"复制并连接",ja:"コピーして接続",ar:"نسخ والاتصال"},
  "Canlı yenilemeyi durdur":{tr:"Canlı yenilemeyi durdur",en:"Stop live refresh",es:"Detener actualización automática",fr:"Arrêter l’actualisation",de:"Live-Aktualisierung stoppen",pt:"Parar atualização automática",ru:"Остановить автообновление",zh:"停止自动刷新",ja:"自動更新を停止",ar:"إيقاف التحديث المباشر"},
  "Dil":{tr:"Dil",en:"Language",es:"Idioma",fr:"Langue",de:"Sprache",pt:"Idioma",ru:"Язык",zh:"语言",ja:"言語",ar:"اللغة"},
  "İçeriğe geç":{tr:"İçeriğe geç",en:"Skip to content",es:"Ir al contenido",fr:"Aller au contenu",de:"Zum Inhalt springen",pt:"Ir para o conteúdo",ru:"Перейти к содержимому",zh:"跳到内容",ja:"本文へ移動",ar:"انتقل إلى المحتوى"},
  "Hata kayıtları":{tr:"Hata kayıtları",en:"Error logs",es:"Registros de errores",fr:"Journaux d’erreurs",de:"Fehlerprotokolle",pt:"Registros de erros",ru:"Журнал ошибок",zh:"错误日志",ja:"エラーログ",ar:"سجلات الأخطاء"},
  "Koyu temaya geç":{tr:"Koyu temaya geç",en:"Switch to dark theme",es:"Cambiar al tema oscuro",fr:"Passer au thème sombre",de:"Zum dunklen Design wechseln",pt:"Mudar para o tema escuro",ru:"Переключить на тёмную тему",zh:"切换到深色主题",ja:"ダークテーマに切り替え",ar:"التبديل إلى المظهر الداكن"},
  "Açık temaya geç":{tr:"Açık temaya geç",en:"Switch to light theme",es:"Cambiar al tema claro",fr:"Passer au thème clair",de:"Zum hellen Design wechseln",pt:"Mudar para o tema claro",ru:"Переключить на светлую тему",zh:"切换到浅色主题",ja:"ライトテーマに切り替え",ar:"التبديل إلى المظهر الفاتح"},
  "API temel adresi":{tr:"API temel adresi",en:"API base URL",es:"URL base de API",fr:"URL de base de l’API",de:"API-Basis-URL",pt:"URL base da API",ru:"Базовый URL API",zh:"API 基础 URL",ja:"API ベース URL",ar:"عنوان URL الأساسي لـ API"},
  "Tablo listesi GET yolu":{tr:"Tablo listesi GET yolu",en:"Table list GET path",es:"Ruta GET de lista de tablas",fr:"Chemin GET de la liste des tables",de:"GET-Pfad für Tabellenliste",pt:"Caminho GET da lista de tabelas",ru:"GET-путь списка таблиц",zh:"表列表 GET 路径",ja:"テーブル一覧の GET パス",ar:"مسار GET لقائمة الجداول"},
  "Satırlar GET yolu":{tr:"Satırlar GET yolu",en:"Rows GET path",es:"Ruta GET de filas",fr:"Chemin GET des lignes",de:"GET-Pfad für Zeilen",pt:"Caminho GET das linhas",ru:"GET-путь строк",zh:"行 GET 路径",ja:"行データの GET パス",ar:"مسار GET للصفوف"},
  "İsteğe bağlı Bearer token":{tr:"İsteğe bağlı Bearer token",en:"Optional bearer token",es:"Token bearer opcional",fr:"Jeton Bearer facultatif",de:"Optionales Bearer-Token",pt:"Token Bearer opcional",ru:"Необязательный Bearer-токен",zh:"可选 Bearer 令牌",ja:"任意の Bearer トークン",ar:"رمز Bearer اختياري"},
  "Hesaplama":{tr:"Hesaplama",en:"Calculation",es:"Cálculo",fr:"Calcul",de:"Berechnung",pt:"Cálculo",ru:"Расчёт",zh:"计算",ja:"計算",ar:"الحساب"},
  "Dönemleri karşılaştır":{tr:"Dönemleri karşılaştır",en:"Compare periods",es:"Comparar períodos",fr:"Comparer les périodes",de:"Zeiträume vergleichen",pt:"Comparar períodos",ru:"Сравнить периоды",zh:"比较期间",ja:"期間を比較",ar:"مقارنة الفترات"},
  "Grafiği kaydet":{tr:"Grafiği kaydet",en:"Save chart",es:"Guardar gráfico",fr:"Enregistrer le graphique",de:"Diagramm speichern",pt:"Salvar gráfico",ru:"Сохранить диаграмму",zh:"保存图表",ja:"グラフを保存",ar:"حفظ الرسم البياني"},
  "Yeni analiz":{tr:"Yeni analiz",en:"New analysis",es:"Nuevo análisis",fr:"Nouvelle analyse",de:"Neue Analyse",pt:"Nova análise",ru:"Новый анализ",zh:"新分析",ja:"新しい分析",ar:"تحليل جديد"},
  "Aylara göre geliri çizgi grafik olarak göster":{tr:"Aylara göre geliri çizgi grafik olarak göster",en:"Show revenue by month as a line chart",es:"Mostrar los ingresos mensuales en un gráfico de líneas",fr:"Afficher le chiffre d’affaires mensuel en courbe",de:"Umsatz nach Monat als Liniendiagramm anzeigen",pt:"Mostrar receita mensal em um gráfico de linhas",ru:"Показать выручку по месяцам линейной диаграммой",zh:"用折线图显示月收入",ja:"月別売上を折れ線グラフで表示",ar:"عرض الإيرادات الشهرية في مخطط خطي"},
  "Bu cihazda saklanır":{tr:"Bu cihazda saklanır",en:"Stored on this device",es:"Se guarda en este dispositivo",fr:"Stocké sur cet appareil",de:"Auf diesem Gerät gespeichert",pt:"Armazenado neste dispositivo",ru:"Хранится на этом устройстве",zh:"存储在此设备上",ja:"この端末に保存",ar:"يُحفظ على هذا الجهاز"},
  "Dosyanızın bir kopyası bu Chrome profilinde saklanır; kaynak dosyanız değişmez.":{tr:"Dosyanızın bir kopyası bu Chrome profilinde saklanır; kaynak dosyanız değişmez.",en:"A copy of your file is stored in this Chrome profile; the source file is not changed.",es:"Se guarda una copia del archivo en este perfil de Chrome; el archivo original no cambia.",fr:"Une copie du fichier est conservée dans ce profil Chrome ; le fichier source reste inchangé.",de:"Eine Kopie Ihrer Datei wird in diesem Chrome-Profil gespeichert; die Quelldatei bleibt unverändert.",pt:"Uma cópia do arquivo é salva neste perfil do Chrome; o arquivo original não é alterado.",ru:"Копия файла хранится в этом профиле Chrome; исходный файл не изменяется.",zh:"文件副本保存在此 Chrome 配置文件中；源文件不会更改。",ja:"ファイルのコピーはこの Chrome プロフィールに保存され、元のファイルは変更されません。",ar:"تُحفظ نسخة من الملف في ملف Chrome هذا؛ ولن يتم تغيير الملف الأصلي."},
  "CSV, TSV, TXT, JSON, JSONL, PDF, XLSX ve PPTX dosyaları bu cihazda okunur. AI ile tabloya dönüştürme seçilirse önizlenen metin LLM sağlayıcınıza gönderilir.":{tr:"CSV, TSV, TXT, JSON, JSONL, PDF, XLSX ve PPTX dosyaları bu cihazda okunur. AI ile tabloya dönüştürme seçilirse önizlenen metin LLM sağlayıcınıza gönderilir.",en:"CSV, TSV, TXT, JSON, JSONL, PDF, XLSX and PPTX files are read on this device. If you choose AI table conversion, previewed text is sent to your LLM provider.",es:"Los archivos CSV, TSV, TXT, JSON, JSONL, PDF, XLSX y PPTX se leen en este dispositivo. Si eliges convertir con IA, el texto de vista previa se envía a tu proveedor LLM.",fr:"Les fichiers CSV, TSV, TXT, JSON, JSONL, PDF, XLSX et PPTX sont lus sur cet appareil. Si vous choisissez la conversion IA, le texte prévisualisé est envoyé à votre fournisseur LLM.",de:"CSV-, TSV-, TXT-, JSON-, JSONL-, PDF-, XLSX- und PPTX-Dateien werden auf diesem Gerät gelesen. Bei KI-Tabellenumwandlung wird der Vorschautext an Ihren LLM-Anbieter gesendet.",pt:"Arquivos CSV, TSV, TXT, JSON, JSONL, PDF, XLSX e PPTX são lidos neste dispositivo. Se escolher a conversão por IA, o texto da prévia será enviado ao provedor LLM.",ru:"Файлы CSV, TSV, TXT, JSON, JSONL, PDF, XLSX и PPTX читаются на этом устройстве. При преобразовании с помощью ИИ текст предварительного просмотра отправляется вашему LLM-провайдеру.",zh:"CSV、TSV、TXT、JSON、JSONL、PDF、XLSX 和 PPTX 文件在此设备上读取。若选择 AI 表格转换，预览文本将发送给您的 LLM 提供商。",ja:"CSV、TSV、TXT、JSON、JSONL、PDF、XLSX、PPTX ファイルはこの端末で読み取ります。AI 変換を選ぶと、プレビューしたテキストが LLM プロバイダーに送信されます。",ar:"تُقرأ ملفات CSV وTSV وTXT وJSON وJSONL وPDF وXLSX وPPTX على هذا الجهاز. عند اختيار التحويل بالذكاء الاصطناعي، يُرسل النص المعاين إلى مزود LLM."},
  "Yalnızca HTTP GET istekleri kullanılır. Yazma/silme çağrısı yapılmaz. API'nizin GET uç noktaları da salt okunur olmalıdır. Bağlantı açıkken kopya 10 dakikada bir yenilenir.":{tr:"Yalnızca HTTP GET istekleri kullanılır. Yazma/silme çağrısı yapılmaz. API'nizin GET uç noktaları da salt okunur olmalıdır. Bağlantı açıkken kopya 10 dakikada bir yenilenir.",en:"Only HTTP GET requests are used. No write or delete calls are made. Your API GET endpoints must also be read-only. The copy refreshes every 10 minutes while connected.",es:"Solo se usan solicitudes HTTP GET. No se realizan escrituras ni eliminaciones. Los endpoints GET de la API también deben ser de solo lectura. La copia se actualiza cada 10 minutos mientras esté conectada.",fr:"Seules des requêtes HTTP GET sont utilisées. Aucune écriture ni suppression n’est effectuée. Les points de terminaison GET de votre API doivent aussi être en lecture seule. La copie est actualisée toutes les 10 minutes lorsque la connexion est ouverte.",de:"Es werden nur HTTP-GET-Anfragen verwendet. Es erfolgen keine Schreib- oder Löschaufrufe. Auch Ihre GET-Endpunkte müssen schreibgeschützt sein. Bei geöffneter Verbindung wird die Kopie alle 10 Minuten aktualisiert.",pt:"Somente solicitações HTTP GET são usadas. Nenhuma gravação ou exclusão é feita. Os endpoints GET da API também devem ser somente leitura. A cópia é atualizada a cada 10 minutos enquanto conectada.",ru:"Используются только HTTP GET-запросы. Запись и удаление не выполняются. GET-конечные точки API также должны быть только для чтения. При открытом соединении копия обновляется каждые 10 минут.",zh:"仅使用 HTTP GET 请求，不会执行写入或删除。您的 API GET 端点也必须为只读。连接开启时，副本每 10 分钟刷新一次。",ja:"HTTP GET リクエストのみを使用し、書き込みや削除は行いません。API の GET エンドポイントも読み取り専用である必要があります。接続中は 10 分ごとにコピーを更新します。",ar:"تُستخدم طلبات HTTP GET فقط ولا تُجرى عمليات كتابة أو حذف. يجب أن تكون نقاط GET في API للقراءة فقط أيضًا. تُحدّث النسخة كل 10 دقائق أثناء الاتصال."},
  "{table} seçilen tablo adıyla değiştirilir. Yanıt rows/data/items/records dizisi olmalı.":{tr:"{table} seçilen tablo adıyla değiştirilir. Yanıt rows/data/items/records dizisi olmalı.",en:"{table} is replaced with the selected table name. The response must contain a rows/data/items/records array.",es:"{table} se sustituye por el nombre de la tabla seleccionada. La respuesta debe contener una matriz rows/data/items/records.",fr:"{table} est remplacé par le nom de la table sélectionnée. La réponse doit contenir un tableau rows/data/items/records.",de:"{table} wird durch den Namen der ausgewählten Tabelle ersetzt. Die Antwort muss ein rows/data/items/records-Array enthalten.",pt:"{table} é substituído pelo nome da tabela selecionada. A resposta deve conter uma matriz rows/data/items/records.",ru:"{table} заменяется именем выбранной таблицы. Ответ должен содержать массив rows/data/items/records.",zh:"{table} 将替换为所选表名。响应必须包含 rows/data/items/records 数组。",ja:"{table} は選択したテーブル名に置き換わります。応答には rows/data/items/records 配列が必要です。",ar:"يُستبدل {table} باسم الجدول المحدد. يجب أن تحتوي الاستجابة على مصفوفة rows/data/items/records."},
  "İzin ver: Seçilen belgenin çıkarılan içeriği tabloya dönüştürülmek üzere yapılandırılmış veri çıkarımı yapan AI sağlayıcısına gönderilsin. Hassas bilgileri önce gözden geçirin.":{tr:"İzin ver: Seçilen belgenin çıkarılan içeriği tabloya dönüştürülmek üzere yapılandırılmış veri çıkarımı yapan AI sağlayıcısına gönderilsin. Hassas bilgileri önce gözden geçirin.",en:"Allow the extracted content of this document to be sent to your AI provider for conversion into a table. Review sensitive information first.",es:"Permitir que el contenido extraído del documento se envíe al proveedor de IA para convertirlo en una tabla. Revisa primero la información sensible.",fr:"Autoriser l’envoi du contenu extrait de ce document à votre fournisseur IA pour le convertir en tableau. Vérifiez d’abord les informations sensibles.",de:"Erlauben, dass der extrahierte Dokumentinhalt zur Umwandlung in eine Tabelle an Ihren KI-Anbieter gesendet wird. Prüfen Sie vorher sensible Informationen.",pt:"Permitir que o conteúdo extraído deste documento seja enviado ao provedor de IA para conversão em tabela. Revise informações confidenciais antes.",ru:"Разрешить отправку извлечённого содержимого документа вашему ИИ-провайдеру для преобразования в таблицу. Сначала проверьте конфиденциальные данные.",zh:"允许将此文档提取的内容发送给 AI 提供商以转换为表格。请先检查敏感信息。",ja:"抽出した内容を表に変換するため AI プロバイダーへ送信することを許可します。機密情報を事前に確認してください。",ar:"السماح بإرسال المحتوى المستخرج من هذا المستند إلى مزود الذكاء الاصطناعي لتحويله إلى جدول. راجع المعلومات الحساسة أولاً."},
  "Sunucudaki tablodan salt okunur kopya al":{tr:"Sunucudaki tablodan salt okunur kopya al",en:"Copy a server table in read-only mode",es:"Copiar una tabla del servidor en modo de solo lectura",fr:"Copier une table serveur en lecture seule",de:"Servertabelle schreibgeschützt kopieren",pt:"Copiar tabela do servidor em modo somente leitura",ru:"Скопировать таблицу сервера только для чтения",zh:"以只读方式复制服务器表",ja:"サーバーテーブルを読み取り専用でコピー",ar:"نسخ جدول الخادم للقراءة فقط"},
  "Hata tanılama":{tr:"Hata tanılama",en:"Error diagnostics",es:"Diagnóstico de errores",fr:"Diagnostic des erreurs",de:"Fehlerdiagnose",pt:"Diagnóstico de erros",ru:"Диагностика ошибок",zh:"错误诊断",ja:"エラー診断",ar:"تشخيص الأخطاء"},
  "Kayıtlarda ara":{tr:"Kayıtlarda ara",en:"Search logs",es:"Buscar en registros",fr:"Rechercher dans les journaux",de:"Protokolle durchsuchen",pt:"Pesquisar registros",ru:"Поиск в журналах",zh:"搜索日志",ja:"ログを検索",ar:"البحث في السجلات"},
  "Kaynak dosyanız değişmez.":{tr:"Kaynak dosyanız değişmez.",en:"Your source file will not be changed.",es:"El archivo original no se modificará.",fr:"Le fichier source ne sera pas modifié.",de:"Die Quelldatei wird nicht geändert.",pt:"O arquivo original não será alterado.",ru:"Исходный файл не будет изменён.",zh:"源文件不会被修改。",ja:"元のファイルは変更されません。",ar:"لن يتم تغيير الملف الأصلي."},
  "Ayraç":{tr:"Ayraç",en:"Delimiter",es:"Separador",fr:"Séparateur",de:"Trennzeichen",pt:"Delimitador",ru:"Разделитель",zh:"分隔符",ja:"区切り文字",ar:"الفاصل"},
  "Başlık satırı":{tr:"Başlık satırı",en:"Header row",es:"Fila de encabezado",fr:"Ligne d’en-tête",de:"Kopfzeile",pt:"Linha de cabeçalho",ru:"Строка заголовка",zh:"标题行",ja:"ヘッダー行",ar:"صف العناوين"},
  "Metin kodlaması":{tr:"Metin kodlaması",en:"Text encoding",es:"Codificación de texto",fr:"Encodage du texte",de:"Textkodierung",pt:"Codificação de texto",ru:"Кодировка текста",zh:"文本编码",ja:"テキスト エンコーディング",ar:"ترميز النص"},
  "Excel sayfası":{tr:"Excel sayfası",en:"Excel sheet",es:"Hoja de Excel",fr:"Feuille Excel",de:"Excel-Arbeitsblatt",pt:"Planilha do Excel",ru:"Лист Excel",zh:"Excel 工作表",ja:"Excel シート",ar:"ورقة Excel"},
  "Gruplama alanı":{tr:"Gruplama alanı",en:"Grouping field",es:"Campo de agrupación",fr:"Champ de regroupement",de:"Gruppierungsfeld",pt:"Campo de agrupamento",ru:"Поле группировки",zh:"分组字段",ja:"グループ項目",ar:"حقل التجميع"},
  "X ekseni (sayı)":{tr:"X ekseni (sayı)",en:"X axis (numeric)",es:"Eje X (numérico)",fr:"Axe X (numérique)",de:"X-Achse (numerisch)",pt:"Eixo X (numérico)",ru:"Ось X (число)",zh:"X 轴（数值）",ja:"X 軸（数値）",ar:"المحور X (رقمي)"},
  "Y ekseni (sayı)":{tr:"Y ekseni (sayı)",en:"Y axis (numeric)",es:"Eje Y (numérico)",fr:"Axe Y (numérique)",de:"Y-Achse (numerisch)",pt:"Eixo Y (numérico)",ru:"Ось Y (число)",zh:"Y 轴（数值）",ja:"Y 軸（数値）",ar:"المحور Y (رقمي)"},
  "Tarih / sıralama alanı":{tr:"Tarih / sıralama alanı",en:"Date / ordering field",es:"Campo de fecha / orden",fr:"Champ de date / tri",de:"Datums-/Sortierfeld",pt:"Campo de data / ordenação",ru:"Поле даты / сортировки",zh:"日期 / 排序字段",ja:"日付 / 並べ替え項目",ar:"حقل التاريخ / الترتيب"},
  "Sayısal sütun":{tr:"Sayısal sütun",en:"Numeric column",es:"Columna numérica",fr:"Colonne numérique",de:"Numerische Spalte",pt:"Coluna numérica",ru:"Числовой столбец",zh:"数值列",ja:"数値列",ar:"عمود رقمي"},
  "Tarih sütunu":{tr:"Tarih sütunu",en:"Date column",es:"Columna de fecha",fr:"Colonne de date",de:"Datumsspalte",pt:"Coluna de data",ru:"Столбец даты",zh:"日期列",ja:"日付列",ar:"عمود التاريخ"},
  "Ölçü sütunu":{tr:"Ölçü sütunu",en:"Measure column",es:"Columna de medida",fr:"Colonne de mesure",de:"Kennzahlenspalte",pt:"Coluna de medida",ru:"Столбец показателя",zh:"度量列",ja:"指標列",ar:"عمود المقياس"},
  "Gelir sütunu":{tr:"Gelir sütunu",en:"Revenue column",es:"Columna de ingresos",fr:"Colonne de revenus",de:"Umsatzspalte",pt:"Coluna de receita",ru:"Столбец выручки",zh:"收入列",ja:"売上列",ar:"عمود الإيرادات"},
  "Maliyet sütunu":{tr:"Maliyet sütunu",en:"Cost column",es:"Columna de costes",fr:"Colonne de coûts",de:"Kostenspalte",pt:"Coluna de custo",ru:"Столбец затрат",zh:"成本列",ja:"原価列",ar:"عمود التكلفة"},
  "Seri adı":{tr:"Seri adı",en:"Series name",es:"Nombre de serie",fr:"Nom de série",de:"Serienname",pt:"Nome da série",ru:"Название серии",zh:"系列名称",ja:"系列名",ar:"اسم السلسلة"},
  "Formül":{tr:"Formül",en:"Formula",es:"Fórmula",fr:"Formule",de:"Formel",pt:"Fórmula",ru:"Формула",zh:"公式",ja:"数式",ar:"الصيغة"},
  "Açılış (Open)":{tr:"Açılış (Open)",en:"Open",es:"Apertura",fr:"Ouverture",de:"Eröffnung",pt:"Abertura",ru:"Открытие",zh:"开盘",ja:"始値",ar:"الافتتاح"},
  "En yüksek (High)":{tr:"En yüksek (High)",en:"High",es:"Máximo",fr:"Maximum",de:"Hoch",pt:"Máxima",ru:"Максимум",zh:"最高",ja:"高値",ar:"الأعلى"},
  "En düşük (Low)":{tr:"En düşük (Low)",en:"Low",es:"Mínimo",fr:"Minimum",de:"Tief",pt:"Mínima",ru:"Минимум",zh:"最低",ja:"安値",ar:"الأدنى"},
  "Kapanış (Close)":{tr:"Kapanış (Close)",en:"Close",es:"Cierre",fr:"Clôture",de:"Schluss",pt:"Fechamento",ru:"Закрытие",zh:"收盘",ja:"終値",ar:"الإغلاق"},
  "Önce veri ekleyin":{tr:"Önce veri ekleyin",en:"Add data first",es:"Añade datos primero",fr:"Ajoutez d’abord des données",de:"Fügen Sie zuerst Daten hinzu",pt:"Adicione dados primeiro",ru:"Сначала добавьте данные",zh:"请先添加数据",ja:"先にデータを追加してください",ar:"أضف البيانات أولاً"},
  "Veri kaynakları":{tr:"Veri kaynakları",en:"Data sources",es:"Fuentes de datos",fr:"Sources de données",de:"Datenquellen",pt:"Fontes de dados",ru:"Источники данных",zh:"数据源",ja:"データソース",ar:"مصادر البيانات"},
  "BELİRLİ FORMÜLLERLE ANALİZ":{tr:"BELİRLİ FORMÜLLERLE ANALİZ",en:"ANALYSIS WITH DEFINED FORMULAS",es:"ANÁLISIS CON FÓRMULAS DEFINIDAS",fr:"ANALYSE AVEC DES FORMULES DÉFINIES",de:"ANALYSE MIT FESTEN FORMELN",pt:"ANÁLISE COM FÓRMULAS DEFINIDAS",ru:"АНАЛИЗ ПО ЗАДАННЫМ ФОРМУЛАМ",zh:"使用定义公式进行分析",ja:"定義済み数式による分析",ar:"تحليل بصيغ محددة"},
  "Metrikler":{tr:"Metrikler",en:"Metrics",es:"Métricas",fr:"Indicateurs",de:"Kennzahlen",pt:"Métricas",ru:"Показатели",zh:"指标",ja:"指標",ar:"المقاييس"},
  "Sonuçları sohbet modeli değil, seçtiğiniz sütunlarda sabit formüller hesaplar.":{tr:"Sonuçları sohbet modeli değil, seçtiğiniz sütunlarda sabit formüller hesaplar.",en:"Fixed formulas calculate results from your selected columns; the chat model does not calculate them.",es:"Las fórmulas fijas calculan los resultados con las columnas elegidas; el modelo de chat no los calcula.",fr:"Les formules définies calculent les résultats à partir des colonnes choisies ; le modèle de chat ne les calcule pas.",de:"Feste Formeln berechnen Ergebnisse aus den ausgewählten Spalten; das Chatmodell führt keine Berechnungen durch.",pt:"Fórmulas fixas calculam os resultados com as colunas escolhidas; o modelo de chat não os calcula.",ru:"Результаты рассчитываются по выбранным столбцам фиксированными формулами, а не чат-моделью.",zh:"结果由固定公式根据所选列计算，聊天模型不负责计算。",ja:"結果は選択した列を使い定義済み数式で計算され、チャットモデルは計算しません。",ar:"تحسب الصيغ الثابتة النتائج باستخدام الأعمدة المحددة؛ ولا يحسبها نموذج المحادثة."},
  "Veri ekleyip hesaplama seçin.":{tr:"Veri ekleyip hesaplama seçin.",en:"Add data and choose a calculation.",es:"Añade datos y elige un cálculo.",fr:"Ajoutez des données et choisissez un calcul.",de:"Fügen Sie Daten hinzu und wählen Sie eine Berechnung.",pt:"Adicione dados e escolha um cálculo.",ru:"Добавьте данные и выберите расчёт.",zh:"添加数据并选择计算方式。",ja:"データを追加して計算方法を選択してください。",ar:"أضف البيانات واختر عملية حسابية."},
  "Dönem karşılaştırması":{tr:"Dönem karşılaştırması",en:"Period comparison",es:"Comparación de períodos",fr:"Comparaison des périodes",de:"Zeitraumvergleich",pt:"Comparação de períodos",ru:"Сравнение периодов",zh:"期间比较",ja:"期間比較",ar:"مقارنة الفترات"},
  "Karşılaştırılacak dönemleri seçin.":{tr:"Karşılaştırılacak dönemleri seçin.",en:"Select the periods to compare.",es:"Selecciona los períodos que quieras comparar.",fr:"Sélectionnez les périodes à comparer.",de:"Wählen Sie die zu vergleichenden Zeiträume aus.",pt:"Selecione os períodos para comparar.",ru:"Выберите периоды для сравнения.",zh:"选择要比较的期间。",ja:"比較する期間を選択してください。",ar:"حدد الفترات المراد مقارنتها."},
  "Gün aralıkları iki tarafta da başlangıç ve bitiş tarihlerini kapsar.":{tr:"Gün aralıkları iki tarafta da başlangıç ve bitiş tarihlerini kapsar.",en:"Both date ranges include their start and end dates.",es:"Ambos intervalos incluyen las fechas de inicio y fin.",fr:"Les deux plages incluent leurs dates de début et de fin.",de:"Beide Zeiträume schließen Anfangs- und Enddatum ein.",pt:"Os dois intervalos incluem as datas inicial e final.",ru:"Оба диапазона включают начальную и конечную даты.",zh:"两个日期范围均包含开始和结束日期。",ja:"両方の期間で開始日と終了日を含みます。",ar:"يشمل نطاقا التاريخ تاريخي البداية والنهاية."},
  "HTML rapor indir":{tr:"HTML rapor indir",en:"Download HTML report",es:"Descargar informe HTML",fr:"Télécharger le rapport HTML",de:"HTML-Bericht herunterladen",pt:"Baixar relatório HTML",ru:"Скачать HTML-отчёт",zh:"下载 HTML 报告",ja:"HTML レポートをダウンロード",ar:"تنزيل تقرير HTML"},
  "CSV indir":{tr:"CSV indir",en:"Download CSV",es:"Descargar CSV",fr:"Télécharger le CSV",de:"CSV herunterladen",pt:"Baixar CSV",ru:"Скачать CSV",zh:"下载 CSV",ja:"CSV をダウンロード",ar:"تنزيل CSV"},
  "JSON indir":{tr:"JSON indir",en:"Download JSON",es:"Descargar JSON",fr:"Télécharger le JSON",de:"JSON herunterladen",pt:"Baixar JSON",ru:"Скачать JSON",zh:"下载 JSON",ja:"JSON をダウンロード",ar:"تنزيل JSON"},
  "Yerel kopyayı sil":{tr:"Yerel kopyayı sil",en:"Delete local copy",es:"Eliminar copia local",fr:"Supprimer la copie locale",de:"Lokale Kopie löschen",pt:"Excluir cópia local",ru:"Удалить локальную копию",zh:"删除本地副本",ja:"ローカルコピーを削除",ar:"حذف النسخة المحلية"},
  "Önceki dönem sıfır; yüzde değişim hesaplanamadı.":{tr:"Önceki dönem sıfır; yüzde değişim hesaplanamadı.",en:"The previous period is zero; percentage change cannot be calculated.",es:"El período anterior es cero; no se puede calcular el cambio porcentual.",fr:"La période précédente est nulle ; la variation en pourcentage ne peut pas être calculée.",de:"Der vorherige Zeitraum ist null; die prozentuale Änderung kann nicht berechnet werden.",pt:"O período anterior é zero; não é possível calcular a variação percentual.",ru:"Предыдущий период равен нулю; процентное изменение рассчитать нельзя.",zh:"上一期间为零，无法计算百分比变化。",ja:"前の期間がゼロのため、変化率を計算できません。",ar:"الفترة السابقة تساوي صفرًا؛ لا يمكن حساب التغير بالنسبة المئوية."},
  "Henüz veri eklenmedi":{tr:"Henüz veri eklenmedi",en:"No data added yet",es:"Aún no se han añadido datos",fr:"Aucune donnée ajoutée",de:"Noch keine Daten hinzugefügt",pt:"Nenhum dado adicionado ainda",ru:"Данные ещё не добавлены",zh:"尚未添加数据",ja:"データはまだ追加されていません",ar:"لم تتم إضافة بيانات بعد"},
  "Veri yüklendiğinde hazır analizler burada gösterilir.":{tr:"Veri yüklendiğinde hazır analizler burada gösterilir.",en:"Ready-made analyses will appear here after data is loaded.",es:"Los análisis listos aparecerán aquí cuando se carguen los datos.",fr:"Les analyses prêtes à l’emploi apparaîtront ici après le chargement des données.",de:"Nach dem Laden der Daten werden hier fertige Analysen angezeigt.",pt:"As análises prontas aparecerão aqui após o carregamento dos dados.",ru:"После загрузки данных здесь появятся готовые отчёты.",zh:"加载数据后，预设分析将显示在此处。",ja:"データを読み込むと、ここに既成の分析が表示されます。",ar:"ستظهر التحليلات الجاهزة هنا بعد تحميل البيانات."},
  "VERİ KAYNAKLARI":{tr:"VERİ KAYNAKLARI",en:"DATA SOURCES",es:"FUENTES DE DATOS",fr:"SOURCES DE DONNÉES",de:"DATENQUELLEN",pt:"FONTES DE DADOS",ru:"ИСТОЧНИКИ ДАННЫХ",zh:"数据源",ja:"データソース",ar:"مصادر البيانات"},
  "Virgül (, )":{tr:"Virgül (,)",en:"Comma (,)",es:"Coma (,)",fr:"Virgule (,)",de:"Komma (,)",pt:"Vírgula (,)",ru:"Запятая (,)",zh:"逗号 (,)",ja:"カンマ (,)",ar:"فاصلة (,)"},
  "Noktalı virgül (;)":{tr:"Noktalı virgül (;)",en:"Semicolon (;) ",es:"Punto y coma (;)",fr:"Point-virgule (;)",de:"Semikolon (;)",pt:"Ponto e vírgula (;)",ru:"Точка с запятой (;)",zh:"分号 (;) ",ja:"セミコロン (;)",ar:"فاصلة منقوطة (;)"},
  "Dikey çizgi (|)":{tr:"Dikey çizgi (|)",en:"Vertical bar (|)",es:"Barra vertical (|)",fr:"Barre verticale (|)",de:"Senkrechter Strich (|)",pt:"Barra vertical (|)",ru:"Вертикальная черта (|)",zh:"竖线 (|)",ja:"縦棒 (|)",ar:"خط عمودي (|)"},
  "Otomatik":{tr:"Otomatik",en:"Automatic",es:"Automático",fr:"Automatique",de:"Automatisch",pt:"Automático",ru:"Автоматически",zh:"自动",ja:"自動",ar:"تلقائي"},
  "LLM ile tabloya dönüştür":{tr:"LLM ile tabloya dönüştür",en:"Convert to table with LLM",es:"Convertir en tabla con LLM",fr:"Convertir en tableau avec le LLM",de:"Mit LLM in Tabelle umwandeln",pt:"Converter em tabela com LLM",ru:"Преобразовать в таблицу с помощью LLM",zh:"使用 LLM 转换为表格",ja:"LLM で表に変換",ar:"التحويل إلى جدول باستخدام LLM"},
  "Henüz dosya eklenmedi.":{tr:"Henüz dosya eklenmedi.",en:"No file added yet.",es:"Aún no se ha añadido ningún archivo.",fr:"Aucun fichier ajouté.",de:"Noch keine Datei hinzugefügt.",pt:"Nenhum arquivo adicionado ainda.",ru:"Файл ещё не добавлен.",zh:"尚未添加文件。",ja:"ファイルはまだ追加されていません。",ar:"لم تتم إضافة ملف بعد."},
  "Önce tabloları oku":{tr:"Önce tabloları oku",en:"Load tables first",es:"Carga primero las tablas",fr:"Chargez d’abord les tables",de:"Laden Sie zuerst die Tabellen",pt:"Carregue as tabelas primeiro",ru:"Сначала загрузите таблицы",zh:"请先加载表",ja:"先にテーブルを読み込んでください",ar:"حمّل الجداول أولاً"},
  "Kayıt sayısı":{tr:"Kayıt sayısı",en:"Record count",es:"Número de registros",fr:"Nombre d’enregistrements",de:"Datensatzanzahl",pt:"Número de registros",ru:"Количество записей",zh:"记录数",ja:"レコード数",ar:"عدد السجلات"},
  "Zarar toplamı":{tr:"Zarar toplamı",en:"Total loss",es:"Pérdida total",fr:"Perte totale",de:"Gesamtverlust",pt:"Prejuízo total",ru:"Общий убыток",zh:"总亏损",ja:"損失合計",ar:"إجمالي الخسارة"},
  "Kâr marjı (%)":{tr:"Kâr marjı (%)",en:"Profit margin (%)",es:"Margen de beneficio (%)",fr:"Marge bénéficiaire (%)",de:"Gewinnspanne (%)",pt:"Margem de lucro (%)",ru:"Рентабельность (%)",zh:"利润率 (%)",ja:"利益率 (%)",ar:"هامش الربح (%)"},
  "Çok sayıda grup varsa yalnızca en yüksek toplamı olan gruplar çizilir.":{tr:"Çok sayıda grup varsa yalnızca en yüksek toplamı olan gruplar çizilir.",en:"When there are many groups, only those with the highest totals are shown.",es:"Si hay muchos grupos, solo se muestran los que tienen los totales más altos.",fr:"S’il y a beaucoup de groupes, seuls ceux dont le total est le plus élevé sont affichés.",de:"Bei vielen Gruppen werden nur die mit den höchsten Summen angezeigt.",pt:"Se houver muitos grupos, apenas os de totais mais altos serão exibidos.",ru:"При большом количестве групп отображаются только группы с наибольшими итогами.",zh:"分组较多时，仅显示总值最高的组。",ja:"グループが多い場合、合計値が高いグループのみ表示します。",ar:"عند وجود مجموعات كثيرة، تُعرض المجموعات ذات الإجماليات الأعلى فقط."},
  "Henüz LLM bağlantısı kurulmadı.":{tr:"Henüz LLM bağlantısı kurulmadı.",en:"No LLM connection configured yet.",es:"Aún no se ha configurado una conexión LLM.",fr:"Aucune connexion LLM n’est encore configurée.",de:"Es ist noch keine LLM-Verbindung eingerichtet.",pt:"Nenhuma conexão LLM configurada ainda.",ru:"Подключение к LLM ещё не настроено.",zh:"尚未配置 LLM 连接。",ja:"LLM 接続はまだ設定されていません。",ar:"لم يتم إعداد اتصال LLM بعد."},
  "Henüz mesaj yok. Örneğin: “Hangi sütunla kâr marjı hesaplayabilirim?”":{tr:"Henüz mesaj yok. Örneğin: “Hangi sütunla kâr marjı hesaplayabilirim?”",en:"No messages yet. For example: “Which columns can I use to calculate profit margin?”",es:"Aún no hay mensajes. Por ejemplo: «¿Qué columnas puedo usar para calcular el margen?»",fr:"Aucun message. Par exemple : « Quelles colonnes utiliser pour calculer la marge ? »",de:"Noch keine Nachrichten. Zum Beispiel: „Welche Spalten kann ich für die Gewinnspanne verwenden?“",pt:"Ainda não há mensagens. Por exemplo: “Quais colunas posso usar para calcular a margem?”",ru:"Сообщений пока нет. Например: «Какие столбцы использовать для расчёта рентабельности?»",zh:"还没有消息。例如：“可以用哪些列计算利润率？”",ja:"メッセージはまだありません。例：「利益率の計算に使える列はどれですか？」",ar:"لا توجد رسائل بعد. مثال: «ما الأعمدة التي يمكن استخدامها لحساب هامش الربح؟»"},
  "Asistana mesaj yazın":{tr:"Asistana mesaj yazın",en:"Write a message to the assistant",es:"Escribe un mensaje al asistente",fr:"Écrivez un message à l’assistant",de:"Nachricht an den Assistenten schreiben",pt:"Escreva uma mensagem para o assistente",ru:"Напишите сообщение ассистенту",zh:"给助手发送消息",ja:"アシスタントへのメッセージを入力",ar:"اكتب رسالة للمساعد"},
  "Grafik silindi.":{tr:"Grafik silindi.",en:"Chart deleted.",es:"Gráfico eliminado.",fr:"Graphique supprimé.",de:"Diagramm gelöscht.",pt:"Gráfico excluído.",ru:"Диаграмма удалена.",zh:"图表已删除。",ja:"グラフを削除しました。",ar:"تم حذف الرسم البياني."},
  "Grafik şeması kaydedildi.":{tr:"Grafik şeması kaydedildi.",en:"Chart definition saved.",es:"Definición del gráfico guardada.",fr:"Définition du graphique enregistrée.",de:"Diagrammdefinition gespeichert.",pt:"Definição do gráfico salva.",ru:"Схема диаграммы сохранена.",zh:"图表定义已保存。",ja:"グラフ定義を保存しました。",ar:"تم حفظ تعريف الرسم البياني."},
  "Henüz LLM anahtarı kaydedilmedi.":{tr:"Henüz LLM anahtarı kaydedilmedi.",en:"No LLM key saved yet.",es:"Aún no se ha guardado una clave LLM.",fr:"Aucune clé LLM enregistrée pour le moment.",de:"Noch kein LLM-Schlüssel gespeichert.",pt:"Nenhuma chave LLM salva ainda.",ru:"Ключ LLM ещё не сохранён.",zh:"尚未保存 LLM 密钥。",ja:"LLM キーはまだ保存されていません。",ar:"لم يتم حفظ مفتاح LLM بعد."},
  "API anahtarı bu cihazda kayıtlı. Modelleri listeleyerek bağlantıyı sınayın.":{tr:"API anahtarı bu cihazda kayıtlı. Modelleri listeleyerek bağlantıyı sınayın.",en:"API key saved on this device. Test the connection by loading models.",es:"Clave API guardada en este dispositivo. Prueba la conexión cargando modelos.",fr:"Clé API enregistrée sur cet appareil. Testez la connexion en chargeant les modèles.",de:"API-Schlüssel auf diesem Gerät gespeichert. Testen Sie die Verbindung, indem Sie Modelle laden.",pt:"Chave API salva neste dispositivo. Teste a conexão carregando os modelos.",ru:"Ключ API сохранён на устройстве. Проверьте подключение, загрузив модели.",zh:"API 密钥已保存在此设备。加载模型以测试连接。",ja:"API キーをこの端末に保存しました。モデル一覧を取得して接続を確認してください。",ar:"تم حفظ مفتاح API على هذا الجهاز. اختبر الاتصال بتحميل النماذج."},
  "Asistan yanıt hazırlıyor…":{tr:"Asistan yanıt hazırlıyor…",en:"The assistant is preparing a response…",es:"El asistente está preparando una respuesta…",fr:"L’assistant prépare une réponse…",de:"Der Assistent erstellt eine Antwort…",pt:"O assistente está preparando uma resposta…",ru:"Ассистент готовит ответ…",zh:"助手正在准备回复…",ja:"アシスタントが回答を準備しています…",ar:"المساعد يُعدّ الإجابة…"},
  "Yanıt hazırlandı.":{tr:"Yanıt hazırlandı.",en:"Response ready.",es:"Respuesta lista.",fr:"Réponse prête.",de:"Antwort bereit.",pt:"Resposta pronta.",ru:"Ответ готов.",zh:"回复已准备好。",ja:"回答を準備しました。",ar:"الإجابة جاهزة."},
  "Yanıt alınamadı.":{tr:"Yanıt alınamadı.",en:"Could not get a response.",es:"No se pudo obtener una respuesta.",fr:"Impossible d’obtenir une réponse.",de:"Keine Antwort erhalten.",pt:"Não foi possível obter uma resposta.",ru:"Не удалось получить ответ.",zh:"未能获取回复。",ja:"応答を取得できませんでした。",ar:"تعذر الحصول على رد."},
  "Grafik önerisi hazırlanıyor…":{tr:"Grafik önerisi hazırlanıyor…",en:"Preparing a chart suggestion…",es:"Preparando una sugerencia de gráfico…",fr:"Préparation d’une suggestion de graphique…",de:"Diagrammvorschlag wird erstellt…",pt:"Preparando uma sugestão de gráfico…",ru:"Подготовка предложения диаграммы…",zh:"正在准备图表建议…",ja:"グラフの提案を準備しています…",ar:"جارٍ إعداد اقتراح للرسم البياني…"},
  "Grafik önerisi hazır. Grupları ve formülleri düzenleyip grafiği kaydedebilirsiniz.":{tr:"Grafik önerisi hazır. Grupları ve formülleri düzenleyip grafiği kaydedebilirsiniz.",en:"Chart suggestion ready. Adjust groups and formulas, then save the chart.",es:"Sugerencia lista. Ajusta los grupos y las fórmulas y guarda el gráfico.",fr:"Suggestion prête. Ajustez les groupes et les formules, puis enregistrez le graphique.",de:"Diagrammvorschlag bereit. Passen Sie Gruppen und Formeln an und speichern Sie das Diagramm.",pt:"Sugestão pronta. Ajuste grupos e fórmulas e salve o gráfico.",ru:"Предложение готово. Настройте группы и формулы, затем сохраните диаграмму.",zh:"图表建议已就绪。调整分组和公式后保存图表。",ja:"提案の準備ができました。グループと数式を調整してグラフを保存してください。",ar:"اقتراح الرسم جاهز. عدّل المجموعات والصيغ ثم احفظ الرسم."},
  "Bu cihazdaki API anahtarı ve sağlayıcı izni kaldırıldı.":{tr:"Bu cihazdaki API anahtarı ve sağlayıcı izni kaldırıldı.",en:"The API key and provider permission were removed from this device.",es:"Se eliminaron de este dispositivo la clave API y el permiso del proveedor.",fr:"La clé API et l’autorisation du fournisseur ont été supprimées de cet appareil.",de:"API-Schlüssel und Anbieterberechtigung wurden von diesem Gerät entfernt.",pt:"A chave API e a permissão do provedor foram removidas deste dispositivo.",ru:"Ключ API и разрешение провайдера удалены с устройства.",zh:"已从此设备移除 API 密钥和提供商权限。",ja:"この端末から API キーとプロバイダー権限を削除しました。",ar:"تمت إزالة مفتاح API وإذن المزوّد من هذا الجهاز."},
  "Önce sağlayıcı ve API anahtarı ayarlarını yapın.":{tr:"Önce sağlayıcı ve API anahtarı ayarlarını yapın.",en:"Configure a provider and API key first.",es:"Configura primero un proveedor y una clave API.",fr:"Configurez d’abord un fournisseur et une clé API.",de:"Richten Sie zuerst einen Anbieter und API-Schlüssel ein.",pt:"Configure primeiro um provedor e uma chave API.",ru:"Сначала настройте провайдера и ключ API.",zh:"请先设置提供商和 API 密钥。",ja:"先にプロバイダーと API キーを設定してください。",ar:"أعدّ المزوّد ومفتاح API أولاً."},
  "Önce OpenAI API anahtarını kaydedin.":{tr:"Önce OpenAI API anahtarını kaydedin.",en:"Save your OpenAI API key first.",es:"Guarda primero tu clave API de OpenAI.",fr:"Enregistrez d’abord votre clé API OpenAI.",de:"Speichern Sie zuerst Ihren OpenAI-API-Schlüssel.",pt:"Salve primeiro sua chave API da OpenAI.",ru:"Сначала сохраните ключ API OpenAI.",zh:"请先保存 OpenAI API 密钥。",ja:"先に OpenAI API キーを保存してください。",ar:"احفظ مفتاح OpenAI API أولاً."},
  "Önce veri dosyası ekleyin.":{tr:"Önce veri dosyası ekleyin.",en:"Add a data file first.",es:"Añade primero un archivo de datos.",fr:"Ajoutez d’abord un fichier de données.",de:"Fügen Sie zuerst eine Datendatei hinzu.",pt:"Adicione primeiro um arquivo de dados.",ru:"Сначала добавьте файл данных.",zh:"请先添加数据文件。",ja:"先にデータファイルを追加してください。",ar:"أضف ملف بيانات أولاً."},
  "AI özeti paylaşma izni kapalı.":{tr:"AI özeti paylaşma izni kapalı.",en:"AI summary sharing is turned off.",es:"El uso compartido del resumen de IA está desactivado.",fr:"Le partage du résumé IA est désactivé.",de:"Die Freigabe der KI-Zusammenfassung ist deaktiviert.",pt:"O compartilhamento do resumo de IA está desativado.",ru:"Передача сводки ИИ отключена.",zh:"AI 摘要共享已关闭。",ja:"AI 要約の共有はオフです。",ar:"مشاركة ملخص الذكاء الاصطناعي متوقفة."},
  "Model adını girin.":{tr:"Model adını girin.",en:"Enter a model name.",es:"Introduce el nombre del modelo.",fr:"Saisissez le nom du modèle.",de:"Geben Sie einen Modellnamen ein.",pt:"Digite o nome do modelo.",ru:"Введите название модели.",zh:"请输入模型名称。",ja:"モデル名を入力してください。",ar:"أدخل اسم النموذج."},
  "API anahtarını girin.":{tr:"API anahtarını girin.",en:"Enter an API key.",es:"Introduce una clave API.",fr:"Saisissez une clé API.",de:"Geben Sie einen API-Schlüssel ein.",pt:"Digite uma chave API.",ru:"Введите ключ API.",zh:"请输入 API 密钥。",ja:"API キーを入力してください。",ar:"أدخل مفتاح API."},
  "Bu sağlayıcı için ağ izni verilmedi.":{tr:"Bu sağlayıcı için ağ izni verilmedi.",en:"Network access was not granted for this provider.",es:"No se concedió acceso de red a este proveedor.",fr:"L’accès réseau n’a pas été accordé à ce fournisseur.",de:"Der Netzwerkzugriff für diesen Anbieter wurde nicht erlaubt.",pt:"O acesso à rede não foi concedido para este provedor.",ru:"Провайдеру не предоставлен сетевой доступ.",zh:"未授予此提供商网络访问权限。",ja:"このプロバイダーへのネットワークアクセスが許可されていません。",ar:"لم يتم منح إذن الشبكة لهذا المزوّد."},
  "Asistan yanıt hazırlıyor…":{tr:"Asistan yanıt hazırlıyor…",en:"The assistant is preparing a response…",es:"El asistente está preparando una respuesta…",fr:"L’assistant prépare une réponse…",de:"Der Assistent erstellt eine Antwort…",pt:"O assistente está preparando uma resposta…",ru:"Ассистент готовит ответ…",zh:"助手正在准备回复…",ja:"アシスタントが回答を準備しています…",ar:"المساعد يُعدّ الإجابة…"},
  "Model adı yazın veya modelleri yenileyin":{tr:"Model adı yazın veya modelleri yenileyin",en:"Enter a model name or refresh models",es:"Escribe un modelo o actualiza la lista",fr:"Saisissez un modèle ou actualisez la liste",de:"Modellnamen eingeben oder Modelle aktualisieren",pt:"Digite um modelo ou atualize a lista",ru:"Введите модель или обновите список",zh:"输入模型名称或刷新模型列表",ja:"モデル名を入力するか一覧を更新",ar:"أدخل اسم نموذج أو حدّث القائمة"},
  "Anahtar kayıtlı; değiştirmek için yeni anahtar girin":{tr:"Anahtar kayıtlı; değiştirmek için yeni anahtar girin",en:"Key saved; enter a new key to replace it",es:"Clave guardada; introduce una nueva para reemplazarla",fr:"Clé enregistrée ; saisissez-en une nouvelle pour la remplacer",de:"Schlüssel gespeichert; zum Ersetzen neuen Schlüssel eingeben",pt:"Chave salva; digite outra para substituí-la",ru:"Ключ сохранён; введите новый для замены",zh:"密钥已保存；输入新密钥以替换",ja:"キーを保存済み。変更するには新しいキーを入力",ar:"تم حفظ المفتاح؛ أدخل مفتاحًا جديدًا لاستبداله"},
  "API anahtarını girin":{tr:"API anahtarını girin",en:"Enter your API key",es:"Introduce tu clave API",fr:"Saisissez votre clé API",de:"API-Schlüssel eingeben",pt:"Digite sua chave API",ru:"Введите ключ API",zh:"输入 API 密钥",ja:"API キーを入力",ar:"أدخل مفتاح API"},
  "Bu Chrome profilindeki yerel veri kopyası silindi.":{tr:"Bu Chrome profilindeki yerel veri kopyası silindi.",en:"The local data copy in this Chrome profile was deleted.",es:"Se eliminó la copia local de datos de este perfil de Chrome.",fr:"La copie locale des données de ce profil Chrome a été supprimée.",de:"Die lokale Datenkopie in diesem Chrome-Profil wurde gelöscht.",pt:"A cópia local dos dados neste perfil do Chrome foi excluída.",ru:"Локальная копия данных в этом профиле Chrome удалена.",zh:"已删除此 Chrome 配置文件中的本地数据副本。",ja:"この Chrome プロフィールのローカルデータを削除しました。",ar:"تم حذف نسخة البيانات المحلية من ملف Chrome هذا."},
  "Önce AI Asistanı bölümünde model ve API anahtarı ayarlayın.":{tr:"Önce AI Asistanı bölümünde model ve API anahtarı ayarlayın.",en:"Set a model and API key in the AI Assistant section first.",es:"Configura primero un modelo y una clave API en Asistente IA.",fr:"Configurez d’abord un modèle et une clé API dans l’assistant IA.",de:"Richten Sie zuerst im KI-Assistenten ein Modell und einen API-Schlüssel ein.",pt:"Configure primeiro um modelo e uma chave API na seção Assistente de IA.",ru:"Сначала укажите модель и ключ API в разделе «ИИ-ассистент».",zh:"请先在 AI 助手中设置模型和 API 密钥。",ja:"先に AI アシスタントでモデルと API キーを設定してください。",ar:"عيّن نموذجًا ومفتاح API أولاً في قسم مساعد الذكاء الاصطناعي."},
  "Grafiğin nasıl görünmesini istediğinizi yazın.":{tr:"Grafiğin nasıl görünmesini istediğinizi yazın.",en:"Describe how you want the chart to look.",es:"Describe cómo quieres que se vea el gráfico.",fr:"Décrivez l’apparence souhaitée du graphique.",de:"Beschreiben Sie, wie das Diagramm aussehen soll.",pt:"Descreva como você quer que o gráfico fique.",ru:"Опишите, как должна выглядеть диаграмма.",zh:"描述您希望图表呈现的样式。",ja:"グラフをどのように表示したいか入力してください。",ar:"صف الشكل الذي تريده للرسم البياني."},
  "Grafik oluştur":{tr:"Grafik oluştur",en:"Create chart",es:"Crear gráfico",fr:"Créer un graphique",de:"Diagramm erstellen",pt:"Criar gráfico",ru:"Создать диаграмму",zh:"创建图表",ja:"グラフを作成",ar:"إنشاء رسم بياني"},
  "Veri yerel olarak içe aktarıldı.":{tr:"Veri yerel olarak içe aktarıldı.",en:"Data imported locally.",es:"Datos importados localmente.",fr:"Données importées localement.",de:"Daten lokal importiert.",pt:"Dados importados localmente.",ru:"Данные импортированы локально.",zh:"数据已在本地导入。",ja:"データをローカルに取り込みました。",ar:"تم استيراد البيانات محليًا."},
  "Otomatik yenileme durduruldu. Yerel kopya korunuyor.":{tr:"Otomatik yenileme durduruldu. Yerel kopya korunuyor.",en:"Automatic refresh stopped. The local copy is kept.",es:"Actualización detenida. Se conserva la copia local.",fr:"Actualisation arrêtée. La copie locale est conservée.",de:"Automatische Aktualisierung gestoppt. Die lokale Kopie bleibt erhalten.",pt:"Atualização automática parada. A cópia local foi mantida.",ru:"Автообновление остановлено. Локальная копия сохранена.",zh:"自动刷新已停止。本地副本已保留。",ja:"自動更新を停止しました。ローカルコピーは保持されます。",ar:"تم إيقاف التحديث التلقائي. تم الاحتفاظ بالنسخة المحلية."}
};

const UI_PREFIXES={
  "Otomatik yenileme başarısız:":{tr:"Otomatik yenileme başarısız:",en:"Automatic refresh failed:",es:"Falló la actualización automática:",fr:"Échec de l’actualisation automatique :",de:"Automatische Aktualisierung fehlgeschlagen:",pt:"Falha na atualização automática:",ru:"Сбой автообновления:",zh:"自动刷新失败：",ja:"自動更新に失敗しました：",ar:"فشل التحديث التلقائي:"},
  "API ayarları açılamadı:":{tr:"API ayarları açılamadı:",en:"Could not load API settings:",es:"No se pudo cargar la configuración de API:",fr:"Impossible de charger les paramètres API :",de:"API-Einstellungen konnten nicht geladen werden:",pt:"Não foi possível carregar as configurações da API:",ru:"Не удалось загрузить настройки API:",zh:"无法加载 API 设置：",ja:"API 設定を読み込めませんでした：",ar:"تعذر تحميل إعدادات API:"},
  "AI ayarları açılamadı:":{tr:"AI ayarları açılamadı:",en:"Could not load AI settings:",es:"No se pudo cargar la configuración de IA:",fr:"Impossible de charger les paramètres IA :",de:"KI-Einstellungen konnten nicht geladen werden:",pt:"Não foi possível carregar as configurações de IA:",ru:"Не удалось загрузить настройки ИИ:",zh:"无法加载 AI 设置：",ja:"AI 設定を読み込めませんでした：",ar:"تعذر تحميل إعدادات الذكاء الاصطناعي:"},
  "Gizlilik tercihi kaydedilemedi:":{tr:"Gizlilik tercihi kaydedilemedi:",en:"Could not save privacy preference:",es:"No se pudo guardar la preferencia de privacidad:",fr:"Impossible d’enregistrer le choix de confidentialité :",de:"Datenschutzeinstellung konnte nicht gespeichert werden:",pt:"Não foi possível salvar a preferência de privacidade:",ru:"Не удалось сохранить настройку конфиденциальности:",zh:"无法保存隐私设置：",ja:"プライバシー設定を保存できませんでした：",ar:"تعذر حفظ تفضيل الخصوصية:"},
  "Uzantı depolaması açılamadı:":{tr:"Uzantı depolaması açılamadı:",en:"Could not open extension storage:",es:"No se pudo abrir el almacenamiento de la extensión:",fr:"Impossible d’ouvrir le stockage de l’extension :",de:"Erweiterungsspeicher konnte nicht geöffnet werden:",pt:"Não foi possível abrir o armazenamento da extensão:",ru:"Не удалось открыть хранилище расширения:",zh:"无法打开扩展存储：",ja:"拡張機能ストレージを開けませんでした：",ar:"تعذر فتح مساحة تخزين الإضافة:"},
  "Yerel veritabanı açılamadı:":{tr:"Yerel veritabanı açılamadı:",en:"Could not open the local database:",es:"No se pudo abrir la base de datos local:",fr:"Impossible d’ouvrir la base de données locale :",de:"Lokale Datenbank konnte nicht geöffnet werden:",pt:"Não foi possível abrir o banco de dados local:",ru:"Не удалось открыть локальную базу данных:",zh:"无法打开本地数据库：",ja:"ローカルデータベースを開けませんでした：",ar:"تعذر فتح قاعدة البيانات المحلية:"},
  "Bağlantı kesildi; ağ iznini tarayıcı ayarlarından da kaldırabilirsiniz.":{tr:"Bağlantı kesildi; ağ iznini tarayıcı ayarlarından da kaldırabilirsiniz.",en:"Disconnected. You can also remove network access in browser settings.",es:"Desconectado. También puedes quitar el permiso de red en la configuración del navegador.",fr:"Déconnecté. Vous pouvez aussi retirer l’autorisation réseau dans les paramètres du navigateur.",de:"Verbindung getrennt. Sie können die Netzwerkberechtigung auch in den Browsereinstellungen entfernen.",pt:"Desconectado. Você também pode remover a permissão de rede nas configurações do navegador.",ru:"Подключение отключено. Разрешение сети можно также отозвать в настройках браузера.",zh:"已断开连接。您也可以在浏览器设置中移除网络权限。",ja:"接続を解除しました。ブラウザー設定からネットワーク権限も削除できます。",ar:"تم قطع الاتصال. يمكنك أيضًا إزالة إذن الشبكة من إعدادات المتصفح."}
};
const UI_TEMPLATES=[
  {pattern:/^(\d+) satır yerel olarak içe aktarıldı\.$/,format:{tr:"{0} satır yerel olarak içe aktarıldı.",en:"{0} rows imported locally.",es:"{0} filas importadas localmente.",fr:"{0} lignes importées localement.",de:"{0} Zeilen lokal importiert.",pt:"{0} linhas importadas localmente.",ru:"Локально импортировано строк: {0}.",zh:"已在本地导入 {0} 行。",ja:"{0} 行をローカルに取り込みました。",ar:"تم استيراد {0} صفوف محليًا."}},
  {pattern:/^Önizleme: ([\d.,]+) kayıt, ([\d.,]+) sütun\.$/,format:{tr:"Önizleme: {0} kayıt, {1} sütun.",en:"Preview: {0} records, {1} columns.",es:"Vista previa: {0} registros, {1} columnas.",fr:"Aperçu : {0} enregistrements, {1} colonnes.",de:"Vorschau: {0} Datensätze, {1} Spalten.",pt:"Prévia: {0} registros, {1} colunas.",ru:"Предпросмотр: записей — {0}, столбцов — {1}.",zh:"预览：{0} 条记录，{1} 列。",ja:"プレビュー：{0} 件、{1} 列。",ar:"معاينة: {0} سجل، {1} عمود."}},
  {pattern:/^(\d+) tablo bulundu\. Seçip kopyalayın\.$/,format:{tr:"{0} tablo bulundu. Seçip kopyalayın.",en:"Found {0} tables. Select one to copy.",es:"Se encontraron {0} tablas. Selecciona una para copiar.",fr:"{0} tables trouvées. Sélectionnez-en une à copier.",de:"{0} Tabellen gefunden. Wählen Sie eine zum Kopieren aus.",pt:"{0} tabelas encontradas. Selecione uma para copiar.",ru:"Найдено таблиц: {0}. Выберите таблицу для копирования.",zh:"找到 {0} 个表。选择一个进行复制。",ja:"テーブルが {0} 個見つかりました。コピーするものを選択してください。",ar:"تم العثور على {0} جداول. اختر جدولاً لنسخه."}},
  {pattern:/^(\d+) satır, (\d+) sütun\.$/,format:{tr:"{0} satır, {1} sütun.",en:"{0} rows, {1} columns.",es:"{0} filas, {1} columnas.",fr:"{0} lignes, {1} colonnes.",de:"{0} Zeilen, {1} Spalten.",pt:"{0} linhas, {1} colunas.",ru:"Строк: {0}, столбцов: {1}.",zh:"{0} 行，{1} 列。",ja:"{0} 行、{1} 列。",ar:"{0} صف و{1} عمود."}}
];

export function localizeText(value,locale="tr"){
  const input=String(value??""),trimmed=input.trim();
  for(const [source,translations] of Object.entries(UI_PHRASES))if(Object.values(translations).includes(trimmed))return input.replace(trimmed,translations[locale]??translations.en);
  for(const [source,translations] of Object.entries(UI_PREFIXES))for(const [language,prefix] of Object.entries(translations))if(trimmed.startsWith(prefix)){
    const translated=translations[locale]??translations.en;return input.replace(prefix,translated);
  }
  const modelCount=trimmed.match(/^(\d+) model bulundu\./);if(modelCount)return input.replace(trimmed,translate("status.modelsFound",locale,{count:modelCount[1]}));
  for(const item of UI_TEMPLATES){
    const matchTemplate=(template)=>{
      const escaped=template.replace(/[.*+?^${}()|[\]\\]/g,"\\$&").replace(/\\\{\d+\\\}/g,"([\\d.,]+)");
      return trimmed.match(new RegExp(`^${escaped}$`));
    };
    let match=trimmed.match(item.pattern);
    if(!match)for(const template of Object.values(item.format)){match=matchTemplate(template);if(match)break;}
    if(match)return input.replace(trimmed,(item.format[locale]??item.format.en).replace(/\{(\d+)\}/g,(_,index)=>match[Number(index)+1]));
  }
  const reverse=new Map();
  for(const entries of [CATALOG,EXTRA])for(const items of Object.values(entries))for(const [key,text] of Object.entries(items))if(text.trim()){
    const keys=reverse.get(text.trim())??new Set();keys.add(key);reverse.set(text.trim(),keys);
  }
  const candidates=reverse.get(trimmed),key=candidates?.size===1?[...candidates][0]:null;
  return key?input.replace(trimmed,translate(key,locale)):input;
}

export function localizeErrorText(value,locale="tr"){
  const text=localizeText(value,locale);if(text!==String(value??"")||locale==="tr"||locale==="en")return text;
  const localized={en:"The operation could not be completed. Check the local diagnostics for details.",es:"No se pudo completar la operación. Consulta el diagnóstico local para más detalles.",fr:"L’opération n’a pas pu aboutir. Consultez le diagnostic local pour plus de détails.",de:"Der Vorgang konnte nicht abgeschlossen werden. Weitere Informationen finden Sie in der lokalen Diagnose.",pt:"Não foi possível concluir a operação. Consulte o diagnóstico local para obter detalhes.",ru:"Не удалось выполнить операцию. Подробности см. в локальной диагностике.",zh:"操作未能完成。请查看本地诊断了解详情。",ja:"処理を完了できませんでした。詳細はローカル診断を確認してください。",ar:"تعذر إكمال العملية. راجع التشخيص المحلي للتفاصيل."};
  return localized[locale]??localized.en;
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
  // Also translate static text nodes whose Turkish source already exists in the catalog.
  // This catches legacy markup while preserving user data and dynamic values.
  if(root.createTreeWalker){
    const walker=root.createTreeWalker(root,globalThis.NodeFilter?.SHOW_TEXT??4);
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    for(const node of nodes){if(node.parentElement?.closest("table,svg,.chat-message,.profile-row,.saved-chart,.chart-card"))continue;const text=node.textContent;node.textContent=localizeText(text,locale);}
  }
  for(const attribute of ["placeholder","title","aria-label"])
    for(const element of root.querySelectorAll?.(`[${attribute}]`)??[])element.setAttribute(attribute,localizeText(element.getAttribute(attribute),locale));
  if(doc?.title)doc.title=translate("app.title",locale);
}

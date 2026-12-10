// languages.js — UI translations, selected from jsmaf.locale.
//
// `lang` holds every user-visible string. English is the default; each case
// below overrides only the strings a locale actually translates. For locales
// without a bundled font (ar/ja/ko/zh) `useImageText` lets screens swap a few
// text labels for pre-rendered PNGs under img/text/<locale>/.

var lang = {
  unlock: 'UNLOCK',
  config: 'Config',
  selfCheck: 'Self Check & Repair',
  exit: 'Exit',
  settings: 'Settings',
  autoRun: 'Auto Run',
  autoClose: 'Auto Close',
  multiPayload: 'Multi-Payload',
  payloads: 'Payloads',
  payloadMenu: 'Payload Menu',
  loadingMainMenu: 'Loading main menu...',
  mainMenuLoaded: 'Main menu loaded',
  loadingConfig: 'Loading config UI...',
  configLoaded: 'Config UI loaded',
  theme: 'Theme'
};

var useImageText = false;
var textImageBase = '';
var detectedLocale = jsmaf.locale || 'en';
log('Detected locale: ' + detectedLocale);

var IMAGE_TEXT_LOCALES = ['ar', 'ja', 'ko', 'zh'];
if (IMAGE_TEXT_LOCALES.includes(detectedLocale)) {
  useImageText = true;
  textImageBase = 'file:///../download0/img/text/' + detectedLocale + '/';
}

switch (detectedLocale) {
  case 'es':
    lang.config = 'Configuracion';
    lang.selfCheck = 'Autocomprobacion y Reparacion';
    lang.exit = 'Salir';
    lang.settings = 'Ajustes';
    lang.autoRun = 'Ejecucion automatica';
    lang.autoClose = 'Cierre automatico';
    lang.payloadMenu = 'Menu de Payloads';
    lang.theme = 'Tema';
    lang.loadingMainMenu = 'Cargando menu principal...';
    lang.mainMenuLoaded = 'Menu principal cargado';
    lang.loadingConfig = 'Cargando configuracion...';
    lang.configLoaded = 'Configuracion cargada';
    break;
  case 'pt':
    lang.config = 'Configuracao';
    lang.selfCheck = 'Verificacao e Reparacao';
    lang.exit = 'Sair';
    lang.settings = 'Ajustes';
    lang.autoRun = 'Execucao automatica';
    lang.autoClose = 'Fechamento automatico';
    lang.payloadMenu = 'Menu de Payloads';
    lang.theme = 'Tema';
    lang.loadingMainMenu = 'Carregando menu principal...';
    lang.mainMenuLoaded = 'Menu principal carregado';
    lang.loadingConfig = 'Carregando configuracao...';
    lang.configLoaded = 'Configuracao carregada';
    break;
  case 'fr':
    lang.config = 'Configuration';
    lang.selfCheck = 'Verification et Reparation';
    lang.exit = 'Quitter';
    lang.settings = 'Parametres';
    lang.autoRun = 'Execution auto';
    lang.autoClose = 'Fermeture auto';
    lang.payloadMenu = 'Menu Payload';
    lang.theme = 'Theme';
    lang.loadingMainMenu = 'Chargement du menu principal...';
    lang.mainMenuLoaded = 'Menu principal charge';
    lang.loadingConfig = 'Chargement de la configuration...';
    lang.configLoaded = 'Configuration chargee';
    break;
  case 'de':
    lang.config = 'Einstellungen';
    lang.selfCheck = 'Selbsttest & Reparatur';
    lang.exit = 'Beenden';
    lang.settings = 'Einstellungen';
    lang.autoRun = 'Auto-Start';
    lang.autoClose = 'Auto-Schliessen';
    lang.payloadMenu = 'Payload Menu';
    lang.theme = 'Thema';
    lang.loadingMainMenu = 'Hauptmenu wird geladen...';
    lang.mainMenuLoaded = 'Hauptmenu geladen';
    lang.loadingConfig = 'Einstellungen werden geladen...';
    lang.configLoaded = 'Einstellungen geladen';
    break;
  case 'it':
    lang.config = 'Configurazione';
    lang.selfCheck = 'Autotest e Riparazione';
    lang.exit = 'Esci';
    lang.settings = 'Impostazioni';
    lang.autoRun = 'Avvio automatico';
    lang.autoClose = 'Chiusura automatica';
    lang.payloadMenu = 'Menu Payload';
    lang.theme = 'Tema';
    lang.loadingMainMenu = 'Caricamento menu principale...';
    lang.mainMenuLoaded = 'Menu principale caricato';
    lang.loadingConfig = 'Caricamento configurazione...';
    lang.configLoaded = 'Configurazione caricata';
    break;
  case 'nl':
    lang.config = 'Instellingen';
    lang.selfCheck = 'Zelftest en Reparatie';
    lang.exit = 'Afsluiten';
    lang.settings = 'Instellingen';
    lang.autoRun = 'Automatisch starten';
    lang.autoClose = 'Automatisch sluiten';
    lang.payloadMenu = 'Payload Menu';
    lang.theme = 'Thema';
    lang.loadingMainMenu = 'Hoofdmenu laden...';
    lang.mainMenuLoaded = 'Hoofdmenu geladen';
    lang.loadingConfig = 'Instellingen laden...';
    lang.configLoaded = 'Instellingen geladen';
    break;
  case 'pl':
    lang.config = 'Konfiguracja';
    lang.selfCheck = 'Sprawdzanie i Naprawa';
    lang.exit = 'Wyjscie';
    lang.settings = 'Ustawienia';
    lang.autoRun = 'Auto start';
    lang.autoClose = 'Auto zamkniecie';
    lang.payloadMenu = 'Menu Payload';
    lang.theme = 'Motyw';
    lang.loadingMainMenu = 'Ladowanie menu glownego...';
    lang.mainMenuLoaded = 'Menu glowne zaladowane';
    lang.loadingConfig = 'Ladowanie konfiguracji...';
    lang.configLoaded = 'Konfiguracja zaladowana';
    break;
  case 'tr':
    lang.config = 'Ayarlar';
    lang.selfCheck = 'Kontrol ve Onarim';
    lang.exit = 'Cikis';
    lang.settings = 'Ayarlar';
    lang.autoRun = 'Otomatik calistir';
    lang.autoClose = 'Otomatik kapat';
    lang.payloadMenu = 'Payload Menusu';
    lang.theme = 'Tema';
    lang.loadingMainMenu = 'Ana menu yukleniyor...';
    lang.mainMenuLoaded = 'Ana menu yuklendi';
    lang.loadingConfig = 'Ayarlar yukleniyor...';
    lang.configLoaded = 'Ayarlar yuklendi';
    break;
  case 'ar':
    lang.unlock = 'فتح';
    lang.config = 'الاعدادات';
    lang.selfCheck = 'الفحص والاصلاح';
    lang.exit = 'خروج';
    lang.settings = 'الاعدادات';
    lang.autoRun = 'تشغيل تلقائي';
    lang.autoClose = 'اغلاق تلقائي';
    lang.payloadMenu = 'قائمة الحمولة';
    lang.theme = 'سمة';
    lang.loadingMainMenu = 'جاري تحميل القائمة الرئيسية...';
    lang.mainMenuLoaded = 'تم تحميل القائمة الرئيسية';
    lang.loadingConfig = 'جاري تحميل الاعدادات...';
    lang.configLoaded = 'تم تحميل الاعدادات';
    break;
  case 'ja':
    lang.unlock = 'ロック解除';
    lang.config = '設定';
    lang.selfCheck = 'セルフチェックと修復';
    lang.exit = '終了';
    lang.settings = '設定';
    lang.autoRun = '自動実行';
    lang.autoClose = '自動終了';
    lang.payloadMenu = 'ペイロードメニュー';
    lang.theme = 'テーマ';
    lang.loadingMainMenu = 'メインメニュー読み込み中...';
    lang.mainMenuLoaded = 'メインメニュー読み込み完了';
    lang.loadingConfig = '設定読み込み中...';
    lang.configLoaded = '設定読み込み完了';
    break;
  case 'ko':
    lang.unlock = '잠금 해제';
    lang.config = '설정';
    lang.selfCheck = '자체 점검 및 복구';
    lang.exit = '종료';
    lang.settings = '설정';
    lang.autoRun = '자동 실행';
    lang.autoClose = '자동 종료';
    lang.payloadMenu = '페이로드 메뉴';
    lang.theme = '테마';
    lang.loadingMainMenu = '메인 메뉴 로딩중...';
    lang.mainMenuLoaded = '메인 메뉴 로딩 완료';
    lang.loadingConfig = '설정 로딩중...';
    lang.configLoaded = '설정 로딩 완료';
    break;
  case 'zh':
    lang.unlock = '解锁';
    lang.config = '设置';
    lang.selfCheck = '自检与修复';
    lang.exit = '退出';
    lang.settings = '设置';
    lang.autoRun = '自动运行';
    lang.autoClose = '自动关闭';
    lang.payloadMenu = '载荷菜单';
    lang.theme = '主题';
    lang.loadingMainMenu = '正在加载主菜单...';
    lang.mainMenuLoaded = '主菜单已加载';
    lang.loadingConfig = '正在加载设置...';
    lang.configLoaded = '设置已加载';
    break;
  case 'en':
  default:
    // English defaults are already set above.
    break;
}

log('Language loaded: ' + detectedLocale);

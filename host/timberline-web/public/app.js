/* Each icon carries its own viewBox + fill mode, since flame/engine are
   filled artwork sourced from svgrepo.com (user-supplied files) with their
   own native coordinate systems, while coil/floor are small hand-drawn
   line icons sharing a 0-24 viewBox and stroke rendering. renderIconRow()
   builds the <svg> wrapper per-icon accordingly (see below). */
const ICONS = {
  /* fire-svgrepo-com.svg — path's own hardcoded fill="#000000" stripped so
     it inherits the wrapper's fill="currentColor" (on/off color state). */
  flame: {
    viewBox: '0 0 24 24', fill: true,
    path: '<path d="M5.926 20.574a7.26 7.26 0 0 0 3.039 1.511c.107.035.179-.105.107-.175-2.395-2.285-1.079-4.758-.107-5.873.693-.796 1.68-2.107 1.608-3.865 0-.176.18-.317.322-.211 1.359.703 2.288 2.25 2.538 3.515.394-.386.537-.984.537-1.511 0-.176.214-.317.393-.176 1.287 1.16 3.503 5.097-.072 8.19-.071.071 0 .212.072.177a8.761 8.761 0 0 0 3.003-1.442c5.827-4.5 2.037-12.48-.43-15.116-.321-.317-.893-.106-.893.351-.036.95-.322 2.004-1.072 2.707-.572-2.39-2.478-5.105-5.195-6.441-.357-.176-.786.105-.75.492.07 3.27-2.063 5.352-3.922 8.059-1.645 2.425-2.717 6.89.822 9.808z"/>',
  },
  /* Lightning bolt — symbolizes electricity for the element/ТЭН button. */
  bolt: {
    viewBox: '0 0 24 24', fill: true,
    path: '<path d="M13 2L4 14H10L9 22L20 9H13L13 2Z"/>',
  },
  floor: {
    viewBox: '0 0 24 24', fill: false,
    path: '<path d="M3 19h18"/><path d="M7 16c1-1 1-2 0-3s-1-2 0-3"/><path d="M12 16c1-1 1-2 0-3s-1-2 0-3"/><path d="M17 16c1-1 1-2 0-3s-1-2 0-3"/>',
  },
  /* engine-motor-svgrepo-com.svg — native viewBox kept as-is (SVG scales
     the coordinate system to whatever size the wrapper renders at). */
  engine: {
    viewBox: '0 0 511.999 511.999', fill: true,
    path: '<path d="M494.32,196.801l-4.858-8.131h-85.516v39.564h-8.557v-57.371h-44.32l-28.138-24.95h-46.53v-22.695h14.966V89.827H172.742v33.391h14.966v22.695h-48.443l-28.138,24.95H55.791v16.696v66.236h-22.4v-42.616H0v118.625h33.391v-42.617h22.4v66.236v16.696h83.474l58.709,52.054h197.414v-58.444h8.557v39.565h85.516l4.858-8.132c1.81-3.027,17.68-31.537,17.68-99.181S496.13,199.829,494.32,196.801z M221.101,123.22h21.909v22.695h-21.909V123.22z M468.927,369.902h-31.59v-39.565h-75.34v58.444H210.646l-58.709-52.054H89.183V204.255h34.617l28.138-24.95h158.32l28.138,24.95h23.601v57.371h75.34v-39.564h31.59c3.873,11.386,9.681,34.956,9.681,73.921C478.609,334.947,472.801,358.516,468.927,369.902z"/>',
  },
  /* fan-svgrepo-com.svg — zn<N> zones with connected==1 (have a fan). Corner
     badge on the zone card, see renderZoneRow(); spins via CSS while the
     zone's live fan speed (parseZoneStatus()'s fanCurrent) is nonzero. */
  fan: {
    viewBox: '0 0 24 24', fill: true,
    path: '<path d="M12,11a1,1,0,1,0,1,1,1,1,0,0,0-1-1m.5-9C17,2,17.1,5.57,14.73,6.75a3.36,3.36,0,0,0-1.62,2.47,3.17,3.17,0,0,1,1.23.91C18,8.13,22,8.92,22,12.5c0,4.5-3.58,4.6-4.75,2.23a3.44,3.44,0,0,0-2.5-1.62,3.24,3.24,0,0,1-.91,1.23c2,3.69,1.2,7.66-2.38,7.66C7,22,6.89,18.42,9.26,17.24a3.46,3.46,0,0,0,1.62-2.45,3,3,0,0,1-1.25-.92C5.94,15.85,2,15.07,2,11.5,2,7,5.54,6.89,6.72,9.26A3.39,3.39,0,0,0,9.2,10.87a2.91,2.91,0,0,1,.92-1.22C8.13,6,8.92,2,12.48,2Z"/>',
  },
  /* radiator-svgrepo-com.svg — zn<N>/connected==3 zones (radiator, no fan).
     Native fill="#000000" stripped so it inherits currentColor like the
     other filled icons. */
  radiator: {
    viewBox: '0 0 491.6 491.6', fill: true,
    path: '<path d="M153.6,0H92.2C80.9,0,71.7,9.2,71.7,20.5V41H30.8c-11.3,0-20.5,9.2-20.5,20.5v61.4c0,11.3,9.2,20.5,20.5,20.5h41v204.8h-41c-11.3,0-20.5,9.2-20.5,20.5v61.4c0,11.3,9.2,20.5,20.5,20.5h41v20.5c0,11.3,9.2,20.5,20.5,20.5h61.4c11.3,0,20.5-9.2,20.5-20.5V20.5C174.1,9.1,165,0,153.6,0z M71.7,102.4H51.2V81.9h20.5V102.4z M71.7,409.6H51.2v-20.5h20.5V409.6z"/><path d="M276.5,0h-61.4c-11.3,0-20.5,9.2-20.5,20.5v450.6c0,11.3,9.2,20.5,20.5,20.5h61.4c11.3,0,20.5-9.2,20.5-20.5V20.5C297,9.1,287.8,0,276.5,0z"/><path d="M460.8,143.3c11.3,0,20.5-9.2,20.5-20.5V61.4c0-11.3-9.2-20.5-20.5-20.5h-41V20.5c0-11.3-9.2-20.5-20.5-20.5h-61.4c-11.3,0-20.5,9.2-20.5,20.5v450.6c0,11.3,9.2,20.5,20.5,20.5h61.4c11.3,0,20.5-9.2,20.5-20.5v-20.5h41c11.3,0,20.5-9.2,20.5-20.5v-61.4c0-11.3-9.2-20.5-20.5-20.5h-41V143.3H460.8z M419.9,81.9h20.5v20.5h-20.5V81.9z M419.9,389.1h20.5v20.5h-20.5V389.1z"/>',
  },
};

/* UI translations. Keys are referenced from the various *_BUTTONS/*_SETTINGS
   arrays below (their `label` field holds an i18n key, not display text)
   plus a handful of static elements translated directly by id in
   applyStaticTranslations(). Units (°, %, min, s) and the brand name
   "Timberline" are deliberately left untranslated — universal/a proper noun.
   Server-generated error messages (e.g. failed login) aren't covered here
   either — that would need i18n on the backend too, out of scope for now. */
const I18N = {
  en: {
    heater: 'Heater', element: 'Element', floor: 'Floor', engine: 'Engine', eco: 'Eco', storage: 'Storage',
    day: 'Day', fan: 'Fan', night: 'Night',
    floorHeating: 'Floor heating', engineHeater: 'Engine heater', storageMode: 'Storage mode',
    systemSettings: 'System settings', modemSettings: 'Modem settings', telemetry: 'Telemetry', raw: 'Raw',
    setpoint: 'Setpoint', hysteresis: 'Hysteresis', runTime: 'Run time', unlimited: 'Unlimited',
    telemetryInterval: 'Telemetry interval', language: 'Language',
    theme: 'Theme', themeSystem: 'System', themeLight: 'Light', themeDark: 'Dark',
    timeFromInternet: 'Time from internet', timeZone: 'Time zone', timeSynced: 'synced', timeSyncError: 'sync error',
    tempAlarm: 'Modem temperature alarm (SMS)', tempMin: 'Lower limit', tempMax: 'Upper limit',
    off: 'Off', heat: 'Heat', vent: 'Vent', auto: 'auto',
    logIn: 'Log in', register: 'Register', createAccount: 'Create account', backToLogin: 'Back to login',
    logOut: 'Log out', copy: 'Copy', copied: 'Copied!', continueToLogin: 'Continue to login',
    loginPlaceholder: 'login', passwordPlaceholder: 'password',
    regLoginPlaceholder: 'login (this is also your MQTT username)', emailPlaceholder: 'email (optional)',
    connConnecting: 'Broker connecting…', connConnected: 'Broker connected',
    connReconnecting: 'Broker reconnecting…', connDisconnected: 'Broker disconnected',
    deviceUnknown: 'Device: —', deviceOnline: 'Device online', deviceOffline: 'Device offline',
    deviceOfflineAgo: 'Device offline · {ago} ago',
    linkInvalid: 'This link is invalid or expired — request a new one (send "getlink" via SMS).',
    waitingDevice: 'Waiting for the device to finish connecting…',
    otaDevices: 'Devices', otaVersion: 'Version', otaUpdate: 'Load',
    otaNoVersions: 'No versions published', otaStatusStaging: 'Loading…',
    otaStatusError: 'Load failed', otaEmpty: 'Empty', otaLoadedPrefix: 'Loaded',
    otaNoDevicesFound: 'No devices seen on the bus yet', deviceTypePrefix: 'Type',
    otaErrorBusyDownloading: 'A download is already in progress', otaErrorBusyRelaying: 'A flash is already in progress',
    otaErrorNothingStaged: 'Nothing loaded yet — load a version first', otaErrorBadPayload: 'Internal error (bad command)',
    otaErrorNoInternet: 'Modem has no internet connection',
    otaErrorBadSignature: 'Firmware signature check failed',
    otaErrorDowngrade: 'Refusing a firmware older than the one running',
    otaErrorUnknownPrefix: 'Error:',
    ownFirmware: 'Modem firmware', modemStatus: 'Modem status',
    selfOtaApply: 'Apply', selfOtaApplyStatusIdle: 'Not applied', selfOtaApplyStatusPending: 'Applying…',
    selfOtaApplyStatusDone: 'Applied', selfOtaApplyNothingStaged: 'Nothing loaded yet',
    deviceAddressLabel: 'Address', deviceVersionLabel: 'version', modemVersionLabel: 'Modem version',
    statsTitle: 'Modem statistics (since last restart)', statsUptime: 'Uptime', statsNet: 'Registered in network',
    statsInternet: 'With internet', statsMqtt: 'With MQTT', statsSms: 'SMS received / sent',
    unitD: 'd', unitH: 'h', unitM: 'm', unitS: 's',
    canRelayFlash: 'Flash device', canRelayStatusIdle: 'Not flashed yet', canRelayStatusStaging: 'Flashing…',
    canRelayStatusDone: 'Device up to date', canRelayStatusError: 'Flashing failed',
    canRelayStepSwitching: 'Switching to bootloader…', canRelayStepDetectedPrefix: 'Bootloader', canRelayStepDetectedFound: 'found',
    canRelayStepErasing: 'Erasing memory…', canRelayStepErased: 'Erase successful',
    canRelayStepTransferring: 'Transferring fragment', canRelayStepReturning: 'Transfer complete, returning to app…',
    canRelayStepUnsupported: 'Bootloader not supported — this device can\'t be flashed over CAN (modem firmware update needed)',
    canRelayFailsSuffix: 'retries',
    tankTemp: 'Tank temp', heaterTemp: 'Heater temp', voltage: 'Voltage', outdoorTemp: 'Outdoor temp',
    heaterState: 'Heater state', domesticWater: 'Domestic water', liquidLevel: 'Liquid level',
    pumpsRunning: 'Pumps running', floorTemp: 'Floor temp', floorPump: 'Floor pump',
    engineTemp: 'Engine temp', enginePump: 'Engine pump', errorsLabel: 'Errors', errUnknown: 'Unknown error', extTemp: 'Modem temp sensor',
    onState: 'ON', offState: 'off', flowing: 'flowing', noneLabel: 'none',
    heaterIdle: 'Idle', heaterBlowing: 'Blowing', heaterIgnition: 'Ignition/warming', heaterWorkOnPower: 'Work on power',
    pump1: 'Pump 1', pump2: 'Pump 2', pump3: 'Pump 3', pump4: 'Pump 4',
    heaterPump: 'Heater pump', auxPump1: 'Aux pump 1', auxPump2: 'Aux pump 2', auxPump3: 'Aux pump 3',
  },
  ru: {
    heater: 'Котёл', element: 'ТЭН', floor: 'Пол', engine: 'Двигатель', eco: 'Эко', storage: 'Хранение',
    day: 'День', fan: 'Вентилятор', night: 'Ночь',
    floorHeating: 'Тёплый пол', engineHeater: 'Подогрев двигателя', storageMode: 'Режим хранения',
    systemSettings: 'Настройки системы', modemSettings: 'Настройки модема', telemetry: 'Телеметрия', raw: 'Сырые данные',
    setpoint: 'Уставка', hysteresis: 'Гистерезис', runTime: 'Время работы', unlimited: 'Без ограничения',
    telemetryInterval: 'Интервал телеметрии', language: 'Язык',
    theme: 'Тема', themeSystem: 'Системная', themeLight: 'Светлая', themeDark: 'Тёмная',
    timeFromInternet: 'Время из интернета', timeZone: 'Часовой пояс', timeSynced: 'синхронизировано', timeSyncError: 'ошибка синхронизации',
    tempAlarm: 'Тревога по температуре модема (SMS)', tempMin: 'Нижняя граница', tempMax: 'Верхняя граница',
    off: 'Выкл', heat: 'Нагрев', vent: 'Вентиляция', auto: 'авто',
    logIn: 'Войти', register: 'Регистрация', createAccount: 'Создать аккаунт', backToLogin: 'Назад ко входу',
    logOut: 'Выйти', copy: 'Копировать', copied: 'Скопировано!', continueToLogin: 'Перейти ко входу',
    loginPlaceholder: 'логин', passwordPlaceholder: 'пароль',
    regLoginPlaceholder: 'логин (он же ваш MQTT-логин)', emailPlaceholder: 'email (необязательно)',
    connConnecting: 'Подключение к брокеру…', connConnected: 'Брокер подключён',
    connReconnecting: 'Переподключение к брокеру…', connDisconnected: 'Брокер отключён',
    deviceUnknown: 'Устройство: —', deviceOnline: 'Устройство онлайн', deviceOffline: 'Устройство офлайн',
    deviceOfflineAgo: 'Устройство было {ago} назад',
    linkInvalid: 'Ссылка недействительна или устарела — запросите новую (отправьте SMS "getlink").',
    waitingDevice: 'Ожидание подключения устройства…',
    otaDevices: 'Устройства', otaVersion: 'Версия', otaUpdate: 'Загрузить',
    otaNoVersions: 'Нет опубликованных версий', otaStatusStaging: 'Загрузка…',
    otaStatusError: 'Ошибка загрузки', otaEmpty: 'Пусто', otaLoadedPrefix: 'Загружено',
    otaNoDevicesFound: 'На шине пока не видно устройств', deviceTypePrefix: 'Тип',
    otaErrorBusyDownloading: 'Загрузка уже выполняется', otaErrorBusyRelaying: 'Прошивка уже выполняется',
    otaErrorNothingStaged: 'Ничего не загружено — сначала загрузите версию', otaErrorBadPayload: 'Внутренняя ошибка (некорректная команда)',
    otaErrorNoInternet: 'У модема нет подключения к интернету',
    otaErrorBadSignature: 'Подпись прошивки не сошлась',
    otaErrorDowngrade: 'Прошивка старше той, что уже стоит',
    otaErrorUnknownPrefix: 'Ошибка:',
    ownFirmware: 'Прошивка модема', modemStatus: 'Статус модема',
    selfOtaApply: 'Применить', selfOtaApplyStatusIdle: 'Не применено', selfOtaApplyStatusPending: 'Применяется…',
    selfOtaApplyStatusDone: 'Применено', selfOtaApplyNothingStaged: 'Ничего не загружено',
    deviceAddressLabel: 'Адрес', deviceVersionLabel: 'версия', modemVersionLabel: 'Версия модема',
    statsTitle: 'Статистика модема (с последней перезагрузки)', statsUptime: 'Время работы', statsNet: 'В сотовой сети',
    statsInternet: 'С интернетом', statsMqtt: 'С MQTT', statsSms: 'SMS принято / отправлено',
    unitD: 'д', unitH: 'ч', unitM: 'мин', unitS: 'с',
    canRelayFlash: 'Прошить устройство', canRelayStatusIdle: 'Ещё не прошито', canRelayStatusStaging: 'Прошивка…',
    canRelayStatusDone: 'Устройство актуально', canRelayStatusError: 'Ошибка прошивки',
    canRelayStepSwitching: 'Перевод в загрузчик…', canRelayStepDetectedPrefix: 'Загрузчик', canRelayStepDetectedFound: 'найден',
    canRelayStepErasing: 'Стирание памяти…', canRelayStepErased: 'Стирание успешно',
    canRelayStepTransferring: 'Передача фрагмента', canRelayStepReturning: 'Передача завершена, возврат в программу…',
    canRelayStepUnsupported: 'Загрузчик не поддерживается — прошить это устройство по CAN нельзя (нужно обновление прошивки модема)',
    canRelayFailsSuffix: 'повторов',
    tankTemp: 'Температура бака', heaterTemp: 'Температура котла', voltage: 'Напряжение', outdoorTemp: 'Уличная температура',
    heaterState: 'Состояние котла', domesticWater: 'Горячая вода', liquidLevel: 'Уровень жидкости',
    pumpsRunning: 'Работают насосы', floorTemp: 'Температура пола', floorPump: 'Насос пола',
    engineTemp: 'Температура двигателя', enginePump: 'Насос двигателя', errorsLabel: 'Ошибки', errUnknown: 'Неизвестная ошибка', extTemp: 'Датчик температуры модема',
    onState: 'ВКЛ', offState: 'выкл', flowing: 'есть проток', noneLabel: 'нет',
    heaterIdle: 'Ожидание', heaterBlowing: 'Обдув', heaterIgnition: 'Розжиг/прогрев', heaterWorkOnPower: 'Работа на мощности',
    pump1: 'Насос 1', pump2: 'Насос 2', pump3: 'Насос 3', pump4: 'Насос 4',
    heaterPump: 'Насос котла', auxPump1: 'Доп. насос 1', auxPump2: 'Доп. насос 2', auxPump3: 'Доп. насос 3',
  },
  de: {
    heater: 'Heizung', element: 'Heizelement', floor: 'Fußboden', engine: 'Motor', eco: 'Eco', storage: 'Lagerung',
    day: 'Tag', fan: 'Lüfter', night: 'Nacht',
    floorHeating: 'Fußbodenheizung', engineHeater: 'Motorheizung', storageMode: 'Lagermodus',
    systemSettings: 'Systemeinstellungen', modemSettings: 'Modem-Einstellungen', telemetry: 'Telemetrie', raw: 'Rohdaten',
    setpoint: 'Sollwert', hysteresis: 'Hysterese', runTime: 'Laufzeit', unlimited: 'Unbegrenzt',
    telemetryInterval: 'Telemetrie-Intervall', language: 'Sprache',
    theme: 'Design', themeSystem: 'System', themeLight: 'Hell', themeDark: 'Dunkel',
    timeFromInternet: 'Zeit aus dem Internet', timeZone: 'Zeitzone', timeSynced: 'synchronisiert', timeSyncError: 'Synchronisierung fehlgeschlagen',
    tempAlarm: 'Temperaturalarm des Modems (SMS)', tempMin: 'Untere Grenze', tempMax: 'Obere Grenze',
    off: 'Aus', heat: 'Heizen', vent: 'Lüften', auto: 'auto',
    logIn: 'Anmelden', register: 'Registrieren', createAccount: 'Konto erstellen', backToLogin: 'Zurück zur Anmeldung',
    logOut: 'Abmelden', copy: 'Kopieren', copied: 'Kopiert!', continueToLogin: 'Weiter zur Anmeldung',
    loginPlaceholder: 'Login', passwordPlaceholder: 'Passwort',
    regLoginPlaceholder: 'Login (zugleich Ihr MQTT-Benutzername)', emailPlaceholder: 'E-Mail (optional)',
    connConnecting: 'Verbinde mit Broker…', connConnected: 'Broker verbunden',
    connReconnecting: 'Broker verbindet erneut…', connDisconnected: 'Broker getrennt',
    deviceUnknown: 'Gerät: —', deviceOnline: 'Gerät online', deviceOffline: 'Gerät offline',
    deviceOfflineAgo: 'Gerät offline · vor {ago}',
    linkInvalid: 'Der Link ist ungültig oder abgelaufen — fordern Sie einen neuen an (SMS „getlink“ senden).',
    waitingDevice: 'Warte auf Verbindungsaufbau des Geräts…',
    otaDevices: 'Geräte', otaVersion: 'Version', otaUpdate: 'Laden',
    otaNoVersions: 'Keine Version veröffentlicht', otaStatusStaging: 'Wird geladen…',
    otaStatusError: 'Laden fehlgeschlagen', otaEmpty: 'Leer', otaLoadedPrefix: 'Geladen',
    otaNoDevicesFound: 'Noch keine Geräte auf dem Bus gesehen', deviceTypePrefix: 'Typ',
    otaErrorBusyDownloading: 'Ein Download läuft bereits', otaErrorBusyRelaying: 'Ein Flash-Vorgang läuft bereits',
    otaErrorNothingStaged: 'Noch nichts geladen — zuerst eine Version laden', otaErrorBadPayload: 'Interner Fehler (ungültiger Befehl)',
    otaErrorNoInternet: 'Modem hat keine Internetverbindung',
    otaErrorBadSignature: 'Signatur der Firmware ungültig',
    otaErrorDowngrade: 'Ältere Firmware als die laufende wird abgelehnt',
    otaErrorUnknownPrefix: 'Fehler:',
    ownFirmware: 'Modem-Firmware', modemStatus: 'Modem-Status',
    selfOtaApply: 'Anwenden', selfOtaApplyStatusIdle: 'Nicht angewendet', selfOtaApplyStatusPending: 'Wird angewendet…',
    selfOtaApplyStatusDone: 'Angewendet', selfOtaApplyNothingStaged: 'Noch nichts geladen',
    deviceAddressLabel: 'Adresse', deviceVersionLabel: 'Version', modemVersionLabel: 'Modem-Version',
    statsTitle: 'Modem-Statistik (seit letztem Neustart)', statsUptime: 'Laufzeit', statsNet: 'Im Mobilfunknetz',
    statsInternet: 'Mit Internet', statsMqtt: 'Mit MQTT', statsSms: 'SMS empfangen / gesendet',
    unitD: 'T', unitH: 'Std', unitM: 'Min', unitS: 's',
    canRelayFlash: 'Gerät flashen', canRelayStatusIdle: 'Noch nicht geflasht', canRelayStatusStaging: 'Flashen…',
    canRelayStatusDone: 'Gerät aktuell', canRelayStatusError: 'Flashen fehlgeschlagen',
    canRelayStepSwitching: 'Wechsel in den Bootloader…', canRelayStepDetectedPrefix: 'Bootloader', canRelayStepDetectedFound: 'gefunden',
    canRelayStepErasing: 'Speicher wird gelöscht…', canRelayStepErased: 'Löschen erfolgreich',
    canRelayStepTransferring: 'Übertrage Fragment', canRelayStepReturning: 'Übertragung abgeschlossen, zurück zur App…',
    canRelayStepUnsupported: 'Bootloader nicht unterstützt — dieses Gerät kann nicht per CAN geflasht werden (Modem-Firmware-Update nötig)',
    canRelayFailsSuffix: 'Wiederholungen',
    tankTemp: 'Tanktemperatur', heaterTemp: 'Kesseltemperatur', voltage: 'Spannung', outdoorTemp: 'Außentemperatur',
    heaterState: 'Kesselstatus', domesticWater: 'Warmwasser', liquidLevel: 'Flüssigkeitsstand',
    pumpsRunning: 'Laufende Pumpen', floorTemp: 'Fußbodentemperatur', floorPump: 'Fußbodenpumpe',
    engineTemp: 'Motortemperatur', enginePump: 'Motorpumpe', errorsLabel: 'Fehler', errUnknown: 'Unbekannter Fehler', extTemp: 'Modem-Temperatursensor',
    onState: 'EIN', offState: 'aus', flowing: 'Durchfluss', noneLabel: 'keine',
    heaterIdle: 'Bereit', heaterBlowing: 'Gebläse', heaterIgnition: 'Zündung/Aufwärmen', heaterWorkOnPower: 'Volllast',
    pump1: 'Pumpe 1', pump2: 'Pumpe 2', pump3: 'Pumpe 3', pump4: 'Pumpe 4',
    heaterPump: 'Kesselpumpe', auxPump1: 'Zusatzpumpe 1', auxPump2: 'Zusatzpumpe 2', auxPump3: 'Zusatzpumpe 3',
  },
};
const LANGUAGES = [
  { value: 'en', label: 'English' },
  { value: 'ru', label: 'Русский' },
  { value: 'de', label: 'Deutsch' },
];
let uiLang = 'en';
function t(key) { return (I18N[uiLang] && I18N[uiLang][key]) || I18N.en[key] || key; }

/* Unlike LANGUAGES above, these option labels ARE i18n keys — "System/
   Light/Dark" reads in whatever language is currently selected, whereas a
   language's own name in the language picker deliberately doesn't (see
   LANGUAGES). See the `translateOptions` branch in buildSettingsRow/
   updateSettingsGroup below for how that distinction is honored. */
const THEMES = [
  { value: 'system', label: 'themeSystem' },
  { value: 'light', label: 'themeLight' },
  { value: 'dark', label: 'themeDark' },
];
const THEME_STORAGE_KEY = 'timberline-theme';

/* Per-browser display preference — deliberately NOT synced via MQTT like
   "lang" (a phone that should follow its own OS dark-mode setting has no
   business inheriting the theme some other device on the same account
   picked). "system" removes the override entirely so the
   prefers-color-scheme media query in index.html decides, same as before
   this setting existed; light/dark force :root[data-theme=...] regardless
   of OS setting. The very first application (avoiding a flash of the wrong
   theme before this script even loads) happens synchronously in an inline
   <script> at the top of index.html's <head> — this just handles later
   changes and keeps that inline copy's logic in sync. */
function applyTheme(value) {
  uiTheme = value;
  rawStatus.theme = value;
  localStorage.setItem(THEME_STORAGE_KEY, value);
  if (value === 'light' || value === 'dark') document.documentElement.dataset.theme = value;
  else delete document.documentElement.dataset.theme;
}
let uiTheme = (() => {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  return saved === 'light' || saved === 'dark' ? saved : 'system';
})();

/* Static (non-repeatedly-rendered) elements translated by id — called once
   on load and again whenever uiLang changes (locally or via the "lang"
   actual topic echoing back a device-confirmed value). The dynamically
   rebuilt rows (icon/zone/drum/settings) pick up the new language on their
   next renderButtons() pass instead, since they already call t() live. */
function applyStaticTranslations() {
  $('loginLogin').placeholder = t('loginPlaceholder');
  $('loginPassword').placeholder = t('passwordPlaceholder');
  $('loginBtn').textContent = t('logIn');
  $('showRegisterBtn').textContent = t('register');
  $('regLogin').placeholder = t('regLoginPlaceholder');
  $('regPassword').placeholder = t('passwordPlaceholder');
  $('regEmail').placeholder = t('emailPlaceholder');
  $('registerBtn').textContent = t('createAccount');
  $('showLoginBtn').textContent = t('backToLogin');
  $('copySmsBtn').textContent = t('copy');
  $('smsContinueBtn').textContent = t('continueToLogin');
  $('systemSettings').querySelector('summary').textContent = t('systemSettings');
  $('floorSettings').querySelector('.settings-subtitle').textContent = t('floorHeating');
  $('engineSettings').querySelector('.settings-subtitle').textContent = t('engineHeater');
  $('storageSettings').querySelector('.settings-subtitle').textContent = t('storageMode');
  $('miscSettings').querySelector('summary').textContent = t('modemSettings');
  $('telemetryDetails').querySelector('summary').textContent = t('telemetry');
  $('otaSummary').textContent = t('otaDevices');
  $('selfOtaSummary').textContent = t('modemStatus');
  $('modemVersionLabel').textContent = t('modemVersionLabel');
  $('rawDetails').querySelector('summary').textContent = t('raw');
  $('logoutBtn').textContent = t('logOut');
  refreshStatusLabels();
  renderStatus(); /* re-translates the telemetry summary table (HEATER_ICON_LABELS/PUMP_LABELS/etc.) */
  renderOtaPanel(); /* re-translates the status line / "no versions" option */
}

/* First row: icon toggle buttons. Floor/Engine carry a connectedKey — not
   every physical system has that hardware, so they stay hidden until the
   modem confirms presence via the matching "*Connected" status topic (see
   mqttActualizerHandler in Timberline.cpp). Heater/Element are always
   present, no gating. */
const ICON_BUTTONS = [
  { name: 'btnHtr', label: 'heater', icon: ICONS.flame },
  { name: 'btnElement', label: 'element', icon: ICONS.bolt },
  { name: 'btnFloor', label: 'floor', icon: ICONS.floor, connectedKey: 'floorConnected' },
  { name: 'btnEngine', label: 'engine', icon: ICONS.engine, connectedKey: 'engineConnected' },
];

/* Eco and storage, rendered as switches directly under the zone row. */
const OTHER_BUTTONS = [
  { name: 'btnEco', label: 'eco' },
  /* Storage mode (HCU PGN 21): forces heater, element and all zones on and
     switches the zones to the storage setpoint below. */
  { name: 'btnStorage', label: 'storage' },
];

const ZONE_COUNT = 5;

/* The 3 "drums" under the zone row — all operate on whichever zone is
   currently selected (see selectedZone). Order matches what was asked for:
   day setpoint, fan speed, night setpoint. min/max/step are UI-side
   sanity bounds, not enforced by the firmware — it accepts whatever's
   published to cmd/desired/zn<N>/<key>. */
const DRUMS = [
  { key: 'daySp', label: 'day', min: 10, max: 32, step: 1, unit: '°' },
  { key: 'fanPct', label: 'fan', min: 10, max: 100, step: 1, unit: '%', isFan: true },
  { key: 'nightSp', label: 'night', min: 10, max: 32, step: 1, unit: '°' },
];

/* Floor/engine settings, tucked behind the two <details> "spoilers" in
   index.html — global (not per-zone) values, gated on the same
   floorConnected/engineConnected hardware-presence flags as the icon
   buttons (see ICON_BUTTONS). Ranges mirror the firmware's own validation
   in Timberline.cpp's onMqttCommandReceived() — the slider can't offer
   anything the modem would reject anyway. */
const FLOOR_SETTINGS = [
  { key: 'floorSp', label: 'setpoint', min: 2, max: 32, step: 1, unit: '°' },
  { key: 'floorHyst', label: 'hysteresis', min: 2, max: 10, step: 1, unit: '°' },
];
/* engineDur: >1440 (24h) reads as "Unlimited" — same convention the
   firmware itself already uses for SystemTimeLimitHours (see Timberline.h).
   1450 is the one slider stop above that line (10..1450 step 10 lands on
   1440 exactly, then one more step to 1450). */
const ENGINE_SETTINGS = [
  { key: 'engineSp', label: 'setpoint', min: 0, max: 80, step: 1, unit: '°' },
  { key: 'engineDur', label: 'runTime', min: 10, max: 1450, step: 10, unit: ' min',
    format: (v) => (Number(v) > 1440 ? t('unlimited') : `${v} min`) },
];
/* Storage mode zone setpoint (one value for all zones, °C). Gated on
   'storageAvailable', which is set once the modem publishes storageSp at
   all — it only does that after the HCU has reported the value, so with an
   older HCU firmware the group stays hidden instead of showing a dead slider.
   Range mirrors the firmware clamp (STORAGE_TEMP_MIN..MAX in Timberline.h). */
const STORAGE_SETTINGS = [
  { key: 'storageSp', label: 'setpoint', min: 3, max: 15, step: 1, unit: '°' },
];
/* Modem-level settings, not tied to any zone/hardware presence — always
   shown, unlike FLOOR_SETTINGS/ENGINE_SETTINGS above (see
   updateSettingsGroup()'s connectedKey === null case). Range mirrors the
   firmware's own clamp in onMqttCommandReceived() (Timberline.cpp). */
/* Value is "<standard UTC offset in minutes>,<DST rule>" — the exact payload
   the modem parses (rule 0 = none, 1 = EU, 2 = US; see modem/User/TimeZone.h).
   Southern-hemisphere DST is not covered. */
const TIMEZONES = [
  { value: '-600,0', label: 'UTC-10 Hawaii' },
  { value: '-540,2', label: 'UTC-9 Alaska (US DST)' },
  { value: '-480,2', label: 'UTC-8 Los Angeles, Vancouver (US DST)' },
  { value: '-420,2', label: 'UTC-7 Denver, Calgary (US DST)' },
  { value: '-420,0', label: 'UTC-7 Phoenix' },
  { value: '-360,2', label: 'UTC-6 Chicago, Winnipeg (US DST)' },
  { value: '-300,2', label: 'UTC-5 New York, Toronto (US DST)' },
  { value: '-240,2', label: 'UTC-4 Halifax (US DST)' },
  { value: '-180,0', label: 'UTC-3 Buenos Aires, Sao Paulo' },
  { value: '0,0',    label: 'UTC+0 UTC, Reykjavik' },
  { value: '0,1',    label: 'UTC+0 London, Dublin, Lisbon (EU DST)' },
  { value: '60,1',   label: 'UTC+1 Berlin, Paris, Rome, Madrid (EU DST)' },
  { value: '120,1',  label: 'UTC+2 Helsinki, Kyiv, Athens (EU DST)' },
  { value: '120,0',  label: 'UTC+2 Kaliningrad' },
  { value: '180,0',  label: 'UTC+3 Moscow, Minsk, Istanbul' },
  { value: '240,0',  label: 'UTC+4 Samara, Baku, Dubai' },
  { value: '300,0',  label: 'UTC+5 Yekaterinburg, Almaty, Tashkent' },
  { value: '330,0',  label: 'UTC+5:30 India' },
  { value: '360,0',  label: 'UTC+6 Omsk' },
  { value: '420,0',  label: 'UTC+7 Novosibirsk, Krasnoyarsk, Bangkok' },
  { value: '480,0',  label: 'UTC+8 Irkutsk, Beijing, Singapore' },
  { value: '540,0',  label: 'UTC+9 Yakutsk, Tokyo, Seoul' },
  { value: '600,0',  label: 'UTC+10 Vladivostok' },
  { value: '660,0',  label: 'UTC+11 Magadan' },
  { value: '720,0',  label: 'UTC+12 Kamchatka' },
];

/* Browser's own zone as a "<offsetMin>,<rule>" value, used as the default the
   first time the switch is turned on with no zone stored yet. Standard offset
   = the smaller of the January/July offsets (true in both hemispheres); a zone
   that observes DST gets the US rule across the Americas and the EU rule
   everywhere else. */
function detectTimeZone() {
  const y = new Date().getFullYear();
  const jan = -new Date(y, 0, 1).getTimezoneOffset();
  const jul = -new Date(y, 6, 1).getTimezoneOffset();
  const std = Math.min(jan, jul);
  const rule = jan === jul ? 0 : (std <= -180 && std >= -600 ? 2 : 1);
  return `${std},${rule}`;
}

/* Is the modem's optional external NTC connected? (telemetry flag, see decodeTelemetry()) */
function sensorFitted() { return !!(telemetry && telemetry.extTempConnected); }

const MISC_SETTINGS = [
  /* Key is "telemetryInt", not the more obvious "telemetryInterval" — the
     modem's MQTT-desired-topic-name buffer (Modem::mqttRxName) is only 16
     bytes, and the longer name silently truncated and never matched. */
  { key: 'telemetryInt', label: 'telemetryInterval', min: 5, max: 60, step: 1, unit: ' s' },
  /* "Time from internet": both settings live on the broker as retained
     cmd/desired topics (publishDesiredRetained()) — the modem re-reads them
     on every connect — and are mirrored back by the modem in cmd/actual, so
     they go through the usual desired -> actual round trip (type 'switch' /
     device: true below). timeSyncAt is the modem's own report of the latest
     attempt. */
  /* Modem temperature alarm: the modem texts the admin number when its external
     NTC leaves tempMin..tempMax. Persisted in the modem's own flash (works with
     no internet), so these go through the ordinary desired -> actual round trip
     (plain: true = not retained). Shown only when a sensor is actually fitted. */
  { key: 'tempAlarm', label: 'tempAlarm', type: 'switch', plain: true, visibleWhen: sensorFitted },
  { key: 'tempMin', label: 'tempMin', min: -40, max: 99, step: 1, unit: '°C', visibleWhen: sensorFitted },
  { key: 'tempMax', label: 'tempMax', min: -39, max: 100, step: 1, unit: '°C', visibleWhen: sensorFitted },
  { key: 'timeSync', label: 'timeFromInternet', type: 'switch', statusKey: 'timeSyncAt' },
  { key: 'timeZone', label: 'timeZone', type: 'select', options: TIMEZONES, device: true },
  /* UI language — web-app-only, no modem/firmware involvement at all (see
     publishLang()/the 'lang' branch in buildSettingsRow's select handler).
     Persisted as its own retained MQTT message under a "web/" topic instead
     of the usual cmd/desired -> cmd/actual round trip every other setting
     here goes through, since there's no device to confirm it. */
  { key: 'lang', label: 'language', type: 'select', options: LANGUAGES },
  /* Display theme — purely local to this browser, see applyTheme(). */
  { key: 'theme', label: 'theme', type: 'select', options: THEMES, translateOptions: true },
];

let mqttClient = null;
let mqttUsername = null;
let selectedZone = null;  /* unknown until zn<N>/connected data arrives */
let zoneManuallySelected = false;  /* once the user clicks a zone, stop auto-following */
let telemetry = null;     /* decoded "telemetry" blob, see decodeTelemetry() */
const buttonState = {};
const connectedState = {};
const rawStatus = {};

/* Mirrors the 21-byte packed struct built in Timberline::mqttTelemetryHandler
   (modem/User/Timberline.cpp) — byte-for-byte, keep the two in sync.
   Per-zone current temp/fan speed live here (zoneFanPwm/zoneCurrentTemp),
   not in the "zn<N>" actual topics (parseZoneStatus() below) — deliberately:
   those two are the fastest-changing fields, and this blob exists
   specifically so fast-changing values go out as 1 packet on a timer
   instead of many; folding them into the 5 per-zone topics was tried and
   reverted (see mqtt-topic-scheme memory) — it meant every temperature
   tick republishing all 5 zone topics too, undoing exactly what this
   buys. */
function decodeTelemetry(b64) {
  try {
    const bin = atob(b64);
    if (bin.length < 21) return null;
    const raw = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) raw[i] = bin.charCodeAt(i);
    const i8 = (v) => (v > 127 ? v - 256 : v);

    const flags = raw[5];
    const flags2 = raw[19];
    return {
      tankTemp: i8(raw[0]),
      heaterTemp: i8(raw[1]),
      voltage: ((raw[2] << 8) | raw[3]) / 10,
      outdoorTemp: i8(raw[4]),
      heaterIcon: flags & 0x07,
      elementState: !!((flags >> 3) & 1),
      domesticWaterFlow: !!((flags >> 4) & 1),
      liquidLevel: (flags >> 5) & 0x07,
      pumps: Array.from({ length: 8 }, (_, i) => !!((raw[6] >> i) & 1)),
      zoneFanPwm: Array.from({ length: ZONE_COUNT }, (_, i) => raw[7 + i]),
      zoneCurrentTemp: Array.from({ length: ZONE_COUNT }, (_, i) => i8(raw[12 + i])),
      floorTemp: i8(raw[17]),
      engineTemp: i8(raw[18]),
      floorPumpState: !!(flags2 & 1),
      enginePumpState: !!((flags2 >> 1) & 1),
      /* Optional external NTC on the modem's own A1 pin (see Library/Ntc
         on the firmware side) - byte 20 is meaningless whenever this bit
         is clear, so extTemp is left undefined rather than a misleading
         i8(raw[20]) in that case; check extTempConnected first. */
      extTempConnected: !!((flags2 >> 2) & 1),
      extTemp: ((flags2 >> 2) & 1) ? i8(raw[20]) : undefined,
    };
  } catch (e) {
    console.error('bad telemetry payload', e);
    return null;
  }
}

/* zn<N> ("cmd/actual/zn<N>") — one combined topic per zone, replacing what
   used to be six (connected/state/daySp/nightSp/fanPct/fanManual). Payload:
   "<connected>_<state>_<daySp>_<nightSp>_<fanPct>_<fanManual>" — state is
   the firmware's raw zoneState_t ordinal (0/1/2), mapped back to
   "off"/"heat"/"vent" here so every existing string comparison (zone menu,
   CSS state-<x> class, pending/confirmed tracking keyed by the old
   "zn<N>/state" desired-topic name) keeps working unchanged.
   connected/daySp/nightSp/fanPct/fanManual stay strings too, same reason.
   Deliberately does NOT include current temp/fan speed — those stay in
   `telemetry` (see decodeTelemetry()'s comment). Returns null if nothing's
   arrived yet for this zone, or the payload doesn't parse (e.g. a stale
   value from before this format existed — never valid, same "don't guess"
   precedent as elsewhere). */
const ZONE_STATE_NAMES = ['off', 'heat', 'vent'];
function parseZoneStatus(z) {
  const raw = rawStatus[`zn${z}`];
  if (raw === undefined) return null;
  const parts = raw.split('_');
  if (parts.length !== 6) return null;
  const [connected, state, daySp, nightSp, fanPct, fanManual] = parts;
  return {
    connected,
    state: ZONE_STATE_NAMES[Number(state)] || 'off',
    daySp,
    nightSp,
    fanPct,
    fanManual,
  };
}

function $(id) { return document.getElementById(id); }

function showBox(id) {
  ['authBox', 'registerBox', 'smsBox', 'controlBox'].forEach(b => $(b).classList.toggle('hidden', b !== id));
}

function publishToggle(name, isOn) {
  const next = isOn ? '0' : '1';
  desiredValues[name] = next;
  mqttClient.publish(`${mqttUsername}/cmd/desired/${name}`, next);
  renderButtons(); /* spin the pending indicator right away */
}

function makeSpinner() {
  const spinner = document.createElement('div');
  spinner.className = 'pending-spinner';
  return spinner;
}

function renderIconRow() {
  const container = $('iconRow');
  container.innerHTML = '';
  ICON_BUTTONS.forEach(b => {
    if (b.connectedKey && connectedState[b.connectedKey] !== '1') return;

    const confirmed = buttonState[b.name];
    let pending = desiredValues[b.name];
    /* Device caught up — stop tracking it as pending. */
    if (pending !== undefined && confirmed !== undefined && pending === confirmed) {
      delete desiredValues[b.name];
      pending = undefined;
    }
    /* Display stays at the confirmed state until the device actually
       echoes the change back — only the spinner indicates "in flight".
       effectiveOn (pending if there is one) is just for computing what a
       second click toggles from, so clicking again before confirmation
       flips the *requested* state, not the stale on-screen one. */
    const effectiveOn = (pending !== undefined ? pending : confirmed) === '1';
    const displayOn = confirmed === '1';

    const btn = document.createElement('button');
    btn.className = 'icon-btn' + (displayOn ? ' on' : '');
    const svgAttrs = b.icon.fill
      ? 'fill="currentColor" stroke="none"'
      : 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
    btn.innerHTML = `<svg viewBox="${b.icon.viewBox}" ${svgAttrs}>${b.icon.path}</svg><span class="icon-label">${t(b.label)}</span>`;
    btn.onclick = () => publishToggle(b.name, effectiveOn);
    if (pending !== undefined) btn.appendChild(makeSpinner());
    container.appendChild(btn);
  });
}

function renderOtherButtons() {
  const container = $('buttons');
  container.innerHTML = '';
  OTHER_BUTTONS.forEach(b => {
    const row = document.createElement('div');
    row.className = 'btn-row';

    const label = document.createElement('span');
    label.textContent = t(b.label);

    const confirmed = buttonState[b.name];
    let pending = desiredValues[b.name];
    if (pending !== undefined && confirmed !== undefined && pending === confirmed) {
      delete desiredValues[b.name];
      pending = undefined;
    }
    const effectiveOn = (pending !== undefined ? pending : confirmed) === '1';
    /* Asymmetric on purpose: turning ON waits for confirmation (blue in the
       meantime, thumb stays put — same "don't move until confirmed" rule as
       the icon buttons/zones). Turning OFF just flips immediately, no
       pending/blue treatment — matches the original pre-tracking behavior. */
    const isPendingOn = pending === '1';
    const displayOn = isPendingOn ? confirmed === '1' : effectiveOn;
    const btn = document.createElement('button');
    btn.className = 'switch' + (displayOn ? ' on' : '') + (isPendingOn ? ' pending' : '');
    btn.innerHTML = '<span class="switch-thumb"></span>';
    btn.onclick = () => publishToggle(b.name, effectiveOn);

    row.appendChild(label);
    row.appendChild(btn);
    container.appendChild(row);
  });
}

function renderButtons() {
  renderIconRow();
  renderZoneRow();
  renderDrums();
  renderSettings();
  renderOtherButtons();
}

/* Settings that live on the broker itself: retained, so the modem gets them
   again after every reconnect. */
function publishDesiredRetained(name, value) {
  mqttClient.publish(`${mqttUsername}/cmd/desired/${name}`, String(value), { retain: true });
}

function publishValue(name, value) {
  mqttClient.publish(`${mqttUsername}/cmd/desired/${name}`, String(value));
}

/* UI language — web-app-only, the modem/firmware is never involved. Stored
   as a retained message the browser itself publishes/reads directly (not
   the cmd/desired -> cmd/actual round trip the other settings use, which
   only the modem echoes) — the MQTT broker is just acting as small durable
   key-value storage here so the choice survives closing the tab, shared
   across whichever browser/device logs into this account. Lost only if the
   broker itself restarts (acceptable — see the "web" prefix note below). */
function publishLang(value) {
  mqttClient.publish(`${mqttUsername}/web/lang`, value, { retain: true });
}

/* zn<N>'s connected field mirrors Timberline::zoneConnected: 0 = not
   connected, 1 = dependent heater (has a fan), 2 = defrost (always-on, not
   user-controllable), 3 = radiator (no fan). 1 and 3 are shown — matches
   the same filter the firmware's own "status" SMS reply uses. Default (no
   data yet) is "not shown", same pattern as floorConnected/engineConnected. */
function connectedZones() {
  const zones = [];
  for (let z = 1; z <= ZONE_COUNT; z++) {
    const zs = parseZoneStatus(z);
    if (zs && (zs.connected === '1' || zs.connected === '3')) zones.push(z);
  }
  return zones;
}

/* Zone state (off/heat/vent) is a separate concept from "selected" (which
   zone the drums below operate on) — state now owns the card's background
   color, so "selected" moved to an outline (see CSS) instead of a solid
   color, and state itself is changed via a small "⋮" menu rather than the
   card's main click target (which still just selects the zone for the
   drums, unchanged). Only one menu open at a time; a single top-level
   document click listener (see bottom of file) closes it on any outside
   click, since renderZoneRow() rebuilds these elements from scratch on
   every render and can't rely on a per-element blur/focusout. */
let openZoneMenu = null;  /* zone number whose "⋮" menu is open, or null */

function renderZoneRow() {
  const container = $('zoneRow');
  container.innerHTML = '';
  const zones = connectedZones();
  /* Retained zn<N>/connected messages can arrive in any order over MQTT —
     without the manual-selection guard, whichever zone happens to connect
     first would "win" and stick even after zone 1 shows up later. Auto-pick
     always prefers the lowest-numbered zone until the user actually clicks
     one themselves. */
  if (!zoneManuallySelected || !zones.includes(selectedZone)) selectedZone = zones[0] || null;

  zones.forEach((z) => {
    const zs = parseZoneStatus(z);
    const temp = telemetry ? telemetry.zoneCurrentTemp[z - 1] : undefined;
    const zoneType = zs ? zs.connected : undefined;
    const stateTopic = `zn${z}/state`;
    const confirmedState = zs ? zs.state : undefined;
    let pendingState = desiredValues[stateTopic];
    /* Device caught up — stop tracking it as pending. */
    if (pendingState !== undefined && confirmedState !== undefined && pendingState === confirmedState) {
      delete desiredValues[stateTopic];
      pendingState = undefined;
    }
    /* Card background stays at the confirmed state until the device
       echoes the change back — matches the icon buttons (see
       renderIconRow()): only the spinner indicates "in flight". */
    const state = confirmedState;
    const stateOptions = zoneType === '3' ? ['off', 'heat'] : ['off', 'heat', 'vent'];

    const card = document.createElement('div');
    card.className = 'zone-btn' + (state ? ` state-${state}` : '') + (z === selectedZone ? ' selected' : '');
    card.onclick = () => { selectedZone = z; zoneManuallySelected = true; openZoneMenu = null; renderZoneRow(); renderDrums(); };

    /* zoneType 1 = has a fan, 3 = radiator (no fan) — see connectedZones().
       Fan spins while its live speed (telemetry) is nonzero; a radiator has
       no speed concept, so it just sits static. */
    const zoneIconDef = zoneType === '1' ? ICONS.fan : zoneType === '3' ? ICONS.radiator : null;
    if (zoneIconDef) {
      const fanPwm = zoneType === '1' && telemetry ? telemetry.zoneFanPwm[z - 1] : 0;
      const wrap = document.createElement('div');
      wrap.className = 'zone-icon-wrap';
      const icon = document.createElement('div');
      icon.className = 'zone-icon' + (fanPwm > 0 ? ' spinning' : '');
      icon.innerHTML = `<svg viewBox="${zoneIconDef.viewBox}" fill="currentColor" stroke="none">${zoneIconDef.path}</svg>`;
      wrap.appendChild(icon);
      /* Current fan speed at a glance, without a competing second number on
         an already-tiny card — a slim triangular level meter (narrow/short
         end = low speed, wide/tall end = full speed) instead. Radiators
         have no fan, so no meter for those. */
      if (zoneType === '1') {
        const level = document.createElement('div');
        level.className = 'fan-level';
        const fill = document.createElement('div');
        fill.className = 'fan-level-fill';
        fill.style.height = `${Math.max(0, Math.min(100, fanPwm))}%`;
        level.appendChild(fill);
        wrap.appendChild(level);
      }
      card.appendChild(wrap);
    }

    const info = document.createElement('div');
    info.className = 'zone-info';
    info.innerHTML = `<span class="zone-temp">${temp !== undefined ? temp + '°' : '–'}</span>`;
    card.appendChild(info);

    /* Centered/overlaid rather than inline next to the temperature — at
       the card's small width (esp. 4-5 connected zones, 3 per row) an
       inline spinner was crowding into the fan-level meter. Semi-transparent
       so the temperature/icon underneath stay legible while it spins. */
    if (pendingState !== undefined) {
      const spinner = makeSpinner();
      spinner.classList.add('zone-spinner');
      card.appendChild(spinner);
    }

    const menuBtn = document.createElement('button');
    menuBtn.className = 'zone-menu-btn';
    menuBtn.textContent = '⋮';
    menuBtn.onclick = (e) => {
      e.stopPropagation();
      openZoneMenu = (openZoneMenu === z) ? null : z;
      renderZoneRow();
    };
    card.appendChild(menuBtn);

    if (openZoneMenu === z) {
      const menu = document.createElement('div');
      menu.className = 'zone-menu';
      stateOptions.forEach((opt) => {
        const item = document.createElement('button');
        item.className = 'zone-menu-item' + (state === opt ? ' active' : '');
        item.textContent = t(opt);
        item.onclick = (e) => {
          e.stopPropagation();
          desiredValues[stateTopic] = opt;
          mqttClient.publish(`${mqttUsername}/cmd/desired/${stateTopic}`, opt);
          openZoneMenu = null;
          renderZoneRow();
        };
        menu.appendChild(item);
      });
      card.appendChild(menu);
    }

    container.appendChild(card);
  });
}

document.addEventListener('click', () => {
  if (openZoneMenu !== null) { openZoneMenu = null; renderZoneRow(); }
});

/* Count of drums currently mid-gesture (dragged, coasting on inertia, or
   easing into their snap) — a counter, not a bool, so two concurrent
   interactions (e.g. two-finger touch on two different drums) can't have
   one finish() clear protection the other still needs. renderButtons()
   gets called on *every* incoming MQTT message (a telemetry tick alone
   fires every 15s), and this whole row is normally torn down and rebuilt
   from scratch each time — without this guard, an unrelated message would
   yank a reel out from under a spin in progress. Decremented once a
   gesture fully settles (see finish() below), at which point the next
   natural render (or the explicit one finish() triggers) picks up reality
   again. */
let drumBusyCount = 0;

const REEL_ROW_H = 34;   /* px per value step */
const REEL_VISIBLE = 3;  /* odd — shows 1 row of context above/below the center */

/* 3 spinning "drums" for the selected zone: drag/flick up-down for inertia
   (real momentum + friction, then eases into the nearest valid value —
   see runInertia()/snap() below), or scroll the wheel to step by one. The
   fan drum additionally responds to a long-press (~600ms, anywhere on the
   card — see wireLongPress()) by toggling zn<N>/fanManual; while in auto
   mode it shows the word "auto" instead of a reel and ignores drag/scroll
   (there's no percentage to spin to). A zone with connected==3 (radiator)
   has no fan hardware at all, so the fan drum is left out entirely for it —
   not just disabled. */
function renderDrums() {
  if (drumBusyCount > 0) return;
  const container = $('drumRow');
  container.innerHTML = '';

  const zoneType = selectedZone ? (parseZoneStatus(selectedZone) || {}).connected : null;
  const hasFan = zoneType !== '3';
  const drums = DRUMS.filter((d) => !d.isFan || hasFan);

  drums.forEach((d) => container.appendChild(buildDrum(d)));
}

/* Floor/engine settings rows — built once (not torn down and rebuilt on
   every message like the icon/zone/drum rows above), because these are
   plain native <input type=range>: recreating the element mid-drag would
   yank it out from under the user's finger the way it would for the
   custom drum widget. renderSettings() below only ever toggles visibility
   and nudges .value from live data, skipping whichever slider the user is
   actively touching right now. */
let settingsRowsBuilt = false;

/* Tracks a value the user just set (slider drag or drum spin) that the
   device hasn't echoed back yet via cmd/actual/<key> — see
   updateSettingsGroup()/buildDrum() below for how this drives the
   confirmed/pending color and pulse. Keyed by topic: plain setting key for
   the non-zone sliders (floorSp, engineDur, ...), full "zn<N>/<key>" for
   drums (daySp, nightSp, fanPct are per-zone). One flat map works for both
   since the key spaces don't overlap. */
const desiredValues = {};

function buildSettingsRow(groupId, s) {
  const row = document.createElement('div');
  row.className = 'setting-row';

  const label = document.createElement('label');
  const text = document.createElement('span');
  text.id = `${groupId}-${s.key}-label`;
  text.textContent = t(s.label);
  const value = document.createElement('span');
  value.className = 'setting-value';
  value.id = `${groupId}-${s.key}-value`;
  label.appendChild(text);
  label.appendChild(value);

  let input;
  if (s.type === 'switch') {
    row.classList.add('switch-row');
    input = document.createElement('button');
    input.className = 'switch';
    input.id = `${groupId}-${s.key}`;
    input.innerHTML = '<span class="switch-thumb"></span>';
    input.addEventListener('click', () => {
      const pending = desiredValues[s.key];
      const current = pending !== undefined ? pending : rawStatus[s.key];
      const next = current === '1' ? '0' : '1';
      desiredValues[s.key] = next;
      if (s.key === 'timeSync' && next === '1' && rawStatus.timeZone === undefined && desiredValues.timeZone === undefined) {
        desiredValues.timeZone = detectTimeZone();
        publishDesiredRetained('timeZone', desiredValues.timeZone);
      }
      if (s.plain) publishValue(s.key, next); else publishDesiredRetained(s.key, next);
      renderSettings();
    });
  } else if (s.type === 'select') {
    input = document.createElement('select');
    s.options.forEach((o) => {
      const opt = document.createElement('option');
      opt.value = o.value;
      /* LANGUAGES: each language's own native name, never translated.
         THEMES (translateOptions: true): "System/Light/Dark", translated —
         refreshed again on every render, see updateSettingsGroup below. */
      opt.textContent = s.translateOptions ? t(o.label) : o.label;
      input.appendChild(opt);
    });
    input.id = `${groupId}-${s.key}`;
    input.addEventListener('change', () => {
      /* Applied immediately — these are purely local rendering choices with
         no firmware/hardware involved, so there's nothing to wait on. */
      if (s.key === 'lang') {
        uiLang = input.value;
        rawStatus.lang = input.value;
        publishLang(input.value);
        applyStaticTranslations();
        renderButtons();
      } else if (s.key === 'theme') {
        applyTheme(input.value);
        renderSettings();
      } else if (s.device) {
        desiredValues[s.key] = input.value;
        publishDesiredRetained(s.key, input.value);
        renderSettings();
      }
    });
  } else {
    input = document.createElement('input');
    input.type = 'range';
    input.id = `${groupId}-${s.key}`;
    input.min = String(s.min);
    input.max = String(s.max);
    input.step = String(s.step);
    input.addEventListener('input', () => { value.textContent = s.format ? s.format(input.value) : input.value + s.unit; });
    input.addEventListener('change', () => {
      desiredValues[s.key] = input.value;
      publishValue(s.key, input.value);
      renderSettings(); /* turn the slider blue right away, don't wait for the next unrelated message */
    });
  }

  row.appendChild(label);
  row.appendChild(input);
  return row;
}

function buildSettingsPanels() {
  if (settingsRowsBuilt) return;
  settingsRowsBuilt = true;
  FLOOR_SETTINGS.forEach((s) => $('floorSettings').appendChild(buildSettingsRow('floorSettings', s)));
  ENGINE_SETTINGS.forEach((s) => $('engineSettings').appendChild(buildSettingsRow('engineSettings', s)));
  STORAGE_SETTINGS.forEach((s) => $('storageSettings').appendChild(buildSettingsRow('storageSettings', s)));
  MISC_SETTINGS.forEach((s) => $('miscSettings').appendChild(buildSettingsRow('miscSettings', s)));
}

function updateSettingsGroup(groupId, connectedKey, settings) {
  const details = $(groupId);
  /* connectedKey === null means "no hardware gate" — always shown (see
     MISC_SETTINGS/miscSettings). */
  const visible = connectedKey ? connectedState[connectedKey] === '1' : true;
  details.classList.toggle('hidden', !visible);
  if (!visible) return;

  settings.forEach((s) => {
    const raw = rawStatus[s.key]; /* last value the device itself confirmed */
    const input = $(`${groupId}-${s.key}`);
    const valueEl = $(`${groupId}-${s.key}-value`);
    $(`${groupId}-${s.key}-label`).textContent = t(s.label);
    if (s.translateOptions) {
      Array.from(input.options).forEach((opt) => {
        const def = s.options.find((o) => o.value === opt.value);
        if (def) opt.textContent = t(def.label);
      });
    }
    if (s.visibleWhen) {
      const visible = s.visibleWhen();
      input.closest('.setting-row').style.display = visible ? '' : 'none';
      if (!visible) return;
    }
    let pending = desiredValues[s.key];

    /* Device caught up to what was requested — done, stop tracking it as
       pending. String comparison: raw arrives as text off the wire, pending
       was stored from input.value (also text) — no numeric coercion needed. */
    if (pending !== undefined && raw !== undefined && pending === raw) {
      delete desiredValues[s.key];
      pending = undefined;
    }

    const display = pending !== undefined ? pending : raw;

    if (s.type === 'switch') {
      input.classList.toggle('on', display === '1');
      input.classList.toggle('pending', pending !== undefined);
      const at = s.statusKey ? rawStatus[s.statusKey] : undefined;
      valueEl.textContent = at === undefined ? '' : (at === 'error' ? t('timeSyncError') : `${t('timeSynced')} ${at}`);
      return;
    }

    /* Keep the temperature limits from crossing (the modem rejects min >= max):
       each slider's range stops one step short of the other's current value. */
    if (s.key === 'tempMin') {
      const mx = desiredValues.tempMax !== undefined ? desiredValues.tempMax : rawStatus.tempMax;
      if (mx !== undefined) input.max = String(Number(mx) - 1);
    } else if (s.key === 'tempMax') {
      const mn = desiredValues.tempMin !== undefined ? desiredValues.tempMin : rawStatus.tempMin;
      if (mn !== undefined) input.min = String(Number(mn) + 1);
    }

    if (display === undefined) return;

    /* A device-confirmed value the list doesn't know (e.g. a zone set from
       another client): add it so the select can show it. */
    if (s.device && !Array.from(input.options).some((o) => o.value === display)) {
      const extra = document.createElement('option');
      extra.value = display;
      extra.textContent = display;
      input.appendChild(extra);
    }

    if (document.activeElement !== input) {
      if (input.value !== display) input.value = display;
      valueEl.textContent = s.type === 'select' ? '' : (s.format ? s.format(display) : display + s.unit);
    }

    input.classList.toggle('pending', pending !== undefined);
  });
}

function renderSettings() {
  buildSettingsPanels();
  updateSettingsGroup('floorSettings', 'floorConnected', FLOOR_SETTINGS);
  updateSettingsGroup('engineSettings', 'engineConnected', ENGINE_SETTINGS);
  updateSettingsGroup('storageSettings', 'storageAvailable', STORAGE_SETTINGS);
  const anySystem = ['floorSettings', 'engineSettings', 'storageSettings']
    .some((id) => !$(id).classList.contains('hidden'));
  $('systemSettings').classList.toggle('hidden', !anySystem);
  updateSettingsGroup('miscSettings', null, MISC_SETTINGS);
}

function wireLongPress(el, onLongPress) {
  const MOVE_CANCELS_PRESS_PX = 6;
  const LONG_PRESS_MS = 600;
  let startY = null;
  let pressTimer = null;
  el.addEventListener('pointerdown', (e) => {
    startY = e.clientY;
    pressTimer = setTimeout(() => { pressTimer = null; startY = null; onLongPress(); }, LONG_PRESS_MS);
  });
  el.addEventListener('pointermove', (e) => {
    if (startY === null || !pressTimer) return;
    if (Math.abs(e.clientY - startY) > MOVE_CANCELS_PRESS_PX) { clearTimeout(pressTimer); pressTimer = null; }
  });
  const end = () => { if (pressTimer) { clearTimeout(pressTimer); pressTimer = null; } startY = null; };
  el.addEventListener('pointerup', end);
  el.addEventListener('pointercancel', end);
}

function buildDrum(d) {
  /* topicName/manualTopic are still the "cmd/desired/zn<N>/<prop>" paths —
     that side is untouched (see zonePrefix() in Timberline.cpp), only the
     *confirmed* value now comes from the combined "zn<N>" actual topic
     (parseZoneStatus()) instead of its own dedicated one. */
  const topicName = selectedZone ? `zn${selectedZone}/${d.key}` : null;
  const manualTopic = selectedZone ? `zn${selectedZone}/fanManual` : null;
  const zs = selectedZone ? parseZoneStatus(selectedZone) : null;
  const confirmed = zs ? zs[d.key] : undefined;
  let pending = topicName ? desiredValues[topicName] : undefined;
  /* Device caught up to what was requested — stop tracking it as pending. */
  if (pending !== undefined && confirmed !== undefined && pending === confirmed) {
    delete desiredValues[topicName];
    pending = undefined;
  }
  const isPending = pending !== undefined;
  const raw = isPending ? pending : confirmed;
  const isAuto = !!d.isFan && !!selectedZone && (!zs || zs.fanManual !== '1');

  const drum = document.createElement('div');
  drum.className = 'drum' + (d.isFan && selectedZone ? (isAuto ? ' auto' : ' manual') : '');

  const label = document.createElement('div');
  label.className = 'drum-label';
  label.textContent = t(d.label);

  const toggleFanManual = () => {
    if (!(d.isFan && selectedZone)) return;
    mqttClient.publish(`${mqttUsername}/cmd/desired/${manualTopic}`, isAuto ? '1' : '0');
  };

  /* Long-press to flip auto/manual is wired on the whole card, not just the
     small "auto" label or the reel itself — a much bigger, easier target,
     and it covers both the static (auto) and reel (manual) presentations
     with one listener instead of two separate ones. */
  if (d.isFan && selectedZone) wireLongPress(drum, toggleFanManual);

  if (isAuto || raw === undefined) {
    /* Nothing to spin — either genuinely in auto mode, or we don't know
       the current value yet (e.g. right after connecting). */
    const staticEl = document.createElement('div');
    staticEl.className = 'drum-static';
    staticEl.textContent = isAuto ? t('auto') : '–';
    drum.appendChild(staticEl);
    drum.appendChild(label);
    return drum;
  }

  const values = [];
  for (let v = d.min; v <= d.max; v += d.step) values.push(v);
  const currentVal = Math.min(d.max, Math.max(d.min, parseInt(raw, 10)));
  let baseIndex = values.indexOf(currentVal);
  if (baseIndex === -1) baseIndex = 0;

  const mask = document.createElement('div');
  mask.className = 'drum-reel-mask' + (isPending ? ' pending' : '');
  mask.style.height = `${REEL_ROW_H * REEL_VISIBLE}px`;

  const reel = document.createElement('div');
  reel.className = 'drum-reel';
  reel.style.width = '100%';
  values.forEach((v) => {
    const row = document.createElement('div');
    row.className = 'reel-item';
    row.style.height = `${REEL_ROW_H}px`;
    row.textContent = `${v}${d.unit}`;
    reel.appendChild(row);
  });

  const highlight = document.createElement('div');
  highlight.className = 'drum-highlight';
  highlight.style.height = `${REEL_ROW_H}px`;

  mask.appendChild(reel);
  mask.appendChild(highlight);
  drum.appendChild(mask);
  drum.appendChild(label);

  /* offset(index) = px translateY putting row `index` exactly in the
     center slot; total on-screen offset is always offset(baseIndex) plus
     whatever the live drag has added on top. */
  const indexOffset = (idx) => ((REEL_VISIBLE - 1) / 2) * REEL_ROW_H - idx * REEL_ROW_H;
  let dragOffset = 0;

  /* Soft stop past the first/last value — dragging or flinging beyond the
     range compresses instead of scrolling into blank space, like a real
     drum hitting a physical end-stop. Applied to dragOffset itself (not
     just the paint) so there's only one source of truth: snap()'s own
     total/idx math sees the same compressed position everything else does. */
  const minTotal = indexOffset(values.length - 1);
  const maxTotal = indexOffset(0);
  const OVERSCROLL_GIVE = 0.35;
  const clampDragOffset = () => {
    const total = indexOffset(baseIndex) + dragOffset;
    let clamped = total;
    if (total > maxTotal) clamped = maxTotal + (total - maxTotal) * OVERSCROLL_GIVE;
    else if (total < minTotal) clamped = minTotal + (total - minTotal) * OVERSCROLL_GIVE;
    dragOffset += clamped - total;
  };

  const paint = () => { reel.style.transform = `translateY(${indexOffset(baseIndex) + dragOffset}px)`; };
  paint();

  let startY = null, lastY = null, lastT = null, velocity = 0;
  let rafId = null;

  const stopAnim = () => { if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } };

  /* This drum's own contribution to the shared drumBusyCount, tracked
     separately so re-grabbing the reel mid-inertia/mid-snap (before
     finish() ever ran for the previous release) can't double-increment —
     markBusy()/markIdle() are idempotent from this drum's point of view. */
  let iAmBusy = false;
  const markBusy = () => { if (!iAmBusy) { iAmBusy = true; drumBusyCount++; } };
  const markIdle = () => { if (iAmBusy) { iAmBusy = false; drumBusyCount = Math.max(0, drumBusyCount - 1); } };

  function runInertia() {
    const FRICTION = 0.95; /* multiplier per ~16.7ms frame */
    let last = performance.now();
    function step(now) {
      const dt = now - last; last = now;
      velocity *= Math.pow(FRICTION, dt / 16.67);
      dragOffset += velocity * dt;
      clampDragOffset();
      paint();
      if (Math.abs(velocity) > 0.02) rafId = requestAnimationFrame(step);
      else snap();
    }
    rafId = requestAnimationFrame(step);
  }

  function snap() {
    const total = indexOffset(baseIndex) + dragOffset;
    let idx = Math.round((((REEL_VISIBLE - 1) / 2) * REEL_ROW_H - total) / REEL_ROW_H);
    idx = Math.max(0, Math.min(values.length - 1, idx));
    const target = indexOffset(idx);
    const startOffset = total;
    const startTime = performance.now();
    const DURATION = 180;
    function ease(now) {
      const t = Math.min(1, (now - startTime) / DURATION);
      const eased = 1 - Math.pow(1 - t, 3);
      reel.style.transform = `translateY(${startOffset + (target - startOffset) * eased}px)`;
      if (t < 1) { rafId = requestAnimationFrame(ease); }
      else { finish(idx); }
    }
    rafId = requestAnimationFrame(ease);
  }

  function finish(idx) {
    markIdle();
    baseIndex = idx;
    dragOffset = 0;
    const newVal = values[idx];
    if (newVal !== currentVal) {
      publishValue(topicName, newVal);
      /* Track as pending rather than mirroring straight into rawStatus —
         rawStatus[topicName] still holds the pre-drag value at this instant
         (the device's own "actual" echo hasn't arrived yet). Marking it
         pending (see buildDrum()) both shows the new value right away
         *and* pulses it, instead of silently pretending it's already
         confirmed. */
      desiredValues[topicName] = String(newVal);
    }
    /* Reconcile with reality now, in case nothing else happens to arrive
       and re-render soon (e.g. the command silently fails). */
    renderDrums();
  }

  mask.addEventListener('pointerdown', (e) => {
    stopAnim();
    markBusy();
    mask.setPointerCapture(e.pointerId);
    startY = lastY = e.clientY;
    lastT = performance.now();
    velocity = 0;
  });
  mask.addEventListener('pointermove', (e) => {
    if (startY === null) return;
    const now = performance.now();
    const dy = e.clientY - lastY;
    const dt = Math.max(1, now - lastT);
    dragOffset += dy;
    clampDragOffset();
    velocity = 0.7 * velocity + 0.3 * (dy / dt);
    lastY = e.clientY; lastT = now;
    paint();
  });
  const onRelease = () => {
    if (startY === null) return;
    startY = null;
    runInertia();
  };
  mask.addEventListener('pointerup', onRelease);
  mask.addEventListener('pointercancel', onRelease);
  mask.addEventListener('wheel', (e) => {
    e.preventDefault();
    stopAnim();
    markBusy();
    dragOffset += e.deltaY < 0 ? REEL_ROW_H : -REEL_ROW_H;
    clampDragOffset();
    paint();
    velocity = 0;
    snap();
  });

  return drum;
}

/* Matches Timberline.h's heaterStateIcon_t: 0 idle, 1 blowing,
   2 ignition/warming (one combined state), 3 work on power. i18n keys, not
   display text — same convention as the *_BUTTONS/*_SETTINGS `label`
   fields above (see t() near the top of the file). */
const HEATER_ICON_LABELS = ['heaterIdle', 'heaterBlowing', 'heaterIgnition', 'heaterWorkOnPower'];
const PUMP_LABELS = ['pump1', 'pump2', 'pump3', 'pump4', 'heaterPump', 'auxPump1', 'auxPump2', 'auxPump3'];

function statusRow(label, value) {
  return `<tr><td>${label}</td><td>${value}</td></tr>`;
}

/* Error code -> description, [en, ru, de]. Codes are the heater/HCU/extension-board
   fault numbers published in the "errors" CSV topic (the active HCU error list,
   see Timberline.cpp); the table follows FaultManager.cpp's list (the same texts
   the modem puts into its fault SMS) plus the panel's own naming (User/Text/
   strings.cpp). Numbered families (zone sensors, pumps, fans, aux sensors) are
   generated below, odd/even code = short circuit / open circuit like on the panel. */
const ERROR_TEXTS = {
  1: ['Overheat', 'Перегрев', 'Überhitzung'],
  2: ['Overheat', 'Перегрев', 'Überhitzung'],
  3: ['Overheat sensor error', 'Ошибка датчика перегрева', 'Fehler Überhitzungssensor'],
  4: ['Liquid temperature sensor error', 'Ошибка датчика температуры жидкости', 'Fehler Flüssigkeitstemperatursensor'],
  5: ['Flame sensor: open circuit', 'Обрыв датчика пламени', 'Flammensensor: Unterbrechung'],
  9: ['Glow plug error', 'Ошибка свечи накаливания', 'Glühkerze defekt'],
  10: ['Fan speed does not match the setpoint', 'Скорость вентилятора не соответствует заданной', 'Lüfterdrehzahl weicht vom Sollwert ab'],
  12: ['High supply voltage', 'Повышенное напряжение питания', 'Zu hohe Versorgungsspannung'],
  13: ['No ignition', 'Нет розжига', 'Keine Zündung'],
  14: ['Water pump error', 'Ошибка водяного насоса', 'Wasserpumpe: Fehler'],
  15: ['Low supply voltage', 'Пониженное напряжение питания', 'Zu niedrige Versorgungsspannung'],
  16: ['Body temperature sensor does not cool down', 'Датчик температуры корпуса не остывает', 'Gehäusesensor kühlt nicht ab'],
  17: ['Fuel pump: short circuit', 'КЗ топливного насоса', 'Kraftstoffpumpe: Kurzschluss'],
  22: ['Fuel pump: open circuit', 'Обрыв топливного насоса', 'Kraftstoffpumpe: Unterbrechung'],
  27: ['Fan does not rotate', 'Вентилятор не вращается', 'Lüfter dreht nicht'],
  28: ['Fan self-rotation', 'Самовращение вентилятора', 'Lüfter dreht von selbst'],
  29: ['Flame blowout limit exceeded', 'Превышен лимит срывов пламени', 'Flammabriss-Limit überschritten'],
  36: ['Flame indicator overheating', 'Перегрев датчика пламени', 'Flammenwächter überhitzt'],
  40: ['No connection with the heater', 'Нет связи с подогревателем', 'Keine Verbindung zum Heizgerät'],
  45: ['Tank temperature sensor: open circuit', 'Обрыв датчика температуры бака', 'Tanktemperatursensor: Unterbrechung'],
  46: ['Tank temperature sensor: short circuit', 'КЗ датчика температуры бака', 'Tanktemperatursensor: Kurzschluss'],
  53: ['Flow sensor: open circuit', 'Обрыв датчика потока', 'Durchflusssensor: Unterbrechung'],
  54: ['Flow sensor: short circuit', 'КЗ датчика потока', 'Durchflusssensor: Kurzschluss'],
  55: ['Outdoor temperature sensor: open circuit', 'Обрыв датчика наружной температуры', 'Außentemperatursensor: Unterbrechung'],
  56: ['Outdoor temperature sensor: short circuit', 'КЗ датчика наружной температуры', 'Außentemperatursensor: Kurzschluss'],
  91: ['Liquid level too low', 'Слишком низкий уровень жидкости', 'Flüssigkeitsstand zu niedrig'],
  92: ['Liquid level too high', 'Слишком высокий уровень жидкости', 'Flüssigkeitsstand zu hoch'],
  93: ['Level sensor: short circuit', 'КЗ датчика уровня', 'Pegelsensor: Kurzschluss'],
  94: ['Level sensor: open circuit', 'Обрыв датчика уровня', 'Pegelsensor: Unterbrechung'],
  103: ['Extension board link fault', 'Нет связи с платой расширения', 'Verbindungsfehler Erweiterungsplatine'],
  104: ['Zone/pump conflict', 'Конфликт зоны и насоса', 'Konflikt Zone/Pumpe'],
  200: ['No connection with the inverter', 'Нет связи с инвертором', 'Keine Verbindung zum Inverter'],
  201: ['Evaporator fan: short circuit', 'КЗ вентилятора испарителя', 'Verdampferlüfter: Kurzschluss'],
  202: ['Evaporator fan: open circuit', 'Обрыв вентилятора испарителя', 'Verdampferlüfter: Unterbrechung'],
  203: ['Evaporator fan: overcurrent', 'Перегрузка по току вентилятора испарителя', 'Verdampferlüfter: Überstrom'],
  204: ['Evaporator sensor: short circuit', 'КЗ датчика испарителя', 'Verdampfersensor: Kurzschluss'],
  205: ['Evaporator sensor: open circuit', 'Обрыв датчика испарителя', 'Verdampfersensor: Unterbrechung'],
  206: ['Cabin temperature sensor: short circuit', 'КЗ датчика температуры салона', 'Kabinentemperatursensor: Kurzschluss'],
  207: ['Cabin temperature sensor: open circuit', 'Обрыв датчика температуры салона', 'Kabinentemperatursensor: Unterbrechung'],
  210: ['Compressor: short circuit', 'КЗ компрессора', 'Kompressor: Kurzschluss'],
  211: ['Compressor: single-phase open circuit', 'Обрыв одной фазы компрессора', 'Kompressor: Unterbrechung einer Phase'],
  212: ['Compressor: overcurrent', 'Перегрузка по току компрессора', 'Kompressor: Überstrom'],
  213: ['Condenser fan: short circuit', 'КЗ вентилятора конденсатора', 'Kondensatorlüfter: Kurzschluss'],
  214: ['Condenser fan: open circuit', 'Обрыв вентилятора конденсатора', 'Kondensatorlüfter: Unterbrechung'],
  215: ['Condenser fan: overcurrent', 'Перегрузка по току вентилятора конденсатора', 'Kondensatorlüfter: Überstrom'],
  216: ['Low voltage', 'Пониженное напряжение', 'Unterspannung'],
  217: ['Inverter board overheat', 'Перегрев платы инвертора', 'Überhitzung Inverterplatine'],
};
(function buildNumberedErrors() {
  const fam = (first, enF, ruF, deF) => {      // first = code of "#1 short circuit"; +1 = open circuit
    for (let n = 1; n <= 5; n++) {
      const sc = first + (n - 1) * 2;
      ERROR_TEXTS[sc] = [enF(n, 'short circuit'), ruF(n, 'КЗ'), deF(n, 'Kurzschluss')];
      ERROR_TEXTS[sc + 1] = [enF(n, 'open circuit'), ruF(n, 'обрыв'), deF(n, 'Unterbrechung')];
    }
  };
  fam(57, (n, k) => `Zone ${n} temperature sensor: ${k}`, (n, k) => `Датчик температуры зоны ${n}: ${k}`, (n, k) => `Zone ${n} Temperatursensor: ${k}`);
  fam(69, (n, k) => `Pump ${n}: ${k}`, (n, k) => `Насос ${n}: ${k}`, (n, k) => `Pumpe ${n}: ${k}`);
  fam(79, (n, k) => `Zone ${n} fan: ${k}`, (n, k) => `Вентилятор зоны ${n}: ${k}`, (n, k) => `Zone ${n} Lüfter: ${k}`);
  for (let n = 1; n <= 4; n++) {                // aux sensors: odd = open circuit, even = short circuit
    const oc = 95 + (n - 1) * 2;
    ERROR_TEXTS[oc] = [`Aux temperature sensor ${n}: open circuit`, `Датчик температуры AUX ${n}: обрыв`, `AUX-Temperatursensor ${n}: Unterbrechung`];
    ERROR_TEXTS[oc + 1] = [`Aux temperature sensor ${n}: short circuit`, `Датчик температуры AUX ${n}: КЗ`, `AUX-Temperatursensor ${n}: Kurzschluss`];
  }
})();
function errorDescription(code) {
  const row = ERROR_TEXTS[code];
  if (!row) return t('errUnknown');
  return row[{ en: 0, ru: 1, de: 2 }[uiLang] ?? 0];
}
/* "12,34" -> one line per active code, "#12  High supply voltage". */
function renderErrorLines(csv) {
  return String(csv).split(',').map((c) => parseInt(c, 10)).filter((c) => Number.isFinite(c) && c > 0)
    .map((c) => `<div>#${c} — ${errorDescription(c)}</div>`).join('');
}

/* Human-readable summary built from the decoded "telemetry" blob (see
   decodeTelemetry()) plus the "errors" CSV topic — everything else here
   (buttons, zones, drums) already has its own UI; this is just the fields
   that don't fit anywhere else. */
function renderStatusTable() {
  const table = $('statusTable');
  if (!telemetry) { table.innerHTML = ''; return; }

  const tel = telemetry; /* not named `t` — that's the global translate function */
  const onPumps = PUMP_LABELS.filter((_, i) => tel.pumps[i]).map(t);
  const errors = rawStatus.errors;

  let rows = '';
  rows += statusRow(t('tankTemp'), `${tel.tankTemp}°`);
  rows += statusRow(t('heaterTemp'), `${tel.heaterTemp}°`);
  rows += statusRow(t('voltage'), `${tel.voltage.toFixed(1)}V`);
  rows += statusRow(t('outdoorTemp'), `${tel.outdoorTemp}°`);
  rows += statusRow(t('heaterState'), t(HEATER_ICON_LABELS[tel.heaterIcon]) || '?');
  rows += statusRow(t('element'), tel.elementState ? t('onState') : t('offState'));
  rows += statusRow(t('domesticWater'), tel.domesticWaterFlow ? t('flowing') : t('offState'));
  rows += statusRow(t('liquidLevel'), `${tel.liquidLevel}/6`);
  rows += statusRow(t('pumpsRunning'), onPumps.length ? onPumps.join(', ') : t('noneLabel'));
  /* Floor/engine are optional hardware — only show once we know it's
     actually installed (same connectedState gate the icon row uses). */
  if (connectedState.floorConnected === '1') {
    rows += statusRow(t('floorTemp'), `${tel.floorTemp}°`);
    rows += statusRow(t('floorPump'), tel.floorPumpState ? t('onState') : t('offState'));
  }
  if (connectedState.engineConnected === '1') {
    rows += statusRow(t('engineTemp'), `${tel.engineTemp}°`);
    rows += statusRow(t('enginePump'), tel.enginePumpState ? t('onState') : t('offState'));
  }
  /* Optional external NTC (modem's own A1 pin) - unlike floor/engine, its
     "installed" bit lives inside this same telemetry blob (extTempConnected,
     flags2 bit 2), not a separate connectedState topic - see decodeTelemetry(). */
  if (tel.extTempConnected) {
    rows += statusRow(t('extTemp'), `${tel.extTemp}°`);
  }
  if (errors && errors !== '0') {
    rows += `<tr class="errors-row"><td colspan="2">${t('errorsLabel')}:${renderErrorLines(errors)}</td></tr>`;
  }
  table.innerHTML = rows;
}

function renderStatus() {
  $('statusPre').textContent = JSON.stringify(rawStatus, null, 2);
  renderStatusTable();
  renderOtaPanel();
}

/* ── Generalized device firmware OTA ─────────────────────────────────────
   Any device on the CAN bus can show up here, not just MBC-2 — the modem
   publishes "dev<type>_<addr>" = "<v1>.<v2>.<v3>.<v4>" for every device it
   has seen a PGN=18 announcement from (Timberline::recordSeenDevice()).
   One card per device: version list comes from the server (GET
   /firmware/<type>/versions, see server.js) per device type, fetched once
   and cached. Status/progress (rawStatus.otaStatus/otaProgress/
   otaStagedType, rawStatus.canRelayStatus/canRelayProgress) is global —
   the modem can only load/flash one device at a time — so which card it
   belongs to is tracked via otaStagedType (which device's image is
   currently loaded) and lastOtaStartType (client-side, which device this
   browser's own Load click targeted, for showing progress/error on the
   right card while a download is in flight). */
/* Device names come from the server (GET /device-types.json), not a
   hardcoded client table — a bare device type isn't always enough to name
   it (e.g. type 126 is "some control panel", but 126.3 vs 126.6 is the
   difference between PU-28 Timberline and PU-28 Multihot CN; type 34's
   second version byte likewise distinguishes a 12V from a 24V Бинар-10
   build). Keyed by "<type>.<subtype>" (subtype = the version's 2nd byte,
   e.g. "126.6"), falling back to a bare "<type>" entry, then a generic
   "Type N" label — see deviceTypeName() below. Static file, so adding a
   new device variant's name is just an edit + redeploy, no code change. */
let deviceTypeNamesTable = null;
let deviceTypeNamesFetched = false;
async function fetchDeviceTypeNames() {
  if (deviceTypeNamesFetched) return;
  deviceTypeNamesFetched = true;
  try {
    const r = await fetch('/device-types.json');
    deviceTypeNamesTable = await r.json();
  } catch (e) {
    deviceTypeNamesTable = {};
  }
  renderOtaPanel();
}
function deviceTypeName(type, subtype) {
  const table = deviceTypeNamesTable || {};
  if (table[`${type}.${subtype}`]) return table[`${type}.${subtype}`];
  if (table[type]) return table[type];
  return `${t('deviceTypePrefix')} ${type}`;
}

function getSeenDevices() {
  const out = [];
  for (const k in rawStatus) {
    const m = /^dev(\d+)_(\d+)$/.exec(k);
    if (!m) continue;
    /* Empty value = the modem expired this device (Timberline::
       expireStaleDevices(), added 2026-09-12 — a device that stopped
       announcing itself over CAN used to linger here forever, since MQTT
       retains the last "dev<type>_<addr>" value and this object only ever
       accumulates keys). The modem clears the retained topic by publishing
       "" for it; the key itself still exists in rawStatus (retained-empty
       still arrives as a message, not a delete), so the key's presence
       alone isn't "still on the bus" any more — the value has to be
       non-empty too. */
    if (!rawStatus[k]) continue;
    const parts = rawStatus[k].split('.');
    out.push({
      type: parseInt(m[1], 10), address: parseInt(m[2], 10),
      subtype: parts[1] !== undefined ? parseInt(parts[1], 10) : null,
      version: rawStatus[k], key: `${m[1]}_${m[2]}`,
    });
  }
  out.sort((a, b) => a.type - b.type || a.address - b.address);
  return out;
}

/* /firmware/<type>/versions (see fetchOtaVersionsForType below) lists every
   published version under a device *type* folder, which can span multiple
   incompatible subtypes at once — e.g. type 126 holds both 126.3.x
   (PU-28 Timberline) and 126.6.x (PU-28 Multihot CN) builds side by side,
   same as type 34's 12V vs 24V split (see deviceTypeName()'s own comment
   on why subtype = the version's 2nd byte). Offering the *whole* type's
   list to a specific device used to let you pick a build meant for a
   different subtype/voltage variant entirely — filtered down here to only
   the ones matching this device's own subtype before they ever reach a
   <select>. subtype === null (a connected device that hasn't published a
   full x.y.z.w version yet) intentionally shows nothing rather than
   falling back to the unfiltered list. */
function versionsForSubtype(versions, subtype) {
  if (!versions || subtype === null) return [];
  return versions.filter((v) => parseInt(v.split('.')[1], 10) === subtype);
}

function fillVersionSelect(select, versions, emptyLabel) {
  const list = versions || [];
  const key = list.join('|') || 'empty';
  if (select.dataset.versionsKey === key && select.options.length) return;
  const prev = select.value;
  select.innerHTML = '';
  if (!list.length) {
    const opt = document.createElement('option');
    opt.value = '';
    opt.textContent = emptyLabel;
    select.appendChild(opt);
  } else {
    list.forEach((v) => {
      const opt = document.createElement('option');
      opt.value = v;
      opt.textContent = v;
      select.appendChild(opt);
    });
    if (list.includes(prev)) select.value = prev;
  }
  select.size = 1;
  select.dataset.versionsKey = key;
}

const otaVersionsByType = {};
const otaVersionsFetchedTypes = new Set();
async function fetchOtaVersionsForType(type) {
  if (otaVersionsFetchedTypes.has(type)) return;
  otaVersionsFetchedTypes.add(type);
  let versions = [];
  try {
    const r = await fetch(`/firmware/${type}/versions`);
    const data = await r.json();
    versions = Array.isArray(data.versions) ? data.versions : [];
  } catch (e) {
    versions = [];
  }
  otaVersionsByType[type] = versions;
  renderOtaPanel();
}

let lastOtaStartType = null;

/* Client-side "a Load click is outstanding" tracking — separate from
   rawStatus.otaStatus, because the modem's AT-command dispatcher is a
   single state machine: while it's off running the actual OTA download
   (ST_OTA), it never returns to ST_IDLE, which is the only state that ever
   transitions into ST_MQTT_PUB and actually flushes queued publishes (see
   Modem::doIdle()). otaStatus/otaProgress get queued as "staging" the
   moment the download starts, but that value just gets *overwritten* by
   the final "done"/"error" before ever being sent — the browser never
   sees "staging" at all, only silence followed by the final result. So
   the "Loading…" indicator here is driven by the click itself, not by
   waiting for a "staging" echo that may never arrive — otherwise the user
   sees nothing for the whole download and (reasonably) assumes the click
   didn't register, then clicks again. Cleared once the *specific*
   requested version actually shows up staged, the shared op errors out,
   or a generous timeout elapses (network hiccup, page never confirms —
   don't leave the button stuck disabled forever). */
let otaLoadPendingType = null;
let otaLoadPendingVersion = null;
let otaLoadPendingSince = 0;
const OTA_LOAD_PENDING_TIMEOUT_MS = 5 * 60 * 1000; /* generous — a full ~208 KB image over cellular AT+HTTP, page by page */

function startOtaLoadPending(type, version) {
  otaLoadPendingType = type;
  otaLoadPendingVersion = version;
  otaLoadPendingSince = Date.now();
}

/* "Apply" (selfOtaApply MQTT command) tracking — same rationale as
   otaLoadPending above, but the modem goes offline for the duration
   instead of just staying silent: it resets into nations-bootloader,
   which reflashes the app region and boots straight back into it (see
   ApplySelfOtaImage(), User/Main/main.cpp in nations-bootloader). Cleared
   once rawStatus.modemVersion actually shows the applied version again
   (proof it rebooted into the new app, not just that MQTT reconnected),
   or after a timeout — reconnect over cellular can take a while, but not
   as long as a fresh OTA download, so this timeout is shorter than
   OTA_LOAD_PENDING_TIMEOUT_MS above. */
let selfOtaApplyPendingVersion = null;
let selfOtaApplyPendingSince = 0;
const SELF_OTA_APPLY_PENDING_TIMEOUT_MS = 90 * 1000;

/* Called once per render for whichever type a card represents, with
   whatever version (if any) is actually confirmed staged for it right
   now. Clears the pending flag once that matches what was requested, the
   shared op reports an error while this type is still the active one, or
   the timeout above elapses. */
function checkOtaLoadDone(type, confirmedStagedVersion) {
  if (otaLoadPendingType !== type) return;
  const matched = confirmedStagedVersion !== undefined && confirmedStagedVersion === otaLoadPendingVersion;
  const erroredOut = rawStatus.otaStatus === 'error' && lastOtaStartType === type;
  const timedOut = (Date.now() - otaLoadPendingSince) > OTA_LOAD_PENDING_TIMEOUT_MS;
  if (matched || erroredOut || timedOut) {
    otaLoadPendingType = null;
    otaLoadPendingVersion = null;
  }
}

/* The modem's own firmware — a fixed card, not one generated per seen CAN
   device (see the big comment on selfOtaCard in index.html): downloads go
   through the exact same otaStart/doOta() machinery as any device (see
   Modem::doOta()'s "self" branch, modem/User/Modem.cpp), just with the
   modem's own type as target and no CAN-relay "Flash" step afterward.
   "Own type" is parsed from modemVersion's first dot-segment rather than
   hardcoded here, so this keeps working if the modem's product type ever
   changes. Staged-state comes from rawStatus.selfOtaStaged (published by
   Timberline::mqttActualizerHandler from Modem::selfOta) — independent of
   otaStaged/otaStagedType, which only ever describe the shared
   target-device buffer. */
function updateSelfOtaCard(status, staging) {
  const card = $('selfOtaCard');
  if (!card) return;
  const modemVerParts = rawStatus.modemVersion ? rawStatus.modemVersion.split('.') : null;
  const ownType = modemVerParts ? parseInt(modemVerParts[0], 10) : null;
  const ownSubtype = modemVerParts && modemVerParts[1] !== undefined ? parseInt(modemVerParts[1], 10) : null;
  if (!ownType) { card.classList.add('hidden'); return; }
  card.classList.remove('hidden');

  fetchOtaVersionsForType(ownType); /* no-op once fetched/in flight for this type */

  card.querySelector('#selfOtaTitle').textContent = t('ownFirmware');
  card.querySelector('#selfOtaVersionLabel').textContent = t('otaVersion');
  const loadBtn = card.querySelector('#selfOtaLoad');
  loadBtn.textContent = t('otaUpdate');
  if (!loadBtn.dataset.wired) {
    loadBtn.dataset.wired = '1';
    loadBtn.onclick = () => {
      const v = card.querySelector('#selfOtaVersion').value;
      if (!v || !mqttClient) return;
      lastOtaStartType = ownType;
      startOtaLoadPending(ownType, v);
      renderOtaPanel(); /* same immediate-paint reasoning as the per-device Load handler above */
      mqttClient.publish(`${mqttUsername}/cmd/desired/otaStart`, `${ownType}:${v}`);
    };
  }

  const versions = versionsForSubtype(otaVersionsByType[ownType], ownSubtype);
  const select = card.querySelector('#selfOtaVersion');
  fillVersionSelect(select, versions, t('otaNoVersions'));

  const selfStagedValid = !!rawStatus.selfOtaStaged;
  checkOtaLoadDone(ownType, selfStagedValid ? rawStatus.selfOtaStaged : undefined);
  const clickPending = otaLoadPendingType === ownType;
  const anyOtaPending = otaLoadPendingType !== null; /* same shared modem.ota state as the device cards — see their own comment */

  const noVersions = !versions || versions.length === 0;
  select.disabled = staging || noVersions || anyOtaPending;
  loadBtn.disabled = staging || noVersions || anyOtaPending;

  const isActiveTarget = lastOtaStartType === ownType;
  const statusEl = card.querySelector('#selfOtaStatus');
  statusEl.className = (isActiveTarget && status === 'error') ? 'ota-error' : selfStagedValid ? 'ota-done' : '';
  let text = '';
  if (clickPending) text = `${t('otaStatusStaging')} ${(isActiveTarget && status === 'staging' && rawStatus.otaProgress) || ''}`;
  else if (isActiveTarget && status === 'error') text = t('otaStatusError');
  else text = selfStagedValid ? `${t('otaLoadedPrefix')} ${rawStatus.selfOtaStaged}` : t('otaEmpty');
  statusEl.textContent = text;

  /* Apply — sends "selfOtaApply", the modem sets BOOT_MAGIC_UPDATE and
     resets into nations-bootloader (see the big comment on selfOtaCard in
     index.html). Only offered once something's actually staged and
     nothing else is mid-flight (a download here, or an apply already in
     progress). */
  const applyBtn = card.querySelector('#selfOtaApply');
  const applyStatusEl = card.querySelector('#selfOtaApplyStatus');
  if (!applyBtn.dataset.wired) {
    applyBtn.dataset.wired = '1';
    applyBtn.onclick = () => {
      if (!mqttClient || !rawStatus.selfOtaStaged) return;
      selfOtaApplyPendingVersion = rawStatus.selfOtaStaged;
      selfOtaApplyPendingSince = Date.now();
      renderOtaPanel(); /* paint "Applying…" immediately, same reasoning as Load above */
      /* Payload content is ignored by the modem (see the handler's own
         comment) — but NOT left empty: a zero-length MQTT payload is a
         pitfall for the modem's SIMCOM AT-command MQTT stack (its own
         doMqttPub() always sends at least 1 byte for exactly this reason,
         e.g. the "online" topic's "0"/"1" rather than ""), and this was the
         one publish in the whole app that didn't follow that rule — a
         likely cause of Apply silently doing nothing on real hardware. */
      mqttClient.publish(`${mqttUsername}/cmd/desired/selfOtaApply`, '1');
    };
  }
  applyBtn.textContent = t('selfOtaApply');

  if (selfOtaApplyPendingVersion !== null) {
    const applied = rawStatus.modemVersion === selfOtaApplyPendingVersion;
    const timedOut = (Date.now() - selfOtaApplyPendingSince) > SELF_OTA_APPLY_PENDING_TIMEOUT_MS;
    if (applied || timedOut) selfOtaApplyPendingVersion = null;
  }
  const applyPending = selfOtaApplyPendingVersion !== null;
  const justApplied = rawStatus.modemVersion === rawStatus.selfOtaStaged && !applyPending;
  applyBtn.disabled = staging || anyOtaPending || applyPending || !selfStagedValid;
  applyStatusEl.className = justApplied ? 'ota-done' : '';
  applyStatusEl.textContent = applyPending ? t('selfOtaApplyStatusPending')
    : !selfStagedValid ? t('selfOtaApplyNothingStaged')
    : justApplied ? t('selfOtaApplyStatusDone')
    : t('selfOtaApplyStatusIdle');
}

/* rawStatus.otaError — see Modem::otaErrorReason's own comment: the reject
   reasons for otaStart/canRelayStart/selfOtaApply that the two-state
   idle/staging/done/error cards alone never surfaced. Fixed ASCII codes
   from the modem side (see the setOtaError() call sites in Timberline.cpp)
   mapped to a translated string here; an unrecognized code (a future modem
   firmware adding a new reason this web app doesn't know about yet) still
   shows something instead of silently rendering nothing. */
const OTA_ERROR_KEYS = {
  'busy-downloading': 'otaErrorBusyDownloading',
  'busy-relaying': 'otaErrorBusyRelaying',
  'nothing-staged': 'otaErrorNothingStaged',
  'bad-payload': 'otaErrorBadPayload',
  'no-internet': 'otaErrorNoInternet',
  'bad-signature': 'otaErrorBadSignature',
  'downgrade': 'otaErrorDowngrade',
};
function renderOtaErrorBanner() {
  const banner = $('otaErrorBanner');
  if (!banner) return;
  const code = rawStatus.otaError;
  if (!code) { banner.classList.add('hidden'); banner.textContent = ''; return; }
  const key = OTA_ERROR_KEYS[code];
  banner.textContent = key ? t(key) : `${t('otaErrorUnknownPrefix')} ${code}`;
  banner.classList.remove('hidden');
}

/* Modem statistics — rawStatus.stats = "<uptime s>_<s registered>_<s internet>_<s MQTT>_<SMS in>_<SMS out>",
   published by the modem every 20 minutes (and once right after it first connects). Counted since its last
   restart, so the shares are relative to the uptime. */
function formatStatsDuration(sec) {
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d} ${t('unitD')} ${h} ${t('unitH')}`;
  if (h > 0) return `${h} ${t('unitH')} ${m} ${t('unitM')}`;
  if (m > 0) return `${m} ${t('unitM')}`;
  return `${sec} ${t('unitS')}`;
}

function renderModemStats() {
  const box = $('modemStats');
  if (!box) return;
  const p = (rawStatus.stats || '').split('_').map((x) => parseInt(x, 10));
  if (p.length !== 6 || p.some((x) => !isFinite(x))) { box.classList.add('hidden'); return; }
  const [up, net, inet, mq, smsIn, smsOut] = p;
  const share = (v) => `${formatStatsDuration(v)} (${up > 0 ? Math.min(100, Math.round(v * 100 / up)) : 0}%)`;
  const row = (label, value) => `<div class="ota-staged-row"><span>${label}</span><span class="stats-value">${value}</span></div>`;
  box.innerHTML = `<div class="stats-title">${t('statsTitle')}</div>`
    + row(t('statsUptime'), formatStatsDuration(up))
    + row(t('statsNet'), share(net))
    + row(t('statsInternet'), share(inet))
    + row(t('statsMqtt'), share(mq))
    + row(t('statsSms'), `${smsIn} / ${smsOut}`);
  box.classList.remove('hidden');
}

function renderOtaPanel() {
  const modemVersionEl = $('modemVersionText');
  const listEl = $('deviceList');
  const noneEl = $('otaNoDevicesText');
  if (!modemVersionEl || !listEl || !noneEl) return; /* not logged in yet — controlBox not shown */

  renderModemStats();

  renderOtaErrorBanner();

  /* rawStatus.modemVersion: the modem's own firmware version — a
     compile-time constant, published once per connection (see
     mqttActualizerHandler), so just show it verbatim once it arrives. */
  if (rawStatus.modemVersion) modemVersionEl.textContent = rawStatus.modemVersion;

  const status = rawStatus.otaStatus; /* idle/staging/done/error, or undefined before the modem's first publish */
  const staging = status === 'staging';

  /* Self-firmware card doesn't depend on any CAN device having been seen —
     update it unconditionally, before the early-return below. */
  updateSelfOtaCard(status, staging);

  const relayStatus = rawStatus.canRelayStatus;
  const relayStaging = relayStatus === 'staging';
  const stagedType = rawStatus.otaStagedType ? parseInt(rawStatus.otaStagedType, 10) : null;
  const stagedValid = !!rawStatus.otaStaged;
  /* What's currently loaded in the modem's (single, shared) target-device
     OTA buffer — shown once here instead of as "Loaded"/"Empty" repeated on
     every card below, since it's one piece of modem state, not a per-device
     one. Updated unconditionally (even with no devices currently seen on
     the bus) since the buffer's content doesn't depend on that. */
  const loadedEl = $('otaLoadedSummary');
  if (loadedEl) {
    fetchDeviceTypeNames(); /* no-op once fetched/in flight */
    loadedEl.textContent = stagedValid
      ? `${t('otaLoadedPrefix')} ${deviceTypeName(stagedType, null)} ${rawStatus.otaStaged}`
      : t('otaEmpty');
  }

  const devices = getSeenDevices();
  if (devices.length === 0) {
    listEl.innerHTML = '';
    noneEl.textContent = t('otaNoDevicesFound');
    return;
  }
  noneEl.textContent = '';

  devices.forEach((dev) => {
    fetchOtaVersionsForType(dev.type); /* no-op once fetched/in flight for this type */
    fetchDeviceTypeNames(); /* no-op once fetched/in flight */

    let card = document.getElementById(`devcard_${dev.key}`);
    if (!card) {
      card = document.createElement('div');
      card.className = 'device-card';
      card.id = `devcard_${dev.key}`;
      card.innerHTML =
        '<div class="device-card-title" data-role="title"></div>' +
        '<div class="device-card-sub" data-role="sub"></div>' +
        '<div class="ota-load-row">' +
        '<select data-role="version"></select>' +
        '<button data-role="load"></button></div>' +
        '<div class="hidden" data-role="flashSection">' +
        '<div class="ota-status-row"><span data-role="relayStatus"></span>' +
        '<button data-role="flash"></button></div>' +
        '<div class="relay-progress-bar hidden" data-role="relayProgressBar">' +
        '<div class="relay-progress-fill" data-role="relayProgressFill"></div></div>' +
        '</div>';
      listEl.appendChild(card);
      card.querySelector('[data-role="load"]').onclick = () => {
        const v = card.querySelector('[data-role="version"]').value;
        if (!v || !mqttClient) return;
        lastOtaStartType = dev.type;
        startOtaLoadPending(dev.type, v);
        /* Paint the disabled/"Loading…" state right now — see
           startOtaLoadPending's own comment: the modem's AT dispatcher can
           go completely silent for the whole download (single state
           machine, stuck in ST_OTA until it finishes), so waiting for the
           next MQTT message to trigger a re-render could mean the button
           never visibly locks at all for the entire download. Confirmed on
           real hardware 2026-08-29 — user saw no lock/"Loading" indication
           after clicking Load. */
        renderOtaPanel();
        mqttClient.publish(`${mqttUsername}/cmd/desired/otaStart`, `${dev.type}:${v}`);
      };
      card.querySelector('[data-role="flash"]').onclick = () => {
        if (!mqttClient) return;
        mqttClient.publish(`${mqttUsername}/cmd/desired/canRelayStart`, `${dev.type}:${dev.address}`);
      };
    }

    card.querySelector('[data-role="title"]').textContent = deviceTypeName(dev.type, dev.subtype);
    card.querySelector('[data-role="sub"]').textContent =
      `${t('deviceAddressLabel')} ${dev.address} · ${dev.version} ${t('deviceVersionLabel')}`;
    card.querySelector('[data-role="flash"]').textContent = t('canRelayFlash');

    const versions = versionsForSubtype(otaVersionsByType[dev.type], dev.subtype);
    const select = card.querySelector('[data-role="version"]');
    fillVersionSelect(select, versions, t('otaNoVersions'));

    /* thisStaged reflects what's actually loaded in the modem right now for
       THIS device (stagedValid && stagedType matches) — used both to gate
       the Update/Flash section's visibility below and, together with
       isActiveTarget, to drive the Load button's own label/state. What's
       staged is itself shared modem state (one buffer), so it's ALSO
       surfaced once, after the whole device list — see the
       otaLoadedSummary update below. */
    const isActiveTarget = lastOtaStartType === dev.type;
    const thisStaged = stagedValid && stagedType === dev.type;
    checkOtaLoadDone(dev.type, thisStaged ? rawStatus.otaStaged : undefined);
    const clickPending = otaLoadPendingType === dev.type;
    /* modem.ota is one shared buffer/state machine (see Modem.h) — only one
       download can ever be in flight at a time, device-wide, regardless of
       which card's button was actually clicked. anyOtaPending (any card,
       not just this one) gates every card's Load/Flash so a click on
       device B while device A's download is silently running (see
       checkOtaLoadDone()'s big comment on why that's invisible for a
       while) doesn't just get dropped on the floor by the firmware's own
       "already staging" guard — clickPending alone only drives the
       "Loading…" label on the one card that's actually the active target. */
    const anyOtaPending = otaLoadPendingType !== null;

    const noVersions = !versions || versions.length === 0;
    select.disabled = staging || noVersions || anyOtaPending;
    const loadBtn = card.querySelector('[data-role="load"]');
    loadBtn.disabled = staging || noVersions || anyOtaPending;
    /* The button's own label carries the per-card feedback now (no separate
       status line) — "Loading… N/M" while this card's own click is still
       outstanding, a brief error label if it just failed, otherwise the
       plain call-to-action regardless of whether something else is already
       staged (that's the shared summary's job to say, not this button's). */
    if (clickPending) loadBtn.textContent = `${t('otaStatusStaging')} ${(isActiveTarget && status === 'staging' && rawStatus.otaProgress) || ''}`.trim();
    else if (isActiveTarget && status === 'error') loadBtn.textContent = t('otaStatusError');
    else loadBtn.textContent = t('otaUpdate');

    /* rawStatus.canRelayStatus/canRelayStep/canRelayProgress/canRelayBlVer:
       published by Timberline::mqttActualizerHandler whenever
       Timberline::canRelay changes — see Timberline::doCanRelay() on the
       modem side (CanRelayPhase there). Unlike the OTA download above,
       this doesn't share the modem's AT-command state machine — CAN and
       AT+HTTP run on separate peripherals — so these updates actually
       arrive live, step by step, not just at the very end. The whole
       Update/Flash section (button + status + progress bar) only renders
       at all on the ONE card whose type actually matches what's staged —
       modem.ota is shared state, so it's meaningless (and was confusingly
       shown identically) on every other card. */
    card.querySelector('[data-role="flashSection"]').classList.toggle('hidden', !thisStaged);
    if (!thisStaged) return; /* nothing below this point applies to a card that isn't the relay target */
    const relayEl = card.querySelector('[data-role="relayStatus"]');
    const relayBar = card.querySelector('[data-role="relayProgressBar"]');
    const relayBarFill = card.querySelector('[data-role="relayProgressFill"]');
    card.querySelector('[data-role="flash"]').disabled = relayStaging || staging || anyOtaPending;
    relayEl.className = relayStatus === 'error' ? 'ota-error' : relayStatus === 'done' ? 'ota-done' : '';
    /* Bar visibility is driven directly off the canRelayProgress numbers
       (cur < tot) rather than off canRelayStep === 'transferring' — the step
       field is its own separately-gated publish (see Timberline::doCanRelay's
       CanRelayPhase) and isn't guaranteed to have visibly arrived/settled in
       the UI at the same moment progress has, so gating the bar on it could
       leave the bar hidden even while real progress numbers were already
       ticking (confirmed on real hardware 2026-08-29: progress moved in the
       raw AT log but the card's bar never showed). Parsing "cur/tot"
       ourselves here is a strict superset of the old condition. */
    let cur = 0, tot = 0;
    if (rawStatus.canRelayProgress) {
      const parts = rawStatus.canRelayProgress.split('/').map(Number);
      cur = parts[0] || 0; tot = parts[1] || 0;
    }
    const showBar = relayStatus === 'staging' && tot > 0 && cur < tot;

    const fails = Number(rawStatus.canRelayFails) || 0;
    const failsSuffix = fails > 0 ? ` (${fails} ${t('canRelayFailsSuffix')})` : '';

    let relayText = '';
    if (relayStatus === 'idle' || !relayStatus) relayText = t('canRelayStatusIdle');
    else if (relayStatus === 'staging') {
      const relayStep = rawStatus.canRelayStep;
      if (relayStep === 'switching') relayText = t('canRelayStepSwitching');
      else if (relayStep === 'detected') {
        /* canRelayGen ("2"/"3") is published alongside canRelayBlVer by
           Timberline::mqttActualizerHandler — see CanRelay.h's own comment
           on the `algorithm` field. Falls back to just "found" (no
           generation) if it hasn't arrived yet, rather than guessing. */
        const genSuffix = rawStatus.canRelayGen ? ` (gen${rawStatus.canRelayGen})` : '';
        relayText = `${t('canRelayStepDetectedPrefix')}${rawStatus.canRelayBlVer ? ' ' + rawStatus.canRelayBlVer : ''} ${t('canRelayStepDetectedFound')}${genSuffix}`;
      }
      else if (relayStep === 'erasing') relayText = t('canRelayStepErasing');
      else if (relayStep === 'erased') relayText = t('canRelayStepErased');
      else if (relayStep === 'transferring') {
        relayText = `${t('canRelayStepTransferring')} ${rawStatus.canRelayProgress || ''}${failsSuffix}`;
      }
      else if (relayStep === 'returning') relayText = t('canRelayStepReturning');
      /* relayStep hasn't arrived yet (e.g. right after clicking Flash,
         before the modem's first publish for this run) — same generic
         fallback as before. */
      else relayText = `${t('canRelayStatusStaging')} ${rawStatus.canRelayProgress || ''}${failsSuffix}`;
    }
    else if (relayStatus === 'done') relayText = t('canRelayStatusDone');
    /* canRelayStep stays at its last published value even after status
       flips to "error" (see CanRelay::finishUnsupported()/mqttActualizerHandler's
       loosened publish gate in Timberline.cpp) - "unsupported" specifically
       means the bootloader is unknown/unsafe or isn't built for this device
       type, checked *before* anything was erased, so unlike every other
       error here a retry won't help - the modem itself needs a firmware
       update (a new BUILTIN_BOOTLOADERS entry) before this device can ever
       be flashed over CAN. */
    else if (relayStatus === 'error' && rawStatus.canRelayStep === 'unsupported') relayText = t('canRelayStepUnsupported');
    else if (relayStatus === 'error') relayText = t('canRelayStatusError');
    relayEl.textContent = relayText;

    if (relayBar) {
      relayBar.classList.toggle('hidden', !showBar);
      if (showBar) {
        relayBarFill.style.width = `${Math.min(100, Math.max(0, (cur / tot) * 100))}%`;
      }
    }
  });
}

/* Visible, at-a-glance proof that *this browser* actually has a live MQTT
   session — separate from whether the modem itself is connected. The user
   hit a real case where the modem was up but their phone's tab silently
   wasn't (page backgrounded, wifi hiccup, whatever) with nothing on
   screen to reveal that. green = connected, amber/pulsing = connecting or
   reconnecting, red = disconnected. */
let lastConnState = null, lastConnKey = null;
function setConnStatus(state, labelKey) {
  lastConnState = state; lastConnKey = labelKey;
  const dot = $('connDot');
  if (!dot) return;
  dot.className = 'conn-dot' + (state ? ' ' + state : '');
  $('connLabel').textContent = t(labelKey);
}

/* The modem's own presence, via the "online" topic — Last Will (published
   by the broker itself if the modem's session ever drops without a clean
   disconnect) plus an explicit "0" the modem sends on a graceful shutdown
   and "1" right after it connects (Modem.cpp doMqttStart/doMqttTeardown).
   A *different* signal than setConnStatus() above: that's this browser's
   own link to the broker, this is whether the device itself is there at
   all. Unknown (gray, "Device: —") until the first "online" message —
   which arrives immediately on subscribe if it was ever retained. */
let lastDeviceOnline = null;
let lastDeviceSeenMs = null;
let sessionPassword = null;
let presenceTimer = null;

function formatAgo(ms) {
  const sec = Math.max(0, Math.floor((Date.now() - ms) / 1000));
  if (sec < 60) return `${sec} ${t('unitS')}`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} ${t('unitM')}`;
  const hours = Math.floor(min / 60);
  if (hours < 48) return `${hours} ${t('unitH')}`;
  return `${Math.floor(hours / 24)} ${t('unitD')}`;
}

function deviceStatusText(online) {
  if (online === null) return t('deviceUnknown');
  if (online) return t('deviceOnline');
  if (lastDeviceSeenMs) return t('deviceOfflineAgo').replace('{ago}', formatAgo(lastDeviceSeenMs));
  return t('deviceOffline');
}

function setDeviceStatus(online) {
  lastDeviceOnline = online;
  const dot = $('deviceDot');
  if (!dot) return;
  dot.className = 'conn-dot' + (online === null ? '' : online ? ' connected' : ' disconnected');
  $('deviceLabel').textContent = deviceStatusText(online);
}

async function refreshPresence() {
  if (!mqttUsername || !sessionPassword) return;
  try {
    const r = await fetch('/api/presence', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login: mqttUsername, password: sessionPassword }),
    });
    if (!r.ok) return;
    const data = await r.json();
    lastDeviceSeenMs = data.lastDeviceSeen || null;
    setDeviceStatus(lastDeviceOnline);
  } catch (e) { /* presence is a hint; the online topic stays authoritative */ }
}

/* Re-applies the connection/device status labels in the now-current
   uiLang — setConnStatus()/setDeviceStatus() only run again on their own
   next state change, which a language switch alone doesn't trigger. */
function refreshStatusLabels() {
  if (lastConnKey !== null) setConnStatus(lastConnState, lastConnKey);
  setDeviceStatus(lastDeviceOnline);
}

function connectMqtt(creds) {
  mqttUsername = creds.mqttUsername;
  sessionPassword = creds.mqttPassword;
  if (creds.lastDeviceSeen) lastDeviceSeenMs = creds.lastDeviceSeen;
  $('loginLabel').textContent = mqttUsername;
  /* A page loaded over https can't open a plain ws:// connection — the
     browser blocks it as mixed content. Match the page's own scheme. */
  const wsScheme = location.protocol === 'https:' ? 'wss' : 'ws';
  const url = `${wsScheme}://${creds.mqttHost}:${creds.mqttWsPort}`;
  setConnStatus('connecting', 'connConnecting');
  setDeviceStatus(null);
  mqttClient = mqtt.connect(url, {
    username: creds.mqttUsername,
    password: creds.mqttPassword,
    clientId: 'web-' + Math.random().toString(16).slice(2),
  });

  mqttClient.on('connect', () => {
    setConnStatus('connected', 'connConnected');
    mqttClient.subscribe(`${mqttUsername}/cmd/actual/#`);
    /* Separate from cmd/actual/# — that namespace is "modem confirmed this",
       lang is browser-owned storage the modem never touches (see
       publishLang()). Own subscribe call, not folded into a shared
       wildcard, to keep that distinction obvious at the call site. */
    mqttClient.subscribe(`${mqttUsername}/web/lang`);
  });

  mqttClient.on('reconnect', () => setConnStatus('connecting', 'connReconnecting'));
  mqttClient.on('close',     () => setConnStatus('disconnected', 'connDisconnected'));
  mqttClient.on('offline',   () => setConnStatus('disconnected', 'connDisconnected'));

  mqttClient.on('message', (topic, payload) => {
    const value = payload.toString();

    if (topic === `${mqttUsername}/web/lang`) {
      /* Picks up the account's last-saved language on load (retained
         message — arrives right after subscribe) and keeps it in sync if
         changed from another tab/device. Redundant with the optimistic
         apply in buildSettingsRow's own 'change' handler when this tab is
         the one that just changed it — harmless, same value either way. */
      if (LANGUAGES.some(l => l.value === value)) {
        rawStatus.lang = value;
        if (value !== uiLang) { uiLang = value; applyStaticTranslations(); renderButtons(); }
      }
      return;
    }

    const marker = '/cmd/actual/';
    const idx = topic.indexOf(marker);
    if (idx === -1) return;
    const name = topic.slice(idx + marker.length);
    /* A finished or newly started download supersedes the previous
       otaError. The modem clears that retained topic with an empty
       payload, which removes it for the next page load but does not
       always reach a page that is already open. */
    if (name === 'otaStatus' && (value === 'done' || value === 'staging')) rawStatus.otaError = '';
    rawStatus[name] = value;
    if (ICON_BUTTONS.some(b => b.name === name) || OTHER_BUTTONS.some(b => b.name === name)) buttonState[name] = value;
    if (name === 'floorConnected' || name === 'engineConnected') connectedState[name] = value;
    if (name === 'storageSp') connectedState.storageAvailable = '1';
    if (name === 'telemetry') { telemetry = decodeTelemetry(value); rawStatus.telemetry_decoded = telemetry; }
    if (name === 'online') setDeviceStatus(value === '1');
    renderStatus();
    renderButtons();
  });

  mqttClient.on('error', (e) => { console.error('mqtt error', e); setConnStatus('disconnected', 'connDisconnected'); });

  showBox('controlBox');
  renderButtons();
  renderStatus();
  refreshPresence();
  if (presenceTimer) clearInterval(presenceTimer);
  presenceTimer = setInterval(refreshPresence, 60000);
}

async function api(path, body) {
  const r = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'request failed');
  return data;
}

async function apiGet(path) {
  const r = await fetch(path);
  const data = await r.json();
  if (!r.ok) throw new Error(data.error || 'request failed');
  return data;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/* Magic link — "/go/<username>/<token>" (see the "getlink" SMS command on
   the modem). The page itself is served for this path too (so the URL is
   bookmarkable and reopening it keeps working), app.js just recognizes the
   pattern and redeems it instead of showing the login form. Never touches
   the real account password — see /api/go/:username/:token on the backend.

   Retries for a while before giving up: right after a "server X,login
   Y,password Z,getlink" combo SMS, the modem has to tear down its old MQTT
   session and reconnect under the new login before it can even publish the
   token the link depends on — that takes a few seconds, during which the
   very first visit to a freshly-received link legitimately 404s. */
async function tryMagicLink() {
  const m = location.pathname.match(/^\/go\/([^/]+)\/([^/]+)$/);
  if (!m) return false;
  const [, username, token] = m;

  const maxAttempts = 10;
  const retryDelayMs = 2000;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const creds = await apiGet(`/api/go/${encodeURIComponent(username)}/${encodeURIComponent(token)}`);
      $('err').textContent = '';
      connectMqtt(creds);
      return true;
    } catch (e) {
      if (attempt === maxAttempts) {
        $('err').textContent = t('linkInvalid');
        return false;
      }
      $('err').textContent = t('waitingDevice');
      await sleep(retryDelayMs);
    }
  }
}

$('loginBtn').onclick = async () => {
  $('err').textContent = '';
  try {
    const creds = await api('/api/login', { login: $('loginLogin').value, password: $('loginPassword').value });
    connectMqtt(creds);
  } catch (e) {
    $('err').textContent = e.message;
  }
};

/* location.hostname (not a hardcoded IP) matches how the backend derives
   mqttHost when MQTT_HOST isn't set — broker and app are assumed co-located.
   See the "Portability" note in host/README.md. */
$('registerBtn').onclick = async () => {
  const login = $('regLogin').value;
  const password = $('regPassword').value;
  try {
    await api('/api/register', { login, password, email: $('regEmail').value || undefined });
    $('smsCommand').textContent = `server ${location.hostname},login ${login},password ${password},getlink`;
    $('loginLogin').value = login;
    showBox('smsBox');
  } catch (e) {
    alert(e.message);
  }
};

/* navigator.clipboard is only available in a "secure context" (HTTPS, or
   localhost as the one exemption) — this site is currently plain http:// on
   a bare IP (no TLS, deliberate MVP limitation, see host/README.md), so the
   Clipboard API is simply absent there and the old one-liner failed
   silently. Fall back to the classic textarea+execCommand trick, which
   still works without HTTPS. */
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.left = '-9999px';
  document.body.appendChild(ta);
  ta.focus();
  ta.select();
  try {
    if (!document.execCommand('copy')) throw new Error('execCommand copy failed');
  } finally {
    document.body.removeChild(ta);
  }
  return Promise.resolve();
}

$('copySmsBtn').onclick = async () => {
  const btn = $('copySmsBtn');
  try {
    await copyText($('smsCommand').textContent);
    const original = btn.textContent;
    btn.textContent = t('copied');
    setTimeout(() => { btn.textContent = original; }, 1500);
  } catch (e) {
    alert('Copy failed — please select and copy the text manually.');
  }
};
$('smsContinueBtn').onclick = () => showBox('authBox');

$('showRegisterBtn').onclick = () => showBox('registerBox');
$('showLoginBtn').onclick = () => showBox('authBox');

$('logoutBtn').onclick = () => {
  if (mqttClient) mqttClient.end();
  mqttClient = null;
  showBox('authBox');
};

/* Devices and Raw stay out of the way. Five quick clicks on the brand
   name toggle them for this browser; nothing else on the page changes. */
const EXTRA_UI_KEY = 'timberline-extra';
let extraUiClicks = [];
function applyExtraUi() {
  const on = localStorage.getItem(EXTRA_UI_KEY) === '1';
  $('otaSettings').classList.toggle('hidden', !on);
  $('rawDetails').classList.toggle('hidden', !on);
}
$('brandMark').onclick = () => {
  const now = Date.now();
  extraUiClicks = extraUiClicks.filter((t) => now - t < 2000);
  extraUiClicks.push(now);
  if (extraUiClicks.length < 5) return;
  extraUiClicks = [];
  localStorage.setItem(EXTRA_UI_KEY, localStorage.getItem(EXTRA_UI_KEY) === '1' ? '0' : '1');
  applyExtraUi();
};
applyExtraUi();

applyTheme(uiTheme); /* re-applies the value the inline <script> in <head> already set on <html> — just populates rawStatus.theme so the Misc select reflects it */
applyStaticTranslations();
showBox('authBox');
tryMagicLink();

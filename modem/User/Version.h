#define VERSION_1 121
#define VERSION_2 0
#define VERSION_3 0
#define VERSION_4 35
/*

Адрес        Длина      Назначение региона
------------------------------------------------------------------
0x08000000    38 KB     Код загрузчика
0x08009800   130 KB     OTA-образ с версией и КС в конце
0x0802A000   130 KB     Код основной программы + в конце длина/CRC16/версия
0x0804A800     2 KB     OTA-футер (длина/CRC/версия образа целевого устройства/стартовый адрес программы)
0x0804B000   208 KB     OTA-образ (буфер прошивки целевого устройства)
0x0807F000     2 KB     Серийный номер, мастер-PIN и номер сборки (сектор)
0x0807F800     2 KB     Настройки (сектор)
0x08080000   —          конец flash (512 KB)

0x20000000   ~144 KB    RAM (рабочая область загрузчика/приложения)
0x20023FFC     4 B      BOOT_MAGIC_ADDR — флаг "войти в загрузчик / в приложение"

//TODO
//Датчик температуры добавить в телеметрию
//Добавить управление нагрузками



121.0.0.35
Status SMS is one short message: stor, B, E, zone lines like 1h 22>24, F and N when fitted, then Tk/Out/voltage, net/mqtt and Tm. Fits five zones plus floor and engine.

121.0.0.34
USB `set master 12345678` programs the master PIN once, while the identity field is still blank. Same one-shot rule as PGN 1 command 32.

121.0.0.33
On controller boot, if the cellular module already answers AT, reboot it with AT+CRESET before init (PWRKEY stays power-on only). Clears leftover HTTP/MQTT/PDP after a controller restart
MQTT watchdog: 30 min with internet up but no broker session reboots the controller, same last resort as the internet-down watchdog. Not counted without broker credentials, and not while an SMS or USSD is in flight

121.0.0.32
Identity page is binary: serial uint32, master PIN uint32, assembly uint16, all big-endian at offsets 0, 4 and 8
Blank sentinels 0xFFFFFFFF and 0xFFFF are refused.
The master PIN is required to change the PIN, admin and trusted numbers; the identity page is never erased. It is an 8-digit prefix with a space, the same way a PIN prefixes a command. 
PGN 1 command 31 carries the serial in D[2..5]. PGN 60 sub-packet 6 carries serial and assembly and can program a still-blank field when the sender is not another modem. 
Sub-packet 5 is the button and the bootloader version. Processor temperature is PGN 13 D[2] (celsius+75).
PGN 6 answers PGN 13, PGN 18 and PGN 60; D[2] selects a sub-packet, 0xFF sends sub-packets 0..6, and sub-packet 8 (master PIN) only when asked by number.
SIMCOM revision is string id 20, the AT+CGMR text, in the periodic string broadcast. 
A USSD code written as string id 21 is sent to the operator; the reply comes back as string id 22.
Received SMS text (string id 12) is announced as UTF-8. Self-OTA fetches /profile. A self-update older than the running build is refused.

121.0.0.29
Storage mode support added

121.0.0.28
Autoregister sequence now available even with login and password

121.0.0.27
Statistics: right after the first MQTT connect and then every 20 minutes cmd/actual/stats = "<uptime s>_<seconds registered>_<seconds with internet>_<seconds with MQTT>_<SMS received>_<SMS sent>" (since boot, not persisted)

121.0.0.26
MQTT is always over TLS now (broker port 8883, AT+CSSLCFG/CMQTTSSLCFG, no server-certificate check yet); no setting, no SMS command
Internet check closes a leftover HTTP session first (AT+HTTPTERM before AT+HTTPINIT): the module keeps its HTTP service across a controller reset, which made the first check fail
No periodic internet check while MQTT is connected (a failed probe used to tear down a healthy session)
Internet check retries every 15 s (instead of 60 s) during the first 2 minutes without internet: the first check after power-up often fails because the module has only just booted, which delayed MQTT by a minute

121.0.0.25
Internet-down watchdog last resort: 30 min without internet while registered -> reboot the controller (same as the reset SMS command)

121.0.0.24
Fix: PGN=60 settings sub-packet (DataActualizator::sendSettings) was addressed to the modem itself instead of broadcast 127/7; commands to the HCU (sendToHcu) carried a malformed source field (type not shifted << 3); PGN=1 version reply sent VERSION_2 twice instead of VERSION_3

121.0.0.23
Fix: false temperature alarm right after power-up (first ADC samples seeded the filter): NTC warm-up, short-circuit guard, clamp to -55..125 C, alarm needs 10 s outside the range

121.0.0.22
Modem temperature alarm: SMS to the admin number when the external NTC leaves tempMin..tempMax (web app Misc -> cmd/desired/tempAlarm|tempMin|tempMax, persisted in flash)

121.0.0.21
"2G only" setting is now "2G autofallback": with it on, the modem starts on GSM-only and the internet-down watchdog (10 min) alternates the radio between GSM-only and automatic 2G/4G until the internet works (the mode switch itself is what clears a wedged data attach). Removed the separate radio-reset state.

121.0.0.20
Internet-down watchdog: "2g only" falls back to automatic 2G/4G after 10 min without internet; otherwise a separate radio reset state (superseded by 121.0.0.21)

121.0.0.19
Time synchronization from the internet added (retained cmd/desired/timeSync + timeZone, NTP every 10 min, PGN=40 broadcast)

121.0.0.18
USSD-SMS bridge added
121.0.0.17
Old bootloader now returning to main program automatically
Special message for old bootloader
121.0.0.16
Internet 10 minututes watchdow added
Temperature sensor enabled
New MNC/MCC CAN Protocol
121.0.0.15
Devices that go quiet on the CAN bus now expire from the device list after
~20s instead of staying forever (Timberline::expireStaleDevices) - fixes
the retained "dev<type>_<addr>" topic never clearing. Also fixed
AT+CMQTTPAYLOAD=0,0 being rejected by the module for any empty-value
publish (otaStaged/otaError/etc "" clears were silently republishing stale
content instead) - doMqttPub() now skips straight to PUB for an empty value
121.0.0.14
OTA firmware fetch no longer hits the app's own :3000 directly — nginx now
carves out a plain-HTTP exception for /firmware/ requests on port 80
instead, and :3000 is closed to the outside entirely (see
host/nginx/timberline-web.conf, server.js, and buildOtaUrl()'s own comments)
Broadcasting address fixed to wildcard
121.0.0.13
Debug build for self-OTA testing — identical to .12, version bump only,
to verify an over-the-air update actually applies under the new memory map
121.0.0.12
New memory map
121.0.0.11
SLCAN Bridge mode fixed
121.0.0.10
Modem Tool USB control support added
121.0.0.9
Bootloader find filter bug fixed
bootloader table lazy load added + hardcoded table of known bootloaders
121.0.0.8
Adapted for 123.0.4.13 bootloader
Type/adr filter now works only for commands
MBC-2 detection PGN now is 21 instead of 19
New memory map
Self OTA suppurt added
New map for zone control(topic count minimised)
121.0.0.7
Firmware storing and updating added
USB settings change added, 4g only sim support added
UCS2 for receiving SMS support added
121.0.0.6
Internet reconnect bug fixed
Telemetry interval now is flexible
Modem status quick send
121.0.0.5
connection link string added
Strings are send by timer
Some modem connection bugs fixed
121.0.0.4
Hard reset added(10 sec button press)
"Only 2G" mode suppord added
4 RX buffers for strings
SMS reading bug fix
121.0.0.3
Last Will for online/offline status
underfroor and engine pumps statuses and temperatures added to telemetry
121.0.0.2
MQTT support added
121.0.0.1
German support added
121.0.0.0
First Beta version
*/

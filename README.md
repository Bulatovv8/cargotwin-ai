# CargoTwin AI — IoT digital twin for cargo monitoring

[![CI](https://github.com/Bulatovv8/cargotwin-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Bulatovv8/cargotwin-ai/actions/workflows/ci.yml) [![Live monitor](https://img.shields.io/badge/demo-live%20monitor-2ea44f)](https://bulatovv8.github.io/cargotwin-ai/monitor/)

University project (Astana IT University): a simulated IoT device (Wokwi) streams cargo sensor data into Node-RED, a detector flags anomalies, and a web monitor shows the live state. Reports and diagrams are in `reports/` and `diagrams/`.

Live simulation: https://wokwi.com/projects/483083792270899201

Stack: Node-RED · Node.js · Wokwi · JavaScript

---

# CargoTwin AI — комплект по заданию AITU

Студент: Bulatov Artur, ST-2404. Дата: 11 декабря 2026.
Публичная симуляция: https://wokwi.com/projects/483083792270899201

## Сдача
В reports находятся PDF и редактируемый DOCX. Для Moodle достаточно одного отчёта по формату задания. PDF: 18 страниц, проверены визуально. В отчёт включены PEAS, таблица четырёх уровней, схема, Sense–Think–Act (289 слов), выбор инструментов, ограничения, библиотеки, журнал проверки и 6 аннотированных реальных скриншотов. Соответствие критериям 35/25/30/10% приведено в разделе 4.4.
В diagrams — схема PNG и редактируемый файл Draw.io.
В evidence/clean и evidence/annotated находятся очищенные снимки без панели браузера и рамок; пояснения приведены в отчёте. Записи JSON/JSONL сохраняют фактически полученные результаты.

## Запуск
1. Установить Node.js, если он отсутствует. Проверенная версия: 22.19.0.
2. Запустить RUN_PROJECT.cmd и оставить окно открытым. При первом запуске требуется интернет для npx / Node-RED 5.0.10.
3. Редактор: http://127.0.0.1:1880/ ; панель: http://127.0.0.1:1880/cargotwin .
4. Открыть публичную симуляцию Wokwi и нажать Start. Дождаться MQTT connected и свежей записи. При разрыве public gateway повторить запуск.
5. Команда 0 означает норму (зелёный LED, buzzer off); 1 — тревогу (красный LED, buzzer on).

MQTT: broker.hivemq.com:1883, prefix aitu/st2404/cargotwin/artur-20261211-8e41 . Данные демонстрационные. Локальные URL доступны при запущенном Node-RED на этом компьютере. Отдельный публичный dashboard заданием не требуется.

## Повторение опытов
- Норма: outer-pot=69, inner-pot=26, DHT22=23 C / 45% RH. Получено около 2.011 g / 0.406 g.
- Адаптивное отклонение: после минимум пяти нормальных измерений установить inner-pot=58 при outer-pot=69. В записанном опыте сработал только Adaptive deviation.
- Удар: outer-pot=749, inner-pot=575; около 11.982 g / 8.994 g.
- Перегрев: DHT22=38 C. Зафиксирована обратная команда 1 на ESP32.
- Открытие и высокая влажность: правила проверены ручными Inject-пакетами Node-RED; сквозная проверка этих датчиков Wokwi не подтверждена.
- Восстановление: вернуть нормальные входы и проверить свежую запись NORMAL.

## Локальные проверки
В каталоге проекта выполнить node test_detector.js (12 проверок), затем node verify_extended.js (21 проверка). Это проверки логики и конфигурации, не измерение физической точности.

## Границы подтверждённых результатов
Реально записаны четыре случая Wokwi: норма, перегрев, адаптивное отклонение и удар; обратные команды 0/1 подтверждены. Вскрытие, влажность и восстановление дополнительно проверены через Inject. Потенциометры моделируют ускорение; физические повреждения, precision/recall и гарантированная задержка не измерялись. Перезапуск Node-RED сбрасывает baseline в памяти; журнал сохраняется. Реальная пагинация Word не проверена; основной визуально проверенный документ — PDF.

Необязательный read-only monitor сохранён как исходник: node serve-monitor.js, адрес http://127.0.0.1:4173. Кнопка Recorded показывает сохранённый опыт с соответствующей маркировкой. Публикация этого отдельного сайта не выполнена.

Диагностика запуска: runtime/startup.log записывается при запуске установленной Node-RED 5.0.10. Кэш другой версии не используется.

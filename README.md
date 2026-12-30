# Waznaw Frontend

Сайт-визитка экосистемы **Waznaw** — инфраструктурные решения и системная интеграция для цифрового бизнеса.

> Liquid Glass UI | Dark & Light themes | Single-viewport navigation | Fully responsive

---

## Скриншоты

[Waznaw Hub на большом экране](docs/screenshots/desktop-hub-2560.jpg) · [Hub на телефоне](docs/screenshots/mobile-hub-dark.jpg) · [Настройки Docker](images/hub-settings.jpg) · [Docker на телефоне](docs/screenshots/mobile-docker.jpg) · [Weather App](docs/screenshots/desktop-weather-light.jpg)

### Desktop — Dark Theme

| Главная | Направления |
|---------|-------------|
| ![Desktop Home Dark](docs/screenshots/desktop-home-dark.jpg) | ![Desktop Services Dark](docs/screenshots/desktop-services-dark.jpg) |

| Проекты | Контакт |
|---------|---------|
| ![Desktop Projects Dark](docs/screenshots/desktop-projects-dark.jpg) | ![Desktop Contact Dark](docs/screenshots/desktop-contact-dark.jpg) |

### Desktop — Light Theme

| Главная | Направления |
|---------|-------------|
| ![Desktop Home Light](docs/screenshots/desktop-home-light.jpg) | ![Desktop Services Light](docs/screenshots/desktop-services-light.jpg) |

| Проекты | Контакт |
|---------|---------|
| ![Desktop Projects Light](docs/screenshots/desktop-projects-light.jpg) | ![Desktop Contact Light](docs/screenshots/desktop-contact-light.jpg) |

### Mobile — Dark Theme

| Главная | Направления | Проекты | Контакт |
|---------|-------------|---------|---------|
| ![Mobile Home Dark](docs/screenshots/mobile-home-dark.jpg) | ![Mobile Services Dark](docs/screenshots/mobile-services-dark.jpg) | ![Mobile Projects Dark](docs/screenshots/mobile-projects-dark.jpg) | ![Mobile Contact Dark](docs/screenshots/mobile-contact-dark.jpg) |

### Mobile — Light Theme

| Главная | Направления | Проекты | Контакт |
|---------|-------------|---------|---------|
| ![Mobile Home Light](docs/screenshots/mobile-home-light.jpg) | ![Mobile Services Light](docs/screenshots/mobile-services-light.jpg) | ![Mobile Projects Light](docs/screenshots/mobile-projects-light.jpg) | ![Mobile Contact Light](docs/screenshots/mobile-contact-light.jpg) |

---

## Стек

- **HTML5** / **CSS3** / **JavaScript** (vanilla, без фреймворков)
- CSS Custom Properties для темизации
- `backdrop-filter` + glassmorphism (Liquid Glass)
- Анимированный mesh-gradient фон
- Адаптивная верстка (desktop / tablet / mobile)
- **Nginx** (production) через Docker

---

## Структура проекта

```
WaznawFront/
├── index.html      # Основная HTML-разметка
├── style.css       # Стили, темы, анимации
├── index.js        # Навигация, модалки, формы, эффекты
├── images/         # Скриншоты проектов
├── favicon.ico     # Иконка сайта
├── Dockerfile      # Docker-образ (nginx:alpine)
├── nginx.conf      # Конфигурация Nginx
└── docs/
    └── screenshots/ # Скриншоты для README
```

---

## Запуск

### Локальная разработка

Просто открыть `index.html` в браузере, либо запустить любой статический сервер:

```bash
# Python
python -m http.server 3000

# Node.js
npx serve -p 3000

# VS Code — расширение Live Server
```

### Docker (production)

```bash
# Сборка образа
docker build -t waznaw-front .

# Запуск контейнера
docker run -d -p 80:80 waznaw-front
```

Сайт будет доступен на `http://localhost`.

---

## Функциональность

### Навигация
- **Табовая навигация** без скролла — переключение между секциями (Главная, Направления, Проекты, Контакт)
- Desktop: горизонтальная стеклянная панель сверху
- Mobile: нижняя tab-bar навигация (как в iOS)
- Плавные анимации переходов между секциями

### Темы
- **Тёмная тема** по умолчанию
- **Светлая тема** — переключение кнопкой в правом верхнем углу
- Сохранение выбора в `localStorage`

### Liquid Glass UI
- Стеклянные карточки с `backdrop-filter: blur(40px) saturate(180%)`
- Спекулярные блики на рамках
- Анимированный mesh-gradient фон с 3 плавающими blob-объектами
- Курсорный glow-эффект на десктопе

### Контактная форма
- Валидация полей (имя, email/телефон, тема, сообщение)
- Отправка на API: `POST https://waznaw.ru/api/Contact/send`
- Confetti-эффект при успешной отправке
- Toast-уведомления

### Проекты
- **Waznaw Cloud** — облачные решения (`cloud.waznaw.ru`)
- **Weather App** — прогноз погоды (`weather.waznaw.ru`)
- **[Waznaw Hub](https://hub.waznaw.ru/)** — рабочий стол, файлы и управление контейнерами Docker
- **ESS Platform** — генерация сайтов с SEO (`ess.waznaw.ru`)

У каждого проекта есть окно с описанием и ссылкой. У Waznaw Hub шесть снимков, у Weather App пять. В описании Hub есть прямая кнопка перехода к настройкам Docker. Нажмите на основной кадр, чтобы открыть его крупно. Стрелки клавиатуры и свайп переключают снимки. Esc возвращает к проекту.

Снимки Hub сделаны в локальной сборке с тестовыми файлами и показателями сервера. Для входа на стенд нужна учётная запись. Снимки погоды взяты из [репозитория Weather App](https://github.com/DontCallMeShurley/WaznawWeather#скриншоты).

---

## API

Контактная форма отправляет данные на:

```
POST https://waznaw.ru/api/Contact/send
Content-Type: application/json

{
  "name": "Имя",
  "email": "email@example.com",
  "subject": "Тема",
  "message": "Сообщение"
}
```

---

## Юридическая информация

- ИП Вазанов Д.А.
- ИНН 212701856532
- ОГРН 322213000008869

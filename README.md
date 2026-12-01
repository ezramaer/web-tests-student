# UI-тесты TestBoard

Учебный проект школы QA Авито. JavaScript, Playwright Test, Node.js >= 22.15.
Форк: [ezramaer/web-tests-student](https://github.com/ezramaer/web-tests-student).

## Практика: архитектура UI-тестов

Сценарии реализованы по презентации «Практика. Архитектура UI-тестов» (слайды 3–12).

| Тест | Проверка |
| --- | --- |
| Пустая форма | При отправке пустой формы видны ошибки email и пароля |
| Вход через API | Авторизация через API, переход через меню в профиль, точное совпадение email с .env |
| Регистрация ★ | Создание пользователя через UI с уникальным email и проверка этого email в профиле |

## Архитектура

- `pages/` — BasePage и Page Object главной страницы, попапа входа, профиля и регистрации. Локаторы и действия находятся в объектах страниц.
- `tests/practice/login.spec.js` — независимые сценарии, проверки expect, структура Arrange / Act / Assert.
- `helpers/auth.js` — POST /api/v1/auth/login и запись сессии в localStorage до загрузки приложения.
- `helpers/testData.js` — уникальные данные для регистрации (UUID).
- `fixtures/auth.fixture.js` — фикстура authedPage для авторизованных тестов; гостевые используют обычную page.
- `configs/environment.js` — чтение локального .env, baseURL и loadCredentials().

Каждый тест получает отдельный браузерный контекст. Сессия не сохраняется в файлы. Сценарий регистрации не зависит от учебного аккаунта и создаёт нового пользователя при каждом запуске. Удаление тестового аккаунта не предусмотрено данной практикой.

## Установка и настройка (PowerShell)

```powershell
git clone https://github.com/ezramaer/web-tests-student.git
cd web-tests-student
npm ci
npx playwright install chromium
Copy-Item .env.example .env
notepad .env
```

Укажите в .env email и пароль своего существующего учебного аккаунта TestBoard. Если аккаунта нет, зарегистрируйте его вручную один раз. Не добавляйте .env в Git. Гостевые тесты можно запустить без аккаунта.

## Запуск

```powershell
npm test -- tests/practice
npm test -- tests/practice -g "Пустая форма"
npm test -- tests/practice -g "Вход через API"
npm test -- tests/practice -g "Регистрация"
npm test -- tests/practice --repeat-each=3
npm run report
```

Ожидается 3 успешных теста в обычном прогоне и 9 в повторном. Фактический результат нужно проверить на доступном стенде с настроенным .env.

Для отладки: `npm test -- --headed`, `npm test -- --debug` или `npm test -- --ui`. При падении сохраняются screenshot и trace в test-results, их можно открыть через HTML-отчёт. Учётные данные, новые отчёты и результаты запуска игнорируются Git.


## Результаты тестирования

Дата проверки: 01.12.2026.

| Сценарий | Результат |
| --- | --- |
| Пустая форма входа | PASSED |
| Вход через API | PASSED |
| Регистрация (дополнительное задание) | PASSED |
| Общий прогон | 3/3 PASSED |
| Тройной прогон | 9/9 PASSED |

- ОС: Windows.
- IDE: WebStorm.
- Node.js: v26.14.0.
- Браузер: Chromium.
- Успешность: 100%.
- Failed: 0.
- Flaky: 0.
- Skipped: 0.
- Время тройного прогона: 32,8 секунды.

Каждый тест успешно проходит отдельно.
Все три сценария успешно прошли три последовательных прогона.

### Отчёт Playwright

![Результаты тройного прогона](docs/test-report.png)


## Материалы

- [Первая практика](docs/01-first-test.md)
- [Исходное описание архитектуры](docs/02-architecture.md) — содержит более ранние сценарии; в текущей практике используем требования презентации.
- [Следующая лабораторная работа](docs/03-laboratory.md) — отдельное задание на создание объявлений и избранное.
- [Playwright](https://playwright.dev/docs/intro)
- [API TestBoard](https://testboard.avito.com/docs/swagger.json)

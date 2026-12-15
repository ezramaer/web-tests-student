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


## Результаты предыдущей практики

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

[Исторический скриншот предыдущей практики (коммит 9ff5d26)](https://github.com/ezramaer/web-tests-student/blob/9ff5d264676091cc1daec56a3f1688d1fa78c7ee/docs/test-report.png)


## Лабораторная работа: создание объявлений и избранное

Актуальное условие от 15.12.2026: 10 независимых UI-тестов (5 + 5). Три теста предыдущей практики сохранены. Старое описание в docs/03-laboratory.md содержит варианты, не требуемые в актуальном условии.

| ID | Сценарий | Тип |
| --- | --- | --- |
| C1 | Публикация через UI, профиль, поиск и карточка: название, описание, цена, количество, фото | Позитивный |
| C2 | Пустая форма, три ошибки обязательных полей | Негативный |
| C3 | Цена 1 000 001 ₽, ошибка, сохранность данных, отсутствие POST | Негативный |
| C4 | Количество 101, ошибка, сохранность данных, отсутствие POST | Негативный |
| C5 | Гость перенаправляется на вход | Негативный |
| F1 | Пустое избранное гостя | Позитивный |
| F2 | Добавление из каталога, ID, название и сердечко | Позитивный |
| F3 | Сохранение после обновления | Позитивный |
| F4 | Удаление, пустой список, невыбранное сердечко в каталоге | Позитивный |
| F5 | Поиск без совпадений и возврат обеих карточек | Негативный |

### Настройка данных

Используется один учебный аккаунт продавца TestBoard. Создайте его вручную, если аккаунта ещё нет. Скопируйте .env.example в локальный .env, заполните E2E_USER_EMAIL и E2E_USER_PASSWORD; BASE_URL оставьте https://testboard.avito.com. Преподаватель может использовать свой учебный аккаунт. Не публикуйте секреты.

Гостевые сценарии избранного используют page в новом браузерном контексте. API-подготовка выполняется отдельно, от имени продавца; авторизация продавца не переносится в гостевой браузер. C1–C4 используют authedPage. Для C5 и F1 аккаунт не нужен.

helpers/adData.js генерирует уникальные названия и описания через UUID, использует assets/test-photo.png. helpers/advertisementsApi.js выполняет API-подготовку через multipart, GET для проверки владельца и DELETE для очистки. fixtures/advertisements.fixture.js сохраняет ID непосредственно после создания, в том числе при публикации через UI, и удаляет только зарегистрированные ID этого теста после проверки владельца. Ошибки очистки не скрываются. Если сервер создал запись, но не вернул ID, потребуется диагностика вручную. Page Objects и компонент карточки содержат локаторы и действия; assertions находятся в тестах.

### Запуск лабораторной

В корне проекта (Windows cmd или PowerShell):

```cmd
npm ci
npx playwright install chromium
npx playwright test tests/create tests/favorites --list
npx playwright test tests/create -g "C1 "
npx playwright test tests/create -g "C2 "
npx playwright test tests/create -g "C3 "
npx playwright test tests/create -g "C4 "
npx playwright test tests/create -g "C5 "
npx playwright test tests/favorites -g "F1 "
npx playwright test tests/favorites -g "F2 "
npx playwright test tests/favorites -g "F3 "
npx playwright test tests/favorites -g "F4 "
npx playwright test tests/favorites -g "F5 "
npx playwright test tests/create tests/favorites --repeat-each=3
npx playwright test
npx playwright show-report
```

Ожидается 10 тестов лабораторной, 30 успешных запусков при тройном прогоне и 13 тестов в общем наборе. **Фактические результаты новой лабораторной ещё не подтверждены**; после запуска на стенде обновите этот раздел. Отчёт и trace остаются локально. При падении: откройте HTML-отчёт, изучите Expected/Received и trace; для повторной диагностики добавьте `--headed` или `--debug`. Не добавляйте отчёты, скриншоты прогонов, токены или .env в Git.

## Материалы

- [Первая практика](docs/01-first-test.md)
- [Исходное описание архитектуры](docs/02-architecture.md) — содержит более ранние сценарии; в текущей практике используем требования презентации.
- [Архивное описание лабораторной](docs/03-laboratory.md) — более раннее условие; актуальные 10 сценариев перечислены выше.
- [Playwright](https://playwright.dev/docs/intro)
- [API TestBoard](https://testboard.avito.com/docs/swagger.json)

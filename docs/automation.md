# Автоматизація бронювання

Обидва репозиторії мають спільні ідентифікатори сценаріїв Q01-01–Q01-05 і однакову матрицю покриття.

- [TypeScript + Playwright Test](https://github.com/Fredd1337/barbershop-playwright-tests)
- [Python + pytest, Playwright і HTTPX](https://github.com/Fredd1337/barbershop-pytest-tests)

GitHub Actions застосунку запускає інтеграційні тести Vitest на PostgreSQL і обидва E2E-набори на окремих базах із міграціями та синтетичними даними. Workflow E2E завантажує зафіксовані коміти публічних репозиторіїв. Після змін сценаріїв онови відповідні SHA у `.github/workflows/e2e.yml`. Звіти CI містять лише дані тестового запуску. Доступ до повних звітів є в учасників приватного репозиторію застосунку.

## Перевірки опублікованого preview

Публічні репозиторії запускають браузерні перевірки в завданні **Browser smoke against Cloudflare preview** після пушу в `main` та ручного запуску. Перевіряються головна, послуги, майстри, відгуки, бронювання, вхід та перенаправлення гостя з адмінки. Браузер пропускає тільки запити читання. Звіти доступні в артефактах відповідного прогону. [Cloudflare preview](https://cabinet74-preview.barbershop-project.workers.dev/)

Запис, перенесення, скасування й авторизовані сторінки перевіряються на окремих екземплярах застосунку з синтетичними записами. Контейнери PostgreSQL видаляються після завершення GitHub Actions. Сторінки діагностики F05–F07 описані в [нотатках про хостинг](hosting-spike.md).

## Запуск на ноутбуці

Використовуй окремий checkout застосунку без `.env.local`. Для кожного повного прогону, включно з переходом на інший набір, підготуй новий тестовий контейнер. Порти 55432 для бази й 3100 для сайту мають бути вільними.

У checkout застосунку запусти PostgreSQL, виконай міграції, заповни каталог і створи випадкові облікові дані двох ролей.

```sh
npm ci
docker run --rm -d --name cabinet74-e2e \
  -e POSTGRES_DB=barbershop_e2e -e POSTGRES_USER=barbershop_e2e \
  -e POSTGRES_PASSWORD=local-e2e-only \
  -p 127.0.0.1:55432:5432 --tmpfs /var/lib/postgresql/data postgres:17-bookworm
docker exec cabinet74-e2e pg_isready -h 127.0.0.1 -U barbershop_e2e -d barbershop_e2e

export DATABASE_URL=postgresql://barbershop_e2e:local-e2e-only@127.0.0.1:55432/barbershop_e2e
node scripts/prepare-e2e.mjs .env.e2e
set -a
. ./.env.e2e
set +a
npm run build
npm start -- --port 3100
```

`pg_isready` має підтвердити готовність бази перед заповненням. `prepare-e2e.mjs` записує новий файл `.env.e2e` з правами читання та запису лише для власника.

В іншому терміналі завантаж `.env.e2e` з checkout застосунку, перейди до обраного репозиторію тестів і виконай команди з його README.

```sh
set -a
. "/path/to/barbershop-project/.env.e2e"
set +a
```

Після прогону зупини сервер через Ctrl+C, виконай `docker stop cabinet74-e2e` і видали згенерований `.env.e2e` із тестового checkout. Контейнер із тестовими даними видаляється автоматично при зупинці.

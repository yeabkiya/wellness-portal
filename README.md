# Wellness Portal

A patient wellness and appointment portal built with a Laravel API, a Next.js
front end, and MySQL. Patients book appointments with physicians, and each role
can only access the data it should. Built as a portfolio project using fake data only.

## Features

- Registration, login, and logout with Laravel Sanctum token authentication
- Three roles: patient, physician, admin
- Appointment booking with validation (real physician, no past dates, no double-booking)
- Role-based access: patients see only their own appointments, physicians only their own schedule
- Privilege-escalation protection: roles cannot be set through the registration endpoint
- Next.js + TypeScript front end for logging in, viewing, booking, and canceling appointments
- Dockerized API and MySQL with Docker Compose
- 21 automated tests run on every push and pull request via GitHub Actions

## Tech stack

PHP 8.4, Laravel, MySQL 8.4, Next.js, TypeScript, Tailwind CSS, PHPUnit, Docker, GitHub Actions

## Project structure

    api/                  Laravel API
    web/                  Next.js front end
    docker-compose.yml    API + MySQL
    .github/workflows/    CI (runs the PHPUnit tests)

## Getting started

Requires Docker and Node.js 20+.

### 1. Start the API and database

    git clone https://github.com/yeabkiya/wellness-portal.git
    cd wellness-portal
    docker compose up -d --build

This starts MySQL and the Laravel API. The API is available at
http://127.0.0.1:8000/api. MySQL is exposed on port 3307 for local tools.

### 2. Create the tables and demo data

Run the migrations inside the API container:

    docker compose exec api php artisan migrate

Seed the demo accounts from your own machine (the container installs without
dev dependencies, so the seeder's Faker library is not available inside it):

    cd api
    composer install
    cp .env.example .env     # set DB_HOST=127.0.0.1 and DB_PORT=3307 to match docker-compose.yml
    php artisan db:seed

Demo accounts (local development only, password is `password`):
`admin@example.com`, `physician@example.com`, `patient@example.com`

### 3. Start the front end

    cd web
    echo "NEXT_PUBLIC_API_URL=http://127.0.0.1:8000/api" > .env.local
    npm install
    npm run dev

Open http://localhost:3000 and sign in with a demo account.

### Running the API without Docker for the app (optional)

Requires PHP 8.2+ and Composer. Start only the database with
`docker compose up -d db`, then:

    cd api
    composer install
    cp .env.example .env     # set the DB_* values to match docker-compose.yml
    php artisan key:generate
    php artisan migrate --seed
    php artisan serve

## API endpoints

| Method | Path                          | Access                               |
| ------ | ----------------------------- | ------------------------------------ |
| POST   | /api/register                 | public                               |
| POST   | /api/login                    | public                               |
| POST   | /api/logout                   | logged in                            |
| GET    | /api/me                       | logged in                            |
| GET    | /api/physicians               | logged in                            |
| GET    | /api/appointments             | logged in (filtered by role)         |
| POST   | /api/appointments             | patients only                        |
| PATCH  | /api/appointments/{id}/cancel | patient or physician on it, or admin |

## Running tests

    cd api
    php artisan test

The tests cover authentication, role-based access, and booking validation, and
use an isolated test database so your demo data is never touched.

## Roadmap

- Wellness goal tracking
- Front end tests and CI
- Deployment to the cloud

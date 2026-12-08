# Wellness Portal

A patient wellness and appointment portal API built with Laravel and MySQL.
Patients book appointments with physicians, and each role can only access
the data it should. Built as a portfolio project using fake data only.

## Features

- Registration, login, and logout with Laravel Sanctum token authentication
- Three roles: patient, physician, admin
- Appointment booking with validation (real physician, no past dates, no double-booking)
- Role-based access: patients see only their own appointments, physicians only their own schedule
- Privilege-escalation protection: roles cannot be set through the registration endpoint
- Automated tests run on every push and pull request via GitHub Actions

## Tech stack

PHP 8.4, Laravel, MySQL 8.4 (Docker), PHPUnit, GitHub Actions

## Getting started

Requires PHP 8.2+, Composer, and Docker.

    git clone https://github.com/yeabkiya/wellness-portal.git
    cd wellness-portal
    docker compose up -d            # starts MySQL
    cd api
    composer install
    cp .env.example .env            # then set the DB_* values to match docker-compose.yml
    php artisan key:generate
    php artisan migrate --seed      # creates tables and demo accounts
    php artisan serve

Demo accounts (local development only, password is `password`):
`admin@example.com`, `physician@example.com`, `patient@example.com`

## API endpoints

| Method | Path                          | Access                               |
| ------ | ----------------------------- | ------------------------------------ |
| POST   | /api/register                 | public                               |
| POST   | /api/login                    | public                               |
| POST   | /api/logout                   | logged in                            |
| GET    | /api/me                       | logged in                            |
| GET    | /api/appointments             | logged in (filtered by role)         |
| POST   | /api/appointments             | patients only                        |
| PATCH  | /api/appointments/{id}/cancel | patient or physician on it, or admin |

## Running tests

    cd api
    php artisan test

## Roadmap

- Next.js + TypeScript front end
- Wellness goal tracking
- Dockerized API and deployment to the cloud

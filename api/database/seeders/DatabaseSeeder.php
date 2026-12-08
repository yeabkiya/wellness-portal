<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Fake local-development accounts only. All use the factory's default password: "password".
        // The factory sets "role" directly, which is why role doesn't need to be mass-assignable.
        User::factory()->create([
            'name'  => 'Admin User',
            'email' => 'admin@example.com',
            'role'  => User::ROLE_ADMIN,
        ]);

        User::factory()->create([
            'name'  => 'Dr. Sam Rivera',
            'email' => 'physician@example.com',
            'role'  => User::ROLE_PHYSICIAN,
        ]);

        User::factory()->create([
            'name'  => 'Pat Patient',
            'email' => 'patient@example.com',
            'role'  => User::ROLE_PATIENT,
        ]);
    }
}

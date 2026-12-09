<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Appointment;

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

        // A few fake appointments linking the demo patient and physician
        $patient = User::where('email', 'patient@example.com')->first();
        $physician = User::where('email', 'physician@example.com')->first();

        Appointment::factory()->count(3)->create([
            'patient_id'   => $patient->id,
            'physician_id' => $physician->id,
        ]);
    }
}

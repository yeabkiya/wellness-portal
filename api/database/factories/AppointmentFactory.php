<?php

namespace Database\Factories;

use App\Models\User;
use App\Models\appointment;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Appointment>
 */
class AppointmentFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'patient_id'   => User::factory(),
            'physician_id' => User::factory()->state(['role' => User::ROLE_PHYSICIAN]),
            'scheduled_at' => fake()->dateTimeBetween('+1 day', '+30 days'),
            'reason'       => fake()->sentence(3),
            'status'       => 'scheduled',
        ];
    }
}

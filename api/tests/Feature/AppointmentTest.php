<?php

namespace Tests\Feature;

use App\Models\Appointment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AppointmentTest extends TestCase
{
    use RefreshDatabase;

    // Small helpers so each test reads clearly
    private function physician(): User
    {
        return User::factory()->create(['role' => User::ROLE_PHYSICIAN]);
    }

    private function bookingPayload(User $physician, array $overrides = []): array
    {
        return array_merge([
            'physician_id' => $physician->id,
            'scheduled_at' => now()->addDays(3)->setTime(10, 0)->toDateTimeString(),
            'reason'       => 'Annual checkup',
        ], $overrides);
    }

    public function test_appointments_require_login(): void
    {
        $this->getJson('/api/appointments')->assertUnauthorized();
    }

    public function test_patient_can_book_an_appointment(): void
    {
        $patient = User::factory()->create();
        $doctor = $this->physician();
        Sanctum::actingAs($patient);

        $this->postJson('/api/appointments', $this->bookingPayload($doctor))
            ->assertCreated()
            ->assertJsonPath('status', 'scheduled');

        $this->assertDatabaseHas('appointments', [
            'patient_id'   => $patient->id,
            'physician_id' => $doctor->id,
        ]);
    }

    public function test_cannot_book_with_someone_who_is_not_a_physician(): void
    {
        $patient = User::factory()->create();
        $otherPatient = User::factory()->create();
        Sanctum::actingAs($patient);

        $this->postJson('/api/appointments', $this->bookingPayload($otherPatient))
            ->assertStatus(422);
    }

    public function test_cannot_book_in_the_past(): void
    {
        Sanctum::actingAs(User::factory()->create());

        $this->postJson('/api/appointments', $this->bookingPayload($this->physician(), [
            'scheduled_at' => now()->subDay()->toDateTimeString(),
        ]))->assertStatus(422);
    }

    public function test_physicians_cannot_book_appointments(): void
    {
        $doctor = $this->physician();
        Sanctum::actingAs($doctor);

        $this->postJson('/api/appointments', $this->bookingPayload($doctor))
            ->assertForbidden();
    }

    public function test_double_booking_the_same_slot_is_rejected(): void
    {
        $doctor = $this->physician();
        $payload = $this->bookingPayload($doctor);

        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/appointments', $payload)->assertCreated();

        // A second patient tries to take the exact same slot
        Sanctum::actingAs(User::factory()->create());
        $this->postJson('/api/appointments', $payload)->assertStatus(422);
    }

    public function test_patient_only_sees_their_own_appointments(): void
    {
        $patientA = User::factory()->create();
        $patientB = User::factory()->create();
        $doctor = $this->physician();

        Appointment::factory()->count(2)->create(['patient_id' => $patientA->id, 'physician_id' => $doctor->id]);
        Appointment::factory()->create(['patient_id' => $patientB->id, 'physician_id' => $doctor->id]);

        Sanctum::actingAs($patientA);

        // Patient A has 2 appointments; patient B's one must not appear
        $this->getJson('/api/appointments')->assertOk()->assertJsonCount(2);
    }

    public function test_physician_only_sees_their_own_schedule(): void
    {
        $doctorA = $this->physician();
        $doctorB = $this->physician();
        $patient = User::factory()->create();

        Appointment::factory()->create(['patient_id' => $patient->id, 'physician_id' => $doctorA->id]);
        Appointment::factory()->count(2)->create(['patient_id' => $patient->id, 'physician_id' => $doctorB->id]);

        Sanctum::actingAs($doctorA);

        $this->getJson('/api/appointments')->assertOk()->assertJsonCount(1);
    }

    public function test_patient_can_cancel_their_own_appointment(): void
    {
        $patient = User::factory()->create();
        $appointment = Appointment::factory()->create(['patient_id' => $patient->id]);
        Sanctum::actingAs($patient);

        $this->patchJson("/api/appointments/{$appointment->id}/cancel")
            ->assertOk()
            ->assertJsonPath('status', 'cancelled');
    }

    public function test_patient_cannot_cancel_someone_elses_appointment(): void
    {
        $owner = User::factory()->create();
        $stranger = User::factory()->create();
        $appointment = Appointment::factory()->create(['patient_id' => $owner->id]);
        Sanctum::actingAs($stranger);

        $this->patchJson("/api/appointments/{$appointment->id}/cancel")
            ->assertForbidden();

        // The appointment must be unchanged
        $this->assertDatabaseHas('appointments', ['id' => $appointment->id, 'status' => 'scheduled']);
    }

    public function test_physician_list_contains_only_physicians(): void
    {
        $doctor = $this->physician();
        User::factory()->create();   // a patient, who must not appear in the list
        Sanctum::actingAs(User::factory()->create());

        $this->getJson('/api/physicians')
            ->assertOk()
            ->assertJsonCount(1)
            ->assertJsonPath('0.id', $doctor->id);
    }

    public function test_physician_list_requires_login(): void
    {
        $this->getJson('/api/physicians')->assertUnauthorized();
    }
}

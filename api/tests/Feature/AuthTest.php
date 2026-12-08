<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AuthTest extends TestCase
{
    // Gives every test a fresh, empty database, so tests never affect each other.
    // Laravel runs tests on a temporary in-memory database, not your MySQL one.
    use RefreshDatabase;

    // A valid registration payload we reuse in several tests
    private function validPayload(array $overrides = []): array
    {
        return array_merge([
            'name' => 'Test Patient',
            'email' => 'patient@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ], $overrides);
    }

    public function test_user_can_register_and_gets_a_token(): void
    {
        $response = $this->postJson('/api/register', $this->validPayload());

        $response->assertCreated()
            ->assertJsonPath('user.role', 'patient')
            ->assertJsonStructure(['user', 'token']);

        // Confirm the user was really saved in the database
        $this->assertDatabaseHas('users', ['email' => 'patient@example.com']);
    }

    public function test_registration_ignores_a_role_sent_by_the_client(): void
    {
        // Someone tries to make themselves an admin while registering
        $response = $this->postJson('/api/register', $this->validPayload([
            'role' => 'admin',
        ]));

        // They should still end up as a normal patient
        $response->assertCreated()->assertJsonPath('user.role', 'patient');
    }

    public function test_registration_rejects_a_duplicate_email(): void
    {
        User::factory()->create(['email' => 'patient@example.com']);

        $this->postJson('/api/register', $this->validPayload())
            ->assertStatus(422);
    }

    public function test_user_can_log_in_with_correct_credentials(): void
    {
        User::factory()->create([
            'email' => 'patient@example.com',
            'password' => 'password123',
        ]);

        $this->postJson('/api/login', [
            'email' => 'patient@example.com',
            'password' => 'password123',
        ])->assertOk()->assertJsonStructure(['user', 'token']);
    }

    public function test_login_fails_with_a_wrong_password(): void
    {
        User::factory()->create(['email' => 'patient@example.com']);

        $this->postJson('/api/login', [
            'email' => 'patient@example.com',
            'password' => 'wrong-password',
        ])->assertStatus(401);
    }

    public function test_me_route_requires_a_token(): void
    {
        // No token sent, so the request must be rejected
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_me_route_returns_the_logged_in_user(): void
    {
        $user = User::factory()->create();

        // Pretends this user is logged in, with no real token needed
        Sanctum::actingAs($user);

        $this->getJson('/api/me')
            ->assertOk()
            ->assertJsonPath('email', $user->email);
    }
}

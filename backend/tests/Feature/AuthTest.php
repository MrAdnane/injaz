<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AuthTest extends TestCase
{
    use RefreshDatabase;

    public function test_register_returns_token_and_me_works(): void
    {
        $response = $this->postJson('/api/register', [
            'name' => 'Adnane',
            'email' => 'adnane@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ]);

        $response->assertCreated()
            ->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);

        $this->getJson('/api/me', ['Authorization' => 'Bearer '.$response->json('token')])
            ->assertOk()
            ->assertJsonPath('user.email', 'adnane@example.com');
    }

    public function test_login_wrong_password_returns_401(): void
    {
        User::factory()->create([
            'email' => 'adnane@example.com',
            'password' => bcrypt('password123'),
        ]);

        $this->postJson('/api/login', [
            'email' => 'adnane@example.com',
            'password' => 'wrong-password',
        ])->assertUnauthorized()->assertJsonStructure(['message']);
    }

    public function test_login_returns_token(): void
    {
        User::factory()->create([
            'email' => 'adnane@example.com',
            'password' => bcrypt('password123'),
        ]);

        $this->postJson('/api/login', [
            'email' => 'adnane@example.com',
            'password' => 'password123',
        ])->assertOk()->assertJsonStructure(['user' => ['id', 'name', 'email'], 'token']);
    }

    public function test_logout_revokes_token(): void
    {
        $user = User::factory()->create();
        $token = $user->createToken('injaz')->plainTextToken;

        $this->postJson('/api/logout', [], ['Authorization' => 'Bearer '.$token])
            ->assertOk();

        // Drop the guard's cached user so the next request re-authenticates.
        $this->app['auth']->forgetGuards();

        // The same token no longer works.
        $this->getJson('/api/me', ['Authorization' => 'Bearer '.$token])
            ->assertUnauthorized();
    }

    public function test_unauthenticated_me_returns_401(): void
    {
        $this->getJson('/api/me')->assertUnauthorized();
    }

    public function test_register_validation_returns_422(): void
    {
        $this->postJson('/api/register', [
            'name' => 'Adnane',
            'email' => 'not-an-email',
            'password' => 'short',
            'password_confirmation' => 'different',
        ])->assertUnprocessable()->assertJsonStructure(['message', 'errors']);
    }

    public function test_unauthenticated_me_without_accept_header_returns_401_not_500(): void
    {
        // Regression: without an Accept header the auth middleware used to
        // redirect to a non-existent web "login" route (500). API-only app
        // must always answer JSON 401.
        $response = $this->call('GET', '/api/me');

        $response->assertUnauthorized()->assertJsonPath('message', 'Unauthenticated.');
    }

    public function test_register_duplicate_email_returns_422(): void
    {
        User::factory()->create(['email' => 'adnane@example.com']);

        $this->postJson('/api/register', [
            'name' => 'Adnane',
            'email' => 'adnane@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
        ])->assertUnprocessable()->assertJsonPath('errors.email.0', 'The email has already been taken.');
    }
}

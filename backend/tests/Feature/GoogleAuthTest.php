<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Laravel\Socialite\Two\User as SocialiteUser;
use Mockery;
use Tests\TestCase;

class GoogleAuthTest extends TestCase
{
    use RefreshDatabase;

    private function fakeGoogleUser(string $email, string $name): void
    {
        $googleUser = (new SocialiteUser)->map([
            'id' => '1234567890',
            'name' => $name,
            'email' => $email,
            'avatar' => null,
        ]);

        $provider = Mockery::mock();
        $provider->shouldReceive('user')->andReturn($googleUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($provider);
    }

    public function test_callback_creates_a_client_and_logs_in(): void
    {
        $this->fakeGoogleUser('new.google@test.com', 'New Google User');

        $response = $this->get('/api/google/callback');

        $response->assertRedirect(config('app.frontend_url').'/');

        $user = User::where('email', 'new.google@test.com')->first();

        $this->assertNotNull($user);
        $this->assertSame('client', $user->role);
        $this->assertTrue($user->is_active);
        $this->assertNotNull($user->email_verified_at);
        $this->assertSame('New Google User', $user->name);
        $this->assertAuthenticatedAs($user);
    }

    public function test_callback_reuses_existing_user_and_verifies_email(): void
    {
        $existing = User::create([
            'name' => 'Existing',
            'email' => 'existing@test.com',
            'password' => 'password',
            'role' => 'receptionist',
            'is_active' => true,
        ]);

        $this->fakeGoogleUser('existing@test.com', 'Existing');

        $this->get('/api/google/callback')->assertRedirect(config('app.frontend_url').'/');

        $existing->refresh();

        $this->assertSame('receptionist', $existing->role);
        $this->assertNotNull($existing->email_verified_at);
        $this->assertSame(1, User::where('email', 'existing@test.com')->count());
        $this->assertAuthenticatedAs($existing);
    }

    public function test_callback_falls_back_to_stateless_when_state_is_missing(): void
    {
        $googleUser = (new SocialiteUser)->map([
            'id' => '1234567890',
            'name' => 'Stateless User',
            'email' => 'stateless@test.com',
            'avatar' => null,
        ]);

        $sessionProvider = Mockery::mock();
        $sessionProvider->shouldReceive('user')->once()->andThrow(new InvalidStateException);

        $statelessProvider = Mockery::mock();
        $statelessProvider->shouldReceive('stateless')->once()->andReturnSelf();
        $statelessProvider->shouldReceive('user')->once()->andReturn($googleUser);

        Socialite::shouldReceive('driver')->with('google')->andReturn($sessionProvider, $statelessProvider);

        $this->get('/api/google/callback')->assertRedirect(config('app.frontend_url').'/');

        $user = User::where('email', 'stateless@test.com')->first();

        $this->assertNotNull($user);
        $this->assertAuthenticatedAs($user);
    }

    public function test_callback_refuses_disabled_account(): void
    {
        $disabled = User::create([
            'name' => 'Disabled',
            'email' => 'disabled@test.com',
            'password' => 'password',
            'role' => 'client',
            'is_active' => false,
        ]);

        $this->fakeGoogleUser('disabled@test.com', 'Disabled');

        $this->get('/api/google/callback')->assertRedirect(config('app.frontend_url').'/login?google=disabled');

        $this->assertGuest();
        $this->assertFalse($disabled->fresh()->is_active);
    }
}

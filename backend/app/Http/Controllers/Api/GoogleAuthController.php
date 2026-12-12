<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Laravel\Socialite\Two\InvalidStateException;
use Symfony\Component\HttpFoundation\RedirectResponse;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        $frontend = rtrim(config('app.frontend_url'), '/');

        try {
            $googleUser = $this->googleUser();
        } catch (Throwable $e) {
            report($e);

            return redirect()->away($frontend.'/login?google=error');
        }

        $email = $googleUser->getEmail();

        if (! $email) {
            return redirect()->away($frontend.'/login?google=no_email');
        }

        $user = User::where('email', $email)->first();

        if ($user) {
            if (! $user->email_verified_at) {
                $user->forceFill(['email_verified_at' => now()])->save();
            }
        } else {
            $user = User::create([
                'name' => $googleUser->getName() ?: Str::before($email, '@'),
                'email' => $email,
                'password' => Hash::make(Str::random(32)),
                'role' => 'client',
                'is_active' => true,
                'email_verified_at' => now(),
            ]);
        }

        if (! $user->is_active) {
            return redirect()->away($frontend.'/login?google=disabled');
        }

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->away($frontend.'/');
    }

    private function googleUser(): \Laravel\Socialite\Contracts\User
    {
        try {
            return Socialite::driver('google')->user();
        } catch (InvalidStateException) {
            return Socialite::driver('google')->stateless()->user();
        }
    }
}

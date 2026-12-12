<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Mail\SendResetMail;
use App\Mail\verifyEmail;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Laravel\Sanctum\PersonalAccessToken;

class AuthController extends Controller
{
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required', 'string'],
            'remember' => ['nullable', 'in:on,off']
        ]);
        $remember = $request->filled('remember');

        $user = User::where('email', $data['email'])->first();

        if (! $user || ! Hash::check($data['password'], $user->password)) {
            throw ValidationException::withMessages([
                'email' => ['The provided credentials are incorrect.'],
            ]);
        }
        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => ['This account is disabled.'],
            ]);
        }
        if (! $user->email_verified_at) {
            $otp = (string) random_int(100000, 999999);
            $user->update(['otp' => Hash::make($otp)]);
            Mail::to($data['email'])->send(new verifyEmail($otp, $data['email']));
        }

        if ($request->hasSession()) {
            Auth::login($user, $remember);
            $request->session()->regenerate();
        }
        $token = $user->createToken('auth')->plainTextToken;

        return response()->json([
            'message' => 'Login successful',
            'user' => $user,
            'token' => $token,
            'needs_verification' => ! $user->email_verified_at,
        ]);
    }

    private const ROLES = ['admin', 'receptionist', 'client'];

    public function register(Request $request): JsonResponse
    {
        $otp = (string) random_int(100000, 999999);
        $data = $request->validate([
            'name' => ['required', 'string', 'max:60'],
            'email' => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
            'otp' => Hash::make($otp),
            'role' => 'client',
            'is_active' => true,
        ]);

        Mail::to($data['email'])->send(new verifyEmail($otp, $data['email']));

        return response()->json([
            'message' => 'We have sent you an email, go check it.',
            'user' => $user,
        ], 201);
    }

    public function logout(Request $request): JsonResponse
    {
        $token = $request->user()?->currentAccessToken();
        if ($token instanceof PersonalAccessToken) {
            $token->delete();
        }
        if ($request->hasSession()) {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();
        }

        return response()->json(['message' => 'Logout successful']);
    }

    public function ForgetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', 'exists:users,email'],
        ]);

        $token = Str::random(60);

        DB::table('password_reset_tokens')->updateOrInsert(
            ['email' => $data['email']],
            [
                'email' => $data['email'],
                'token' => Hash::make($token),
                'created_at' => now(),
            ],
        );

        Mail::to($data['email'])->send(new SendResetMail($token, $data['email']));

        return response()->json([
            'message' => 'We have sent you an email, go check it.',
        ]);
    }

    public function ResetPassword(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', 'exists:users,email'],
            'token' => ['required', 'string'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        $record = DB::table('password_reset_tokens')
            ->where('email', $data['email'])
            ->first();

        if (! $record || ! Hash::check($data['token'], $record->token)) {
            throw ValidationException::withMessages([
                'token' => ['This password reset token is invalid.'],
            ]);
        }

        if (now()->greaterThan(Carbon::parse($record->created_at)->addMinutes(60))) {
            DB::table('password_reset_tokens')->where('email', $data['email'])->delete();

            throw ValidationException::withMessages([
                'token' => ['This password reset token has expired.'],
            ]);
        }

        $user = User::where('email', $data['email'])->firstOrFail();

        $user->update([
            'password' => Hash::make($data['password']),
        ]);

        DB::table('password_reset_tokens')->where('email', $data['email'])->delete();
        $user->tokens()->delete();

        return response()->json([
            'message' => 'Password reset successfully.',
        ]);
    }

    public function verifyEmail(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email' => ['required', 'string', 'email', 'max:255', 'exists:users,email'],
            'otp' => ['required'],
        ]);

        $otp = is_array($data['otp']) ? implode('', $data['otp']) : (string) $data['otp'];

        if (! preg_match('/^\d{6}$/', $otp)) {
            throw ValidationException::withMessages([
                'otp' => ['The OTP must be exactly 6 digits.'],
            ]);
        }

        $user = User::where('email', $data['email'])->firstOrFail();

        if ($user->email_verified_at) {
            return response()->json([
                'message' => 'Email already verified.',
            ]);
        }

        if (! $user->otp || ! Hash::check($otp, $user->otp)) {
            throw ValidationException::withMessages([
                'otp' => ['This OTP is invalid.'],
            ]);
        }

        $user->update([
            'email_verified_at' => now(),
            'otp' => null,
        ]);

        return response()->json([
            'message' => 'Email verified successfully, you can login now.',
        ]);
    }

    public function user(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }
}

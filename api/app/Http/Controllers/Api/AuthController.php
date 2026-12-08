<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    // Creates a new account and returns a login token.
    public function register(Request $request): JsonResponse
    {
        // Check the incoming data. If anything is invalid, Laravel
        // automatically replies with an error and stops here.
        $data = $request->validate([
            'name'     => ['required', 'string', 'max:255'],
            'email'    => ['required', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'string', 'min:8', 'confirmed'],
        ]);

        // Build the user from the validated data only.
        // Laravel hashes the password automatically (the User model casts it).
        $user = new User($data);

        // Set the role explicitly in code. It is never taken from the request,
        // so nobody can sign up as an admin by sending "role": "admin".
        $user->role = User::ROLE_PATIENT;
        $user->save();

        // A token is the "key" the client sends with later requests to prove who it is.
        $token = $user->createToken('api')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token], 201);
    }

    // Checks email + password and returns a login token.
    public function login(Request $request): JsonResponse
    {
        $data = $request->validate([
            'email'    => ['required', 'email'],
            'password' => ['required', 'string'],
        ]);

        $user = User::where('email', $data['email'])->first();

        // Same vague message for "no such email" and "wrong password",
        // so attackers can't use the API to discover which emails have accounts.
        if (! $user || ! Hash::check($data['password'], $user->password)) {
            return response()->json(['message' => 'Invalid credentials.'], 401);
        }

        $token = $user->createToken('api')->plainTextToken;

        return response()->json(['user' => $user, 'token' => $token]);
    }

    // Deletes the token that made this request, which logs the user out.
    public function logout(Request $request): JsonResponse
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json(['message' => 'Logged out.']);
    }

    // Returns the currently logged-in user.
    public function me(Request $request): JsonResponse
    {
        return response()->json($request->user());
    }
}

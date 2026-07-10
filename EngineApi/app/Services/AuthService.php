<?php

namespace App\Services;

use App\Models\Role;
use Illuminate\Support\Facades\Hash;
use Tymon\JWTAuth\Facades\JWTAuth;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Patient;
use Illuminate\Validation\ValidationException;

class AuthService
{
    public function register(array $data): array
    {
        $user = User::create([
            'name' => $data['name'],
            'surname' => $data['surname'],
            'email' => $data['email'],
            'contact_number' => $data['contact_number'] ?? null,
            'personal_id'=>$data['personal_id'] ?? null,
            'password' => Hash::make($data['password']),
        ]);
        $role = Role::where('name', $data['role'])->firstOrFail();
        $user->roles()->attach($role->id);


        if ($data['role'] === 'doctor') {
            Doctor::create([
                'user_id' => $user->id,
                'speciality' => $data['speciality'],
                'department_id' => $data['department_id'],
                'license_number' => $data['license_number']
            ]);
        }
        if ($data['role'] === 'patient') {
            Patient::create([
                'user_id' => $user->id,
                'gender' => $data['gender'] ?? null,
                'address' => $data['address'] ?? null,
                'date_of_birth' => $data['date_of_birth'] ?? null,
            ]);
        }
        $token = JWTAuth::fromUser($user);
        return $this->tokenResponse($token);
    }

    public function login(string $email, string $password): array
    {
        $token = JWTAuth::attempt([
            'email' => $email,
            'password' => $password
        ]);
        if (!$token) {
            throw ValidationException::withMessages([
                'email' => ['ელ-ფოსტა ან პაროლი არასწორია.']
            ]);
        }
        return $this->tokenResponse($token);
    }

    public function refresh(): array
    {
        return $this->tokenResponse(JWTAuth::refresh());
    }

    public function logout(): void
    {
        JWTAuth::invalidate(JWTAuth::getToken());
    }

    private function tokenResponse(string $token): array
    {
        return [
            'access_token' => $token,
            'token_type' => 'bearer',
            'expires_in' => config('jwt.ttl') * 60
        ];
    }


}

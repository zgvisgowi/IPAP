<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Http\Requests\Auth\RegisterRequest;
use App\Services\AuthService;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Auth;


class AuthController extends Controller
{
    use ApiResponse;

    public function __construct(private AuthService $authService){}

    public function register(RegisterRequest $request):JsonResponse
    {
        $result=$this->authService->register($request->validated());
        return $this->created($result,'მომხმარებელი წარმატებით დარეგისტრირდა');
    }

    public function login(LoginRequest $request):JsonResponse
    {
        $result=$this->authService->login(
            $request->input('email'),
            $request->input('password')
        );
        return $this->success($result,'წარმატებით შესვლა');
    }
    public function me():JsonResponse
    {
        $user=Auth::user()->load('roles','doctor.department','patient');
        return $this->success($user);
    }
    public function refresh():JsonResponse
    {
        return $this->success($this->authService->refresh());
    }
    public function logout():JsonResponse
    {
        $this->authService->logout();
        return $this->success(null,'გამოსვლა წარმატებულია');
    }
    //
}

<?php

namespace App\Http\Controllers;

#use Dotenv\Validator;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\Validator;

class AuthController extends Controller
{
    public function register(Request $request):JsonResponse
    {
        $validated=Validator::make([
            'email',
            'firstName',
            'DateOfBird',
            'gender',
            'contactNumber',
            'password'
        ]);
        return response()->json([$request,$validated]);
    }
    //
}

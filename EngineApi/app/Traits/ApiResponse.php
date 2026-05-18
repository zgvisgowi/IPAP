<?php

namespace App\Traits;


use Illuminate\Http\JsonResponse;
trait ApiResponse
{
    protected function success(mixed $data=null ,string $message="OK",int $status=200):JsonResponse
    {
        return response()->json([
            'success'=>true,
            'message'=>$message,
            'data'=>$data,
        ],$status);

    }
    protected function created(mixed $data,string $message="შექმნილია"):JsonResponse
    {
        return $this->success($data,$message,201);
    }
    protected function error(string $message,int $status=400,mixed $errors=null):JsonResponse
    {
        return response()->json([
            'success'=>false,
            'message'=>$message,
            'errors'=>$errors,
        ],$status);
    }
    public function unauthorized(string $message='არაავტორიზებული'):JsonResponse
    {
        return $this->error($message,401);
    }
    public function forbidden(string $message='წვდომა აკრძალულია'):JsonResponse
    {
        return $this->error($message,403);
    }
    public function notFound(string $message='ჩანაწერი ვერ მოიძებნა'):JsonResponse
    {
        return $this->error($message,404);
    }
}

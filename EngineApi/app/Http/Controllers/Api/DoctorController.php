<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Doctor;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;


class DoctorController extends Controller
{
    use ApiResponse;


    public function index(Request $request):JsonResponse
    {
        $doctors=Doctor::with(['user','department'])
            ->when(
                $request->department_id,
                fn($q)=>$q->where('department_id',$request->department_id)
            )
            ->when(
                $request->speciality,
                fn($q)=>$q->where('speciality','like',"%{$request->speciality}%")
            )->get();
        return $this->success($doctors);
    }
    public function show(int $id):JsonResponse
    {
        $doctor=Doctor::with(['user','department'])->findOrfail($id);
        return $this->success($doctor);
    }
    public function update(Request $request,int $id):JsonResponse
    {
        $doctor=Doctor::findOrFail($id);
        $user=$request->user();
        if(! $user->isAdmin() && $user->doctor?->id !==$id){
            return $this->forbidden();
        }
        $request->validate([
            'speciality'=>'sometimes|string|max:150',
            'department_id'=>'sometimes|integer|exists:department_id',
        ]);
        $doctor->update($request->only('speciality','department_id'));
        return $this->success($doctor->fresh(['user','departmnet']),'განახლდა');
    }

    public function appointments(Request $request,int $id):JsonResponse
    {
        $doctor=Doctor::findOrFail($id);

        $user=$request->user();
        if(! $user->isAdmin() && $user->doctor?->id !==$id){
            return $this->forbidden();
        }
        $appointments=$doctor->appointments()
            ->with(['patient.user'])
            ->when(
                $request->status,
                fn($q)=>$q->where('status',$request->status)
            )
            ->orderBy('appointment_data_time')
            ->get();
        return $this->success($appointments);
    }

    //
}

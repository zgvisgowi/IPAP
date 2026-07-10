<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Patient;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class PatientController extends Controller
{
    use ApiResponse;

    public function index(Request $request):JsonResponse
    {
        $user=$request->user();

        if ( !$user?->isAdmin() && !$user->isDoctor()){
            return $this->forbidden();
        }
        $patients=Patient::with('user')
            ->when(
                $request->search,
                fn($q)=>$q->whereHas('user',fn($u)=>
                    $u->where('name','like',"%{$request->search}%"))
                        ->orWhere('surname','like',"%{$request->search}%")
                        ->orWhere('email','like',"%{$request->search}%")
                        ->orWhere('personal_id','like',"%{$request->search}%")
            )
            ->get();
        return $this->success($patients);
    }

    public function show(Request $request,int $id):JsonResponse
    {
        $user=$request->user();
        $patient=Patient::with(['user','medicalRecords.doctor.user','medicalReports'])->findOrFail($id);

        if (!$user->isAdmin() && ! $user->isDoctor() && $user->patient?->id !== $id){
            return $this->forbidden();
        }
        return $this->success($patient);
    }
    public function update(Request $request,int $id):JsonResponse
    {
        $user=$request->user();
        $patient=Patient::findOrFail($id);
        if (! $user->isAdmin() && $user->patient?->id !== $id){
            return $this->forbidden();
        }
        $request->validate([
            'gender'=>'nullable|in:male,female,other',
            'address'=>'nullable|string|max:255',
            'date_of_birth'=>'nullable|date|before|today',
            //user info
            'name'=>'sometimes|string|max:100',
            'surname'=>'sometimes|string|max:100',
            'contact_number'=>'nullable|string|max:20'
        ]);
        $patient->update($request->only('gender','address','date_of_birth'));

        $patient->user->update($request->only('name','surname','contact_number'));

        return $this->success($patient->fresh('user'),'პროფილი განახლდა');

    }
    public function appointments(Request $request,int $id):JsonResponse
    {
        $user=$request->user();
        $patient=Patient::findOrFail($id);

        if( ! $user->isAdmin() && ! $user->isDoctor() && $user->patient?->id !==$id){
            return $this->forbidden();
        }
        $appointments=$patient->appointments()
            ->with(['doctor.user','doctor.department','treatments'])
            ->when(
                $request->status,
                fn($q)=> $q->where('status',$request->status)
            )
            ->orderBydesc('appointment_date_time')
            ->get();

        return $this->success($appointments);
    }
    //
}

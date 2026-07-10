<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalRecord;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MedicalRecordController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {

        $user= $request->user();
        $query=MedicalRecord::with(['patient.user','doctor.user']);
        if ($user->isDoctor()){
            $query->where('doctor_id',$user->doctor->id);
        }elseif( $user->isPatient()){
            $query->where('patient_id',$user->patient->id);
        }

        return $this->success($query->orderByDesc('record_date')->get());
    }

    public function store(Request $request):JsonResponse
    {
        if (! $request->user()->isDoctor()){
            return $this->forbidden('მხოლოდ ექიმებისთვის');
        }
        $request->validate([
           'patient_id'=>'required|integer|exists:patients,id',
           'record_date'=>'required|date',
           'record_details'=>'required|string',
        ]);
        $record=MedicalRecord::create([
            'patient_id'=>$request->patient_id,
            'doctor_id'=>$request->user()->doctor->id,
            'record_date'=>$request->record_date,
            'record_details'=>$request->record_details,
        ]);

        return $this->created(
            $record->load('patient.user','doctor.user'),
            'სამედიცინო ჩანაწერი დაემატა');
    }


    public function show(Request $request,int $id):JsonResponse
    {
        $record=MedicalRecord::with(['patient.user','doctor.user'])->findOrFail($id);
        $user=$request->user();

        if(
            ! $user->isAdmin() &&
            $user->doctor?->id !==$record->doctor_id &&
            $user->patient?->id !== $record->patient_id
        ){
            return $this->forbidden();
        }

        return $this->success($record);
    }
    public function update(Request $request, int $id):JsonResponse
    {
        $record=MedicalRecord::findOrFail($id);
        $user=$request->user();

        if (! $user->isAdmin() && $user->doctor?->id !== $record->doctor_id) {
            return $this->forbidden('მხოლოდ ჩანაწერის ავფორს შეუძლია რეფაქტირება');
        }
        $request->validate([
            'record_date'=>'sometimes|date',
            'record_details'=>'sometimes|string'
        ]);
        $record->update($request->only('record_date','record_details'));
        return $this->success($record->fresh(['record_date','record_details']),'ჩანაწერი განახლდა');
    }

    public function destroy(Request $request,int $id):JsonResponse
    {
        if (!$request->user()->isAdmin()){
            return $this->forbidden();
        }
        MedicalRecord::findOrFail($id)->delete();
        return $this->success(null,'ჩანაწერი წაიშალა');
    }
    //
}

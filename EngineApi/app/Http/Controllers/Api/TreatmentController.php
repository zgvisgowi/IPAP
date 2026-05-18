<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Treatment;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class TreatmentController extends Controller
{
    use ApiResponse;
    public function index(Request $request, int $appointmentId): JsonResponse
    {
        $treatments=Treatment::with('appointment')
            ->where('appointment_id',$appointmentId)
            ->get();

        return $this->success($treatments);
    }
    public function store(Request $request):JsonResponse
    {
        if(! $request->user()->isDoctor()){
            return $this->forbidden('მხოლოდ ექიმებისთვის');
        }
        $request->validate([

        ]);

        $treatment=Treatment::create($request->only([
            'appointment_id',
            'treatment_date',
            'treatment_description',
            'treatment_cost',
        ]));

        return $this->created(
            $treatment->load('appointment'),
            'მკურნალობა დაემატე'
        );
    }
    public function show(int $id):JsonResponse
    {
        $treatment=Treatment::with('appointment')->findOrFail($id);
        return $this->success($treatment);
    }
    public function update(Request $request,int $id):JsonResponse
    {
        if (! $request->user()->isDoctor() && ! $request->user()->isAdmin()){
            return $this->forbidden('მხოლოდ ექიმებისთვის');
        }
        $request->validate([
            'treatment_date'=>'sometimes|dare',
            'treatment_description'=>'sometimes|string',
            'treatment_cost'=>'sometimes|numeric|min:0'
        ]);
        $treatment=Treatment::findOrFail($id);
        $treatment->update($request->only([
            'treatment_date',
            'treatment_description',
            'treatment_cost',
        ]));

        return $this->success($treatment->fresh(),'მკურნალობა განახლდა');
    }
    public function destroy(Request $request,int $id):JsonResponse
    {
        if(!$request->user()->isAdmin()){
            return $this->forbidden();
        }

        Treatment::findOrFail($id)->delete();

        return $this->success(null,'მკურნალობა წაიშალა');
    }
    //
}

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;



class AppointmentController extends Controller
{
    use ApiResponse;

    public function doctorAppointments(Request $request):JsonResponse
    {
        $doctor = $request->user()?->doctor;

        if (!$doctor) {
            return $this->forbidden('მხოლოდ ექიმებისთვის');
        }
        $appointments = Appointment::with(['patient.user', 'treatments'])
            ->where('doctor_id', $doctor->id)
            ->when(
                $request->status,
                fn($q) => $q->where('status', $request->status)
            )
            ->when(
                $request->date,
                fn($q) => $q->whereDate('appointment_date_time', $request->date)
            )
            ->orderBy('appointment_date_time')
            ->get();
        return $this->success($appointments);
    }

    public function patientAppointments(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return $this->forbidden('მხოლოდ პაციენტებისთვის');
        }
        $appointments = Appointment::with(['doctor.user', 'doctor.department', 'treatments'])
            ->where('patient_id', $patient->id)
            ->when(
                $request->status,
                fn($q) => $q->where('status', $request->status)
            )
            ->orderByDesc('appointment_date_time')
            ->get();

        return $this->success($appointments);
    }

    public function store(Request $request): JsonResponse
    {
        $patient = $request->user()->patient;
        if (!$patient) {
            return $this->forbidden('მხოლოდ პაციენტებისთვის');
        }
        $request->validate([
            'doctor_id' => 'required|integer|exists:doctors,id',
            'appointment_date_time' => 'required|date|after:now',
        ]);

        $appointment = Appointment::create([
            'patient_id' => $patient->id,
            'doctor_id' => $request->doctor_id,
            'appointment_date_time' => $request->appointment_date_time,
            'status' => 'pending'
        ]);
        return $this->created(
            $appointment->load('doctor.user', 'doctor.department'), 'ვიზიტი დაჯავშნილია'
        );

    }

    public function show(Request $request, int $id): JsonResponse
    {
        $appointment=Appointment::with([
            'patient.user',
            'doctor.user',
            'doctor.department',
            'treatments'
        ])->findOrFail($id);
        $user=$request->user();
        if (
            ! $user->isAdmin() &&
            $user->doctor?->id!==$appointment->patient_id &&
            $user->patient?->id!==$appointment->patient_id
        ){
            return $this->forbidden();
        }
        return $this->success($appointment);
    }
    public function updateStatus(Request $request,int $id):JsonResponse
    {
        $request->validate([
            'status'=>'required|in:pending,confirmed,completed,cancelled',
        ]);
        $appointment=Appointment::findOrFail($id);
        $appointment->update(['status'=>$request->status]);
        return $this->success(
            $appointment->fresh(['patient.user','doctor.user']),
            'სტატუსი განახლდა'
        );
    }
    public function cancel(Request $request,int $id):JsonResponse
    {
        $appointment=Appointment::findOrFail($id);
        $patient=$request->user()->patient;

        if (!$patient || $appointment->patient_id !== $patient->id){
            return $this->error('მხოლოდ საკუთარი ვიზიტის გაუქმება შეიძლება');
        }
        if ($appointment->status==='completed'){
            return $this->error('დასრულებული ვიზიტის გაუქმება შეუძლებელია',409);
        }

        $appointment->update(['status'=>'cancelled']);
        return $this->success(null,'ვიზიტი გაუქმდა');
    }
    //
}

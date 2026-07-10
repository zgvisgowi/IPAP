<?php

use App\Http\Controllers\api\AuthController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DepartmentController;
use App\Http\Controllers\Api\DoctorController;
use App\Http\Controllers\Api\PatientController;
use App\Http\Controllers\Api\AppointmentController;
use App\Http\Controllers\Api\TreatmentController;
use App\Http\Controllers\Api\MedicalRecordController;
use App\Http\Controllers\Api\MedicalReportController;





Route::prefix('v1')->group(function () {

    // ── Public ──────────────────────────────────────
    Route::prefix('auth')->group(function () {
        Route::post('register', [AuthController::class, 'register']);
        Route::post('login', [AuthController::class, 'login']);

    });
    Route::get('doctors', [DoctorController::class, 'index']);
    // ── Authenticated ────────────────────────────────
    Route::middleware('auth:api')->prefix('auth')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('refresh', [AuthController::class, 'refresh']);
        Route::post('logout', [AuthController::class, 'logout']);

        Route::get('doctors/{id}', [DoctorController::class, 'show']);
        Route::put('doctors/{id}', [DoctorController::class, 'update']);
        Route::get('doctors/{id}/appointments', [DoctorController::class, 'appointments']);
    });
    Route::get('departments', [DepartmentController::class, 'index']);
    Route::get('departments/{id}', [DepartmentController::class, 'show']);


    Route::middleware('role:admin')->group(function () {
        Route::post('departments', [DepartmentController::class, 'store']);
        Route::put('departments/{id}', [DepartmentController::class, 'update']);
        Route::delete('departments/{id}', [DepartmentController::class, 'destroy']);

    });

    Route::get('patients',[PatientController::class,'index']);
    Route::get('patients/{id}',[PatientController::class,'show']);
    Route::put('patients/{id}',[PatientController::class,'update']);
    Route::get('patients/{id}/appointments',[PatientController::class,'appointments']);
    Route::get('appointments/doctor',[AppointmentController::class,'doctorAppointments']);
    Route::get('appointments/patient',[AppointmentController::class,'patientAppointments']);
    Route::get('appointments/{id}',[AppointmentController::class,'show']);
    Route::post('appointments',[AppointmentController::class,'store']);
    Route::patch('appointments/{id}/status',[AppointmentController::class,'updateStatus'])
        ->middleware('role:doctor,admin');
    Route::patch('appointments/{id}/cancel',[AppointmentController::class,'cancel']);
    Route::get('appointments/{appointmentID}/treatments',[TreatmentController::class,'show']);
    Route::get('treatments/{id}',[TreatmentController::class,'show']);
    Route::post('treatments',[TreatmentController::class,'store'])->middleware('role:doctor,admin');
    Route::put('treatments/{id}',[TreatmentController::class,'update'])->middleware('role:doctor,admin');
    Route::delete('treatments/{id}',[TreatmentController::class,'destroy'])->middleware('role:admin');


    Route::get('medical-records',[MedicalRecordController::class,'index']);
    Route::post('medical-records',[MedicalRecordController::class,'store'])->middleware('role:doctor');
    Route::get('medical-records/{id}',[MedicalRecordController::class,'show']);
    Route::put('medical-records/{id}',[MedicalRecordController::class,'update'])->middleware('role:doctor,admin');
    Route::delete('medical-records/{id}',[MedicalRecordController::class,'destroy'])->middleware('role:admin');

    // ── Medical Reports ───────────────────────────────
Route::get('medical-reports',               [MedicalReportController::class, 'index']);
Route::post('medical-reports',              [MedicalReportController::class, 'store'])->middleware('role:doctor,admin');
Route::get('medical-reports/{id}',          [MedicalReportController::class, 'show']);
Route::get('medical-reports/{id}/download', [MedicalReportController::class, 'download']);
Route::delete('medical-reports/{id}',       [MedicalReportController::class, 'destroy'])->middleware('role:admin');

});

<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MedicalReport;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;


class MedicalReportController extends Controller
{
    use ApiResponse;

    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = MedicalReport::with('patient.user');

        if ($user->isPatient()) {
            $query->where('patient_id', $user->patient->id);
        } elseif ($user->isDoctor()) {
            if ($request->patient_id) {
                $query->where('patient_id', $request->patient_id);
            }
        }
        return $this->success($query->latest()->get());
    }

    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'patient_id' => "required|integer|exists:patients,id",
            'file' => 'required|file|max:20480|mimes:pdf,jpg,jpeg,png,docx'
        ]);
        $file = $request->file('file');
        $path = $file->store('medical-reports', 'local');
        $fileType = $file->getClientOriginalExtension();
        $report = MedicalReport::create([
            'patient_id' => $request->patient_id,
            'file_location' => $path,
            'file_type' => $fileType
        ]);
        return $this->created(
            $report->load('patient.user'),
            'ანგარიში ატვირთულია'
        );
    }

    public function show(Request $request, int $id): JsonResponse
    {
        $user = $request->user();
        $report = MedicalReport::with('patient.user')->findOrFail($id);
        if (
            !$user->isAdmin() &&
            !$user->isDoctor() &&
            $user->patient?->id !== $report->patient_id
        ) {
            return $this->forbidden();
        }

        return $this->success($report);
    }

    public function download(Request $request, int $id)
    {
        $report = MedicalReport::findOrFail($id);
        $user = $request->user();

        if (
            !$user->isAdmin() &&
            !$user->isDoctor() &&
            $user->patient?->id !== $report->patient_id
        ) {
            abort(403);
        }
        if (!Storage::disk('local')->exists($report->file_location)) {
            return $this->notFound('ფაილი ვერ მოიძებნა');
        }

        return Storage::disk('local')->download($report->file_location);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        if (!$request->user()->isAdmin()) {
            return $this->forbidden();
        }

        $report = MedicalReport::findOrFail($id);
        Storage::disk('local')->delete($report->file_location);
        $report->delete();

        return $this->success(null, 'ანგარიში წაიშალა');
    }
}

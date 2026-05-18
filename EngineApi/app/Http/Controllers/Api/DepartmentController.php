<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Department;
use App\Traits\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DepartmentController extends Controller
{
    use ApiResponse;

    public function index():JsonResponse
    {
        $departments=Department::withCount('doctors')->get();
        return $this->success($departments);
    }

    public function show(int $id):JsonResponse
    {
        $department=Department::withCount('doctors')->findOrFail($id);
        return $this->success($department);
    }
    public function store(Request $request):JsonResponse
    {
        $request->validate([
            'name'=>'required|string|unique:departments,name',
        ]);
        $department=Department::create($request->only('name'));
        return $this->created($department);
    }


    public function update(Request $request,int $id):JsonResponse
    {
        $request->validate([
            'name'=>'required|string|unique:departments,name'
        ]);
        $department=Department::findOrFail($id);
        $department->update($request->only('name'));
        return $this->success($department,'განახლდა');
    }
    public function destroy(int $id):JsonResponse
    {
        $department=Department::findOrFail($id);
        if ($department->doctors()->exists()){
            return $this->error('დეპარტამენტს ჰყავს ექიმები, ვერ წაიშლება.', 409);

        }
        $department->delete();
        return $this->success(null,'წაიშალა');
    }
    //
}

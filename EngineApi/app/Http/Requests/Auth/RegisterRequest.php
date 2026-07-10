<?php

namespace App\Http\Requests\Auth;

use Illuminate\Contracts\Validation\ValidationRule;
use Illuminate\Foundation\Http\FormRequest;

class RegisterRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true;
    }

    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'name' => 'required|string|max:100',
            'surname' => 'required|string|max:100',
            'email' => 'required|email|unique:users,email',
            'password' => 'required|string|min:8|confirmed',
            'contact_number' => 'nullable|string|max:20',
            'role' => 'required|in:doctor,patient,admin',

            //doctor-specific
            'speciality' => 'required_if:role,doctor|string|max:150',
            'department_id' => 'required_if:role,doctor|integer|exists:departments,id',
            'license_number' => 'required_if:role,doctor|string|unique:doctors,license_number',

            //patient-specific
            'gender' => 'nullable|in:male,female,other',
            'address' => 'nullable|string|max:255',
            'date_of_birth' => 'nullable|date|before:today',
        ];
    }

    public function messages(): array
    {
        return [
            'email.unique' => 'ეს ელ-ფოსტა უკვე გამოყენებულია.',
            'password.confirmed' => 'პაროლები არ ემთხვევა.',
            'role.in' => 'როლი უნდა იყოს: doctor, patient ან admin.',
            'license_number.unique' => 'ეს სალიცენზიო ნომერი უკვე რეგისტრირებულია.',
            'personal_id'=>'nullable|string|max:20|unique:users,personal_id',
        ];
    }
}

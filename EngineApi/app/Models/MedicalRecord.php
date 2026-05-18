<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MedicalRecord extends Model
{
    public $timestamps = false;
    protected $fillable = ['record_date','record_details','patient_id','doctor_id'];
    protected $casts    = ['record_date' => 'date'];

    public function patient() { return $this->belongsTo(Patient::class); }
    public function doctor()  { return $this->belongsTo(Doctor::class); }
}


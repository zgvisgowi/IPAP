<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MedicalReport extends Model
{
    protected $fillable = ['patient_id','file_location','file_type'];

    public function patient() { return $this->belongsTo(Patient::class); }
}

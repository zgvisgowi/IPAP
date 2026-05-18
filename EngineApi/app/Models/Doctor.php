<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Doctor extends Model
{
    public $timestamps=false;
    protected $fillable=['user_id','speciality','department_id','license_number'];

    public function user(){
        return $this->belongsTo(User::class);
    }
    public function appointments(){
        return $this->hasMany(Appointment::class);
    }
    public function department(){
        return $this->belongsTo(Department::class);
    }
    public function medicalRecords(){
        return $this->hasMany(MedicalRecord::class);
    }
    //
}

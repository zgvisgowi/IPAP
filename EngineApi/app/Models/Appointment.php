<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    public $timestamps=false;

    const STATUS_PENDING='pending';
    const STATUS_CONFIRMED='confirmed';
    const STATUS_COMPLETED='completed';
    const STATUS_CANCELLED='cancelled';


    protected $fillable=['appointment_date_time','patient_id','doctor_id','status'];

    protected $casts=['appointment_date_time'=>'datetime'];

    public function patient(){
        return $this->belongsTo(Patient::class);
    }
    public function doctor(){
        return $this->belongsTo(Doctor::class);
    }
    public function treatments(){
        return $this->hasMany(Treatment::class);
    }

    //
}

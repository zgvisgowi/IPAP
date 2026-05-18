<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Treatment extends Model
{
    public $timestamps = false;
    protected $fillable = ['treatment_date','treatment_description','treatment_cost','appointment_id'];
    protected $casts    = ['treatment_date' => 'date', 'treatment_cost' => 'decimal:2'];

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }
}

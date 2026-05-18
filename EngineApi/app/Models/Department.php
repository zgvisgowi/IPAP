<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Department extends Model
{
    public $timestamps=false;
    protected $fillable=['name'];

    public function doctors()
    {
        return $this->hasMany(Doctor::class);
    }
    //
}

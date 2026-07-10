<?php

namespace App\Models;

// use Illuminate\Contracts\Auth\MustVerifyEmail;
use Database\Factories\UserFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;
use Tymon\JWTAuth\Contracts\JWTSubject;

class User extends Authenticatable implements JWTSubject
{
    /** @use HasFactory<UserFactory> */
    use HasFactory, Notifiable, SoftDeletes;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'name',
        'surname',
        'personal_id',
        'email',
        'password',
        'contact_number',
    ];

    /**
     * The attributes that should be hidden for serialization.
     *
     * @var list<string>
     */
    protected $hidden = [
        'password'
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */

    public function getJWTIdentifier():mixed
    {
        return $this->getKey();
        // TODO: Implement getJWTIdentifier() method.
    }
    public function getJWTCustomClaims():array
    {
        return [
            'roles'=>$this->roles->pluck('name')
        ];
        // TODO: Implement getJWTCustomClaims() method.
    }
    public function roles(){
        return $this->belongsToMany(Role::class,'user_role_access','user_id','role_id');
    }
    public function isDoctor():bool{return $this->hasRole('doctor');}
    public function isPatient():bool{return $this->hasRole('patient');}
    public function isAdmin():bool{return $this->hasRole('admin');}
    public function doctor()
    {
        return $this->hasOne(Doctor::class);
    }

    public function patient()
    {
        return $this->hasOne(Patient::class);
    }
    public function hasRole(string $role):bool
    {
        return $this->roles->contains('name',$role);
    }
}

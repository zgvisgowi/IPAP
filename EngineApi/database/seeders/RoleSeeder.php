<?php

namespace Database\Seeders;


use App\Models\Role;
use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class RoleSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        foreach (['admin','doctor','patient'] as $name){
            Role::firstOrCreate(['name'=>$name]);
        }
        $admin =User::firstOrCreate(
            ['email'=>'admin@hospital.ge'],
            [
                'name'=>'Admin',
                'surname'=>'User',
                'password'=>Hash::make('Admin@1234')
            ]
        );
        $adminRole=Role::where('name','admin')->first();
        $admin->roles()->syncWithoutDetaching([$adminRole->id]);

        $this->command->info('✅ Roles და Admin user შეიქმნა.');
        //
    }
}

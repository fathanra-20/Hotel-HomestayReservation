<?php

namespace App\Providers;

use App\Services\PaymentGateway;
use App\Services\SimulatedGateway;
use App\Services\MidtransGateway;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        $this->app->bind(PaymentGateway::class, function () {
            $driver = config('services.payment.driver', 'simulated');

            return match (strtolower($driver)) {
                'midtrans' => new MidtransGateway(),
                'simulated' => new SimulatedGateway(),
                default => throw new \InvalidArgumentException('Unsupported payment gateway driver.'),
            };
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        if ($this->app->isProduction()) {
            DB::prohibitDestructiveCommands();
        }
    }
}

<?php

namespace App\Providers;

use App\Services\PaymentGateway;
use App\Services\SimulatedGateway;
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

            return match ($driver) {
                'simulated' => new SimulatedGateway(),
                default => new SimulatedGateway(),
            };
        });
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        //
    }
}

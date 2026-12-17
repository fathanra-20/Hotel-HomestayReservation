<?php

use Illuminate\Contracts\Console\Kernel as ConsoleKernel;
use Illuminate\Contracts\Http\Kernel as HttpKernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

$basePath = dirname(__DIR__, 2);
require $basePath.'/vendor/autoload.php';

$app = require $basePath.'/bootstrap/app.php';
$app->make(ConsoleKernel::class)->bootstrap();
$kernel = $app->make(HttpKernel::class);
$readyPath = $argv[1] ?? '';
$releasePath = $argv[2] ?? '';

try {
    DB::connection()->getPdo();
    file_put_contents($readyPath, 'ready');

    $deadline = microtime(true) + 15;
    while (! file_exists($releasePath)) {
        if (microtime(true) >= $deadline) {
            throw new RuntimeException('Request barrier timed out.');
        }
        usleep(10000);
    }

    $payload = json_decode(getenv('BOOKING_TEST_PAYLOAD') ?: '{}', true, flags: JSON_THROW_ON_ERROR);
    $request = Request::create(
        '/api/payments/midtrans/notification',
        'POST',
        [],
        [],
        [],
        [
            'HTTP_ACCEPT' => 'application/json',
            'CONTENT_TYPE' => 'application/json',
        ],
        json_encode($payload, JSON_THROW_ON_ERROR),
    );
    $response = $kernel->handle($request);

    echo json_encode(['status' => $response->getStatusCode()], JSON_THROW_ON_ERROR);
    $kernel->terminate($request, $response);
} catch (Throwable $exception) {
    fwrite(STDERR, $exception::class.': '.$exception->getMessage());
    exit(1);
}

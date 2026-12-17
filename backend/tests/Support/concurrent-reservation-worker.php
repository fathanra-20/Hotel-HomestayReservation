<?php

use Illuminate\Contracts\Http\Kernel;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

$basePath = dirname(__DIR__, 2);
require $basePath.'/vendor/autoload.php';

$app = require $basePath.'/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
$kernel = $app->make(Kernel::class);
$readyPath = $argv[1] ?? '';
$releasePath = $argv[2] ?? '';

try {
    // Open the process-local connection before the parent releases the request barrier.
    DB::connection()->getPdo();
    file_put_contents($readyPath, 'ready');

    $deadline = microtime(true) + 15;
    while (! file_exists($releasePath)) {
        if (microtime(true) >= $deadline) {
            throw new RuntimeException('Request barrier timed out.');
        }

        usleep(10000);
    }

    $token = getenv('BOOKING_TEST_TOKEN') ?: '';
    $payload = json_decode(getenv('BOOKING_TEST_PAYLOAD') ?: '{}', true, flags: JSON_THROW_ON_ERROR);
    $request = Request::create(
        '/api/reservations',
        'POST',
        [],
        [],
        [],
        [
            'HTTP_ACCEPT' => 'application/json',
            'CONTENT_TYPE' => 'application/json',
            'HTTP_AUTHORIZATION' => 'Bearer '.$token,
        ],
        json_encode($payload, JSON_THROW_ON_ERROR),
    );

    $response = $kernel->handle($request);
    $result = [
        'status' => $response->getStatusCode(),
        'body' => json_decode($response->getContent(), true),
    ];

    echo json_encode($result, JSON_THROW_ON_ERROR);
    $kernel->terminate($request, $response);
} catch (Throwable $exception) {
    fwrite(STDERR, $exception::class.': '.$exception->getMessage());
    exit(1);
}

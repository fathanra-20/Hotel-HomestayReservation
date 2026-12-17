<?php

namespace Tests\Feature;

use App\Models\Reservation;
use App\Models\Room;
use App\Models\RoomType;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Symfony\Component\Process\Process;
use Tests\TestCase as ApplicationTestCase;

class ReservationDoubleBookingTest extends ApplicationTestCase
{
    private const TEST_DATABASE = 'hotel_homestay_testing';

    private const INSERT_DELAY_TRIGGER = 'booking_test_reservation_insert_delay';

    private RoomType $roomType;

    private string $checkIn;

    private string $checkOut;

    protected function setUp(): void
    {
        parent::setUp();

        $connection = DB::connection();
        if (! in_array($connection->getDriverName(), ['mysql', 'mariadb'], true)) {
            $this->markTestSkipped('Reservation concurrency tests require MariaDB/MySQL; SQLite does not provide InnoDB row locks.');
        }

        if ($connection->getDatabaseName() !== self::TEST_DATABASE) {
            $this->markTestSkipped('Tests may only migrate the explicitly named hotel_homestay_testing database.');
        }

        $version = (string) DB::selectOne('SELECT VERSION() AS version')->version;
        if (! str_contains(strtolower($version), 'mariadb')) {
            $this->markTestSkipped('Reservation concurrency tests require MariaDB with InnoDB.');
        }

        // This is intentionally destructive only to the explicitly isolated test database above.
        Artisan::call('migrate:fresh', ['--force' => true]);

        $engines = DB::table('information_schema.tables')
            ->where('table_schema', self::TEST_DATABASE)
            ->whereIn('table_name', ['room_types', 'rooms', 'reservations'])
            ->pluck('engine', 'table_name');

        foreach (['room_types', 'rooms', 'reservations'] as $table) {
            $this->assertSame('INNODB', strtoupper((string) $engines->get($table)), "{$table} must use InnoDB for row-level locking.");
        }

        $this->roomType = RoomType::create([
            'name' => 'Concurrency Test '.Str::upper(Str::random(8)),
            'price' => 100000,
            'capacity' => 4,
        ]);

        $this->checkIn = Carbon::today()->addDays(30)->toDateString();
        $this->checkOut = Carbon::today()->addDays(32)->toDateString();
    }

    public function test_overlapping_reservation_for_the_same_room_is_rejected(): void
    {
        $room = $this->makeRoom();
        $this->makeReservation($room, $this->makeUser(), $this->checkIn, $this->checkOut);

        $response = $this->book($this->makeUser(), ['room_id' => $room->room_id]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors('room_id');
        $this->assertSame(1, Reservation::count());
    }

    public function test_checkout_day_can_be_the_next_reservations_checkin_day(): void
    {
        $room = $this->makeRoom();
        $this->makeReservation($room, $this->makeUser(), $this->checkIn, $this->checkOut);

        $nextCheckOut = Carbon::parse($this->checkOut)->addDays(2)->toDateString();
        $response = $this->book($this->makeUser(), [
            'room_id' => $room->room_id,
            'check_in' => $this->checkOut,
            'check_out' => $nextCheckOut,
        ]);

        $response->assertCreated();
        $this->assertSame(2, Reservation::count());
    }

    public function test_two_different_rooms_can_be_booked_for_the_same_dates_by_one_customer(): void
    {
        $firstRoom = $this->makeRoom();
        $secondRoom = $this->makeRoom();
        $customer = $this->makeUser();

        $first = $this->book($customer, ['room_id' => $firstRoom->room_id]);
        $second = $this->book($customer, ['room_id' => $secondRoom->room_id]);

        $first->assertCreated();
        $second->assertCreated();
        $this->assertSame(2, Reservation::count());
        $this->assertEqualsCanonicalizing(
            [$firstRoom->room_id, $secondRoom->room_id],
            Reservation::orderBy('reservation_id')->pluck('room_id')->all(),
        );
    }

    public function test_selected_room_id_is_the_room_that_is_reserved(): void
    {
        $this->makeRoom();
        $selectedRoom = $this->makeRoom();

        $response = $this->book($this->makeUser(), ['room_id' => $selectedRoom->room_id]);

        $response->assertCreated()
            ->assertJsonPath('data.room_id', $selectedRoom->room_id);
        $this->assertSame($selectedRoom->room_id, (int) Reservation::firstOrFail()->room_id);
    }

    public function test_unavailable_selected_room_is_rejected_without_fallback_allocation(): void
    {
        $fallbackRoom = $this->makeRoom();
        $selectedRoom = $this->makeRoom();
        $this->makeReservation($selectedRoom, $this->makeUser(), $this->checkIn, $this->checkOut);

        $response = $this->book($this->makeUser(), ['room_id' => $selectedRoom->room_id]);

        $response->assertUnprocessable()
            ->assertJsonValidationErrors('room_id');
        $this->assertSame(1, Reservation::count());
        $this->assertDatabaseMissing('reservations', ['room_id' => $fallbackRoom->room_id]);
    }

    public function test_parallel_overlapping_bookings_for_one_room_have_exactly_one_success(): void
    {
        $room = $this->makeRoom();
        $users = [$this->makeUser(), $this->makeUser()];
        $payloads = [
            $this->payload(['room_id' => $room->room_id]),
            $this->payload(['room_id' => $room->room_id]),
        ];

        $results = $this->runParallelBookingsWithInsertDelay($users, $payloads);

        $this->assertSame([201, 422], collect($results)->pluck('status')->sort()->values()->all());
        $this->assertSame(1, Reservation::count());
        $this->assertSame(1, Reservation::where('room_id', $room->room_id)->count());
    }

    public function test_parallel_bookings_for_different_rooms_both_succeed(): void
    {
        $firstRoom = $this->makeRoom();
        $secondRoom = $this->makeRoom();
        $users = [$this->makeUser(), $this->makeUser()];
        $payloads = [
            $this->payload(['room_id' => $firstRoom->room_id]),
            $this->payload(['room_id' => $secondRoom->room_id]),
        ];

        $results = $this->runParallelBookingsWithInsertDelay($users, $payloads);

        $this->assertSame([201, 201], collect($results)->pluck('status')->sort()->values()->all());
        $this->assertSame(2, Reservation::count());
        $this->assertEqualsCanonicalizing(
            [$firstRoom->room_id, $secondRoom->room_id],
            Reservation::orderBy('reservation_id')->pluck('room_id')->all(),
        );
    }

    private function makeUser(): User
    {
        return User::create([
            'name' => 'Reservation Test '.Str::random(8),
            'email' => Str::lower(Str::random(12)).'@example.test',
            'password' => 'test-password',
            'role' => 'pelanggan',
        ]);
    }

    private function makeRoom(): Room
    {
        return Room::create([
            'room_type_id' => $this->roomType->room_type_id,
            'room_number' => 'T'.Str::upper(Str::random(8)),
            'name' => 'Concurrency Test Room',
            'status' => 'Aktif',
        ]);
    }

    private function makeReservation(Room $room, User $user, string $checkIn, string $checkOut): Reservation
    {
        return Reservation::create([
            'booking_code' => 'BK-'.Str::upper(Str::random(12)),
            'user_id' => $user->user_id,
            'room_id' => $room->room_id,
            'check_in' => $checkIn,
            'check_out' => $checkOut,
            'total_nights' => Carbon::parse($checkIn)->diffInDays($checkOut),
            'guest_count' => 1,
            'price_per_night' => 100000,
            'total_price' => 222000,
            'status' => 'pending',
            'payment_deadline' => now()->addHour(),
        ]);
    }

    private function book(User $user, array $overrides = [])
    {
        return $this->actingAs($user, 'sanctum')->postJson('/api/reservations', $this->payload($overrides));
    }

    private function payload(array $overrides = []): array
    {
        return array_merge([
            'room_type_id' => $this->roomType->room_type_id,
            'check_in' => $this->checkIn,
            'check_out' => $this->checkOut,
            'guest_count' => 1,
        ], $overrides);
    }

    /**
     * Start two separate PHP processes, establish their independent MariaDB connections,
     * then release both API requests together. A temporary INSERT delay widens the race window.
     *
     * @param  array<int, User>  $users
     * @param  array<int, array<string, mixed>>  $payloads
     * @return array<int, array{status: int, body: array<string, mixed>}>
     */
    private function runParallelBookingsWithInsertDelay(array $users, array $payloads): array
    {
        DB::unprepared(sprintf(
            'CREATE TRIGGER `%s` BEFORE INSERT ON `reservations` FOR EACH ROW SET @booking_test_delay = SLEEP(1)',
            self::INSERT_DELAY_TRIGGER,
        ));

        $barrier = sys_get_temp_dir().DIRECTORY_SEPARATOR.'booking-race-'.Str::uuid();
        $releasePath = $barrier.'.go';
        $processes = [];
        $readyPaths = [];

        try {
            foreach ($users as $index => $user) {
                $token = $user->createToken('concurrency-test')->plainTextToken;
                $readyPath = $barrier.'.'.$index.'.ready';
                $readyPaths[] = $readyPath;
                $environment = $this->workerEnvironment() + [
                    'BOOKING_TEST_TOKEN' => $token,
                    'BOOKING_TEST_PAYLOAD' => json_encode($payloads[$index], JSON_THROW_ON_ERROR),
                ];
                $process = new Process([
                    PHP_BINARY,
                    __DIR__.'/../Support/concurrent-reservation-worker.php',
                    $readyPath,
                    $releasePath,
                ], dirname(__DIR__, 2), $environment, null, 20);
                $process->start();
                $processes[] = $process;
            }

            $readyDeadline = microtime(true) + 10;
            while (count(array_filter($readyPaths, 'file_exists')) !== count($readyPaths)) {
                foreach ($processes as $process) {
                    if (! $process->isRunning() && ! $process->isSuccessful()) {
                        $this->fail('Concurrent request worker failed before the barrier: '.$process->getErrorOutput());
                    }
                }

                if (microtime(true) >= $readyDeadline) {
                    $this->fail('Concurrent request workers did not establish their MariaDB connections in time.');
                }

                usleep(10000);
            }

            file_put_contents($releasePath, 'go');

            $results = [];
            foreach ($processes as $process) {
                $process->wait();
                $this->assertTrue($process->isSuccessful(), 'Concurrent request worker failed: '.$process->getErrorOutput());
                $results[] = json_decode($process->getOutput(), true, flags: JSON_THROW_ON_ERROR);
            }

            return $results;
        } finally {
            file_put_contents($releasePath, 'go');
            foreach ($processes as $process) {
                if ($process->isRunning()) {
                    $process->stop(1);
                }
            }
            DB::unprepared('DROP TRIGGER IF EXISTS `'.self::INSERT_DELAY_TRIGGER.'`');
            foreach (array_merge($readyPaths, [$releasePath]) as $path) {
                if (file_exists($path)) {
                    unlink($path);
                }
            }
        }
    }

    /** @return array<string, string> */
    private function workerEnvironment(): array
    {
        $connection = config('database.connections.mariadb');

        return [
            'APP_ENV' => 'testing',
            'DB_CONNECTION' => 'mariadb',
            'DB_DATABASE' => self::TEST_DATABASE,
            'DB_URL' => '',
            'DB_HOST' => (string) $connection['host'],
            'DB_PORT' => (string) $connection['port'],
            'DB_USERNAME' => (string) $connection['username'],
            'DB_PASSWORD' => (string) $connection['password'],
            'MAIL_MAILER' => 'array',
            'QUEUE_CONNECTION' => 'sync',
            'CACHE_STORE' => 'array',
            'SESSION_DRIVER' => 'array',
        ];
    }
}

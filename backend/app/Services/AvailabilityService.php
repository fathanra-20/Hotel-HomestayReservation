<?php

namespace App\Services;

use App\Exceptions\BusinessRuleException;
use App\Models\Reservation;
use App\Models\Room;
use Carbon\Carbon;
use Carbon\CarbonImmutable;
use Carbon\CarbonInterface;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Collection;

class AvailabilityService
{
    /**
     * Validate and normalize check-in/check-out dates.
     *
     * @return array{0: CarbonImmutable, 1: CarbonImmutable}
     */
    public function normalizeDateRange(string|CarbonInterface $checkIn, string|CarbonInterface $checkOut): array
    {
        $parseDate = static function (string|CarbonInterface $date): CarbonImmutable {
            $dateString = $date instanceof CarbonInterface ? $date->toDateString() : $date;

            if (! preg_match('/\A\d{4}-\d{2}-\d{2}\z/', $dateString)) {
                throw new BusinessRuleException('Tanggal harus menggunakan format Y-m-d yang valid.', 422);
            }

            $parsedDate = CarbonImmutable::createFromFormat('!Y-m-d', $dateString);
            $errors = CarbonImmutable::getLastErrors();

            if (
                $parsedDate === false
                || ($errors !== false && ($errors['warning_count'] > 0 || $errors['error_count'] > 0))
                || $parsedDate->format('Y-m-d') !== $dateString
            ) {
                throw new BusinessRuleException('Tanggal harus menggunakan format Y-m-d yang valid.', 422);
            }

            return $parsedDate;
        };

        $checkInDate = $parseDate($checkIn);
        $checkOutDate = $parseDate($checkOut);

        if ($checkOutDate->lte($checkInDate)) {
            throw new BusinessRuleException('Tanggal check-out harus lebih lambat daripada tanggal check-in.', 422);
        }

        return [$checkInDate, $checkOutDate];
    }

    /**
     * Check whether a specific active room is available for the given date range.
     */
    public function isRoomAvailable(
        int $roomId,
        string|CarbonInterface $checkIn,
        string|CarbonInterface $checkOut,
        ?int $ignoreReservationId = null,
    ): bool {
        [$checkInDate, $checkOutDate] = $this->normalizeDateRange($checkIn, $checkOut);

        $roomIsActive = Room::query()
            ->where('room_id', $roomId)
            ->where('status', Room::STATUS_AKTIF)
            ->exists();

        if (! $roomIsActive) {
            return false;
        }

        return ! $this->hasOverlappingBlockingReservation(
            $roomId,
            $checkInDate,
            $checkOutDate,
            $ignoreReservationId
        );
    }

    /**
     * Find all active rooms available for the given date range and optional filters.
     *
     * @return Collection<int, Room>
     */
    public function findAvailableRooms(
        string|CarbonInterface $checkIn,
        string|CarbonInterface $checkOut,
        ?int $roomTypeId = null,
        ?int $guestCount = null,
    ): Collection {
        [$checkInDate, $checkOutDate] = $this->normalizeDateRange($checkIn, $checkOut);
        $now = Carbon::now();

        return Room::query()
            ->with('roomType')
            ->where('status', Room::STATUS_AKTIF)
            ->when($roomTypeId !== null, fn (Builder $query) => $query->where('room_type_id', $roomTypeId))
            ->when($guestCount !== null, function (Builder $query) use ($guestCount) {
                if ($guestCount <= 0) {
                    throw new BusinessRuleException('Jumlah tamu harus lebih besar dari 0.', 422);
                }

                $query->whereHas('roomType', fn (Builder $rt) => $rt->where('capacity', '>=', $guestCount));
            })
            ->whereDoesntHave('reservations', function (Builder $query) use ($checkInDate, $checkOutDate, $now) {
                $this->applyBlockingOverlapFilter($query, $checkInDate, $checkOutDate, $now);
            })
            ->orderBy('room_number')
            ->get();
    }

    /**
     * Determine whether any blocking reservation overlaps the requested date range.
     * Expired pending reservations are ignored even if their DB status is still pending.
     */
    public function hasOverlappingBlockingReservation(
        int $roomId,
        CarbonInterface $checkIn,
        CarbonInterface $checkOut,
        ?int $ignoreReservationId = null,
    ): bool {
        $now = Carbon::now();

        $query = Reservation::query()
            ->where('room_id', $roomId)
            ->when($ignoreReservationId !== null, fn (Builder $q) => $q->where('reservation_id', '!=', $ignoreReservationId));

        $this->applyBlockingOverlapFilter($query, $checkIn, $checkOut, $now);

        return $query->exists();
    }

    private function applyBlockingOverlapFilter(
        Builder $query,
        CarbonInterface $checkIn,
        CarbonInterface $checkOut,
        CarbonInterface $now,
    ): void {
        $query->where('check_in', '<', $checkOut->toDateString())
            ->where('check_out', '>', $checkIn->toDateString())
            ->where(function (Builder $statusQuery) use ($now) {
                $statusQuery->whereIn('status', [
                    Reservation::STATUS_CONFIRMED,
                    Reservation::STATUS_CHECKED_IN,
                ])->orWhere(function (Builder $pendingQuery) use ($now) {
                    $pendingQuery->where('status', Reservation::STATUS_PENDING)
                        ->where(function (Builder $deadlineQuery) use ($now) {
                            $deadlineQuery->whereNull('payment_deadline')
                                ->orWhere('payment_deadline', '>', $now);
                        });
                });
            });
    }
}

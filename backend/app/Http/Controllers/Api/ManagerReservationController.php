<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Services\ReservationService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class ManagerReservationController extends Controller
{
    public function __construct(
        private readonly ReservationService $reservationService,
    ) {
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $status = $request->query('status');

        $reservations = Reservation::query()
            ->with(['room.roomType', 'user', 'payment'])
            ->when(
                is_string($status) && in_array($status, Reservation::STATUSES, true),
                fn ($query) => $query->where('status', $status)
            )
            ->orderByDesc('reservation_id')
            ->paginate(15);

        $now = Carbon::now();
        $reservations->getCollection()->transform(function (Reservation $reservation) use ($now): Reservation {
            if (
                $reservation->status === Reservation::STATUS_PENDING
                && $reservation->payment_deadline !== null
                && $reservation->payment_deadline->lte($now)
            ) {
                $updated = $this->reservationService->expirePendingIfNeeded($reservation);

                return $updated->load(['room.roomType', 'user', 'payment']);
            }

            return $reservation;
        });

        return ReservationResource::collection($reservations);
    }

    public function show(Reservation $reservation): ReservationResource
    {
        $reservation = $this->reservationService->expirePendingIfNeeded($reservation);
        $reservation->load(['room.roomType', 'user', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($reservation);
    }

    public function checkIn(Request $request, Reservation $reservation): ReservationResource
    {
        $updated = $this->reservationService->checkIn($reservation, $request->user());
        $updated->load(['room.roomType', 'user', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($updated);
    }

    public function complete(Request $request, Reservation $reservation): ReservationResource
    {
        $updated = $this->reservationService->complete($reservation, $request->user());
        $updated->load(['room.roomType', 'user', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($updated);
    }

    public function cancel(Request $request, Reservation $reservation): ReservationResource
    {
        $cancelled = $this->reservationService->cancelReservation($reservation, $request->user());
        $cancelled->load(['room.roomType', 'user', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($cancelled);
    }
}

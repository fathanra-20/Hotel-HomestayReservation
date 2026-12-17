<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\BusinessRuleException;
use App\Http\Controllers\Controller;
use App\Http\Requests\SearchAvailableRoomsRequest;
use App\Http\Requests\StoreReservationRequest;
use App\Http\Resources\AvailableRoomResource;
use App\Http\Resources\ReservationResource;
use App\Models\Reservation;
use App\Services\AvailabilityService;
use App\Services\ReservationService;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;
use Symfony\Component\HttpFoundation\Response;

class ReservationController extends Controller
{
    public function __construct(
        private readonly AvailabilityService $availabilityService,
        private readonly ReservationService $reservationService,
    ) {
    }

    public function available(SearchAvailableRoomsRequest $request): AnonymousResourceCollection
    {
        $validated = $request->validated();

        $rooms = $this->availabilityService->findAvailableRooms(
            $validated['check_in'],
            $validated['check_out'],
            isset($validated['room_type_id']) ? (int) $validated['room_type_id'] : null,
            isset($validated['guest_count']) ? (int) $validated['guest_count'] : null,
        );

        return AvailableRoomResource::collection($rooms);
    }

    public function index(Request $request): AnonymousResourceCollection
    {
        $reservations = Reservation::query()
            ->with(['room.roomType', 'payment'])
            ->where('user_id', $request->user()->user_id)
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

                return $updated->load(['room.roomType', 'payment']);
            }

            return $reservation;
        });

        return ReservationResource::collection($reservations);
    }

    public function store(StoreReservationRequest $request): JsonResponse
    {
        $validated = $request->validated();

        $reservation = $this->reservationService->createReservation(
            $request->user(),
            (int) $validated['room_id'],
            $validated['check_in'],
            $validated['check_out'],
            (int) $validated['guest_count'],
        );

        return (new ReservationResource($reservation))
            ->response()
            ->setStatusCode(Response::HTTP_CREATED);
    }

    public function show(Request $request, Reservation $reservation): ReservationResource
    {
        if ($reservation->user_id !== $request->user()->user_id) {
            throw new BusinessRuleException('Anda tidak berhak mengakses reservasi milik pengguna lain.', 403);
        }

        $reservation = $this->reservationService->expirePendingIfNeeded($reservation);
        $reservation->load(['room.roomType', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($reservation);
    }

    public function cancel(Request $request, Reservation $reservation): ReservationResource
    {
        $cancelled = $this->reservationService->cancelReservation($reservation, $request->user());
        $cancelled->load(['room.roomType', 'payment', 'statusLogs.changedBy']);

        return new ReservationResource($cancelled);
    }
}

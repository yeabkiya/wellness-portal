<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;
use Illuminate\Validation\Rule;

class AppointmentController extends Controller
{
    // Lists appointments. Each role sees only what it should:
    // patients see their own, physicians see their own schedule, admins see all.
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $query = Appointment::with(['patient:id,name', 'physician:id,name']);

        if ($user->isPatient()) {
            $query->where('patient_id', $user->id);
        } elseif ($user->isPhysician()) {
            $query->where('physician_id', $user->id);
        }

        return response()->json($query->orderBy('scheduled_at')->get());
    }

    // Books an appointment. Only patients can do this.
    public function store(Request $request): JsonResponse
    {
        $user = $request->user();

        if (! $user->isPatient()) {
            return response()->json(['message' => 'Only patients can book appointments.'], 403);
        }

        $data = $request->validate([
            // Must be a real user whose role is physician
            'physician_id' => ['required', Rule::exists('users', 'id')->where('role', User::ROLE_PHYSICIAN)],
            'scheduled_at' => ['required', 'date', 'after:now'],   // no booking in the past
            'reason'       => ['nullable', 'string', 'max:255'],
        ]);

        // Reject the booking if the physician already has a scheduled visit at that time
        $conflict = Appointment::where('physician_id', $data['physician_id'])
            ->where('scheduled_at', Carbon::parse($data['scheduled_at']))
            ->where('status', Appointment::STATUS_SCHEDULED)
            ->exists();

        if ($conflict) {
            return response()->json(['message' => 'That time slot is already taken.'], 422);
        }

        $appointment = new Appointment($data);
        $appointment->patient_id = $user->id;                    // always the logged-in patient
        $appointment->status = Appointment::STATUS_SCHEDULED;
        $appointment->save();

        return response()->json($appointment, 201);
    }

    // Cancels an appointment. Allowed for the patient or physician on it, or an admin.
    public function cancel(Request $request, Appointment $appointment): JsonResponse
    {
        $user = $request->user();

        $allowed = $user->isAdmin()
            || (int) $appointment->patient_id === (int) $user->id
            || (int) $appointment->physician_id === (int) $user->id;

        if (! $allowed) {
            return response()->json(['message' => 'Forbidden.'], 403);
        }

        $appointment->status = Appointment::STATUS_CANCELLED;
        $appointment->save();

        return response()->json($appointment);
    }

    // Returns the list of physicians for the booking dropdown.
    // Only id and name are exposed, never emails or anything private.
    public function physicians(): JsonResponse
    {
        return response()->json(
            User::where('role', User::ROLE_PHYSICIAN)->orderBy('name')->get(['id', 'name'])
        );
    }
}

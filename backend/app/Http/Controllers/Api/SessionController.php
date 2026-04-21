<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\StoreSessionRequest;
use App\Http\Requests\Api\UpdateSessionRequest;
use App\Http\Resources\SessionResource;
use App\Models\StudySession;
use App\Services\SessionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class SessionController extends Controller
{
    public function __construct(private readonly SessionService $sessionService) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $sessions = $request->user()
            ->studySessions()
            ->when($request->date_from, fn ($q) => $q->whereDate('started_at', '>=', $request->date_from))
            ->when($request->date_to,   fn ($q) => $q->whereDate('started_at', '<=', $request->date_to))
            ->when($request->topic,     fn ($q) => $q->where('topic', 'like', "%{$request->topic}%"))
            ->when($request->status,    fn ($q) => $q->where('status', $request->status))
            ->orderByDesc('started_at')
            ->paginate($request->per_page ?? 15);

        return SessionResource::collection($sessions);
    }

    public function store(StoreSessionRequest $request): JsonResponse
    {
        $session = $this->sessionService->start($request->user(), $request->validated());

        return response()->json(['session' => new SessionResource($session)], 201);
    }

    public function show(Request $request, StudySession $session): JsonResponse
    {
        $this->authorize('view', $session);

        return response()->json(['session' => new SessionResource($session)]);
    }

    public function update(UpdateSessionRequest $request, StudySession $session): JsonResponse
    {
        $this->authorize('update', $session);

        $action = $request->action;

        $session = match ($action) {
            'pause'    => $this->sessionService->pause($session),
            'resume'   => $this->sessionService->resume($session),
            'complete' => $this->sessionService->complete($session, $request->validated()),
            'abandon'  => $this->sessionService->abandon($session),
            default    => $session,
        };

        return response()->json(['session' => new SessionResource($session)]);
    }

    public function destroy(Request $request, StudySession $session): JsonResponse
    {
        $this->authorize('delete', $session);

        $session->delete();

        return response()->json(['message' => 'Session deleted.']);
    }

    public function active(Request $request): JsonResponse
    {
        $session = $request->user()
            ->studySessions()
            ->whereIn('status', ['active', 'paused'])
            ->latest()
            ->first();

        return response()->json([
            'session' => $session ? new SessionResource($session) : null,
        ]);
    }
}

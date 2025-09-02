<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\Restaurant;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RestaurantController extends Controller
{
    // GET /api/restaurants
    public function index(Request $request)
    {
        [$start, $end, $minAmount, $maxAmount, $startHour, $endHour] = $this->filters($request);

        $query = DB::table('restaurants as r')
            ->leftJoin('orders as o', 'o.restaurant_id', '=', 'r.id')
            ->select(
                'r.id',
                'r.name',
                'r.city',
                DB::raw('COUNT(o.id) as orders_count'),
                DB::raw('COALESCE(SUM(o.amount),0) as revenue'),
                DB::raw('COALESCE(AVG(o.amount),0) as aov')
            );

        // Filters on orders
        $query = $this->applyOrderFilters($query, $start, $end, $minAmount, $maxAmount, $startHour, $endHour);

        // Search by restaurant name/city
        if ($q = $request->string('q')->toString()) {
            $query->where(function ($w) use ($q) {
                $w->where('r.name', 'like', "%{$q}%")
                  ->orWhere('r.city', 'like', "%{$q}%");
            });
        }

        $query->groupBy('r.id', 'r.name', 'r.city');

        // Sorting
        $sortBy = $request->string('sort_by')->toString() ?: 'revenue';
        $sortDir = strtolower($request->string('sort_dir')->toString() ?: 'desc');
        $sortDir = in_array($sortDir, ['asc','desc']) ? $sortDir : 'desc';
        $allowedSort = ['revenue','orders_count','aov','name'];
        if (!in_array($sortBy, $allowedSort)) $sortBy = 'revenue';
        $query->orderBy($sortBy, $sortDir);

        // Pagination
        $perPage = (int)($request->integer('per_page') ?? 10);
        $page = (int)($request->integer('page') ?? 1);
        $total = DB::table(DB::raw("({$query->toSql()}) as x"))
            ->mergeBindings($query)
            ->count();

        $items = $query->forPage($page, $perPage)->get();

        return response()->json([
            'data' => $items,
            'pagination' => [
                'page' => $page,
                'per_page' => $perPage,
                'total' => $total,
                'total_pages' => (int)ceil($total / max($perPage,1)),
            ],
        ]);
    }

    // GET /api/restaurants/{id}/metrics
    public function metrics(Request $request, int $id)
    {
        [$start, $end, $minAmount, $maxAmount, $startHour, $endHour] = $this->filters($request);

        // Totals
        $totals = Order::query()
            ->where('restaurant_id', $id)
            ->when($start, fn($q) => $q->where('created_at', '>=', $start))
            ->when($end, fn($q) => $q->where('created_at', '<=', $end))
            ->when($minAmount !== null, fn($q) => $q->where('amount', '>=', $minAmount))
            ->when($maxAmount !== null, fn($q) => $q->where('amount', '<=', $maxAmount))
            ->when($startHour !== null && $endHour !== null, function ($q) use ($startHour, $endHour) {
                $q->whereBetween(DB::raw('EXTRACT(HOUR FROM created_at)'), [$startHour, $endHour]);
            })
            ->selectRaw('COUNT(*) as orders, COALESCE(SUM(amount),0) as revenue, COALESCE(AVG(amount),0) as aov')
            ->first();

        // By Day (last 7-30 days scope via filters)
        $byDay = Order::query()
            ->where('restaurant_id', $id)
            ->when($start, fn($q) => $q->where('created_at', '>=', $start))
            ->when($end, fn($q) => $q->where('created_at', '<=', $end))
            ->when($minAmount !== null, fn($q) => $q->where('amount', '>=', $minAmount))
            ->when($maxAmount !== null, fn($q) => $q->where('amount', '<=', $maxAmount))
            ->when($startHour !== null && $endHour !== null, function ($q) use ($startHour, $endHour) {
                $q->whereBetween(DB::raw('EXTRACT(HOUR FROM created_at)'), [$startHour, $endHour]);
            })
            ->selectRaw("DATE(created_at) as date, COALESCE(SUM(amount),0) as revenue")
            ->groupBy('date')
            ->orderBy('date')
            ->get();

        // By Hour (orders count)
        $byHour = Order::query()
            ->where('restaurant_id', $id)
            ->when($start, fn($q) => $q->where('created_at', '>=', $start))
            ->when($end, fn($q) => $q->where('created_at', '<=', $end))
            ->when($minAmount !== null, fn($q) => $q->where('amount', '>=', $minAmount))
            ->when($maxAmount !== null, fn($q) => $q->where('amount', '<=', $maxAmount))
            ->when($startHour !== null && $endHour !== null, function ($q) use ($startHour, $endHour) {
                $q->whereBetween(DB::raw('EXTRACT(HOUR FROM created_at)'), [$startHour, $endHour]);
            })
            ->selectRaw('EXTRACT(HOUR FROM created_at) as hour, COUNT(*) as orders')
            ->groupBy('hour')
            ->orderBy('hour')
            ->get();

        // Peak hour
        $peak = $byHour->sortByDesc('orders')->first();

        return response()->json([
            'totals' => $totals,
            'byDay' => $byDay,
            'byHour' => $byHour,
            'peakHour' => $peak ? ['hour' => (int)$peak->hour, 'orders' => (int)$peak->orders] : null,
        ]);
    }

    // GET /api/top-restaurants
    public function top(Request $request)
    {
        [$start, $end, $minAmount, $maxAmount, $startHour, $endHour] = $this->filters($request);

        $q = DB::table('restaurants as r')
            ->leftJoin('orders as o', 'o.restaurant_id', '=', 'r.id')
            ->select(
                'r.id',
                'r.name',
                DB::raw('COUNT(o.id) as orders'),
                DB::raw('COALESCE(SUM(o.amount),0) as revenue'),
                DB::raw('COALESCE(AVG(o.amount),0) as aov')
            );

        $q = $this->applyOrderFilters($q, $start, $end, $minAmount, $maxAmount, $startHour, $endHour)
            ->groupBy('r.id','r.name')
            ->orderByDesc('revenue')
            ->limit(3);

        return response()->json(['data' => $q->get()]);
    }

    private function filters(Request $request): array
    {
        $start = $request->query('start_date') ? Carbon::parse($request->query('start_date')) : null;
        $end = $request->query('end_date') ? Carbon::parse($request->query('end_date')) : null;
        $minAmount = $request->query('min_amount') !== null ? (float)$request->query('min_amount') : null;
        $maxAmount = $request->query('max_amount') !== null ? (float)$request->query('max_amount') : null;
        $startHour = $request->query('start_hour') !== null ? (int)$request->query('start_hour') : null;
        $endHour = $request->query('end_hour') !== null ? (int)$request->query('end_hour') : null;

        return [$start, $end, $minAmount, $maxAmount, $startHour, $endHour];
    }

    private function applyOrderFilters($query, $start, $end, $minAmount, $maxAmount, $startHour, $endHour)
    {
        if ($start) $query->where('o.created_at', '>=', $start);
        if ($end) $query->where('o.created_at', '<=', $end);
        if ($minAmount !== null) $query->where('o.amount', '>=', $minAmount);
        if ($maxAmount !== null) $query->where('o.amount', '<=', $maxAmount);
        if ($startHour !== null && $endHour !== null) {
            $query->whereBetween(DB::raw('EXTRACT(HOUR FROM o.created_at)'), [$startHour, $endHour]);
        }
        return $query;
    }
}

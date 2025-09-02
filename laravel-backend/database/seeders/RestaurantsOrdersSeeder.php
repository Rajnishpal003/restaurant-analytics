<?php

namespace Database\Seeders;

use App\Models\Order;
use App\Models\Restaurant;
use Illuminate\Database\Seeder;

class RestaurantsOrdersSeeder extends Seeder
{
    public function run(): void
    {
        $restaurantsPath = database_path('seeders/data/restaurants.json');
        $ordersPath = database_path('seeders/data/orders.json');

        $restaurants = json_decode(file_get_contents($restaurantsPath), true) ?? [];
        $orders = json_decode(file_get_contents($ordersPath), true) ?? [];

        // Seed restaurants (normalize fields if needed)
        $idMap = [];
        foreach ($restaurants as $r) {
            $id = (string)($r['id'] ?? $r['restaurant_id'] ?? $r['uuid'] ?? null);
            $name = $r['name'] ?? $r['restaurant_name'] ?? 'Unknown';
            $city = $r['city'] ?? $r['location'] ?? null;
            $category = $r['category'] ?? $r['cuisine'] ?? null;

            $restaurant = Restaurant::updateOrCreate(
                ['id' => is_numeric($id) ? (int)$id : null, 'name' => $name],
                ['city' => $city, 'category' => $category]
            );

            $idMap[$id ?? (string)$restaurant->id] = $restaurant->id;
        }

        // Seed orders (normalize fields if needed)
        foreach ($orders as $o) {
            $ridRaw = (string)($o['restaurant_id'] ?? $o['restaurantId'] ?? $o['rid'] ?? '');
            $rid = $idMap[$ridRaw] ?? (is_numeric($ridRaw) ? (int)$ridRaw : null);
            if (!$rid) continue;

            $amount = (float)($o['amount'] ?? $o['order_amount'] ?? 0);
            $createdAt = $o['created_at'] ?? $o['order_time'] ?? now()->toIso8601String();

            Order::create([
                'restaurant_id' => $rid,
                'amount' => $amount,
                'created_at' => $createdAt,
            ]);
        }
    }
}

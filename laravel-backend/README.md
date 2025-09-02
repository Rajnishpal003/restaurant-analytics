# Laravel Backend for Restaurant Analytics

Endpoints:
- GET /api/restaurants
  - Query: q, start_date, end_date, min_amount, max_amount, start_hour, end_hour, page, per_page, sort_by (revenue|orders_count|aov|name), sort_dir (asc|desc)
  - Returns: { data: [{ id, name, city, orders_count, revenue, aov }], pagination: { page, per_page, total, total_pages } }

- GET /api/restaurants/{id}/metrics
  - Query: same as above (filters)
  - Returns: { totals: { orders, revenue, aov }, byDay: [{ date, revenue }], byHour: [{ hour, orders }], peakHour: { hour, orders } | null }

- GET /api/top-restaurants
  - Query: same filters
  - Returns: { data: [{ id, name, orders, revenue, aov }] } (top 3 by revenue)

Setup:
1) Create a Laravel project (>=10): composer create-project laravel/laravel backend
2) Copy the contents of laravel-backend/ into your project (merge folders).
3) Add the sample data:
   - database/seeders/data/restaurants.json (provided)
   - database/seeders/data/orders.json (provided)
4) Register the seeder in DatabaseSeeder:
   $this->call(\Database\Seeders\RestaurantsOrdersSeeder::class);
5) Run migrations and seed:
   php artisan migrate:fresh --seed
6) Enable CORS for your frontend:
   - Set FRONTEND_ORIGIN in .env (e.g. http://localhost:3000)
7) Serve Laravel (default http://localhost:8000) and set NEXT_PUBLIC_API_BASE_URL in the frontend env to that URL.

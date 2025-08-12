echo "Levantando CONTENEDORES DE (DOCKER)"
cd backend-laravel
docker compose up -d --build

docker compose exec -T laravel cp .env.example .env
docker compose exec -T laravel composer install
docker compose exec -T laravel php artisan key:generate
docker compose exec -T laravel php artisan optimize
docker compose exec -T laravel php artisan migrate:fresh
docker compose exec -T laravel php artisan db:seed

echo "Los contenedores estan funcionando en http://localhost:80"
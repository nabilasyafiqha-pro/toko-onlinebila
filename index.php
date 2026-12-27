<?php
declare(strict_types=1);

define('BASE_PATH', dirname(__DIR__));
define('APP_PATH', BASE_PATH . '/app');
define('PUBLIC_PATH', __DIR__);

// Load konfigurasi aplikasi
$appConfig = require BASE_PATH . '/config/app.php';
date_default_timezone_set($appConfig['timezone']);

// Autoloader PSR-4 sederhana untuk namespace App\
spl_autoload_register(function (string $class): void {
    $prefix = 'App\\';
    if (strncmp($prefix, $class, strlen($prefix)) !== 0) {
        return;
    }
    $relativeClass = substr($class, strlen($prefix));
    $file = APP_PATH . '/' . str_replace('\\', '/', $relativeClass) . '.php';
    if (is_file($file)) {
        require_once $file;
    }
});

// Load Helpers global
require_once APP_PATH . '/Core/Helpers.php';

use App\Core\Logger;
use App\Core\Router;
use App\Core\Session;

// Error & Exception Handling
error_reporting(E_ALL);
ini_set('display_errors', $appConfig['debug'] ? '1' : '0');

set_exception_handler(function (\Throwable $e) use ($appConfig): void {
    Logger::error($e->getMessage() . ' in ' . $e->getFile() . ':' . $e->getLine());
    http_response_code(500);
    if ($appConfig['debug']) {
        echo '<h1>500 — Terjadi Kesalahan Sistem</h1>';
        echo '<p><strong>' . htmlspecialchars($e->getMessage(), ENT_QUOTES, 'UTF-8') . '</strong></p>';
        echo '<pre>' . htmlspecialchars($e->getTraceAsString(), ENT_QUOTES, 'UTF-8') . '</pre>';
    } else {
        echo '<h1>500 — Terjadi Kesalahan Server</h1><p>Silakan coba beberapa saat lagi.</p>';
    }
    exit;
});

// Mulai Session aman
Session::start();

// Inisialisasi Router & load daftar route
$router = new Router();
require_once BASE_PATH . '/routes/web.php';

// Jalankan dispatch
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$uri = $_GET['url'] ?? '';
$router->dispatch($method, '/' . trim($uri, '/'));
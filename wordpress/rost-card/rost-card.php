<?php
/*
Plugin Name: Rost Lab Card
Version: 1.0.0
Requires PHP: 7.4
*/
defined('ABSPATH') || exit;
if (is_file(__DIR__.'/vendor/autoload.php')) {
    require_once __DIR__.'/vendor/autoload.php';
} else {
    require_once __DIR__.'/src/Card.php';
}
add_filter('acf/settings/load_json', static function ($paths) {
    $paths[] = __DIR__.'/acf-json';
    return $paths;
});
add_filter('acf/settings/save_json/key=group_rost_lab', static function ($path) {
    return __DIR__.'/acf-json';
});
add_shortcode('rost_card', [GitYar\Card::class, 'render']);

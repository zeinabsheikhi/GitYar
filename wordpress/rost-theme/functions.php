<?php
defined('ABSPATH') || exit;
add_action('wp_enqueue_scripts', static function () {
    wp_enqueue_style('rost-lab', get_stylesheet_uri(), [], '1.0.0');
});

<?php
namespace GitYar;
defined('ABSPATH') || exit;
final class Card {
    public static function render($attributes = []): string {
        $args = shortcode_atts(['note' => 'مرکبات و عسل'], $attributes);
        $taste = function_exists('get_field') ? get_field('rost_taste', get_the_ID()) : '';
        $label = is_string($taste) && trim($taste) !== '' ? $taste : $args['note'];
        return '<aside class="rost-card">یادداشت طعم • '.esc_html($label).'</aside>';
    }
}

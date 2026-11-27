<?php

// The 9 unlockable fruits/vegetables, in fixed unlock order.
// Single source of truth: controllers and services must read this list
// (via App\Support\Fruits) and never hardcode costs elsewhere.
return [
    ['key' => 'olive',    'name_en' => 'Olive',    'name_ar' => 'زيتون', 'cost' => 5,  'rarity' => 'common'],
    ['key' => 'lemon',    'name_en' => 'Lemon',    'name_ar' => 'ليمون', 'cost' => 10, 'rarity' => 'common'],
    ['key' => 'cucumber', 'name_en' => 'Cucumber', 'name_ar' => 'خيار',  'cost' => 15, 'rarity' => 'common'],
    ['key' => 'pepper',   'name_en' => 'Pepper',   'name_ar' => 'فلفل',  'cost' => 20, 'rarity' => 'common'],
    ['key' => 'tomato',   'name_en' => 'Tomato',   'name_ar' => 'طماطم', 'cost' => 25, 'rarity' => 'uncommon'],
    ['key' => 'carrot',   'name_en' => 'Carrot',   'name_ar' => 'جزر',   'cost' => 30, 'rarity' => 'uncommon'],
    ['key' => 'avocado',  'name_en' => 'Avocado',  'name_ar' => 'أفوكادو', 'cost' => 40, 'rarity' => 'rare'],
    ['key' => 'beetroot', 'name_en' => 'Beetroot', 'name_ar' => 'شمندر', 'cost' => 50, 'rarity' => 'rare'],
    ['key' => 'lettuce',  'name_en' => 'Lettuce',  'name_ar' => 'خس',    'cost' => 60, 'rarity' => 'epic'],
];

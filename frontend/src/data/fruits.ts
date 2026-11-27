// The 9 original fruits — fixed order, fixed costs. 1 focus minute = 1 point;
// an item unlocks automatically when lifetime total points reach its cost.
// Points are never spent. No other fruits exist in INJAZ.
import type { ComponentType } from 'react';
import OliveSvg from '../assets/fruits/OliveSvg';
import LemonSvg from '../assets/fruits/LemonSvg';
import CucumberSvg from '../assets/fruits/CucumberSvg';
import PepperSvg from '../assets/fruits/PepperSvg';
import TomatoSvg from '../assets/fruits/TomatoSvg';
import CarrotSvg from '../assets/fruits/CarrotSvg';
import AvocadoSvg from '../assets/fruits/AvocadoSvg';
import BeetrootSvg from '../assets/fruits/BeetrootSvg';
import LettuceSvg from '../assets/fruits/LettuceSvg';

export interface Fruit {
  key: string;
  name_en: string;
  name_ar: string;
  cost: number;
  rarity: 'Common' | 'Uncommon' | 'Rare' | 'Epic';
  Svg: ComponentType<{ size?: number }>;
}

export const FRUITS: Fruit[] = [
  { key: 'olive', name_en: 'Olive', name_ar: 'زيتون', cost: 5, rarity: 'Common', Svg: OliveSvg },
  { key: 'lemon', name_en: 'Lemon', name_ar: 'ليمون', cost: 10, rarity: 'Common', Svg: LemonSvg },
  { key: 'cucumber', name_en: 'Cucumber', name_ar: 'خيار', cost: 15, rarity: 'Common', Svg: CucumberSvg },
  { key: 'pepper', name_en: 'Pepper', name_ar: 'فلفل', cost: 20, rarity: 'Common', Svg: PepperSvg },
  { key: 'tomato', name_en: 'Tomato', name_ar: 'طماطم', cost: 25, rarity: 'Uncommon', Svg: TomatoSvg },
  { key: 'carrot', name_en: 'Carrot', name_ar: 'جزر', cost: 30, rarity: 'Uncommon', Svg: CarrotSvg },
  { key: 'avocado', name_en: 'Avocado', name_ar: 'أفوكادو', cost: 40, rarity: 'Rare', Svg: AvocadoSvg },
  { key: 'beetroot', name_en: 'Beetroot', name_ar: 'شمندر', cost: 50, rarity: 'Rare', Svg: BeetrootSvg },
  { key: 'lettuce', name_en: 'Lettuce', name_ar: 'خس', cost: 60, rarity: 'Epic', Svg: LettuceSvg },
];

export function fruitByKey(key: string): Fruit | undefined {
  return FRUITS.find((f) => f.key === key);
}
export function nextFruit(totalPoints: number): Fruit | null {
  return FRUITS.find((f) => f.cost > totalPoints) ?? null;
}

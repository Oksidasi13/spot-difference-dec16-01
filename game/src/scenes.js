// Level registry: each level pairs a scene painter with its difference list,
// a time budget and a one-line briefing shown before the hunt.

import { drawWarung, WARUNG_DIFFS } from './draw-warung.js';
import { drawMarket, MARKET_DIFFS } from './draw-market.js';
import { drawHarbor, HARBOR_DIFFS } from './draw-harbor.js';

export const PANEL_W = 612;
export const PANEL_H = 500;

export const LEVELS = [
  {
    id: 'warung',
    name: 'Warung Biru at Blue Hour',
    brief: 'A teal coffee stall, a cat with a bell, and seven quiet changes.',
    seconds: 150,
    draw: drawWarung,
    diffs: WARUNG_DIFFS,
  },
  {
    id: 'market',
    name: 'Pasar Malam Lantern Row',
    brief: 'Ferris wheel, balloons and satay smoke — nine changes in the crowd.',
    seconds: 180,
    draw: drawMarket,
    diffs: MARKET_DIFFS,
  },
  {
    id: 'harbor',
    name: 'Fishing Harbor at First Light',
    brief: 'Stripes, flags and net floats: eleven small betrayals at dawn.',
    seconds: 215,
    draw: drawHarbor,
    diffs: HARBOR_DIFFS,
  },
];

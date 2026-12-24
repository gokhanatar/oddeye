// The journey of the cat. Only the picture changes from city to city. The flight and the coins do not know the city.
export const PER = 2; // levels in each city

/** start: the time of the day at the roof (0 day, 1 evening, 2 night, 3 morning). water: day colours. low: what stands on the far shore. */
export const PLACES = [
  { id: 'van', start: 0, walls: [[240, 205, 150], [232, 158, 122], [247, 232, 205], [158, 200, 196], [235, 186, 178], [206, 188, 160], [173, 190, 214]], roof: 'flat', tile: [186, 92, 66], tree: [244, 188, 203], bush: [120, 158, 118], low: 'hills', near: 'island', gap: 1500 },
  { id: 'istanbul', start: 0.72, walls: [[226, 140, 112], [244, 214, 160], [178, 86, 78], [238, 196, 170], [150, 178, 188], [250, 236, 212]], roof: 'gable', tile: [178, 84, 62], tree: [214, 92, 132], bush: [96, 140, 104], low: 'hills', near: 'maiden' },
  { id: 'cairo', start: 0, walls: [[230, 194, 140], [214, 170, 116], [240, 214, 168], [200, 150, 104], [236, 204, 176]], roof: 'dome', tile: [170, 116, 70], tree: 'palm', bush: [206, 172, 112], low: 'dunes', near: 'felucca', far: [150, 205, 190], top: [70, 158, 150], deep: [24, 92, 100], hill: [222, 188, 132] },
  { id: 'paris', start: 2.86, walls: [[240, 228, 206], [232, 216, 190], [246, 238, 222], [226, 208, 184]], roof: 'mansard', tile: [92, 112, 134], tree: [226, 150, 70], bush: [146, 158, 92], low: 'blocks', near: 'bridge', air: 'leaves', far: [170, 205, 205], top: [104, 160, 160], deep: [44, 92, 104] },
  { id: 'london', start: 0.1, walls: [[178, 92, 74], [196, 112, 86], [160, 80, 70], [236, 226, 210], [204, 168, 120]], roof: 'stack', tile: [84, 94, 110], tree: [110, 150, 92], bush: [96, 136, 92], low: 'blocks', near: 'towerBridge', air: 'rain', skyTop: [128, 152, 172], skyLow: [214, 222, 224], far: [168, 188, 192], top: [112, 142, 150], deep: [56, 84, 98] },
  { id: 'newyork', start: 1.75, walls: [[160, 84, 68], [186, 118, 92], [142, 128, 122], [206, 180, 150], [120, 132, 150]], roof: 'tank', tile: [96, 84, 80], tree: [150, 180, 104], bush: [90, 126, 96], low: 'towers', near: 'liberty', air: 'snow' },
  { id: 'rio', start: 0.5, walls: [[255, 196, 92], [250, 140, 120], [104, 196, 186], [255, 226, 160], [150, 176, 230], [240, 160, 190]], roof: 'gable', tile: [214, 104, 66], tree: 'palm', bush: [74, 150, 92], low: 'hills', near: 'sails', far: [130, 222, 214], top: [40, 182, 196], deep: [10, 96, 140] },
  { id: 'tokyo', start: 2.7, walls: [[236, 232, 226], [206, 214, 222], [184, 178, 176], [240, 214, 206], [150, 160, 176]], roof: 'kawara', tile: [70, 86, 108], tree: [250, 190, 212], bush: [128, 160, 128], low: 'towers', near: 'torii', air: 'petals' },
];

const stopOf = (level) => Math.floor((Math.max(1, level) - 1) / PER);
export const placeOf = (level) => PLACES[stopOf(level) % PLACES.length];
/** How many cities the cat has seen, at most all of them. */
export const visited = (level) => Math.min(PLACES.length, stopOf(level) + 1);
/** True when this level is the first one in its city. */
export const arrives = (level) => level > 1 && stopOf(level) !== stopOf(level - 1);
/** Levels that are left before the next city. */
export const toNext = (level) => PER - ((Math.max(1, level) - 1) % PER);

const ADJ = [
  'Crimson', 'Golden', 'Silent', 'Rapid', 'Lucky', 'Brave', 'Quiet', 'Bold', 'Electric', 'Amber',
  'Frosty', 'Nimble', 'Cosmic', 'Rustic', 'Velvet', 'Wandering', 'Hidden', 'Radiant', 'Stormy', 'Gentle',
  'Fierce', 'Merry', 'Ancient', 'Lively', 'Curious', 'Sunny', 'Midnight', 'Emerald', 'Iron', 'Scarlet',
  'Marble', 'Copper', 'Windy', 'Jolly', 'Vivid', 'Noble', 'Feral', 'Calm', 'Bright', 'Shadow'
];

const NOUN = [
  'Falcon', 'Otter', 'Comet', 'Harbor', 'Maple', 'Tiger', 'Willow', 'Ember', 'Cobra', 'Meadow',
  'Rocket', 'Panther', 'Glacier', 'Compass', 'Lantern', 'Raven', 'Canyon', 'Sparrow', 'Anchor', 'Wolf',
  'Beacon', 'Coral', 'Drifter', 'Fable', 'Granite', 'Horizon', 'Juniper', 'Kestrel', 'Lynx', 'Mirage',
  'Nectar', 'Orbit', 'Prairie', 'Quartz', 'Ridge', 'Sable', 'Thistle', 'Umbra', 'Vortex', 'Zephyr'
];

export function generateRandomNames(count) {
  const out = new Array(count);
  for (let i = 0; i < count; i++) {
    const a = ADJ[(Math.random() * ADJ.length) | 0];
    const b = NOUN[(Math.random() * NOUN.length) | 0];
    const num = (100 + Math.random() * 900) | 0;
    out[i] = `${a} ${b} ${num}`;
  }
  return out;
}

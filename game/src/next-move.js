// Next move: three priced options, priced in seconds and risk, never a
// ledger. The prices react to the roof: rewind costs more once the watch
// has learned your corner, waiting costs whatever the bell says.

export function nextMoveOptions(state) {
  const rewindCost = state.routeLearned
    ? 'replay this roof, watch has learned your corner'
    : 'replay this roof, watch learns your corner';
  return [
    {
      key: '1', verb: 'SLIP NOW',
      price: `2.6 s in the open, ghost holds both eyes`,
    },
    { key: '2', verb: 'REWIND', price: rewindCost },
    {
      key: '3', verb: 'WAIT FOR BELL',
      price: `${state.bellInSeconds.toFixed(1)} s, steps hidden, ghost fades in ${Math.ceil(state.ghostSecondsLeft)} s`,
    },
  ];
}

export const TRICKS = [
  ['REWIND', 'R', 'your last run walks again'],
  ['CROUCH', 'Shift', 'silent, slow, pigeons sleep'],
  ['WHISTLE', 'F', 'draws eyes to you — the brave option'],
  ['PIGEONS', 'walk', 'flush a flock, noise 5 tiles'],
  ['BELL', 'wait', 'steps hidden while it tolls'],
  ['SLIP', 'Space', 'dash 2.6 s in the open, loud'],
];

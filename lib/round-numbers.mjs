// Dashboard rows arrive newest first; numbering is assigned before bank filtering.
export function numberRounds(rounds) {
  const total = rounds.length;
  return rounds.map((round, index) => ({...round, number: total - index}));
}

export function findRoundNumber(rounds, id) {
  return rounds.find(round => round.id === id)?.number ?? null;
}

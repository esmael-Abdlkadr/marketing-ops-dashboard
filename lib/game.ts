export const GAME_DAYS = 7;
export const HOURS = 5;
export const LOOK_AHEAD = 2;
export const CLIENTS = ['Blue Door Café', 'Nova Fitness', 'Green Leaf Market'];

const START = 1020;
const BEST = 1032;
const CALM = 4;
const LEAVES_AT = 964;
const PER_DAY = [2, 3, 3, 2, 3, 2, 2];
const PROBLEMS: [soon: string, now: string][] = [
  ['Video credits run out', 'No video credits left'],
  ['A lead will get impatient', 'A lead waits for an answer'],
  ['A deal goes quiet', 'A deal is quiet'],
  ['A post needs a draft', 'A post was not delivered'],
  ['The newsletter is due', 'The newsletter is late'],
  ['Image credits run out', 'No image credits left'],
];

export type Job = { id: number; client: number; day: number; soon: string; now: string; hours: number; drop: number };
export type Game = {
  jobs: Job[];
  day: number;
  hours: number;
  done: { id: number; early: boolean }[];
  pressures: number[];
  history: number[][];
};
export type Move = { type: 'do'; id: number } | { type: 'sleep' };

function randomFrom(seed: number) {
  let state = seed >>> 0;
  return (limit: number) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) % limit;
  };
}

function bagOf<Item>(items: Item[], random: (limit: number) => number) {
  let bag: Item[] = [];
  return (): Item => {
    if (bag.length === 0) bag = [...items];
    return bag.splice(random(bag.length), 1)[0];
  };
}

export function gameNumber(now: Date): number {
  return Math.floor((now.getTime() - Date.UTC(2026, 11, 31)) / 86_400_000);
}

export function newGame(number: number): Game {
  const random = randomFrom(number * 7919 + 17);
  const nextClient = bagOf(CLIENTS.map((_, client) => client), random);
  const nextProblem = CLIENTS.map(() => bagOf(PROBLEMS, random));
  const jobs = PER_DAY.flatMap((count, day) => Array.from({ length: count }, () => day)).map((day, id) => {
    const client = nextClient();
    const [soon, now] = nextProblem[client]();
    return { id, day, client, soon, now, hours: 2 + random(3), drop: 4 + random(3) * 3 };
  });
  return { jobs, day: 0, hours: HOURS, done: [], pressures: CLIENTS.map(() => START), history: [CLIENTS.map(() => START)] };
}

export const isOver = ({ day }: Game) => day >= GAME_DAYS;
export const hasLeft = (pressure: number) => pressure <= LEAVES_AT;
export const isSoon = (game: Game, job: Job) => job.day > game.day;
export const price = (game: Game, job: Job) => (isSoon(game, job) ? job.hours - 1 : job.hours);

export function openJobs(game: Game): Job[] {
  return game.jobs.filter(
    ({ id, day, client }) =>
      day <= game.day + LOOK_AHEAD && !game.done.some((done) => done.id === id) && !hasLeft(game.pressures[client])
  );
}

export function play(game: Game, move: Move): Game {
  if (isOver(game)) return game;
  if (move.type === 'do') {
    const job = openJobs(game).find(({ id }) => id === move.id);
    if (!job || price(game, job) > game.hours) return game;
    return {
      ...game,
      hours: game.hours - price(game, job),
      done: [...game.done, { id: job.id, early: isSoon(game, job) }],
    };
  }
  const late = openJobs(game).filter((job) => !isSoon(game, job));
  const pressures = game.pressures.map((pressure, client) => {
    if (hasLeft(pressure)) return pressure;
    const drop = late.filter((job) => job.client === client).reduce((sum, job) => sum + job.drop, 0);
    return Math.max(LEAVES_AT, Math.min(BEST, pressure - drop + (drop === 0 ? CALM : 0)));
  });
  return { ...game, day: game.day + 1, hours: HOURS, pressures, history: [...game.history, pressures] };
}

export function score({ pressures }: Game): number {
  return Math.round(pressures.reduce((sum, pressure) => sum + pressure, 0) / pressures.length);
}

export type Strategy = (game: Game) => Move;

export const worstFirst: Strategy = (game) => {
  const [next] = openJobs(game)
    .filter((job) => !isSoon(game, job) && price(game, job) <= game.hours)
    .toSorted((a, b) => game.pressures[a.client] - game.pressures[b.client] || b.drop - a.drop || a.id - b.id);
  return next ? { type: 'do', id: next.id } : { type: 'sleep' };
};

export const lookAhead: Strategy = (game) => {
  const [next] = openJobs(game)
    .filter((job) => price(game, job) <= game.hours)
    .toSorted((a, b) => b.drop / price(game, b) - a.drop / price(game, a) || a.day - b.day || a.id - b.id);
  return next ? { type: 'do', id: next.id } : { type: 'sleep' };
};

export function playOut(game: Game, strategy: Strategy): Game {
  let current = game;
  while (!isOver(current)) current = play(current, strategy(current));
  return current;
}

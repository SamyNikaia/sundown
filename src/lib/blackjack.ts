import { randomInt } from 'node:crypto';

export type Card = { rank: Rank; suit: Suit };
export type Rank =
  | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9' | '10'
  | 'J' | 'Q' | 'K' | 'A';
export type Suit = '♠' | '♥' | '♦' | '♣';

export type HandState = {
  deck: Card[];
  player: Card[];
  dealer: Card[];
  /** true once the dealer's hole card has been revealed (player stood, busted, or got blackjack). */
  revealed: boolean;
};

const RANKS: Rank[] = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const SUITS: Suit[] = ['♠','♥','♦','♣'];

export function freshDeck(decks = 6): Card[] {
  const out: Card[] = [];
  for (let d = 0; d < decks; d++) {
    for (const r of RANKS) {
      for (const s of SUITS) out.push({ rank: r, suit: s });
    }
  }
  // Fisher–Yates with crypto-grade randomness
  for (let i = out.length - 1; i > 0; i--) {
    const j = randomInt(0, i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function cardValue(rank: Rank): number {
  if (rank === 'A') return 11;
  if (rank === 'K' || rank === 'Q' || rank === 'J') return 10;
  return Number(rank);
}

export function handTotal(cards: Card[]): { total: number; soft: boolean } {
  let total = 0;
  let aces = 0;
  for (const c of cards) {
    total += cardValue(c.rank);
    if (c.rank === 'A') aces++;
  }
  while (total > 21 && aces > 0) {
    total -= 10;
    aces--;
  }
  return { total, soft: aces > 0 };
}

export function isBlackjack(cards: Card[]): boolean {
  return cards.length === 2 && handTotal(cards).total === 21;
}

export function draw(state: HandState): Card {
  const c = state.deck.shift();
  if (!c) throw new Error('deck exhausted');
  return c;
}

export function dealInitial(state: HandState): void {
  state.player.push(draw(state));
  state.dealer.push(draw(state));
  state.player.push(draw(state));
  state.dealer.push(draw(state));
}

export function playerHit(state: HandState): void {
  state.player.push(draw(state));
}

/** Dealer stands on all 17 (including soft). */
export function dealerPlay(state: HandState): void {
  state.revealed = true;
  while (handTotal(state.dealer).total < 17) {
    state.dealer.push(draw(state));
  }
}

export type Outcome = 'WON' | 'LOST' | 'PUSH' | 'BLACKJACK';

export function settle(state: HandState): Outcome {
  const p = handTotal(state.player).total;
  const d = handTotal(state.dealer).total;
  const playerBJ = isBlackjack(state.player);
  const dealerBJ = isBlackjack(state.dealer);
  if (playerBJ && dealerBJ) return 'PUSH';
  if (playerBJ) return 'BLACKJACK';
  if (dealerBJ) return 'LOST';
  if (p > 21) return 'LOST';
  if (d > 21) return 'WON';
  if (p > d) return 'WON';
  if (p < d) return 'LOST';
  return 'PUSH';
}

/** Returns the amount credited back to the player given the original bet and outcome. */
export function payoutFor(bet: number, outcome: Outcome): number {
  switch (outcome) {
    case 'BLACKJACK': return Math.floor(bet * 2.5); // 3:2 + stake
    case 'WON':       return bet * 2;               // 1:1 + stake
    case 'PUSH':      return bet;                   // refund stake
    case 'LOST':      return 0;
  }
}

/** Hide dealer hole card for the client when the hand is still live. */
export function publicView(state: HandState, revealHole = false) {
  const dealer = revealHole || state.revealed
    ? state.dealer
    : state.dealer.slice(0, 1).concat({ rank: '?' as Rank, suit: '?' as Suit });
  return {
    player: state.player,
    playerTotal: handTotal(state.player).total,
    dealer,
    dealerTotal: (revealHole || state.revealed) ? handTotal(state.dealer).total : null,
    revealed: revealHole || state.revealed,
    deckLeft: state.deck.length,
  };
}

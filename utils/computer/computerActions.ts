 
import type { Game } from '@/types/game';
import type { Player } from '@/types/player';
import type { Action } from '@/types/action';
import type { TokenColor } from '@/types/tokensColorForTake';

import {
  colors,
  canBuy,
  getScoredCards,
  getBestCards,
} from './computerLogic';

export const getTokensToReturn = (
  computer: Player
): TokenColor[] => {
  const amount = computer.totalTokens - 10;

  const tokens: TokenColor[] = [];

  const sortedColors = [...colors].sort(
    (a, b) => computer.tokens[b] - computer.tokens[a]
  );

  for (const color of sortedColors) {
    const available = computer.tokens[color];
    const count = Math.min(available, amount - tokens.length);

    for (let i = 0; i < count; i++) {
      tokens.push(color);
    }

    if (tokens.length === amount) break;
  }

  return tokens;
};

export const getReservedCardToBuy = (
  computer: Player
): Action | null => {
  const card = computer.reservedCards.find((card) =>
    canBuy(card, computer)
  );

  if (!card) return null;

  return {
    action: 'Buy card',
    cardId: card.id,
  };
};

export const getBoardCardToBuy = (
  cards: ReturnType<typeof getBestCards>,
  computer: Player
): Action | null => {
  const card = cards.find((card) => canBuy(card, computer));

  if (!card) return null;

  return {
    action: 'Buy card',
    cardId: card.id,
  };
};

export const getNeededColors = (
  cards: ReturnType<typeof getBestCards>
): TokenColor[] => {
  const neededColors = new Set<TokenColor>();

  for (const card of cards) {
    const need = card.needForBuying;

    for (const color of colors) {
      if (need[color] > 0) {
        neededColors.add(color);
      }
    }
  }

  return [...neededColors];
};

export const getTokensToTake = (
  game: Game,
  computer: Player,
  cards: ReturnType<typeof getBestCards>
): TokenColor[] => {
  const neededColors = getNeededColors(cards);

  const availableNeeded = colors.filter(
    (color) =>
      game.tokens[color] > 0 &&
      neededColors.includes(color)
  );

  const otherAvailable = colors.filter(
    (color) =>
      game.tokens[color] > 0 &&
      !neededColors.includes(color)
  );

  const availableColors = [
    ...availableNeeded,
    ...otherAvailable,
  ];

  return availableColors.slice(0, 3);
};

export const getCardToReserve = (
  cards: ReturnType<typeof getBestCards>
): Action => {
  if (!cards.length) {
    return {
      action: 'Reserve card',
      level: 'level1',
      cardId: undefined,
    };
  }

  return {
    action: 'Reserve card',
    cardId: cards[0].id,
    level: undefined,
  };
};

export const getComputerMove = (
  game: Game | null,
  computer: Player | undefined
): Action | null => {

  if (!game || !computer) return null;

  if (computer.totalTokens > 10) {
    return {
      action: 'Return tokens',
      tokens: getTokensToReturn(computer),
    };
  }

  const scoredCards = getScoredCards(game, computer);
  const bestCards = getBestCards(scoredCards);

  const reservedMove = getReservedCardToBuy(computer);

  if (reservedMove) return reservedMove;

  const buyingMove = getBoardCardToBuy(
    bestCards,
    computer
  );

  if (buyingMove) return buyingMove;

  if ( computer.totalTokens > 8 ) {
    if (computer.reservedCards.length === 3) {
      const tokens = getTokensToTake(game, computer, bestCards);

      if (tokens.length) {
        return {
          action: 'Take tokens',
          tokens,
        };
      }
    }

    return getCardToReserve(bestCards);
  }

  const tokens = getTokensToTake(
    game,
    computer,
    bestCards
  );

  if (tokens.length) {
    return {
      action: 'Take tokens',
      tokens,
    };
  }

  return getCardToReserve(bestCards);
};

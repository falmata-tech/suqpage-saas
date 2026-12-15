export const marketSwitchPositionKey = 'africmade-market-switch-position';

export type MarketSwitchPosition = {
  inToolbar: boolean;
  setInToolbar: (next: boolean) => void;
};

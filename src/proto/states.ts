// What each screen's designed states show (KAN-96: every screen has empty, loading
// and error states). The designs live in the artboards (design/dc), switched by the
// `variant` prop; these notes explain them in the prototype's side panel.

import type { Variant } from './devices';
import { careStates } from './states/care';
import { consultStates } from './states/consult';
import { shopStates } from './states/shop';
import { vetStates } from './states/vet';
import { welcomeStates } from './states/welcome';
import { vetApp_joinStates } from './states/vetapp-join';
import { vetApp_patientsStates } from './states/vetapp-patients';
import { vetApp_consultvetStates } from './states/vetapp-consultvet';
import { vetApp_moneyStates } from './states/vetapp-money';
import { vetApp_profileStates } from './states/vetapp-profile';

export type StateNotes = Partial<Record<Exclude<Variant, 'default'>, string>>;

export const STATE_NOTES: Record<string, StateNotes> = {
  ...welcomeStates,
  ...careStates,
  ...vetStates,
  ...consultStates,
  ...shopStates,
  ...vetApp_joinStates,
  ...vetApp_patientsStates,
  ...vetApp_consultvetStates,
  ...vetApp_moneyStates,
  ...vetApp_profileStates,
};

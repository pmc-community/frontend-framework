import Card from '@mui/material/Card';

import { HOCBuild } from '../../../helpers/HOCBuilder';
import { cardLightGreyBackgroundProps } from '../../../props/mui/cards/cards';

export const CardLightGreyBackground = HOCBuild(cardLightGreyBackgroundProps)(Card);
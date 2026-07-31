import Drawer from '@mui/material/Drawer';

import '../../../styles/components/drawers/drawer-left-full-width.scss';
import { leftFullWidthDrawer, leftFullWidthDrawerExt } from '../../../helpers/HOCBuilder';
import { leftFullWidthProps } from '../../../props/mui/drawers/drawers';

export const DrawerLeftFullWidth = leftFullWidthDrawer(leftFullWidthProps)(Drawer);
export const DrawerLeftFullWidthExt = leftFullWidthDrawerExt(leftFullWidthProps)(Drawer);

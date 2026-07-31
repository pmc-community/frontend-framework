import Box from '@mui/material/Box';
import Divider from "@mui/material/Divider";

import '../../../styles/components/boxes/box-flex-space-between-p16.scss'

import { HOCBuild } from '../../../helpers/HOCBuilder';
import { 
    flexSpaceBetween16pxPadding, 
    defaultSimpleBox, 
    simpleFlexBox, 
    simpleFlexGrowBoxProps, 
    simpleFlexBoxContentCenterProps 
} from '../../../props/mui/boxes/boxes';

// this will create a Box and will give it ihs_drawer_header CSS class
// will also render a divider after the header
// do not forget to give a null argument for the beforeComponent if using afterComponent
export const DrawerHeader = HOCBuild(flexSpaceBetween16pxPadding, 'ihs_drawer_header', null, <Divider />)(Box);
export const DrawerBody = HOCBuild(defaultSimpleBox)(Box);

export const SimpleFlexBox =  HOCBuild(simpleFlexBox)(Box);
export const SimpleFlexBoxContentCenter =  HOCBuild(simpleFlexBoxContentCenterProps)(Box);
export const SimpleBox =  HOCBuild({})(Box);
export const SimpleBoxFillSpace =  HOCBuild(simpleFlexGrowBoxProps)(Box);

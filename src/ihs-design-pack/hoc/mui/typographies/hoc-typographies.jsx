import Typography from "@mui/material/Typography";

import '../../../styles/components/typographies/demibold-text.scss'

import { HOCBuild } from '../../../helpers/HOCBuilder';
import { 
    drawerTitleProps, 
    drawerSubtitleProps, 
    subTitleProps, 
    boldTextProps, 
    blueTextProps 
} from '../../../props/mui/typographies/typographies';

export const DrawerTextTitle = HOCBuild(drawerTitleProps, 'ihs_drawer_title')(Typography);
export const DrawerTextSubTitle = HOCBuild(drawerSubtitleProps)(Typography);

export const SubTitle = HOCBuild(subTitleProps)(Typography);
export const BoldText = HOCBuild(boldTextProps)(Typography);
export const BlueBodyText = HOCBuild(blueTextProps)(Typography);
export const NormalText = HOCBuild({})(Typography);
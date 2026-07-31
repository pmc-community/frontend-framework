import Button from "@mui/material/Button";
import IconButton from "@mui/material/IconButton";
import SettingsIcon from "@mui/icons-material/Settings";
import CloseIcon from "@mui/icons-material/Close";
import CancelIcon from '@mui/icons-material/Cancel';
import StopCircleIcon from '@mui/icons-material/StopCircle';

import { smallButtonWithLink, smallButton, HOCBuild } from '../../../helpers/HOCBuilder';

import '../../../styles/components/buttons/button-black-regular.scss'
import '../../../styles/components/buttons/button-green-regular.scss'
import '../../../styles/components/buttons/button-blue-regular.scss'
import '../../../styles/components/typographies/white-link.scss'

import { 
    btnSmall, 
    settingsBtnProps, 
    regularCloseBtnProps,
    smallKillButtonProps,
    smallStopButtonProps 
} from '../../../props/mui/buttons/buttons';

import { defaultLink } from '../../../props/mui/typographies/typographies';

export const ButtonLinkSmallBlack = smallButtonWithLink(btnSmall, 'buttonBlackRegular', defaultLink, 'whiteLink')(Button);
export const ButtonLinkSmallGreen = smallButtonWithLink(btnSmall, 'buttonGreenRegular', defaultLink, 'whiteLink')(Button);
export const ButtonSmallBlue = smallButtonWithLink(btnSmall, 'buttonBlueRegular', defaultLink, 'whiteLink')(Button);

export const LargeSettingsButton = HOCBuild(settingsBtnProps, null, null, null, <SettingsIcon fontSize='large' />)(IconButton);
export const RegularCloseButton = HOCBuild(regularCloseBtnProps, null, null, null, <CloseIcon />)(IconButton);
export const AdminDrawerCloseButton = HOCBuild(regularCloseBtnProps, null, null, null, <CloseIcon sx={{zIndex: 1210, color: '#fff', position: 'fixed', top: '16px', right: '16px'}}/>)(IconButton);

export const SmallKillButton = HOCBuild(smallKillButtonProps, null, null, null, <CancelIcon />)(IconButton);
export const SmallStopButton = HOCBuild(smallStopButtonProps, null, null, null, <StopCircleIcon />)(IconButton);


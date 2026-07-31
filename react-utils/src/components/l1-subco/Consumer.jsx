import { Component } from "react";
import ReduxStoreConnector from "../../redux-connector/store-connector";
import { connect } from "react-redux";

import {  ResponsiveGridContainer, ResponsiveGrid4Cols } from "../../ihs-design-pack/hoc/mui/grids/hoc-grids";
import { SimpleFlexBox, SimpleBoxFillSpace } from "../../ihs-design-pack/hoc/mui/boxes/hoc-boxes";
import { SubTitle, BoldText, BlueBodyText } from "../../ihs-design-pack/hoc/mui/typographies/hoc-typographies";
import { CardLightGreyBackground } from "../../ihs-design-pack/hoc/mui/cards/cards";
import CardContent from '@mui/material/CardContent';

class Consumer extends Component {

  constructor(props) {
    super(props);
    const { os, browser, device } = props.ihsAppCommon.ihs_settings.consumer;
    this.os = os;
    this.browser = browser;
    this.device = device;
  }

  cardContent(type) {
    let v1='', v2='';
    let l1='', l2='';
    switch (type) {
      case 'System':
        v1 = this.os.os;
        v2 = this.os.version;
        l1 = 'OS';
        l2 = 'Version';
        break;

      case 'Device':
        v1 = this.device.deviceType;
        v2 = this.device.orientation;
        l1 = 'Type';
        l2 = 'Layout';
        break;

      case 'Browser':
        v1 = this.browser.browserName;
        v2 = this.browser.fullVersion;
        l1 = 'Name';
        l2 = 'Version';
        break;
    }

    return (
      <CardLightGreyBackground>
        <CardContent>
          <SubTitle>{type}</SubTitle>

          <SimpleFlexBox>
            <BoldText sx={{mr: 1}}>{l1}:</BoldText>
            <BlueBodyText>{v1}</BlueBodyText>
          </SimpleFlexBox>

          <SimpleFlexBox>
            <BoldText sx={{mr: 1}}>{l2}:</BoldText>
            <BlueBodyText>{v2}</BlueBodyText>
          </SimpleFlexBox>
          
        </CardContent>
      </CardLightGreyBackground>
    );
  }

  render() {
    return (
      
      <SimpleBoxFillSpace>
        <ResponsiveGridContainer>
          <ResponsiveGrid4Cols>{this.cardContent('System')}</ResponsiveGrid4Cols>
          <ResponsiveGrid4Cols>{this.cardContent('Device')}</ResponsiveGrid4Cols>
          <ResponsiveGrid4Cols>{this.cardContent('Browser')}</ResponsiveGrid4Cols>
        </ResponsiveGridContainer>
      </SimpleBoxFillSpace>

    );
  }
}

const reduxConnector = new ReduxStoreConnector(Consumer);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(Consumer);
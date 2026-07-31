import { Component, createRef } from "react";
import ReduxStoreConnector from "./redux-connector/store-connector";
import { connect } from "react-redux";

import { styled } from "@mui/material/styles";
import { withTheme } from "./ihs-design-pack/helpers/uilities";

import { DrawerLeftFullWidthExt, DrawerLeftFullWidth } from './ihs-design-pack/hoc/mui/drawers/hoc-drawers';
import { DrawerHeader, DrawerBody } from "./ihs-design-pack/hoc/mui/boxes/hoc-boxes";
import { DrawerTextTitle, DrawerTextSubTitle } from "./ihs-design-pack/hoc/mui/typographies/hoc-typographies";
import { LargeSettingsButton, AdminDrawerCloseButton } from './ihs-design-pack/hoc/mui/buttons/hoc-buttons';

import AdminInnerDrawer from "./components/AdminInnerDrawer";

class IHSAppAdmin extends Component {
  
  // after mounting, this.drawerRef.current is the live instance of HOC's component that receive it as parameter
  // this approach must be used only for HOCs providing default methods (like drawers that always provides open/close methods)
  // when using HOCs which only render elements, createRef approach is not needed
  drawerRef = createRef(); 

  render() {
    return (
      <> {/* we render a react fragment to not be necessary to wrap everything in a parent element like a div*/}

        {/* Settings Button */}
        <LargeSettingsButton onClick={() => this.drawerRef.current.openDrawer()} />
        
        {/* Drawer */}
        {/* ref points now to the specific class instance that DrawerLeftFullWidthExt resolves to at this JSX position 
          * HEADS UP!!!
          * when using this kind of HOCs, the component state must be updated with the generic setter exposed by the HOC
          * like: this.drawerRef.current.updateState({ <some state data> });
        */} 
        <DrawerLeftFullWidthExt ref={this.drawerRef}>  
          <DrawerHeader sx={{ px: '10px', pt: '10px' }}>
            <DrawerTextTitle></DrawerTextTitle>
            <AdminDrawerCloseButton onClick={() => this.drawerRef.current.closeDrawer()}/>
          </DrawerHeader>

          <DrawerBody sx={{ p: '1rem' }}>
              <AdminInnerDrawer />
          </DrawerBody>
        </DrawerLeftFullWidthExt>

      </>
    );
  }
}

const reduxConnector = new ReduxStoreConnector(withTheme(IHSAppAdmin));
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(withTheme(IHSAppAdmin));
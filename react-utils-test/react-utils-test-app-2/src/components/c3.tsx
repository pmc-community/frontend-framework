import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";
import { loadMessage, getDeviceTypeAndOrientation } from "../helpers/utilities";

import { useEffect } from "react";

type Props = any;

const C3: React.FC<Props> = (props) => {

    // use for test purposes
    //console.log(props); 

    const { store, ihsRUApp1Actions } = props; // <-- decompose to get only what you need in the component

    const { deviceType } = getDeviceTypeAndOrientation();

    const testMessageBtnStyle: React.CSSProperties = { 
      borderRadius: '3px', 
      paddingLeft: '24px',
      paddingRight: '24px',
      paddingTop: '6px',
      paddingBottom: '6px', 
      margin: '2px'
    };

    const simpleParaStyle: React.CSSProperties = {
      padding: '5px',
      margin: 0,
      color: '#ccc'
    };

    const sectionStyle: React.CSSProperties = {
      display:  deviceType === 'desktop' ? 'flex' : 'block', 
      alignItems: 'start',
      marginTop: '20px',
      marginBottom: '20px',
      //justifyContent: 'space-between'
    }

    const counterStyle: React.CSSProperties = {
      background: '#663399',
      paddingTop: '3px',
      paddingBottom: '3px',
      paddingLeft: '10px',
      paddingRight: '10px',
      borderRadius: '3px',
      color: '#fff',
      borderColor: '#9B51E0',
      borderWidth: '2px', 
      borderStyle: 'solid',
      margin: '2px',
      width: '6rem',
      textAlign: 'center'
    }

    const counterSectionStyle: React.CSSProperties = {
      display:  'flex', 
      alignItems: 'start',
      marginTop: '20px',
      marginBottom: '20px',
      //justifyContent: 'space-around'
    }


    const handleClick = async () => {
        store.messageUtilities.broadcastMessage(0, import.meta.env.VITE_APP_NAME, '', await loadMessage('6'));
    };

    const handle_counters_up_click = () => {
        ihsRUApp1Actions.ruApp1_C3ToC1_Action();
        ihsRUApp1Actions.ruApp1_C3ToC2_Action(); 
    };
    
    const handle_counters_reset_click = () => {
        ihsRUApp1Actions.ruApp1_C3ToC1_0_Action();
        ihsRUApp1Actions.ruApp1_C3ToC2_0_Action(); 
    };

    const  handle_counters_down_click = () => {
        ihsRUApp1Actions.ruApp1_C3ToC1_D_Action();
        ihsRUApp1Actions.ruApp1_C3ToC2_D_Action(); 
    };

    useEffect(() => {

    }, []); // runs once on mount

    return (
      <div>ruApp2 C3</div>
    );
};

C3.displayName = 'C3'; // <-- MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION
export default C3;

// code for connected to redux
const reduxConnector = new ReduxConnector(C3);

if (!reduxConnector.connector) {
    console.error(
        "[ReduxConnector] connector is undefined. " +
        "Ensure the store host is mounted and dispatching " +
        `'${import.meta.env.VITE_LISTEN_TO_GET_STORE_CONNECTOR}' ` +
        "synchronously in response to " +
        `'${import.meta.env.VITE_ASK_FOR_STORE_CONNECTOR}'.`
    );
}

const connectorInstance = reduxConnector.connector
    ? new reduxConnector.connector(C3)
    : null;

export const C3_KEY = {
    component: connectorInstance
        ? connect(
              connectorInstance.allProps,
              connectorInstance.allDispatch
          )(C3)
        : C3,
    target: import.meta.env.VITE_C3_TARGET,
};


import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";
import { loadMessage, getDeviceTypeAndOrientation } from "../helpers/utilities";

type Props = any;
type State = {};


class C2 extends React.Component<Props, State> {

  static displayName = 'C2'; //MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION

  constructor(props: Props) {
    super(props);
  }

  handleClick = async () => {
      this.props.store.messageUtilities.broadcastMessage(0, import.meta.env.VITE_APP_NAME, '', await loadMessage('5'));
  };

   handle_counters_up_click = () => {
    this.props.ihsRUApp1Actions.ruApp1_C2ToC1_Action();
    this.props.ihsRUApp1Actions.ruApp1_C2ToC3_Action(); 
  };

    handle_counters_reset_click = () => {
    this.props.ihsRUApp1Actions.ruApp1_C2ToC1_0_Action();
    this.props.ihsRUApp1Actions.ruApp1_C2ToC3_0_Action(); 
  };

  handle_counters_down_click = () => {
    this.props.ihsRUApp1Actions.ruApp1_C2ToC1_D_Action();
    this.props.ihsRUApp1Actions.ruApp1_C2ToC3_D_Action(); 
  };

  render() {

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

    return (
      <div>
        <h5 style={{ textAlign:'left', fontWeight: '700' }}>{import.meta.env.VITE_APP_NAME}: Component 2</h5>
        <p style={{ textAlign: "left" }}>Class component</p>

        <hr />
        <div style={{ textAlign: "left" }}>
          <div style={sectionStyle}>
            <button  
              onClick={this.handleClick} 
              style={testMessageBtnStyle}>
              Message
            </button>
            <p style={simpleParaStyle}>Testing message hub, check console too...</p>
          </div>
          <hr />
          <p style={simpleParaStyle}>Each of the buttons below will modify the counters values in the other 2 components</p>
          <div style={ sectionStyle }>
            <button style={testMessageBtnStyle} onClick={this.handle_counters_up_click}>Counter +</button>
            <button style={testMessageBtnStyle} onClick={this.handle_counters_down_click}>Counter -</button>
            <button style={testMessageBtnStyle} onClick={this.handle_counters_reset_click}>Counter 0</button>
          </div>

          <div style={ counterSectionStyle }>
            <p style={ counterStyle }>c1: { this.props.ruApp1Root.ihsRUApp1.countC1ToC2 ? this.props.ruApp1Root.ihsRUApp1.countC1ToC2 : 0 }</p>
            <p style={ counterStyle }>c3: { this.props.ruApp1Root.ihsRUApp1.countC3ToC2 ? this.props.ruApp1Root.ihsRUApp1.countC3ToC2 : 0 }</p>
          </div>

        </div>
      </div>
    );
  }
}

export default C2;

const reduxConnector = new ReduxConnector(C2);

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
    ? new reduxConnector.connector(C2)
    : null;

export const C2_KEY = {
    component: connectorInstance
        ? connect(connectorInstance.allProps, connectorInstance.allDispatch)(C2)
        : C2,
    target: import.meta.env.VITE_C2_TARGET,
};

// code for not connected to redux
/*
export const C2_KEY = {
    component: C2,
    target: import.meta.env.VITE_C2_TARGET,
};
*/
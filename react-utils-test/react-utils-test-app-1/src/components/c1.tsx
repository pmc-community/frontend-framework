import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";

import { loadMessageSync, getDeviceTypeAndOrientation } from "../helpers/utilities";
import { CTest1 } from '../lib/worker-test';

type Props = any;
type State = {};

class C1 extends React.Component<Props, State> {

  static displayName = 'C1'; //MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION
  worker1 = null;

  constructor(props: Props) {
    super(props);
    // use for test purposes
    console.log(this.props)
  }

  handleClick = () => {
    this.props.store.messageUtilities.broadcastMessage(
      0,
      import.meta.env.VITE_APP_NAME,
      '',
      loadMessageSync('4')
    );
    // this now runs immediately, NOT gated behind loadMessage resolving
    this.props.ihsAppCommonActions.testCounter();

  };

  handle_counters_up_click = async () => {
    this.props.ihsRUApp1Actions.ruApp1_C1ToC2_Action();
    this.props.ihsRUApp1Actions.ruApp1_C1ToC3_Action();

    // starting a worker in a certain condition
    const state = this.props.store.getState();
    const c1toc2= state.ruApp1Root.ihsRUApp1.countC1ToC2;
    if (c1toc2 == 10 && import.meta.env.VITE_WORKERS_ENABLED === 'true') {    
      const worker =new this.props.store.workerUtilities.MyWorker(
          new(this.props.store.storeUtilities.connectClassToRedux(CTest1, this.props.store))(this.props.store),
          'worker-1.js', 
          import.meta.env.VITE_APP_NAME
        );
      await worker.ready;
      this.worker1 = worker;
      
    }

    if (c1toc2 == 12 && import.meta.env.VITE_WORKERS_ENABLED === 'true') {
      if (this.worker1) {
        this.props.store.workerUtilities.terminateWorker(this.worker1);
        this.worker1 = null;
      }
    }

  };

  handle_counters_reset_click = () => {
    this.props.ihsRUApp1Actions.ruApp1_C1ToC2_0_Action();
    this.props.ihsRUApp1Actions.ruApp1_C1ToC3_0_Action(); 
  };

  handle_counters_down_click = () => {
    this.props.ihsRUApp1Actions.ruApp1_C1ToC2_D_Action();
    this.props.ihsRUApp1Actions.ruApp1_C1ToC3_D_Action();
    
    // stopping a worker in a certain condition
    const state = this.props.store.getState();
    const c1toc2= state.ruApp1Root.ihsRUApp1.countC1ToC2;
    if (c1toc2 == 10 && import.meta.env.VITE_WORKERS_ENABLED === 'true') {
      if (this.worker1) {
        this.props.store.workerUtilities.terminateWorker(this.worker1);
        this.worker1 = null;
      }
    }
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
      textAlign: 'center',
      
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
        <h5 style={{ textAlign:'left', fontWeight: '700' }}>{import.meta.env.VITE_APP_NAME}: Component 1</h5>
        <p style={{ textAlign: "left" }}>Class component</p>

        <hr />
        <div style={{ textAlign: "left" }}>
          <div style={ sectionStyle }>
            <button onClick={this.handleClick} style={testMessageBtnStyle}>
              Message
            </button>
            <p style={simpleParaStyle}>Testing message hub, check console too...</p>
          </div>
          <hr />
          <p style={simpleParaStyle}>Each of the buttons below will modify the counters values in the other 2 components</p>
          <div style={ sectionStyle }>
            <button style={testMessageBtnStyle} onClick={this.handle_counters_up_click}>Counter +</button>
            <button style={testMessageBtnStyle} onClick={this.handle_counters_down_click}>Counter -</button>
            <button style={testMessageBtnStyle} onClick={this. handle_counters_reset_click}>Counter 0</button>
          </div>

          <div style={ counterSectionStyle }>
            <p style={ counterStyle }>c2: { this.props.ruApp1Root.ihsRUApp1.countC2ToC1 ? this.props.ruApp1Root.ihsRUApp1.countC2ToC1 : 0 }</p>
            <p style={ counterStyle }>c3: { this.props.ruApp1Root.ihsRUApp1.countC3ToC1 ? this.props.ruApp1Root.ihsRUApp1.countC3ToC1 : 0 }</p>
          </div>
        </div>
      </div>
    );
  }
}

// exports regular component
export default C1;

// exports redux connected component
const reduxConnector = new ReduxConnector(C1);

if (!reduxConnector.connector) {
    console.error(
        "[ReduxConnector] connector is undefined. " +
        "Ensure the store host is mounted and dispatching " +
        `'${import.meta.env.VITE_LISTEN_TO_GET_STORE_CONNECTOR}' ` +
        "synchronously in response to " +
        `'${import.meta.env.VITE_ASK_FOR_STORE_CONNECTOR}'.`
    );
}

// comment the code and un-comment the next sequence to export components not connected to redux

// code for redux connected components
const connectorInstance = reduxConnector.connector
    ? new reduxConnector.connector(C1)
    : null;

export const C1_KEY = {
    component: connectorInstance
        ? connect(connectorInstance.allProps, connectorInstance.allDispatch)(C1)
        : C1,
    target: import.meta.env.VITE_C1_TARGET,
};

// code for not connected to redux
/*
export const C1_KEY = {
    component: C1,
    target: import.meta.env.VITE_C1_TARGET,
};
*/

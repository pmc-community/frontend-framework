import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";

type Props = any;
type State = {};

class C1 extends React.Component<Props, State> {

  static displayName = 'C1'; //MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION

  constructor(props: Props) {
    super(props);
    console.log(this.props)
  }

  render() {
  
    return (
      <div>ruApp2 C1</div>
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
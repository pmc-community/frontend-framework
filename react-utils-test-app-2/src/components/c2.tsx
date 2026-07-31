import React from "react";
import ReduxConnector from "../helpers/redux-connector";
import { legacy_connect as connect } from "react-redux";

type Props = any;
type State = {};

class C2 extends React.Component<Props, State> {

  static displayName = 'C2'; //MANDATORY, TO PRESERVE THE COMPONENT NAME DURING MINIFICATION

  constructor(props: Props) {
    super(props);
  }

  render() {
  
    return (
      <div>ruApp2 C2</div>
    );
  }
}

// exports regular component
export default C2;

// exports redux connected component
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

// comment the code and un-comment the next sequence to export components not connected to redux

// code for redux connected components
const connectorInstance = reduxConnector.connector
    ? new reduxConnector.connector(C2)
    : null;

export const C2_KEY = {
    component: connectorInstance
        ? connect(connectorInstance.allProps, connectorInstance.allDispatch)(C2)
        : C2,
    target: import.meta.env.VITE_C2_TARGET,
};


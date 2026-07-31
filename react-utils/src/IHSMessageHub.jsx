import React, { Component } from "react";
import IHSMessage from '../src/ihs-message/ihs-message';
import { uuid } from "./helpers/utilities";

// in index.jsx:
// mess = e.detail (the message retrieved from the listener on VITE_MESSAGE_HUB_LISTEN_FOR_MESSAGES)
// IHSMessageHub data={mess}
// IHSMessage gets the data prop of the IHSMessageHub
class IHSMessageHub extends Component {
  componentDidMount() {
    const MESSAGE_HUB_TOKEN = uuid();
    document.getElementById(import.meta.env.VITE_MESSAGE_HUB_ROOT_TARGET)?.setAttribute(import.meta.env.VITE_MESSAGE_HUB_SESSION_TOKEN_ATTR, MESSAGE_HUB_TOKEN);
  }
  render() { return (<IHSMessage data={this.props.data} />); }
}

export default IHSMessageHub;
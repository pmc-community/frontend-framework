import { Component } from "react";
import { connect } from "react-redux";

// THE STORE SHALL BE IMPORTED AS BELOW IN ORDER TO BE PASSED TO OTHER CLASSES
// WHEN PASSING AS PROPS IN index.js IS NOT COMPLETE SINCE OTHER STUFF IS ADDED LATER
import { IHSBEStore } from "./redux-common/ihs-be-store";
import * as actions from  './redux-actions/types';

import ReduxStoreConnector from "./redux-connector/store-connector";
import { MyWorker } from "./workers/my-worker";

import { uuid } from './helpers/utilities';
import {getDeviceTypeAndOrientation, getBrowserInfo, getOSAndVersion} from './helpers/utilities';

class IHSBackendStore extends Component {

  constructor(props) {
    super(props);
    this.handleWindowLoad = this.handleWindowLoad.bind(this);
  }

  componentWillUnmount() {
    window.removeEventListener('load', this.handleWindowLoad);
  }

  async componentDidMount() {
    if (IHSBEStore) {
      //console.log(this.props)
      this.props.ihsAppCommonActions.initRepo();
      this.props.ihsWAFCommonActions.connectedApp({name: import.meta.env.VITE_APP_NAME, type: 'base', components:[], workers: []});

      const SESSION_TOKEN = uuid();
      document.getElementById(import.meta.env.VITE_ROOT_TARGET)?.setAttribute(import.meta.env.VITE_STORE_SESSION_TOKEN_ATTR, SESSION_TOKEN);

      //this.props.utilities.broadcastMessage(1, import.meta.env.VITE_APP_NAME);

      // listen to other apps that wants to use IHSBEStore
      // and provides the store when requested
      // THIS LIMITS THE NUMBER OF STORE INSTANCES, ALL APPS WILL USE THE SAME REDUX STORE
      document.addEventListener(import.meta.env.VITE_LISTEN_FOR_STORE_REQUESTS, (e) => {
        const who = e.detail.who;
        const sessionToken = e.detail.sessionToken;
        const replyEvent = e.detail.replyEvent;

        if (sessionToken !== SESSION_TOKEN) {
          //console.warn(`[${import.meta.env.VITE_APP_NAME}] Rejected store request from: ${who}`);
          this.props.utilities.broadcastMessage(81, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return; // silent drop — don't dispatch anything
        }

        // Validate replyEvent is a non-empty string and not something like "click" or "submit"
        if (typeof replyEvent !== 'string' || replyEvent.length < 10) {
          this.props.utilities.broadcastMessage(81, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return; // silent drop — don't dispatch anything
        };

        const grantedConsumers = new Set();
        const requestTimestamps = new Map();
        const now = Date.now();
        const last = requestTimestamps.get(who) ?? 0;

        if (grantedConsumers.has(who)) {
          this.props.utilities.broadcastMessage(81, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return;
        };

        // no more than 1 request for store from an app in 500ms
        if (now - last < 500) {
          this.props.utilities.broadcastMessage(83, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return;
        }

        requestTimestamps.set(who, now);
        grantedConsumers.add(who);

        document.dispatchEvent(
          new CustomEvent(replyEvent, { detail: { who: who, content: IHSBEStore, connector: ReduxStoreConnector, utilities: this.props.utilities } })
        );
      });

      const CONNECTOR_TOKEN = uuid();
      document.getElementById(import.meta.env.VITE_ROOT_TARGET)?.setAttribute(import.meta.env.VITE_STORE_CONNECTOR_TOKEN_ATTR, CONNECTOR_TOKEN);

      document.addEventListener(import.meta.env.VITE_LISTEN_FOR_STORE_CONNECTOR_REQUESTS, (e) => {
        const who = e.detail.who;
        const connectorToken = e.detail.connectorToken;
        const connectorReplyEvent = e.detail.connectorReplyEvent;
        const component = e.detail.component;
        const consumer = `${who.trim()}/${component.trim()}`;

        if (connectorToken !== CONNECTOR_TOKEN) {
          this.props.utilities.broadcastMessage(82, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return;
        }

        if (typeof connectorReplyEvent !== 'string' || connectorReplyEvent.length < 10) {
          this.props.utilities.broadcastMessage(82, import.meta.env.VITE_APP_NAME, `app: ${who}`, null);
          return;
        }

        const grantedConsumers = new Set();
        const requestTimestamps = new Map();
        const now = Date.now();
        const last = requestTimestamps.get(consumer) ?? 0;

        if (grantedConsumers.has(consumer)) {
          this.props.utilities.broadcastMessage(84, import.meta.env.VITE_APP_NAME, `app: ${consumer}`, null);
          return;
        };

        // no more than 1 request for connector from an app component in 500ms
        if (now - last < 500) {
          this.props.utilities.broadcastMessage(85, import.meta.env.VITE_APP_NAME, `app: ${consumer}`, null);
          return;
        }

        requestTimestamps.set(consumer, now);
        grantedConsumers.add(consumer);

        document.dispatchEvent(
          new CustomEvent(connectorReplyEvent, { detail: { who: who, connector: ReduxStoreConnector } }));
      });

      // workers support
      
      if (document.readyState === 'complete') {
        this.handleWindowLoad();
      } else {
        window.addEventListener('load', this.handleWindowLoad);
      }

      // device, browser, os data
      const os = await getOSAndVersion();
      const device = getDeviceTypeAndOrientation();
      const browser = (getBrowserInfo());

      const action = {
        type: actions.IHS_CONSUMER_INFO,
        payload: {
          os: os,
          browser: browser,
          device: device
        }
      };

      IHSBEStore.dispatch(action);

    }
    else this.props.utilities.broadcastMessage(3, import.meta.env.VITE_APP_NAME);
  }

  handleWindowLoad() {
    if (IHSBEStore) {
      // loads the web workers support
      if (new MyWorker(false, false, import.meta.env.VITE_APP_NAME).activationTestResult) {
        
        // Create the global registry only once
        // workers objects cannot be kept in redux store because cannot be cloned in store dispatch actions
        // and will raise '... cannot be cloned' error when used in dispatch(action) as action.payload
        window.__IHS_WORKERS__ = window.__IHS_WORKERS__ || [];

        this.props.utilities.broadcastMessage(13, import.meta.env.VITE_APP_NAME);
      }
      else this.props.utilities.broadcastMessage(14, import.meta.env.VITE_APP_NAME);

    }
  }

  render() { if (IHSBEStore) return false; }
}

const reduxConnector = new ReduxStoreConnector(IHSBackendStore);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(IHSBackendStore);
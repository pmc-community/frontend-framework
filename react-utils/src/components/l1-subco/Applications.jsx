import { Component } from "react";
import ReduxStoreConnector from "../../redux-connector/store-connector";
import { connect } from "react-redux";

import Application from './l2-subco/Application';

class Applications extends Component {
  
  constructor(props) {
    super(props);
    this.getApps();
    this.isSingleStoreApp = this.apps.length === 1 && this.apps[0].name === import.meta.env.VITE_APP_NAME
      ? true
      : false;
  }

  getApps = () => {
    this.apps = this.props.ihsWAFCommon.apps
  }

  render() {
    return (
      <>
        {this.apps.map((app) => (
            <div key={app.name}>
              <Application app = {app} isSingleStoreApp = {this.isSingleStoreApp}/>
            </div>
        ))}
      </>
    );
  }
}

const reduxConnector = new ReduxStoreConnector(Applications);
export default connect(reduxConnector.allProps, reduxConnector.allDispatch)(Applications);
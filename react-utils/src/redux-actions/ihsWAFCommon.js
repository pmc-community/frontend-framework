import * as actions from "./types";
import { deepSanitize } from '../helpers/utilities';

export const connectedApp = (appInfo) => (dispatch) => {
    dispatch({ type: actions.IHS_CONNECTED_APP, payload: appInfo });
}

export const connectedComponent = (componentInfo) => (dispatch) => {
    dispatch({ type: actions.IHS_CONNECTED_COMPONENT, payload: componentInfo });
}

export const registerAppWorkers = (appWorkers) => (dispatch) => {
    dispatch({ type: actions.IHS_REGISTER_APP_WORKERS, payload: appWorkers });
}



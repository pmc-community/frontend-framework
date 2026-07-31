import * as actions from "../redux-actions/types";
import GetInitialState from "../helpers/GetInitialState";
import * as reducerActions from "../redux-actions/ihsWAFCommon";
import * as helpers from "../helpers/private-utilities";
import { deepSanitize } from '../helpers/utilities';

// WAF = Web App Framework

function ihsWAFCommonReducer(
    state = new GetInitialState('ihsWAFCommonReducer').initialState,
    action
) {

    let connectedApps = state.apps ?? []; 
    let appExists;
    let appObj;
    let appName;
    let sanitizedPayload;

    switch (action.type) {
        
        case actions.IHS_REGISTER_APP_WORKERS:
            sanitizedPayload = deepSanitize(action.payload);
            
            appName = sanitizedPayload.name ?? null;
            if (!appName) return state;

            const workers = sanitizedPayload.workers;
            appExists = connectedApps.filter(app => app.name === appName).length;
            if ( appExists === 1 ) {
                appObj = connectedApps.filter(app => app.name === appName)[0];
                appObj.workers = workers;
            }
            else appObj = 
                {
                    name: appName,
                    components: [],
                    workers: workers
                };
            
            connectedApps = connectedApps.filter(app => app.name !== appName);
            connectedApps.push(appObj);
            return {
                ...state,
                apps: connectedApps
            };

        case actions.IHS_CONNECTED_APP:
            const sanitizedPayloadName = deepSanitize(action.payload.name);
            sanitizedPayload = deepSanitize(action.payload);
            if (connectedApps.some(app => app.name === sanitizedPayloadName)) {
                connectedApps = connectedApps.filter(app => app.name !== sanitizedPayloadName);
            }
            connectedApps.push(sanitizedPayload);
            return {
                ...state,
                apps: connectedApps
            };

        case actions.IHS_CONNECTED_COMPONENT: 
            const componentInfo = deepSanitize(action.payload);

            appName = componentInfo.app ?? null;
            if (!appName) return state;

            const componentName = componentInfo.componentName ?? null;
            if (!componentName) return state;

            const componentRootDiv = componentInfo.componentRootDiv ?? null;

            const componentData = {
                name: componentName,
                rootDiv: componentRootDiv
            };

            appExists = connectedApps.filter(app => app.name === appName).length;
            if ( appExists === 1 ) appObj = connectedApps.filter(app => app.name === appName)[0];
            else appObj = 
                {
                    name: appName,
                    components: [],
                    workers: []
                };
            
            let compArr = appObj.components;
            compArr = compArr.filter(comp => comp.name !== componentName);
            compArr.push(componentData);

            appObj.components = compArr;
            
            connectedApps = connectedApps.filter(app => app.name !== appName);
            connectedApps.push(appObj);
            
            return {
                ...state,
                apps: connectedApps
            };

        default:
            return state;
    }
}

// keep stable name (important for your dynamic system)
Object.defineProperty(ihsWAFCommonReducer, "name", {
    value: "ihsWAFCommonReducer"
});

// 🔴 REQUIRED for Vite dynamic imports
export default ihsWAFCommonReducer;

// metadata export stays unchanged
export const ihsWAFCommonReducer_redInfo =
    helpers.reducerInformation(ihsWAFCommonReducer, true, reducerActions);
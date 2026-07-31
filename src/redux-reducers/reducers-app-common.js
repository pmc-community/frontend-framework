import * as actions from "../redux-actions/types";
import GetInitialState from "../helpers/GetInitialState";
import * as reducerActions from "../redux-actions/ihsRuntimeRepoActions";
import * as helpers from "../helpers/private-utilities";
import { deepSanitize } from '../helpers/utilities';
import { z } from "zod";

function ihsAppCommonReducer(
    state = new GetInitialState('ihsAppCommonReducer').initialState,
    action
) { 
    switch (action.type) {

        case actions.IHS_INIT_REPO:
            return {
                ...state,
                ihs_settings: {
                    ...state.ihs_settings,
                    repo_init: "redux store init success",
                }
            };

        case actions.IHS_COUNTER_TEST:
           return {
                ...state,
                ihs_settings: {
                    ...state.ihs_settings,
                    counter: typeof state.ihs_settings.counter === 'undefined'
                        ? 1 
                        : state.ihs_settings.counter + 1
                }
            };
        
        case actions.IHS_CONSUMER_INFO: {
            const consumerInfo = deepSanitize(action.payload);

            const ConsumerInfoSchema = z.object({
                os: z.object({
                    os: z.string(),
                    version: z.string(),
                    source: z.string(),
                }),
                browser: z.object({
                    browserName: z.string(),
                    fullVersion: z.string(),
                }),
                device: z.object({
                    deviceType: z.string(),
                    orientation: z.string(),
                }),
            });

            if (!consumerInfo) return state;
            if (typeof consumerInfo !== "object") return state;
            const result = ConsumerInfoSchema.safeParse(consumerInfo);
            if (!result.success) return state;

            return {
                ...state,
                ihs_settings: {
                    ...state.ihs_settings,
                    consumer: consumerInfo
                }
            };

        }

        default:
            return state;
    }
}

// keep name stable
Object.defineProperty(ihsAppCommonReducer, "name", {
    value: "ihsAppCommonReducer"
});

// 🔴 IMPORTANT: EXPORT THE REDUCER
export default ihsAppCommonReducer;

// metadata export (unchanged)
export const ihsAppCommonReducer_redInfo =
    helpers.reducerInformation(ihsAppCommonReducer, true, reducerActions);
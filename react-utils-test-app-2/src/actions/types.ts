// ruApp1Settings reducer (react-utils-test\react-utils-test-app-1\src\reducers\reducers-ru-app1-settings.js)
import { formattedAppName} from '../helpers/utilities';

//export const IHS_RU_APP2_SETTINGS_DEFAULT = "IHS_RU_APP2_SETTINGS_DEFAULT";
//export const IHS_RU_APP2_REGISTER_WORKERS_RESULTS = "IHS_RU_APP2_REGISTER_WORKERS_RESULTS";
//export const IHS_RU_APP2_UPDATE_WORKER_RESULT = "IHS_RU_APP2_UPDATE_WORKER_RESULT";

export const ACTIONS = {
    [`IHS_${formattedAppName}_SETTINGS_DEFAULT`]: `IHS_${formattedAppName}_SETTINGS_DEFAULT`,
    [`IHS_${formattedAppName}_REGISTER_WORKERS_RESULTS`]: `IHS_${formattedAppName}_REGISTER_WORKERS_RESULTS`,
    [`IHS_${formattedAppName}_UPDATE_WORKER_RESULT`]: `IHS_${formattedAppName}_UPDATE_WORKER_RESULT`,
};
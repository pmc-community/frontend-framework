import { ACTIONS } from "./types";
import { formattedAppName } from "../helpers/utilities";

export const defaultRUApp1SettingsAction = () => (dispatch: any) => {
    dispatch({ type: ACTIONS[`IHS_${formattedAppName}_SETTINGS_DEFAULT`], payload: null });
};

export const defaultRUApp1RegisterWorkersResults = (workers: any) => (dispatch: any) => {
    dispatch({ type: ACTIONS[`IHS_${formattedAppName}_REGISTER_WORKERS_RESULTS`], payload: workers });
};

export const defaultRUApp1UpdateWorkerResult = (workerResult: any) => (dispatch: any) => {
    dispatch({ type: [`IHS_${formattedAppName}_UPDATE_WORKER_RESULT`], payload: workerResult });
};
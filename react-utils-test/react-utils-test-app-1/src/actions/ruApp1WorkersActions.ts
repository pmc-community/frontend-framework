import * as actions from "./types";

export const defaultRUApp1SettingsAction = () => (dispatch: any) => {
    dispatch({ type: actions.IHS_RU_APP_1_SETTINGS_DEFAULT, payload: null });
};

export const defaultRUApp1RegisterWorkersResults = (workers: any) => (dispatch: any) => {
    dispatch({ type: actions.IHS_RU_APP1_REGISTER_WORKERS_RESULTS, payload: workers });
};

export const defaultRUApp1UpdateWorkerResult = (workerResult: any) => (dispatch: any) => {
    dispatch({ type: actions.IHS_RU_APP1_UPDATE_WORKER_RESULT, payload: workerResult });
};
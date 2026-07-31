import * as actions from "./types";

export const initRepo = () => (dispatch) => {
    dispatch({ type: actions.IHS_INIT_REPO, payload: null });
};

export const testCounter = () => (dispatch) => {
    dispatch({ type: actions.IHS_COUNTER_TEST, payload: null });
}

export const setConsumerInfo = (info) => (dispatch) => {
    dispatch({ type: actions.IHS_CONSUMER_INFO, payload: info });
}
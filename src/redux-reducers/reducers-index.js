import { persistReducer } from "redux-persist";

import storageImport from "redux-persist/lib/storage";
const storage = storageImport.default ?? storageImport;

import autoMergeLevel2Module from "redux-persist/lib/stateReconciler/autoMergeLevel2";
const autoMergeLevel2 = autoMergeLevel2Module.default ?? autoMergeLevel2Module;

import GlobalReducers from "../helpers/GlobalReducers";
import AsyncReducers from "../helpers/AsyncReducers";
import MultipleLoader from "../helpers/MultipleLoader";

import { deepMerge } from "../helpers/store-utilities";

export const allReducers = new MultipleLoader('reducers').output;

// build reducer metadata system
const reducersInfo = new GlobalReducers(allReducers);

export const reducers = reducersInfo.globalReducers;

// custom reconciler to merge deeper state - more than autoMergeLevel2 which handles 2 levels
function deepStateReconciler(inboundState, originalState) {
    if (!inboundState) return originalState ?? {};
    return deepMerge(originalState ?? {}, inboundState);
}

const persistConfig = {
    key: import.meta.env.VITE_REDUX_STORAGE_KEY, // Vite env fix
    storage,
    whitelist: reducersInfo.whitelist,
    blacklist: reducersInfo.blacklist,
    stateReconciler: deepStateReconciler, // instead of autoMergeLevel2
};

export function injectAsyncReducer(
    store,
    asyncReducerInfo,
    actionsList,
    nested,
    nestedPersistence,
    nestedReducerName
) {
    new AsyncReducers(
        store,
        reducers,
        persistConfig,
        asyncReducerInfo,
        actionsList,
        nested,
        nestedPersistence,
        nestedReducerName
    );
}

export default persistReducer(
    persistConfig,
    AsyncReducers.createReducer(reducers, {})
);
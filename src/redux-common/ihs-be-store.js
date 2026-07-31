import { createStore, applyMiddleware, compose } from "redux";
import thunk from "redux-thunk";
import { persistStore } from "redux-persist";
// sync all instances of the store regardless of tabs and/or applications that uses the common store 
// any update of the store/state from any tab or app is reflected everywhere
import { createStateSyncMiddleware, initStateWithPrevTab } from "redux-state-sync";

import persistReducer from "../redux-reducers/reducers-index";

import { additionalStoreInfo } from '../helpers/private-utilities';

export const reduxStateSyncConfig = {
    blacklist: [
        'persist/PERSIST',
        'persist/REHYDRATE',
        'persist/PAUSE',
        'persist/FLUSH',
        'persist/PURGE',
    ],
    channel: import.meta.env.VITE_REDUX_SYNC_CHANNEL,
};

const middleware = [thunk, createStateSyncMiddleware(reduxStateSyncConfig)];

export const IHSBEStore = window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__
    ? createStore(
        persistReducer,
        {},
        compose(applyMiddleware(...middleware), window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__ && window.__REDUX_DEVTOOLS_EXTENSION_COMPOSE__())
    )
    : createStore(
        persistReducer,
        {},
        compose(applyMiddleware(...middleware))
    );

// attaching additional information to the store
// example: adding action types to be check duplicates when injecting async reducers or
// adding the reducers injector to be used by external apps for injecting their reducers
additionalStoreInfo(IHSBEStore);

// when open a new tab, the store in the new tab is loaded
// with the current state from the originating tab
initStateWithPrevTab(IHSBEStore);

export const IHSBEPersistentStore = persistStore(IHSBEStore);
IHSBEStore.persistor = IHSBEPersistentStore;


// ---------------------------------------------------------------------------
// Store observer
// ---------------------------------------------------------------------------

function getStateDiff(oldState, newState, path = []) {
    const changes = [];

    const oldKeys = oldState && typeof oldState === 'object' ? Object.keys(oldState) : [];
    const newKeys = newState && typeof newState === 'object' ? Object.keys(newState) : [];
    const allKeys = new Set([...oldKeys, ...newKeys]);

    for (const key of allKeys) {
        const currentPath = [...path, key];
        const oldVal = oldState?.[key];
        const newVal = newState?.[key];

        const oldIsObj = oldVal !== null && typeof oldVal === 'object' && !Array.isArray(oldVal);
        const newIsObj = newVal !== null && typeof newVal === 'object' && !Array.isArray(newVal);

        if (!(key in (oldState ?? {}))) {
            changes.push({ fullPath: currentPath, op: 'add', oldValue: undefined, newValue: newVal });
        } else if (!(key in (newState ?? {}))) {
            changes.push({ fullPath: currentPath, op: 'del', oldValue: oldVal, newValue: undefined });
        } else if (oldIsObj && newIsObj) {
            changes.push(...getStateDiff(oldVal, newVal, currentPath));
        } else if (oldVal !== newVal) {
            changes.push({ fullPath: currentPath, op: 'mod', oldValue: oldVal, newValue: newVal });
        }
    }

    return changes;
}

export const setObserveStore = (eventName = import.meta.env.VITE_STORE_STATE_CHANGE, target = window) =>
    (dispatch, getState) => {
        let previousState = getState();

        const unsubscribe = IHSBEStore.subscribe(() => {
            const currentState = getState();
            const changes = getStateDiff(previousState, currentState);

            if (changes.length > 0) {
                target.dispatchEvent(
                    new CustomEvent(eventName, {
                        detail: changes,
                        bubbles: true,
                        cancelable: false,
                    })
                );
            }

            previousState = currentState;
        });

        return unsubscribe;
    };

// auto-start the observer — runs for the entire lifetime of the app
IHSBEStore.dispatch(setObserveStore());

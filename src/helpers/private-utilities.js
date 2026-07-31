import * as actionTypes from '../redux-actions/types';
import { injectAsyncReducer, reducers } from "../redux-reducers/reducers-index";
import { getReduxStoreReducerInformation } from './store-utilities';
import * as storeUtilities from './store-utilities';
import * as workerUtilities from '../workers/my-worker';
import { broadcastMessage } from './utilities';

import { getClassNameFromString, deepSanitize, stripAndSanitize, isSafeUrl } from './utilities';

import { SpinnerGrey20px, SpinnerGrey12Segments } from '../ihs-preloaders/ihs-preloaders';

import { initStateWithPrevTab } from "redux-state-sync";

export const reducerInformation = (reducer, persistence, actions) => {
    return {
        function: reducer,
        get name() { return this.function.name },
        persistent: persistence,
        get stateKey() { return this.name.substring(0, this.name.length - 7); },
        actions: actions
    };
}

export const additionalStoreInfo = (store) => {
    store.staticReducers = reducers;
    store.asyncReducers = {};
    store.asyncReducersInfo = {};
    store.injectAsyncReducer = injectAsyncReducer;
    store.actionTypes = {};
    let tempActionType = {};
    Object.keys(actionTypes).forEach((actionType) => {
        tempActionType[actionType] = actionTypes[actionType];
        store.actionTypes = { ...store.actionTypes, ...tempActionType };
    });

    store.storeUtilities = storeUtilities;
    store.workerUtilities = workerUtilities;

    const messageUtilities = {
        broadcastMessage: broadcastMessage
    };
    store.messageUtilities = messageUtilities;

    const preloaderUtilities = {
        SpinnerGrey20px: SpinnerGrey20px, 
        SpinnerGrey12Segments: SpinnerGrey12Segments
    };
    store.preloaderUtilities = preloaderUtilities;

    store.generalUtilities = {
        deepSanitize: deepSanitize,
        stripAndSanitize: stripAndSanitize,
        isSafeUrl: isSafeUrl
    }

}

//WORKER SUPPORT FUNCTIONS
export function cloneObjectForWorker(obj) {
    var clone = {};
    for (var i in obj) {
        if (typeof (obj[i]) === 'object' && obj[i] !== null) {
            clone[i] = cloneObjectForWorker(obj[i]);
        }
        else {
            if (typeof obj[i] === 'function') clone[i] = fn_string(obj[i]);
            else clone[i] = obj[i];
        }
    }
    return clone;
}


// filter useless props and methods before sending the object to the worker
export function filterObjectForWorker(obj) {
    const staticKeysToBeRemoved = obj.reduxConnected
        ? ['utilities', 'store', 'workerMessageHandler', 'workerMethodsHandler']
        : ['utilities', 'store', 'data', 'workerMessageHandler', 'workerMethodsHandler'];
    const staticReducersToBeRemoved = [];
    const asyncReducersToBeRemoved = [];

    const staticReducers = getReduxStoreReducerInformation('staticReducers');
    if (staticReducers) Object.keys(staticReducers).forEach((reducer) => { staticReducersToBeRemoved.push(reducer + 'Actions'); });

    const asyncReducers = getReduxStoreReducerInformation('asyncReducers');
    if (asyncReducers) Object.keys(asyncReducers).forEach((reducer) => { asyncReducersToBeRemoved.push(reducer + 'Actions'); });

    [...staticKeysToBeRemoved, ...staticReducersToBeRemoved, ...asyncReducersToBeRemoved].forEach((key) => { delete obj[key]; });
    return obj;
}

// DECOMPOSES A FUNCTION IN ORDER TO BE PASSED TO A WORKER
// WILL BE COMPOSED BACK INSIDE THE WORKER
export function fn_string(fn) {
    var name = fn.name;
    fn = fn.toString();

    return {
        type: 'function',
        name: name,
        args: fn.substring(fn.indexOf("(") + 1, fn.indexOf(")")),
        body: fn.substring(fn.indexOf("{") + 1, fn.lastIndexOf("}"))
    }
}

//modify constructor - NOT USED
const workerHandler = "\nif (typeof this.setWorkersMethods === 'function') this.setWorkersMethods(); \nconst controller = new AbortController(); \ndocument.addEventListener(this.id_messageFromWorker, (e) => {console.log(e.detail);\nif (e.detail.workerStatus !== 'work_in_progress') controller.abort();}, { signal: controller.signal });\n";
const simpleConstructor = 'constructor() {\n' + workerHandler + '\n}';

export function modifyConstructorForWorker(cls) {

    const cls_string = fn_string(cls.prototype.constructor).body;
    let newCls = 'class ' + getClassNameFromString(cls.toString()) + '{\n' + buildNewConstructorBody(cls_string) + '\n}';
    return newCls;
}

function buildNewConstructorBody(oldConstructorBody) {
    let newConstructor = oldConstructorBody.toString().trim();
    if (newConstructor.indexOf(workerHandler) > 0) return newConstructor;
    // eslint-disable-next-line 
    let constructorPos = newConstructor.indexOf('constructor');
    // eslint-disable-next-line 
    if (constructorPos === -1) return simpleConstructor + newConstructor;
    let startPosition = newConstructor.indexOf('{', constructorPos) + 1;
    // eslint-disable-next-line 
    return newConstructor.substring(0, startPosition) + workerHandler + newConstructor.substr(startPosition);
}


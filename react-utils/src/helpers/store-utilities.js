import ReduxStoreConnector from '../redux-connector/store-connector';
import * as util from '../helpers/utilities';
import { IHSBEStore } from '../redux-common/ihs-be-store';

export class ReduxConnectedClass { constructor(originalClass, store) { return connectClassToRedux(originalClass, store); } }

/*
export function connectClassToRedux(cls) {
    const conn = new ReduxStoreConnector(cls);
    console.log(conn)
    Object.assign(cls.prototype, { ...conn.allActions, ...{ utilities: util } });
    Object.assign(cls.prototype, { store: IHSBEStore });
    const className = util.getClassNameFromString(cls.toString());
    Object.assign(cls.prototype, { originClass: className ? className : 'UNKNOWN' });
    Object.assign(cls.prototype, { data: cls.prototype.store.getState() });
    Object.assign(cls.prototype, { reduxConnected: true });
    delete cls.prototype.instanceId;

    const instanceId = util.uuid();
    Object.assign(cls.prototype, { instanceId: instanceId });

    delete cls.prototype.id_messageFromWorker;
    Object.assign(cls.prototype, { id_messageFromWorker: import.meta.env.VITE_ID_MESSAGE_TO_CALLER_PREFIX + className + '_' + instanceId });

    const instanceTimestamp = Date.now();
    Object.assign(cls.prototype, { instanceTimestamp: instanceTimestamp });

    console.log(new cls())
    return cls;
}
*/

export function connectClassToRedux(cls, store) {
    const conn = new ReduxStoreConnector(cls);    
    const className = util.extractOriginClass(cls.toString());
    const wrapped = class extends cls {
        constructor(...args) {
            super(...args);

            Object.keys(this).forEach(key => {
                if (this[key] === undefined) delete this[key];
            });

            Object.assign(this, conn.allActions);
            this.utilities = util;
            this.store = store;
            this.originClass = className ? className : 'UNKNOWN';
            this.reduxConnected = true;
            this.data = store.getState();

            delete this.instanceId;
            this.instanceId = util.uuid();

            delete this.id_messageFromWorker;
            this.id_messageFromWorker =
                import.meta.env.VITE_ID_MESSAGE_TO_CALLER_PREFIX
                + className + '_'
                + this.instanceId;

            this.instanceTimestamp = Date.now();
        }
    };

    Object.defineProperty(wrapped, 'name', { value: cls.name });

    // Copy all methods from cls.prototype to wrapped.prototype explicitly
    Object.getOwnPropertyNames(cls.prototype).forEach(name => {
        if (name !== 'constructor') {
            Object.defineProperty(
                wrapped.prototype,
                name,
                Object.getOwnPropertyDescriptor(cls.prototype, name)
            );
        }
    });

    //console.log('cls.prototype methods:', Object.getOwnPropertyNames(cls.prototype));
    //console.log('wrapped.prototype methods:', Object.getOwnPropertyNames(wrapped.prototype));

    return wrapped;
}

export class ReduxDisconnectedClass { constructor(connectedClass) { return disconnectClassFromRedux(connectedClass); } }

export function disconnectClassFromRedux(cls) {
    delete cls.prototype.instanceId;
    const instanceId = util.uuid();
    Object.assign(cls.prototype, { instanceId: instanceId });

    delete cls.prototype.instanceTimestamp;
    const instanceTimestamp = Date.now();
    Object.assign(cls.prototype, { instanceTimestamp: instanceTimestamp });

    const className = util.getClassNameFromString(cls.toString());
    Object.assign(cls.prototype, { originClass: className ? className : 'UNKNOWN' });

    delete cls.prototype.id_messageFromWorker;
    Object.assign(cls.prototype, { id_messageFromWorker: import.meta.env.VITE_ID_MESSAGE_TO_CALLER_PREFIX + className + '_' + instanceId });

    Object.assign(cls.prototype, { reduxConnected: false });

    const staticKeysToBeRemoved = ['utilities', 'store', 'data'];
    const staticReducersToBeRemoved = [];
    const asyncReducersToBeRemoved = [];

    const staticReducers = IHSBEStore.staticReducers;
    if (staticReducers) Object.keys(staticReducers).forEach((reducer) => { staticReducersToBeRemoved.push(reducer + 'Actions'); });

    const asyncReducers = IHSBEStore.asyncReducers;
    if (asyncReducers) Object.keys(asyncReducers).forEach((reducer) => { asyncReducersToBeRemoved.push(reducer + 'Actions'); });

    [...staticKeysToBeRemoved, ...staticReducersToBeRemoved, ...asyncReducersToBeRemoved].forEach((key) => { delete cls.prototype[key]; });
    return cls;
}

export function getReduxStoreReducerInformation(reducerType) {
    return typeof IHSBEStore[reducerType] === 'undefined' ? false : IHSBEStore[reducerType];
}

function isObject(v) {
    return v && typeof v === "object" && !Array.isArray(v);
}

export function deepMerge(target, source) {
    if (!isObject(target)) return source;
    if (!isObject(source)) return target;

    const result = { ...target };

    for (const key of Object.keys(source)) {
        const t = target[key];
        const s = source[key];

        if (isObject(t) && isObject(s)) {
            result[key] = deepMerge(t, s);
        } else {
            result[key] = s;
        }
    }

    return result;
}

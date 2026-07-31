import MultipleLoader from './MultipleLoader';
import * as actionTypes from '../actions/types';
import { loadMessage } from '../helpers/utilities';

type ReducerInfoFunction = (
    reducerFn: unknown,
    persist: unknown,
    actions: unknown
) => unknown;

type ReducerInjectFunction = (
    store: unknown,
    reducers: unknown[],
    actions: Record<string, unknown>,
    nested: boolean,
    nestedPersistence: unknown,
    nestedReducerName: string | null
) => void;

type BroadcastMessageFunction = (
    code: number,
    appName: string,
    customMessage: string,
    messageObj: any
) => void;

class MyReducers {
    reducersList: unknown[];
    nestedReducerName: string | null = null;
    broadcastMessageFunction: Function;

    constructor(
        callType: unknown,
        store: unknown,
        reducerInformationFunction: ReducerInfoFunction,
        reducerInjectFunction: ReducerInjectFunction,
        broadcastMessageFunction: BroadcastMessageFunction,
        nested: boolean,
        nestedPersistence: unknown
    ) {
        this.reducersList = this.getReducersList(
            reducerInformationFunction
        );

        this.broadcastMessageFunction = broadcastMessageFunction;
        
        if (callType && this.reducersList.length > 0) {
        
            this.nestedReducerName = nested
                ? this.getNestedReducerName()
                : null;

            this.injectReducers(
                store,
                this.reducersList,
                reducerInjectFunction,
                nested,
                nestedPersistence,
                this.nestedReducerName
            );

        }
    }

    async init() {
        const message = await loadMessage("3");
        this.broadcastMessageFunction(0, import.meta.env.VITE_APP_NAME, '', message);
    }

    getNestedReducerName(): string {
        return import.meta.env.VITE_APP_NAME + 'Root';
    }

    getReducersList(
        redInfoFn: ReducerInfoFunction
    ): unknown[] {
        const myReducers = (
            new MultipleLoader('reducers').output as Record<
                string,
                {
                    function: unknown;
                    persist: unknown;
                    actions: unknown;
                }
            >
        );

        const myReducersList: unknown[] = [];

        Object.keys(myReducers).forEach((reducer) => {
            myReducersList.push(
                redInfoFn(
                    myReducers[reducer].function,
                    myReducers[reducer].persist,
                    myReducers[reducer].actions
                )
            );
        });

        return myReducersList;
    }

    injectReducers(
        store: any,
        redList: unknown[],
        injector: ReducerInjectFunction,
        nestedRed: boolean,
        nestedPer: unknown,
        nestedRedName: string | null
    ): void {
        const myActions = this.getMyActions();

        injector(
            store,
            redList,
            myActions,
            nestedRed,
            nestedPer,
            nestedRedName
        );

        store.storeUtilities.initTabSync?.();
    }

    getMyActions(): Record<string, unknown> {
        let result: Record<string, unknown> = {};
        const tempActionType: Record<string, unknown> = {};

        Object.keys(actionTypes).forEach((actionType) => {
            tempActionType[actionType] =
                actionTypes[actionType as keyof typeof actionTypes];

            result = {
                ...result,
                ...tempActionType,
            };
        });

        return result;
    }
}

export default MyReducers;
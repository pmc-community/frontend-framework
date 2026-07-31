import * as actions from '../actions/types';
import * as reducerActions from '../actions/ruApp1Actions';

function ihsRUApp1Reducer(state: any = {}, action: any) {

    let crtState = state;
    let crt;

    switch (action.type) {

        case actions.IHS_RU_APP_1_DEFAULT:
            return {
                ...state,
                count: typeof state.count === 'undefined' ? 1 : state.count + 1
            };

        // counters from C1
        case actions.IHS_RU_APP_1_C1_TO_C2:
            return {
                ...state,
                countC1ToC2: typeof state.countC1ToC2 === 'undefined' ? 1 : state.countC1ToC2 + 1
            };
        
        case actions.IHS_RU_APP_1_C1_TO_C2_0:
            return {
                ...state,
                countC1ToC2: 0
            };
        
        case actions.IHS_RU_APP_1_C1_TO_C3:
            return {
                ...state,
                countC1ToC3: typeof state.countC1ToC3 === 'undefined' ? 1 : state.countC1ToC3 + 1
            };
        
        case actions.IHS_RU_APP_1_C1_TO_C3_0:
            return {
                ...state,
                countC1ToC3: 0
            };

        case actions.IHS_RU_APP_1_C1_TO_C2_D:
            if (!crtState.countC1ToC2 || typeof crtState.countC1ToC2 === 'undefined') crt = 0;
            else {
                crt = crtState.countC1ToC2;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC1ToC2: crt
            };

        case actions.IHS_RU_APP_1_C1_TO_C3_D:
            
            if (!crtState.countC1ToC3 || typeof state.countC1ToC3 === 'undefined') crt = 0;
            else {
                crt = crtState.countC1ToC3;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC1ToC3: crt
            };
        
        // counters from C2
        case actions.IHS_RU_APP_1_C2_TO_C1:
            return {
                ...state,
                countC2ToC1: typeof state.countC2ToC1 === 'undefined' ? 1 : state.countC2ToC1 + 1
            };
        
        case actions.IHS_RU_APP_1_C2_TO_C1_0:
            return {
                ...state,
                countC2ToC1: 0
            };
        
        case actions.IHS_RU_APP_1_C2_TO_C3:
            return {
                ...state,
                countC2ToC3: typeof state.countC2ToC3 === 'undefined' ? 1 : state.countC2ToC3 + 1
            };
        
        case actions.IHS_RU_APP_1_C2_TO_C3_0:
            return {
                ...state,
                countC2ToC3: 0
            };

        case actions.IHS_RU_APP_1_C2_TO_C1_D:
            
            if (!crtState.countC2ToC1 || typeof state.countC2ToC1 === 'undefined') crt = 0;
            else {
                crt = crtState.countC2ToC1;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC2ToC1: crt
            };

        case actions.IHS_RU_APP_1_C2_TO_C3_D:
            
            if (!crtState.countC2ToC3 || typeof state.countC2ToC3 === 'undefined') crt = 0;
            else {
                crt = crtState.countC2ToC3;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC2ToC3: crt
            };
        
        // counters from C3
        case actions.IHS_RU_APP_1_C3_TO_C1:
            return {
                ...state,
                countC3ToC1: typeof state.countC3ToC1 === 'undefined' ? 1 : state.countC3ToC1 + 1
            };
        
        case actions.IHS_RU_APP_1_C3_TO_C1_0:
            return {
                ...state,
                countC3ToC1: 0
            };

        case actions.IHS_RU_APP_1_C3_TO_C2:
            return {
                ...state,
                countC3ToC2: typeof state.countC3ToC2 === 'undefined' ? 1 : state.countC3ToC2 + 1
            };
        
        case actions.IHS_RU_APP_1_C3_TO_C2_0:
            return {
                ...state,
                countC3ToC2: 0
            };

        case actions.IHS_RU_APP_1_C3_TO_C1_D:
            
            if (!crtState.countC3ToC1 || typeof state.countC3ToC1 === 'undefined') crt = 0;
            else {
                crt = crtState.countC3ToC1;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC3ToC1: crt
            };

        case actions.IHS_RU_APP_1_C3_TO_C2_D:
            
            if (!crtState.countC3ToC2 || typeof state.countC3ToC2 === 'undefined') crt = 0;
            else {
                crt = crtState.countC3ToC2;
                crt = crt -1;
                if (crt < 0) crt = 0
            };

            return {
                ...state,
                countC3ToC2: crt
            };

        default:
            return state;
    }

}

// CAN'T USE THE SAME APPROACH AS FOR THE STATIC REDUCERS (FROM ihs-bes-store)
// (EXPORTING THE _redInfo OBJECT DIRECTILY FROM THE REDUCER JS FILE)
// CAN'T EXPORT THE _redInfo OBJECT FROM THIS JS FILE 
// SINCE THE reducerInformation(...) FUNCTION IS ONLY AVAILABLE IN index.js

// The name of the reducer function shall be enforced because the minified version
// of the compiled bundle will alter this name and this will cause errors when
// further configure the store for the reducer
Object.defineProperty(ihsRUApp1Reducer, "name", { value: 'ihsRUApp1Reducer' });

export const ihsRUApp1Reducer_redInfo = { function: ihsRUApp1Reducer, persist: false, actions: reducerActions };
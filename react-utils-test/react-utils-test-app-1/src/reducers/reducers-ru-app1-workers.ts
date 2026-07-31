import * as actions from '../actions/types';
import * as reducerActions from '../actions/ruApp1WorkersActions';

function ihsRUApp1WorkersReducer(state: any = {}, action: any) {

    switch (action.type) {
        case actions.IHS_RU_APP_1_SETTINGS_DEFAULT:
            return {
                ...state,
                counter: typeof state.counter === 'undefined' ? 0 : state.counter + 1

            };
        
        // register workers
        case actions.IHS_RU_APP1_REGISTER_WORKERS_RESULTS: { // enclose case if need to isolate some variables
            const workers = action.payload.workers;
            if(!Array.isArray(workers)) return state;
            if (workers.length === 0) return state;
            const workersResults = workers.map(worker => ({ name: worker, result: {} }));

            return {
                ...state,
                workersResults: workersResults
            };
        }

        // update the a worker 'work_in_progress' or 'done' result passed to the main thread
        // only if the worker is registered
        case actions.IHS_RU_APP1_UPDATE_WORKER_RESULT: {
            const workersResults = state.workersResults;
            const workerId = action.payload.workerData.workerId ?? null;

            if (!workersResults || !Array.isArray(workersResults) || !workerId) return state;

            const matches = workersResults.filter(w => w.name === workerId);
            if (matches.length !== 1) return state;

            const index = workersResults.findIndex(item => item.name === workerId);

            const updatedWorkerResult = {
                ...workersResults[index],
                result: action.payload.workerData
            };

            const updatedWorkersResults = [
                ...workersResults.slice(0, index),
                updatedWorkerResult,
                ...workersResults.slice(index + 1)
            ];

            return {
                ...state,
                workersResults: updatedWorkersResults
            };
        }
                    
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
Object.defineProperty(ihsRUApp1WorkersReducer, "name", { value: 'ihsRUApp1WorkersReducer' });

export const ihsRUApp1WorkersReducer_redInfo = { function: ihsRUApp1WorkersReducer, persist: true, actions: reducerActions };

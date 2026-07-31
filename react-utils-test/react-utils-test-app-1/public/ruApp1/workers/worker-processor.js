// THIS IS A RESERVED FUNCTION HAVING A RESERVED NAME
// IF MISSING OR RENAMED, THE DATA SEND BY WORKERS TO THE MAIN THREAD CANNOT BE PROCESSED
// workerData IS THE DATA PASSED BY THE WORKER TO THE MAIN THREAD

function workerProcessor(workerData, store) {

    // DATA SENT BY WORKERS TO THE MAIN THREAD CAN BE PROCESSED HERE
    //console.log(workerData);
    
    // redux store is available here, so any action can be dispatched
    //console.log(store);

    // OR CAN BE PROCESSED WITHIN A CLASS CONNECTED (OR NOT) TO REDUX STORE
    // IN ORDER TO HAVE ACCESS TO ALL FEATURES OF THE STORE
    // the class can be renamed as needed, its name is not reserved
    //const wdp = new (new store.storeUtilities.ReduxConnectedClass(WorkerDataProcessor, store))(workerData);
    // store dispatch methods are now available like below
    //console.log(wdp.ihsAppCommonActions);

    // HEADS UP!!!
    // THE STORE IS THE INTEGRATION POINT WITH THE REST OF THE APP
    // ONCE RECEIVING WORKER DATA, IT SHOULD BE POSTED INTO STORE
    // REACT COMPONENTS CAN USE WORKER DATA IMMEDIATELLY
    // NON-REACT PARTS CAN USE THE STORE MODIFICATION NOTIFICATIONS TO DO SOMETHING

    // IN ANY CASE, IT IS NOT RECOMMENDED TO PROCESS THE WORKER DATA HERE
    // IT IS RECOMMENEDED TO POST IT TO STORE AT THIS POINT AND THEN PROCESS IT 
    // IN THE COMPONENT LOGIC OR ON STORE MODIFICATION NOTIFICATIONS
    
    // in this example we dispatch a redux action to update the worker results
    // then, we subscribe to the store modifications and process the results
    const action = {
        type: 'IHS_RU_APP1_UPDATE_WORKER_RESULT',
        payload: {
            workerData: workerData
        }
    }
    
    store.dispatch(action);
}

class WorkerDataProcessor {
    constructor(workerData) {
        this.workerData = workerData;
        // ....
   }

   // ...
}

// MANDATORY CODE
/*
 * since workerProcessor is a reserved name, it may generate conflicts in case of many apps
 * using the workers support provided by the react-utils library
 * so, it will be good to make it available in global scope with a prefix (recommeded to use the app name)
 */
globalThis.ruApp1 = {
    workerProcessor
};

export { workerProcessor };
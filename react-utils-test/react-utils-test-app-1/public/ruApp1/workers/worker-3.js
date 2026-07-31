// MODULE TYPE WORKER
// see react-utils-test-app-1\src\components\cw.tsx, handleWorker3 to see how to trigger it

// imports must be with full file name, incl. extension (js), otherwise the server may return a html page and the worker fails
import { increment } from './helpers/utilities.js' 

async function doWork() {
    console.log(`-------------------WORKER 3/INSTANCE ${worker.workerInstanceId} STARTS HERE------------------------`);

    // REPORTING PRELIMINARY RESULTS TO THE MAIN THREAD (IF NEEDED)
    // Progress bar: values from 0 to caller.maxValue, resetting to 0 after reaching caller.maxValue,
    // repeated for a total of caller.totalCycles cycles.
    let cycle, i;

    for (cycle = 0; cycle < caller.totalCycles; cycle++) {
        for (i = 0; i <= caller.maxValue; i++) {
            const newVal = increment(i);
            if (newVal % 10 === 0) await caller.reportProgress(newVal, ini, worker);
        }
    }

    caller.testMethod('** See you soon in worker 3!');

    console.log(`-------------------WORKER 3/INSTANCE ${worker.workerInstanceId} ENDS HERE------------------------`);

    return i;
}

async function doAbort() {
    // do cleanup if needed
    console.log(`Worker 3/INSTANCE ${worker.workerInstanceId} aborted on request`);
    console.log(`-------------------WORKER 3/INSTANCE ${worker.workerInstanceId} ENDS HERE (ON REQUEST)------------------------`);

    return 0;
}

async function doNewData(newData) {
    console.log(`${newData}/instance: ${worker.workerInstanceId}`);
}

//  MANDATORY CODE FOR ALL WORKERS

// the main thread sends an object (instance of a class) to worker, 
// this class is referenced as caller
// containing data and functions/methods
let caller, worker, result;
let ini, composer, workerInit, workerOnError, workerOnSuccess, workerOnProgress;

let running = false;

onmessage = async (e) => {
    try {

        if (!e.data.type) {

            running = true;

            workerInit = new Function(
                e.data.worker.workerUtils.workerInit.args,
                e.data.worker.workerUtils.workerInit.body
            );

            ini = workerInit(e);
            caller = ini.composer(e.data.class);
            worker = e.data.worker;

            result = await doWork();

            running = false;

            ini.workerOnSuccess(result, caller, worker);
        }

        else if (e.data.type === 'new_data') {

            await doNewData(e.data.newData);

        }

        else if (e.data.type === 'abort') {

            result = await doAbort();

            running = false;

            ini.workerOnAbort(result, caller, worker);

            close();
        }

    } catch (err) {

        ini.workerOnError({
            message: err.message,
            stack: err.stack,
            name: err.name
        }, caller, worker);

        close();
    }
};
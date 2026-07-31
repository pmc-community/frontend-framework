async function doWork() {
    console.log(`-------------------WORKER 1/INSTANCE ${worker.workerInstanceId} STARTS HERE------------------------`);
    // IF THE CALLER CLASS IS CONNECTED TO REDUX STORE, THE WEB WORKER CAN USE METHODS THAT READS FROM REDUX STORE
    // THE WEB WORKER DOES NOT HAVE ACCESS TO METHODS THAT WRITES TO REDUX STORE SINCE ACTIONS AND REDUCRES ARE OUT OF ITS SCOPE
    // redux state is available like this
    console.log(caller.data);
    const mess = (typeof caller.reduxConnected !== 'undefined' && caller.reduxConnected) ? 'from REDUX connected class!' : 'from regular class!';

    // THE WEB WORKER CAN USE THE CALLING CLASS METHODS PASSED TOGETHER WITH THE CLASS
    caller.testMethod('** Welcome to worker 1 ' + mess);

    console.log(caller.testProp);

    console.log(
        'Object received by worker:\noriginClass = ' + caller.originClass +
        '\ninstanceId = ' + caller.instanceId +
        '\ninstanceTimestamp = ' + caller.instanceTimestamp
    );
    console.log(`originClass (${caller.originClass}) is connected to REDUX: ` + caller.reduxConnected);

    // USED TO TEST THE onerror BEHAVIOR OF THE WEB WORKER
    // uncomment next line and ckeck the worker result in redux store to see how it looks like
    // the error must be Type Error in doWork() because the caller class does not have testX method
    //caller.testX('A');
    
    // REPORTING PRELIMINARY RESULTS TO THE MAIN THREAD (IF NEEDED)
    // Progress bar: values from 0 to caller.maxValue, resetting to 0 after reaching caller.maxValue,
    // repeated for a total of caller.totalCycles cycles.
    let cycle, i;
    for (cycle = 0; cycle < caller.totalCycles; cycle++) {
        for (i = 0; i <= caller.maxValue; i++) {
            if (i % 10 === 0) await caller.reportProgress(i, ini, worker);
        }
    }

    caller.testMethod('** See you soon in worker 1!');

    console.log(`-------------------WORKER 1/INSTANCE ${worker.workerInstanceId} ENDS HERE (ON REQUEST)------------------------`);

    return i;
}

async function doAbort() {
    // do cleanup if needed
    console.log('Worker 1/INSTANCE ${worker.workerInstanceId} aborted on request');
    console.log(`-------------------WORKER 1/INSTANCE ${worker.workerInstanceId} ENDS HERE------------------------`);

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
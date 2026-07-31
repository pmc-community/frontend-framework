async function doWork() {
    console.log('-------------------__WORKER_LABEL__ STARTS HERE------------------------');

    // TODO: your worker logic here

    console.log('-------------------__WORKER_LABEL__ ENDS HERE------------------------');

    return null;
}

async function doAbort() {

    // TODO: your worker cleanup logic here
        
    console.log('__WORKER_LABEL__ aborted on request');
    console.log('-------------------__WORKER_LABEL__ ENDS HERE------------------------');
    return 0;
}

async function doNewData(newData) {
    
    // TODO: do something with new data received
    //console.log(newData);
}

// MANDATORY CODE FOR ALL WORKERS
// to create a new worker run  npm run create-worker -- worker_name
// a new worker file named worker_name.js will be created in /public/appName/wokers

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
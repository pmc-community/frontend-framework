import { filterObjectForWorker, cloneObjectForWorker } from '../helpers/private-utilities';
import { IHSBEStore } from '../redux-common/ihs-be-store';
import { broadcastMessage, uuid, checkAppWorkers } from '../helpers/utilities';
import { fn_string } from '../helpers/private-utilities';
import WorkerProcessor from './worker-processor';
import * as actions from '../redux-actions/types';

// MyWorker gets an object (instance of a class) as parameter parentClassInstance
// each object passed to this class has a prop named instanceId that can be used to
// send data to the parentClassInstance

// MyWorker sends data received from worker (preliminary or final results) to an
// external workers-processor that can be customised outside the react app
// the external workers-processor is configured in WorkerProcessor class and loaded
// by IHSBackendStore main component
export class MyWorker {
    constructor(parentClassInstance, workerId, connectedApp, workerType='classic') {
    this.activationTestResult = true; // actually not used but needed to mark that workers are active
    this.baseUrl = window.location.origin;
    this.workerType = workerType;
    this.app = connectedApp;
    this.workerId = workerId;

    this.workerInstance = null;

    // NEW: track the blob URL we create so we can revoke it later (avoids memory leaks)
    this.workerScriptBlobUrl = null;
    this.workerOriginalPath = null;

    this.ready = new Promise((resolve, reject) => {

        // the store has no worker of its own
        if (connectedApp !== import.meta.env.VITE_APP_NAME) {

            // check if the worker is registred
            if (!checkAppWorkers(IHSBEStore, connectedApp, workerId)) {
                reject(new Error(`Worker "${workerId}" is not registered.`));
                return;
            }

            new WorkerProcessor()
                .loadExternalWorkerProcessor(connectedApp)
                .then((processor) => {

                    this.processor = processor;

                    this.workerPath = this.getWorkerPath(workerId, connectedApp);

                    if (!this.workerPath) {
                        broadcastMessage(
                            12,
                            import.meta.env.VITE_APP_NAME,
                            'Worker: ' + workerId
                        );

                        reject(new Error('Worker path not found.'));
                        return;
                    }

                    this.setTheListener(parentClassInstance);

                    this.doTheWork(
                        parentClassInstance,
                        this.workerPath,
                        workerId
                    )
                    .then((worker) => {
                        this.workerInstance = worker;
                        resolve(this);
                    })
                    .catch(reject);
                })
                .catch((err) => {
                    this.workerInstance = null;

                    broadcastMessage(
                        13,
                        import.meta.env.VITE_APP_NAME,
                        'Worker processor load failed for: ' + connectedApp
                    );

                    console.error(err);
                    reject(err);
                });

        } else {
            // preserve current behaviour
            resolve(this);
        }
    });
}

    setTheListener(cl) {

        this.id_messageToCaller = import.meta.env.VITE_MESSAGE_TO_CALLER_PREFIX + cl.originClass + '_' + cl.instanceId;

        const controller = new AbortController();

        // connectClassToRedux sets id_messageFromWorker, see src\helpers\store-utilities.js
        // id_messageFromWorker = import.meta.env.VITE_ID_MESSAGE_TO_CALLER_PREFIX + className + '_' + this.instanceId;
        // id_messageFromWorker = this.id_messageToCaller

        document.addEventListener(cl.id_messageFromWorker, (e) => {
            //console.log(`worker listener set for: ${cl.id_messageFromWorker}`)

            // workerProcessor is the reserved function name for the worker processor function
            // see react-utils-test-app-1\public\ruApp1\workers\worker-processor.js
            // workerProcessor(...) should be one per app
            // in case of multiple workers in same app, the difference shall be made inside workerProcessor(..) 
            // since this function receives also the worker which triggered it when receives preliminary or final worker processing results
            if (typeof this.processor.workerProcessor !== 'function') broadcastMessage(16, import.meta.env.VITE_APP_NAME);
            else {
                // the worker processor is executed
                // basically, here we pass the worker results (preliminary or final) to the worker processor
                this.processor.workerProcessor(e.detail, IHSBEStore);
            }

            // abort worker if the message is not work_in_progress
            if (e.detail.workerStatus !== import.meta.env.VITE_WORKER_MESSAGE_ON_PROGRESS) {
                controller.abort();

                // removing worker instance from the workers register
                window.__IHS_WORKERS__ = window.__IHS_WORKERS__.filter(w => w.workerInstanceId !== this.workerInstanceId);

                // NEW: release the blob URL once the worker is done, otherwise it
                // leaks for the lifetime of the document (revokeObjectURL frees it)
                this.releaseBlobUrl();
            }
        }, { signal: controller.signal });

    }

    // =========================================================================
    // NEW: CORS-safe script loading
    // -------------------------------------------------------------------------
    // `new Worker(url)` throws a SecurityError unless `url` is same-origin,
    // blob:, or data:. Since getWorkerPath() can return a URL pointing at a
    // different app's origin, we can't construct the Worker directly from it.
    //
    // Fix: fetch the script's *source text* (a plain cross-origin GET request,
    // which only needs the server to send `Access-Control-Allow-Origin`, a
    // much lower bar than "allow cross-origin worker creation" which doesn't
    // exist as a browser concept at all) and re-host it locally as a Blob.
    // Blob URLs are always same-origin from the page's point of view, so the
    // Worker constructor accepts them no matter where the script physically
    // lives.
    // =========================================================================

    async fetchWorkerScriptSource(url) {
        let response;
        try {
            response = await fetch(url, { mode: 'cors', credentials: 'omit' });
        } catch (err) {
            // Typically a CORS rejection, network error, or mixed-content block
            throw new Error(`Unable to fetch worker script at "${url}" (${err.message}). ` +
                `Make sure the host serving the worker sends an ` +
                `Access-Control-Allow-Origin header for "${this.baseUrl}".`);
        }

        if (!response.ok) {
            throw new Error(`Worker script request failed for "${url}": ${response.status} ${response.statusText}`);
        }

        return response.text();
    }

    // For classic workers this is a no-op. For module workers, static/dynamic
    // relative imports inside the script (e.g. `import x from './utils.js'`)
    // would otherwise resolve against the blob: URL and break. We rewrite
    // relative specifiers to absolute URLs based on the script's real location.
    resolveRelativeImportsToAbsolute(sourceText, scriptUrl) {
        const base = new URL(scriptUrl, this.baseUrl);

        const rewriteSpecifier = (spec) => {
            if (/^(https?:)?\/\//.test(spec) || spec.startsWith('blob:') || spec.startsWith('data:')) {
                return spec; // already absolute
            }
            if (spec.startsWith('.') || spec.startsWith('/')) {
                return new URL(spec, base).href;
            }
            return spec; // bare specifier (npm package) - can't help with those in a worker
        };

        // import ... from '...'   /  export ... from '...'
        sourceText = sourceText.replace(
            /((?:import|export)(?:[^'"]*?)from\s*['"])([^'"]+)(['"])/g,
            (m, pre, spec, post) => pre + rewriteSpecifier(spec) + post
        );

        // dynamic import('...')
        sourceText = sourceText.replace(
            /(import\(\s*['"])([^'"]+)(['"]\s*\))/g,
            (m, pre, spec, post) => pre + rewriteSpecifier(spec) + post
        );

        return sourceText;
    }

    releaseBlobUrl() {
        if (this.workerScriptBlobUrl) {
            URL.revokeObjectURL(this.workerScriptBlobUrl);
            this.workerScriptBlobUrl = null;
        }
    }

    // Allows external callers (or an explicit shutdown routine) to fully tear
    // down the worker and free the blob URL.
    terminate() {
        if (this.workerInstance) {
            this.workerInstance.terminate();
            this.workerInstance = null;
        }
        window.__IHS_WORKERS__ = (window.__IHS_WORKERS__ || [])
            .filter(w => w.workerInstanceId !== this.workerInstanceId);
        this.releaseBlobUrl();
    }

    async doTheWork(cl, p, wid) {
        if (!window.Worker) {
            broadcastMessage(9, import.meta.env.VITE_APP_NAME);
            throw new Error('Web Workers are not supported in this browser.');
        }

        // ---- CORS FIX: load the script cross-origin, then run it from a blob: URL ----
        let blobUrl;
        try {
            let scriptSource = await this.fetchWorkerScriptSource(p);

            if (this.workerType !== 'classic') {
                scriptSource = this.resolveRelativeImportsToAbsolute(scriptSource, p);
            }

            const blob = new Blob([scriptSource], { type: 'application/javascript' });
            blobUrl = URL.createObjectURL(blob);
        } catch (err) {
            console.error('Worker script load failed (CORS or network issue):', err);
            console.error('Worker URL:', p);
            broadcastMessage(11, import.meta.env.VITE_APP_NAME, 'Worker: ' + p);
            throw err;
        }

        this.workerScriptBlobUrl = blobUrl;
        this.workerOriginalPath = p;

        return new Promise((resolve, reject) => {

            // these functions will be passed to the worker in order to
            // -re-construct the functions/methods contained by the object (composer)
            // - init the worker inside de worker file (workerInit)
            // - report the work-in-progress, work-done or work-error when executing the worker
            // (workerOnError, workerOnSuccess, workerOnProgress)
            // THESE FUNCTIONS MUST BE DEFINED HERE AND ONLY IN THIS FORM
            // IF DEFINED ELSEWHERE AND IMPORTED, WILL JUMP OUT OF THE WORKER SCOPE WHEN WORKER IS ACTIVATED
            function composer(o) {
                function reconstructObject(obj) {
                    var clone = {};
                    for (var i in obj) {
                        if (typeof (obj[i]) === 'object' && obj[i] !== null) {
                            if (obj[i]['type'] === 'function') {
                                // eslint-disable-next-line 
                                clone[i] = new Function(obj[i].args, obj[i].body);
                            }
                            else clone[i] = reconstructObject(obj[i]);
                        }
                        else clone[i] = obj[i];
                    }
                    return clone;
                }
                return reconstructObject(o);
            }

            function workerOnError(errEvent, caller, worker) {
                postMessage(
                    {
                        workerStatus: import.meta.env.VITE_WORKER_MESSAGE_ON_ERROR,
                        workerResult: errEvent,
                        callerClass: caller.originClass,
                        callerInstanceId: caller.instanceId,
                        calerInstanceTimestamp: caller.instanceTimestamp,
                        workerId: worker.workerId,
                        workerInstanceId: worker.workerInstanceId,
                        workerResultTimestamp: Date.now(),
                        workerMessageListener: worker.workerMessageListener
                    });
            }

            function workerOnSuccess(result, caller, worker) {
                postMessage(
                    {
                        workerStatus: import.meta.env.VITE_WORKER_MESSAGE_ON_SUCCESS,
                        workerResult: result,
                        callerClass: caller.originClass,
                        callerInstanceId: caller.instanceId,
                        calerInstanceTimestamp: caller.instanceTimestamp,
                        workerId: worker.workerId,
                        workerInstanceId: worker.workerInstanceId,
                        workerResultTimestamp: Date.now(),
                        workerMessageListener: worker.workerMessageListener
                    });
            }

            function workerOnProgress(data, caller, worker) {
                postMessage(
                    {
                        workerStatus: import.meta.env.VITE_WORKER_MESSAGE_ON_PROGRESS,
                        workerResult: data,
                        callerClass: caller.originClass,
                        callerInstanceId: caller.instanceId,
                        calerInstanceTimestamp: caller.instanceTimestamp,
                        workerId: worker.workerId,
                        workerInstanceId: worker.workerInstanceId,
                        workerResultTimestamp: Date.now(),
                        workerMessageListener: worker.workerMessageListener
                    });
            }

            function workerOnAbort(data, caller, worker) {
                postMessage(
                    {
                        workerStatus: import.meta.env.VITE_WORKER_MESSAGE_ON_ABORT,
                        workerResult: data,
                        callerClass: caller.originClass,
                        callerInstanceId: caller.instanceId,
                        calerInstanceTimestamp: caller.instanceTimestamp,
                        workerId: worker.workerId,
                        workerInstanceId: worker.workerInstanceId,
                        workerResultTimestamp: Date.now(),
                        workerMessageListener: worker.workerMessageListener
                    });

            }

            function workerInit(e) {
                return ({
                    // eslint-disable-next-line 
                    composer: new Function(e.data.composer.args, e.data.composer.body),
                    // eslint-disable-next-line 
                    workerOnError: new Function(e.data.worker.workerUtils.workerOnError.args, e.data.worker.workerUtils.workerOnError.body),
                    // eslint-disable-next-line 
                    workerOnSuccess: new Function(e.data.worker.workerUtils.workerOnSuccess.args, e.data.worker.workerUtils.workerOnSuccess.body),
                    // eslint-disable-next-line 
                    workerOnProgress: new Function(e.data.worker.workerUtils.workerOnProgress.args, e.data.worker.workerUtils.workerOnProgress.body),
                    // eslint-disable-next-line 
                    workerOnAbort: new Function(e.data.worker.workerUtils.workerOnAbort.args, e.data.worker.workerUtils.workerOnAbort.body),
                });

            }

            const workerUtils = {
                workerInit: fn_string(workerInit),
                workerOnError: fn_string(workerOnError),
                workerOnSuccess: fn_string(workerOnSuccess),
                workerOnProgress: fn_string(workerOnProgress),
                workerOnAbort: fn_string(workerOnAbort),
            };

            let worker;
            try {
                // CHANGED: instantiate from the local blob: URL instead of the
                // original (possibly cross-origin) path `p`.
                worker = this.workerType === 'classic'
                    ? new Worker(blobUrl)
                    : new Worker(blobUrl, { type: 'module' });
                this.workerInstance = worker;
            }
            catch (err) {
                console.error("Worker creation failed:", err);
                console.error("Worker URL:", p, "(blob:", blobUrl, ")");
                this.workerInstance = null;
                this.releaseBlobUrl();
                broadcastMessage(11, import.meta.env.VITE_APP_NAME, 'Worker: ' + p);
                reject(err);
                return;
            }

            const workerInstanceId = uuid();

            // here we receive results from worker and post them to this.id_messageToCaller
            // will be processed with listener set in setTheListener above
            worker.onmessage = (e) => { document.dispatchEvent(new CustomEvent(this.id_messageToCaller, { detail: e.data })); }

            worker.onerror = (errEvent) => {
                console.error('Worker runtime error:', errEvent.message, 'at', p);
                broadcastMessage(11, import.meta.env.VITE_APP_NAME, 'Worker: ' + p);
            };

            // sending to the worker what needs to be sent as helpers
            // a class with data and methods; if connected to redux, that class sends also the store state at the moment of sending
            // so the redux state is available inside the worker

            // HEADS UP!!! 
            // THE WORKER DO NOT HAVE ACCESS TO THE DISPATCH, SO IT CANNOT DIRECTLY ALTERTHE STATE IN THE MAIN THREASD
            // WORKER RESULTS ARE PASSED TO THE MAIN THREAD, FROM THERE THE WORKER PROCESSOR CAN UPDATE THE STATE
            // STATE CHANGE HOOKS CAN PICK UP STATE MODIFICATIONS AND SEND THEM TO COMPONENTS IF NEEDED 
            // (FOR COMPONENTS NOT CONNECTED TO REDUX OR FOR NON-REACT FRONTENDS)
            worker.postMessage(
                {
                    class: filterObjectForWorker(cloneObjectForWorker(cl)),
                    composer: fn_string(composer),
                    worker: {
                        workerId: wid,
                        workerInstanceId: workerInstanceId,
                        workerMessageListener: this.id_messageToCaller,
                        workerUtils: workerUtils
                    }
                }
            );

            this.workerClass = {
                name: cl.originClass,
                instanceId: cl.instanceId,
                timestamp: cl.instanceTimestamp,
                reduxConnected: cl.reduxConnected
            };

            this.workerInstanceId = workerInstanceId;

            // adding worker instance to the workers register
            // workers register cannot be in the store because worker objects cannot be cloned when used in store.dispatch
            window.__IHS_WORKERS__.push(this);
            resolve(worker);
        });
    }

    getWorkerPath(id, app) {
        //document.getElementById(import.meta.env.VITE_STORE_ROOT)?.getAttribute(import.meta.env.VITE_STORE_SESSION_TOKEN_ATTR);
        // id = the full name of the worker file
        //import.meta.env.VITE_WORKER_APP_NAME_SCRIPT_ATTR
        //import.meta.env.VITE_WORKER_WORKERS_BASE_PATH_ATTR

        const scriptElement = document.querySelector(
            `script[${import.meta.env.VITE_WORKER_APP_NAME_SCRIPT_ATTR}="${app}-workers"]`);

        if (!scriptElement) return `${this.baseUrl}/${app}/workers/${id}`;

        const workersBase = scriptElement?.getAttribute(import.meta.env.VITE_WORKER_WORKERS_BASE_PATH_ATTR);
        return workersBase.endsWith("/")
            ? `${workersBase}${id}`
            : `${workersBase}/${id}`;
    }
}

export function terminateWorker(worker, terminationType='kill') {
    // find the worker instance in the registry
    const toStop = window.__IHS_WORKERS__.filter(w => w.workerInstanceId === worker.workerInstanceId);

    if (terminationType === 'kill') toStop[0].workerInstance.terminate();
    else toStop[0].workerInstance.postMessage({type: import.meta.env.VITE_WORKER_MESSAGE_TO_ABORT});

    // remove worker instance from registry after termination
    window.__IHS_WORKERS__ = window.__IHS_WORKERS__.filter(w => w.workerInstanceId !== worker.workerInstanceId);
}

export function sendDataToWorker(worker, data) {
    const receipientWorker = window.__IHS_WORKERS__.filter(w => w.workerInstanceId === worker.workerInstanceId);
    receipientWorker[0].workerInstance.postMessage(
        {
            type: import.meta.env.VITE_WORKER_MESSAGE_WITH_DATA, 
            newData: data
        }
    );
}
class WorkerProcessor {

    // shared across all instances/apps — keyed by connectedApp
    static _loadingPromises = new Map();

    constructor() {
        this.baseUrl = window.location.origin;
    }

    loadExternalWorkerProcessor(connectedApp) {

        // already fully loaded — resolve immediately, no script tag needed
        if (globalThis[connectedApp]) {
            return Promise.resolve(globalThis[connectedApp]);
        }

        // a load for this app is already in flight — reuse it instead of
        // creating a second <script> tag / a second race
        if (WorkerProcessor._loadingPromises.has(connectedApp)) {
            return WorkerProcessor._loadingPromises.get(connectedApp);
        }

        //const url = `${this.baseUrl}/${connectedApp}/workers/worker-processor.js`;
        let url;

        const scriptElement = document.querySelector(
            `script[${import.meta.env.VITE_WORKER_APP_NAME_SCRIPT_ATTR}="${connectedApp}-workers"]`);
        if (!scriptElement) url = `${this.baseUrl}/${connectedApp}/workers/worker-processor.js`;
        else {
            const workersBase = scriptElement?.getAttribute(import.meta.env.VITE_WORKER_WORKERS_BASE_PATH_ATTR);
            url = workersBase.endsWith("/")
                ? `${workersBase}worker-processor.js`
                : `${workersBase}/worker-processor.js`;
        }

        //console.log(url);

        const promise = new Promise((resolve, reject) => {

            const script = document.createElement("script");
            script.type = "module";
            script.src = url;

            script.onload = () => resolve(globalThis[connectedApp]);

            script.onerror = (err) => {
                // don't leave a poisoned cache entry — allow retry on next call
                WorkerProcessor._loadingPromises.delete(connectedApp);
                reject(err);
            };

            document.body.appendChild(script);
        });

        WorkerProcessor._loadingPromises.set(connectedApp, promise);
        return promise;
    }
}

export default WorkerProcessor;
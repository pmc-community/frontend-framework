// @ts-nocheck

/* This is a template with some utilities that each worker class would be goot to have it
 * A worker class may extend this template, see react-utils-test-app-1\src\lib\worker-test.js
 */

export class CWorkerClassTemplate {
    constructor(store) {
        this.lastUpdate = 0;
        this.store = store;

        // the following props must be overwritten in the child class if needed
        this.progressUpdatePeriod = 0; // <-- interval for worker results delivery to main thread
        this.delayBetweenProgress = 0 // <-- delay between delivering worker results to avoid main thread flooding is some cases

        this.setWorkersMethods();
    }
 
    // methods defined here are passed with the class to the worker
    // inside the worker are re-composed can be used as caller.method(...)
    setWorkersMethods() {

        // this function may be used to add a delay between delivering worker results to main thread
        // in the case when the woker delivers very fast multiple results and risks to flood the main thread
        // to be used mostly when processing result implies rendering react components
        // cannot use setTimeout(...) in worker because it blocks the thread and worker stops
        this.sleep = function (ms) {
            return new Promise(function (resolve) {
                setTimeout(resolve, ms);
            });
        };

        // function used to report the results from worker to main thread
        this.reportProgress = function (value, ini, worker) {

            const now = Date.now();

            if (
                now - this.lastUpdate >= this.progressUpdatePeriod ||
                value < this.maxValue
            ) {
                this.lastUpdate = now;

                // wokers are set to have a workerOnProgress function in MyWorker class from react-utils package
                // this is passed to the worker inside the ini object
                ini.workerOnProgress(value, this, worker); 

                // Return the Promise created by sleep()
                return this.sleep(this.delayBetweenProgress);
            }

            return Promise.resolve();
        };

    }
}


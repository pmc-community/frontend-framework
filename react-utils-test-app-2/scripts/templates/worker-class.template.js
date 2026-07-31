// @ts-nocheck

/* 
 * This is an example of class that canbe passed to a worker
 *  - will be recomposed and an instance will be creared inside the worker 
 *  - all its props and methods are accessible like caller.method(...) or caller.prop
 *  - if connected to Redux, the state at the moment of passing it to the worker will be available inside the worker
 *  - using such classes as packages of data and methods is a good method to make the workers more powerful
 *
 * ----------------------------
 *  USAGE IN REDUX CONNECTED COMPONENTS
 * -----------------------------
 *  const workerEnabled = import.meta.env.VITE_WORKERS_ENABLED === 'true' ? true : false;

    if (workerEnabled) {
      const worker = new this.props.store.workerUtilities.MyWorker(
        new(this.props.store.storeUtilities.connectClassToRedux(C__WORKER_CLASS_NAME__, this.props.store))(this.props.store),
        'worker_name.js', 
        import.meta.env.VITE_APP_NAME
      );

      await worker.ready;
      //<worker_object> = worker.workerInstance; // <-- optional, but necessary if you need to terminate the worker or post messages to it 

    }

 * 
 *  HEADS UP!!!
 *  Composer (inside the worker) may not work well with TS, so is better to write these classes as classic JS
 */

import { CWorkerClassTemplate } from '../helpers/worker-class-template';

export class C__WORKER_CLASS_NAME__ extends CWorkerClassTemplate {
    constructor(store) {
        super(store); // <-- the class has also this.store prop pointing to the redux store
        this.originClass = 'C__WORKER_CLASS_NAME__'; // MANDATORY PROP TO PRESERVE THE CLASS NAME REGARDLESS OF MINIFICATION
     

        // init the following props as needed
        // these are coming from CWorkerClassTemplate and are defaulted to 0, which may cause flooding the main thread
        // if the worker is delivering multiple results and is too fast in delivering results
        //this.progressUpdatePeriod = 50; 
        //this.delayBetweenProgress = 100; 

        // ADD PROPS AS NEEDED
        // ...
    }

    // ADD METHODS AS NEEDED
    // ...
}
// @ts-nocheck

/* 
 * This is an example of class that canbe passed to a worker
 *  - will be recomposed and an instance will be creared inside the worker 
 *  - all its props and methods are accessible like caller.method(...) or caller.prop
 *  - if connected to Redux, the state at the moment of passing it to the worker will be available inside the worker
 *  - using such classes as packages of data and methods is a good method to make the workers more powerful
 *
 *  - See how to use it in react-utils-test-app-1\src\components\cw.tsx
 *  - See to to use it inside a worker in react-utils-test-app-1\public\ruApp1\workers\worker-1.js
 * 
 *  HEADS UP!!!
 *  Composer (inside the worker) may not work well with TS, so is better to write these classes as classic JS
 */

import { CWorkerClassTemplate } from '../helpers/worker-class-template';

export class CTest1 extends CWorkerClassTemplate {
    constructor(store) {
        super(store);
        this.originClass = 'CTest1'; // MANDATORY PROP TO PRESERVE THE CLASS NAME REGARDLESS OF MINIFICATION
        this.store = store;
        this.progressUpdatePeriod = 1000; 
        this.delayBetweenProgress = 500 // <-- delay between delivering worker results to avoid main thread flooding is some cases

        this.totalCycles = 1000;
        this.maxValue = 100;
        this.testProp = this.classTestMethod();
    }

    classTestMethod() {
        return 'class test prop';
    }

    testMethod = (txt) => {
        console.log(txt);
    };
}


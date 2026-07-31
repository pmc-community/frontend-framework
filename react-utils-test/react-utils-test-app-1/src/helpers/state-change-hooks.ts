/* HEADS UP!!!!
 * 
 * Redux actions may be triggered from state changes hooks.
 * WE DO NOT CHECK CIRCULAR REFERENCES. BE CAREFULL TO NOT ENTER IN AN ENDLESS LOOP WITH STATE CHANGES HOOKS!
 *
 * Store actions may be dispatched like this:
*   const action = {
        type: <action_type>,
        payload: <action_payload>
*   };
*   _store.dispatch(action);
*
* /

// hooks to redux store state change
/* changes are sent by the store in the form
 * 
 *  {
 *   fullPath: <array of keys from the store root to the key whose value changed (incl.)>
 *   op: <add/mod/del - the operation that was executed in the state change>
 *   oldValue: <old value of the store key>
 *   newValue: <the value resulted after state change?
 *  }
 * 
 * the naming convention for the hooks names is change.fullPath.join('_)
*/

// all changes
// this happens when a redux action modifies more state values in a single step
// can be used to fire conditional hooks like: if a value changed but another one was not, do something, else do something else 

import { getFullDateTime } from './utilities';
import storeConfig from '../data/store-config.json';
import { messageBus } from './utilities';

export function allStateChanges(changes: any, _store: any) {
    let html = '';
    let message = '';
    changes.forEach( (change: any) => {
        const fullPath = change.fullPath.join('/');

        if (!storeConfig.stateChangeExclusions.includes(fullPath)) {
            const stateChangesElement = document.getElementById("state_changes");
                if (stateChangesElement) {
                html = stateChangesElement!.innerHTML;
                message = `🔸 <span class="text-primary">${getFullDateTime()}:</span><span class="text-light"> State change at: ${fullPath}</span><br>`;
                stateChangesElement!.innerHTML = `${message}${html}`;
            }
        }

    });
}

// individual 
export function ruApp1Root_ihsRUApp1_count(change: any, _store: any) {
    console.log(change);
}

export function ihsAppCommon_userSettings(change: any, _store: any) {
    console.log(change);
}

export function ihsAppCommon_ihs_settings_counter(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC1ToC2(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC1ToC3(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC2ToC1(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC2ToC3(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC3ToC1(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1_countC3ToC2(change: any, _store: any) {
    console.log(change);
}

export function ruApp1Root_ihsRUApp1Workers_workersResults(change: any, _store: any) {
    const w1 = change.newValue[0].result.workerResult ?? 0;
    const w2 = change.newValue[1].result.workerResult ?? 0;
    //if (w1 > 0) console.log(`w1: ${w1}`);
    //if (w2 > 0) console.log(`w2: ${w2}`);
    
    // when needed, this is the way of sending back to components some workers results
    // if target component is not connected to redux 
    // or if does not use redux values as props mapped to its state
    // see react-utils-test-app-1\src\lib\ProgressBar.tsx for how to use this
    //messageBus.emit("workerResults", { w1, w2 });
}
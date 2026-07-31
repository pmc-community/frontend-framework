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
    // loop over changes and do something here
}

// individual store changes subscription

import MyReducers from '../helpers/MyReducers';
import { ReactComponentLoader } from './component-loader';
import MultipleLoader from '../helpers/MultipleLoader';
import { loadMessage } from '../helpers/utilities';
import { hookToStateChange } from '../helpers/utilities';
import type { StateChange }  from '../helpers/utilities'

import { workers } from 'virtual:workers';
import { ACTIONS } from '../actions/types';
import { formattedAppName } from '../helpers/utilities';

const _listener = async (e: any) => {
    let who = e.detail.who;
    if (who === import.meta.env.VITE_APP_NAME) {
        const IHSBEStore = e.detail.content;
        const IHSUtilities = e.detail.utilities;
        if (IHSBEStore) {
            // INJECT OWN ASYNC REDUCERS
            // own reducers can be nested or not-nested based on the nested parameter of MyReducer class (6th parameter)
            // nesting will be made automatically in ihs-be-store and will impact the state structure only
            // actions will be passed to connected components in the same way as for not-nested reducers
            // persistence cannot be individually controlled in the case of nested reducers
            // the persistence of the root reducer will be applied for all sub-reducers (this the 7th parameter of MyReducers class)

            const reducers = new MyReducers(
                true,
                IHSBEStore,
                IHSUtilities.reducerInformation,
                IHSBEStore.injectAsyncReducer,
                IHSUtilities.broadcastMessage,
                import.meta.env.VITE_NESTED_REDUCERS === 'true' ? true : false,
                import.meta.env.VITE_NESTED_ROOT_REDUCER_PERSISTENCE === 'true' ? true : false
            );
            
            await reducers.init();

            // first, tell to store which app connects
            // then, each component (if any) will register itself inside ReactComponentLoader(...)
            const action = {
                type: 'IHS_CONNECTED_APP',
                payload: {
                    name: import.meta.env.VITE_APP_NAME,
                    type: 'react',
                    components: [],
                    workers: []
                }
            };
            IHSBEStore.dispatch(action);

            const components = new MultipleLoader('components').output;
            Object.keys(components).forEach(async (component) => { 
                await ReactComponentLoader(components[component], IHSBEStore); 
            });

            // store received from store provider, no need to listen anymore
            document.removeEventListener(import.meta.env.VITE_LISTEN_TO_GET_STORE, _listener);

            window.addEventListener(import.meta.env.VITE_STORE_STATE_CHANGE, ((e: CustomEvent<StateChange[]>) => {
                const changes = e.detail;
                hookToStateChange(changes, IHSBEStore);
            }) as EventListener);

            IHSUtilities.broadcastMessage(0, import.meta.env.VITE_APP_NAME, '', await loadMessage('1')); //got the store and connected to it

            // workers
            const workersEnabled = import.meta.env.VITE_WORKERS_ENABLED === 'true' ? true : false;
            if (workersEnabled) {
                const action = {
                    type: 'IHS_REGISTER_APP_WORKERS',
                    payload: {
                        name: import.meta.env.VITE_APP_NAME,
                        workers: IHSUtilities.deepSanitize(workers)
                    }
                };
                IHSBEStore.dispatch(action);

                const registerWorkerResultsAction = {
                    type: ACTIONS[`IHS_${formattedAppName}_REGISTER_WORKERS_RESULTS`],
                    payload: {
                        workers: IHSUtilities.deepSanitize(workers)
                    }
                };

                IHSBEStore.dispatch(registerWorkerResultsAction);
            }

        }
        else
            IHSUtilities.broadcastMessage(0, import.meta.env.VITE_APP_NAME, '', await loadMessage('2')); //cannot connect to the store
    }
}

export default _listener;
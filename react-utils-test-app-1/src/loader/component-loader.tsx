import { Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { SnackbarProvider } from 'notistack';
import { loadMessage } from '../helpers/utilities';

export async function ReactComponentLoader(
    component: any,
    store: any,
): Promise<void> {

    const target = document.getElementById(component.target);

    if (target) {
        
        const Component = { ... component.component};
        
        const action = {
            type: 'IHS_CONNECTED_COMPONENT',
            payload: {
                app: import.meta.env.VITE_APP_NAME,
                componentName: Component.WrappedComponent.displayName ?? null,
                componentRootDiv: component.target ?? null
            }
        };

        if (!Component.WrappedComponent.displayName || Component.WrappedComponent.displayName === 'undefined') {
            let mess = await loadMessage('21') ?? {} as any;
            let cm = mess.consoleMessage ?? ''
            let newCm = `${cm} (component: ${Component.WrappedComponent.displayName})`
            mess.consoleMessage = newCm;
            store.messageUtilities.broadcastMessage(0, import.meta.env.VITE_APP_NAME, '', mess);
        }
        else store.dispatch(action);

        const root = createRoot(target);   
        const Preloader = makeReactPreloader(store.preloaderUtilities.SpinnerGrey12Segments);
        
        root.render(          
            <Suspense fallback={<Preloader />}>
                <Provider store={store}>
                    <SnackbarProvider>
                        <Component store={store} />
                    </SnackbarProvider>
                </Provider>
            </Suspense>
        );
        
    } else {
        // silent exit because the component may be not needed in page
        // thus its root div is not present in page
    }
}

/*
 * dangerouslySetInnerHTML is React's way of setting raw HTML content inside a component, equivalent to the browser's element.innerHTML.
 * Why "dangerously"? Because setting raw HTML opens the door to XSS (Cross-Site Scripting) attacks — if the HTML string contains malicious
 * <script> tags or event handlers from untrusted user input, they will execute.
 * It's safe in this case because:
 * - The HTML string comes from our own library (preloaderData.html)
 * - It's a hardcoded template we control
 * - It contains no user input whatsoever
*/
function makeReactPreloader(preloader: any) {
    return function Preloader() {
        return <div dangerouslySetInnerHTML={{ __html: preloader.html }} />;
    };
}

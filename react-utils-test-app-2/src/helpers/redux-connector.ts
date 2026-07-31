import { uuid } from './utilities';

class ReduxConnector {
    connector: any;
    connectorReplyEvent: string;
    callerName: string;

    constructor(component?: any) {
        this.callerName = component?.name;
        //console.log(this.callerName)
        this.connectorReplyEvent = `ihs-connector-reply-${uuid()}`
        this.connector = this.getReduxConnector(this.connectorReplyEvent, this.callerName);
    }

    getReduxConnector(replyEvent: string, component: string): any {
        let IHSBEStoreConnector: any = undefined;

        // Listen BEFORE dispatching, so the response isn't missed

        document.addEventListener(
            replyEvent,
            (e: any) => {
                if (e.detail.who === import.meta.env.VITE_APP_NAME) {
                    IHSBEStoreConnector = e.detail.connector;
                }
            },
            { once: true }
        );

        const connectorToken = document.getElementById(import.meta.env.VITE_STORE_ROOT)?.getAttribute(import.meta.env.VITE_STORE_CONNECTOR_TOKEN_ATTR);
        document.dispatchEvent(
            new CustomEvent(import.meta.env.VITE_ASK_FOR_STORE_CONNECTOR, {
                detail: {
                    who: import.meta.env.VITE_APP_NAME,
                    connectorToken: connectorToken,
                    connectorReplyEvent: this.connectorReplyEvent,
                    component: component
                },
            })
        );

        return IHSBEStoreConnector;
    }
}

export default ReduxConnector;
import _listener from './loader/app-loader'
import { uuid } from './helpers/utilities';

const MAX_ATTEMPTS = 10;
const INTERVAL_MS = 100;
const TIMEOUT_MS = 5000;

const replyEvent = `ihs-store-reply-${uuid()}`;

let settled = false;
let attempts = 0;
let intervalId: ReturnType<typeof setInterval> | undefined;
let timeoutId: ReturnType<typeof setTimeout> | undefined;

const getSessionToken = () =>
    document
        .getElementById(import.meta.env.VITE_STORE_ROOT)
        ?.getAttribute(import.meta.env.VITE_STORE_SESSION_TOKEN_ATTR);

const onReply: EventListener = (e) => {
    if (settled) return;
    settled = true;
    clearInterval(intervalId);
    clearTimeout(timeoutId);
    document.removeEventListener(replyEvent, onReply);
    _listener(e);
};

document.addEventListener(replyEvent, onReply, { once: true });

const ask = () => {
    if (settled) return;
    attempts += 1;

    const event = new CustomEvent(
        import.meta.env.VITE_ASK_FOR_STORE,
        {
            detail: {
                who: import.meta.env.VITE_APP_NAME,
                sessionToken: getSessionToken(),
                replyEvent: replyEvent
            }
        });
    
    document.dispatchEvent(event);

    if (attempts >= MAX_ATTEMPTS) {
        clearInterval(intervalId);
    }
};

// Ask immediately, then keep retrying until the host responds —
// covers the case where the host's listener isn't registered yet
// at the moment this script runs.
ask();
intervalId = setInterval(ask, INTERVAL_MS);

// Hard stop so we don't retry forever if the host never responds.
timeoutId = setTimeout(() => {
    if (!settled) {
        settled = true;
        clearInterval(intervalId);
        document.removeEventListener(replyEvent, onReply);
        console.error(
            `[StoreConnector] gave up after ${attempts} attempts (${TIMEOUT_MS}ms) — ` +
            `store host never responded to '${import.meta.env.VITE_ASK_FOR_STORE}'.`
        );
    }
}, TIMEOUT_MS);
import * as stateHooks from './state-change-hooks';
import messagesData from "../data/mess.json";

type Message = {
  type: string;
  hasConsole: boolean;
  consoleMessage: string;
  hasSnack: boolean;
  snackMessage: string;
  hasDoc: boolean;
  docLink: string;
  supportLink: string;
};

export const formattedAppName = import.meta.env.VITE_APP_NAME.replace(/ /g, '_').trim();

type Messages = Record<string, Message>;

export function loadMessage(id: string): Promise<Message | undefined> {
  return Promise.resolve({ ...(messagesData as Messages)[id] });
}

export function loadMessageSync(id: string) {
  return { ...(messagesData as Messages)[id] };
}

export type StateChange = {
    fullPath: string[];
    op: 'add' | 'mod' | 'del';
    oldValue: unknown;
    newValue: unknown;
};

export function hookToStateChange(changes: any, store: any) {
    
    // process all changes
    stateHooks.allStateChanges(changes, store);
    
    // process change-by-change if hooks are defined in react-utils-test-app-1/src/helpers/state-change-hooks.ts
    changes.forEach((change: StateChange) => {
        //console.log(change);
        const hookName = change.fullPath.join('_').trim();
        const hook = (stateHooks as Record<string, (change: StateChange, store: any) => any>)[hookName];

        if (typeof hook === 'function') {
            hook(change, store);
        }
    });
}

export const getDeviceTypeAndOrientation = () => {

    const getScreenOrientation = (): 'portrait' | 'landscape' => {
        return window.matchMedia('(orientation: portrait)').matches
            ? 'portrait'
            : 'landscape';
    };
    
    const userAgent = navigator.userAgent.toLowerCase();

    // Determine if the user agent indicates a mobile device
    const isMobile = /android|webos|iphone|ipod|blackberry|iemobile|opera mini/i.test(userAgent);
    
    // Determine if the user agent indicates a tablet
    const isTablet = /(ipad|tablet|(android(?!.*mobile))|(windows(?!.*phone)(.*touch))|kindle|playbook|silk|(puffin(?!.*(IP|AP|WP))))/i.test(userAgent);
    
    // Exclude desktops with touch screens (e.g., some Surface devices)
    const isDesktopTouchScreen = /windows nt 10.0;.*touch/i.test(userAgent);
    
    if (isTablet && isDesktopTouchScreen) {
        return {
            deviceType: 'desktop',
            orientation: getScreenOrientation(),
        };
    }

    // Consider viewport width and match media queries for a more reliable detection
    const viewportWidth = window.innerWidth;
    const isMediaQueryMobileOrTablet = window.matchMedia("(max-width: 768px) and (orientation: portrait), (max-width: 992px) and (orientation: landscape)").matches;
    
    const deviceType = isMobile
        ? 'mobile'
        : isTablet || (isMediaQueryMobileOrTablet && viewportWidth <= 992)
        ? 'tablet'
        : 'desktop';

    return {
        deviceType: deviceType,
        orientation: getScreenOrientation(),
    };
}

export function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        // eslint-disable-next-line
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export function getFullDateTime() {
    const d = new Date();
    const pad = (n: any, len = 2) => String(n).padStart(len, '0');

    const dd = pad(d.getDate());
    const MM = pad(d.getMonth() + 1);
    const yyyy = d.getFullYear();
    const hh = pad(d.getHours());       // 24-hour format
    const mm = pad(d.getMinutes());
    const ss = pad(d.getSeconds());
    const ms = pad(d.getMilliseconds(), 3);

    return `${dd}-${MM}-${yyyy} ${hh}:${mm}:${ss}:${ms}`;
}

export function formatTimestamp(timestamp: number): string {
    const d = new Date(timestamp);

    const pad = (n: number, len = 2) => n.toString().padStart(len, '0');

    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()} ` +
           `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.` +
           `${pad(d.getMilliseconds(), 3)}`;
}

type Listener = (data: any) => void;

class MessageBus {
  private listeners = new Map<string, Set<Listener>>();

  on(event: string, listener: Listener) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }

    this.listeners.get(event)!.add(listener);
  }

  off(event: string, listener: Listener) {
    this.listeners.get(event)?.delete(listener);
  }

  emit(event: string, data: any) {
    this.listeners.get(event)?.forEach(listener => listener(data));
  }
}

export const messageBus = new MessageBus();

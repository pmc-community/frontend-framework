
/* 
this function is used to send the message to IHSMessageHub
 if messageObj is not null, then IHSMessageHub process it
 
 if messageObsj is null, then IHSMessageHub will process it based on"
    issuer = the app issuing the message (ihsBEStore in this case) 
    messageCode = the index of the message in the list of messages belonging to the issuer
 
    a messageObj must be provided in the form:
    {
        "type": "success",
        "hasConsole": true,
        "consoleMessage": "Common REDUX store created",
        "hasSnack": true,
        "snackMessage": "Common REDUX store created",
        "hasDoc": false,
        "docLink": "",
        "supportLink": "https://innohub.space/eng/mypmc/technical-support/"
   } 
 
 the predefined list of IHSMessageHub messaged can be found in ihs-message/data folder. any number of similar json files can be added there, will be automatically processed at build time
*/

// defined as function for cleaner inclusion to the IHSBEStore object in private-utilities.js (additionalStoreInfo)
// IHSBEStore should be visible in console with console.log(IHSBEStore)
// it is used to privovide methods and data for external apps to connect to the store
export function broadcastMessage (messageCode, issuer, message, messageObj = null) {
    const messageToken = document.getElementById(import.meta.env.VITE_MESSAGE_HUB_ROOT_TARGET)?.getAttribute(import.meta.env.VITE_MESSAGE_HUB_SESSION_TOKEN_ATTR);
    document.dispatchEvent(
        new CustomEvent(
            import.meta.env.VITE_BROADCAST_MESSAGE, 
            { 
                detail: { 
                    what: messageCode, 
                    who: issuer, 
                    customMessage: message,
                    messageObj: messageObj,
                    messageToken: messageToken
                } 
            }
        )
    );
}

export const customMessage = (message) => {
    return ' (' + message + ') ';
}

export { reducerInformation } from "./private-utilities";

export function getClassNameFromString(t) {
    let classDef = t.trim();
    if (classDef.indexOf('class') !== 0) return false;
    let startPos = classDef.indexOf('class') + 'class'.length + 1;
    let endPos = classDef.indexOf('{');
    if (!endPos) return false;
    if (endPos <= startPos) return false;
    let className = classDef.substring(startPos, endPos);
    return className.trim();
}

export function extractOriginClass(str) {
  const match = str.match(/this\.originClass\s*=\s*(?:["'`])([A-Za-z0-9_$]+)(?:["'`])/);
  return match ? match[1] : null;
}

export function uuid() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
        // eslint-disable-next-line
        var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
        return v.toString(16);
    });
}

export function doesFileExist(urlToFile) {
    axios.get(urlToFile).catch(() => { return false; });
}

let now = new Date();
export const timestamp = now.toDateString() + ' ' + now.toTimeString().substring(0, 8) + ':' + now.getMilliseconds() + ': ';

export const timestampCrt = function (time) { return time.toDateString() + ' ' + time.toTimeString().substring(0, 8) + ':' + time.getMilliseconds() + ': '; }

// overwrite console.log to look better
export const consolePrint = function (...args) { queueMicrotask(console.log.bind(console, ...args)); }

export function convertTimestampToString(value) {
  const pad = (n, len = 2) => String(n).padStart(len, "0");
  return  `${pad(value.getDate())}/${pad(value.getMonth() + 1)}/${value.getFullYear()} ` +
          `${pad(value.getHours())}:${pad(value.getMinutes())}:${pad(value.getSeconds())}.` +
          `${pad(value.getMilliseconds(), 3)}`;
}

export function stripAndSanitize(input, options = {}) {
  const {
    maxLength = 10000,
    trim = true,
    preserveNewlines = false,
    preserveWhitespace = false,
  } = options;

  if (input === null || input === undefined) return '';

  let str = String(input);

  // Decode HTML entities first (handles encoded tags like &lt;script&gt;)
  str = decodeHTMLEntities(str);

  // Remove CDATA sections
  str = str.replace(/<!\[CDATA\[[\s\S]*?\]\]>/gi, '');

  // Remove HTML comments
  str = str.replace(/<!--[\s\S]*?-->/g, '');

  // Remove script tags and their content entirely
  str = str.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');

  // Remove style tags and their content entirely
  str = str.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');

  // Remove all remaining HTML tags
  str = str.replace(/<[^>]+>/g, '');

  // Decode entities again after stripping (double-encoded content)
  str = decodeHTMLEntities(str);

  // Remove null bytes and control characters (except \n, \r, \t)
  str = str.replace(/\0/g, '');
  str = str.replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '');

  // Neutralise protocol injections
  str = str.replace(/javascript\s*:/gi, '');
  str = str.replace(/data\s*:/gi, '');
  str = str.replace(/vbscript\s*:/gi, '');

  // Normalise line breaks
  str = str.replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  if (!preserveNewlines) {
    str = str.replace(/\n+/g, ' ');
  }

  if (!preserveWhitespace) {
    // Collapse multiple spaces/tabs into one
    str = str.replace(/[ \t]+/g, ' ');
  }

  if (trim) str = str.trim();

  if (maxLength > 0) str = str.slice(0, maxLength);

  return str;
}

function decodeHTMLEntities(str) {
  return str
    .replace(/&amp;/gi,  '&')
    .replace(/&lt;/gi,   '<')
    .replace(/&gt;/gi,   '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;/gi, "'")
    .replace(/&#x2F;/gi, '/')
    .replace(/&#x60;/gi, '`')
    .replace(/&apos;/gi, "'")
    .replace(/&nbsp;/gi, ' ')
    .replace(/&#(\d+);/g,   (_, dec) => String.fromCharCode(dec))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
}

export function deepSanitize(input, options = {}) {
  const {
    maxDepth = 20,
    removeKeys = ["__proto__", "constructor", "prototype"],
    stripStrings = true,
  } = options;

  const seen = new WeakSet();

  function sanitize(value, depth) {
    if (depth > maxDepth) return undefined;

    // primitives
    if (value === null || value === undefined) return value;

    const type = typeof value;

    if (type === "string") {
      if (!stripStrings) return value;

      return value
        .replace(/<script.*?>.*?<\/script>/gi, "") // remove scripts
        .replace(/<\/?[^>]+(>|$)/g, "")            // strip HTML tags
        .trim();
    }

    if (type === "number" || type === "boolean" || type === "bigint") {
      return value;
    }

    if (type === "function" || type === "symbol") {
      return undefined;
    }

    if (typeof value === "object") {
      if (seen.has(value)) return undefined;
      seen.add(value);

      // Array
      if (Array.isArray(value)) {
        return value
          .map((item) => sanitize(item, depth + 1))
          .filter((v) => v !== undefined);
      }

      // Date
      if (value instanceof Date) {
        return new Date(value.getTime());
      }

      // Map
      if (value instanceof Map) {
        const out = new Map();
        for (const [k, v] of value.entries()) {
          const key = sanitize(k, depth + 1);
          const val = sanitize(v, depth + 1);
          if (key !== undefined && val !== undefined) {
            out.set(key, val);
          }
        }
        return out;
      }

      // Set
      if (value instanceof Set) {
        const out = new Set();
        for (const v of value.values()) {
          const val = sanitize(v, depth + 1);
          if (val !== undefined) out.add(val);
        }
        return out;
      }

      // plain object
      const out = {};
      for (const key of Object.keys(value)) {
        if (removeKeys.includes(key)) continue;

        const sanitizedKey = sanitize(key, depth + 1);
        if (sanitizedKey === undefined) continue;

        const sanitizedValue = sanitize(value[key], depth + 1);
        if (sanitizedValue === undefined) continue;

        out[sanitizedKey] = sanitizedValue;
      }

      return out;
    }

    return value;
  }

  return sanitize(input, 0);
}

export function isSafeUrl(value) {
  try {
    const url = new URL(value);

    return ["https:", "http:"].includes(url.protocol);
  } catch {
    return false;
  }
}

export function checkAppWorkers(store, app, workerId) {

  const wafCommon = store.getState().ihsWAFCommon ?? null;
  if (!wafCommon) return false;

  const knownApps = wafCommon.apps ?? null;
  if (!knownApps || !Array.isArray(knownApps) || knownApps.length === 0) return false;

  const searchApp = knownApps.find(knownApp => knownApp.name === app); // find, not filter
  if (!searchApp) return false;

  const appWorkers = searchApp.workers ?? null;
  if (!appWorkers || appWorkers.length === 0) return false;

  if (!appWorkers.includes(workerId)) return false;

  return true;
}

export const getDeviceTypeAndOrientation = () => {

  const getScreenOrientation = () => {
    return window.matchMedia("(orientation: portrait)").matches
      ? "portrait"
      : "landscape";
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

export const getBrowserInfo  = () => {
    const userAgent = navigator.userAgent;
    let browserName, fullVersion;

    if (userAgent.indexOf('Firefox') > -1) {
        browserName = 'Mozilla Firefox';
        fullVersion = userAgent.substring(userAgent.indexOf('Firefox/') + 8);
    } else if (userAgent.indexOf('Opera') > -1 || userAgent.indexOf('OPR') > -1) {
        browserName = 'Opera';
        fullVersion = userAgent.substring(userAgent.indexOf('OPR/') + 4);
    } else if (userAgent.indexOf('Edg') > -1) {
        browserName = 'Microsoft Edge';
        fullVersion = userAgent.substring(userAgent.indexOf('Edg/') + 4);
    } else if (userAgent.indexOf('Chrome') > -1) {
        browserName = 'Google Chrome';
        fullVersion = userAgent.substring(userAgent.indexOf('Chrome/') + 7);
    } else if (userAgent.indexOf('Safari') > -1) {
        browserName = 'Safari';
        fullVersion = userAgent.substring(userAgent.indexOf('Version/') + 8);
    } else if (userAgent.indexOf('MSIE') > -1 || !!document.documentMode == true) {
        browserName = 'Internet Explorer';
        fullVersion = userAgent.substring(userAgent.indexOf('MSIE') + 5);
    } else {
        browserName = 'Unknown';
        fullVersion = 'Unknown';
    }

    return {
        browserName: browserName,
        fullVersion: fullVersion.split(' ')[0]
    };
}

export const getOSAndVersion = async () => {
  let os = "Unknown";
  let version = null;
  let source = "unknown";

  /* ===============================
     1️⃣ User-Agent Client Hints (best)
     =============================== */
  if (navigator.userAgentData?.getHighEntropyValues) {
    try {
      const { platform, platformVersion } =
        await navigator.userAgentData.getHighEntropyValues([
          "platform",
          "platformVersion"
        ]);

      if (platform) {
        os = platform;
        version = platformVersion || null;
        source = "ua-ch";

        // Normalize Windows versions (Chromium quirk)
        if (os === "Windows" && version) {
          const major = parseInt(version.split(".")[0], 10);
          version = major >= 13 ? "11" : "10";
        }

        return { os, version, source };
      }
    } catch (_) {
      // silently fall back
    }
  }

  /* ===============================
     2️⃣ Fallback: User-Agent string
     =============================== */
  const ua = navigator.userAgent;

  if (/Windows NT/.test(ua)) {
    os = "Windows";
    source = "ua-string";
    if (/Windows NT 10\.0/.test(ua)) version = "10/11";
  }
  else if (/Mac OS X/.test(ua) && !/iPhone|iPad|iPod/.test(ua)) {
    os = "macOS";
    source = "ua-string";
    const m = ua.match(/Mac OS X (\d+)[_.](\d+)/);
    if (m) version = `${m[1]}.${m[2]}`;
  }
  else if (/iPhone|iPad|iPod/.test(ua)) {
    os = "iOS";
    source = "ua-string";
    const m = ua.match(/OS (\d+)[_.](\d+)/);
    if (m) version = `${m[1]}.${m[2]}`;
  }
  else if (/Android/.test(ua)) {
    os = "Android";
    source = "ua-string";
    const m = ua.match(/Android (\d+)/);
    if (m) version = m[1];
  }
  else if (/Linux/.test(ua)) {
    os = "Linux";
    source = "ua-string";
  }

  return { os, version, source };
}

export function isPlainObject(value) {
    return (
        value !== null &&
        typeof value === "object" &&
        Object.getPrototypeOf(value) === Object.prototype
    );
}

export function mergeProps(a = {}, b = {}) {
    const result = { ...a };

    for (const key of Object.keys(b)) {
        if (isPlainObject(a[key]) && isPlainObject(b[key])) {
            result[key] = mergeProps(a[key], b[key]);
        } else {
            result[key] = b[key];
        }
    }

    return result;
}
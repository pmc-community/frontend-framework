import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import IHSBackendStore from "./IHSBackendStore";
import IHSMessageHub from "./IHSMessageHub";

import { Provider } from "react-redux";
import { IHSBEStore, IHSBEPersistentStore } from "./redux-common/ihs-be-store";
import { PersistGate } from "redux-persist/integration/react";

import { broadcastMessage, consolePrint, timestamp } from "./helpers/utilities";

import { SnackbarProvider } from "notistack";

import createCache from "@emotion/cache";
import { CacheProvider } from "@emotion/react";
import { StyledEngineProvider } from "@mui/material/styles";

import IHSAppAdmin from "./IHSAppAdmin";

import CssBaseline from "@mui/material/CssBaseline";

// ======================================================
// 🧩 MESSAGE HUB (QUEUE FIX - PURE JSX)
// ======================================================

const targetMessageHub = document.getElementById(
  import.meta.env.VITE_MESSAGE_HUB_ROOT_TARGET
);

if (targetMessageHub) {
  consolePrint(
    "%c\nReact Utils\nPowered by PMC (pmc-expert.com)\n© " +
      new Date().getFullYear() +
      "\n",
    "font-size:14px;"
  );

  consolePrint(timestamp + import.meta.env.VITE_MESSAGE_HUB_READY + "\n");

  const cache = createCache({
    key: "ihs",
    prepend: true,
    container: document.head,
  });

  const root = createRoot(targetMessageHub);

  // ======================================================
  // 🔥 MESSAGE QUEUE (FIX FOR LOST MESSAGES)
  // ======================================================

  let queue = [];
  let processing = false;

  function render(message) {
    root.render(
      <StyledEngineProvider injectFirst>
        <CacheProvider value={cache}>
          <SnackbarProvider maxSnack={4}>
            <IHSMessageHub data={message} />
          </SnackbarProvider>
        </CacheProvider>
      </StyledEngineProvider>
    );
  }

  function processQueue() {
    if (queue.length === 0) {
      processing = false;
      return;
    }

    processing = true;

    const nextMessage = queue.shift();

    // schedule the actual render on the next animation frame,
    // so it's tied to the browser's paint cycle instead of an
    // arbitrary timer that can be starved by unrelated macrotasks
    requestAnimationFrame(() => {
      render(nextMessage);

      // schedule the next queue item after this one has had a
      // chance to paint, still spaced out slightly to avoid
      // back-to-back renders feeling instantaneous/jarring
      setTimeout(processQueue, 50);
    });
  }

  // initial render
  render({ what: 0, who: null });

  document.addEventListener(
    import.meta.env.VITE_MESSAGE_HUB_LISTEN_FOR_MESSAGES,
    function (e) {
      const messageToken = document.getElementById(import.meta.env.VITE_MESSAGE_HUB_ROOT_TARGET)?.getAttribute(import.meta.env.VITE_MESSAGE_HUB_SESSION_TOKEN_ATTR);
      if (!e || !e.detail) return;

      if (messageToken === e.detail.messageToken) queue.push(e.detail);
      else console.warn(`Message denied for app ${e.detail.who}`);

      if (!processing) {
        processQueue();
      }
    }
  );
}

// ======================================================
// 🧩 REDUX STORE
// ======================================================

const target = document.getElementById(import.meta.env.VITE_ROOT_TARGET);

if (target && IHSBEStore && IHSBEPersistentStore) {
  // use this only for test purposes. 
  // DO NOT MAKE THE STORE AVAILABLE IN THE GLOBAL SCOPE!!!
  //globalThis.IHSBEStore = IHSBEStore;

  const root = createRoot(target);

  root.render(
    <Provider store={IHSBEStore}>
      <PersistGate persistor={IHSBEPersistentStore}>
        <IHSBackendStore />
      </PersistGate>
    </Provider>
  );

  broadcastMessage(1, import.meta.env.VITE_APP_NAME);
} else {
  broadcastMessage(3, import.meta.env.VITE_APP_NAME);
}

// ======================================================
// 🚀 APP ADMIN
// ======================================================

const appAdminTarget = document.getElementById(import.meta.env.VITE_APP_ADMIN_ROOT_TARGET);

if (appAdminTarget && IHSBEStore && IHSBEPersistentStore) {

  const root = createRoot(appAdminTarget);

  root.render(
    <Provider store={IHSBEStore}>
      <PersistGate persistor={IHSBEPersistentStore}>
        <CssBaseline />
        <IHSAppAdmin />
      </PersistGate>
    </Provider>
  );

}
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const electron_1 = require("electron");
const api = {
    run: (action) => electron_1.ipcRenderer.invoke('youtube:run', action),
    cancel: () => electron_1.ipcRenderer.invoke('youtube:cancel'),
    openSetup: (target) => electron_1.ipcRenderer.invoke('youtube:setup', target),
};
electron_1.contextBridge.exposeInMainWorld('youtube', api);
electron_1.contextBridge.exposeInMainWorld('appearance', {
    setLight: (light) => electron_1.ipcRenderer.invoke('appearance:light', light),
});

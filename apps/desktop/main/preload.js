const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('api', {
  getVersion: () => 'ui-only-stub'
});
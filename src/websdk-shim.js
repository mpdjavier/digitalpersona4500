const w = typeof window !== 'undefined' ? window : globalThis
let _WebSdk = w.WebSdk
function normalizeIsConnected(target) {
  try {
    const desc = Object.getOwnPropertyDescriptor(target, 'isConnected')
    const getter = desc && typeof desc.get === 'function' ? desc.get : null
    const original = desc && 'value' in desc ? desc.value : undefined
    if (typeof original !== 'function') {
      Object.defineProperty(target, 'isConnected', {
        configurable: true,
        writable: true,
        value: function () {
          if (getter) { try { return !!getter.call(this) } catch (_) {} }
          if (typeof original === 'boolean') return !!original
          if (typeof this.connected === 'boolean') return this.connected
          const ws = this.socket || this._ws
          if (ws && typeof ws.readyState === 'number') return ws.readyState === 1
          return false
        }
      })
    }
  } catch (_) {}
}
function patch(WebSdk) {
  if (WebSdk && WebSdk.WebChannelClient) {
    normalizeIsConnected(WebSdk.WebChannelClient.prototype)
    const Original = WebSdk.WebChannelClient
    WebSdk.WebChannelClient = function (...args) {
      const inst = new Original(...args)
      normalizeIsConnected(inst)
      return inst
    }
  }
}
Object.defineProperty(w, 'WebSdk', {
  configurable: true,
  get() { return _WebSdk },
  set(v) { _WebSdk = v; try { patch(v) } catch (_) {} }
})
if (_WebSdk) try { patch(_WebSdk) } catch (_) {}
export default _WebSdk
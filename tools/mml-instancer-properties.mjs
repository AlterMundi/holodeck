// The pinned MML avatar instancer (vendored InstancedMesh2) swaps
// renderer.properties.get around each draw. Three replaces that store when a
// lost WebGL context is restored. Keep one base getter and per-material cache
// per store: in a forced lose/restore, writing the pre-loss getter back made
// the restored renderer bind dead programs, textures and buffers, which left a
// pale or dark world. Its instance index is a raw WebGL buffer, so a restored
// context also needs a fresh one, attached before the next frame projects it.
export const instancerPropertyReplacements=[
  [`    const propertiesBase = renderer.properties;
    if (!this._properties.has(material)) {
      const materialProperties = {};
      this._properties.set(material, materialProperties);
      const propertiesGetBase = this._propertiesGetBase = propertiesBase.get;`,`    const propertiesBase = renderer.properties;
    const holodeckStores = this._holodeckPropertyStores ??= new WeakMap();
    let holodeckStore = holodeckStores.get(propertiesBase);
    if (!holodeckStore) {
      holodeckStore = {get: propertiesBase.holodeckBaseGet ??= propertiesBase.get,
        properties: new WeakMap(), getMap: new WeakMap()};
      holodeckStores.set(propertiesBase, holodeckStore);
    }
    this._propertiesGetBase = holodeckStore.get;
    this._properties = holodeckStore.properties;
    this._propertiesGetMap = holodeckStore.getMap;
    if (!this._properties.has(material)) {
      const materialProperties = {};
      this._properties.set(material, materialProperties);
      const propertiesGetBase = this._propertiesGetBase;`],
  [`  unpatchMaterial(renderer, material) {
    this._currentMaterial = null;
    if (this._propertiesGetBase) {
      renderer.properties.get = this._propertiesGetBase;
    }`,`  holodeckRebuildIndex(renderer) {
    if (!this.instanceIndex || this._holodeckIndexStore === renderer.properties) return;
    const gl = renderer.getContext(), previous = this.instanceIndex;
    this.instanceIndex = new GLInstancedBufferAttribute(gl, gl.UNSIGNED_INT, 1, 4, previous.array, previous.meshPerAttribute);
    this._geometry.setAttribute("instanceIndex", this.instanceIndex);
    this._holodeckIndexStore = renderer.properties;
  }
  unpatchMaterial(renderer, material) {
    this._currentMaterial = null;
    const holodeckStore = this._holodeckPropertyStores?.get(renderer.properties);
    if (holodeckStore) {
      renderer.properties.get = holodeckStore.get;
    }
    // Fallback when the restore handler did not reach this mesh: swap after
    // the draw, so the next frame registers the new attribute before binding.
    this.holodeckRebuildIndex(renderer);`],
  [`    this.instanceIndex = new GLInstancedBufferAttribute(gl, gl.UNSIGNED_INT, 1, 4, array);
    this._geometry.setAttribute("instanceIndex", this.instanceIndex);`,`    this.instanceIndex = new GLInstancedBufferAttribute(gl, gl.UNSIGNED_INT, 1, 4, array);
    this._holodeckIndexStore = this._renderer.properties;
    this._geometry.setAttribute("instanceIndex", this.instanceIndex);`],
];

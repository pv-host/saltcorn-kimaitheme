"use strict";
const {createRequire}=require("node:module");
const ids=["@saltcorn/data/models/workflow","@saltcorn/data/models/form","@saltcorn/data/db",
  "@saltcorn/markup/layout","@saltcorn/markup","@saltcorn/markup/layout_utils"];
function resolveHost(id,mainFile=require.main?.filename){
  if(!ids.includes(id)) throw new Error("Unbekannte Saltcorn-Schnittstelle");
  const loaders=[...(mainFile?[createRequire(mainFile)]:[]),require];
  for(const loader of loaders){
    try{return loader.resolve(id)}
    catch(err){if(err.code!=="MODULE_NOT_FOUND"&&err.code!=="ERR_PACKAGE_PATH_NOT_EXPORTED")throw err}
  }
  throw new Error(`[saltcorn-kimaitheme] Host-Modul ${id} nicht auflösbar. Saltcorn-Version, Installationspfad und Worker-Log prüfen.`);
}
const loaded=new Map();
function host(id){
  if(!loaded.has(id)) loaded.set(id,require(resolveHost(id)));
  return loaded.get(id);
}
module.exports={ids,resolveHost,host};

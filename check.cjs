"use strict";
// Package/host path check only. Does not load Saltcorn, connect to a DB or install anything.
const fs=require("node:fs"), path=require("node:path");
try{
  const pkg=require("./package.json"), p=require("./index"), {ids,resolveHost}=require("./host");
  if(pkg.name!==p.plugin_name||typeof p.configuration_workflow!=="function"||
      typeof p.user_config_form!=="function"||typeof p.layout({}).wrap!=="function") throw new Error("Plugin-Name oder Plugin-Export fehlerhaft.");
  for(const f of ["bootstrap.min.css","bootstrap.rtl.min.css","bootstrap.bundle.min.js","kimai.css","layout.css","layout.js","mode.js","fa/css/all.min.css"]){
    fs.accessSync(path.join(__dirname,"public",f),fs.constants.R_OK);
  }
  console.log(`Paket OK: ${p.plugin_name} ${pkg.version}; configuration_workflow, Layout und Frontend-Dateien vorhanden.`);
  if(process.argv[2]){
    const cli=fs.realpathSync(process.argv[2]);for(const id of ids)resolveHost(id,cli);
    console.log("Host-Pfade OK: die sechs benötigten Saltcorn-Module sind auflösbar.");
  }
  console.log("Dies prüft nicht die Registrierung in den laufenden Saltcorn-Workern.");
}catch(e){console.error("Paket-/Hostprüfung fehlgeschlagen:",e.message);process.exitCode=1}

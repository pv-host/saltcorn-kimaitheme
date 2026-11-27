"use strict";
const {host}=require("./host");
const {name,version}=require("./package.json");
const {clean,fields,userFields,mode,vars,esc:e}=require("./options");
const {shell,brand,safeURL}=require("./shell");
const {preview,previewPath}=require("./preview");
const assets=`/plugins/public/${name}@${version}`;
const hints={cardTitleClass:"card-title"};
function documentPage(c,x,body){
  const db=host("@saltcorn/data/db");
  const {headersInHead,headersInBody}=host("@saltcorn/markup/layout_utils");
  const rtl=c.rtl_mode||!!x.req?.isRTL,m=mode(c,!x.auth&&!!x.req?.user),hs=x.headers||[];
  const darkExtras=m==="auto"?hs.filter(h=>h.cssDark).map(h=>`<link rel="stylesheet" media="(prefers-color-scheme: dark)" href="${e(h.cssDark)}">`).join(""):"";
  return `<!doctype html><html lang="${e(x.req?.getLocale?.()||"de")}" dir="${rtl?"rtl":"ltr"}" data-kt-mode="${m}" data-bs-theme="${m==="dark"?"dark":"light"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${e(x.title)}</title>
${m==="auto"?`<script src="${assets}/mode.js"></script>`:""}<link rel="stylesheet" href="${assets}/bootstrap${rtl?".rtl":""}.min.css"><link rel="stylesheet" href="${assets}/fa/css/all.min.css"><link rel="stylesheet" href="${assets}/layout.css"><link rel="stylesheet" href="${assets}/kimai.css"><style>${vars(c)}</style>${headersInHead(hs,m==="dark")}${darkExtras}</head>
<body class="${e(x.bodyClass||"")}">${body}<script src="/static_assets/${e(db.connectObj.version_tag)}/jquery-3.6.0.min.js"></script><script src="${assets}/bootstrap.bundle.min.js"></script><script src="${assets}/layout.js"></script>${headersInBody(hs)}</body></html>`;
}
function renderBody(x){
  const renderLayout=host("@saltcorn/markup/layout");
  return renderLayout({blockDispatch:{},hints,req:x.req,role:x.role,alerts:x.alerts||[],layout:x.body??""});
}
function layout(options){
  const c=clean(options);
  return {hints,renderBody,wrap:x=>documentPage(c,x,shell(c,x,renderBody(x))),
    authWrap:x=>{
      const {renderForm}=host("@saltcorn/markup");
      const {alert}=host("@saltcorn/markup/layout_utils");
      const l=x.authLinks||{}, tr=(s)=>x.req?.__(s)||s;
      const link=(url,label)=>safeURL(url)?`<a href="${e(safeURL(url))}">${e(label)}</a>`:"";
      const authLinks=[[l.login,tr("Login")],[l.forgot,tr("Forgot password?")],[l.signup,tr("Create an account")]].map(([u,t])=>link(u,t)).filter(Boolean);
      const providers=(l.methods||[]).map(m=>link(m.url,m.label)).filter(Boolean);
      const body=`<main id="page-inner-content" class="kt-sign"><header class="mb-4">${brand({...x.brand,name:c.company_name||x.brand?.name})}</header><div class="card"><div class="card-body p-4"><h1 class="h3 mb-3">${e(x.title)}</h1>${(x.alerts||[]).map(a=>alert(a.type,a.msg)).join("")}${renderForm(x.form,x.csrfToken)}${providers.length?`<div class="d-grid gap-2 mt-2">${providers.join("")}</div>`:""}<div class="d-flex flex-wrap gap-3 mt-3">${authLinks.join("")}</div>${x.afterForm||""}</div></div></main>`;
      return documentPage(c,{...x,auth:true},body);
    }};
}
function configuration_workflow(){
  const Workflow=host("@saltcorn/data/models/workflow"),Form=host("@saltcorn/data/models/form");
  return new Workflow({steps:[{name:"Kimai-Layout",form:async()=>new Form({
    blurb:[`<p><a href="${previewPath}" target="_blank" rel="noopener">Layout-Vorschau öffnen</a> · Varianten ohne Speichern vergleichen.</p>`],
    saveAndContinueOption:true,fields:fields()})}]});
}
module.exports={sc_plugin_api_version:1,plugin_name:name,layout,configuration_workflow,
  user_config_form:async(ctx)=>new (host("@saltcorn/data/models/form"))({fields:userFields(ctx)}),
  routes:(config)=>[{method:"get",url:previewPath,callback:(req,res)=>{
    res.set("Cache-Control","private, no-store");
    if(req.user?.role_id!==1)return res.status(403).send("Nur für Administratoren.");
    const c=clean({...clean(config),...req.query});
    return res.type("html").send(documentPage(c,{title:"Kimai-Layout · Vorschau",req},preview(c)));
  }}]};

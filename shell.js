"use strict";
const {esc:e}=require("./options");
function safeURL(s) {
  if(typeof s!=="string" || /[\x00-\x20\\]/.test(s.trim())||s.trim().startsWith("//"))return "";
  const v=s.trim();
  return /^(?:https?:\/\/|mailto:|tel:)/i.test(v)|| !/^[a-z][a-z0-9+.-]*:/i.test(v)?v:"";
}
function items(list,url) {
  return (list||[]).map(i=>{
    const t=e(i.label), title=e(i.tooltip||i.label||"Menüpunkt");
    const icon=i.icon&&/^[a-z0-9 -]+$/i.test(i.icon)&&i.icon!=="empty"?`<i aria-hidden="true" class="${e(i.icon)}"></i> `:"";
    const label=icon+t;
    if(i.type==="Separator")return '<li aria-hidden="true"><hr class="my-2"></li>';
    if(i.type==="Search")return `<li><form action="/search" method="get" class="px-2"><input class="form-control form-control-sm" type="search" name="q" placeholder="${title}" aria-label="${title}"></form></li>`;
    if(i.subitems?.length)return `<li class="bl-group"><details><summary class="bl-item">${label}</summary><ul class="bl-sub list-unstyled">${items(i.subitems,url)}</ul></details></li>`;
    const special=typeof i.link==="string" && i.link.match(/^javascript:(ajax_modal|ajax_post_json)\('(\/[^'\\\x00-\x1f]*)'\)$/);
    if(special&&!special[2].startsWith("//")&&((special[1]==="ajax_modal"&&i.in_modal)||(special[1]==="ajax_post_json"&&i.type==="Action"&&special[2].startsWith("/menu/runaction/"))))return `<li><button type="button" class="bl-item" data-bl-action="${special[1]}" data-bl-path="${e(special[2])}">${label}</button></li>`;
    const href=safeURL(i.link);
    if(!href)return "";
    const active=href===url || (href!=="/"&&url?.startsWith(href+"/"))||(i.altlinks||[]).includes(url);
    return `<li><a class="bl-item${active?" bl-active":""}" ${active?'aria-current="page" ':''}href="${e(href)}" title="${title}"${i.target_blank?' target="_blank" rel="noopener noreferrer"':""}>${label}</a></li>`;
  }).join("");
}
function brand(b={}) {
  const logo=safeURL(b?.logo);
  return `<a class="bl-brand" href="/">${logo?`<img src="${e(logo)}" alt="">`:""}${e(b?.name||"Saltcorn")}</a>`;
}
function shell(c,ctx,body) {
  const sections=ctx.menu||[], nav=sections.filter(s=>!s.isUser).flatMap(s=>s.items||[]);
  const user=sections.filter(s=>s.isUser).flatMap(s=>s.items||[]);
  const list=it=>`<ul class="bl-links list-unstyled m-0">${items(it,ctx.currentUrl)}</ul>`;
  const menuBrand=brand({...ctx.brand,name:c.company_name||ctx.brand?.name});
  const bar=!!ctx.brand||!!ctx.menu;
  const faves=favorites(c.favorite_routes,[...nav,...user]);
  const dropdown=(label,icon,content,short)=>`<div class="dropdown"><button type="button" class="btn btn-sm kt-tool dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false" aria-label="${label}" title="${label}"><i class="fa ${icon}" aria-hidden="true"></i>${short?"":` <span>${label}</span>`}</button><div class="dropdown-menu dropdown-menu-end p-2">${content}</div></div>`;
  const pref='<a class="dropdown-item" href="/plugins/user_configure/saltcorn-kimaitheme">Persönliches Design</a>';
  const tools=(ctx.req?.user||user.length)?`<div class="d-flex gap-2">${ctx.req?.user?dropdown("Favoriten","fa-star",faves.length?list(faves):'<span class="dropdown-item-text text-body-secondary">Keine sichtbaren Favoriten</span>',true):""}${dropdown("Konto","fa-user",list(user)+(ctx.req?.user?pref:""),c.user_menu_condensed)}</div>`:"";
  const trigger='<button type="button" class="btn btn-sm kt-tool d-lg-none" data-bs-toggle="offcanvas" data-bs-target="#bl-menu" aria-controls="bl-menu" aria-label="Navigation öffnen"><i class="fa fa-bars" aria-hidden="true"></i> Menü</button>';
  const head=`<header class="kt-header"><div class="d-flex align-items-center gap-3">${trigger}${menuBrand}</div>${tools}</header>`;
  const navbox=`<aside class="offcanvas-lg offcanvas-start kt-nav" id="bl-menu" tabindex="-1" aria-label="Navigation"${c.navbar_dark?' data-bs-theme="dark"':""}><div class="offcanvas-header"><strong>Navigation</strong><button class="btn-close" type="button" data-bs-dismiss="offcanvas" data-bs-target="#bl-menu" aria-label="Schließen"></button></div><div class="offcanvas-body"><nav class="w-100" aria-label="Hauptmenü">${list(nav)}</nav></div></aside>`;
  const main=`<main id="kt-main" tabindex="-1"><div id="page-inner-content">${body}</div></main>`;
  return `<a class="visually-hidden-focusable" href="#kt-main">Zum Inhalt</a><div id="page" class="kt-frame ${bar?(c.boxed_layout?"kt-boxed":"kt-vertical"):"kt-plain"} ${c.navbar_overlap&&bar?"kt-overlap":""} ${ctx.requestFluidLayout?"kt-fluid":""}">${bar?head+navbox:""}${main}</div>`;
}
function favorites(raw,visible){
  const map=new Map();
  function add(xs){for(const i of xs){if(typeof i.link==="string"&&i.link.startsWith("/")&&safeURL(i.link))map.set(i.link,i);if(i.subitems)add(i.subitems)}}
  add(visible);return [...new Set(raw.split(",").map(s=>s.trim()))].map(k=>map.get(k)).filter(Boolean).slice(0,12);
}
module.exports={shell,brand,items,safeURL,favorites};

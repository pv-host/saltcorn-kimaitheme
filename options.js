"use strict";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const colors={blue:"#206bc4",azure:"#1674a4",teal:"#087e77",green:"#25733e",orange:"#a85211",red:"#c43b49",purple:"#7653ae",indigo:"#5146ad"};
const base={neutral:["#f5f6f8","#171b22"],slate:["#eff3f8","#16202d"],stone:["#f5f3ef","#211f1d"]};
const modes={auto:"Automatisch (Geräteeinstellung)",default:"Hell",dark:"Dunkel"};
const fonts={system:"system-ui,sans-serif",arial:"Arial,sans-serif",verdana:"Verdana,sans-serif",georgia:"Georgia,serif",mono:"ui-monospace,monospace"};
const selects={
  skin:["Standarddesign für angemeldete Benutzer","auto",modes],
  anonymous_skin:["Design für Anmeldung und öffentliche Seiten","auto",modes],
  theme_base:["Grundfarbton","neutral",{neutral:"Neutral",slate:"Schiefer",stone:"Stein"}],
  theme_primary:["Primärfarbe","blue",{blue:"Blau",azure:"Azur",teal:"Petrol",green:"Grün",orange:"Orange",red:"Rot",purple:"Violett",indigo:"Indigo"}],
  theme_radius:["Eckenradius (rem)","0.5",Object.fromEntries(["0","0.25","0.5","0.75","1"].map(s=>[s,s]))],
  font_family:["Schriftart","system",{system:"Systemschrift",arial:"Arial",verdana:"Verdana",georgia:"Georgia",mono:"Monospace"}],
  font_size:["Schriftgröße bei Browserstandard 16 px","16",Object.fromEntries(["14","15","16","18","20","22","24"].map(s=>[s,s+" px"]))],
};
const flags={
  boxed_layout:["Begrenzte Breite und horizontales Menü",false],
  navbar_condensed:["Kompaktes Navigationsmenü",true],
  navbar_dark:["Dunklen Menühintergrund verwenden",true],
  navbar_overlap:["Inhaltsbereich mit Kopfband überlappen",false],
  user_menu_condensed:["Kontomenü nur als Symbol zeigen",false],
  rtl_mode:["Rechts-nach-links-Darstellung erzwingen",false]
};
const pick=(v,o,d)=>typeof v==="string"&&Object.hasOwn(o,v)?v:d;
const bool=(v,d)=>v===undefined?d:[true,1,"1","true","on"].includes(v);
function clean(input={}){
  const c={};for(const [k,[,d,o]] of Object.entries(selects))c[k]=pick(input?.[k],o,d);
  for(const [k,[,d]] of Object.entries(flags))c[k]=bool(input?.[k],d);
  c.user_skin=pick(input?.user_skin,modes,"inherit");
  c.favorite_routes=typeof input?.favorite_routes==="string"?input.favorite_routes.slice(0,1000):"";
  c.company_name=typeof input?.company_name==="string"?input.company_name.trim().slice(0,80):"";
  return c;
}
function select(name,label,def,o){return {name,label,default:def,type:"String",required:true,attributes:{options:Object.entries(o).map(([name,label])=>({name,label}))}}}
function fields(){return [...Object.entries(selects).map(([k,[l,d,o]])=>select(k,l,d,o)),
  ...Object.entries(flags).map(([name,[label,d]])=>({name,label,default:d,type:"Bool"})),
  {name:"company_name",label:"Firmenname (leer: Saltcorn-Sitename)",type:"String",attributes:{maxlength:80}}]}
function userFields(ctx={}){return [select("user_skin","Mein Design",pick(ctx.user_skin,modes,"inherit"),{inherit:"Systemvorgabe übernehmen",...modes}),
  {name:"favorite_routes",type:"String",label:"Meine Menüfavoriten",default:ctx.favorite_routes||"",
   sublabel:"Interne Menüpfade mit Komma trennen, z. B. /view/Meine-Zeiten, /page/Projekte. Nur sichtbare Menüeinträge werden angezeigt."}]}
function mode(c,logged){return logged?(c.user_skin==="inherit"?c.skin:c.user_skin):c.anonymous_skin}
function vars(c){const color=colors[c.theme_primary], [light,dark]=base[c.theme_base];
  return `:root{font-size:${Number(c.font_size)/16*100}%;--kt-font:${fonts[c.font_family]};--kt-primary:${color};--kt-radius:${c.theme_radius}rem;--kt-paper:${light};--kt-night:${dark};--kt-nav-y:${c.navbar_condensed?".36":".68"}rem;--kt-rgb:${[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)).join(",")}}`;}
module.exports={esc,colors,fonts,base,modes,selects,flags,clean,fields,userFields,mode,vars};

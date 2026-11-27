"use strict";
const test=require("node:test"),assert=require("node:assert/strict"),vm=require("node:vm"),fs=require("node:fs");
const {clean,fields,userFields,mode,vars}=require("../options"),{shell,favorites}=require("../shell"),{preview}=require("../preview");
test("Eigenständiger Plugin-Vertrag ohne frühen Saltcorn-Import",()=>{
 const p=require("..");assert.equal(p.plugin_name,"saltcorn-kimaitheme");
 for(const k of ["configuration_workflow","user_config_form","layout","routes"])assert.equal(typeof p[k],"function");
 assert.equal(typeof p.layout({}).wrap,"function");assert.equal(p.routes({})[0].url,"/kimaitheme/vorschau");
});
test("Voreinstellungen entsprechen dem Kimai-Profil",()=>{
 const c=clean();assert.equal(c.navbar_dark,true);assert.equal(c.navbar_condensed,true);assert.equal(c.boxed_layout,false);
 assert.equal(c.theme_primary,"blue");assert.equal(c.theme_base,"neutral");assert.equal(c.theme_radius,"0.5");assert.equal(c.skin,"auto");
 assert.equal(new Set(fields().map(f=>f.name)).size,fields().length);
});
test("Öffentlicher Modus ist unabhängig vom persönlichen und globalen Standard",()=>{
 const c=clean({anonymous_skin:"dark",skin:"default",user_skin:"auto"});assert.equal(mode(c,false),"dark");assert.equal(mode(c,true),"auto");
 assert.equal(mode(clean({...c,user_skin:"inherit"}),true),"default");assert.deepEqual(userFields({}).map(f=>f.name),["user_skin","favorite_routes"]);
});
test("Getrennte Layouts, Kontomenü und escaped Firmenname",()=>{
 const ctx={brand:{name:"Saltcorn"},req:{user:{id:1}},menu:[{items:[{label:"Projekte",link:"/page/projekte"}]}]};
 for(const boxed of [true,false]){
 const s=shell(clean({boxed_layout:boxed,company_name:"<Test>",navbar_overlap:true}),ctx,"<p>Beispiel</p>");
 assert.ok(s.includes(boxed?"kt-boxed":"kt-vertical"));assert.ok(s.includes("kt-overlap"));assert.ok(s.includes("&lt;Test&gt;"));
 assert.ok(s.includes("/plugins/user_configure/saltcorn-kimaitheme"));assert.ok(s.includes('id="page-inner-content"'))}
});
test("Nur sichtbare lokale Menüpunkte als Favoriten",()=>{
 const allowed={label:"Projekt",link:"/page/a"};assert.deepEqual(favorites("/page/b, /page/a, /page/a,https://invalid.test",[{subitems:[allowed]}]),[allowed]);
});
test("Nur erlaubte Farb- und CSS-Werte; falsche Bool-Werte aktivieren nichts",()=>{
 const c=clean({theme_primary:"</style>",theme_radius:"2; color:red",boxed_layout:"false"});
 assert.equal(c.boxed_layout,false);assert.equal(c.theme_primary,"blue");assert.ok(!vars(c).includes("</style>"));
});
test("Vorschau überschreibt keine Einstellungen und enthält beide Vergleichskarten",()=>{
 const html=preview(clean());for(const s of ['method="get"',"Helle Arbeitsfläche","Dunkle Arbeitsfläche","Gespeicherten Stand laden"])assert.ok(html.includes(s));
 const route=require("..").routes({})[0];const res={set(){},status(v){this.code=v;return this},send(){}};
 route.callback({user:{role_id:4}},res);assert.equal(res.code,403);
});
test("Automatik folgt dem Gerät auch nach Wechsel im geöffneten Tab",()=>{
 const root={dataset:{ktMode:"auto"}},media={matches:true,addEventListener(_,fn){this.change=fn}};
 vm.runInNewContext(fs.readFileSync(require.resolve("../public/mode.js"),"utf8"),{document:{documentElement:root},window:{matchMedia:()=>media}});
 assert.equal(root.dataset.bsTheme,"dark");media.matches=false;media.change();assert.equal(root.dataset.bsTheme,"light");
});
test("Schrift-/Farbmatrix, relative Größe und sichere Menüprotokolle",()=>{
 const c=clean({font_family:"georgia",font_size:"20"});
 assert.match(vars(c),/font-size:125%;--kt-font:Georgia,serif/);
 assert.equal((preview(c).match(/Aa 123/g)||[]).length,80);
 const safe=require("../shell").safeURL;
 for(const x of ["javascript:alert(1)","//external.invalid/x","data:text/html,x"])assert.equal(safe(x),"");
});

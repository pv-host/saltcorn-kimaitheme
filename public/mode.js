"use strict";
(()=>{const root=document.documentElement;
  if(root.dataset.ktMode!=="auto"||!window.matchMedia)return;
  const media=window.matchMedia("(prefers-color-scheme: dark)");
  const paint=()=>{root.dataset.bsTheme=media.matches?"dark":"light"};
  paint();if(media.addEventListener)media.addEventListener("change",paint);else media.addListener(paint);
})();

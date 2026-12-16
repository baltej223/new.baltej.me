export const PALETTE_KEY = "palette";

/** Inlined in <head>: applies a saved (or ?palette=) palette before first paint. */
export const paletteBootScript = `try{var q=new URLSearchParams(location.search).get("palette");var p=q||localStorage.getItem("${PALETTE_KEY}");if(p&&p!=="cooling")document.documentElement.dataset.palette=p}catch(e){}`;

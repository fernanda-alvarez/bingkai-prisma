// src/js/modules/08-pro-patches.js — Pro patches for solo edition (importBundleInput3, topbar sync, etc.)
// Keep as small post-patch layer so we don't churn 01-storage.js
(function(){
  "use strict";
  if(window.__prismaProPatchesInit) return;
  window.__prismaProPatchesInit = true;

  function patchImportBundle(){
    // Support new importBundleInput3 added in Pro template (keeps old 2 working)
    const el = document.getElementById("importBundleInput3");
    if(el && !el.dataset.bound){
      el.dataset.bound="1";
      el.addEventListener("change", (e)=>{
        const f=e.target.files?.[0];
        if(f && typeof importProjectBundleFile==="function") importProjectBundleFile(f);
        e.target.value="";
      });
    }
  }

  function syncTopbar(){
      try{
        const cur = (typeof getCurrentProject==="function" ? getCurrentProject() : null);
        const sub = document.getElementById("topbarProjectSubtitle");
        if(sub && cur) sub.textContent = `${cur.name}${cur.meta?.prosperoId?` · PROSPERO ${cur.meta.prosperoId}`:""} · ${new Date(cur.updatedAt).toLocaleDateString()}`;
        const cnt = document.getElementById("toolbarProjectCount");
        if(cnt){
          const n = (typeof getProjects==="function" ? getProjects().length : 0);
          cnt.textContent = String(n);
        }
      }catch(_){}
  }

  function patchUpdateProjectUI(){
    // Storage dispatches this event after updating the canonical project UI.
    // The Pro layer listens instead of polling localStorage or document clicks.
    window.addEventListener("prisma:project-ui-updated", syncTopbar);
    window.addEventListener("storage", syncTopbar);
    syncTopbar();
  }

  function injectAutosavePicker(){
    const host = document.getElementById("checkpointSummary")?.parentElement;
    const indicator = document.getElementById("autosaveIndicator");
    if(!host || !indicator || document.getElementById("pickAutosaveFolderBtn")) return;
    const row = document.createElement("div");
    row.className = "action-row";
    row.style.marginTop = "8px";
    row.innerHTML = `<button id="pickAutosaveFolderBtn" class="secondary small" type="button" title="Pick a folder for automatic .prisma.json saves (File System Access, optional)">Pick autosave folder</button>
      <button id="autosaveNowBtn" class="secondary small" type="button">Save to folder now</button>
      <span class="helper" style="align-self:center;">Solo · optional · stays offline</span>`;
    indicator.after(row);
    document.getElementById("pickAutosaveFolderBtn")?.addEventListener("click", async ()=>{
      if(window.__prismaProStorage?.pickAutosaveFolder){
        const ok = await window.__prismaProStorage.pickAutosaveFolder();
        if(ok && typeof setStatus==="function") setStatus("Autosave folder set — will save every 60s + on hide.");
      }
    });
    document.getElementById("autosaveNowBtn")?.addEventListener("click", async ()=>{
      const ok = await window.__prismaProStorage?.autosaveToFolder?.();
      if(typeof setStatus==="function") setStatus(ok ? "Saved bundle to autosave folder." : "No autosave folder set — pick one first.", !ok);
    });
  }

  document.addEventListener("DOMContentLoaded", ()=>{
    patchImportBundle();
    patchUpdateProjectUI();
    injectAutosavePicker();
  });

  // Also ensure split menu hides on Escape
  document.addEventListener("keydown", (e)=>{
    if(e.key==="Escape"){
      const m=document.getElementById("exportSplitMenu");
      if(m && !m.hasAttribute("hidden")) m.setAttribute("hidden","");
      const ow=document.getElementById("cmdPaletteOverlay");
      if(ow && !ow.hidden) {/* let palette handle it */}
    }
  });

})();

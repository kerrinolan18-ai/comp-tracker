// Runs tools/weekly/live.py (the same Python the hourly check uses) in the browser with Pyodide, off the main thread.
importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
let py=null;
self.onmessage=async ev=>{
  const {files,cfg,raw,events}=ev.data;
  try{
    if(!py){postMessage({st:'loading'});py=await loadPyodide();await py.loadPackage('numpy')}
    postMessage({st:'calculating'});
    for(const p in files){const d=p.slice(0,p.lastIndexOf('/'));try{py.FS.mkdirTree('/w/'+d)}catch(e){}py.FS.writeFile('/w/'+p,files[p])}
    py.FS.mkdirTree('/w/in');py.FS.writeFile('/w/in/config.json',cfg);py.FS.writeFile('/w/in/raw.txt',raw);py.FS.writeFile('/w/in/events.txt',events);
    await py.runPythonAsync("import sys,runpy,os\nos.chdir('/w/tools/weekly')\nsys.argv=['live.py','/w/in/config.json','/w/in/raw.txt','/w/data','/w/in/out.json']\nrunpy.run_path('/w/tools/weekly/live.py',run_name='__main__')");
    postMessage({st:'done',out:py.FS.readFile('/w/in/out.json',{encoding:'utf8'})});
  }catch(e){postMessage({st:'error',msg:String(e).slice(-400)})}
};

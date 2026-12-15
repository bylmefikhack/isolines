const fileHost=window.IsolineFiles||window.webkit?.messageHandlers?.isolines;
let pendingPacket=null,transferring=false;
window.isolineAck=ok=>{const callback=pendingPacket;pendingPacket=null;callback?.(ok)};
function sendPacket(value){
  return new Promise((resolve,reject)=>{
    const timer=setTimeout(()=>{pendingPacket=null;reject(new Error('timeout'))},90000);
    pendingPacket=ok=>{clearTimeout(timer);if(ok)resolve();else reject(new Error('export'))};
    fileHost.postMessage(value)
  })
}
async function nativeExport(blob,filename){
  if(transferring){toast('Завершите сохранение предыдущего файла.');return}
  transferring=true;
  const previous=$('saveFile')||$('projectFile');
  if(previous)previous.disabled=true;
  try{
    await sendPacket('B'+safeName(filename));
    const chunk=192*1024;
    for(let i=0;i<blob.size;i+=chunk){
      if(previous)previous.textContent='Подготовка '+Math.floor(100*i/blob.size)+'%';
      const data=new Uint8Array(await blob.slice(i,i+chunk).arrayBuffer());
      let text='';
      for(let j=0;j<data.length;j+=8192)text+=String.fromCharCode(...data.subarray(j,j+8192));
      await sendPacket('D'+btoa(text));
    }
    await sendPacket('E');
  }catch{
    try{fileHost.postMessage('X')}catch{}
    if(dialog.open){const node=document.createElement('p');node.textContent='Ошибка сохранения файла.';$('modal').append(node)}
    else toast('Не удалось сохранить файл. Проверьте свободное место.')
  }finally{
    transferring=false;
    if(previous){previous.disabled=false;previous.textContent='Сохранить '+filename.split('.').pop().toUpperCase()}
  }
}

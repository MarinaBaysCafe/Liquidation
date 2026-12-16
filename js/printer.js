// ESC/POS receipt printing: Web Bluetooth (BLE printers) or the RawBT Android app.
const SERVICES=['000018f0-0000-1000-8000-00805f9b34fb','0000ff00-0000-1000-8000-00805f9b34fb','0000ffe0-0000-1000-8000-00805f9b34fb','49535343-fe7d-4ae5-8fa9-9fafd205e455','e7810a71-73ae-499d-8c15-faa9aef0c3f2'];
let channel=null;
const clean=s=>String(s).replace(/₱/g,'PHP ').replace(/[’‘]/g,"'").normalize('NFD').replace(/[^\x20-\x7e]/g,'');
const money=n=>n==null?'-':n.toFixed(2);

export function receipt({rows,start,spent,end},width){
  const line='-'.repeat(width)+'\n';
  const pair=(l,r)=>{l=clean(l);const room=width-r.length-1;return l.slice(0,room).padEnd(room)+' '+r+'\n'};
  let t="\x1b@\x1ba\x01\x1bE\x01Marina Bay's Cafe\nLiquidation\n\x1bE\x00\x1ba\x00"+line;
  for(const r of rows){
    t+=clean(r.date+' '+(r.item||'Missing name')).slice(0,width)+'\n';
    const qty=r.qty===''?'1':r.qty;
    t+=pair('  '+qty+' '+r.unit+' x '+(r.price===''?'-':money(+r.price)),money(r.amount));
  }
  t+=line+pair('Starting cash',money(start))+pair('Total spent',money(spent))+'\x1bE\x01'+pair('Ending cash',money(end))+'\x1bE\x00\n\n\n';
  return new TextEncoder().encode(t);
}

async function connect(){
  if(channel&&channel.service.device.gatt.connected)return channel;
  const device=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:SERVICES});
  const server=await device.gatt.connect();
  for(const service of await server.getPrimaryServices())
    for(const c of await service.getCharacteristics())
      if(c.properties.write||c.properties.writeWithoutResponse)return channel=c;
  device.gatt.disconnect();
  throw new Error('unsupported');
}

export async function printBluetooth(bytes){
  const c=await connect();
  for(let i=0;i<bytes.length;i+=20){
    const part=bytes.slice(i,i+20);
    if(c.properties.write)await c.writeValueWithResponse(part);
    else{await c.writeValueWithoutResponse(part);await new Promise(r=>setTimeout(r,20))}
  }
}

export const printRawBT=bytes=>{location.href='rawbt:base64,'+btoa(String.fromCharCode(...bytes))};

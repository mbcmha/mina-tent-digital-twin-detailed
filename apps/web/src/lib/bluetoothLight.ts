const SERVICE_UUIDS=[0xfff0,0xffe0,"0000ffd5-0000-1000-8000-00805f9b34fb"] as BluetoothServiceUUID[];
const CHARACTERISTIC_UUIDS=[0xfff3,0xffe1,"0000ffd9-0000-1000-8000-00805f9b34fb"] as BluetoothCharacteristicUUID[];

type BluetoothServiceUUID=number|string;
type BluetoothCharacteristicUUID=number|string;
interface BluetoothCharacteristic{uuid:string;writeValue(data:BufferSource):Promise<void>}
interface BluetoothService{getCharacteristic(uuid:BluetoothCharacteristicUUID):Promise<BluetoothCharacteristic>}
interface BluetoothServer{connected:boolean;connect():Promise<BluetoothServer>;getPrimaryService(uuid:BluetoothServiceUUID):Promise<BluetoothService>;disconnect():void}
interface BluetoothDevice{name?:string;gatt?:BluetoothServer;addEventListener(type:string,listener:()=>void):void}
interface BluetoothApi{requestDevice(options:{filters:Array<{namePrefix:string}>;optionalServices:BluetoothServiceUUID[]}):Promise<BluetoothDevice>}

export class LotusLanternLight{
  private device:BluetoothDevice|null=null;
  private characteristic:BluetoothCharacteristic|null=null;
  private disconnectedListener:(()=>void)|null=null;

  static supported(){return "bluetooth" in navigator}
  get connected(){return Boolean(this.device?.gatt?.connected&&this.characteristic)}
  get name(){return this.device?.name||"LED Bluetooth"}

  async connect(onDisconnect:()=>void){
    const bluetooth=(navigator as Navigator&{bluetooth:BluetoothApi}).bluetooth;
    this.device=await bluetooth.requestDevice({filters:[{namePrefix:"BLEDOB"},{namePrefix:"ELK-BLEDOB"}],optionalServices:SERVICE_UUIDS});
    if(!this.device.gatt)throw new Error("تعذر الوصول إلى وحدة Bluetooth في المصباح.");
    const server=await this.device.gatt.connect();
    for(const serviceUuid of SERVICE_UUIDS){
      try{
        const service=await server.getPrimaryService(serviceUuid);
        for(const characteristicUuid of CHARACTERISTIC_UUIDS){
          try{this.characteristic=await service.getCharacteristic(characteristicUuid);break}catch{/* جرّب ملف Lotus Lantern التالي */}
        }
      }catch{/* جرّب خدمة Lotus Lantern التالية */}
      if(this.characteristic)break;
    }
    if(!this.characteristic){server.disconnect();throw new Error("تم العثور على الجهاز، لكن بروتوكول وحدة LED غير مدعوم.")}
    this.disconnectedListener=()=>{this.characteristic=null;onDisconnect()};
    this.device.addEventListener("gattserverdisconnected",this.disconnectedListener);
    return this.name;
  }

  disconnect(){this.device?.gatt?.disconnect();this.characteristic=null}
  private async write(bytes:number[]){if(!this.characteristic)throw new Error("المصباح غير متصل.");await this.characteristic.writeValue(Uint8Array.from(bytes))}
  async power(on:boolean){await this.write(on?[0x7e,0x07,0x04,0xff,0x00,0x01,0x02,0x01,0xef]:[0x7e,0x07,0x04,0x00,0x00,0x00,0x02,0x01,0xef])}
  async color(hex:string,brightness=1){
    const rgb=hex.replace("#","").match(/.{2}/g)?.map(value=>Math.round(parseInt(value,16)*brightness));
    if(!rgb||rgb.length!==3)throw new Error("لون غير صالح.");
    await this.write([0x7e,0x07,0x05,0x03,rgb[0],rgb[1],rgb[2],0x10,0xef]);
  }
  async brightness(percent:number){await this.write([0x7e,0x04,0x01,Math.max(1,Math.min(100,Math.round(percent))),0x01,0xff,0x02,0x01,0xef])}
}

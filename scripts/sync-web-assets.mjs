import {cpSync,mkdirSync,readdirSync,readFileSync,rmSync,writeFileSync} from "node:fs";
import {join,resolve} from "node:path";

const root=resolve(import.meta.dirname,"..");const target=join(root,"apps/web/public/downloads");
rmSync(target,{recursive:true,force:true});mkdirSync(target,{recursive:true});
cpSync(join(root,"cad/exports/glb/tent-web.glb"),join(target,"tent-web.glb"));
cpSync(join(root,"cad/exports/glb/mina-tent-detailed.glb"),join(target,"mina-tent-detailed.glb"));
cpSync(join(root,"cad/exports/obj/tent-assembled.obj"),join(target,"tent-assembled.obj"));
cpSync(join(root,"cad/exports/geometry-metadata.json"),join(target,"geometry-metadata.json"));

const crcTable=Array.from({length:256},(_,n)=>{let c=n;for(let k=0;k<8;k++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
const crc32=data=>{let c=0xffffffff;for(const byte of data)c=crcTable[(c^byte)&255]^(c>>>8);return (c^0xffffffff)>>>0};
const u16=n=>{const b=Buffer.alloc(2);b.writeUInt16LE(n);return b};const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32LE(n);return b};
const files=readdirSync(join(root,"cad/exports/stl")).filter(x=>x.endsWith(".stl")).sort().map(name=>({name,data:readFileSync(join(root,"cad/exports/stl",name))}));
const local=[];const central=[];let offset=0;
for(const file of files){const name=Buffer.from(file.name);const crc=crc32(file.data);const header=Buffer.concat([u32(0x04034b50),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(file.data.length),u32(file.data.length),u16(name.length),u16(0),name]);local.push(header,file.data);central.push(Buffer.concat([u32(0x02014b50),u16(20),u16(20),u16(0),u16(0),u16(0),u16(0),u32(crc),u32(file.data.length),u32(file.data.length),u16(name.length),u16(0),u16(0),u16(0),u16(0),u32(0),u32(offset),name]));offset+=header.length+file.data.length}
const centralBuffer=Buffer.concat(central);const end=Buffer.concat([u32(0x06054b50),u16(0),u16(0),u16(files.length),u16(files.length),u32(centralBuffer.length),u32(offset),u16(0)]);writeFileSync(join(target,"stl-bundle.zip"),Buffer.concat([...local,centralBuffer,end]));
console.log(`Synced web downloads and packaged ${files.length} STL files.`);

#!/usr/bin/env python3
"""Dependency-free parametric kit generator. Outputs watertight ASCII STL, OBJ and GLB."""
import argparse,json,math,struct
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
CFG=json.loads((ROOT/'configuration/tent_config.json').read_text())
FACES=((0,1,2),(0,2,3),(4,6,5),(4,7,6),(0,4,5),(0,5,1),(1,5,6),(1,6,2),(2,6,7),(2,7,3),(3,7,4),(3,4,0))
def box(x,y,z):
 v=[(-x/2,-y/2,-z/2),(x/2,-y/2,-z/2),(x/2,y/2,-z/2),(-x/2,y/2,-z/2),(-x/2,-y/2,z/2),(x/2,-y/2,z/2),(x/2,y/2,z/2),(-x/2,y/2,z/2)]
 return v,FACES
def write_stl(path,name,dims):
 v,f=box(*dims); lines=[f'solid {name}']
 for a,b,c in f:
  p,q,r=v[a],v[b],v[c]; u=tuple(q[i]-p[i] for i in range(3));w=tuple(r[i]-p[i] for i in range(3));n=(u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]);mag=math.sqrt(sum(t*t for t in n))or 1;n=tuple(t/mag for t in n);lines+=[' facet normal '+' '.join(map(str,n)),'  outer loop',*['   vertex '+' '.join(map(str,v[i])) for i in (a,b,c)],'  endloop',' endfacet']
 lines+=['endsolid'];path.write_text('\n'.join(lines)+'\n')
def write_obj(path,parts):
 lines=['# Mina tent assembled model; millimetres'];offset=1
 for name,dims,pos in parts:
  v,f=box(*dims);lines.append('o '+name);lines += [f'v {p[0]+pos[0]} {p[1]+pos[1]} {p[2]+pos[2]}' for p in v];lines += ['f '+' '.join(str(offset+i+1) for i in face) for face in f];offset+=8
 path.write_text('\n'.join(lines)+'\n')
def write_glb(path,parts):
 verts=[];inds=[]
 for _,dims,pos in parts:
  v,f=box(*dims);o=len(verts);verts += [(a+pos[0],c+pos[2],-b-pos[1]) for a,b,c in v];inds += [o+i for face in f for i in face]
 raw=b''.join(struct.pack('<3f',*v) for v in verts);raw+=b'\0'*(-len(raw)%4);io=len(raw);raw+=b''.join(struct.pack('<I',i) for i in inds);raw+=b'\0'*(-len(raw)%4)
 doc={"asset":{"version":"2.0","generator":"Mina CAD"},"buffers":[{"byteLength":len(raw)}],"bufferViews":[{"buffer":0,"byteOffset":0,"byteLength":io,"target":34962},{"buffer":0,"byteOffset":io,"byteLength":len(raw)-io,"target":34963}],"accessors":[{"bufferView":0,"componentType":5126,"count":len(verts),"type":"VEC3"},{"bufferView":1,"componentType":5125,"count":len(inds),"type":"SCALAR"}],"meshes":[{"primitives":[{"attributes":{"POSITION":0},"indices":1}]}],"nodes":[{"mesh":0,"name":"tent-01"}],"scenes":[{"nodes":[0]}],"scene":0};js=json.dumps(doc,separators=(',',':')).encode();js+=b' '*(-len(js)%4);total=12+8+len(js)+8+len(raw);path.write_bytes(struct.pack('<4sII',b'glTF',2,total)+struct.pack('<I4s',len(js),b'JSON')+js+struct.pack('<I4s',len(raw),b'BIN\0')+raw)
def components(scale):
 w=CFG['full_scale_width_mm']/scale;l=CFG['full_scale_length_mm']/scale;h=CFG['full_scale_height_mm']/scale;wall=max(CFG['wall_thickness_model_mm'],1.2);post=CFG['frame_post_model_mm'];half=w/2
 return [('base-q1',(half,half,2),( -half/2,-half/2,1)),('base-q2',(half,half,2),(half/2,-half/2,1)),('base-q3',(half,half,2),(-half/2,half/2,1)),('base-q4',(half,half,2),(half/2,half/2,1)),('floor-surface',(min(200,w),min(200,l),1.6),(0,0,3)),('corner-post',(post,post,h),(0,0,h/2)),('intermediate-post',(post,post,h),(0,0,h/2)),('perimeter-beam',(min(w,210),post,post),(0,0,0)),('roof-frame',(min(w,210),post,post),(0,0,0)),('roof-shell-left',(min(w/2,205),min(l,205),wall),(0,0,0)),('roof-shell-right',(min(w/2,205),min(l,205),wall),(0,0,0)),('wall-panel',(min(w/2,200),wall,h*.9),(0,0,0)),('door-frame',(CFG['door_width_mm']/scale+post*2,post,CFG['door_height_mm']/scale+post),(0,0,0)),('door-01',(CFG['door_width_mm']/scale-wall*2,wall,CFG['door_height_mm']/scale-wall),(0,0,0)),('door-02',(CFG['door_width_mm']/scale-wall*2,wall,CFG['door_height_mm']/scale-wall),(0,0,0)),('light-housing',(24,24,8),(0,0,0)),('esp32-enclosure',(65,45,24),(0,0,0)),('cable-channel',(100,8,6),(0,0,0)),('sensor-enclosure',(24,18,12),(0,0,0)),('switch-enclosure',(40,28,22),(0,0,0)),('power-enclosure',(80,45,28),(0,0,0)),('alignment-pin',(5,5,16),(0,0,0)),('magnet-connector',(12,12,4),(0,0,0)),('bed-placeholder',(95,38,8),(0,0,0)),('demo-wall-transparent',(min(w/2,200),wall,h*.55),(0,0,0))]
def main():
 p=argparse.ArgumentParser();p.add_argument('--scale',type=int,default=20);p.add_argument('--export-all',action='store_true');a=p.parse_args();
 if a.scale not in CFG['supported_scales']:raise SystemExit('scale must be one of '+str(CFG['supported_scales']))
 parts=components(a.scale);out=ROOT/'exports';[d.mkdir(parents=True,exist_ok=True) for d in [out/'stl',out/'obj',out/'glb',out/'step',out/'3mf',out/'print-plates']]
 for n,d,_ in parts:write_stl(out/'stl'/f'{n}.stl',n,d)
 write_obj(out/'obj'/'tent-assembled.obj',parts);write_obj(out/'obj'/'tent-exploded.obj',[(n,d,(i%5*60,i//5*60,0)) for i,(n,d,_) in enumerate(parts)]);write_glb(out/'glb'/'tent-web.glb',parts)
 metadata={"scale":a.scale,"fullScaleMm":[8000,8000,3000],"modelMm":[8000/a.scale,8000/a.scale,3000/a.scale],"doors":CFG["doors"],"lights":CFG["lights"],"components":[{"name":n,"dimensionsMm":d,"quantity":4 if n=='corner-post' else 2 if n in ('intermediate-post','perimeter-beam','roof-frame','wall-panel') else 1} for n,d,_ in parts],"unsupportedExports":{"STEP":"CadQuery/OpenCascade not installed","3MF":"3MF library not installed; STL source provided"}}
 (out/'geometry-metadata.json').write_text(json.dumps(metadata,indent=2));(out/'step'/'README.txt').write_text('STEP generation requires CadQuery. Install cadquery then extend this reproducible generator.\n');(out/'3mf'/'README.txt').write_text('3MF generation is unavailable without a 3MF writer. Import supplied STL files into your slicer and save as 3MF.\n')
 plates={};
 for i,(n,d,_) in enumerate(parts):plates.setdefault(f'plate-{i//6+1:02}',[]).append(n)
 (out/'print-plates'/'layouts.json').write_text(json.dumps(plates,indent=2));print(f'Generated {len(parts)} watertight STL files, OBJ assembly/exploded models and GLB at 1:{a.scale}')
if __name__=='__main__':main()

import sys,json,struct,numpy as np
def load(p):
    b=open(p,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bin_=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];t={5121:'u1',5123:'<u2',5125:'<u4',5126:'<f4'}[a['componentType']];c={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',0);d=np.dtype(t)
        if st and st!=d.itemsize*c:
            return np.stack([np.frombuffer(bin_,d,c,o+k*st) for k in range(a['count'])])
        return np.frombuffer(bin_,d,a['count']*c,o).reshape(-1,c)
    out=[]
    def mat(n):
        if 'matrix' in n:return np.array(n['matrix']).reshape(4,4).T
        T=np.eye(4);T[:3,3]=n.get('translation',[0,0,0]);x,y,z,w=n.get('rotation',[0,0,0,1]);s=n.get('scale',[1,1,1])
        R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]);M=np.eye(4);M[:3,:3]=R*np.array(s);return T@M
    def walk(i,M,path):
        n=j['nodes'][i];M=M@mat(n);nm=n.get('name','?')
        if 'mesh' in n:
            for pr in j['meshes'][n['mesh']]['primitives']:
                V=acc(pr['attributes']['POSITION']).astype(float);V=(M[:3,:3]@V.T).T+M[:3,3];out.append((path+[nm],V,acc(pr['indices']).reshape(-1,3).astype(int)))
        for c in n.get('children',[]):walk(c,M,path+[nm])
    for r in j['scenes'][0]['nodes']:walk(r,np.eye(4),[])
    return out
if __name__=='__main__':
    L=load(sys.argv[1]);print(len(L))
    for p,V,F in L:
        c=(V.min(0)+V.max(0))/2;print('/'.join(p[1:]),len(V),len(F),np.round(c*100,1),np.round((V.max(0)-V.min(0))*100,1))

import BusinessScreen from '../src/modules/business/BusinessScreen';
import {beforeEach,expect,it,vi} from 'vitest';
const h=vi.hoisted(()=>({values:[] as any[],cursor:0,effect:null as any,snapshot:vi.fn(),get:vi.fn(),commit:null as any,resume:null as any,stop:vi.fn(),remove:vi.fn(),focused:true}));
vi.mock('react',async original=>({...await original<typeof import('react')>(),useState:(initial:unknown)=>{const i=h.cursor++;if(!(i in h.values))h.values[i]=typeof initial==='function'?initial():initial;return[h.values[i],(v:unknown)=>{h.values[i]=typeof v==='function'?v(h.values[i]):v;}];},useCallback:((fn:any)=>fn) as typeof import('react').useCallback,useEffect:(fn:unknown)=>{h.effect=fn;}}));
vi.mock('react-native',()=>({View:'View',AppState:{addEventListener:(_name:string,fn:unknown)=>{h.resume=fn;return{remove:h.remove};}}}));
vi.mock('expo-router',()=>({useIsFocused:()=>h.focused,router:{push:vi.fn()}}));
vi.mock('../src/design/ThemeProvider',()=>({useTheme:()=>({name:'dark'})}));
vi.mock('../src/ui/components',()=>Object.fromEntries(['ActionButton','Body','Card','DashboardAction','IconBadge','Screen'].map(k=>[k,k])));
vi.mock('../src/modules/money/fields',()=>({ErrorNotice:'ErrorNotice'}));
vi.mock('../src/modules/money/localStore',()=>({getMoneyStore:h.get}));
vi.mock('../src/core/errors',()=>({userMessage:(e:Error)=>e.message}));
vi.mock('../src/modules/business/store',()=>({BusinessStore:class {snapshot(){return h.snapshot();}}}));
vi.mock('../src/modules/business/HolderForm',()=>({HolderForm:'HolderForm'}));
vi.mock('../src/modules/business/domain',()=>({legalForms:[['individual','DBA']]}));
vi.mock('../src/storage/changeEvents',()=>({onDataCommitted:(fn:unknown)=>{h.commit=fn;return h.stop;}}));
function render(){h.cursor=0;return BusinessScreen();}
function all(n:any,out:any[]=[]):any[]{if(Array.isArray(n)){n.forEach(v=>all(v,out));}else if(n?.props){out.push(n);all(n.props.children,out);}return out;}
const text=(tree=render())=>all(tree).filter(n=>n.type==='Body').map(n=>n.props.children).flat().join(' ');
const empty=()=>({holders:[],dbas:[],projects:[]}),data=()=>({...empty(),holders:[{id:'FICTICIO',legalName:'Negocio FICTICIO',legalForm:'individual',municipality:'Prueba',version:1}]}),settle=()=>new Promise(r=>setTimeout(r,10));
beforeEach(()=>{vi.clearAllMocks();h.values=[];h.cursor=0;h.effect=null;h.commit=null;h.resume=null;h.focused=true;h.get.mockResolvedValue({});h.snapshot.mockResolvedValue(empty());});
it('no keyboard button mode or false empty state while opening the database',()=>{const tree=render();expect(tree.props.keyboardForm).toBe(false);expect(text(tree)).not.toContain('No hay negocios');expect(text(tree)).toContain('Abriendo perfiles');});
it('loads saved profiles without modifying the database',async()=>{h.snapshot.mockResolvedValue(data());render();h.effect();await settle();expect(text()).toContain('Negocio FICTICIO');expect(render().props.keyboardForm).toBe(false);});
it('keyboard form is enabled only while creating or editing and disabled on cancel',async()=>{render();h.effect();await settle();all(render()).find(n=>n.props.testID==='business-create').props.onPress();expect(render().props.keyboardForm).toBe(true);all(render()).find(n=>n.type==='HolderForm').props.cancel();expect(render().props.keyboardForm).toBe(false);});
it('shows an honest empty state only after a successful load',async()=>{render();h.effect();await settle();expect(text()).toContain('No hay negocios guardados en esta cuenta y dispositivo');});
it('a read failure is visible without claiming the user has no saved profiles',async()=>{h.snapshot.mockRejectedValue(Error('FICTICIO lectura'));render();h.effect();await settle();expect(all(render()).find(n=>n.type==='ErrorNotice').props.message).toBe('FICTICIO lectura');expect(text()).not.toContain('No hay negocios');});
it('refreshes profiles after an existing local commit',async()=>{render();h.effect();await settle();h.snapshot.mockResolvedValue(data());h.commit();await settle();expect(text()).toContain('Negocio FICTICIO');});
it('refreshes on device resume and unsubscribes on leaving',async()=>{render();const stop=h.effect();await settle();h.snapshot.mockResolvedValue(data());h.resume('active');await settle();expect(text()).toContain('Negocio FICTICIO');stop();expect(h.stop).toHaveBeenCalledOnce();expect(h.remove).toHaveBeenCalledOnce();});
it('ignores a stale response after the screen is left',async()=>{let resolve!:(v:unknown)=>void;h.snapshot.mockImplementationOnce(()=>new Promise(r=>{resolve=r;}));render();const stop=h.effect();await settle();stop();resolve(data());await settle();expect(text()).not.toContain('Negocio FICTICIO');});
it('a superseded empty snapshot cannot overwrite the latest saved profiles',async()=>{render();h.effect();await settle();let resolve!:(v:unknown)=>void;h.snapshot.mockImplementationOnce(()=>new Promise(r=>{resolve=r;})).mockResolvedValueOnce(data());h.commit();h.commit();await settle();expect(text()).toContain('Negocio FICTICIO');resolve(empty());await settle();expect(text()).toContain('Negocio FICTICIO');});

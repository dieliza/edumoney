import {useEffect,useState} from 'react';
import {ownerDeviceAccess,ownerFetch} from '../../native/ownerTransport';
/** Hiding the controls is not authorization; every operation is checked by the server. */
export function useReaderOwner(){const[state,setState]=useState({owner:false,loading:true});useEffect(()=>{let live=true;void ownerDeviceAccess().then(device=>ownerFetch('/api/receipt-service/admin',{headers:device.headers})).then(async response=>{const owner=response.ok&&(await response.json()).owner===true;if(live)setState({owner,loading:false});}).catch(()=>{if(live)setState({owner:false,loading:false});});return()=>{live=false;};},[]);return state;}

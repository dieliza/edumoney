import {Field} from '../money/fields';
export function ApiKeyField({value,onChange}:{value:string;onChange(value:string):void}){return <Field label="Clave de API de Anthropic" value={value} onChangeText={onChange} secure maxLength={256}/>;}

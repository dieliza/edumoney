import {validDate} from '../../money/domain';
import {UserInputError} from '../../../core/errors';
import {validateReading} from './details';
import type {AnthropicReading} from './types';
/** Validate the existing document contract before any proposal or array access. */
export function receivedReading(value:unknown):AnthropicReading{
 try{if(!value||typeof value!=='object'||Array.isArray(value))throw Error();const reading=value as AnthropicReading;validateReading(reading);
  if(reading.warnings.some(w=>typeof w!=='string')||reading.deductions.some(d=>typeof d.label!=='string'||typeof d.category!=='string')||reading.earnings.some(e=>typeof e.code!=='string'))throw Error();
  for(const date of [reading.date,reading.period_start,reading.period_end,reading.details?.due_date??null])if(date!==null&&!validDate(date))throw Error();
  if(reading.details&&(reading.details.items.some(i=>typeof i.description!=='string')||reading.details.taxes.some(t=>typeof t.label!=='string')||reading.details.employer_contributions.some(e=>typeof e.label!=='string')))throw Error();
  return reading;}
 catch{throw new UserInputError('No se pudo validar el desglose recibido. Tus datos se conservan; repite la foto o completa los campos manualmente.');}
}

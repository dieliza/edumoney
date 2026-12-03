import {UserInputError} from '../../core/errors';
import type {ExactCents} from './pr-core-candidate';

/** Exact, signed fractions of a cent. No implicit tax-form rounding. */
export type Rational = {n:bigint;d:bigint};
const gcd=(a:bigint,b:bigint):bigint=>b===0n?a:gcd(b,a%b);
export function rational(n:bigint,d=1n):Rational {
  if(d<=0n)throw new UserInputError('Denominador inválido.');
  const g=gcd(n<0n?-n:n,d);return {n:n/g,d:d/g};
}
export const exact=(v:Rational):ExactCents=>({numerator:String(v.n),denominator:String(v.d)});
export const plus=(a:Rational,b:Rational)=>rational(a.n*b.d+b.n*a.d,a.d*b.d);
export const minus=(a:Rational,b:Rational)=>rational(a.n*b.d-b.n*a.d,a.d*b.d);
export const minimum=(a:Rational,b:Rational)=>a.n*b.d<=b.n*a.d?a:b;
export const maximum=(a:Rational,b:Rational)=>a.n*b.d>=b.n*a.d?a:b;
export function money(n:number):bigint {
  if(!Number.isSafeInteger(n)||n<0)throw new UserInputError('Usa centavos enteros no negativos dentro del rango seguro.');
  return BigInt(n);
}
export function safe(n:bigint):number {
  if(n>BigInt(Number.MAX_SAFE_INTEGER)||n<BigInt(Number.MIN_SAFE_INTEGER))throw new UserInputError('Importe fuera del rango seguro.');
  return Number(n);
}
export function parseExact(v:ExactCents):Rational {
  if(!/^-?\d+$/.test(v.numerator)||!/^\d+$/.test(v.denominator))throw new UserInputError('Importe exacto inválido.');
  return rational(BigInt(v.numerator),BigInt(v.denominator));
}
export const candidateStatus={productionEnabled:false,filingReady:false,officialTransfers:null,finalAmountCents:null} as const;

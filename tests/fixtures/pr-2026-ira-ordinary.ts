import {iraRolloverFixture2026} from './pr-2026-ira-rollover';
import {k} from './pr-2026-married';
import type {OrdinaryIraWithdrawal2026} from '../../src/modules/planilla/pr-2026-ira-ordinary-withdrawals';
export function ordinaryIraFixture2026(){const i=iraRolloverFixture2026();i.source.ira!.contributions=[];i.value.iraRollovers=[];
 const row:OrdinaryIraWithdrawal2026={id:'ordinary',interestTreatment:'none-reviewed',taxpayerId:'a',withdrawalId:'withdraw',withdrawalVersion:1,birthDate:'1966-01-01',documentId:'rollover-proof',documentVersion:1,certificateLineId:'distribution',existingIncomeMovementId:null,existingIncomeMovementVersion:0,certifiedGross:k(500000),certifiedWithheld:k(0),certifiedExemptBasis:k(0),ownQualifiedPrDeductibleAccountReviewed:true,ordinaryRateWithoutPreferentialElectionReviewed:true,noConversionInheritanceExcessPrepaymentOrSpecialEventReviewed:true,institutionGrossBasisDatesAndBirthReviewed:true,noSeparateIncomeRecordedReviewed:true};
 i.value.ordinaryIraWithdrawals=[row];i.value.working.facts.adjustedGrossIncome=k(2000000);i.value.working.deductions.medical.adjustedGrossIncome=k(2000000);i.value.working.facts.onlySalaryOrQualifyingPension=false;i.value.working.facts.alternativeNet=k(1650000);i.value.working.facts.alternativeForeignCredit=k(0);
 return {...i,ordinary:row};}

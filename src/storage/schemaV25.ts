/** Explicit wellbeing choices only; no balances, forecasts or accounting entries. */
export const schemaV25=`CREATE TABLE wellbeing_choices(profile TEXT NOT NULL,rule_key TEXT NOT NULL,value_json TEXT NOT NULL,updated_at TEXT NOT NULL,PRIMARY KEY(profile,rule_key));`;

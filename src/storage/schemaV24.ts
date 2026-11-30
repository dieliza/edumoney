/** Bank statements are evidence; importing alone never creates financial movements. */
export const schemaV24=`
CREATE TABLE bank_statements(id TEXT PRIMARY KEY,scope TEXT NOT NULL CHECK(scope IN ('personal','business')),account_label TEXT NOT NULL,fingerprint TEXT NOT NULL,imported_at TEXT NOT NULL,opening_cents INTEGER,closing_cents INTEGER,version INTEGER NOT NULL DEFAULT 1,UNIQUE(scope,account_label,fingerprint));
CREATE TABLE bank_rows(id TEXT PRIMARY KEY,statement_id TEXT NOT NULL REFERENCES bank_statements(id),line INTEGER NOT NULL,date TEXT NOT NULL,description TEXT NOT NULL,signed_cents INTEGER NOT NULL CHECK(signed_cents<>0),reference TEXT NOT NULL,UNIQUE(statement_id,line));
CREATE TABLE bank_matches(row_id TEXT PRIMARY KEY REFERENCES bank_rows(id),movement_id TEXT REFERENCES movements(id),movement_version INTEGER,classification TEXT NOT NULL CHECK(classification IN ('linked','internal','ignored')),reason TEXT NOT NULL,created_at TEXT NOT NULL,CHECK((classification='linked' AND movement_id IS NOT NULL AND movement_version IS NOT NULL) OR (classification<>'linked' AND movement_id IS NULL AND movement_version IS NULL)));
CREATE UNIQUE INDEX bank_one_match_per_movement ON bank_matches(movement_id) WHERE movement_id IS NOT NULL;
CREATE TABLE bank_match_events(id INTEGER PRIMARY KEY,row_id TEXT NOT NULL,before_json TEXT NOT NULL,reason TEXT NOT NULL,created_at TEXT NOT NULL);
`;

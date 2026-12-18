export type OfficeTerm = {
  id: number;
  role: string;
  politician_id: string | null;
  mayor_id: number | null;
  started_on: string | null;
  ended_on: string | null;
  term_number: number | null;
  seat_number: number | null;
  faction: string | null;
  standing_committee: string | null;
  special_committee: string | null;
  source_url: string | null;
  ended_source_url: string | null;
};

export function belongsToMayor(
  date: string | null,
  mayorId: number,
  terms: OfficeTerm[]
): boolean {
  if (!date) return false;
  const matches = terms.filter(
    (term) =>
      term.role === "mayor" &&
      term.started_on !== null &&
      date >= term.started_on &&
      (term.ended_on === null || date <= term.ended_on)
  );
  // Never attribute undated, unknown-start or ambiguous material to a new mayor.
  return matches.length === 1 && matches[0].mayor_id === mayorId;
}

export function formatOfficeTerm(term: OfficeTerm): string {
  return `${term.started_on ?? "就任日未確認"} ～ ${term.ended_on ?? "在任中"}${
    term.term_number === null ? "" : `（${term.term_number}期目）`
  }`;
}

export type CurrentMayorTermFallbackInput = {
  id: number;
  start_date: string | null;
  term_number: number | null;
};

/**
 * office_terms に現職市長の在任期間レコードがまだ登録されていない場合、
 * mayor_profile の start_date / term_number から在任中レコードを補完する純粋関数。
 */
export function resolveMayorOfficeTerms(
  mayor: CurrentMayorTermFallbackInput | null,
  terms: OfficeTerm[],
  isHistorical = false
): OfficeTerm[] {
  if (isHistorical || !mayor || !mayor.start_date) {
    return terms;
  }
  const hasMayorTerm = terms.some(
    (term) => term.role === "mayor" && term.mayor_id === mayor.id
  );
  if (hasMayorTerm) {
    return terms;
  }
  return [
    ...terms,
    {
      id: -mayor.id,
      role: "mayor",
      politician_id: null,
      mayor_id: mayor.id,
      started_on: mayor.start_date,
      ended_on: null,
      term_number: mayor.term_number,
      seat_number: null,
      faction: null,
      standing_committee: null,
      special_committee: null,
      source_url: null,
      ended_source_url: null,
    },
  ];
}

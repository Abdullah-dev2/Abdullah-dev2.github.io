import type { Metric } from '../../data/types';
import type { GlossaryKey } from '../../data/glossary';
import { TextWithTerms } from '../TextWithTerms';

export interface ResultsTableProps {
  results: Metric[];
  usedTerms: Set<GlossaryKey>;
}

export function ResultsTable({ results, usedTerms }: ResultsTableProps) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-[var(--line)] bg-raise/50">
      <table className="block w-full border-collapse text-left text-sm sm:table">
        <thead className="sr-only sm:not-sr-only sm:table-header-group">
          <tr className="border-b border-[var(--line)] font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            <th scope="col" className="px-4 py-3 font-medium">
              Result
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Before → after / detail
            </th>
          </tr>
        </thead>
        <tbody className="block divide-y divide-[var(--line)] sm:table-row-group sm:divide-y-0">
          {results.map((metric) => (
            <tr key={metric.label} className="block px-4 py-3.5 sm:table-row sm:border-b sm:border-[var(--line)] sm:p-0 sm:last:border-b-0">
              <th scope="row" className="block p-0 font-normal sm:table-cell sm:whitespace-nowrap sm:px-4 sm:py-3.5">
                <span className="tabular block font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-fg">
                  {metric.display}
                </span>
                <span className="mt-1 block text-xs text-fg-2">
                  <TextWithTerms text={metric.label} used={usedTerms} />
                </span>
              </th>
              <td className="mt-2 block p-0 text-sm text-fg-2 sm:mt-0 sm:table-cell sm:px-4 sm:py-3.5">
                {metric.plain ? <TextWithTerms text={metric.plain} used={usedTerms} /> : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

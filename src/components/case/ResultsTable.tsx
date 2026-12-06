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
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-[var(--line)] font-mono text-xs uppercase tracking-[0.08em] text-fg-3">
            <th scope="col" className="px-4 py-3 font-medium">
              Result
            </th>
            <th scope="col" className="px-4 py-3 font-medium">
              Before → after / detail
            </th>
          </tr>
        </thead>
        <tbody>
          {results.map((metric) => (
            <tr key={metric.label} className="border-b border-[var(--line)] last:border-b-0">
              <th scope="row" className="whitespace-nowrap px-4 py-3.5 font-normal">
                <span className="tabular block font-display text-2xl font-semibold leading-none tracking-[-0.02em] text-fg">
                  {metric.display}
                </span>
                <span className="mt-1 block text-xs text-fg-2">
                  <TextWithTerms text={metric.label} used={usedTerms} />
                </span>
              </th>
              <td className="px-4 py-3.5 text-sm text-fg-2">
                {metric.plain ? <TextWithTerms text={metric.plain} used={usedTerms} /> : '—'}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

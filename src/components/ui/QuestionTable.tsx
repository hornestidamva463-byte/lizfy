import type { DeepReadonly, QuestionTable as QuestionTableData } from '../../domain/content/types';
import { ChemText } from './ChemText';
import styles from './QuestionTable.module.css';

interface QuestionTableProps {
  readonly table?: DeepReadonly<QuestionTableData>;
  readonly compact?: boolean;
}

export function QuestionTable({ table, compact = false }: QuestionTableProps) {
  if (!table || table.rows.length === 0) return null;

  return (
    <div className={compact ? styles.wrapperCompact : styles.wrapper}>
      {table.caption && <p className={styles.caption}>{table.caption}</p>}
      <div className={styles.scrollBox}>
        <table className={compact ? styles.tableCompact : styles.table}>
          <thead>
            <tr>
              {table.headers.map((header, idx) => (
                <th key={`h-${idx}`} scope="col">
                  <ChemText text={header} />
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIdx) => (
              <tr key={`r-${rowIdx}`}>
                {row.map((cell, cellIdx) => (
                  <td key={`c-${rowIdx}-${cellIdx}`}>
                    <ChemText text={cell} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.trailingPrompt && (
        <p className={styles.trailingPrompt}>
          <ChemText text={table.trailingPrompt} />
        </p>
      )}
    </div>
  );
}

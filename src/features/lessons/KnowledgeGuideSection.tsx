import type { LessonGuide } from '../../content/courses/ionic-reaction/v1/lesson-guides';
import styles from '../../styles/learning.module.css';
import guideStyles from './KnowledgeGuideSection.module.css';

interface KnowledgeGuideSectionProps {
  objectives: readonly string[];
  guide?: LessonGuide;
}

const TONE_CLASS: Record<'teal' | 'blue' | 'amber' | 'slate', string> = {
  teal: guideStyles.toneTeal,
  blue: guideStyles.toneBlue,
  amber: guideStyles.toneAmber,
  slate: guideStyles.toneSlate,
};

export function KnowledgeGuideSection({ objectives, guide }: KnowledgeGuideSectionProps) {
  return (
    <>
      <section className={styles.card} aria-labelledby="objectives-title">
        <h3 id="objectives-title" className={styles.cardTitle}>
          学习目标
        </h3>
        <div className={guideStyles.objectivesGrid}>
          {objectives.map((objective, idx) => (
            <div key={objective} className={guideStyles.objectiveCard}>
              <span className={guideStyles.objectiveNum}>0{idx + 1}</span>
              <p className={guideStyles.objectiveText}>{objective}</p>
            </div>
          ))}
        </div>
      </section>

      {guide && (
        <>
          <section className={styles.card} aria-labelledby="concepts-title">
            <h3 id="concepts-title" className={styles.cardTitle}>
              核心概念精讲
            </h3>

            {guide.conceptCards && guide.conceptCards.length > 0 ? (
              <div className={guideStyles.conceptGrid}>
                {guide.conceptCards.map((card) => (
                  <div
                    key={card.title}
                    className={`${guideStyles.conceptCard} ${TONE_CLASS[card.tone]}`}
                  >
                    <div className={guideStyles.conceptHeader}>
                      <span className={guideStyles.conceptBadge}>{card.badge}</span>
                      <h4 className={guideStyles.conceptTitle}>{card.title}</h4>
                      {card.subtitle && (
                        <span className={guideStyles.conceptSubtitle}>{card.subtitle}</span>
                      )}
                    </div>
                    <p className={guideStyles.conceptDef}>{card.definition}</p>
                    <div className={guideStyles.highlightRow}>
                      {card.highlights.map((hl) => (
                        <span key={hl} className={guideStyles.highlightPill}>
                          {hl}
                        </span>
                      ))}
                    </div>
                    <div className={guideStyles.exampleBox}>
                      {card.examples.map((ex) => (
                        <span key={ex} className={guideStyles.exampleTag}>
                          {ex}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <ul className={styles.list}>
                {guide.coreConcepts.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}

            <div className={guideStyles.microGrid}>
              <div className={styles.explanationBox}>
                <strong>微观视角解释：</strong>
                {guide.microscopicInsight}
              </div>
              <div className={guideStyles.formulaCard}>
                <span className={guideStyles.formulaLabel}>一句话记忆口诀</span>
                <p className={guideStyles.formulaText}>{guide.quickFormula}</p>
              </div>
            </div>
          </section>

          {guide.decisionSteps && guide.decisionSteps.length > 0 && (
            <section className={styles.card} aria-labelledby="decision-steps-title">
              <h3 id="decision-steps-title" className={styles.cardTitle}>
                {guide.decisionTitle ?? '核心判断与解题步骤'}
              </h3>
              <div className={guideStyles.stepsGrid}>
                {guide.decisionSteps.map((step) => (
                  <div key={step.stepNumber} className={guideStyles.stepCard}>
                    <span className={guideStyles.stepNumBadge}>{step.stepNumber}</span>
                    <h4 className={guideStyles.stepTitle}>{step.title}</h4>
                    <p className={guideStyles.stepQuestion}>{step.question}</p>
                    <p className={guideStyles.stepOutcome}>{step.outcome}</p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {guide.comparisonTable && (
            <section className={styles.card} aria-labelledby="compare-table-title">
              <div>
                <h3 id="compare-table-title" className={styles.cardTitle}>
                  {guide.comparisonTable.title}
                </h3>
                <p className={styles.cardText} style={{ marginTop: 4 }}>
                  {guide.comparisonTable.subtitle}
                </p>
              </div>
              <div className={guideStyles.tableWrap}>
                <table className={guideStyles.compareTable}>
                  <thead>
                    <tr>
                      {guide.comparisonTable.headers.map((header) => (
                        <th key={header} scope="col">
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {guide.comparisonTable.rows.map((row) => (
                      <tr
                        key={row.cells[0]}
                        className={
                          row.statusTone === 'positive'
                            ? guideStyles.rowPositive
                            : row.statusTone === 'negative'
                              ? guideStyles.rowNegative
                              : undefined
                        }
                      >
                        {row.cells.map((cell, cellIdx) => (
                          <td key={`${row.cells[0]}-${cellIdx}`}>{cell}</td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {guide.substanceTaxonomy && guide.substanceTaxonomy.length > 0 && (
            <section className={styles.card} aria-labelledby="taxonomy-title">
              <h3 id="taxonomy-title" className={styles.cardTitle}>
                {guide.taxonomyTitle ?? '核心分类与速查清单'}
              </h3>
              <div className={guideStyles.taxonomyGrid}>
                {guide.substanceTaxonomy.map((group) => (
                  <div
                    key={group.title}
                    className={`${guideStyles.taxonomyCard} ${TONE_CLASS[group.tone]}`}
                  >
                    <div>
                      <h4 className={guideStyles.taxonomyTitle}>{group.title}</h4>
                      <p className={guideStyles.taxonomyDesc}>{group.description}</p>
                    </div>
                    {group.categories.map((cat) => (
                      <div key={cat.label} className={guideStyles.taxonomyGroup}>
                        <span className={guideStyles.taxonomyLabel}>{cat.label}</span>
                        <div className={guideStyles.taxonomyChips}>
                          {cat.items.map((item) => (
                            <span key={item} className={guideStyles.taxonomyChip}>
                              {item}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </section>
          )}

          <section className={styles.card} aria-labelledby="traps-title">
            <h3 id="traps-title" className={styles.cardTitle}>
              高频易错点辨析
            </h3>
            <div className={guideStyles.trapGrid}>
              {guide.commonTraps.map((item) => (
                <div key={item.trap} className={guideStyles.trapCard}>
                  <div className={guideStyles.trapWrong}>
                    <strong>✗ 常见误区：</strong>
                    {item.trap}
                  </div>
                  <div className={guideStyles.trapRight}>
                    <strong>✓ 正确理解：</strong>
                    {item.correction}
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </>
  );
}

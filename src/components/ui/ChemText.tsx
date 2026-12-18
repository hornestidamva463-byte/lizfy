import type { ReactNode } from 'react';
import styles from './ChemText.module.css';

interface ChemTextProps {
  text: string;
  className?: string;
}

const INLINE_IMAGE_SPLIT_REGEX = /(!\[[^\]]*\]\(\/images\/[^)\s]+\))/g;
const INLINE_IMAGE_PARSE_REGEX = /^!\[([^\]]*)\]\((\/images\/[^)\s]+)\)$/;

/**
 * 将化学式或化学/离子方程式字符串渲染为规范的 HTML <sub> / <sup> 上下标。
 * 同时支持安全的本地行内题目配图标记 `![alt](/images/...)`，用于还原原卷选项中的微粒或符号示意图。
 */
function renderChemSegment(text: string, prefixKey: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  // 先按空格分隔保留原始空格，便于准确识别化学计量系数（如 "2 Na+" 中的 "2"）
  const segments = text.split(/(\s+|、|，|,|;|；)/);

  segments.forEach((seg, segIdx) => {
    if (!seg || /^(?:\s+|、|，|,|;|；)$/.test(seg)) {
      nodes.push(seg);
      return;
    }

    // 匹配单独的运算/状态符号或纯数字系数
    if (/^[=+\-→⇌↓↑,;，。：:()]+$/.test(seg) || /^\d+$/.test(seg)) {
      nodes.push(seg);
      return;
    }

    // 保留前导系数（例如 "2Na+" 或 "3H2O"）
    let rest = seg;
    let keyIdx = 0;
    const leadMatch = /^(\d+)([A-Z(].*)$/.exec(rest);
    if (leadMatch) {
      nodes.push(leadMatch[1]);
      rest = leadMatch[2];
    }

    // 逐段解析化学式内部下标与上标
    let i = 0;
    while (i < rest.length) {
      // 0) 保留课程知识点编号（K1-K7）、迷思编号（D1-D10）与题号（Q-...）
      const codeMatch = /^(?:Q-[A-Z0-9]+-\d+|K[1-7]|D10|D[1-9])(?![A-Za-z0-9+-])/.exec(
        rest.slice(i),
      );
      if (codeMatch && (i === 0 || !/[A-Za-z0-9]/.test(rest[i - 1]))) {
        nodes.push(codeMatch[0]);
        i += codeMatch[0].length;
        continue;
      }
      // 1) 状态标签如 (aq), (s), (l), (g) 原样输出
      const stateMatch = /^\((?:aq|s|l|g)\)/.exec(rest.slice(i));
      if (stateMatch) {
        nodes.push(stateMatch[0]);
        i += stateMatch[0].length;
        continue;
      }

      // 2) 显式上标电荷 ^2- / ^3+ / ^+ / ^-
      const caretMatch = /^\^(\d*[+-])/.exec(rest.slice(i));
      if (caretMatch) {
        nodes.push(<sup key={`${prefixKey}-${segIdx}-${keyIdx++}`}>{caretMatch[1]}</sup>);
        i += caretMatch[0].length;
        continue;
      }

      // 3) 多价离子电荷（位于化学式末尾或箭头/标点前，如 Ba2+、Fe3+、Cu2+）
      //    排除常见单价含氧酸根/铵根末尾下标（如 NO3-、HCO3-、HSO4-、MnO4-、NH4+）
      const ionChargeMatch = /^(\d+[+-])(?=$|[↓↑,;)）])/.exec(rest.slice(i));
      if (ionChargeMatch) {
        const prevChar = i > 0 ? rest[i - 1] : '';
        const prefix = rest.slice(0, i);
        const isPolyatomicSubscript = /[A-Za-z]O$/.test(prefix) || prefix === 'NH';
        if (/[A-Za-z)]/.test(prevChar) && !isPolyatomicSubscript) {
          nodes.push(<sup key={`${prefixKey}-${segIdx}-${keyIdx++}`}>{ionChargeMatch[1]}</sup>);
          i += ionChargeMatch[0].length;
          continue;
        }
      }

      // 4) 单价离子电荷（位于化学式末尾或箭头/标点前，如 Na+、Cl-、OH-、HCO3-、NH4+）
      const unitChargeMatch = /^([+-])(?=$|[↓↑,;)）])/.exec(rest.slice(i));
      if (unitChargeMatch) {
        const prevChar = i > 0 ? rest[i - 1] : '';
        if (/[A-Za-z0-9)]/.test(prevChar)) {
          nodes.push(<sup key={`${prefixKey}-${segIdx}-${keyIdx++}`}>{unitChargeMatch[1]}</sup>);
          i += 1;
          continue;
        }
      }

      // 5) 下标数字（紧跟在元素字母或右括号后）
      const subMatch = /^(\d+)/.exec(rest.slice(i));
      if (subMatch) {
        const prevChar = i > 0 ? rest[i - 1] : '';
        if (/[A-Za-z)]/.test(prevChar)) {
          nodes.push(<sub key={`${prefixKey}-${segIdx}-${keyIdx++}`}>{subMatch[1]}</sub>);
          i += subMatch[0].length;
          continue;
        }
      }

      nodes.push(rest[i]);
      i += 1;
    }
  });

  return nodes;
}

function renderChemNodes(text: string): ReactNode[] {
  if (!text.includes('![')) {
    return renderChemSegment(text, 't0');
  }

  const parts = text.split(INLINE_IMAGE_SPLIT_REGEX);
  const nodes: ReactNode[] = [];

  parts.forEach((part, idx) => {
    if (!part) return;
    const imgMatch = INLINE_IMAGE_PARSE_REGEX.exec(part);
    if (imgMatch) {
      nodes.push(
        <img
          key={`inline-img-${idx}`}
          src={imgMatch[2]}
          alt={imgMatch[1]}
          className={styles.inlineImg}
          loading="lazy"
        />,
      );
    } else {
      nodes.push(...renderChemSegment(part, `t${idx}`));
    }
  });

  return nodes;
}

export function ChemText({ text, className }: ChemTextProps) {
  return (
    <span className={className ? `${styles.chem} ${className}` : styles.chem}>
      {renderChemNodes(text)}
    </span>
  );
}

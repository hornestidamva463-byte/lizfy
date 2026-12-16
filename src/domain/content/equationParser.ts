export interface ParsedEquationTerm {
  readonly formula: string;
  readonly rawFormula: string;
  readonly coefficient: number;
}

export interface ParsedIonicEquation {
  readonly reactants: ReadonlyMap<string, number>;
  readonly products: ReadonlyMap<string, number>;
  readonly reactantTerms: readonly ParsedEquationTerm[];
  readonly productTerms: readonly ParsedEquationTerm[];
}

export type ParseIonicEquationResult =
  | { readonly ok: true; readonly equation: ParsedIonicEquation }
  | { readonly ok: false; readonly reason: string };

const REACTION_SEPARATOR_PATTERN = /\s*(?:==|⇌|↔|⇄|->|→|⟶|=)\s*/;
const TRAILING_ANNOTATION_PATTERN = /(?:\((?:aq|s|l|g)\)|[↓↑])+$/i;
const INVALID_LEADING_NUMBER_PATTERN = /^(?:0\b|-\d|\d+\.\d+)/;

/**
 * 规范化化学物种公式：去除首尾空白及末尾常见的聚集状态/沉淀/气体标注（如 (aq)/(s)/(l)/(g)/↓/↑），
 * 保留物种本体及电荷符号，用于精确物种全等比较。
 */
export function normalizeSpeciesFormula(formula: string): string {
  const trimmed = formula.trim();
  return trimmed.replace(TRAILING_ANNOTATION_PATTERN, '').trim();
}

/**
 * 将方程式单侧按二元项分隔符 `+` 拆分为化学物种项，同时保护离子电荷末尾的 `+`（如 Na+、H+、Fe3+、NH4+、H+(aq)）。
 */
function splitSideIntoTerms(side: string): string[] | null {
  const trimmed = side.trim();
  if (trimmed.length === 0) {
    return null;
  }

  const terms: string[] = [];
  let current = '';

  for (let i = 0; i < trimmed.length; i += 1) {
    const ch = trimmed[i];
    if (ch === '+') {
      const prev = i > 0 ? trimmed[i - 1] : '';
      const next = i + 1 < trimmed.length ? trimmed[i + 1] : '';
      const precededByWhitespace = prev === '' || /\s/.test(prev);
      const followedBySpeciesStart = /[A-Za-z0-9]/.test(next);
      const doublePlusBeforeSpace = prev === '+' && /\s/.test(next);

      if (precededByWhitespace || followedBySpeciesStart || doublePlusBeforeSpace) {
        const piece = current.trim();
        if (piece.length === 0) {
          return null;
        }
        terms.push(piece);
        current = '';
        continue;
      }
    }
    current += ch;
  }

  const lastPiece = current.trim();
  if (lastPiece.length === 0) {
    return null;
  }
  terms.push(lastPiece);
  return terms;
}

function parseTerm(rawTerm: string): ParsedEquationTerm | null {
  const trimmed = rawTerm.trim();
  if (trimmed.length === 0 || INVALID_LEADING_NUMBER_PATTERN.test(trimmed)) {
    return null;
  }

  let coefficient = 1;
  let rawFormula = trimmed;

  const spacedCoeffMatch = /^(\d+)\s+(.+)$/.exec(trimmed);
  if (spacedCoeffMatch) {
    coefficient = Number.parseInt(spacedCoeffMatch[1], 10);
    rawFormula = spacedCoeffMatch[2].trim();
  } else {
    const compactCoeffMatch = /^(\d+)([A-Za-z(].*)$/.exec(trimmed);
    if (compactCoeffMatch) {
      coefficient = Number.parseInt(compactCoeffMatch[1], 10);
      rawFormula = compactCoeffMatch[2].trim();
    }
  }

  if (!Number.isInteger(coefficient) || coefficient <= 0) {
    return null;
  }

  // 单个物种公式内部不得出现空白（避免遗漏项分隔符 `+` 时被误合并为一个物种）
  if (rawFormula.length === 0 || /\s/.test(rawFormula)) {
    return null;
  }

  const formula = normalizeSpeciesFormula(rawFormula);
  if (formula.length === 0) {
    return null;
  }

  return {
    formula,
    rawFormula,
    coefficient,
  };
}

function parseSide(
  sideText: string,
): { readonly totals: Map<string, number>; readonly terms: ParsedEquationTerm[] } | null {
  const rawTerms = splitSideIntoTerms(sideText);
  if (!rawTerms || rawTerms.length === 0) {
    return null;
  }

  const totals = new Map<string, number>();
  const terms: ParsedEquationTerm[] = [];

  for (const rawTerm of rawTerms) {
    const parsed = parseTerm(rawTerm);
    if (!parsed) {
      return null;
    }
    terms.push(parsed);
    totals.set(parsed.formula, (totals.get(parsed.formula) ?? 0) + parsed.coefficient);
  }

  return { totals, terms };
}

/**
 * 将离子方程式解析为结构化的反应物侧与生成物侧化学物种计量映射。
 * 仅用于结构化物种与计量系数核验，不作为通用化学方程式自动配平求解器。
 */
export function parseIonicEquation(equation: string): ParseIonicEquationResult {
  const trimmed = equation.trim();
  if (trimmed.length === 0) {
    return { ok: false, reason: '方程式不能为空' };
  }

  const sides = trimmed.split(REACTION_SEPARATOR_PATTERN);
  if (sides.length !== 2) {
    return {
      ok: false,
      reason: '方程式必须且只能包含一个反应连接符（如 =、→、->、⇌）并分为反应物侧与生成物侧',
    };
  }

  const left = parseSide(sides[0]);
  if (!left) {
    return { ok: false, reason: '方程式反应物侧格式无法解析为有效化学物种及正整数计量系数' };
  }

  const right = parseSide(sides[1]);
  if (!right) {
    return { ok: false, reason: '方程式生成物侧格式无法解析为有效化学物种及正整数计量系数' };
  }

  return {
    ok: true,
    equation: {
      reactants: left.totals,
      products: right.totals,
      reactantTerms: left.terms,
      productTerms: right.terms,
    },
  };
}

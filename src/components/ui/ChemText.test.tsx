import { render } from '@testing-library/react';
import { ChemText } from './ChemText';

describe('ChemText 化学式与离子方程式上下标渲染', () => {
  it('将化学方程式中的元素数字渲染为下标，保留计量系数与沉淀/气体箭头', () => {
    const { container } = render(<ChemText text="Na2SO4 + BaCl2 = BaSO4↓ + 2 NaCl" />);
    const subs = Array.from(container.querySelectorAll('sub')).map((el) => el.textContent);
    const sups = Array.from(container.querySelectorAll('sup')).map((el) => el.textContent);
    expect(subs).toEqual(['2', '4', '2', '4']);
    expect(sups).toEqual([]);
    expect(container.textContent).toBe('Na2SO4 + BaCl2 = BaSO4↓ + 2 NaCl');
  });

  it('将显式 ^ 电荷与隐式单/多价离子电荷渲染为上标', () => {
    const { container } = render(
      <ChemText text="2 Na+ + SO4^2- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-" />,
    );
    const subs = Array.from(container.querySelectorAll('sub')).map((el) => el.textContent);
    const sups = Array.from(container.querySelectorAll('sup')).map((el) => el.textContent);
    expect(subs).toEqual(['4', '4']);
    expect(sups).toEqual(['+', '2-', '2+', '-', '+', '-']);
    expect(container.textContent).toBe('2 Na+ + SO42- + Ba2+ + 2 Cl- = BaSO4↓ + 2 Na+ + 2 Cl-');
  });

  it('正确渲染括号下标与复合酸式根离子（如 Ba(OH)2、HCO3-、NH4+）', () => {
    const { container } = render(<ChemText text="Ba(OH)2 + HCO3- + NH4+" />);
    const subs = Array.from(container.querySelectorAll('sub')).map((el) => el.textContent);
    const sups = Array.from(container.querySelectorAll('sup')).map((el) => el.textContent);
    expect(subs).toEqual(['2', '3', '4']);
    expect(sups).toEqual(['-', '+']);
  });
});

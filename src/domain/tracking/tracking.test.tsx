import { fireEvent, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import {
  clearActiveStudent,
  clearAllTeacherAnalytics,
  DEFAULT_TEACHER_PASSCODE,
  exportAnalyticsToCsv,
  formatDuration,
  getAllStudentTimeRecords,
  recordModuleDuration,
  registerAndSetActiveStudent,
  resolveTrackingTarget,
  TEACHER_PASSCODE_STORAGE_KEY,
  TEACHER_SESSION_UNLOCK_KEY,
} from './storage';
import { renderApp } from '../../test/renderApp';

describe('学生信息录入、静默学习时长统计与教师后台 (LIZ-MVP-012)', () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
    clearActiveStudent();
    clearAllTeacherAnalytics();
  });

  it('S01 未录入学生信息时进入程序展示学生录入界面，校验空值并在录入后进入系统', () => {
    renderApp('/', { skipStudentSeed: true });

    expect(
      screen.getByRole('heading', { level: 1, name: '欢迎进入《离子反应》互动学习系统' }),
    ).toBeInTheDocument();

    const submitBtn = screen.getByRole('button', { name: /进入学习系统/ });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('请先填写你的学生姓名和学生编号');

    fireEvent.change(screen.getByLabelText(/学生姓名/), { target: { value: '林晓雨' } });
    fireEvent.click(submitBtn);
    expect(screen.getByRole('alert')).toHaveTextContent('请填写你的学生编号');

    fireEvent.change(screen.getByLabelText(/学生编号/), { target: { value: '20260215' } });
    fireEvent.click(submitBtn);

    expect(
      screen.getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
    ).toBeInTheDocument();
    expect(screen.getByText('林晓雨')).toBeInTheDocument();
    expect(screen.getByText('20260215')).toBeInTheDocument();

    // 学生端界面不应暴露教师后台或学习时长统计入口
    expect(document.body.textContent).not.toContain('教师后台');
    expect(document.body.textContent).not.toContain('teacher-console');
  });

  it('S02 支持按学生编号分模块与分知识点累计时长并导出带 BOM 的 CSV 表格', () => {
    registerAndSetActiveStudent({ studentId: '20260101', studentName: '张明' });
    recordModuleDuration('20260101', '张明', 'classroom_knowledge', 75, 'k1');
    recordModuleDuration('20260101', '张明', 'classroom_animation', 120, 'k2');
    recordModuleDuration('20260101', '张明', 'classroom_game', 90, 'k2');
    recordModuleDuration('20260101', '张明', 'lab_conductivity', 45);

    const records = getAllStudentTimeRecords();
    expect(records).toHaveLength(1);
    expect(records[0]?.studentId).toBe('20260101');
    expect(records[0]?.totalSeconds).toBe(330);
    expect(records[0]?.moduleSeconds.classroom_animation).toBe(120);
    expect(records[0]?.topicSeconds.k2).toBe(210);
    expect(formatDuration(330)).toBe('5 分 30 秒');

    const csv = exportAnalyticsToCsv(records);
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('学生编号,学生姓名');
    expect(csv).toContain('20260101,张明,1,330,5 分 30 秒');
  });

  it('S03 路由与课堂分页正确映射到对应的追踪模块', () => {
    expect(resolveTrackingTarget('/learn/k2', '#animation')).toEqual({
      moduleId: 'classroom_animation',
      topicId: 'k2',
    });
    expect(resolveTrackingTarget('/learn/k2', '', 'game')).toEqual({
      moduleId: 'classroom_game',
      topicId: 'k2',
    });
    expect(resolveTrackingTarget('/lab/conductivity', '')).toEqual({
      moduleId: 'lab_conductivity',
    });
    expect(resolveTrackingTarget('/teacher-console', '')).toBeNull();
  });

  it('S04 隐藏教师后台受口令保护，解锁后可查看学生各模块学习时长明细', () => {
    registerAndSetActiveStudent({ studentId: '20260308', studentName: '王思远' });
    recordModuleDuration('20260308', '王思远', 'classroom_game', 185, 'k2');
    recordModuleDuration('20260308', '王思远', 'lab_ionic_reaction', 65);

    window.localStorage.removeItem(TEACHER_PASSCODE_STORAGE_KEY);
    window.sessionStorage.removeItem(TEACHER_SESSION_UNLOCK_KEY);

    renderApp('/teacher-console', { skipStudentSeed: true });

    expect(
      screen.getByRole('heading', { level: 1, name: '请输入后台访问口令' }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('访问口令'), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByRole('button', { name: '进入教师后台' }));
    expect(screen.getByRole('alert')).toHaveTextContent('后台访问口令不正确');

    fireEvent.change(screen.getByLabelText('访问口令'), {
      target: { value: DEFAULT_TEACHER_PASSCODE },
    });
    fireEvent.click(screen.getByRole('button', { name: '进入教师后台' }));

    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /教师后台 · 学习时长统计、题库管理与 AI 配置/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText('20260308')).toBeInTheDocument();
    expect(screen.getByText('王思远')).toBeInTheDocument();
    expect(screen.getAllByText('4 分 10 秒').length).toBeGreaterThanOrEqual(1);

    fireEvent.click(screen.getByRole('button', { name: '查看明细' }));
    expect(screen.getByText(/各功能模块学习时长明细（王思远 · 20260308）/)).toBeInTheDocument();
    expect(screen.getAllByText('知识课堂 · 互动小游戏').length).toBeGreaterThanOrEqual(2);
  });

  it('S05 学生端左下角隐藏区域连点 5 次进入教师后台，默认口令为 2026', () => {
    expect(DEFAULT_TEACHER_PASSCODE).toBe('2026');
    renderApp('/');

    const trigger = screen.getByTestId('corner-secret-trigger');
    for (let i = 0; i < 4; i += 1) {
      fireEvent.click(trigger);
    }
    expect(
      screen.getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
    ).toBeInTheDocument();

    fireEvent.click(trigger);
    expect(
      screen.getByRole('heading', { level: 1, name: '请输入后台访问口令' }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('访问口令'), { target: { value: '2026' } });
    fireEvent.click(screen.getByRole('button', { name: '进入教师后台' }));
    expect(
      screen.getByRole('heading', {
        level: 1,
        name: /教师后台 · 学习时长统计、题库管理与 AI 配置/,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/本机学习进度与测评数据管理/)).toBeInTheDocument();
  });
});

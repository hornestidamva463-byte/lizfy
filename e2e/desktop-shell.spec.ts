import { expect, test, type Page } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

interface RouteExpectation {
  path: string;
  title: string;
  heading: string;
  isPlaceholder: boolean;
}

const routeExpectations: RouteExpectation[] = [
  { path: '/', title: '首页', heading: '把宏观现象与微观离子变化连起来', isPlaceholder: false },
  { path: '/start', title: '学习入口', heading: '学习入口', isPlaceholder: false },
  { path: '/diagnostic', title: '知识诊断', heading: '知识诊断', isPlaceholder: false },
  { path: '/path', title: '学习路径', heading: '学习路径', isPlaceholder: false },
  { path: '/learn/k1', title: '知识课堂', heading: '知识课堂', isPlaceholder: false },
  {
    path: '/lab/conductivity',
    title: '导电性实验室',
    heading: '导电性实验室',
    isPlaceholder: false,
  },
  {
    path: '/lab/ionic-reaction',
    title: '离子反应实验室',
    heading: '离子反应实验室',
    isPlaceholder: false,
  },
  {
    path: '/practice/equation-builder',
    title: '离子方程式构建器',
    heading: '离子方程式构建器',
    isPlaceholder: false,
  },
  { path: '/assessment/final', title: '章节测试', heading: '章节测试', isPlaceholder: false },
  { path: '/report', title: '学习报告', heading: '学习报告', isPlaceholder: false },
  { path: '/settings/data', title: '本地数据管理', heading: '本地数据管理', isPlaceholder: false },
];

const runtimeErrors: string[] = [];

test.beforeEach(async ({ page }, testInfo) => {
  runtimeErrors.length = 0;
  if (!testInfo.title.includes('学生录入入口')) {
    await page.addInitScript(() => {
      if (!window.localStorage.getItem('lizfy_active_student_v1')) {
        window.localStorage.setItem(
          'lizfy_active_student_v1',
          JSON.stringify({
            studentId: 'E2E202601',
            studentName: '测试学生',
            loggedInAt: new Date().toISOString(),
          }),
        );
      }
    });
  }
  page.on('console', (message) => {
    if (message.type() === 'error') {
      runtimeErrors.push(`console.error: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    runtimeErrors.push(`pageerror: ${error.message}`);
  });
});

test.afterEach(() => {
  expect(runtimeErrors, '浏览器控制台不应出现未解释的错误').toEqual([]);
});

interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

interface LayoutMetrics {
  viewportWidth: number;
  viewportHeight: number;
  scrollWidth: number;
  bodyScrollWidth: number;
  sidebar: Box;
  sidebarScrollHeight: number;
  sidebarClientHeight: number;
  main: Box;
  help: Box | null;
  title: Box | null;
  noticeDisplay: string;
  links: Array<Box & { text: string }>;
  sidebarLinks: Array<Box & { text: string }>;
}

async function readLayoutMetrics(page: Page): Promise<LayoutMetrics | null> {
  return page.evaluate(() => {
    const sidebar = document.querySelector('aside');
    const main = document.querySelector('main');
    const banner = document.querySelector('header');
    const notice = document.querySelector('section[aria-labelledby="desktop-notice-title"]');

    if (!sidebar || !main || !banner || !notice) {
      return null;
    }

    const toBox = (element: Element) => {
      const rect = element.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        right: rect.right,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
      };
    };

    const helpButton = Array.from(banner.querySelectorAll('button')).find((button) =>
      (button.textContent ?? '').includes('帮助'),
    );
    const title = banner.querySelector('h1');

    return {
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      sidebar: toBox(sidebar),
      sidebarScrollHeight: sidebar.scrollHeight,
      sidebarClientHeight: sidebar.clientHeight,
      main: toBox(main),
      help: helpButton ? toBox(helpButton) : null,
      title: title ? toBox(title) : null,
      noticeDisplay: getComputedStyle(notice).display,
      links: Array.from(main.querySelectorAll('a')).map((link) => ({
        text: (link.textContent ?? '').trim(),
        ...toBox(link),
      })),
      sidebarLinks: Array.from(sidebar.querySelectorAll('a')).map((link) => ({
        text: (link.textContent ?? '').trim(),
        ...toBox(link),
      })),
    };
  });
}

test('所有规定的桌面路由均可加载，页面标题与占位说明正确', async ({ page }) => {
  for (const route of routeExpectations) {
    await page.goto(route.path);
    await expect(page).toHaveURL(`${baseURL}${route.path}`);
    await expect(page).toHaveTitle(`${route.title} | lizfy`);
    await expect(
      page.getByRole('banner').getByRole('heading', { level: 1, name: route.title }),
    ).toBeVisible();
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2, name: route.heading }),
    ).toBeVisible();

    if (route.isPlaceholder) {
      await expect(
        page
          .getByRole('main')
          .getByText('当前为页面框架，具体学习功能将在后续阶段实现。', { exact: true }),
      ).toBeVisible();
    }

    await expect(page.getByRole('progressbar')).toHaveCount(0);
    const mainText = await page.getByRole('main').innerText();
    expect(mainText, `${route.path} 不应展示百分比形式的虚构学习数据`).not.toMatch(/\d+\s*%/);
  }
});

test('首页提供开始学习入口，且不展示虚构学习统计', async ({ page }) => {
  await page.goto('/');
  const main = page.getByRole('main');
  const startLink = main.getByRole('link', { name: '开始学习', exact: true });

  await expect(startLink).toBeVisible();
  await expect(startLink).toHaveAttribute('href', '/start');
  await expect(main.getByText(/本机尚未产生学习记录/)).toBeVisible();
  await expect(main.locator('progress')).toHaveCount(0);
  expect(await main.innerText()).not.toMatch(/\d+\s*%/);
  expect(await main.innerText()).not.toMatch(/掌握率\s*[:：]?\s*\d/);
  expect(await main.innerText()).not.toMatch(/正确率\s*[:：]?\s*\d/);

  await startLink.click();
  await expect(page).toHaveURL(`${baseURL}/start`);
  await expect(
    page.getByRole('banner').getByRole('heading', { level: 1, name: '学习入口' }),
  ).toBeVisible();
});

test('侧边栏主导航与辅助导航可点击，active 状态随路由正确切换', async ({ page }) => {
  await page.goto('/');
  const sidebar = page.getByRole('complementary', { name: '侧边栏' });

  const steps = [
    { label: '开始学习', path: '/start', title: '学习入口' },
    { label: '学习路径', path: '/path', title: '学习路径' },
    { label: '知识课堂', path: '/learn/k1', title: '知识课堂' },
    { label: '互动实验室', path: '/lab/ionic-reaction', title: '离子反应实验室' },
    { label: '题目练习', path: '/practice/equation-builder', title: '离子方程式构建器' },
    { label: '学习报告', path: '/report', title: '学习报告' },
    { label: '本地数据管理', path: '/settings/data', title: '本地数据管理' },
    { label: '首页', path: '/', title: '首页' },
  ];

  await expect(sidebar.getByRole('link', { name: '首页', exact: true })).toHaveAttribute(
    'aria-current',
    'page',
  );

  for (const step of steps) {
    const link = sidebar.getByRole('link', { name: step.label, exact: true });
    await link.click();
    await expect(page).toHaveURL(`${baseURL}${step.path}`);
    await expect(
      page.getByRole('banner').getByRole('heading', { level: 1, name: step.title }),
    ).toBeVisible();
    await expect(link).toHaveAttribute('aria-current', 'page');
    await expect(sidebar.locator('[aria-current="page"]')).toHaveCount(1);
  }
});

test('深层路由在浏览器刷新后仍能正常加载', async ({ page }) => {
  const deepRoutes = [
    { path: '/learn/k2', title: '知识课堂', marker: '核心概念精讲' },
    {
      path: '/lab/conductivity',
      title: '导电性实验室',
      marker: '选择待测物质与状态',
    },
    {
      path: '/practice/equation-builder',
      title: '离子方程式构建器',
      marker: '选择构建题',
    },
    { path: '/settings/data', title: '本地数据管理', marker: '导出学习记录（JSON）' },
  ];

  for (const route of deepRoutes) {
    await page.goto(route.path);
    await page.reload();
    await expect(page).toHaveURL(`${baseURL}${route.path}`);
    await expect(
      page.getByRole('banner').getByRole('heading', { level: 1, name: route.title }),
    ).toBeVisible();
    await expect(
      page.getByRole('main').getByRole('heading', { level: 2, name: route.title }),
    ).toBeVisible();
    await expect(page.getByRole('main').getByText(route.marker)).toBeVisible();
  }
});

test('未知路由显示友好的 404 页面，并可返回首页', async ({ page }) => {
  await page.goto('/this-route-does-not-exist/deep');
  await expect(
    page.getByRole('banner').getByRole('heading', { level: 1, name: '页面未找到' }),
  ).toBeVisible();
  await expect(
    page.getByRole('main').getByRole('heading', { level: 2, name: '没有找到这个页面' }),
  ).toBeVisible();
  await expect(page).toHaveTitle('页面未找到 | lizfy');

  await page.getByRole('link', { name: '返回首页' }).click();
  await expect(page).toHaveURL(`${baseURL}/`);
  await expect(
    page.getByRole('banner').getByRole('heading', { level: 1, name: '首页' }),
  ).toBeVisible();
});

const desktopViewports = [
  { width: 1440, height: 900 },
  { width: 1280, height: 800 },
  { width: 1024, height: 768 },
];

for (const viewport of desktopViewports) {
  test(`桌面视口 ${viewport.width}×${viewport.height} 无横向溢出、遮挡或导航重叠`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);

    for (const route of routeExpectations) {
      await page.goto(route.path);
      const metrics = await readLayoutMetrics(page);
      expect(metrics, `${route.path} 应返回布局测量结果`).not.toBeNull();
      if (!metrics) {
        continue;
      }

      expect(metrics.noticeDisplay, `${route.path} 桌面端不应显示电脑端提示`).toBe('none');
      expect(metrics.scrollWidth, `${route.path} 不应出现横向滚动条`).toBeLessThanOrEqual(
        metrics.viewportWidth,
      );
      expect(metrics.bodyScrollWidth, `${route.path} body 不应出现横向溢出`).toBeLessThanOrEqual(
        metrics.viewportWidth,
      );

      expect(metrics.sidebar.left).toBeCloseTo(0, 0);
      expect(metrics.sidebar.top).toBeCloseTo(64, 0);
      expect(metrics.sidebar.right).toBeLessThanOrEqual(237);
      expect(metrics.sidebar.bottom).toBeLessThanOrEqual(metrics.viewportHeight + 0.5);
      expect(
        metrics.sidebarScrollHeight,
        `${route.path} 侧边栏导航不应被裁切或需要纵向滚动`,
      ).toBeLessThanOrEqual(metrics.sidebarClientHeight + 1);

      expect(metrics.main.left).toBeGreaterThanOrEqual(metrics.sidebar.right - 0.5);
      expect(metrics.main.right).toBeLessThanOrEqual(metrics.viewportWidth + 0.5);

      expect(metrics.help, `${route.path} 顶部帮助按钮应存在`).not.toBeNull();
      if (metrics.help) {
        expect(metrics.help.width).toBeGreaterThanOrEqual(40);
        expect(metrics.help.left).toBeGreaterThanOrEqual(0);
        expect(metrics.help.right).toBeLessThanOrEqual(metrics.viewportWidth);
        expect(metrics.help.top).toBeGreaterThanOrEqual(0);
        expect(metrics.help.bottom).toBeLessThanOrEqual(64.5);
        if (metrics.title) {
          expect(
            metrics.title.right,
            `${route.path} 页面标题不应与帮助按钮重叠`,
          ).toBeLessThanOrEqual(metrics.help.left - 8);
        }
      }

      expect(metrics.title, `${route.path} 顶部栏页面标题应存在`).not.toBeNull();
      if (metrics.title) {
        expect(metrics.title.width).toBeGreaterThan(24);
      }

      for (const link of metrics.links) {
        expect(link.width, `${route.path} 链接「${link.text}」应可见`).toBeGreaterThan(0);
        expect(
          link.height,
          `${route.path} 链接「${link.text}」高度应可点击`,
        ).toBeGreaterThanOrEqual(30);
        expect(link.left).toBeGreaterThanOrEqual(metrics.sidebar.right - 0.5);
        expect(link.right).toBeLessThanOrEqual(metrics.viewportWidth + 0.5);
      }

      for (const link of metrics.sidebarLinks) {
        expect(link.left).toBeGreaterThanOrEqual(0);
        expect(link.right).toBeLessThanOrEqual(metrics.sidebar.right + 0.5);
        expect(link.top).toBeGreaterThanOrEqual(metrics.sidebar.top - 0.5);
        expect(
          link.bottom,
          `${route.path} 侧边栏链接「${link.text}」不应超出视口`,
        ).toBeLessThanOrEqual(metrics.viewportHeight + 0.5);
        expect(link.height).toBeGreaterThanOrEqual(40);
      }
    }
  });
}

test('视口宽度小于 1024 px 时仅显示电脑端访问提示，1024 px 恢复桌面应用', async ({ page }) => {
  for (const width of [1023, 900]) {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');

    await expect(
      page.getByRole('heading', { level: 1, name: '请使用电脑端访问 lizfy' }),
    ).toBeVisible();
    await expect(page.getByText(/暂不提供手机和平板布局/)).toBeVisible();
    await expect(page.locator('#main-content')).toBeHidden();
    await expect(page.locator('aside')).toBeHidden();
    await expect(page.locator('header')).toBeHidden();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  }

  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto('/');
  await expect(page.locator('#main-content')).toBeVisible();
  await expect(page.locator('#desktop-notice-title')).toBeHidden();
});

test('键盘 Tab 可访问主要导航与按钮，焦点样式清晰可见', async ({ page }) => {
  await page.goto('/');

  const focusedItems: Array<{
    label: string;
    outlineStyle: string;
    outlineWidth: number;
  }> = [];

  for (let index = 0; index < 14; index += 1) {
    await page.keyboard.press('Tab');
    const item = await page.evaluate(() => {
      const element = document.activeElement;
      if (!(element instanceof HTMLElement)) {
        return null;
      }
      const style = getComputedStyle(element);
      return {
        label: (element.getAttribute('aria-label') ?? element.textContent ?? '')
          .trim()
          .replace(/\s+/g, ' '),
        outlineStyle: style.outlineStyle,
        outlineWidth: Number.parseFloat(style.outlineWidth),
      };
    });

    expect(item).not.toBeNull();
    if (item) {
      focusedItems.push(item);
    }
  }

  expect(focusedItems[0]?.label).toBe('跳到主要内容');
  const labels = focusedItems.map((item) => item.label);
  expect(labels).toEqual(
    expect.arrayContaining([
      'lizfy 首页',
      '帮助',
      '首页',
      '开始学习',
      '学习路径',
      '知识课堂',
      '互动实验室',
      '题目练习',
      '学习报告',
      '本地数据管理',
      '查看学习路径',
    ]),
  );

  for (const item of focusedItems) {
    expect(item.outlineStyle, `焦点元素「${item.label}」应显示轮廓`).not.toBe('none');
    expect(item.outlineWidth, `焦点元素「${item.label}」轮廓宽度应足够明显`).toBeGreaterThanOrEqual(
      2,
    );
  }
});

test('跳过链接激活后主要内容区域获得焦点且焦点轮廓可见', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: '跳到主要内容' });
  await expect(skipLink).toBeFocused();

  await page.keyboard.press('Enter');

  const focusState = await page.evaluate(() => {
    const main = document.getElementById('main-content');
    if (!main) {
      return null;
    }
    const style = getComputedStyle(main);
    return {
      activeId: document.activeElement?.id ?? '',
      outlineStyle: style.outlineStyle,
      outlineWidth: style.outlineWidth,
      outlineColor: style.outlineColor,
    };
  });

  expect(focusState).not.toBeNull();
  expect(focusState?.activeId).toBe('main-content');
  expect(focusState?.outlineStyle).not.toBe('none');
  expect(Number.parseFloat(focusState?.outlineWidth ?? '0')).toBeGreaterThanOrEqual(2);
  expect(focusState?.outlineColor).not.toBe('transparent');
  expect(focusState?.outlineColor).not.toBe('rgba(0, 0, 0, 0)');

  await expect(
    page
      .getByRole('complementary', { name: '侧边栏' })
      .getByRole('link', { name: '首页', exact: true }),
  ).toBeVisible();
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
  ).toBeVisible();
  await expect(page.getByRole('link', { name: '跳到主要内容' })).toHaveCount(1);
});

test('键盘可操作跳过链接与帮助面板', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skipLink = page.getByRole('link', { name: '跳到主要内容' });
  await expect(skipLink).toBeFocused();
  await page.keyboard.press('Enter');
  expect(await page.evaluate(() => document.activeElement?.id)).toBe('main-content');

  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');

  const helpButton = page.getByRole('button', { name: '帮助' });
  await expect(helpButton).toBeFocused();
  await page.keyboard.press('Enter');

  const dialog = page.getByRole('dialog', { name: '使用帮助' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: '关闭' })).toBeFocused();
  await expect(dialog).toContainText('高中化学《离子反应》桌面端互动学习系统');

  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(helpButton).toBeFocused();
});

test('双路径闭环：路径 A 诊断后学习报告真实更新并支持清除本地记录', async ({ page }) => {
  await page.goto('/start');
  await page.getByRole('button', { name: '进入路径 A：开始知识诊断' }).click();
  await expect(page).toHaveURL(`${baseURL}/diagnostic`);

  for (const label of [
    'K2 电解质的电离',
    'K3 离子反应的概念与实质',
    'K4 离子反应发生的条件',
    'K5 离子方程式的书写',
    'K6 离子方程式的意义与正误判断',
  ]) {
    await page.getByRole('button', { name: new RegExp(label) }).click();
  }

  await expect(page.getByText(/已选 1 个知识点，共 2 题/)).toBeVisible();
  await page.getByRole('radio').first().check();
  await page.getByRole('button', { name: '提交诊断并生成分析报告' }).click();

  await expect(page.getByText(/诊断结果：答对/)).toBeVisible();
  await page.getByRole('link', { name: '查看完整学习报告' }).click();
  await expect(page).toHaveURL(`${baseURL}/report`);
  await expect(page.getByText('暂无学习与测评记录')).toHaveCount(0);
  await expect(page.getByText(/K1—K6 知识点掌握明细/)).toBeVisible();

  await page.goto('/settings/data');
  await page.getByRole('button', { name: '清空全部本地学习记录' }).click();
  await expect(page.getByText(/已清空本机保存的全部学习进度、测评记录与错题本/)).toBeVisible();
});

test('互动实验室与方程式构建器：导电性切换、试剂混合与四步构建均可流畅运行', async ({ page }) => {
  await page.goto('/lab/conductivity');
  await page.getByRole('button', { name: /氯化钠水溶液（NaCl\(aq\)）/ }).click();
  await expect(page.getByText(/灯泡明亮（存在大量自由移动的带电粒子）/)).toBeVisible();

  await page.goto('/lab/ionic-reaction');
  await page.getByRole('button', { name: '混合试剂并观察现象' }).click();
  await expect(page.getByText('三类方程式结构化对照')).toBeVisible();

  await page.goto('/practice/equation-builder');
  await page.getByRole('button', { name: '确认无误，进入第 2 步（拆）' }).click();
  const splitBtns = page.getByRole('button', { name: '拆成离子' });
  const keepBtns = page.getByRole('button', { name: '保留化学式' });
  await splitBtns.nth(0).click();
  await splitBtns.nth(1).click();
  await keepBtns.nth(2).click();
  await splitBtns.nth(3).click();
  await page.getByRole('button', { name: '核对拆写并进入第 3 步（删）' }).click();
  await page.getByRole('button', { name: '2 Na+' }).click();
  await page.getByRole('button', { name: '2 Cl-' }).click();
  await page.getByRole('button', { name: '核对删去并进入第 4 步（查）' }).click();
  await expect(page.getByText('Ba2+ + SO4^2- = BaSO4↓')).toBeVisible();
});

test('多模态学习闭环：微观动画、互动小游戏、知识图谱与诊断推荐均可正常交互', async ({ page }) => {
  await page.goto('/learn/k2');
  await expect(page.getByRole('button', { name: /返回/ })).toBeVisible();
  await page.getByRole('tab', { name: /微观动画/ }).click();
  await expect(page.getByText('NaCl 晶体水合电离微观剧场')).toBeVisible();
  await page.getByRole('tab', { name: '第 3 幕 · 拉扯脱离' }).click();
  await expect(page.getByText('第 3 / 4 幕')).toBeVisible();
  await page.getByRole('button', { name: '暂停动画' }).click();
  await expect(page.getByRole('button', { name: '播放动画' })).toBeVisible();

  await page.getByRole('tab', { name: /互动小游戏/ }).click();
  await expect(page.getByText('互动小游戏 · 水合拆解工厂')).toBeVisible();
  await page
    .getByRole('button', { name: /快捷水合捕获/ })
    .first()
    .click();
  await expect(page.getByText(/水合断键成功/)).toBeVisible();

  await page.goto('/path');
  await expect(page.getByText(/诊断驱动 · K1—K6 交互式知识图谱与多模态学习包/)).toBeVisible();
  await page.getByRole('tab', { name: /K3/ }).click();
  await expect(page.getByText(/K3 离子反应的概念与实质 · 专属多模态学习包/)).toBeVisible();

  await page.goto('/diagnostic');
  for (const label of [
    'K2 电解质的电离',
    'K3 离子反应的概念与实质',
    'K4 离子反应发生的条件',
    'K5 离子方程式的书写',
    'K6 离子方程式的意义与正误判断',
  ]) {
    await page.getByRole('button', { name: new RegExp(label) }).click();
  }
  await page.getByRole('button', { name: '提交诊断并生成分析报告' }).click();
  await expect(page.getByText(/诊断驱动 · 专属多模态补学方案/)).toBeVisible();
  await page.getByRole('button', { name: '立即播放 K1 微观动画' }).click();
  await expect(page.getByText('电解质与非电解质导电微观对比剧场')).toBeVisible();

  await page.goto('/settings/data');
  await page.getByRole('button', { name: '清空全部本地学习记录' }).click();
});

test('学生录入入口、静默模块学习时长统计与隐藏教师后台闭环', async ({ page }) => {
  await page.goto('/');

  // 1. 首次进入展示学生姓名与编号录入界面
  await expect(
    page.getByRole('heading', { level: 1, name: '欢迎进入《离子反应》互动学习系统' }),
  ).toBeVisible();
  await page.getByRole('button', { name: /进入学习系统/ }).click();
  await expect(page.getByRole('alert')).toContainText('请先填写你的学生姓名和学生编号');

  await page.getByLabel(/学生姓名/).fill('李华');
  await page.getByLabel(/学生编号/).fill('20260509');
  await page.getByRole('button', { name: /进入学习系统/ }).click();

  // 2. 进入主应用，学生端显示姓名与编号，但不可见教师后台或计时统计
  await expect(
    page
      .getByRole('main')
      .getByRole('heading', { level: 2, name: '把宏观现象与微观离子变化连起来' }),
  ).toBeVisible();
  await expect(page.getByRole('banner')).toContainText('李华');
  await expect(page.getByRole('banner')).toContainText('20260509');
  const bodyText = await page.locator('body').innerText();
  expect(bodyText).not.toContain('教师后台');
  expect(bodyText).not.toContain('teacher-console');

  // 3. 在不同模块停留，静默记录分模块时长
  await page.goto('/learn/k2');
  await page.waitForTimeout(1300);
  await page.getByRole('tab', { name: /微观动画/ }).click();
  await page.waitForTimeout(1300);
  await page.goto('/lab/conductivity');
  await page.waitForTimeout(1300);

  // 4. 访问隐藏教师后台，需口令解锁并展示该编号学生的各模块学习时长
  await page.goto('/teacher-console');
  await expect(page.getByRole('heading', { level: 1, name: '请输入后台访问口令' })).toBeVisible();
  await page.getByLabel('访问口令').fill('wrong-code');
  await page.getByRole('button', { name: '进入教师后台' }).click();
  await expect(page.getByRole('alert')).toContainText('后台访问口令不正确');

  await page.getByLabel('访问口令').fill('lizfy2026');
  await page.getByRole('button', { name: '进入教师后台' }).click();

  await expect(
    page.getByRole('heading', { level: 1, name: /教师后台 · 学生各模块学习时长统计/ }),
  ).toBeVisible();
  await expect(page.getByRole('cell', { name: '20260509' })).toBeVisible();
  await expect(page.getByRole('cell', { name: '李华' })).toBeVisible();

  await page.getByRole('button', { name: '查看明细' }).click();
  await expect(page.getByText('各功能模块学习时长明细（李华 · 20260509）')).toBeVisible();
  await expect(page.getByText('知识课堂 · 微观动画').first()).toBeVisible();
});

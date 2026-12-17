import { render } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { appRoutes } from '../app/routes';
import { clearActiveStudent, registerAndSetActiveStudent } from '../domain/tracking/storage';

interface RenderAppOptions {
  skipStudentSeed?: boolean;
}

export function renderApp(initialPath = '/', options?: RenderAppOptions) {
  if (options?.skipStudentSeed) {
    clearActiveStudent();
  } else {
    registerAndSetActiveStudent({ studentId: 'TEST001', studentName: '测试同学' });
  }
  const router = createMemoryRouter(appRoutes, { initialEntries: [initialPath] });
  return render(<RouterProvider router={router} />);
}

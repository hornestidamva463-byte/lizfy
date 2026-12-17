import { useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { mainNavigation, type NavItem } from '../../app/navigation';
import styles from './Sidebar.module.css';

const SECRET_CLICK_TARGET = 5;
const SECRET_CLICK_WINDOW_MS = 2500;

function SidebarLink({ item }: { item: NavItem }) {
  const { pathname } = useLocation();
  const active = item.isActive(pathname);
  const linkClassName = active ? `${styles.navLink} ${styles.navLinkActive}` : styles.navLink;

  return (
    <li>
      <Link to={item.to} className={linkClassName} aria-current={active ? 'page' : undefined}>
        <Icon name={item.icon} className={styles.navIcon} />
        <span>{item.label}</span>
      </Link>
    </li>
  );
}

export function Sidebar() {
  const navigate = useNavigate();
  const clickCountRef = useRef(0);
  const lastClickMsRef = useRef(0);

  const handleCornerClick = () => {
    const now = Date.now();
    if (now - lastClickMsRef.current > SECRET_CLICK_WINDOW_MS) {
      clickCountRef.current = 1;
    } else {
      clickCountRef.current += 1;
    }
    lastClickMsRef.current = now;

    if (clickCountRef.current >= SECRET_CLICK_TARGET) {
      clickCountRef.current = 0;
      lastClickMsRef.current = 0;
      navigate('/teacher-console');
    }
  };

  return (
    <aside className={styles.sidebar} aria-label="侧边栏">
      <div className={styles.sidebarInner}>
        <div className={styles.context}>
          <p className={styles.contextKicker}>学习模块</p>
          <p className={styles.contextTitle}>离子反应</p>
          <p className={styles.contextMeta}>高中化学 · 必修第一册</p>
        </div>

        <nav aria-label="主导航">
          <ul className={styles.navList}>
            {mainNavigation.map((item) => (
              <SidebarLink key={item.to} item={item} />
            ))}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <button
            type="button"
            tabIndex={-1}
            className={styles.cornerBadge}
            data-testid="corner-secret-trigger"
            onClick={handleCornerClick}
          >
            离析课堂 · LixiLab
          </button>
        </div>
      </div>
    </aside>
  );
}

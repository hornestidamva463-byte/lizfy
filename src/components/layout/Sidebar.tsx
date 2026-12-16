import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../ui/Icon';
import { mainNavigation, utilityNavigation, type NavItem } from '../../app/navigation';
import styles from './Sidebar.module.css';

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
          <nav aria-label="辅助导航">
            <ul className={styles.navList}>
              {utilityNavigation.map((item) => (
                <SidebarLink key={item.to} item={item} />
              ))}
            </ul>
          </nav>
        </div>
      </div>
    </aside>
  );
}

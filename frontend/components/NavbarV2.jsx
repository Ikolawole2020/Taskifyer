import React from 'react';
import { Colors, Spacing, Radius } from '../../components/ui/DesignSystem';

// Web-compatible icon component using SVG paths
const IoniconsWeb = ({ name, size, color }) => {
  const iconMap = {
    menu: 'M4 6h16M4 12h16M4 18h16',
    home: 'M3.5 4.5c0-.828.67-.98 1.5-.98h13.72c.695 0 1.25.426 1.5.98l-.385.192-.385-.192c-.275-.55-1.02-.98-2.05-.98H5.09l-.315.77-.315-.77zM16.5 12c0 .828.67.98 1.5.98h7.74c.695 0 1.25-.426 1.5-.98l-.385-.192.385-.192c.275-.55 1.02-.98 2.05-.98h2.16c.53 0 .785.23.785.77v7h-2.16c-.275.55-1.02.98-2.05.98h-8.75l-.315-.77.315.77v-7c0-.54.25-.77.785-.77zM13 20.5c0 1.105-.895 2-2 2s-2-.895-2-2 .895-2 2-2 2 .895 2 2z',
    settings: 'M3 3v2h2M3 8v2h2M3 13v2h2M18 3h-2v2M18 8h-2v2M18 13h-2v2M3 3h18M3 18h18M3 15H12v-2H3v2zm0-7h18v-2H3v2zm0 7h18v-2H3v2zm0 7h18v-2H3v2zm-7-4h2v2h-2V6zm7 4h2v2h-2V6zm-7 4h2v2H2v-2zm7-4h2v2h-2V3zm7 4v2h2V12h-2v-2zm0-10v2h2V7h-2V3zm7 8v2h2v-2h-2zm-7 4v2H9v-2h2zm0-8v2H2v-2h2zm7 4v2h2V11h-2v-2zm0-8v2H9v-2h2zm7-4v2h2V7h-2V3zm7 8v2h2v-2h-2z',
    arrowBack: 'M15.05 7.05a.75.75 0 0 1 0 1.06l-3.25 2.25a.75.75 0 0 1-1.08 0L2 6.94a.75.75 0 0 1 .13-1.22l3.25-2.25a.75.75 0 0 1 1.07 0zM2 10.75a.75.75 0 0 1 .75-.75h11.5a.75.75 0 0 1 0 1.5h-11.5a.75.75 0 0 1-.75-.75zM2 14.25a.75.75 0 0 1 .75-.75h17.5a.75.75 0 0 1 0 1.5h-17.5a.75.75 0 0 1-.75-.75zM7.05 15.05a.75.75 0 0 1 1.06 0l2.25-3.25a.75.75 0 0 1 0 1.08l-2.25 3.25a.75.75 0 0 1-1.22 0zM10.75 2a.75.75 0 0 1 .75.75v11.5a.75.75 0 0 1-1.5 0v-11.5a.75.75 0 0 1 .75-.75z',
  };

  const path = iconMap[name];
  if (!path) return null;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color === 'currentColor' ? 'currentColor' : color}
      style={{ width: size, height: size }}
    >
      <path d={path} />
    </svg>
  );
};

const NavbarV2 = ({ 
  title,
  leftIcon, 
  leftAction, 
  rightIcon, 
  rightAction,
  showMenu = false,
  theme = 'light',
  hideStatusBar = false,
  ...rest 
}) => {
  const backgroundColor = Colors.getSurfaceColor(theme);
  const textColor = Colors.getColor('text', theme);
  const textSecondary = Colors.getColor('textSecondary', theme);
  const borderColor = Colors.getColor('borderLight', theme);

  return (
    <div style={styles.container} {...rest}>
      {/* Status bar equivalent for web - will be hidden on mobile */}
      {hideStatusBar && <div style={{ height: 'env(safe-area-top, 0px)' }} />}

      <div style={styles.header}>
        {/* Left section */}
        <div style={styles.left}>
          {leftIcon && (
            <div style={styles.leftIcon} onClick={leftAction}>
              {leftIcon && <IoniconsWeb name={leftIcon.name || 'menu'} size={24} color={textColor} />}
            </div>
          )}
          {title && <span style={styles.title}>{title}</span>}
        </div>

        {/* Right section */}
        <div style={styles.right}>
          {rightIcon && (
            <div style={styles.rightIcon} onClick={rightAction}>
              {rightIcon && <IoniconsWeb name={rightIcon.name || 'menu'} size={24} color={textColor} />}
            </div>
          )}
          {/* Menu button when showMenu is true */}
          {showMenu && (
            <div style={styles.menuBtn} onClick={() => {}}>
              <IoniconsWeb name="menu" size={20} color={textSecondary} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const styles = {
  container: {
    paddingTop: 24, // Fixed padding for web
    height: 56,
    backgroundColor: Colors.getColor('surface'),
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
    ...{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
    zIndex: 100,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%',
    paddingHorizontal: 16,
  },
  left: {
    flex: 1,
    alignItems: 'flex-start',
    display: 'flex',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.getColor('textPrimary'),
    marginLeft: 8,
    ...{ boxShadow: '0 2px 4px rgba(0,0,0,0.1)' },
  },
  icon: {
    width: 24,
    height: 24,
  },
  leftIcon: {
    paddingLeft: 12,
    display: 'flex',
    alignItems: 'center',
  },
  rightIcon: {
    paddingRight: 12,
    display: 'flex',
    alignItems: 'center',
  },
  menuBtn: {
    padding: 12,
  },
};

export default NavbarV2;
export { NavbarV2, IoniconsWeb };
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, StatusBar } from 'react-native';
import { AntDesign, MaterialCommunityIcons, Feather } from '@expo/vector-icons';

// Import theme-aware colors from DesignSystem
import { Colors, Spacing, Radius } from '../../constants/theme';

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
    <View style={styles.container} {...rest}>
      <StatusBar
        barStyle={theme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={backgroundColor}
      />

      <View style={styles.header}>
        {/* Left section */}
        <View style={styles.left}>
          {leftIcon && (
            <TouchableOpacity style={styles.leftIcon} onPress={leftAction}>
              <Image
                source={leftIcon}
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
          {title && <Text style={styles.title}>{title}</Text>}
        </View>

        {/* Right section */}
        <View style={styles.right}>
          {rightIcon && (
            <TouchableOpacity style={styles.rightIcon} onPress={rightAction}>
              <Image
                source={rightIcon}
                style={styles.icon}
                resizeMode="contain"
              />
            </TouchableOpacity>
          )}
          {/* Menu button when showMenu is true */}
          {showMenu && (
            <TouchableOpacity style={styles.menuBtn} onPress={() => {}}>
              <Feather name="menu" size={20} color={textSecondary} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingTop: StatusBar.currentHeight || 0,
    height: 56,
    backgroundColor: Colors.getSurfaceColor('light'),
    borderBottomWidth: 1,
    borderBottomColor: Colors.getColor('borderLight'),
    ...(Colors.Shadow.md),
    zIndex: 100,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '100%',
    paddingHorizontal: Spacing.md,
  },
  left: {
    flex: 1,
    alignItems: 'flex-start',
  },
  right: {
    flex: 1,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: 700,
    color: Colors.getColor('textPrimary'),
    marginLeft: 8,
    ...(Colors.Shadow.sm),
  },
  icon: {
    width: 24,
    height: 24,
  },
  leftIcon: {
    paddingLeft: Spacing.sm,
  },
  rightIcon: {
    paddingRight: Spacing.sm,
  },
  menuBtn: {
    padding: Spacing.sm,
  },
});

export default NavbarV2;
export { NavbarV2 };
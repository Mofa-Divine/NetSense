/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * NetSense Design System Palette
 * Defines the core brand identity colors, supporting layout styles, and semantic metrics feedback tokens.
 * Conforms to the engineering crowdsensing visual standard.
 */
export const theme = {
  colors: {
    // Brand Anchors
    navy: '#00004d',
    teal: '#008080',
    white: '#ffffff',
    slate: '#94a3b8',

    // Signal Strength Status Gauges
    excellent: '#10b981', // Emerald
    good: '#06b6d4',      // Cyan
    fair: '#f59e0b',      // Amber
    poor: '#f97316',      // Orange
    deadZone: '#ef4444',  // Rose

    // Background & Grayscale Shading
    bgLight: '#f8fafc',
    bgDark: '#0f172a',
    borderLight: '#e2e8f0',
  },
  typography: {
    fontFamily: {
      sans: 'Inter-Regular',
      sansMedium: 'Inter-Medium',
      sansBold: 'Inter-Bold',
      mono: 'JetBrainsMono-Medium',
    }
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  }
};

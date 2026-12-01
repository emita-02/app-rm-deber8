export const fontFamilies = {
  heading: 'PlayfairDisplay_700Bold',
  subtitle: 'Pacifico_400Regular',
  bodyRegular: 'Nunito_400Regular',
  bodySemiBold: 'Nunito_600SemiBold',
  bodyBold: 'Nunito_700Bold',
} as const;

export const typography = {
  brandTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 28,
    lineHeight: 34,
  },
  screenTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 22,
    lineHeight: 28,
  },
  productTitle: {
    fontFamily: fontFamilies.heading,
    fontSize: 18,
    lineHeight: 24,
  },
  decorativeSubtitle: {
    fontFamily: fontFamilies.subtitle,
    fontSize: 16,
    lineHeight: 70,
  },
  body: {
    fontFamily: fontFamilies.bodyRegular,
    fontSize: 15,
    lineHeight: 25,
  },
  bodyStrong: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 15,
    lineHeight: 21,
  },
  button: {
    fontFamily: fontFamilies.bodyBold,
    fontSize: 15,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fontFamilies.bodySemiBold,
    fontSize: 12,
    lineHeight: 16,
  },
} as const;
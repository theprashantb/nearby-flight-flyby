/** @type {import('@bacons/apple-targets/app.plugin').ConfigFunction} */
module.exports = (config) => ({
  type: 'widget',
  name: 'FlightWidget',
  icon: '../../assets/images/icon.png',
  colors: {
    $widgetBackground: '#0B1220',
    $accent: '#38BDF8',
    accent: '#38BDF8',
    skyTop: { light: '#132238', dark: '#0B1220' },
    skyBottom: { light: '#1E3A5F', dark: '#132238' },
  },
  entitlements: {
    'com.apple.security.application-groups':
      config.ios.entitlements['com.apple.security.application-groups'],
  },
});

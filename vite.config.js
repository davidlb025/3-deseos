export default {
  base: './',
  server: {open: '/dev.html'},
  build: {
    rolldownOptions: {input: 'dev.html'},
    assetsInlineLimit: 100000,
    modulePreload: false
  }
}

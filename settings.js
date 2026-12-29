module.exports = {
  uiHost: '127.0.0.1',
  uiPort: 1880,
  flowFile: 'flows.json',
  contextStorage: {default: {module: 'memory'}},
  logging: {console: {level: 'info', metrics: false, audit: false}},
  functionGlobalContext: {},
  editorTheme: {projects: {enabled: false}}
};

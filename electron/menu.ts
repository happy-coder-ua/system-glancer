import { app, Menu, shell } from 'electron';

export type Language = 'en' | 'uk';

const MENU_LABELS = {
  en: {
    file: 'File',
    quit: 'Quit',
    edit: 'Edit',
    undo: 'Undo',
    redo: 'Redo',
    cut: 'Cut',
    copy: 'Copy',
    paste: 'Paste',
    selectAll: 'Select All',
    view: 'View',
    reload: 'Reload',
    forceReload: 'Force Reload',
    toggleDevTools: 'Toggle Developer Tools',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetZoom: 'Actual Size',
    toggleFullScreen: 'Toggle Full Screen',
    window: 'Window',
    minimize: 'Minimize',
    close: 'Close',
    help: 'Help',
    repository: 'GitHub Repository',
    about: 'About System Glancer',
  },
  uk: {
    file: 'Файл',
    quit: 'Вийти',
    edit: 'Редагування',
    undo: 'Скасувати',
    redo: 'Повторити',
    cut: 'Вирізати',
    copy: 'Копіювати',
    paste: 'Вставити',
    selectAll: 'Вибрати все',
    view: 'Вигляд',
    reload: 'Перезавантажити',
    forceReload: 'Перезавантажити без кешу',
    toggleDevTools: 'Інструменти розробника',
    zoomIn: 'Збільшити',
    zoomOut: 'Зменшити',
    resetZoom: 'Звичайний розмір',
    toggleFullScreen: 'На весь екран',
    window: 'Вікно',
    minimize: 'Згорнути',
    close: 'Закрити',
    help: 'Довідка',
    repository: 'Репозиторій на GitHub',
    about: 'Про System Glancer',
  },
} satisfies Record<Language, Record<string, string>>;

export function buildAppMenu(language: Language): Menu {
  const labels = MENU_LABELS[language];
  const template: Electron.MenuItemConstructorOptions[] = [
    {
      label: labels.file,
      submenu: [
        { role: 'quit', label: labels.quit },
      ],
    },
    {
      label: labels.edit,
      submenu: [
        { role: 'undo', label: labels.undo },
        { role: 'redo', label: labels.redo },
        { type: 'separator' },
        { role: 'cut', label: labels.cut },
        { role: 'copy', label: labels.copy },
        { role: 'paste', label: labels.paste },
        { role: 'selectAll', label: labels.selectAll },
      ],
    },
    {
      label: labels.view,
      submenu: [
        { role: 'reload', label: labels.reload },
        { role: 'forceReload', label: labels.forceReload },
        { role: 'toggleDevTools', label: labels.toggleDevTools },
        { type: 'separator' },
        { role: 'zoomIn', label: labels.zoomIn },
        { role: 'zoomOut', label: labels.zoomOut },
        { role: 'resetZoom', label: labels.resetZoom },
        { type: 'separator' },
        { role: 'togglefullscreen', label: labels.toggleFullScreen },
      ],
    },
    {
      label: labels.window,
      submenu: [
        { role: 'minimize', label: labels.minimize },
        { role: 'close', label: labels.close },
      ],
    },
    {
      label: labels.help,
      submenu: [
        {
          label: labels.repository,
          click: () => { shell.openExternal('https://github.com/happy-coder-ua/system-glancer'); },
        },
        { type: 'separator' },
        {
          label: labels.about,
          click: () => { app.showAboutPanel(); },
        },
      ],
    },
  ];

  return Menu.buildFromTemplate(template);
}

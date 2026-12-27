import { version } from '../../package.json';

export const updateTheme = (newTheme: string, publicPath = '/theme') => {
  const dark = newTheme === 'realDark';
  const href = dark ? `${publicPath}/dark-${version}` : `${publicPath}/`;
  const dom = document.getElementById('theme-style') as HTMLLinkElement;
  const url = `${href}.css`;
  if (dom) {
    dom.href = url;
  } else {
    const style = document.createElement('link');
    style.type = 'text/css';
    style.rel = 'stylesheet';
    style.id = 'theme-style';
    style.href = url;
    if (document.body.append) {
      document.body.append(style);
    } else {
      document.body.appendChild(style);
    }
  }
};

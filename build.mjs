import { readFile, writeFile, mkdir } from 'node:fs/promises';
const source = name => readFile(new URL(name, import.meta.url), 'utf8');
const css = await source('style.css');
let html = (await source('index.html')).replace(/<link [^>]*style.css[^>]*>/, () => '<style>' + css + '</style>');
for (const [tag, path] of html.matchAll(/<script src="([^"]+)"><\/script>/g)) {
  const data = (await source(path)).replaceAll('</script>', '<\\/script>');
  html = html.replace(tag, () => '<script>\n' + data + '\n</script>');
}
if (html.includes('<script src=')) throw Error('Unbundled script');
html += '<!-- ' + await source('vendor/LICENSE-Three.txt') +
  '\nMediaPipe Tasks Vision and Hand Landmarker, Google. ' + await source('vendor/LICENSE-Apache.txt') + ' -->';
await mkdir(new URL('dist/', import.meta.url), {recursive: true});
await writeFile(new URL('dist/TITAN.html', import.meta.url), html);
console.log('dist/TITAN.html');

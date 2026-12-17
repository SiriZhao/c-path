import { expect, test } from '@playwright/test'
import { open, run, tab, write } from './helpers'

test('mixed scanf conversions, raw characters, exact EOF and separate stderr', async ({ page }) => {
  await open(page)
  await write(
    page,
    `#include <stdio.h>
int main(void) {
    int n = 0, m = 0;
    char command, separator, word[4] = {0};
    if (scanf("%d %c", &n, &command) != 2) return 1;
    if (fscanf(stdin, "%c%d:%3c", &separator, &m, word) != 3) return 2;
    if (getchar() != '!' || scanf("%c", &command) != EOF) return 3;
    printf("%d %c %d %d %s", n, command, separator, m, word);
    fprintf(stderr, "checked");
    return 0;
}`,
  )
  await page.locator('.input-label textarea').fill('123\nq\n5:abc!')
  await run(page)
  await expect(page.locator('.console-output pre')).toHaveText(['123 q 10 5 abc', 'checked'])
})

test('reused program has fresh globals, streams and files for each input', async ({ page }) => {
  await open(page)
  await write(
    page,
    `#include <stdio.h>
int calls = 0;
int main(void) {
    if (fopen("result", "r")) return 1;
    FILE *fp = fopen("result", "w");
    if (!fp) return 2;
    fputs("private", fp);
    fclose(fp);
    char first, second;
    if (scanf("%c:%c", &first, &second) != 2) return 3;
    printf("%d %d %d %d", ++calls, first, second, getchar());
    return 0;
}`,
  )
  for (const [input, output] of [
    ['a: ', '1 97 32 -1'],
    [' :b\n', '1 32 98 10'],
  ]) {
    await tab(page, '代码')
    await page.locator('.input-label textarea').fill(input)
    await run(page)
    await expect(page.locator('.console-output pre')).toHaveText(output)
  }
})

test('exit from libc and checked C array access are runtime failures', async ({ page }) => {
  await open(page)
  await write(page, '#include <stdlib.h>\nint main(void) { exit(9); }')
  await run(page, 'RUNTIME_ERROR')
  await expect(page.locator('.console-output')).toContainText('退出码 9')
  await write(page, 'int main(void) {\n    int a[3] = {0};\n    return a[3];\n}')
  await run(page, 'RUNTIME_ERROR')
  await expect(page.locator('.console-output')).toContainText('数组下标越界')
  await expect(page.getByRole('button', { name: '定位第 3 行' })).toBeVisible()
})

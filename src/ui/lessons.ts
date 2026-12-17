type Lesson = { name: string; intro: string; body: string; learn: string; extra?: string; input?: string }
export const lessons: Lesson[] = [
  {
    name: '让程序说声你好',
    intro:
      '每个完整程序都需要入口。运行时，程序从 main 的第一条语句开始，按顺序向下执行。花括号圈出函数体，分号结束一条语句。',
    body: 'printf("Hello!\\n");\nprintf("Welcome!\\n");',
    learn:
      '第一行 #include 让编译器看到标准输入输出函数的声明。printf 把双引号内的文字送到标准输出，反斜杠和 n 合起来表示换行。return 0 告诉运行环境程序正常结束。试着删去第一个换行符，再运行一次。本章末尾两题已经写好读取输入的代码，先只改输出，下一章再拆解 scanf。',
  },
  {
    name: '把输入存进变量',
    intro:
      'int 用于存放整数。声明变量时可以同时给出初值。scanf 按格式读取输入，%d 表示十进制整数，&price 把 price 的地址交给它写入。读到的项数不对时，示例会提前退出。',
    body: 'int price = 0;\nif (scanf("%d", &price) != 1) return 1;\nprintf("%d\\n", price * 3);',
    input: '7',
    learn:
      '先计算乘法，再把结果填进 printf 的 %d。试着把 3 改成 2，预测结果后再运行。两个整数相除会向零截断，7 / 2 得到 3。若要小数，可以写 7 / 2.0 并用 %.1f 输出。',
  },
  {
    name: '根据条件选择一条路',
    intro:
      'if 先求括号里表达式的值。非零时走第一条路，零时走 else。比较用 ==，赋值用 =。两个条件都需要满足时用 &&，任一满足就够时用 ||。',
    body: 'int n;\nif (scanf("%d", &n) != 1) return 1;\nif (n >= 1 && n <= 5) {\n    puts("weekday");\n} else {\n    puts("other");\n}',
    input: '5',
    learn:
      '把输入换成 0、1、5、6 分别运行。端点最容易暴露 > 和 >= 的差别。对同一个整数的多个离散值做选择时，还可以用 switch 和 case，记得用 break 结束不想继续执行的分支。',
  },
  {
    name: '跟踪循环中的变化',
    intro:
      'for 依次执行初始化、条件检查、循环体、更新。初始化只做一次，此后回到条件检查。下面从 1 数到 4，每轮把 i 加进 sum。',
    body: 'int sum = 0;\nfor (int i = 1; i <= 4; ++i) {\n    sum += i;\n}\nprintf("%d\\n", sum);',
    learn:
      '条件第一次为假时结束。把 <= 改成 <，最后一轮会怎样？当轮数未知时可以用 while。两层循环中，内层会在外层每次进入时重新开始，break 只退出最近的一层。',
  },
  {
    name: '函数调用与返回',
    intro:
      '函数把一段操作命名。参数 n 只在这次调用中有效，改变它不会改变调用者的普通整数变量。函数遇到 return 就把结果传回调用处。',
    extra: 'int total(int n) {\n    if (n == 0) return 0;\n    return n + total(n - 1);\n}',
    body: 'int n = 3;\nprintf("%d %d\\n", total(n), n);',
    learn:
      'total(3) 依次等待 total(2)、total(1)、total(0) 返回。结果从 0 回到 1、3、6，main 中的 n 仍是 3。递归要有终止条件，并在每次调用中靠近它。这里仅给出很小的非负整数，避免栈耗尽。',
  },
  {
    name: '分清数字和字符',
    intro:
      '字符常量用单引号，字符串用双引号。getchar 返回 int，才能同时表示读到的字节和输入结束标记 EOF。先判断是数字字符，再计算数值。',
    body: "int ch = getchar();\nif (ch >= '0' && ch <= '9') {\n    printf(\"%d\\n\", ch - '0' + 1);\n}",
    input: '8',
    learn:
      '十进制数字字符的编码是连续的。输入 8 时，减去字符 0 的编码得到整数 8，再加 1 得到 9。试试输入 9 和 A。这里一次只处理一个字节，不能直接把一个中文字符存进 char。',
  },
  {
    name: '让下标停在边界内',
    intro:
      '同一类型的多个值可以按顺序存在数组里。数组长度是 4，合法下标是 0 到 3。下面变量 i 表示位置，a[i] 才是这个位置上的值。',
    body: 'int a[4] = {3, 1, 4, 2};\nint sum = 0;\nfor (int i = 0; i < 4; ++i) {\n    sum += a[i];\n}\nprintf("%d\\n", sum);',
    learn:
      '循环结束时 i 不再指向任何元素。使用 <= 4 会读取数组以外的内存，行为未定义，即使输出碰巧正确也要修复。试着把初值改成 1，看看少加了谁。',
  },
  {
    name: '按行访问一张表',
    intro:
      'int a[2][3] 由两行组成，每行有三个整数。第一个下标选行，第二个下标选列。求每行总和时，累加器需要在每行开始时重新归零。',
    body: 'int a[2][3] = {{1, 2, 3}, {4, 5, 6}};\nfor (int r = 0; r < 2; ++r) {\n    int sum = 0;\n    for (int c = 0; c < 3; ++c) sum += a[r][c];\n    printf("%d\\n", sum);\n}',
    learn:
      '第一行的 6 和第二行的 15 会分别输出。将 sum 的声明移到外层循环之前，再观察第二行。查找某个值时，可以在访问元素的同一位置插入比较，并保存它的行列。',
  },
  {
    name: '字符串在哪里结束',
    intro:
      '字符串保存在字符数组里，以值为零的字符结束。下例三个字母占三个字节，末尾还需要一个位置保存结束符。strlen 返回结束符之前的字节数。',
    extra: '#include <string.h>',
    body: 'char word[] = "cat";\nword[0] = \'b\';\nprintf("%s %d\\n", word, (int)strlen(word));',
    learn:
      "试着把 word[1] 改成结束符 '\\0'，再看输出。读取带空格的一行可以用 fgets，给出数组容量，注意读到的换行也可能保留。",
  },
  {
    name: '用地址找到原来的值',
    intro:
      '& 取得对象的地址。int *p 声明了指向整数的指针。把 &a[0] 存给 p 后，*p 就表示数组的第一个元素，写入它会改动数组本身。',
    body: 'int a[3] = {2, 4, 6};\nint *p = &a[0];\n*p += 1;\n++p;\n*p = 9;\nprintf("%d %d %d\\n", a[0], a[1], a[2]);',
    learn:
      '指针加一移动一个所指类型的元素。只解引用仍在有效范围内的地址。需要运行时决定长度时，可以用 malloc 分配空间，先检查长度和乘法范围，再检查是否得到空指针，用完后 free 一次，之后不能继续访问。',
  },
  {
    name: '把一条记录组织起来',
    intro: '结构体把不同类型的字段放在一起。点号访问成员。枚举给一组整数常量起名字，使程序可以直接表达状态。',
    extra: 'enum State { NEW, READ };\nstruct Note {\n    int id;\n    enum State state;\n};',
    body: 'struct Note note = {7, NEW};\nnote.state = READ;\nif (note.state == READ) printf("%d\\n", note.id);',
    learn:
      '另建一条编号为 8 的记录，观察修改它的状态是否影响第一条。若 p 是指向有效结构体的指针，可以写 p->id 访问它的成员，等价于 (*p).id。',
  },
  {
    name: '从输入流汇总数据',
    intro:
      '把输入看成一串依次到来的记录。每次尝试读取一个数，成功才更新计数与总和。输入结束或遇到不匹配的内容时停止。下例适合不超过 100 个、绝对值不超过 1000 的整数。',
    body: 'int v, count = 0;\nlong sum = 0;\nwhile (scanf("%d", &v) == 1) {\n    sum += v;\n    ++count;\n}\nif (count) printf("%.2f\\n", (double)sum / count);',
    input: '5 8 11',
    learn:
      '清空输入，程序会跳过除法。试试在第二个数前插入字母。标准输入 stdin 和标准输出 stdout 都是流，也可以用 fscanf 和 fprintf 指定流。工作台用输入框提供数据，不读取你的本机文件。',
  },
]
export function program(lesson: Lesson) {
  return (
    '#include <stdio.h>\n' +
    (lesson.extra ? lesson.extra + '\n' : '') +
    '\nint main(void) {\n    ' +
    lesson.body.replaceAll('\n', '\n    ') +
    '\n    return 0;\n}\n'
  )
}

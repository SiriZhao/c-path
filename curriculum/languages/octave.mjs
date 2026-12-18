import { language } from '../language.mjs'
export default language({
  id: 'octave',
  name: 'GNU Octave',
  ext: 'm',
  group: 'data',
  summary: [
    '用 MATLAB 风格语法练习矩阵、索引与向量化。运行环境为 GNU Octave。',
    'Practice MATLAB-style matrix syntax, indexing and vectorization in GNU Octave.',
  ],
  stub: 'ansValue = 0;',
  template:
    "1;\nfunction ansValue = solve_case(a)\n  §\nend\n\nwhile true\n  line = fgetl(stdin);\n  if ~ischar(line)\n    break;\n  end\n  a = sscanf(line, '%f')';\n  if ~isempty(a)\n    fprintf('%d\\n', solve_case(a));\n  end\nend",
  demo: '§',
  lessons: String.raw`
抑制中间输出¦Suppressing intermediate output¦x = 3«;»↵disp(x + 4)¦7¦,¦+1;¦只显示最终计算结果，让赋值本身保持安静。¦Display only the final result and keep the assignment quiet.¦行末分号抑制自动显示，但不影响变量保存。disp 不显示变量名，适合观察单个值。¦A semicolon suppresses automatic display while retaining the assignment. disp shows a value without its variable name.
构造等距向量¦Building an evenly spaced vector¦x = 1:«2»:7;↵disp(sum(x))¦16¦1¦3¦从 1 到 7 只选取奇数，计算总和。¦Select odd numbers from one through seven and total them.¦冒号表达式中间的数是步长。这里产生行向量 [1 3 5 7]，终点刚好落在序列里。¦The middle number is the step. The row vector [1 3 5 7] lands exactly on its endpoint.
关系运算¦Elementwise comparisons¦x = [-1 0 3 8];↵disp(sum(x «>» 0))¦2¦>=¦<¦统计严格大于零的样本数量。¦Count readings strictly greater than zero.¦比较运算逐元素生成逻辑数组。sum 将真值按 1 计入，等于零的元素不应该通过筛选。¦Comparison produces a logical array. sum counts each true entry as one. Zero itself must stay out.
循环与累加¦Loop accumulation¦s = 0;↵for k = 1:4↵  s = s «+» k;↵end↵disp(s)¦10¦-¦*¦让累计量依次加入四个整数，每次保留上一步的结果。¦Add four successive integers to a running total and keep each intermediate result.¦for 遍历行向量的各列。这里每列恰好是一个标量，可以用 sum(1:4) 对照验证。¦for iterates through columns. Each column of this row vector holds one scalar. Compare with sum(1:4).
匿名函数句柄¦Anonymous function handles¦f = «@(x)» x.^2 + 1;↵disp(f(3))¦10¦@(y)¦@sin¦构造一个接收 x 的函数句柄，返回平方加一。¦Create a function handle taking x and returning its square plus one.¦@ 后的括号列出参数。点幂让同一个表达式既能处理标量，也能对向量中各项分别求值。¦The parentheses after @ list the parameters. Elementwise power makes the same expression work on a scalar or a whole vector.
二维下标¦Row and column indices¦m = [3 5; 7 9];↵disp(m(«2, 1»))¦7¦1, 2¦2, 2¦读取矩阵左下角的数。¦Read the entry in the lower-left corner.¦分号划分两行。圆括号里的第一个下标是行号，第二个是列号，两者都从 1 开始。¦The semicolon separates rows. The first subscript selects a row and the second selects a column. Both start at one.
逐元素相乘¦Elementwise products¦x = [1 2 3];↵y = [4 5 6];↵disp(sum(x «.*» y))¦32¦*¦+¦两个同形行向量按位置相乘，再把所有乘积相加。¦Multiply corresponding readings in two row vectors and sum those products.¦带点乘号产生 [4 10 18]。普通乘号进行矩阵乘法，需要左矩阵列数等于右矩阵行数。¦The dotted product yields [4 10 18]. Matrix multiplication instead needs the left column count to equal the right row count.
重排与线性下标¦Reshaping and linear indexing¦m = reshape(1:6, 2, 3);↵disp(m(«1, 3»))¦5¦2, 1¦2, 3¦把 1 到 6 依次填进两行三列矩阵，读取第三列顶部。¦Reshape one through six into two rows and three columns. Read the top of column three.¦reshape 依次填满每一列。线性下标 5 和二维下标 (1,3) 取到的是同一项。¦reshape fills one column at a time. Linear index five and coordinates (1,3) address the same slot.
逻辑索引¦Logical indexing¦x = [-3 0 2 5];↵disp(sum(x(x «>=» 2)))¦7¦>¦<=¦只对至少为 2 的原始读数求和。¦Add only original readings at least two.¦括号内的比较先生成掩码，作为下标后提取的是原数组元素。只把掩码求和会得到数量。¦The comparison creates a mask. Indexing with it selects original values. Summing the mask alone would count matches.
指定归约维度¦Specifying a dimension¦m = [1 2 3; 4 5 6];↵s = sum(m, «2»);↵disp(s(1))¦6¦1¦3¦需要每一行的合计，先读第一行的结果。¦Compute one total per row and inspect the first.¦第二维是列，沿它累加后每行只剩一项。沿第一维则会把两行叠加，第一列总和为 5。¦The second dimension spans columns, leaving one value per row after reduction. Summing the first dimension would yield five for column one.
有限差分¦Finite differences¦x = [2 5 4 9];↵disp(max(«diff»(x)))¦5¦cumsum¦abs¦把连续采样变成每一步的增量，找出最大增幅。¦Turn consecutive samples into changes and find the largest increase.¦diff 默认沿首个非单例维度作相邻相减，结果比原向量短一项。这里的三次变化为 3、−1、5。¦diff subtracts neighbors along the first nonsingleton dimension. The result is one element shorter, with changes 3, −1 and 5.
求解线性方程组¦Solving a linear system¦A = [2 0; 0 4];↵b = [6; 8];↵x = A «\» b;↵disp(round(sum(x)))¦5¦*¦+¦求满足 Ax=b 的未知向量，最后把两个分量相加并四舍五入。¦Solve Ax=b, then round the sum of the two solution components.¦左除直接求解方程组。这里的解是 [3; 2]，可以计算 A*x-b 检查残差。实际计算通常无需先显式求逆。¦Left division solves the system directly. The solution is [3; 2]. Check the residual with A*x-b. An explicit inverse is usually unnecessary.`,
  answers: String.raw`
ansValue = sum(a);
ansValue = a(1)*a(2)-a(3);
ansValue = a(1)*60+a(2);
ansValue = ceil(a(1)/a(2));
ansValue = mod(floor(a(1)/10),10);
ansValue = mod(sum(a),24);
ansValue = median(a);
ansValue = 0;↵if a(1) > 0↵  ansValue = 8 + 3*(a(1)-1);↵end
ansValue = sign(a(1)-a(2));
ansValue = a(1)*(a(1)+1)/2;
ansValue = floor(a(2)/a(3))-floor((a(1)-1)/a(3));
ansValue = sum(num2str(a(1)) - '0');
ansValue = gcd(a(1),a(2));
y = a(1);↵ansValue = 28 + (mod(y,400)==0 || (mod(y,4)==0 && mod(y,100)~=0));
n = a(1);↵ansValue = n > 1 && all(mod(n,2:floor(sqrt(n))) ~= 0);
ansValue = max(a)-min(a);
[~,i] = max(a);↵ansValue = i-1;
ansValue = sum(diff(a)>0);
ansValue = max([0, find(a ~= 0)])-1;
ansValue = sum(a < 0);
ansValue = sum(a(1:2:end))-sum(a(2:2:end));
ansValue = max(0,-min(cumsum(a)));
cuts = [0, find(diff(a) <= 0), numel(a)];↵ansValue = max(diff(cuts));
ansValue = sum(diff(a) == 0);
ansValue = numel(unique(a));
[~,~,i] = unique(a);↵ansValue = max(accumarray(i(:),1));
[~,~,i] = unique(a);↵counts = accumarray(i(:),1);↵k = find(counts(i)==1,1);↵ansValue = -1;↵if ~isempty(k)↵  ansValue = a(k);↵end
b = sort(a);↵ansValue = b(ceil(numel(b)/2));
ansValue = min(diff(sort(a)));
b = sort(a);↵ansValue = sum(b(end-2:end));
ansValue = max(a - cummin(a));
ansValue = min(a(abs(a)==min(abs(a))));
f = zeros(1,2001);↵ansValue = 0;↵for x = a↵  ansValue = ansValue + f(1001-x);↵  f(1001+x) = f(1001+x)+1;↵end
tail = a(1);↵ansValue = tail;↵for x = a(2:end)↵  tail = max(x,tail+x);↵  ansValue = max(ansValue,tail);↵end
l = 1; r = numel(a); ansValue = 0;↵while l < r↵  ansValue = max(ansValue,(r-l)*min(a(l),a(r)));↵  if a(l) < a(r)↵    l = l+1;↵  else↵    r = r-1;↵  end↵end
prev = 0; ansValue = 0;↵for x = a↵  candidate = max(ansValue,prev+x);↵  prev = ansValue; ansValue = candidate;↵end`,
})

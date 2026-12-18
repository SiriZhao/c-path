import { language } from '../language.mjs'
export default language({
  id: 'r',
  name: 'R',
  ext: 'r',
  group: 'data',
  summary: [
    '探索向量化、缺失值、数据框与分组计算。',
    'Explore vectorized operations, missing data, data frames and groups.',
  ],
  stub: '0',
  template:
    'solve_case <- function(a) {\n  §\n}\n\nfor (line in readLines(file("stdin"), warn = FALSE)) {\n  if (!nzchar(trimws(line))) next\n  a <- as.numeric(strsplit(trimws(line), "[[:space:]]+")[[1]])\n  cat(format(solve_case(a), scientific = FALSE, trim = TRUE), "\\n", sep = "")\n}',
  demo: '§',
  lessons: String.raw`
合并观测值¦Combining observations¦x <- «c»(2, 5, 8)↵cat(length(x), "\n", sep = "")¦3¦sum¦max¦把三次观测组成一个向量，再数里面有几个元素。¦Build a vector of three readings before counting its entries.¦c 把参数连接成向量。sum 和 max 都会把这三个读数归约成单个值，长度随之变成 1。¦c combines its arguments into a vector. sum and max reduce those readings to a single value of length one.
向量化计算¦Vectorized arithmetic¦x <- c(1, 2, 3)↵cat(sum(x «*» 2), "\n", sep = "")¦12¦-¦^¦每个样本都加倍，再对调整后的结果求和。¦Double each observation and total the adjusted values.¦标量 2 会参与每个元素的乘法。两个向量长度不同时，R 会回收短向量的元素，使用前应先核对长度。¦The scalar two participates in each multiplication. R recycles shorter vectors when lengths differ, so check the lengths before relying on the result.
按条件筛选¦Logical indexing¦x <- c(-2, 4, 8, -1)↵cat(sum(x[x «>» 0]), "\n", sep = "")¦12¦<¦==¦只保留正向变化，再汇总它们的贡献。¦Keep positive changes and total their contribution.¦比较产生同长度的逻辑向量。放入方括号后，TRUE 对应的元素会被选中。要排除缺失值还要显式检查 is.na。¦Comparison gives one logical per element. Inside brackets, TRUE selects a value. To exclude missing entries as well, check is.na explicitly.
缺失值的处理¦Missing observations¦x <- c(2, NA, 6)↵cat(mean(x, na.rm = «TRUE»), "\n", sep = "")¦4¦FALSE¦0¦求已知观测值的平均数，缺失项不占分母。¦Average the recorded measurements and keep missing entries out of the denominator.¦na.rm 让 mean 忽略 NA。若所有观测都缺失，移除后没有可平均的值，结果为 NaN。¦na.rm lets mean ignore NA. If every observation is missing there is nothing left to average, and the result is NaN.
函数和默认值¦Function defaults¦scale_by <- function(x, rate = 3) x * rate↵cat(scale_by(2, «rate = 5»), "\n", sep = "")¦10¦rate = 2¦rate = 3¦使用命名参数覆盖函数的默认倍率。¦Override a function’s default multiplier with a named argument.¦函数体的最后一个表达式会被返回。省去 rate 时会使用默认值 3，传入向量也能逐项计算。¦The final expression is the return value. Omitting rate uses three. Passing a vector works element by element.
负下标排除¦Exclusion by index¦x <- c(4, 100, 6)↵cat(sum(x[«-2»]), "\n", sep = "")¦10¦2¦-1¦第二次采样出错，用位置排除它。¦Remove a bad second reading by position.¦R 的正下标从 1 开始，负下标表示排除指定位置。在同一个下标向量里不能混用正数和负数。¦Positive indices start at one. A negative index excludes that position. Do not combine positive and negative indices in one index vector.
矩阵按列填充¦Column-major matrices¦m <- matrix(1:6, nrow = 2)↵cat(m[«2, 2»], "\n", sep = "")¦4¦1, 2¦2, 3¦先画一个两行三列的矩阵，按列填入 1 到 6。¦Draw a two-by-three matrix and fill it down the columns with one through six.¦默认先填满一列，第二列是 3 和 4。改用 byrow = TRUE 后，再看同一个位置的值。¦The default fills each column first, so column two holds three and four. Try byrow = TRUE and inspect the same coordinates.
数据框选行¦Data frame rows¦d <- data.frame(id = 1:3, score = c(8, 3, 9))↵cat(sum(d$id[d$score «>=» 8]), "\n", sep = "")¦4¦>¦<¦筛选分数至少为 8 的行，最终相加的是编号。¦Select rows scoring at least eight and sum their IDs.¦条件来自 score 列，下标却作用在 id 列。因为两列按同一行对齐，筛选才有意义。¦The mask comes from score but indexes id. It works because both columns describe the same rows in the same order.
分类水平¦Factor levels¦x <- factor(c("a", "b", "a"), levels = c("a", "b", "c"))↵cat(«nlevels»(x), "\n", sep = "")¦3¦nrow¦is.factor¦三个类别中只有两个出现在样本里，统计预先定义的类别总数。¦Only two of three possible categories appear in the sample. Count the declared categories.¦因子会保留未出现的水平。nlevels 读取水平数量，droplevels 可以去掉当前样本中没有的水平。¦A factor can retain unused levels. nlevels counts declared levels, and droplevels removes those absent from the current data.
排序下标¦Ordering indices¦x <- c(9, 2, 5)↵cat(«order»(x)[1], "\n", sep = "")¦2¦rank¦rev¦找出最小值原先排在第几个位置。¦Find the original position of the smallest value.¦order 给出重新排列的下标，第一项就是最小元素的位置。rank 给每个原位置赋名次，两者的方向相反。¦order returns a permutation, starting with the minimum’s index. rank instead assigns a rank to each original position.
分组汇总¦Split and aggregate¦x <- c(3, 8, 5)↵g <- c("a", "b", "a")↵z <- tapply(x, g, «sum»)↵cat(z["a"], "\n", sep = "")¦8¦mean¦max¦同一组可能分布在不相邻的行里。要求 a 组的总量。¦Rows in a group need not be adjacent. Find the total for group a.¦tapply 先按分组向量拆分，再对各组应用函数。通过名字索引结果可以避免依赖组的排列顺序。¦tapply splits by the grouping vector and applies a function per group. Looking up the named result avoids relying on group order.
约束返回类型¦Typed iteration¦a <- list(1:3, 4:5)↵n <- vapply(a, length, «integer(1)»)↵cat(sum(n), "\n", sep = "")¦5¦integer(2)¦character(1)¦让每个列表元素都贡献一个整数长度，并在结果形状不对时立即报错。¦Require one integer length per list element and catch an unexpected result shape early.¦vapply 的第三个参数规定每次调用应返回的类型和长度。这里得到两个整数 3 和 2，再把它们相加。¦The third argument of vapply specifies the expected type and length of each result. Here the lengths three and two add up to five.`,
  answers: String.raw`
sum(a)
a[1] * a[2] - a[3]
60 * a[1] + a[2]
ceiling(a[1] / a[2])
a[1] %/% 10 %% 10
sum(a) %% 24
median(a)
if (a[1] == 0) 0 else 8 + 3 * (a[1] - 1)
sign(a[1] - a[2])
a[1] * (a[1] + 1) / 2
a[2] %/% a[3] - (a[1]-1) %/% a[3]
sum(as.integer(strsplit(as.character(a[1]), "")[[1]]))
x <- a[1]; y <- a[2]↵while (y != 0) { r <- x %% y; x <- y; y <- r }↵x
y <- a[1]↵if (y %% 400 == 0 || (y %% 4 == 0 && y %% 100 != 0)) 29 else 28
n <- a[1]↵if (n < 2) return(0)↵if (n < 4) return(1)↵as.integer(all(n %% (2:floor(sqrt(n))) != 0))
diff(range(a))
which.max(a) - 1
sum(diff(a) > 0)
max(c(0, which(a != 0))) - 1
sum(a < 0)
sum(a * rep(c(1,-1), length.out = length(a)))
max(0, -min(cumsum(a)))
runs <- rle(diff(a) > 0)↵1 + max(c(0, runs$lengths[runs$values]))
sum(diff(a) == 0)
length(unique(a))
max(table(a))
x <- a[!duplicated(a) & !duplicated(a, fromLast = TRUE)]↵if (length(x)) x[1] else -1
sort(a)[ceiling(length(a)/2)]
min(diff(sort(a)))
sum(head(sort(a, decreasing = TRUE), 3))
max(a - cummin(a))
a[order(abs(a), a)[1]]
f <- integer(2001)↵pairs <- 0↵for (x in a) {↵  pairs <- pairs + f[1001-x]↵  f[1001+x] <- f[1001+x]+1↵}↵pairs
best <- tail_sum <- a[1]↵for (x in a[-1]) {↵  tail_sum <- max(x, tail_sum+x)↵  best <- max(best,tail_sum)↵}↵best
i <- 1; j <- length(a); best <- 0↵while (i < j) {↵  best <- max(best, (j-i)*min(a[i],a[j]))↵  if (a[i] < a[j]) i <- i+1 else j <- j-1↵}↵best
prev <- best <- 0↵for (x in a) {↵  candidate <- max(best, prev+x)↵  prev <- best; best <- candidate↵}↵best`,
})

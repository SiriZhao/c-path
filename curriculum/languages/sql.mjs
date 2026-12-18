import { language } from '../language.mjs'
import { sqlTasks } from '../sql.mjs'
export default language({
  id: 'sql',
  name: 'SQL',
  ext: 'sql',
  group: 'data',
  template: '§',
  stub: 'SELECT 0;',
  problems: sqlTasks,
  answers: sqlTasks.map((t) => t.query).join('\n'),
  summary: [
    '在真实 SQLite 表上练习查询、连接和窗口函数。',
    'Query real SQLite tables, from filters and joins to window functions.',
  ],
  lessons: String.raw`
选择表达式¦Expressions in SELECT¦SELECT 3 «*» 7 AS total;¦21¦+¦-¦SELECT 可以直接计算表达式。AS 给结果列取一个可读的名字。¦SELECT evaluates an expression directly. AS names the resulting column.¦工作台只显示数据行。再加入一列 3 + 7，两列之间会出现分隔符。¦This console prints data rows only. Add a second column, 3 + 7, to see the separator.
过滤行¦Filter rows¦WITH t(x) AS (VALUES (1),(2),(3))↵SELECT count(*) FROM t WHERE x «>=» 2;¦2¦>¦=¦这里用临时结果 t 模拟一张表。逐行判断条件，保留 2 和 3。¦Use the temporary result t as a tiny table. Test each row and keep 2 and 3.¦WHERE 在聚合之前执行。只有 2 和 3 进入 count。把 count(*) 换成 x 就能看到留下的原始行。¦WHERE filters before aggregation. Only 2 and 3 reach count. Replace count(*) with x to inspect the surviving rows.
排序再截取¦Order before limiting¦WITH t(x) AS (VALUES (4),(8),(1))↵SELECT x FROM t ORDER BY x «DESC» LIMIT 1;¦8¦ASC¦+ 1¦只要最大的一项，可以先把较大值排在前面。¦To take the largest value, put larger values first.¦DESC 让 8 成为首行，LIMIT 1 再截出首行。没有 ORDER BY 时无法保证首行是哪一行，并列时可加第二个排序键。¦DESC places 8 first, then LIMIT 1 takes one row. Without ordering, the first row is unspecified. Add a tie-break key if needed.
聚合与空值¦Count values or rows¦WITH t(x) AS (VALUES (2),(NULL),(2))↵SELECT count(«x») FROM t;¦2¦*¦DISTINCT x¦三行里有两个已知值，它们恰好相同。¦There are three rows and two known values, which happen to be equal.¦count(x) 忽略 NULL 但保留重复。count(*) 看行数，count(DISTINCT x) 只数不同的非空值。¦count(x) skips nulls but counts duplicates. count(*) counts rows. DISTINCT x counts each known value once.
分组后的条件¦Filter groups¦WITH t(k) AS (VALUES (1),(2),(2))↵SELECT k FROM t GROUP BY k↵«HAVING» count(*) > 1;¦2¦WHERE¦ORDER BY¦想保留出现多次的组，条件依赖整组行数。¦Keep groups that occur more than once. The test depends on the size of a group.¦GROUP BY 先形成两个组，HAVING 再留下第二组。WHERE 看不到聚合后的数量，ORDER BY 只会改变次序。¦Grouping produces two groups. HAVING keeps the second. WHERE cannot see the group count and ORDER BY alone removes nothing.
处理缺失值¦Handle missing data¦SELECT «coalesce»(NULL, 0, 8);¦0¦max¦min¦取第一个非空值，即使它为零。¦Choose the first non-null value even when it is zero.¦coalesce 从左往右查找。0 是一个确定的值，后面的 8 不会被选中。把第二项也改成 NULL 再试。¦coalesce scans left to right. Zero is present, so eight is skipped. Replace the second argument with NULL to reach eight.
按键匹配¦Join by key¦WITH a(id) AS (VALUES (1),(2)),↵ b(id) AS (VALUES (2),(3))↵SELECT count(*) FROM a JOIN b ON a.id «=» b.id;¦1¦<>¦<=¦两张表只有编号 2 相同。¦Only ID 2 is shared by both tables.¦连接条件决定哪些行对可以保留。若 b 中再加入一个 2，同一条 a 记录会匹配两次。¦The join condition decides which pairs survive. Add another 2 to b and the same row of a matches twice.
保留未匹配行¦Keep unmatched rows¦WITH a(id) AS (VALUES (1),(2)),↵ b(id) AS (VALUES (2))↵SELECT count(*) FROM a «LEFT» JOIN b ON a.id=b.id;¦2¦INNER¦NATURAL¦即使右边没有匹配，也要保留左边两行。¦Preserve both left rows even without a right match.¦LEFT JOIN 为未匹配行补上 NULL。若把 count(*) 换成 count(b.id)，就只会统计成功匹配的那一行。¦A left join fills the missing right side with NULL. Count b.id instead of all rows and only the match contributes.
存在性查询¦Test existence¦WITH t(x) AS (VALUES (1),(4))↵SELECT «EXISTS» (SELECT 1 FROM t WHERE x>3);¦1¦NOT EXISTS¦NOT¦只关心是否有满足条件的行。¦Check whether at least one row satisfies the predicate.¦子查询返回什么值并不影响 EXISTS 的判断。即使把 SELECT 1 改成 SELECT NULL，查到一行就会返回真。¦EXISTS cares about rows. Even SELECT NULL works here because one row qualifies.
合并集合¦Combine result sets¦SELECT count(*) FROM (↵  SELECT 5 «UNION» SELECT 5↵);¦1¦UNION ALL¦EXCEPT¦合并后只保留一个相同的结果。¦Combine two results and keep just one copy of a duplicate.¦UNION 去重，UNION ALL 保留两行，EXCEPT 则删除右侧出现的值。把第二个 5 改成 6 观察差异。¦UNION removes duplicates, UNION ALL keeps both rows and EXCEPT removes values found on the right. Try six as the second value.
命名中间步骤¦Name a subquery¦WITH t(x) AS (VALUES (2),(6)),↵ s AS (SELECT «sum»(x) AS total FROM t)↵SELECT total * 2 FROM s;¦16¦max¦count¦先把两行合成一个总额，再在外层把总额翻倍。¦Produce one total from two rows, then double the total outside.¦公用表表达式 s 给中间结果取了名字。调试时把最后一行改成 SELECT * FROM s，就能直接检查这一步。¦The common table expression s names an intermediate result. End with SELECT * FROM s to inspect that step in isolation.
并列与排名¦Ties in rankings¦WITH t(x) AS (VALUES (8),(8),(3))↵SELECT «dense_rank»() OVER (ORDER BY x DESC)↵FROM t ORDER BY x LIMIT 1;¦2¦rank¦row_number¦8 分并列第一，3 分应排在下一个不同分数的位置。¦The two eights tie for first. Give three the next distinct rank.¦dense_rank 不跳号，rank 会跳过一个位置。窗口内降序决定名次，外层升序让最低分先输出。两次排序各有用途。¦Dense ranking leaves no gaps. Regular rank skips a slot. The window orders scores descending for ranking, while the outer ascending order returns the lowest score first.`,
})

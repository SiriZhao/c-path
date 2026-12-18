import { levels } from './parse.mjs'
// The expected rows come from independent array operations, never the reference SQL.
const datasets = [
  [
    ['Ada', 'Bo', 'Ann'],
    ['R', 'B', 'R'],
    [
      [1, 8],
      [2, 5],
      [1, 8],
      [3, null],
    ],
  ],
  [
    ['Lin', 'Ali', 'May', 'Ed'],
    ['B', 'R', 'B', 'G'],
    [
      [2, 0],
      [2, null],
      [3, 9],
      [2, 4],
      [3, 2],
    ],
  ],
  [['A'], ['R'], []],
  [
    ['Zed', 'Amy'],
    ['G', 'G'],
    [
      [1, null],
      [1, null],
      [2, null],
    ],
  ],
  [
    ['Sam', 'Sam', 'Ian', 'Ana'],
    ['B', 'G', 'R', 'G'],
    [
      [2, 5],
      [3, 5],
      [1, 5],
      [4, 5],
      [2, 5],
    ],
  ],
  [
    ['Noa', 'Ari', 'Zoe', 'Kai', 'Uma'],
    ['B', 'B', 'R', 'R', 'B'],
    [
      [1, 10],
      [1, 7],
      [2, 2],
      [2, 9],
      [5, 10],
      [1, 6],
      [4, 0],
      [1, null],
    ],
  ],
  [
    ['Ax', 'Bee', 'Cam'],
    ['R', 'R', 'B'],
    [
      [3, 0],
      [2, 0],
      [2, 2],
      [1, 5],
      [3, null],
      [1, 10],
      [2, 2],
      [3, 3],
    ],
  ],
  [[], [], []],
]
const fixtures = datasets.map(([names, teams, scores]) => {
  const members = names.map((name, i) => ({ id: i + 1, name, team: teams[i] }))
  const runs = scores.map(([uid, pts], i) => ({ id: i + 1, uid, pts }))
  const insert = (name, rows) =>
    rows.length
      ? 'INSERT INTO ' +
        name +
        ' VALUES ' +
        rows
          .map(
            (r) =>
              '(' +
              Object.values(r)
                .map((v) => (v === null ? 'NULL' : typeof v === 'string' ? "'" + v + "'" : v))
                .join(',') +
              ')',
          )
          .join(',') +
        ';\n'
      : ''
  return {
    members,
    runs,
    input:
      'CREATE TABLE member(id INTEGER PRIMARY KEY,name TEXT,team TEXT);\nCREATE TABLE run(id INTEGER PRIMARY KEY,uid INT,pts INT);\n' +
      insert('member', members) +
      insert('run', runs),
  }
})

const tasks = String.raw`
roster¦签到名单¦Roll call¦按 id 升序列出全部成员的 id 和 name。¦List every member’s id and name in ascending id order.¦SELECT id,name FROM member ORDER BY id;¦只需要成员表。¦Only the member table is needed.¦投影决定列的顺序。¦Projection sets column order.¦用 id 排序。¦Order by id.¦只选择要展示的两列，能避免多出队伍字段。排序键让读取顺序稳定。¦Selecting the two named columns leaves out the team. The sort key makes the result deterministic.
bonus¦加分预览¦Preview a bonus¦对有成绩的每次提交列出 id 和加 2 后的分数，按 id 升序。不要修改原表。¦Show the id and score plus two for each graded run, ordered by id. Leave stored data intact.¦SELECT id,pts+2 FROM run WHERE pts IS NOT NULL ORDER BY id;¦区分读写。¦This is a read.¦排除未评分记录。¦Exclude ungraded rows.¦在 SELECT 列表中做加法。¦Add in the select list.¦表达式只改变查询返回的列。要先识别 NULL，0 分仍应得到 2 分。¦The expression changes only the returned column. A score of zero still earns two, so test for null explicitly.
team-list¦有多少种队标¦Team badges¦每个队伍代号只输出一次，按字母升序。¦Return each team code once in alphabetical order.¦SELECT DISTINCT team FROM member ORDER BY team;¦同一队可能有多人。¦A team can have several members.¦不要同时输出 id。¦Leave the id out.¦用 DISTINCT 去重。¦Use DISTINCT.¦去重作用于整行。若同时选择 id，每名成员仍会占一行。¦DISTINCT compares the entire projected row. Including a unique member ID would keep every member.
red¦红队点名¦Red team¦按 id 升序返回 R 队成员的 name，保留同名。¦List names of team R in ascending id order. Keep namesakes.¦SELECT name FROM member WHERE team='R' ORDER BY id;¦先判断队伍。¦Filter by team.¦代号是文本。¦The code is text.¦用单引号包住 R。¦Quote R as a string.¦排序键可以不出现在结果列中。保留重名意味着不能对姓名去重。¦A sort key may be absent from the output. Distinct people with one name should still yield separate rows.
band¦中间分段¦Score band¦列出 2 到 8 分之间的提交 id，两端都含，按 id 升序。¦List run IDs scoring between 2 and 8 inclusive, in ascending ID order.¦SELECT id FROM run WHERE pts BETWEEN 2 AND 8 ORDER BY id;¦检查端点。¦Check both endpoints.¦两个条件须同时满足。¦Both bounds must hold.¦使用闭区间 BETWEEN。¦Use inclusive BETWEEN.¦BETWEEN 同时包含 2 和 8。NULL 与两端比较不会产生真值，因此不进入结果。¦BETWEEN includes both endpoints. Comparisons with a null score never satisfy this filter.
prefix¦首字母 A¦Names starting with A¦列出名字以 A 开头的成员 id，按 id 升序。¦Return IDs of members whose names start with A, in ascending ID order.¦SELECT id FROM member WHERE name LIKE 'A%' ORDER BY id;¦要匹配的是前缀。¦Match a prefix.¦尾部可以没有字符。¦The suffix may be empty.¦把 % 放在 A 后面。¦Place % after A.¦百分号可匹配零个或多个字符，所以只有 A 的姓名也会入选。下划线则要求恰好一个字符。¦Percent matches zero or more characters. A single A qualifies. An underscore would require exactly one extra character.
top¦最先取得的最高分¦First high score¦返回分数最高的已评分提交 id，相同分数取最小 id。没有成绩时不输出行。¦Return the ID of the highest graded run. Break ties by smaller ID. Return no rows if none are graded.¦SELECT id FROM run WHERE pts IS NOT NULL ORDER BY pts DESC,id LIMIT 1;¦先去掉未评分的行。¦Remove ungraded rows.¦分数降序。¦Sort scores descending.¦id 升序后取首行。¦Break ties by ascending id, then limit to one.¦分数相同时第二排序键决定唯一结果。先过滤 NULL，避免全未评分时错误返回一行。¦A second key resolves tied scores. Filtering nulls first also avoids a spurious winner when all runs are ungraded.
page¦第二页名单¦Page two¦按 name 升序、同名按 id 升序，每页两人，列出第二页的 id 和 name。¦Sort names alphabetically, breaking ties by id. Show id and name for page two at two members per page.¦SELECT id,name FROM member ORDER BY name,id LIMIT 2 OFFSET 2;¦页码从 1 开始。¦Pages start at one.¦跳过第一页两行。¦Skip the first two rows.¦OFFSET 后面写行数。¦OFFSET counts rows.¦偏移等于前面所有页的容量。第二页不足两行时只返回现有的行。¦The offset equals the capacity of all earlier pages. A short final page returns only the remaining rows.
second¦第二高的不同分数¦Second distinct score¦返回第二高的不同非空分数。不同分数不足两个时不输出行。¦Return the second highest distinct known score. Fewer than two distinct scores should yield no row.¦SELECT DISTINCT pts FROM run WHERE pts IS NOT NULL ORDER BY pts DESC LIMIT 1 OFFSET 1;¦并列第一只算一个分数。¦Tied leaders count once.¦在截取前去重。¦Deduplicate before limiting.¦按降序跳过一个值。¦Skip the first descending value.¦同一分数出现多次也只占一个位置。若先取两行再去重，可能只剩第一名。¦Each score occupies one place. Limiting before deduplication could leave only the winning score.
counts¦两种计数¦Two counts¦同一行给出总提交数和已评分提交数。¦Return total submissions and graded submissions in a single row.¦SELECT count(*),count(pts) FROM run;¦未评分也算提交。¦Ungraded attempts count as runs.¦第二列忽略 NULL。¦Skip nulls in the second column.¦分别统计行和字段。¦Count rows and values separately.¦无分组的聚合即使在空表上也返回一行。两个 count 此时都为 0。¦An aggregate without grouping emits a single row even on an empty table. Both counts are zero then.
total¦累计得分¦Overall points¦求所有已评分记录的分数总和，没有已评分记录就输出 0。¦Sum all known scores. Return zero if there are no graded runs.¦SELECT coalesce(sum(pts),0) FROM run;¦空表也需要一行。¦An empty table needs one result.¦sum 可能得到 NULL。¦The sum can be null.¦对聚合结果使用 coalesce。¦Apply coalesce to the aggregate.¦仅在 sum 内部替换空值无法处理一行也没有的情况。对最终结果回退才覆盖空表。¦Replacing nulls inside sum alone misses the case of zero rows. A fallback around the final sum covers it.
active¦提交过的人数¦Active members¦统计至少提交过一次的不同成员数，包括尚未评分的提交。¦Count different members who submitted at least once, even without a grade.¦SELECT count(DISTINCT uid) FROM run;¦只看提交表。¦Use the run table.¦同一成员只算一次。¦Count each person once.¦按 uid 而非 name 去重。¦Deduplicate uid, not name.¦成员编号能区分重名者，提交编号则会重复统计同一个人。聚合内部去重直接得到人数。¦Member IDs distinguish namesakes. Run IDs would count repeat attempts. Deduplicate inside the count.
teams¦分队人数¦Team sizes¦按队伍代号升序输出代号和人数。¦List team code and headcount in ascending team order.¦SELECT team,count(*) FROM member GROUP BY team ORDER BY team;¦每组只输出一行。¦Emit one row per group.¦按 team 分组。¦Group by team.¦组内统计全部行。¦Count all rows within each group.¦成员表每人一行，所以每组的行数就是人数。连接提交表会让多次提交的成员重复。¦A member row represents one person. Joining runs first would multiply people with several attempts.
frequent¦多次尝试¦Repeat attempts¦列出提交至少两次的成员 uid 和提交次数，按 uid 升序。¦Show uid and number of runs for members with at least two attempts, sorted by uid.¦SELECT uid,count(*) FROM run GROUP BY uid HAVING count(*)>=2 ORDER BY uid;¦先形成成员组。¦Group by member first.¦未评分记录也要计数。¦Include ungraded runs.¦在 HAVING 中限制次数。¦Filter the count with HAVING.¦单条提交无法决定某人是否达到门槛，必须在分组聚合后再判断。¦No individual row tells you whether its owner passed the threshold. Wait for the group count.
best¦个人最佳¦Personal bests¦仅列出有成绩的成员 uid 和个人最高分，按 uid 升序。¦For each graded participant show uid and highest score, ordered by uid.¦SELECT uid,max(pts) FROM run WHERE pts IS NOT NULL GROUP BY uid ORDER BY uid;¦过滤发生在分组之前。¦Filter before grouping.¦0 是有效分数。¦Zero is valid.¦每组取 max。¦Take each group’s max.¦先移除未评分行，只有 NULL 的成员就不会产生一组。0 分不能作为缺失条件。¦Removing ungraded rows eliminates groups with only null scores. A zero score must survive.
pending¦待评分队列¦Grading queue¦按 id 升序列出待评分提交的 id 和 uid。¦List id and uid of ungraded runs, ordered by id.¦SELECT id,uid FROM run WHERE pts IS NULL ORDER BY id;¦缺失用 NULL 表示。¦Missing grades are null.¦等号不能判断空值。¦Equality cannot detect null.¦使用 IS NULL。¦Use IS NULL.¦与 NULL 用等号比较得到未知。WHERE 仅保留真值，所以必须用专门的空值判断。¦Equality with NULL evaluates to unknown. WHERE retains only true predicates, so use a null test.
default¦导出成绩¦Export scores¦按提交 id 升序给出 id、分数。把未评分显示为 −1。¦Show run id and score in ascending id order. Display −1 for an ungraded run.¦SELECT id,coalesce(pts,-1) FROM run ORDER BY id;¦所有行都要保留。¦Retain every row.¦替换只发生在输出列。¦Replace only in the output.¦首选原分数，缺失时再取 −1。¦Prefer the original score, then −1.¦coalesce 在 NULL 时才回退，0 分仍显示 0。由于合法分数非负，−1 可以无歧义地表示缺失。¦coalesce falls back only on null. Zero stays zero. Since valid scores are nonnegative, −1 identifies missing data unambiguously.
buckets¦三种状态¦Three states¦按提交 id 升序每行输出一个状态，未评分为 wait，至少 5 分为 pass，其余为 retry。¦In run id order print one status per row. Use wait for ungraded, pass for scores of at least 5 and retry otherwise.¦SELECT CASE WHEN pts IS NULL THEN 'wait' WHEN pts>=5 THEN 'pass' ELSE 'retry' END FROM run ORDER BY id;¦分三种情况。¦Separate three cases.¦先识别缺失。¦Check for missing first.¦用 CASE 的 ELSE 兜住低分。¦Use ELSE for low scores.¦未评分和低分都无法通过 pts>=5 的判断。把 NULL 单独放在前面，才能区分需要等待和需要重试。¦Neither nulls nor low scores satisfy pts>=5. A separate first branch distinguishes waiting from retrying.
owners¦给记录补上名字¦Name the submitter¦按提交 id 升序输出每次提交的 id 和提交者姓名。¦Show run id and submitter name for each run, in run id order.¦SELECT r.id,m.name FROM run r JOIN member m ON r.uid=m.id ORDER BY r.id;¦留意两个 id 的含义不同。¦The two id columns have different meanings.¦成员表提供名字。¦Names come from member.¦用 r.uid 连接 m.id。¦Match r.uid to m.id.¦提交编号标识事件，uid 标识人。使用表别名可以让同名列的来源一目了然。¦Run id identifies an event. uid identifies a person. Aliases make the source of each column clear.
red-points¦红队总分¦Red team total¦输出 R 队所有提交的已知总分。没有分数时输出 0。¦Total all known scores for team R, using zero if no scores are available.¦SELECT coalesce(sum(r.pts),0) FROM member m JOIN run r ON r.uid=m.id WHERE m.team='R';¦队伍和分数分布在两表。¦Team and score live in separate tables.¦连接后选 R 队。¦Join, then keep team R.¦对 sum 提供空值回退。¦Supply a fallback for sum.¦同一人多次提交都要计分。每个提交只对应一名成员，所以连接后直接求和即可。¦Every attempt contributes. Each run matches one member, so summing after the join counts each score once.
honors¦达标队伍¦Qualifying teams¦按代号升序列出至少有一次提交达到 8 分的不同队伍。¦List distinct team codes with a run scoring at least eight, in ascending order.¦SELECT DISTINCT m.team FROM member m JOIN run r ON m.id=r.uid WHERE r.pts>=8 ORDER BY m.team;¦按单次最高表现达标。¦One good run suffices.¦先筛出达标行。¦Filter qualifying rows first.¦只保留不同队伍。¦Keep distinct teams.¦只要存在达标提交就需要输出队伍。直接把分数加总会把多次低分也错误算作达标。¦A team qualifies through a single run. Summing would let several low scores qualify by accident.
attempts¦全员尝试次数¦Everyone’s attempt count¦每名成员输出 id 和提交总次数，未提交记 0。按成员 id 升序。¦For every member return id and number of attempts, including zero. Order by member id.¦SELECT m.id,count(r.id) FROM member m LEFT JOIN run r ON m.id=r.uid GROUP BY m.id ORDER BY m.id;¦以成员为左表。¦Start with members.¦保留未匹配者。¦Preserve unmatched rows.¦统计右表 id。¦Count right-hand IDs.¦未匹配时仍有一条补空行，count(*) 会误算成一次。右表 id 在补空行里是 NULL。¦An unmatched member has a null-extended row. Counting all rows would give one, whereas counting the right id gives zero.
absent¦还没提交的人¦No attempts yet¦按 id 升序给出从未提交过的成员 id。¦List member IDs with no submissions in ascending order.¦SELECT m.id FROM member m LEFT JOIN run r ON r.uid=m.id WHERE r.id IS NULL ORDER BY m.id;¦未评分也叫提交。¦Ungraded runs still count.¦先做左连接。¦Use a left join.¦看右表的主键是否缺失。¦Test the right primary key for null.¦判断 pts 会混入待评分记录。真正不存在匹配行时，补出来的主键才会是 NULL。¦Testing pts would include pending grades. Only a missing match produces a null run ID.
qualified¦全员达标次数¦Pass counts for everyone¦按成员 id 升序输出 id 和至少 5 分的提交次数，保留次数为 0 的人。¦For every member return id and count of runs scoring at least five, in id order. Include zero counts.¦SELECT m.id,count(r.id) FROM member m LEFT JOIN run r ON r.uid=m.id AND r.pts>=5 GROUP BY m.id ORDER BY m.id;¦不能丢失零次成员。¦Do not drop zero counts.¦筛选条件放在连接时。¦Filter during matching.¦把分数判断写进 ON。¦Put the score condition in ON.¦把条件放在 WHERE 会移除补空行。放进 ON 后，无达标提交的成员仍会保留，且 count(r.id) 为零。¦A WHERE filter would discard null-extended rows. Filtering in ON preserves members without a qualifying match, so count(r.id) is zero.
above¦超过全场平均¦Above the field¦按 id 升序输出分数严格大于全部非空成绩平均值的提交 id。¦List run IDs above the mean of all known scores, in ascending order.¦SELECT id FROM run WHERE pts>(SELECT avg(pts) FROM run) ORDER BY id;¦平均值对所有行相同。¦The threshold is global.¦avg 忽略 NULL。¦avg skips nulls.¦用标量子查询做比较。¦Compare with a scalar subquery.¦子查询只返回一个均值。没有有效成绩时均值为 NULL，任何一行都不会满足严格大于。¦The subquery returns one mean. With no grades the mean is null and no row exceeds it.
clean¦全部已批改¦Fully graded¦按 id 升序返回至少提交一次、且所有提交都有分数的成员 id。¦List member IDs with at least one run and no pending grades, in ascending order.¦SELECT m.id FROM member m WHERE EXISTS (SELECT 1 FROM run r WHERE r.uid=m.id) AND NOT EXISTS (SELECT 1 FROM run r WHERE r.uid=m.id AND r.pts IS NULL) ORDER BY m.id;¦一个条件要求存在。¦Require at least one run.¦另一个条件排除反例。¦Rule out a counterexample.¦两个子查询都要关联当前成员。¦Correlate both subqueries.¦只排除未批改记录会让零提交者也过关。存在性条件排除这类空集合。¦Someone with no runs also has no pending grades. The positive existence test excludes this vacuous case.
personal¦个人纪录列表¦Personal records¦按提交 id 升序给出达到本人最高分的所有已评分提交 id，并列都保留。¦Return all graded run IDs matching their owner’s highest score, including ties, in id order.¦SELECT r.id FROM run r WHERE r.pts=(SELECT max(s.pts) FROM run s WHERE s.uid=r.uid) ORDER BY r.id;¦最高分按人计算。¦Maxima are per person.¦子查询与外层 uid 相同。¦Match the outer uid.¦让原始分数与最大值比较。¦Compare each original score with that maximum.¦相关子查询为每一条记录指定自己的比较组。相等条件会保留所有并列项，NULL 不会产生真值。¦The correlated subquery selects the comparison group for each run. Equality preserves ties and excludes null scores.
both¦两个分段都有记录¦On both sides¦列出既有低于 5 分又有至少 5 分成绩的不同 uid，升序。¦List distinct uids with both a score below five and a score of at least five, in ascending order.¦SELECT uid FROM run WHERE pts<5 INTERSECT SELECT uid FROM run WHERE pts>=5 ORDER BY uid;¦一行不能同时满足两个分数条件。¦One score cannot meet both tests.¦先生成两组编号。¦Produce two sets of IDs.¦用 INTERSECT 取交集。¦Intersect them.¦集合操作发生在投影后的成员编号上。不同提交分别满足条件也能入选。¦Intersection operates on projected member IDs. Two different runs can therefore satisfy the two conditions.
ungraded¦暂无有效成绩¦No grade on file¦按升序给出没有任何已知成绩的成员 id，包含从未提交者。¦List member IDs with no known grade, including people with no runs, in ascending order.¦SELECT id FROM member EXCEPT SELECT uid FROM run WHERE pts IS NOT NULL ORDER BY id;¦全集是所有成员。¦Begin with every member.¦排除有任一分数的人。¦Remove anyone with a score.¦差集用 EXCEPT。¦Use EXCEPT.¦先从已评分提交提取成员编号，再从全体中移除。零分也算有效成绩。¦Project member IDs from graded submissions and subtract them from the roster. Zero is a valid grade.
represented¦记录过的队伍¦Teams with activity¦按代号升序列出有待评记录或有 10 分记录的队伍，不重复。¦List distinct teams with a pending grade or a perfect ten, sorted by code.¦SELECT team FROM member WHERE id IN (SELECT uid FROM run WHERE pts IS NULL UNION SELECT uid FROM run WHERE pts=10) GROUP BY team ORDER BY team;¦先在提交表筛人。¦Identify members in the run table.¦两种条件可取并集。¦Union the two conditions.¦最后按队伍去重。¦Deduplicate teams last.¦成员级并集仍可能包含同一队的多人。返回队伍前再分组，确保每队只有一行。¦The member union may still contain several people on one team. A final grouping leaves each team once.
sum-best¦队伍最佳分合计¦Total of personal bests¦先求每人最高非空分数，再按队求和。只列出有成绩的队伍代号和总和，代号升序。¦Sum individual best scores per team. Return team code and total for graded teams only, ordered by code.¦WITH b AS (SELECT uid,max(pts) AS best FROM run WHERE pts IS NOT NULL GROUP BY uid) SELECT team,sum(best) FROM b JOIN member ON member.id=b.uid GROUP BY team ORDER BY team;¦需要两层聚合。¦Use two aggregation levels.¦先得到每人一行。¦Reduce to one row per person.¦再连接成员表并按队分组。¦Join the roster and group by team.¦第一层先处理个人多次尝试，第二层只累加个人最佳。相同最高分出现两次也只计一次。¦The first layer collapses repeated attempts. The second adds one best score per member, even when that member tied a personal record.
team-leads¦并列队伍冠军¦Leading teams¦各队所有非空成绩相加，列出总分最高的所有队伍代号，按代号升序。无成绩的队伍不参赛。¦Total known points per team. List all leading team codes alphabetically. Exclude teams without grades.¦WITH t AS (SELECT team,sum(pts) AS s FROM member JOIN run ON member.id=run.uid WHERE pts IS NOT NULL GROUP BY team) SELECT team FROM t WHERE s=(SELECT max(s) FROM t) ORDER BY team;¦先汇总队伍。¦Aggregate teams first.¦求总分表的最大值。¦Find the largest total.¦用相等条件保留并列。¦Keep ties with equality.¦公用表表达式可同时用于查找最大总分和选取获胜队伍。只取排序后的第一行会丢掉并列队伍。¦The CTE serves both the maximum lookup and the final selection. A one-row limit would lose joint winners.
retry¦首末差值¦First to last¦每名有成绩的人输出 uid 与末次已评分分数减首次已评分分数，按 uid 升序。提交 id 表示时间。¦For each graded member return uid and last minus first known score, ordered by uid. Run id is chronological.¦WITH t AS (SELECT uid,min(id) AS f,max(id) AS l FROM run WHERE pts IS NOT NULL GROUP BY uid) SELECT t.uid,b.pts-a.pts FROM t JOIN run a ON a.id=t.f JOIN run b ON b.id=t.l ORDER BY t.uid;¦先找时间端点。¦Find time endpoints first.¦取最早和最晚的提交编号。¦Identify minimum and maximum run IDs.¦两次回连取分数。¦Join twice to recover scores.¦时间顺序由提交编号决定。只有一次有效提交时两次连接命中同一行，差值为零。¦Run IDs determine time order. With one graded attempt both joins hit the same row, giving a delta of zero.
ranks¦不跳号的榜单¦Dense leaderboard¦对每次已评分提交输出 id 和分数降序的稠密排名，并列同名次，不跳号。按 id 升序展示。¦For each graded run show id and dense rank by descending score. Keep ties and leave no gaps. Display by id.¦SELECT id,dense_rank() OVER (ORDER BY pts DESC) FROM run WHERE pts IS NOT NULL ORDER BY id;¦排名和展示顺序不同。¦Rank order differs from display order.¦先排除 NULL。¦Remove nulls first.¦窗口中只按分数排序。¦Order the window only by score.¦把 id 放进窗口排序会拆开同分记录。它只应出现在最终展示顺序里。¦An ID inside the window ordering would break ties. Keep it in the final presentation order alone.
cumulative¦个人累计分¦Running totals¦对每次已评分提交给出 id 和该成员截至本次的累计分数。按提交 id 升序。¦For each graded run show id and that member’s cumulative score through this run. Order by id.¦SELECT id,sum(pts) OVER (PARTITION BY uid ORDER BY id ROWS UNBOUNDED PRECEDING) FROM run WHERE pts IS NOT NULL ORDER BY id;¦每个成员独立累加。¦Restart for each member.¦窗口按 id 前进。¦Advance by run id.¦用从分区起点到当前行的窗口。¦Frame from the partition start through the current row.¦分区防止把别人的成绩加进来。窗口聚合保留每次提交，普通分组聚合会把它们折叠。¦Partitioning prevents another member’s scores leaking into the sum. Window aggregation preserves one output per run where grouping would collapse them.
delta¦和上一次相比¦Change since last time¦对每次已评分提交给出 id 和比本人上次已评分提交多的分数，首次记 0。按 id 升序。¦For each graded run show id and score change since that member’s previous graded run. Use zero for the first. Order by id.¦SELECT id,pts-lag(pts,1,pts) OVER (PARTITION BY uid ORDER BY id) FROM run WHERE pts IS NOT NULL ORDER BY id;¦排除未评分记录后再找前驱。¦Remove pending grades before finding predecessors.¦按成员分区。¦Partition by member.¦lag 缺省时用本行分数。¦Default lag to the current score.¦lag 第三个参数只在前驱不存在时生效。回退到当前值让首项相减为零，同时保留负的变化量。¦The third argument to lag applies only when no predecessor exists. Falling back to the current score yields zero initially while preserving genuine decreases.
`

function expected(key, m, r) {
  const graded = r.filter((x) => x.pts !== null)
  const ids = (rows) => rows.map((x) => x.id)
  const sum = (rows) => rows.reduce((s, x) => s + x.pts, 0)
  const teams = [...new Set(m.map((x) => x.team))].sort()
  const owned = (user, rows = r) => rows.filter((x) => x.uid === user.id)
  const teamOf = (x) => m.find((u) => u.id === x.uid).team
  const points = (x) => x.pts
  const scores = (team) => graded.filter((x) => teamOf(x) === team)
  const withScore = m.filter((u) => owned(u, graded).length)
  const best = (user) => Math.max(...owned(user, graded).map(points))
  const distinct = [...new Set(graded.map(points))].sort((a, b) => b - a)
  const scoredTeams = teams.filter((k) => scores(k).length)
  const prefix = (x) => graded.filter((y) => x.uid === y.uid && y.id <= x.id)
  switch (key) {
    case 'roster':
      return m.map((x) => [x.id, x.name])
    case 'bonus':
      return graded.map((x) => [x.id, x.pts + 2])
    case 'team-list':
      return teams
    case 'red':
      return m.filter((x) => x.team === 'R').map((x) => x.name)
    case 'band':
      return ids(graded.filter((x) => x.pts >= 2 && x.pts <= 8))
    case 'prefix':
      return ids(m.filter((x) => x.name.startsWith('A')))
    case 'top':
      return ids(graded.filter((x) => x.pts === distinct[0])).slice(0, 1)
    case 'page':
      return [...m]
        .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : a.id - b.id))
        .slice(2, 4)
        .map((x) => [x.id, x.name])
    case 'second':
      return distinct.slice(1, 2)
    case 'counts':
      return [[r.length, graded.length]]
    case 'total':
      return [sum(graded)]
    case 'active':
      return [m.filter((x) => owned(x).length).length]
    case 'teams':
      return teams.map((k) => [k, m.filter((x) => x.team === k).length])
    case 'frequent':
      return m.filter((u) => owned(u).length > 1).map((u) => [u.id, owned(u).length])
    case 'best':
      return withScore.map((u) => [u.id, best(u)])
    case 'pending':
      return r.filter((x) => x.pts === null).map((x) => [x.id, x.uid])
    case 'default':
      return r.map((x) => [x.id, x.pts ?? -1])
    case 'buckets':
      return r.map((x) => (x.pts === null ? 'wait' : x.pts >= 5 ? 'pass' : 'retry'))
    case 'owners':
      return r.map((x) => [x.id, m.find((u) => u.id === x.uid).name])
    case 'red-points':
      return [sum(scores('R'))]
    case 'honors':
      return teams.filter((k) => scores(k).some((x) => x.pts >= 8))
    case 'attempts':
      return m.map((u) => [u.id, owned(u).length])
    case 'absent':
      return ids(m.filter((u) => !owned(u).length))
    case 'qualified':
      return m.map((u) => [u.id, owned(u, graded).filter((x) => x.pts >= 5).length])
    case 'above':
      return ids(graded.filter((x) => x.pts * graded.length > sum(graded)))
    case 'clean':
      return ids(m.filter((u) => owned(u).length && owned(u).length === owned(u, graded).length))
    case 'personal':
      return ids(graded.filter((x) => x.pts === best({ id: x.uid })))
    case 'both':
      return ids(withScore.filter((u) => best(u) >= 5 && owned(u, graded).some((x) => x.pts < 5)))
    case 'ungraded':
      return ids(m.filter((u) => !withScore.includes(u)))
    case 'represented':
      return teams.filter((k) => r.some((x) => teamOf(x) === k && (x.pts === null || x.pts === 10)))
    case 'sum-best':
      return scoredTeams.map((k) => [
        k,
        withScore.filter((u) => u.team === k).reduce((acc, u) => acc + best(u), 0),
      ])
    case 'team-leads':
      return scoredTeams.filter((k) => scoredTeams.every((other) => sum(scores(other)) <= sum(scores(k))))
    case 'retry':
      return withScore.map((u) => [u.id, owned(u, graded).at(-1).pts - owned(u, graded)[0].pts])
    case 'ranks':
      return graded.map((x) => [x.id, distinct.indexOf(x.pts) + 1])
    case 'cumulative':
      return graded.map((x) => [x.id, sum(prefix(x))])
    case 'delta':
      return graded.map((x) => [x.id, x.pts - (prefix(x).at(-2)?.pts ?? x.pts)])
    default:
      throw Error(key)
  }
}

export const sqlTasks = tasks
  .trim()
  .split('\n')
  .map((line, i) => {
    const [key, zh, en, z, e, query, h1, g1, h2, g2, h3, g3, a, b, ...rest] = line.split('¦')
    if (!b || rest.length) throw Error(key)
    return {
      id: 'sql-' + key,
      number: Math.floor(i / 3) + 1,
      title: [zh, en],
      statement: [z, e],
      difficulty: levels[Math.floor(i / 9)],
      query,
      inputFormat: [
        'member(id, name, team) 记录成员。run(id, uid, pts) 记录提交，uid 指向成员，pts 为 0 到 10 的整数，未评分为 NULL。',
        'member(id, name, team) holds the roster. run(id, uid, pts) records attempts. uid identifies a member. Scores range from 0 to 10, with NULL for ungraded work.',
      ],
      outputFormat: [
        '每行一条结果，列间用 | 分隔，无表头。没有结果时留空。',
        'Return rows without a header. SQLite separates columns with |. An empty result prints nothing.',
      ],
      constraints: [
        'SQLite 3.26。两表的 id 各自唯一，姓名可重复，表可以为空。',
        'SQLite 3.26. Each table has unique IDs. Names may repeat and tables may be empty.',
      ],
      hints: [
        [h1, h2, h3],
        [g1, g2, g3],
      ],
      explanation: [a, b],
      testCases: fixtures.map(({ members, runs, input }, j) => {
        const rows = expected(key, members, runs)
        return {
          id: 'db-' + (j + 1),
          input,
          expectedOutput: rows
            .map((row) => (Array.isArray(row) ? row.join('|') : String(row)) + '\n')
            .join(''),
        }
      }),
    }
  })

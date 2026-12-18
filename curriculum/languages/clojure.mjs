import { language } from '../language.mjs'
export default language({
  id: 'clojure',
  name: 'Clojure',
  ext: 'clj',
  group: 'functional',
  summary: [
    '用持久化集合、序列和归约逐步变换数据。',
    'Transform data with persistent collections, sequences and reductions.',
  ],
  stub: '0',
  template:
    '(require \'clojure.string)\n\n(defn solve [a]\n  §)\n\n(doseq [line (line-seq (java.io.BufferedReader. *in*))\n        :when (seq (clojure.string/trim line))]\n  (let [a (mapv #(Long/parseLong %) (re-seq #"-?\\d+" line))]\n    (println (solve a))))',
  demo: '§',
  lessons: String.raw`
前缀表达式¦Prefix expressions¦(println («+» 2 (* 3 4)))¦14¦*¦-¦先计算三个四，再加上两个零件。¦Start with three lots of four and add two spare parts.¦括号的第一个位置是要调用的函数。内层结果成为外层的参数，不用再记乘加的优先级。¦The first position in a call names the function. The inner product becomes an argument to the outer call, making precedence explicit.
局部绑定¦Local bindings¦(let [n 8↵      total (* n «3»)]↵  (println total))¦24¦2¦4¦每箱八件，在第二个绑定里复用箱内数量。¦Use the eight items per box from the first binding to compute a total in the second.¦let 的绑定按次序求值，后续表达式可以引用先前的名字。绑定只在这个 let 内有效。¦let evaluates bindings in order. Later entries can refer to earlier names, and the bindings remain local to the let.
集合的真假¦Truth in conditions¦(println (if «[]» "present" "absent"))¦present¦nil¦false¦检查空向量作为条件时会进入哪个分支。¦Find out which branch an empty vector selects.¦仅 nil 与 false 被视为假。若要判断集合是否含有元素，可以对它调用 seq，再用返回值判断。¦Only nil and false are falsy. To test for elements, call seq on a collection and branch on the result.
整数序列¦Integer ranges¦(println (reduce + (range 1 «5»)))¦10¦4¦6¦让序列正好包含 1 到 4，注意停止值不在结果中。¦Produce the integers one through four using an exclusive stopping value.¦range 延迟产生数据，reduce 用加法消费序列。还可以传第三个参数控制步长。¦range produces values lazily and reduce consumes them with addition. A third range argument controls the step.
匿名函数¦Anonymous functions¦(println (mapv #(«*» % 2) [1 2 3]))¦[2 4 6]¦+¦-¦用简写匿名函数把每一项变为两倍，输出仍为向量。¦Use a short anonymous function to double each item and return a vector.¦百分号代表当前参数。mapv 直接构造向量，而 map 会返回惰性序列。¦The percent sign denotes the current argument. mapv constructs a vector immediately, whereas map returns a lazy sequence.
持久化向量¦Persistent vectors¦(let [a [2 3] b (conj a 5)]↵  (println (count «a»)))¦2¦b¦(conj b 7)¦追加元素得到新向量，再检查原向量的长度。¦Append an item to form a new vector and inspect the original length.¦conj 返回新的集合，旧绑定仍指向原值。向量在末尾追加，列表则在头部添加。¦conj returns a new collection and keeps the old value intact. It appends to a vector but prepends to a list.
映射与关键字¦Keywords as functions¦(let [p {:x 3 :y 8}]↵  (println («:y» p)))¦8¦:x¦:z¦直接把字段的关键字放在调用位置。¦Use a field’s keyword in the function position.¦关键字可以查找映射。不存在的键默认得到 nil，也可以传入备用值作为另一个参数。¦A keyword can look itself up in a map. An absent key yields nil unless you supply a fallback argument.
向量解构¦Vector destructuring¦(let [[x & more] [5 7 9]]↵  (println (reduce + «more»)))¦16¦[x]¦[x x]¦把首项和剩余项分开，只求剩余部分的和。¦Separate the first entry and sum only the remaining values.¦& 后面的名字绑定剩余序列。即使长度不固定，也可以一次取得头部和尾部。¦The name after & captures the remaining sequence. One pattern handles inputs of varying lengths.
线程宏¦Thread-last pipelines¦(println (->> [1 2 3 4]↵              (filter «even?»)↵              (map inc)↵              (reduce +)))¦8¦odd?¦pos?¦保留偶数，各增加一，然后求和。¦Keep even values, increment each one and sum the results.¦->> 把每步结果放到下一次调用的最后一个参数位置。这里的中间结果依次是 2、4 和 3、5。¦The thread-last macro places each result in the final argument slot of the next call. The pipeline visits 2 and 4, then 3 and 5.
分组计数¦Counting frequencies¦(println (get («frequencies» [:a :b :a]) :a))¦2¦set¦reverse¦创建从每个元素到它出现次数的映射。¦Build a map from each item to its number of occurrences.¦frequencies 完成一次计数。传入关键字作为查询键，就可以直接取出相应次数。¦frequencies counts occurrences in one pass. A subsequent keyword lookup reads one count.
循环与尾调用¦Loop and recur¦(println (loop [n 4 s 0]↵           (if (zero? n) s↵             (recur (dec n) («+» s n)))))¦10¦-¦*¦在每次循环中减小 n，把还没有累加的当前值放进 s。¦Decrease n at every step and add its current value to s.¦recur 只能位于尾位置。两个新参数都先按旧值求出，再同时作为下一轮绑定。¦recur must be in tail position. Both arguments are computed from the old bindings before the next iteration begins.
原子状态¦Updating an atom¦(let [state (atom 3)]↵  (swap! state «+» 4)↵  (println @state))¦7¦-¦*¦数值保存在 atom 中，用纯函数更新后读取新值。¦Store a number in an atom, update it with a pure function and read the result.¦swap! 接受旧值和额外参数。并发冲突时函数可能重试，因此更新函数里不要夹带打印等副作用。@ 用来解引用。¦swap! applies a function to the old value and extra arguments. Contention may cause retries, so keep the function free of side effects. The @ reads the value.`,
  answers: String.raw`
(reduce + a)
(let [[n p d] a] (- (* n p) d))
(+ (* 60 (a 0)) (a 1))
(let [[n k] a] (quot (+ n k -1) k))
(mod (quot (first a) 10) 10)
(mod (reduce + a) 24)
(second (sort a))
(let [n (first a)] (if (zero? n) 0 (+ 8 (* 3 (dec n)))))
(compare (a 0) (a 1))
(let [n (first a)] (quot (* n (inc n)) 2))
(let [[l r k] a] (- (quot r k) (quot (dec l) k)))
(reduce + (map #(Character/digit ^char % 10) (str (first a))))
(loop [x (a 0) y (a 1)]↵  (if (zero? y) x (recur y (mod x y))))
(let [y (first a) div? #(zero? (mod y %))]↵  (if (or (div? 400) (and (div? 4) (not (div? 100)))) 29 28))
(let [n (first a)]↵  (if (and (> n 1) (not-any? #(zero? (mod n %))↵         (take-while #(<= (* % %) n) (iterate inc 2)))) 1 0))
(- (apply max a) (apply min a))
(.indexOf a (apply max a))
(count (filter (fn [[x y]] (< x y)) (partition 2 1 a)))
(or (last (keep-indexed #(when-not (zero? %2) %1) a)) -1)
(count (filter neg? a))
(reduce + (map * a (cycle [1 -1])))
(- (apply min (reductions + 0 a)))
(second (reduce (fn [[run best] [x y]]↵                  (let [n (if (< x y) (inc run) 1)] [n (max n best)]))↵                [1 1] (partition 2 1 a)))
(count (filter (fn [[x y]] (= x y)) (partition 2 1 a)))
(count (set a))
(apply max (vals (frequencies a)))
(let [f (frequencies a)] (or (first (filter #(= 1 (f %)) a)) -1))
(nth (sort a) (quot (dec (count a)) 2))
(apply min (map (fn [[x y]] (- y x)) (partition 2 1 (sort a))))
(reduce + (take-last 3 (sort a)))
(apply max (map - a (reductions min a)))
(first (sort-by (fn [x] [(Math/abs (long x)) x]) a))
(second (reduce (fn [[f total] x]↵                  [(update f x (fnil inc 0)) (+ total (get f (- x) 0))])↵                [{} 0] a))
(apply max (reductions (fn [s x] (max x (+ s x))) a))
(loop [i 0 j (dec (count a)) best 0]↵  (if (>= i j) best↵    (let [x (a i) y (a j) b (max best (* (- j i) (min x y)))]↵      (if (< x y) (recur (inc i) j b) (recur i (dec j) b)))))
(second (reduce (fn [[prev best] x] [best (max best (+ prev x))]) [0 0] a))`,
})

import { language } from '../language.mjs'

export default language({
  id: 'lisp',
  name: 'Common Lisp',
  ext: 'lisp',
  group: 'functional',
  summary: [
    '用列表、局部绑定和高阶函数搭建程序。',
    'Build programs with lists, local bindings and higher-order functions.',
  ],
  template: String.raw`(defun solve (a)
  §)

(let ((*read-eval* nil))
  (loop for line = (read-line *standard-input* nil)
        while line do
          (let ((nums (with-input-from-string (in line)
                        (loop for x = (read in nil) while x collect x))))
            (when nums (format t "~D~%" (solve nums))))))`,
  stub: String.raw`0`,
  lessons: String.raw`
从内层表达式算起¦Work from the inside out¦(format t "~D~%" («+» 2 (* 3 4)))¦14¦*¦-¦先求三乘四，然后把结果和二相加。表达式的第一项给出操作。¦Compute three times four and add two. The first item in each form names the operator.¦内层得到 12，外层再收到参数 2 和 12。format 中的 ~D 输出十进制整数，~% 换行。¦The inner call produces twelve, so the outer call receives two and twelve. In format, ~D prints a decimal integer and ~% starts a new line.
一次得到商和余数¦Two results from division¦(multiple-value-bind (q r) («floor» -7 3)↵  (format t "~D ~D~%" q r))¦-3 2¦truncate¦ceiling¦取不大于精确商的整数，再求使等式仍成立的余数。¦Choose the greatest integer no larger than the exact quotient. Keep the remainder too.¦floor 返回两个值。−7 等于 −3 乘 3 再加 2。truncate 朝零截断，对这组负数会得到 −2 和 −1。¦floor returns two values. Minus seven equals minus three times three plus two. Truncating towards zero would give minus two and minus one.
零在条件中为真¦Zero is true¦(format t "~A~%" (if «0» "keep" "skip"))¦keep¦nil¦(= 1 2)¦需要选中第一支。找出三个表达式中唯一的真值。¦Select the first branch. Which of the three forms is true?¦在 Common Lisp 中，只有 nil 为假。数字零和空字符串都为真。判断数值为零应当使用 zerop。¦Only nil is false in Common Lisp. Both zero and an empty string count as true. Use zerop when the value itself matters.
循环的两个终点¦Two ways to stop a loop¦(format t "~D~%"↵  (loop for i from 1 «below» 5 sum i))¦10¦to¦upto¦累加 1 到 4，保留 5 作为第一个不取的值。¦Sum the integers from one through four, stopping just before five.¦below 不包含边界，to 与 upto 会把刚好到达的终值算进去。把 5 换成 1，观察空循环的和。¦below excludes the limit. Both to and upto include a reachable endpoint. Replace five with one and examine the sum of an empty iteration.
局部绑定的顺序¦Binding order matters¦(let ((x 2))↵  («let*» ((x 4) (y (+ x 1)))↵    (format t "~D~%" y)))¦5¦let¦progn¦希望 y 使用同一层刚绑定的 x，而不是外面的 2。¦Compute y with the new value of x from this binding group.¦let* 逐项建立绑定，后面的初始化表达式能使用前面的变量。换成 let 时 y 在外层环境求值，结果为 3。¦let* installs bindings one at a time. Later initializers can see earlier bindings. With let, y is evaluated in the outer environment and becomes three.
取出列表余部¦The rest of a list¦(let ((xs '(7 2 4)))↵  (format t "~D~%" (first («rest» xs))))¦2¦reverse¦last¦去掉第一项，再读取新列表的第一项。¦Skip the first element and read the new head.¦rest 返回从第二个节点开始的列表，与原表共享后续节点。这里只读取它们，原表没有变化。¦rest returns the tail starting at the second cons cell. The tail shares structure with the original list. Reading it leaves the input intact.
字符和字符串¦Characters and strings¦(format t "~A~%" (char "CLIMB" «2»))¦I¦1¦3¦从字符串中取第三个字符。¦Select the third character of the string.¦char 使用从零开始的下标，结果是一个字符。需要长度为一的字符串时，可对结果再调用 string。¦char uses zero-based indices and returns a character. Pass the result to string when you need a one-character string.
把函数交给 mapcar¦Pass a function to mapcar¦(let ((ys (mapcar «#'1+» '(2 4 6))))↵  (format t "~D~%" (reduce #'+ ys)))¦15¦#'1-¦#'identity¦每一项先加一，再把三项结果相加。¦Add one to each element, then sum all three results.¦#'1+ 构造函数引用。mapcar 生成 3、5、7 的新列表，reduce 再把它们合成单个数。¦The function designator #'1+ gives mapcar an increment operation. It returns the list three, five, seven, which reduce combines into one value.
查到值还是没有键¦Test key presence¦(let ((h (make-hash-table)))↵  (setf (gethash :tea h) nil)↵  (format t "~A~%" (nth-value «1» (gethash :tea h))))¦T¦0¦2¦键存在但对应值为 nil，需要取 gethash 返回的存在标志。¦The key exists but its value is nil. Select the presence flag returned by gethash.¦第一个返回值是内容，第二个返回值说明是否找到。nth-value 从 0 开始编号，所以这里写 1。¦The first result is the stored value. The second says whether the key was found. nth-value numbers results from zero.
排序保留原表¦Keep the source order¦(let* ((xs (list 8 2 5))↵       (ys (sort (copy-list xs) «#'<»)))↵  (format t "~D ~D~%" (first xs) (first ys)))¦8 2¦#'>¦#'string<¦第一份列表保持首项 8，排序后的列表首项应最小。¦Leave eight first in the source and put the smallest element first in the result.¦sort 可以重排输入结构，先复制再排序。无论排序返回哪一个头节点，都应使用它返回的列表。¦sort can rearrange its input. Sort a copy and use the returned list, whose head may differ from the original head.
局部递归函数¦Local recursion¦(«labels» ((digits (n)↵           (if (< n 10) 1 (1+ (digits (floor n 10))))))↵  (format t "~D~%" (digits 230)))¦3¦flet¦let¦让局部函数在自己的定义中继续调用自己。¦Make a local function visible inside its own definition.¦labels 的局部函数在各函数体里也有绑定。每次整除十让问题缩小，230、23、2 一共经过三层。¦labels makes the local definitions visible within their own bodies. Integer division shrinks the argument from 230 to 23 to 2, giving three calls.
闭包中的计数器¦A counter in a closure¦(let* ((n 4) (tick (lambda () («incf» n))))↵  (funcall tick)↵  (format t "~D~%" (funcall tick)))¦6¦decf¦1+¦同一个闭包被调用两次，每次都要更新捕获的计数器。¦Call the same closure twice and update the captured counter on each call.¦incf 写回绑定的变量。1+ 只产生新值，不修改变量，因此改用它时两次调用都会得到 5。¦incf writes back to the captured binding. The function 1+ only returns a new number. With it, both calls would return five.
`,
  answers: String.raw`
(+ (first a) (second a))
(- (* (first a) (second a)) (third a))
(+ (* 60 (first a)) (second a))
(ceiling (first a) (second a))
(mod (floor (first a) 10) 10)
(mod (reduce #'+ a) 24)
(second (sort (copy-list a) #'<))
(if (zerop (first a)) 0 (+ 8 (* 3 (1- (first a)))))
(signum (- (first a) (second a)))
(let ((n (first a))) (floor (* n (1+ n)) 2))
(destructuring-bind (l r k) a↵  (- (floor r k) (floor (1- l) k)))
(loop for x = (first a) then (floor x 10)↵      while (plusp x) sum (mod x 10))
(gcd (first a) (second a))
(let ((y (first a)))↵  (if (or (zerop (mod y 400))↵          (and (zerop (mod y 4)) (plusp (mod y 100)))) 29 28))
(let ((n (first a)))↵  (if (and (> n 1) (loop for i from 2 to (isqrt n) never (zerop (mod n i)))) 1 0))
(- (reduce #'max a) (reduce #'min a))
(position (reduce #'max a) a)
(loop for x in a for y in (rest a) count (< x y))
(or (position-if-not #'zerop a :from-end t) -1)
(count-if #'minusp a)
(loop for x in a for i from 0 sum (if (evenp i) x (- x)))
(let ((total 0) (low 0))↵  (dolist (x a (- low)) (incf total x) (setf low (min low total))))
(let ((run 1) (best 1))↵  (loop for x in a for y in (rest a) do↵    (setf run (if (< x y) (1+ run) 1) best (max run best)))↵  best)
(loop for x in a for y in (rest a) count (= x y))
(length (remove-duplicates a))
(let ((freq (make-hash-table)))↵  (loop for x in a maximize (incf (gethash x freq 0))))
(or (find-if (lambda (x) (= (count x a) 1)) a) -1)
(nth (floor (1- (length a)) 2) (sort (copy-list a) #'<))
(let ((b (sort (copy-list a) #'<)))↵  (loop for x in b for y in (rest b) minimize (- y x)))
(reduce #'+ (subseq (sort (copy-list a) #'>) 0 3))
(let ((low (first a)) (gain 0))↵  (dolist (x a gain) (setf gain (max gain (- x low)) low (min x low))))
(reduce (lambda (x y) (cond ((= (abs x) (abs y)) (min x y))↵                           ((< (abs x) (abs y)) x) (t y))) a)
(let ((freq (make-hash-table)) (total 0))↵  (dolist (x a total) (incf total (gethash (- x) freq 0)) (incf (gethash x freq 0))))
(let ((tail (first a)) (best (first a)))↵  (dolist (x (rest a) best) (setf tail (max x (+ tail x)) best (max tail best))))
(let* ((v (coerce a 'vector)) (l 0) (r (1- (length v))) (best 0))↵  (loop while (< l r) do↵    (setf best (max best (* (- r l) (min (aref v l) (aref v r)))))↵    (if (< (aref v l) (aref v r)) (incf l) (decf r)))↵  best)
(let ((prev 0) (best 0))↵  (dolist (x a best) (psetf prev best best (max best (+ prev x)))))
`,
})

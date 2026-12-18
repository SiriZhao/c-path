import { language } from '../language.mjs'
export const jsTemplate = String.raw`function solve(a) {
  §
}

for (const line of input.trim().split(/\n/)) {
  if (line.trim()) console.log(solve(line.trim().split(/\s+/).map(Number)))
}`
export const jsAnswers = String.raw`
return a[0] + a[1]
return a[0] * a[1] - a[2]
return a[0] * 60 + a[1]
return Math.ceil(a[0] / a[1])
return Math.floor(a[0] / 10) % 10
return (a[0] + a[1]) % 24
return a[0] + a[1] + a[2] - Math.max(...a) - Math.min(...a)
return a[0] === 0 ? 0 : 8 + 3 * (a[0] - 1)
return Math.sign(a[0] - a[1])
return a[0] * (a[0] + 1) / 2
const [l, r, k] = a↵return Math.floor(r / k) - Math.floor((l - 1) / k)
return [...String(a[0])].reduce((sum, d) => sum + Number(d), 0)
let [x, y] = a↵while (y) [x, y] = [y, x % y]↵return x
const y = a[0]↵return y % 400 === 0 || (y % 4 === 0 && y % 100 !== 0) ? 29 : 28
const n = a[0]↵if (n < 2) return 0↵for (let i = 2; i * i <= n; i++) if (n % i === 0) return 0↵return 1
return Math.max(...a) - Math.min(...a)
return a.indexOf(Math.max(...a))
return a.filter((v, i) => i > 0 && v > a[i - 1]).length
for (let i = a.length - 1; i >= 0; i--) if (a[i]) return i↵return -1
return a.filter(v => v < 0).length
return a.reduce((s, v, i) => s + (i % 2 ? -v : v), 0)
let total = 0, need = 0↵for (const v of a) {↵  total += v↵  need = Math.max(need, -total)↵}↵return need
let best = 1, len = 1↵for (let i = 1; i < a.length; i++) {↵  len = a[i] > a[i - 1] ? len + 1 : 1↵  best = Math.max(best, len)↵}↵return best
return a.filter((v, i) => i > 0 && v === a[i - 1]).length
return new Set(a).size
const counts = new Map()↵for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1)↵return Math.max(...counts.values())
const counts = new Map()↵for (const x of a) counts.set(x, (counts.get(x) ?? 0) + 1)↵return a.find(x => counts.get(x) === 1) ?? -1
return [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) / 2)]
const b = [...a].sort((x, y) => x - y)↵return Math.min(...b.slice(1).map((v, i) => v - b[i]))
return [...a].sort((x, y) => y - x).slice(0, 3).reduce((s, v) => s + v, 0)
let low = a[0], best = 0↵for (const v of a) {↵  best = Math.max(best, v - low)↵  low = Math.min(low, v)↵}↵return best
return [...a].sort((x, y) => Math.abs(x) - Math.abs(y) || x - y)[0]
const seen = new Map()↵let pairs = 0↵for (const x of a) {↵  pairs += seen.get(-x) ?? 0↵  seen.set(x, (seen.get(x) ?? 0) + 1)↵}↵return pairs
let best = a[0], end = best↵for (const x of a.slice(1)) {↵  end = Math.max(x, end + x)↵  best = Math.max(best, end)↵}↵return best
let i = 0, j = a.length - 1, best = 0↵while (i < j) {↵  best = Math.max(best, (j - i) * Math.min(a[i], a[j]))↵  if (a[i] < a[j]) i++↵  else j--↵}↵return best
let prev = 0, best = 0↵for (const x of a) [prev, best] = [best, Math.max(best, prev + x)]↵return best`
export default language({
  id: 'javascript',
  name: 'JavaScript',
  ext: 'js',
  group: 'web',
  stub: 'return 0',
  template: jsTemplate,
  answers: jsAnswers,
  summary: [
    '从类型转换到闭包，掌握数组与对象的常用写法。',
    'Explore coercion, closures and the everyday tools for arrays and objects.',
  ],
  lessons: String.raw`
文本变成数值¦Strings to numbers¦const raw = "12"↵console.log(«Number(raw)» + 3)¦15¦raw¦String(raw)¦工作台用 input 提供输入文本。先用一个短字符串试试加号的两种行为。¦The editor supplies the input string as input. Try the two roles of + with a short string first.¦有一边是字符串时这里会拼接出 123。Number 让两边都成为数值。把 raw 改为 "12x"，观察转换失败时的 NaN。¦Adding to the string would produce 123 by concatenation. Number turns both operands into numbers. Try "12x" to see how NaN signals a failed conversion.
余数的符号¦The sign of a remainder¦const x = -2↵console.log((x % 5 «+» 5) % 5)¦3¦-¦*¦把负下标折回 0 到 4 之间。先观察 x % 5 的符号。¦Wrap a negative index into the range 0 through 4. Check the sign of x % 5 first.¦余数跟随被除数的符号。先加一次模长，再取一次余数，就能同时处理 −2 和 2。去掉最后一次取余看看正数会怎样。¦A remainder takes its sign from the dividend. Add one period and reduce again to handle both −2 and 2. Drop the last remainder and test a positive value.
零也是有效分数¦Zero is a score¦const score = 0↵console.log(score «??» 10)¦0¦||¦+¦只在值缺失时使用默认分数，保留 0。¦Supply a default only for a missing score. Keep zero intact.¦?? 只为 null 和 undefined 取右值。|| 还会把空串、false 和 0 当作使用默认值的条件。把分数换成 null 比较。¦The nullish operator uses its right operand only for null or undefined. Logical OR also replaces false, zero and empty strings. Try null in place of zero.
遍历值¦Iterating over values¦let sum = 0↵for (const n «of» [3, 5]) sum += n↵console.log(sum)¦8¦in¦=¦循环需要取到元素本身。属性名和元素是两回事。¦The loop needs the elements themselves. Property names are a different thing.¦for…of 从数组迭代器取数。for…in 取到字符串键 "0" 和 "1"，加法又会变成拼接。需要位置和值时用 entries()。¦for…of pulls numbers from the array iterator. With for…in, the keys "0" and "1" turn addition into concatenation. Use entries() when you need both.
闭包保存什么¦What closures capture¦let rate = 2↵const fee = x => x * rate↵rate = «3»↵console.log(fee(4))¦12¦2¦4¦函数定义后外层变量发生变化。调用时会读哪个值？¦The outer variable changes after the function is created. Which value does the call read?¦函数捕获的是变量绑定，调用时才读取 rate。若想锁定旧费率，可以先用另一个 const 保存数值，让箭头函数使用它。¦The closure captures a binding and reads rate at call time. To keep the original rate, copy the number into a separate constant and close over that.
复制外层数组¦Copy the outer array¦const a = [2, 4]↵const b = «[...a]»↵b.pop()↵console.log(a.length)¦2¦a¦(a)¦从 b 删除一项时，原数组长度要保持不变。¦Removing an item from b should preserve the length of the original array.¦展开语法创建新数组，pop 只改变新数组的长度。若元素是对象，两个数组里的对应元素仍引用同一对象。试着把第一项改成对象。¦Spread builds a fresh array, so pop affects only that array. Objects inside it are still shared. Replace the first number with an object to explore that boundary.
字符和码元¦Characters and code units¦const s = "A🌱"↵console.log(«[...s]».length)¦2¦s¦s.split("")¦种子符号在 UTF-16 中占两个码元。这里要数 Unicode 码点。¦The seedling takes two UTF-16 code units. Count Unicode code points here.¦字符串迭代器按码点前进，而 length 直接统计码元。组合重音还会让一个可见字符包含多个码点，不能把两种计数混用。¦String iteration advances by code point. The length property counts code units. Combining accents can put multiple code points in a single visible character, too.
累加器的起点¦Seeding reduce¦const a = [2, 3, 4]↵console.log(a.reduce((v, n) => v * n, «1»))¦24¦0¦2¦计算连乘，初始值应当不改变第一个因子。¦Multiply all factors. The initial value should leave the first factor unchanged.¦1 是乘法单位元，依次得到 2、6、24。初值还决定空数组返回什么。去掉初值再试空数组，会触发异常。¦One is the multiplicative identity. The accumulator visits 2, 6 and 24. The seed also defines the empty result. Try reducing an empty array without one.
对象键的身份¦Object keys and identity¦const k = {id: 1}↵const m = new Map([[k, 7]])↵console.log(m.get(«k») ?? 0)¦7¦{id: 1}¦1¦用一个对象当键后，需要拿什么去查找它？¦Once an object is used as a key, what must you pass to retrieve its value?¦两个内容相同的对象也有不同身份。Map 找到的是原对象。若按编号查找更符合业务，可以插入时就用 k.id 作为键。¦Two objects with identical fields still have different identities. Map recognizes the original object. For lookup by ID, store k.id as the key from the start.
数值排序¦Sorting numbers¦const a = [20, 3, 11]↵console.log(a.sort((x, y) => «x - y»)[0])¦3¦y - x¦0¦比较器返回负值时，x 会排在 y 前面。¦A negative comparator result places x before y.¦默认排序会先转成字符串，11 排在 3 前面。用差值比较可得到数值顺序，sort 会修改原数组，需要保留原顺序时先复制。¦Default sorting compares strings, putting 11 ahead of 3. Subtraction gives numeric order. Since sort mutates its receiver, copy first if the original order matters.
解构默认值¦Destructuring defaults¦const {n = 8} = {n: «undefined»}↵console.log(n)¦8¦null¦0¦区分缺省值和显式传入的空值。¦Distinguish a missing value from an explicit null.¦只有取到 undefined 才会启用解构默认值。删除整个 n 属性也有相同效果。若还需处理 null，可以在读取后使用 ??。¦A destructuring default runs only on undefined. Removing the property has the same effect. Use ?? after the read if null also needs a fallback.
循环里的绑定¦One binding per iteration¦const f = []↵for («let» i = 0; i < 3; i++) f.push(() => i)↵console.log(f[1]())¦1¦var¦const¦三个函数在循环结束后才执行。想让每个函数记住自己的轮次。¦All calls happen after the loop. Each function should remember its own iteration.¦for 中的 let 每轮产生独立绑定。改成 var 时，三个闭包共享一个计数器，循环结束后都是 3。const 则不能做自增。¦A let loop gives each iteration its own binding. With var all closures share the final counter value, 3. A const counter cannot be incremented.`,
})

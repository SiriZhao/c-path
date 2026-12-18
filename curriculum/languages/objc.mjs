import { language } from '../language.mjs'
export default language({
  id: 'objc',
  name: 'Objective-C',
  ext: 'm',
  group: 'web',
  summary: [
    '通过 Foundation 的消息发送、对象集合和选择子学习 Objective-C。',
    'Explore Objective-C messages, object collections and selectors with Foundation.',
  ],
  stub: 'return 0;',
  template:
    '#import <Foundation/Foundation.h>\n#include <stdio.h>\n#include <stdlib.h>\n\nstatic int at(NSArray *a, NSUInteger i) {\n    return [[a objectAtIndex:i] intValue];\n}\n\nint solve(NSArray *a) {\n    §\n}\n\nint main(void) {\n    @autoreleasepool {\n        char line[16384];\n        while (fgets(line, sizeof line, stdin)) {\n            NSMutableArray *a = [NSMutableArray array];\n            char *p = line, *end;\n            while (*p) {\n                long x = strtol(p, &end, 10);\n                if (p == end) break;\n                [a addObject:[NSNumber numberWithLong:x]];\n                p = end;\n            }\n            if ([a count]) printf("%d\\n", solve(a));\n        }\n    }\n    return 0;\n}',
  demo: '#import <Foundation/Foundation.h>\n#include <stdio.h>\n\nint main(void) {\n    @autoreleasepool {\n        §\n    }\n    return 0;\n}',
  lessons: String.raw`
给对象发消息¦Sending a message¦NSString *s = @"Trail";↵printf("%lu\n", (unsigned long)[s «length»]);¦5¦intValue¦boolValue¦给字符串对象发送消息，读取这个英文单词的长度。¦Send a message to a string object and read the length of this English word.¦方括号内先写接收者，再写消息名。NSString 的长度按 UTF-16 编码单元计算，可能与可见字符数不同。¦The receiver comes first in the brackets. NSString length counts UTF-16 code units, which may differ from the number of visible characters.
数字装箱¦Boxing a number¦NSNumber *n = [NSNumber numberWithInt:17];↵printf("%d\n", [n «intValue»] / 5);¦3¦boolValue¦stringValue¦把对象保存的数量取成 int，再做整数除法。¦Read an int from a number object before performing integer division.¦NSNumber 把标量包装成能装入对象集合的值。intValue 把它还原为整数，boolValue 只表示真假。¦NSNumber wraps a scalar for use in object collections. intValue retrieves an integer and boolValue reports truth instead.
比较字符串内容¦Comparing string contents¦NSString *a = @"Go";↵printf("%d\n", [a «isEqualToString»:@"Go"] ? 1 : 0);¦1¦compare¦caseInsensitiveCompare¦让两个内容相同的字符串得到标记 1。¦Return a one for two strings with the same contents.¦isEqualToString 返回布尔值。compare 在两者相同时返回表示相等的 0，不能把它直接当作相等条件。¦isEqualToString returns a boolean. compare reports equality with zero, so its result cannot be used directly as an equality test.
快速枚举¦Fast enumeration¦NSArray *a = @[@2, @5, @8];↵int total = 0;↵for (NSNumber *x «in» a) total += [x intValue];↵printf("%d\n", total);¦15¦of¦:¦逐个读取数组内的数字对象并累加。¦Visit each number object in the array and add its integer value.¦快速枚举不需要手动维护下标。遍历过程中改变集合结构会使枚举失效。¦Fast enumeration avoids manually updating an index. Structural changes to the collection during enumeration invalidate it.
带参数的消息¦Messages with arguments¦NSString *s = @"abcdef";↵NSString *t = [s «substringFromIndex»:2];↵printf("%s\n", [t UTF8String]);¦cdef¦substringToIndex¦stringByAppendingString¦从下标 2 开始保留字符串后半段。¦Keep the suffix that begins at index two.¦冒号也是选择子的一部分。FromIndex 包含起始位置，ToIndex 则返回终点之前的前缀。¦A colon is part of the selector. FromIndex includes the starting position and ToIndex returns the prefix before its endpoint.
数组访问¦Reading an array¦NSArray *a = @[@"red", @"blue", @"gold"];↵NSString *s = [a objectAtIndex:«1»];↵printf("%s\n", [s UTF8String]);¦blue¦0¦2¦从有序集合中取出第二个颜色名。¦Read the second color name from an ordered collection.¦下标从 0 开始。索引超出 count 的范围会抛出异常，已知长度时可以先验证下标。¦Indices begin at zero. An index outside the array raises an exception, so check it against count when the size varies.
可变数组¦Mutable arrays¦NSMutableArray *a = [NSMutableArray arrayWithObject:@3];↵[a «addObject»:@8];↵printf("%lu\n", (unsigned long)[a count]);¦2¦removeObject¦containsObject¦保留原元素并把新的数字对象追加到末尾。¦Keep the existing item and append one more number object.¦NSMutableArray 允许就地增删。普通 NSArray 只提供只读集合接口。集合存储对象，因此数字需要装箱。¦NSMutableArray allows insertion and removal in place. NSArray offers a read-only interface. Numbers need boxing because these collections store objects.
字典与缺失键¦Dictionary lookup¦NSDictionary *d = @{@"east": @3, @"west": @7};↵NSNumber *v = [d objectForKey:«@"west"»];↵printf("%d\n", [v intValue]);¦7¦@"east"¦@"north"¦按字符串键取出西侧站点的计数。¦Look up the western station by its string key.¦查不到键时 objectForKey 返回 nil。向 nil 发送 intValue 会得到零，所以区分键缺失与实际零值时要先检查对象。¦A missing key returns nil. Sending intValue to nil gives zero here. Check the object first when a missing entry and a real zero have different meanings.
集合去重¦Set membership¦NSArray *a = @[@2, @2, @5];↵NSSet *s = [NSSet «setWithArray»:a];↵printf("%lu\n", (unsigned long)[s count]);¦2¦setWithObject¦setWithSet¦从数组构建一个集合，统计不同值的数量。¦Build a set from an array to count distinct values.¦setWithArray 将数组中的每一项加入集合。setWithObject 则把整个数组作为单个对象加入。¦setWithArray inserts individual array elements. setWithObject would insert the entire array as a single object.
可变副本¦Mutable copies¦NSArray *a = @[@1, @2];↵NSMutableArray *b = [a «mutableCopy»];↵[b removeLastObject];↵printf("%lu\n", (unsigned long)[a count]);¦2¦copy¦self¦在副本上删除末项，原数组仍保留两项。¦Remove the last item from a writable copy while retaining both items in the original.¦mutableCopy 创建独立的可变容器，元素对象仍可能共享。非 ARC 项目中还要按所有权规则释放这份副本。¦mutableCopy provides a separate mutable container whose element objects may still be shared. In non-ARC projects the caller owns this copy.
选择子与排序¦Sorting by selector¦NSArray *a = @[@9, @2, @5];↵NSArray *b = [a sortedArrayUsingSelector:@selector(«compare:»)];↵printf("%d\n", [[b objectAtIndex:0] intValue]);¦2¦intValue¦length¦为数组中的数字选择一个比较方法，排序后读取首项。¦Choose a comparison method for the number objects and read the first item after sorting.¦@selector 引用消息名，冒号表示一个参数。compare: 对 NSNumber 做数值比较，排序生成新数组。¦A selector names a message. The colon indicates one argument. NSNumber compares numerically with compare: and sorting creates another array.
动态能力检查¦Checking available messages¦id value = @"Trail";↵SEL action = @selector(«uppercaseString»);↵printf("%d\n", [value respondsToSelector:action] ? 1 : 0);¦1¦removeLastObject¦addObject:¦对象静态类型为 id，在运行时确认它能否响应转大写的消息。¦The variable is typed as id. Check at runtime whether it supports the uppercase conversion message.¦respondsToSelector: 只检查能力，不会执行转换。即使两个对象都用 id 保存，它们能响应的消息也可能不同。¦respondsToSelector: tests a capability without performing the conversion. Different objects stored as id can respond to different messages.`,
  answers: String.raw`
return at(a,0) + at(a,1);
return at(a,0) * at(a,1) - at(a,2);
return 60 * at(a,0) + at(a,1);
return (at(a,0) + at(a,1) - 1) / at(a,1);
return at(a,0) / 10 % 10;
return (at(a,0) + at(a,1)) % 24;
return at([a sortedArrayUsingSelector:@selector(compare:)],1);
int n = at(a,0);↵return n ? 8 + 3*(n-1) : 0;
int x = at(a,0), y = at(a,1);↵return (x > y) - (x < y);
int n = at(a,0);↵return n*(n+1)/2;
return at(a,1)/at(a,2) - (at(a,0)-1)/at(a,2);
int sum = 0;↵for (int x = at(a,0); x; x/=10) sum += x%10;↵return sum;
int x = at(a,0), y = at(a,1);↵while (y) { int r = x%y; x = y; y = r; }↵return x;
int y = at(a,0);↵return y%400 == 0 || (y%4 == 0 && y%100 != 0) ? 29 : 28;
int n = at(a,0);↵for (int i=2; i*i<=n; i++) if (n%i == 0) return 0;↵return n >= 2;
int lo = at(a,0), hi = lo;↵for (NSNumber *v in a) { int x = [v intValue]; lo = MIN(lo,x); hi = MAX(hi,x); }↵return hi-lo;
int best=0;↵for (int i=1; i<[a count]; i++) if (at(a,i)>at(a,best)) best=i;↵return best;
int count=0;↵for (int i=1; i<[a count]; i++) count += at(a,i)>at(a,i-1);↵return count;
for (int i=(int)[a count]-1; i>=0; i--) if (at(a,i)) return i;↵return -1;
int count=0;↵for (NSNumber *x in a) count += [x intValue]<0;↵return count;
int s=0, sign=1;↵for (NSNumber *x in a) { s += sign*[x intValue]; sign = -sign; }↵return s;
int sum=0, need=0;↵for (NSNumber *x in a) { sum += [x intValue]; need = MAX(need,-sum); }↵return need;
int run=1, best=1;↵for (int i=1; i<[a count]; i++) {↵    run = at(a,i)>at(a,i-1) ? run+1 : 1;↵    best = MAX(best,run);↵}↵return best;
int count=0;↵for (int i=1; i<[a count]; i++) count += at(a,i)==at(a,i-1);↵return count;
return (int)[[NSSet setWithArray:a] count];
NSCountedSet *f = [NSCountedSet setWithArray:a];↵int best = 0;↵for (NSNumber *x in a) best = MAX(best,(int)[f countForObject:x]);↵return best;
NSCountedSet *f = [NSCountedSet setWithArray:a];↵for (NSNumber *x in a) if ([f countForObject:x]==1) return [x intValue];↵return -1;
NSArray *b = [a sortedArrayUsingSelector:@selector(compare:)];↵return at(b,([b count]-1)/2);
NSArray *b = [a sortedArrayUsingSelector:@selector(compare:)];↵int gap = at(b,1)-at(b,0);↵for (int i=2; i<[b count]; i++) gap = MIN(gap,at(b,i)-at(b,i-1));↵return gap;
NSArray *b = [a sortedArrayUsingSelector:@selector(compare:)];↵int n = (int)[b count];↵return at(b,n-1)+at(b,n-2)+at(b,n-3);
int low=at(a,0), best=0;↵for (NSNumber *v in a) { int x=[v intValue]; best=MAX(best,x-low); low=MIN(low,x); }↵return best;
int best=at(a,0);↵for (NSNumber *v in a) {↵    int x = [v intValue];↵    if (abs(x)<abs(best) || (abs(x)==abs(best) && x<best)) best=x;↵}↵return best;
NSCountedSet *f = [NSCountedSet set];↵int pairs=0;↵for (NSNumber *x in a) {↵    pairs += [f countForObject:@(-[x intValue])];↵    [f addObject:x];↵}↵return pairs;
int tail=at(a,0), best=tail;↵for (int i=1; i<[a count]; i++) {↵    int x=at(a,i); tail=MAX(x,tail+x); best=MAX(best,tail);↵}↵return best;
int i=0, j=(int)[a count]-1, best=0;↵while (i<j) {↵    int x=at(a,i), y=at(a,j);↵    best=MAX(best,(j-i)*MIN(x,y));↵    if (x<y) i++; else j--;↵}↵return best;
int prev=0, best=0;↵for (NSNumber *v in a) {↵    int next=MAX(best,prev+[v intValue]);↵    prev=best; best=next;↵}↵return best;`,
})

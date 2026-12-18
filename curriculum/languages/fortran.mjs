import { language } from '../language.mjs'
export default language({
  id: 'fortran',
  name: 'Fortran',
  ext: 'f90',
  group: 'data',
  summary: [
    '通过数组切片、内在函数和数值循环练习科学计算。',
    'Work with array sections, intrinsic functions and numerical loops.',
  ],
  stub: 'value = 0',
  template:
    "program main\n  implicit none\n  character(len=16384) :: line\n  character(len=2), parameter :: spaces = ' ' // achar(9)\n  integer :: items(1000), n, i, j, status\n  ! input\n  do\n    read(*,'(A)',iostat=status) line\n    if (status /= 0) exit\n    i = 1\n    n = 0\n    do while (i <= len_trim(line))\n      j = verify(line(i:), spaces)\n      if (j == 0) exit\n      i = i + j - 1\n      j = scan(line(i:), spaces)\n      if (j == 0) j = len(line) - i + 2\n      if (n >= size(items)) stop\n      n = n + 1\n      read(line(i:i+j-2),*) items(n)\n      i = i + j\n    end do\n    if (n > 0) print '(I0)', solve(items(:n))\n  end do\ncontains\n  integer function solve(a) result(value)\n    integer, intent(in) :: a(:)\n    §\n  end function\nend program",
  demo: 'program example\n  implicit none\n  §\nend program',
  lessons: String.raw`
显式类型¦Explicit types¦integer :: n↵n = 4↵print '(I0)', n «+» 3¦7¦-¦*¦声明一个整数，给它增加三个单位后输出。¦Declare an integer and print it after adding three units.¦implicit none 要求显式声明变量，可以及时发现名字拼错。I0 使用足够容纳结果的最小整数输出宽度。¦implicit none requires declarations and helps catch misspelled names. I0 uses the minimum field width that fits the integer.
除法前转换¦Convert before dividing¦integer :: a = 5↵print '(F3.1)', «real(a)» / 2¦2.5¦real(a / 2)¦real(4)¦先把整数操作数转换成实数，显示一位小数。¦Convert an integer operand to real and display one decimal place.¦real 在除法发生前转换操作数。两边都用整数时会先做整除，之后再转为实数也无法恢复小数部分。¦real converts the operand before division. Two integers would divide first, losing the fraction even if converted to real afterward.
逻辑选择¦Logical selection¦integer :: n = 8↵print '(I0)', merge(1, 0, mod(n,2) «==» 0)¦1¦/=¦>¦将偶数判断转为整数标记 1 或 0。¦Convert an evenness test into an integer flag of one or zero.¦merge 的第三个参数是逻辑掩码。为真时选择第一个值，为假时选择第二个值。¦The third argument to merge is a logical mask. True selects the first value and false selects the second.
带步长的循环¦A strided loop¦integer :: i, s↵s = 0↵do i = 2, 8, «2»↵  s = s + i↵end do↵print '(I0)', s¦20¦1¦3¦从 2 到 8 累加偶数，循环需要包含终点。¦Add even values from two through eight and include the endpoint.¦do 的第三个控制量是步长，默认值为 1。本例依次访问 2、4、6、8。¦The third loop control is the increment, which defaults to one. This loop visits 2, 4, 6 and 8.
内在函数¦Intrinsic functions¦integer :: a(4) = [2, 7, 1, 4]↵print '(I0)', «maxval»(a)¦7¦minval¦sum¦不写循环，直接求数组中的最大值。¦Find the largest array entry without writing an explicit loop.¦maxval 返回最大值，maxloc 给出最大值所在位置。重复最大值时要区分只关心数值还是需要下标。¦maxval returns a value while maxloc reports a position. With tied maxima, decide whether the value or an index is required.
数组的下界¦Array lower bounds¦integer :: a(0:2) = [4, 8, 12]↵print '(I0)', a(«1»)¦8¦0¦2¦数组下界被显式设为 0，读取第二个元素。¦The declared lower bound is zero. Read the second element.¦Fortran 默认下界是 1，也能在声明里指定。lbound 和 ubound 可以检查实际下界与上界。¦Fortran defaults to one as the lower bound but allows an explicit bound. Inspect it with lbound and ubound.
带步长的切片¦Strided sections¦integer :: a(5) = [3, 9, 5, 2, 7]↵print '(I0)', sum(a(1:5:«2»))¦15¦1¦3¦只选中第 1、3、5 个元素。¦Select the first, third and fifth entries.¦数组节用起点、终点、步长描述。sum 只处理选中的三个元素，原数组保持不变。¦An array section specifies a start, end and stride. sum visits just the three selected elements and leaves the array untouched.
掩码求和¦Masked reduction¦integer :: x(4) = [-2, 3, 4, -1]↵print '(I0)', sum(x, mask=x «>» 0)¦7¦<¦==¦在不复制筛选结果的情况下统计正值总量。¦Total only the positive entries using a reduction mask.¦逻辑数组与输入形状一致。sum 按掩码选择元素，若要统计元素个数可改用 count。¦The logical mask has the shape of the input. sum adds the selected elements. count would count matches instead.
矩阵重排¦Reshaping a matrix¦integer :: m(2,3)↵m = reshape([1,2,3,4,5,6], [2,3])↵print '(I0)', m(«2,2»)¦4¦1,2¦2,3¦把六个整数按列填入矩阵，读取第二行第二列。¦Fill a matrix by columns and read row two, column two.¦第一个下标变化最快。因此前两个值先占满第一列，第二列保存 3 和 4。¦The first subscript varies fastest. The first two values fill column one and the second column holds three and four.
点积¦Dot products¦integer :: x(3) = [1, 2, 3], y(3) = [4, 5, 6]↵print '(I0)', «dot_product»(x,y)¦32¦sum¦matmul¦两个同长度向量对应项相乘后求和。¦Multiply corresponding entries of two equal-length vectors and add the products.¦对实数或整数向量，点积等价于 sum(x*y)。矩阵乘法的形状要求不同。¦For real or integer vectors the dot product equals sum(x*y). Matrix multiplication has different shape requirements.
按维度归约¦Reduction dimensions¦integer :: m(2,3), s(2)↵m = reshape([1,2,3,4,5,6], [2,3])↵s = sum(m, dim=«2»)↵print '(I0)', s(1)¦9¦1¦3¦对每一行单独求和，输出第一行的结果。¦Sum each row independently and print the first row total.¦沿第二维求和消去列维度，保留两个行结果。第一行由 1、3、5 组成。¦Reducing the second dimension removes columns and leaves two row totals. Row one contains one, three and five.
动态数组¦Allocatable arrays¦integer, allocatable :: a(:)↵allocate(a(«4»))↵a = 3↵print '(I0)', sum(a)↵deallocate(a)¦12¦3¦5¦运行时决定数组长度，让每个元素为 3，最后求和。¦Choose the size at runtime, fill every slot with three and sum the array.¦allocate 建立指定大小的数组，标量赋值作用于所有元素。deallocate 显式释放分配的存储。¦allocate creates the requested shape. Scalar assignment fills every element and deallocate explicitly releases the storage.`,
  answers: String.raw`
value = sum(a)
value = a(1)*a(2) - a(3)
value = a(1)*60 + a(2)
value = (a(1)+a(2)-1)/a(2)
value = mod(a(1)/10,10)
value = mod(sum(a),24)
value = sum(a) - minval(a) - maxval(a)
value = merge(0,8+3*(a(1)-1),a(1)==0)
value = merge(1,0,a(1)>a(2)) - merge(1,0,a(1)<a(2))
value = a(1)*(a(1)+1)/2
value = a(2)/a(3) - (a(1)-1)/a(3)
integer :: x↵x = a(1)↵value = 0↵do while (x>0)↵  value = value + mod(x,10)↵  x = x/10↵end do
integer :: x,y,r↵x = a(1); y = a(2)↵do while (y/=0)↵  r = mod(x,y); x = y; y = r↵end do↵value = x
integer :: y↵y = a(1)↵value = merge(29,28,mod(y,400)==0 .or. (mod(y,4)==0 .and. mod(y,100)/=0))
integer :: d↵value = merge(1,0,a(1)>1)↵do d = 2,int(sqrt(real(a(1))))↵  if (mod(a(1),d)==0) value = 0↵end do
value = maxval(a)-minval(a)
value = maxloc(a,dim=1)-1
value = count(a(2:) > a(:size(a)-1))
integer :: k↵value = -1↵do k = 1,size(a)↵  if (a(k)/=0) value = k-1↵end do
value = count(a < 0)
value = sum(a(1::2)) - sum(a(2::2))
integer :: s,k↵s=0; value=0↵do k=1,size(a)↵  s=s+a(k); value=max(value,-s)↵end do
integer :: run,k↵run=1; value=1↵do k=2,size(a)↵  run=merge(run+1,1,a(k)>a(k-1))↵  value=max(value,run)↵end do
value = count(a(2:) == a(:size(a)-1))
integer :: k↵value=0↵do k=1,size(a)↵  if (.not. any(a(:k-1)==a(k))) value=value+1↵end do
integer :: k↵value=0↵do k=1,size(a)↵  value=max(value,count(a==a(k)))↵end do
integer :: k↵value=-1↵do k=1,size(a)↵  if (count(a==a(k))==1) then↵    value=a(k)↵    exit↵  end if↵end do
integer :: k,r↵r=(size(a)+1)/2↵do k=1,size(a)↵  if (count(a<a(k))<r .and. count(a<=a(k))>=r) then↵    value=a(k)↵    exit↵  end if↵end do
integer :: k↵value=huge(1)↵do k=2,size(a)↵  value=min(value,minval(abs(a(:k-1)-a(k))))↵end do
integer :: k,idx↵logical :: used(size(a))↵used=.false.; value=0↵do k=1,3↵  idx=maxloc(a,dim=1,mask=.not.used)↵  value=value+a(idx); used(idx)=.true.↵end do
integer :: k,low↵value=0; low=a(1)↵do k=1,size(a)↵  value=max(value,a(k)-low); low=min(low,a(k))↵end do
value = minval(a,mask=abs(a)==minval(abs(a)))
integer :: k,f(-1000:1000)↵f=0; value=0↵do k=1,size(a)↵  value=value+f(-a(k)); f(a(k))=f(a(k))+1↵end do
integer :: k,tail↵tail=a(1); value=tail↵do k=2,size(a)↵  tail=max(a(k),tail+a(k)); value=max(value,tail)↵end do
integer :: l,r↵l=1; r=size(a); value=0↵do while (l<r)↵  value=max(value,(r-l)*min(a(l),a(r)))↵  if (a(l)<a(r)) then↵    l=l+1↵  else↵    r=r-1↵  end if↵end do
integer :: k,prev,candidate↵prev=0; value=0↵do k=1,size(a)↵  candidate=max(value,prev+a(k)); prev=value; value=candidate↵end do`,
})

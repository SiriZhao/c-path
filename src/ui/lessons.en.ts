export const englishLessons = [
  {
    name: 'Say hello from main',
    intro:
      'A C program starts running your code at main. Follow the statements in order. Braces enclose the function body and a semicolon ends each of these statements.',
    learn:
      'Including stdio.h gives the compiler a declaration for printf. The quotation marks mark the ends of the text and \\n starts a new line. Remove the first \\n and predict what will happen. Returning zero signals success. The last two exercises include input code for you. Focus on output for now and explore scanf in the next chapter.',
  },
  {
    name: 'Read a number into a variable',
    intro:
      'Use int for whole numbers. The example initializes price to zero, then asks scanf to read a decimal integer with %d. The expression &price gives scanf the address where it should store the result. The program exits early if the conversion fails.',
    learn:
      'Predict the total for two items, replace the multiplier and run again. The multiplication happens before printf formats the result with %d. Integer division truncates toward zero, so 7 / 2 gives 3. Try 7 / 2.0 with %.1f for a fractional result.',
  },
  {
    name: 'Choose a branch',
    intro:
      'An if tests an expression. A nonzero result takes the first branch and zero takes the else branch. Compare with == and assign with =. Combine conditions with && when both must hold or || when either will do.',
    learn:
      'Run with 0, 1, 5 and 6. Boundary values reveal the difference between > and >=. For several distinct integer cases, try a switch. Use break to keep one case from running into the next.',
  },
  {
    name: 'Follow a loop by hand',
    intro:
      'A for loop initializes once, checks the condition, executes the body and applies the update. It then checks the condition again. This loop adds the values of i from 1 through 4.',
    learn:
      'Replace <= with < and predict which iteration disappears. When the number of iterations is unknown, a while loop may express your intention better. Inside nested loops, break exits only the innermost enclosing loop or switch.',
  },
  {
    name: 'Follow a function call',
    intro:
      'A function gives an operation a name. Each call has its own parameter n, copied from the argument. Changing this local integer leaves the caller’s variable intact. A return statement sends a result back to the caller.',
    learn:
      'Trace total(3) down to total(0). The return values climb from 0 to 1, 3 and 6, while n in main stays 3. Identify the base case and the step that moves toward it. Use small nonnegative values here because each recursive call can take more stack space.',
  },
  {
    name: 'Read a digit as a character',
    intro:
      'Use single quotes for character constants and double quotes for strings. getchar returns int so it can represent both a byte and the end-of-input marker EOF. Check that the byte is a digit before converting it.',
    learn:
      "Decimal digits have consecutive character codes. Subtracting '0' from '8' gives the integer 8. Try 9 and A and compare the results. This program reads one byte at a time. A character in UTF-8 may occupy several bytes.",
  },
  {
    name: 'Stay inside an array',
    intro:
      'An array stores consecutive elements of one type. Four elements occupy positions 0 through 3. In the loop i identifies a position and a[i] reads the value at that position.',
    learn:
      'After the last valid element the loop must stop. A test of i <= 4 would read beyond the array and cause undefined behavior, even if a run appeared to work. Start i at 1 and determine which value drops out.',
  },
  {
    name: 'Walk a table row by row',
    intro:
      'The declaration int a[2][3] creates two rows of three integers. The first subscript chooses a row and the second chooses a column. Start a fresh total for each row.',
    learn:
      'The two rows give 6 and 15. Move the declaration of sum above the outer loop and watch the second result change. To search the same table, compare at the point where you visit each entry and save its row and column.',
  },
  {
    name: 'Find the end of a string',
    intro:
      'A C string ends at a zero byte. The three letters in this example need a fourth slot for the terminator. strlen counts the bytes before that terminator.',
    learn:
      "Replace word[1] with '\\0' and run the program again. To read a line containing spaces use fgets with the buffer capacity. A newline may be retained when it fits.",
  },
  {
    name: 'Reach a value by its address',
    intro:
      'The & operator takes an address. The declaration int *p gives p the type pointer to int. Once p holds &a[0], the expression *p refers to the first element itself. A write through that pointer changes the array.',
    learn:
      'Incrementing a pointer advances by one element of its target type. Dereference only valid elements. For sizes known at runtime, check the allocation size before calling malloc, handle a null result and free a successful allocation exactly once after its last use.',
  },
  {
    name: 'Group fields into a record',
    intro:
      'A struct keeps fields of different types together. Use a dot to access one field. An enum gives names to integer constants so the code can describe a state directly.',
    learn:
      'Add a note with ID 8. Change its state and check whether the first note changes. With a valid pointer p to a struct, p->id is another way to write (*p).id.',
  },
  {
    name: 'Summarize a stream of readings',
    intro:
      'Read one integer at a time. Only a successful conversion should change the total and count. Stop at end of input or when the next token is invalid. Try up to 100 integers of magnitude at most 1,000.',
    learn:
      'Empty the input and see why division is skipped. Insert a letter before the second number and predict the new count. Standard input and output are streams. fscanf and fprintf let you name a stream explicitly. Here, the input box supplies the data.',
  },
]

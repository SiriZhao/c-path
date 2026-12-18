import type { StreamParser } from '@codemirror/language'

// Lexical highlighting for the Zig and Nim syntax used in the lessons.
export function tokensFor(language: 'zig' | 'nim'): StreamParser<{ comment: number }> {
  const zig = language === 'zig'
  const keywords = new Set(
    (zig
      ? 'addrspace align allowzero and anyframe anytype asm async await break callconv catch comptime const continue defer else enum errdefer error export extern fn for if inline linksection noalias noinline nosuspend opaque or orelse packed pub resume return struct suspend switch test threadlocal try union unreachable usingnamespace var volatile while'
      : 'addr and as asm bind block break case cast concept const continue converter defer discard distinct div do elif else end enum except export finally for from func if import in include interface is isnot iterator let macro method mixin mod nil not notin object of or out proc ptr raise ref return shl shr static template try tuple type using var when while with without xor yield'
    ).split(' '),
  )
  return {
    name: language,
    startState: () => ({ comment: 0 }),
    token(stream, state) {
      if (!zig && (state.comment || stream.match('#['))) {
        if (!state.comment) state.comment = 1
        while (!stream.eol()) {
          if (stream.match('#[')) state.comment++
          else if (stream.match(']#')) {
            if (!--state.comment) break
          } else stream.next()
        }
        return 'comment'
      }
      if (stream.eatSpace()) return null
      if (stream.match(zig ? '//' : '#')) {
        stream.skipToEnd()
        return 'comment'
      }
      if (zig && stream.match('\\\\')) {
        stream.skipToEnd()
        return 'string'
      }
      if (stream.match(/^(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?)/)) return 'string'
      if (stream.match(/^(?:0x[\da-f_]+|0b[01_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)/i)) return 'number'
      if (zig && stream.match(/^@\w+/)) return 'standard(variableName)'
      if (stream.match(/^[a-zA-Z_]\w*/)) {
        const word = stream.current()
        if (keywords.has(word)) return 'keyword'
        if (/^(?:true|false|null|undefined)$/.test(word)) return 'atom'
        if (/^(?:(?:u?int|float|[uif])\d*|[iu]size|void|bool|char|seq|string|array|cstring|byte)$/.test(word))
          return 'typeName'
        return stream.peek() === '(' ? 'function(variableName)' : 'variableName'
      }
      const token = stream.next()!
      return /[=+\-*<>:!/%&|^?]/.test(token) ? 'operator' : null
    },
    languageData: { commentTokens: { line: zig ? '//' : '#' } },
  }
}

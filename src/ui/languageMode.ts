import { StreamLanguage } from '@codemirror/language'
import type { Extension } from '@codemirror/state'

export async function languageMode(id: string): Promise<Extension> {
  switch (id) {
    case 'html':
      return (await import('@codemirror/lang-html')).html()
    case 'css':
      return (await import('@codemirror/lang-css')).css()
    case 'cpp':
    case 'c':
      return (await import('@codemirror/lang-cpp')).cpp()
    case 'javascript':
    case 'typescript':
      return (await import('@codemirror/lang-javascript')).javascript({ typescript: id === 'typescript' })
    case 'sql': {
      const { sql, SQLite } = await import('@codemirror/lang-sql')
      return sql({ dialect: SQLite })
    }
    case 'python':
      return (await import('@codemirror/lang-python')).python()
    case 'go':
      return (await import('@codemirror/lang-go')).go()
    case 'rust':
      return (await import('@codemirror/lang-rust')).rust()
    case 'java':
      return (await import('@codemirror/lang-java')).java()
    case 'php':
      return (await import('@codemirror/lang-php')).php()
    case 'elixir':
      return (await import('codemirror-lang-elixir')).elixir()
    case 'ruby':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/ruby')).ruby)
    case 'bash':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/shell')).shell)
    case 'swift':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/swift')).swift)
    case 'clojure':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clojure')).clojure)
    case 'lua':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/lua')).lua)
    case 'perl':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/perl')).perl)
    case 'haskell':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/haskell')).haskell)
    case 'r':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/r')).r)
    case 'octave':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/octave')).octave)
    case 'groovy':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/groovy')).groovy)
    case 'fortran':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/fortran')).fortran)
    case 'julia':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/julia')).julia)
    case 'ocaml':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/mllike')).oCaml)
    case 'fsharp':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/mllike')).fSharp)
    case 'objc':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).objectiveC)
    case 'csharp':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).csharp)
    case 'scala':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).scala)
    case 'kotlin':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).kotlin)
    case 'dart':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/clike')).dart)
    case 'lisp':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/commonlisp')).commonLisp)
    case 'pascal':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/pascal')).pascal)
    case 'vb':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/vb')).vb)
    case 'd':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/d')).d)
    case 'erlang':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/erlang')).erlang)
    case 'cobol':
      return StreamLanguage.define((await import('@codemirror/legacy-modes/mode/cobol')).cobol)
    case 'zig':
    case 'nim':
      return StreamLanguage.define((await import('./simpleModes')).tokensFor(id))
    default:
      return []
  }
}

'use client'

import { useRef, useState } from 'react'
import Editor, { loader, type Monaco } from '@monaco-editor/react'
import { CircleCheck, CircleX, Lightbulb, Play, RotateCcw, Terminal, Timer } from 'lucide-react'
import { Button } from './ui/button'
import { palette } from './editor'
import { academyThemes, themeStyle } from '@/lib/academy-theme'
import { runChecks, type CaseResult } from '@/lib/ta-runner'
import type { TaCheck } from '@/lib/ta-playground'

loader.config({ paths: { vs: '/vendor/monaco/vs' }, 'vs/nls': { availableLanguages: { '*': 'tr' } } })

type Props = { lesson: string; starter: string; checks: TaCheck[]; hints: string[]; solution: string; free?: boolean; saveProgress?: boolean }

export function TsPlayground({ lesson, starter, checks, hints, solution, free, saveProgress }: Props) {
  const [saveNote, setSaveNote] = useState('')
  const [code, setCode] = useState(starter)
  const [results, setResults] = useState<(CaseResult | undefined)[]>([])
  const [status, setStatus] = useState<'idle' | 'running'>('idle')
  const [problem, setProblem] = useState('')
  const [shownHints, setShownHints] = useState(0)
  const [solutionShown, setSolutionShown] = useState(false)
  const monacoRef = useRef<Monaco | null>(null)
  const editorRef = useRef<import('monaco-editor').editor.IStandaloneCodeEditor | null>(null)

  function beforeMount(monaco: Monaco) {
    palette(monaco)
    const t = academyThemes['test-automation']
    monaco.editor.defineTheme('academy-ta', {
      base: 'vs-dark', inherit: true,
      rules: [{ token: 'keyword', foreground: t.bright.slice(1) }, { token: 'string', foreground: 'A7DCBD' }, { token: 'comment', foreground: '8a84a8' }],
      colors: { 'editor.background': t.editorBg, 'editor.foreground': '#ECE8FB', 'editorLineNumber.foreground': '#6b6490', 'editorLineNumber.activeForeground': t.bright, 'editor.lineHighlightBackground': t.editorBar, 'editorCursor.foreground': t.accent, 'editor.selectionBackground': t.selection },
    })
    monaco.languages.typescript.typescriptDefaults.setCompilerOptions({
      target: monaco.languages.typescript.ScriptTarget.ES2020,
      module: monaco.languages.typescript.ModuleKind.CommonJS,
      strict: true,
      allowNonTsExtensions: true,
      lib: ['es2022', 'dom', 'dom.iterable'],
    })
  }

  async function compile() {
    const monaco = monacoRef.current
    const model = editorRef.current?.getModel()
    if (!monaco || !model) throw new Error('Editör henüz hazır değil.')
    const getWorker = await monaco.languages.typescript.getTypeScriptWorker()
    const worker = await getWorker(model.uri)
    const uri = model.uri.toString()
    const syntax = await worker.getSyntacticDiagnostics(uri)
    if (syntax.length) {
      const d = syntax[0]
      const line = model.getPositionAt(d.start ?? 0).lineNumber
      throw new Error(`Satır ${line}: ${typeof d.messageText === 'string' ? d.messageText : d.messageText.messageText}`)
    }
    const semantic = await worker.getSemanticDiagnostics(uri)
    const out = await worker.getEmitOutput(uri)
    const js = out.outputFiles.find((f: { name: string }) => f.name.endsWith('.js'))?.text
    if (!js) throw new Error('Kod derlenemedi.')
    // Vaka çağrıları da TS söz dizimi (tür notasyonu, generic) içerebilir: her biri ayrı geçici modelde JS'e çevrilir.
    const callsJs: string[] = []
    for (let i = 0; i < checks.length; i++) {
      const tmp = monaco.editor.createModel(`(${checks[i].call});`, 'typescript', monaco.Uri.parse(`file:///__call_${lesson}_${i}.ts`))
      try {
        const w = await getWorker(tmp.uri)
        const o = await w.getEmitOutput(tmp.uri.toString())
        const cjs = o.outputFiles.find((f: { name: string }) => f.name.endsWith('.js'))?.text
        callsJs.push((cjs ?? checks[i].call).replace(/^\s*"use strict";\s*/, '').trim().replace(/;$/, ''))
      } finally {
        tmp.dispose()
      }
    }
    return { js, typeErrors: semantic.length, callsJs }
  }

  // Not: sonucu tarayıcı bildirir; sunucu doğrulamaz (bkz. app/api/test-otomasyon/ilerleme/route.ts).
  async function save(passed: boolean) {
    if (!passed) return
    try {
      const res = await fetch('/api/test-otomasyon/ilerleme', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ lesson, passed }) })
      if (res.status === 401) setSaveNote('login')
      else if (res.ok) setSaveNote('saved')
      else setSaveNote('error')
    } catch { setSaveNote('error') }
  }

  async function run() {
    setSaveNote('')
    setStatus('running')
    setProblem('')
    setResults(new Array(checks.length).fill(undefined))
    try {
      const { js, typeErrors, callsJs } = await compile()
      if (typeErrors) setProblem(`${typeErrors} tür uyarısı var (kod yine de çalıştırıldı).`)
      const all: (CaseResult | undefined)[] = []
      await runChecks(js, checks.map((c, i) => ({ ...c, call: callsJs[i] })), (i, r) => { all[i] = r; setResults((prev) => { const n = [...prev]; n[i] = r; return n }) })
      if (saveProgress && !free) void save(checks.length > 0 && all.length === checks.length && all.every((r) => r?.status === 'pass'))
    } catch (e) {
      setProblem(e instanceof Error ? e.message : String(e))
      setResults([])
    } finally {
      setStatus('idle')
    }
  }

  const done = results.filter(Boolean) as CaseResult[]
  const passed = done.filter((r) => r.status === 'pass').length
  const finished = done.length === checks.length && status === 'idle' && done.length > 0

  return (
    <div className="code-window ta-editor" style={themeStyle('test-automation')} data-testid="ts-playground" data-lesson={lesson}>
      <div className="window-bar">
        <div className="window-dots"><i /><i /><i /></div>
        <span className="file-tab">ders.ts</span>
        <span className="edition">TypeScript</span>
      </div>
      <div className="editor-wrap">
        <Editor
          height={315}
          language="typescript"
          path={`file:///${lesson}.ts`}
          theme="academy-ta"
          beforeMount={beforeMount}
          onMount={(editor, monaco) => { editorRef.current = editor; monacoRef.current = monaco }}
          value={code}
          onChange={(v) => setCode(v ?? '')}
          loading={<div className="editor-loading">Editör hazırlanıyor…</div>}
          options={{ fontSize: 14, fontFamily: 'var(--mono)', minimap: { enabled: false }, padding: { top: 17, bottom: 13 }, lineNumbersMinChars: 3, scrollBeyondLastLine: false, renderLineHighlight: 'none', wordWrap: 'on', automaticLayout: true, tabSize: 2, overviewRulerLanes: 0, folding: false, contextmenu: false, stickyScroll: { enabled: false } }}
        />
      </div>
      <div className="console-bar">
        <span><Terminal size={13} /> {free ? 'Çıktı' : 'Vakalar'} {!free && finished ? `· ${passed}/${checks.length} geçti` : ''}</span>
        <div>
          <Button variant="ghost" onClick={() => { setCode(starter); setResults([]); setProblem(''); setSolutionShown(false) }}><RotateCcw size={13} /> Sıfırla</Button>
          <Button variant="primary" onClick={run} disabled={status === 'running'} data-testid="ts-run"><Play size={13} /> {status === 'running' ? 'Çalışıyor…' : 'Çalıştır'}</Button>
        </div>
      </div>
      <div className="console-output" aria-live="polite" data-testid="ts-results">
        {problem && <p className="console-error">{problem}</p>}
        {!problem && !done.length && <p className="console-muted">{free ? 'Kodu yaz ve “Çalıştır”a bas; console.log çıktısı burada görünür.' : 'Kodu düzenle ve “Çalıştır”a bas; vakalar tarayıcıda izole bir ortamda çalışır.'}</p>}
        {results.map((r, i) => r && (
          <div key={i} data-status={r.status}>
            <p className={r.status === 'pass' ? 'console-success' : 'console-error'}>
              {r.status === 'pass' ? <CircleCheck size={13} /> : r.status === 'timeout' ? <Timer size={13} /> : <CircleX size={13} />}
              {free ? <span>{r.status === 'pass' ? 'Çalıştı' : 'Hata'}</span> : <code>{checks[i].call}</code>}
            </p>
            {r.status !== 'pass' && <pre>{r.message ?? `beklenen: ${r.expected}\nbulunan: ${r.got}`}</pre>}
            {r.logs.length > 0 && <pre className="console-muted">{r.logs.join('\n')}</pre>}
          </div>
        ))}
        {saveNote === 'saved' && <p className="console-success">İlerlemen kaydedildi.</p>}
        {saveNote === 'login' && <p className="console-muted">İlerlemeni kaydetmek için giriş yap.</p>}
        {saveNote === 'error' && <p className="console-muted">İlerleme kaydedilemedi; tekrar dene.</p>}
        {!free && finished && <p className={passed === checks.length ? 'console-success' : 'console-muted'}>{passed === checks.length ? 'Tüm vakalar geçti 🎉' : `${checks.length - passed} vaka kaldı.`}</p>}
      </div>
      {!free && (
      <div className="console-bar">
        <span><Lightbulb size={13} /> İpucu ve çözüm</span>
        <div>
          {hints.length > shownHints && <Button variant="outline" onClick={() => setShownHints((n) => n + 1)}>İpucu ({shownHints}/{hints.length})</Button>}
          {!solutionShown && <Button variant="outline" onClick={() => { setCode(solution); setSolutionShown(true) }}>Çözümü göster</Button>}
        </div>
      </div>
      )}
      {(shownHints > 0 || solutionShown) && (
        <div className="console-output">
          {hints.slice(0, shownHints).map((h, i) => <p key={i}><Lightbulb size={13} /> {h}</p>)}
          {solutionShown && <p className="console-muted">Çözüm editöre yüklendi; “Sıfırla” ile başlangıç koduna dönebilirsin.</p>}
        </div>
      )}
    </div>
  )
}

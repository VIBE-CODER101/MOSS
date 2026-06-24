import React, { forwardRef, useEffect, useRef, useState, useCallback } from 'react'

const Editor = forwardRef(({ value, onChange, fontSize = 14, tabSize = 4 }, ref) => {
  const gutterRef = useRef(null)
  const textareaRef = useRef(null)
  const [lineCount, setLineCount] = useState(20)

  React.useImperativeHandle(ref, () => textareaRef.current)

  useEffect(() => {
    if (textareaRef.current && textareaRef.current.value !== value) {
      textareaRef.current.value = value || ''
    }
  }, [value])

  const updateLines = useCallback(() => {
    const val = textareaRef.current?.value || ''
    const lines = val.split('\n').length
    setLineCount(Math.max(20, lines + 5))
  }, [])

  useEffect(() => { updateLines() }, [value, updateLines])

  const handleInput = (e) => {
    onChange(e.target.value)
    updateLines()
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault()
      const ta = textareaRef.current
      const start = ta.selectionStart
      const end = ta.selectionEnd
      const val = ta.value
      const spaces = ' '.repeat(tabSize)
      ta.value = val.substring(0, start) + spaces + val.substring(end)
      ta.selectionStart = ta.selectionEnd = start + tabSize
      onChange(ta.value)
    }
  }

  const handleScroll = () => {
    if (gutterRef.current && textareaRef.current) {
      gutterRef.current.scrollTop = textareaRef.current.scrollTop
    }
  }

  return (
    <div className="editor-wrap" style={{ '--editor-font-size': fontSize + 'px' }}>
      <div className="editor-gutter" ref={gutterRef}>
        {Array.from({ length: lineCount }, (_, i) => (
          <div key={i + 1} className="gutter-line">{i + 1}</div>
        ))}
      </div>
      <textarea
        ref={textareaRef}
        className="editor-textarea"
        spellCheck={false}
        defaultValue={value || ''}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onScroll={handleScroll}
        style={{ fontSize: fontSize + 'px', tabSize: tabSize }}
      />
    </div>
  )
})

Editor.displayName = 'Editor'
export default Editor

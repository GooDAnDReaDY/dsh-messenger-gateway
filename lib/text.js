export function splitText(text, maxLen) {
  const raw = String(text ?? '')
  if (raw.length <= maxLen) return [raw]
  const chunks = []
  let rest = raw
  while (rest.length > maxLen) {
    let cut = rest.lastIndexOf('\n', maxLen)
    if (cut < maxLen / 2) cut = rest.lastIndexOf(' ', maxLen)
    if (cut < maxLen / 2) cut = maxLen
    chunks.push(rest.slice(0, cut).trim())
    rest = rest.slice(cut).trimStart()
  }
  if (rest.length > 0) chunks.push(rest)
  return chunks
}

/**
 * Split raw markdown into chunks whose FORMATTED rendering (measured by
 * `measure`) stays within `budget`, so no HTML tag is ever cut at a chunk
 * boundary (#229). Fence-aware: lines inside ``` fences always stay with
 * their block. A single oversized unit (huge fenceless line) is hard-split.
 *
 * @param {string} text raw markdown
 * @param {number} budget max allowed length of the FORMATTED chunk
 * @param {(s: string) => string} measure renders raw markdown to its
 *   Telegram HTML form (used for length measurement)
 * @returns {string[]} raw markdown chunks (format each separately)
 */
export function splitMarkdownForTelegram(text, budget, measure) {
  const raw = String(text ?? '')
  const measureLen = (s) => (typeof measure === 'function' ? measure(s).length : String(s).length)
  if (measureLen(raw) <= budget) return [raw]

  const chunks = []
  let cur = ''
  let fence = null
  const closing = '\n```'
  const trimmed = (s) => s.replace(/^\n+/, '').replace(/\n+$/, '')
  const push = (s) => {
    const value = trimmed(s)
    if (value) chunks.push(value)
  }
  const flush = () => {
    push(cur)
    cur = ''
  }
  const splitLine = (line, prefix = '', suffix = '') => {
    const out = []
    let rest = line
    while (rest.length > 0) {
      if (measureLen(prefix + rest + suffix) <= budget) {
        out.push(prefix + rest + suffix)
        break
      }
      let lo = 1
      let hi = rest.length
      let best = 0
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2)
        if (measureLen(prefix + rest.slice(0, mid) + suffix) <= budget) {
          best = mid
          lo = mid + 1
        } else hi = mid - 1
      }
      if (best <= 0) best = 1
      out.push(prefix + rest.slice(0, best) + suffix)
      rest = rest.slice(best)
    }
    return out
  }
  const pushSplitLine = (line, prefix = '', suffix = '') => {
    const pieces = splitLine(line, prefix, suffix)
    for (let i = 0; i < pieces.length - 1; i++) push(pieces[i])
    return pieces[pieces.length - 1] || ''
  }

  for (const line of raw.split('\n')) {
    const isFenceLine = /^\s*```/.test(line)
    if (!fence) {
      if (isFenceLine) {
        if (cur && measureLen(cur + '\n' + line) > budget) flush()
        cur = cur ? cur + '\n' + line : line
        fence = line
        continue
      }
      if (!cur) {
        if (measureLen(line) <= budget) { cur = line; continue }
        cur = pushSplitLine(line)
        continue
      }
      if (measureLen(cur + '\n' + line) <= budget) { cur += '\n' + line; continue }
      flush()
      if (measureLen(line) <= budget) { cur = line; continue }
      cur = pushSplitLine(line)
      continue
    }

    if (isFenceLine) {
      // Closing fence of the current block. Keep it with the block when it fits;
      // otherwise close the chunk synthetically and drop the redundant fence.
      if (measureLen(cur + '\n' + line) <= budget) {
        cur += '\n' + line
      } else {
        push(cur + closing)
        cur = ''
      }
      fence = null
      continue
    }

    // Code line inside a fence: always reserve room for the closing fence so
    // every chunk stays a valid Markdown code block.
    if (measureLen(cur + '\n' + line + closing) <= budget) {
      cur += '\n' + line
      continue
    }
    if (cur.trim() && cur.trim() !== fence.trim()) {
      push(cur + closing)
      cur = fence
    } else if (cur.trim() && cur.trim() === fence.trim()) {
      // The opening fence alone did not fit with this line: drop the empty block.
      cur = fence
    }
    if (measureLen(cur + '\n' + line + closing) <= budget) {
      cur += '\n' + line
      continue
    }
    const pieces = splitLine(line, fence + '\n', closing)
    for (let i = 0; i < pieces.length - 1; i++) push(pieces[i])
    const last = pieces[pieces.length - 1] || ''
    cur = last.endsWith(closing) ? last.slice(0, -closing.length) : last
  }

  if (fence) {
    push(cur + closing)
    cur = ''
  }
  if (cur) flush()
  return chunks.length > 0 ? chunks : [raw]
}

export function assistantText(message) {
  return (message?.content || [])
    .filter((block) => block.type === 'text')
    .map((block) => block.text)
    .join('')
}


/** Drop English reasoning preamble before the user-facing reply (Telegram). */
export function stripReasoningPreamble(text) {
  const raw = String(text ?? '').trim()
  if (!raw) return raw
  const paragraphs = raw.split(/\n\n+/)
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i]
    const cyrillic = (p.match(/[\u0400-\u04FF]/g) || []).length
    const latin = (p.match(/[A-Za-z]/g) || []).length
    if (cyrillic >= 12 && cyrillic > latin) return paragraphs.slice(i).join('\n\n').trim()
  }
  return raw
}

export const MESSENGER_RELAY_INSTRUCTION = 'Channel: Messenger. Reply concisely and directly to the user. Do not leak internal reasoning or planning traces.'

/**
 * Truncate string to maxLen without splitting UTF-16 surrogate pairs.
 * If the cut falls on a high surrogate, drops the high surrogate so the string is well-formed.
 */
export function truncateSafe(str, maxLen = 80) {
  const raw = String(str ?? '')
  if (raw.length <= maxLen) return raw
  let sliced = raw.slice(0, maxLen)
  const lastCode = sliced.charCodeAt(sliced.length - 1)
  if (lastCode >= 0xD800 && lastCode <= 0xDBFF) {
    sliced = sliced.slice(0, -1)
  }
  if (typeof sliced.isWellFormed === 'function' && !sliced.isWellFormed()) {
    sliced = sliced.replace(/[\uD800-\uDFFF]+$/, '')
  }
  return sliced
}

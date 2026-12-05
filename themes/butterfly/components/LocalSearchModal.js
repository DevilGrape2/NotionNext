import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'
import { useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'

function highlightText(text, query) {
  if (!text || !query) return text
  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const parts = String(text).split(new RegExp(`(${escaped})`, 'gi'))
  return parts.map((part, idx) =>
    part.toLowerCase() === query.toLowerCase() ? (
      <mark
        key={idx}
        className='bg-[#49B1F5]/20 text-[#49B1F5] rounded px-0.5 font-medium'>
        {part}
      </mark>
    ) : (
      part
    )
  )
}

/**
 * Butterfly 本地即时搜索弹窗（无需 Algolia，直接检索全站文章标题、摘要与分类标签）
 */
export default function LocalSearchModal({ cRef, allNavPages }) {
  const [isOpen, setIsOpen] = useState(false)
  const [keyword, setKeyword] = useState('')
  const inputRef = useRef(null)
  const router = useRouter()

  useImperativeHandle(cRef, () => ({
    openSearch: () => setIsOpen(true),
    closeSearch: () => setIsOpen(false)
  }))

  useEffect(() => {
    if (isOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 60)
      return () => clearTimeout(t)
    }
  }, [isOpen])

  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape') setIsOpen(false)
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setIsOpen(v => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  const results = useMemo(() => {
    const q = keyword.trim().toLowerCase()
    if (!q) return []
    const posts = (allNavPages || []).filter(p => !p?.type || p.type === 'Post')
    return posts
      .filter(p => {
        const hay = [
          p.title,
          p.summary,
          p.category,
          ...(Array.isArray(p.tags) ? p.tags : [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
        return hay.includes(q)
      })
      .slice(0, 20)
  }, [keyword, allNavPages])

  if (!isOpen) return null

  const goFullSearch = e => {
    e.preventDefault()
    const q = keyword.trim()
    setIsOpen(false)
    if (q) {
      router.push(`/search/${encodeURIComponent(q)}`)
    } else {
      router.push('/search')
    }
  }

  return (
    <div
      className='fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-black/50 backdrop-blur-sm animate-fadeIn'
      onClick={() => setIsOpen(false)}>
      <div
        className='w-full max-w-xl rounded-xl bg-[var(--bf-card)] text-[var(--bf-text)] shadow-2xl border border-gray-200/60 dark:border-gray-700/60 overflow-hidden'
        onClick={e => e.stopPropagation()}>
        {/* 头部标题与关闭 */}
        <div className='flex items-center justify-between px-5 py-3.5 border-b border-gray-100 dark:border-gray-800'>
          <span className='font-semibold text-base text-[#49B1F5] flex items-center gap-2'>
            <i className='fas fa-search' />
            <span>本地搜索</span>
          </span>
          <button
            type='button'
            aria-label='关闭搜索'
            onClick={() => setIsOpen(false)}
            className='text-gray-400 hover:text-[#FF7242] transition-colors p-1'>
            <i className='fas fa-times text-lg' />
          </button>
        </div>

        {/* 输入框 */}
        <form onSubmit={goFullSearch} className='p-4 pb-2'>
          <div className='flex items-center gap-2 rounded-full border-2 border-[#49B1F5] px-4 py-2 bg-transparent'>
            <input
              ref={inputRef}
              type='text'
              value={keyword}
              onChange={e => setKeyword(e.target.value)}
              placeholder='搜索文章标题、摘要或标签… (Ctrl+K)'
              className='w-full bg-transparent outline-none text-sm text-[var(--bf-title)] placeholder:text-gray-400'
            />
            {keyword && (
              <button
                type='button'
                onClick={() => setKeyword('')}
                className='text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 text-xs'>
                <i className='fas fa-times-circle' />
              </button>
            )}
          </div>
        </form>

        {/* 结果列表 */}
        <div className='max-h-[52vh] overflow-y-auto px-5 py-2'>
          {!keyword.trim() ? (
            <p className='text-xs text-[var(--bf-meta)] py-6 text-center'>
              输入关键词即可实时检索全部文章
            </p>
          ) : results.length === 0 ? (
            <p className='text-sm text-[var(--bf-meta)] py-8 text-center'>
              未找到符合「{keyword}」的内容
            </p>
          ) : (
            <ul className='divide-y divide-gray-100 dark:divide-gray-800'>
              {results.map(post => (
                <li key={post.id} className='py-2.5'>
                  <SmartLink
                    href={post.href}
                    onClick={() => setIsOpen(false)}
                    className='block group'>
                    <div className='text-sm font-medium text-[var(--bf-title)] group-hover:text-[#49B1F5] transition-colors flex items-center gap-2'>
                      <span className='w-2 h-2 rounded-full border-2 border-[#49B1F5] flex-shrink-0' />
                      <span className='line-clamp-1'>
                        {highlightText(post.title, keyword.trim())}
                      </span>
                    </div>
                    {post.summary && (
                      <p className='text-xs text-[var(--bf-meta)] line-clamp-2 mt-1 pl-4'>
                        {highlightText(post.summary, keyword.trim())}
                      </p>
                    )}
                    {(post.category || (Array.isArray(post.tags) && post.tags.length > 0)) && (
                      <div className='flex flex-wrap items-center gap-1.5 mt-1 pl-4 text-[11px] text-[var(--bf-meta)]'>
                        {post.category && (
                          <span className='px-1.5 py-0.5 rounded bg-gray-100 dark:bg-gray-800'>
                            {highlightText(post.category, keyword.trim())}
                          </span>
                        )}
                        {Array.isArray(post.tags) &&
                          post.tags.slice(0, 3).map(tag => (
                            <span
                              key={tag}
                              className='px-1.5 py-0.5 rounded bg-[#49B1F5]/10 text-[#49B1F5]'>
                              #{highlightText(tag, keyword.trim())}
                            </span>
                          ))}
                      </div>
                    )}
                  </SmartLink>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* 底部统计与完整搜索入口 */}
        <div className='px-5 py-2.5 bg-gray-50/70 dark:bg-black/20 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between text-xs text-[var(--bf-meta)]'>
          <span>
            {keyword.trim() ? `共找到 ${results.length} 篇文章` : '支持标题 / 摘要 / 标签检索'}
          </span>
          <button
            type='button'
            onClick={goFullSearch}
            className='text-[#49B1F5] hover:underline'>
            前往搜索页 <i className='fas fa-angle-right ml-0.5' />
          </button>
        </div>
      </div>
    </div>
  )
}

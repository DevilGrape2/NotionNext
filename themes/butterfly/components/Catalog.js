import { useGlobal } from '@/lib/global'
import throttle from 'lodash.throttle'
import { uuidToId } from 'notion-utils'
import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Butterfly 文章目录卡片（右侧实时百分比大数字 + #00c4b6 青色胶囊高亮）
 */
const Catalog = ({ toc }) => {
  const { locale } = useGlobal()
  const tRef = useRef(null)
  const [activeSection, setActiveSection] = useState(null)
  const [readPercent, setReadPercent] = useState(0)
  const tocIds = []

  const actionSectionScrollSpy = useCallback(
    throttle(() => {
      if (typeof window === 'undefined') return

      // 计算文章阅读进度百分比
      const articleEl = document.getElementById('article-wrapper')
      if (articleEl) {
        const rect = articleEl.getBoundingClientRect()
        const scrolled = Math.max(0, -rect.top + window.innerHeight * 0.3)
        const total = Math.max(1, articleEl.scrollHeight)
        const pct = Math.min(100, Math.max(0, Math.round((scrolled / total) * 100)))
        setReadPercent(pct)
      }

      const sections = document.getElementsByClassName('notion-h')
      let prevBBox = null
      let currentSectionId = null
      for (let i = 0; i < sections.length; ++i) {
        const section = sections[i]
        if (!section || !(section instanceof Element)) continue
        if (!currentSectionId) {
          currentSectionId = section.getAttribute('data-id')
        }
        const bbox = section.getBoundingClientRect()
        const prevHeight = prevBBox ? bbox.top - prevBBox.bottom : 0
        const offset = Math.max(140, prevHeight / 4)
        if (bbox.top - offset < 0) {
          currentSectionId = section.getAttribute('data-id')
          prevBBox = bbox
          continue
        }
        break
      }
      setActiveSection(currentSectionId)
      const index = tocIds.indexOf(currentSectionId)
      if (index >= 0) {
        tRef?.current?.scrollTo({ top: Math.max(0, 28 * index - 60), behavior: 'smooth' })
      }
    }, 150),
    []
  )

  useEffect(() => {
    window.addEventListener('scroll', actionSectionScrollSpy, { passive: true })
    actionSectionScrollSpy()
    return () => {
      window.removeEventListener('scroll', actionSectionScrollSpy)
    }
  }, [actionSectionScrollSpy])

  if (!toc || toc.length < 1) return null

  return (
    <div id='card-toc'>
      {/* 顶部标题 + Butterfly 标志性实时阅读百分比大字 */}
      <div className='flex items-center justify-between mb-3'>
        <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)]'>
          <i className='mr-2 fas fa-stream' />
          <span>{locale.COMMON.TABLE_OF_CONTENTS}</span>
        </div>
        <span className='text-2xl italic font-semibold text-[#a9a9a9] dark:text-gray-500 select-none'>
          {readPercent}
          <span className='text-sm ml-0.5'>%</span>
        </span>
      </div>

      <div
        className='overflow-y-auto max-h-48 lg:max-h-[60vh] pr-1'
        ref={tRef}>
        <nav className='space-y-0.5'>
          {toc.map(tocItem => {
            const id = uuidToId(tocItem.id)
            tocIds.push(id)
            const isActive = activeSection === id
            return (
              <a
                key={id}
                href={`#${id}`}
                style={{ paddingLeft: `${10 + tocItem.indentLevel * 14}px` }}
                className={`bf-toc-item truncate ${
                  isActive ? 'bf-toc-item-active' : ''
                }`}>
                {tocItem.text}
              </a>
            )
          })}
        </nav>
      </div>
    </div>
  )
}

export default Catalog

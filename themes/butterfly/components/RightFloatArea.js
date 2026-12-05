import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useCallback, useEffect, useState } from 'react'
import CONFIG from '../config'

/**
 * Butterfly 右下角 #rightside 悬浮方形按钮组
 * 支持：深浅色切换、单双栏切换（隐藏侧栏）、移动端目录、直达评论、实时滚动百分比回到顶部
 */
export default function RightFloatArea({
  post,
  hideAside,
  onToggleAside,
  onOpenMobileToc
}) {
  const { toggleDarkMode } = useGlobal()
  const [visible, setVisible] = useState(false)
  const [percent, setPercent] = useState(0)
  const [hoverTop, setHoverTop] = useState(false)

  const showDarkMode = siteConfig('BUTTERFLY_WIDGET_DARK_MODE', true, CONFIG)
  const showToc = siteConfig('BUTTERFLY_WIDGET_TOC', true, CONFIG)
  const showToComment = siteConfig('BUTTERFLY_WIDGET_TO_COMMENT', true, CONFIG)
  const showToTop = siteConfig('BUTTERFLY_WIDGET_TO_TOP', true, CONFIG)

  const handleScroll = useCallback(() => {
    const doc = document.documentElement
    const scrollTop = window.scrollY || doc.scrollTop || 0
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
    const pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)))
    setPercent(pct)
    setVisible(scrollTop > 80)
  }, [])

  useEffect(() => {
    const onScroll = () => window.requestAnimationFrame(handleScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    handleScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [handleScroll])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const scrollToComment = () => {
    const el = document.getElementById('comment')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <div
      id='rightside'
      className={`fixed right-3 bottom-10 z-30 flex flex-col items-center transition-all duration-300 ${
        visible
          ? 'opacity-90 translate-x-0'
          : 'opacity-0 translate-x-10 pointer-events-none'
      }`}>
      {/* 深浅色切换 */}
      {showDarkMode && (
        <button
          type='button'
          title='浅色和深色模式转换'
          onClick={toggleDarkMode}
          className='bf-rightside-btn'>
          <i className='fas fa-adjust' />
        </button>
      )}

      {/* 单栏和双栏切换（桌面端显示） */}
      {onToggleAside && (
        <button
          type='button'
          title={hideAside ? '恢复双栏侧边栏' : '单栏沉浸阅读'}
          onClick={onToggleAside}
          className='bf-rightside-btn hidden lg:flex'>
          <i className='fas fa-arrows-alt-h' />
        </button>
      )}

      {/* 移动端文章目录按钮 */}
      {showToc && post?.toc?.length > 0 && onOpenMobileToc && (
        <button
          type='button'
          title='阅读目录'
          onClick={onOpenMobileToc}
          className='bf-rightside-btn lg:hidden'>
          <i className='fas fa-list-ul' />
        </button>
      )}

      {/* 直达评论 */}
      {showToComment && post && (
        <button
          type='button'
          title='直达评论'
          onClick={scrollToComment}
          className='bf-rightside-btn'>
          <i className='fas fa-comments' />
        </button>
      )}

      {/* 回到顶部（默认显示百分比，悬停切换向上箭头） */}
      {showToTop && (
        <button
          type='button'
          title='回到顶部'
          onMouseEnter={() => setHoverTop(true)}
          onMouseLeave={() => setHoverTop(false)}
          onClick={scrollToTop}
          className='bf-rightside-btn text-xs font-semibold'>
          {hoverTop || percent >= 99 ? (
            <i className='fas fa-arrow-up text-sm' />
          ) : (
            <span>{percent}</span>
          )}
        </button>
      )}
    </div>
  )
}

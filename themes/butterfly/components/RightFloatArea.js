import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useRef, useState } from 'react'
import CONFIG from '../config'
import { applyChineseVariant } from './zhConvert'

/**
 * Butterfly 右下角 #rightside 悬浮工具组 + Snackbar 提示条
 * 折叠区：繁简体转换、日间/夜间模式切换、单栏/双栏切换、随机文章漫游
 * 常驻区：设置齿轮、移动端目录、直达评论、实时滚动百分比/回到顶部
 */
export default function RightFloatArea({
  post,
  allNavPages,
  hideAside,
  onToggleAside,
  onOpenMobileToc,
  showRandomButton
}) {
  const { isDarkMode, toggleDarkMode } = useGlobal()
  const router = useRouter()
  const [visible, setVisible] = useState(false)
  const [configOpen, setConfigOpen] = useState(false)
  const [percent, setPercent] = useState(0)
  const [hoverTop, setHoverTop] = useState(false)
  const [isTraditional, setIsTraditional] = useState(false)
  const [snackMsg, setSnackMsg] = useState('')
  const snackTimerRef = useRef(null)

  const showDarkMode = siteConfig('BUTTERFLY_WIDGET_DARK_MODE', true, CONFIG)
  const showToc = siteConfig('BUTTERFLY_WIDGET_TOC', true, CONFIG)
  const showToComment = siteConfig('BUTTERFLY_WIDGET_TO_COMMENT', true, CONFIG)
  const showToTop = siteConfig('BUTTERFLY_WIDGET_TO_TOP', true, CONFIG)

  const showSnack = useCallback(msg => {
    setSnackMsg(msg)
    clearTimeout(snackTimerRef.current)
    snackTimerRef.current = setTimeout(() => setSnackMsg(''), 2200)
  }, [])

  useEffect(() => {
    const syncChinese = () => {
      try {
        if (localStorage.getItem('bf-zh-variant') === 'tw') {
          setIsTraditional(true)
          setTimeout(() => applyChineseVariant('tw'), 80)
        }
      } catch {}
    }
    syncChinese()
    router.events.on('routeChangeComplete', syncChinese)
    return () => {
      router.events.off('routeChangeComplete', syncChinese)
      clearTimeout(snackTimerRef.current)
    }
  }, [router.events])

  const handleScroll = useCallback(() => {
    const doc = document.documentElement
    const scrollTop = window.scrollY || doc.scrollTop || 0
    const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight)
    const pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)))
    setPercent(pct)
    setVisible(scrollTop > 40)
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

  const handleToggleDark = () => {
    const nextDark = !isDarkMode
    toggleDarkMode()
    showSnack(nextDark ? '已切换为深色模式' : '已切换为浅色模式')
  }

  const handleToggleAside = () => {
    if (!onToggleAside) return
    const nextHide = !hideAside
    onToggleAside()
    showSnack(nextHide ? '已切换为单栏沉浸阅读' : '已恢复双栏布局')
  }

  const handleToggleChinese = () => {
    const nextTrad = !isTraditional
    const target = nextTrad ? 'tw' : 'cn'
    applyChineseVariant(target)
    setIsTraditional(nextTrad)
    try {
      localStorage.setItem('bf-zh-variant', target)
    } catch {}
    showSnack(nextTrad ? '已切换为繁体中文' : '已切换为简体中文')
  }

  const goRandomPost = () => {
    const candidates = (allNavPages || []).filter(p => !p?.type || p.type === 'Post')
    if (!candidates.length) return
    const pick = candidates[Math.floor(Math.random() * candidates.length)]
    if (pick?.href) router.push(pick.href)
  }

  return (
    <>
      {/* Butterfly Snackbar 提示条 */}
      {snackMsg && (
        <div
          role='status'
          className='fixed bottom-5 left-5 z-50 px-4 py-2.5 rounded-md shadow-lg text-sm font-medium text-white bg-[#49B1F5] dark:bg-[#1f1f1f] dark:border dark:border-white/10 transition-all duration-300'>
          {snackMsg}
        </div>
      )}

      <div
        id='rightside'
        className={`fixed right-3 bottom-10 z-30 flex flex-col items-center transition-all duration-300 ${
          visible
            ? 'opacity-90 translate-x-0'
            : 'opacity-0 translate-x-10 pointer-events-none'
        }`}>
        {/* #rightside-config-hide：可折叠扩展快捷键区 */}
        <div
          id='rightside-config-hide'
          className={`flex flex-col items-center overflow-hidden transition-all duration-300 ${
            configOpen
              ? 'max-h-56 opacity-100 translate-y-0'
              : 'max-h-0 opacity-0 translate-y-2 pointer-events-none'
          }`}>
          <button
            id='translateLink'
            type='button'
            title='简繁转换'
            onClick={handleToggleChinese}
            className='bf-rightside-btn text-xs font-semibold'>
            {isTraditional ? '简' : '繁'}
          </button>

          {showDarkMode && (
            <button
              id='darkmode'
              type='button'
              title='日间和夜间模式切换'
              onClick={handleToggleDark}
              className='bf-rightside-btn'>
              <i className='fas fa-adjust' />
            </button>
          )}

          {onToggleAside && (
            <button
              id='hide-aside-btn'
              type='button'
              title={hideAside ? '恢复双栏侧边栏' : '单栏和双栏切换'}
              onClick={handleToggleAside}
              className='bf-rightside-btn hidden lg:flex'>
              <i className='fas fa-arrows-alt-h' />
            </button>
          )}

          {showRandomButton && allNavPages?.length > 0 && (
            <button
              type='button'
              title='随机文章漫游'
              onClick={goRandomPost}
              className='bf-rightside-btn'>
              <i className='fas fa-random' />
            </button>
          )}
        </div>

        {/* #rightside-config-show：常驻主快捷键区 */}
        <div id='rightside-config-show' className='flex flex-col items-center'>
          <button
            id='rightside-config'
            type='button'
            title='设置'
            onClick={() => setConfigOpen(v => !v)}
            className='bf-rightside-btn'>
            <i className='fas fa-cog fa-spin' />
          </button>

          {showToc && post?.toc?.length > 0 && onOpenMobileToc && (
            <button
              id='mobile-toc-button'
              type='button'
              title='阅读目录'
              onClick={onOpenMobileToc}
              className='bf-rightside-btn lg:hidden'>
              <i className='fas fa-list-ul' />
            </button>
          )}

          {showToComment && post && (
            <button
              id='to_comment'
              type='button'
              title='直达评论'
              onClick={scrollToComment}
              className='bf-rightside-btn'>
              <i className='fas fa-comments' />
            </button>
          )}

          {showToTop && (
            <button
              id='go-up'
              type='button'
              title='回到顶部'
              onMouseEnter={() => setHoverTop(true)}
              onMouseLeave={() => setHoverTop(false)}
              onClick={scrollToTop}
              className='bf-rightside-btn text-xs font-semibold'>
              {hoverTop || percent >= 99 ? (
                <i className='fas fa-arrow-up text-sm' />
              ) : (
                <span className='scroll-percent'>{percent}</span>
              )}
            </button>
          )}
        </div>
      </div>
    </>
  )
}

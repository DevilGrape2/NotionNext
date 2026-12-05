import LazyImage from '@/components/LazyImage'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { loadExternalResource } from '@/lib/utils'
import { useEffect } from 'react'
import CONFIG from '../config'
import NavButtonGroup from './NavButtonGroup'
import SocialButton from './SocialButton'

let wrapperTop = 0

/**
 * Butterfly 首屏全屏头图 (100vh + 打字机副标题 + 社交图标 + 底部弹跳箭头)
 */
const Hero = props => {
  const { siteInfo } = props

  const scrollToWrapper = () => {
    const target = document.getElementById('wrapper')
    const y = target ? target.offsetTop - 56 : window.innerHeight
    window.scrollTo({ top: y, behavior: 'smooth' })
  }

  const { NOTION_CONFIG } = useGlobal()
  const rawGreetings =
    NOTION_CONFIG?.BUTTERFLY_HOME_BANNER_GREETINGS ??
    NOTION_CONFIG?.GREETING_WORDS ??
    siteConfig('BUTTERFLY_HOME_BANNER_GREETINGS', null, CONFIG) ??
    siteConfig('GREETING_WORDS')
  const greetingList = Array.isArray(rawGreetings)
    ? rawGreetings.map(s => String(s).trim()).filter(Boolean)
    : rawGreetings
      ? String(rawGreetings)
          .split(/[,，]/)
          .map(s => s.trim())
          .filter(Boolean)
      : []
  const greetingKey = greetingList.join('|')
  const GREETING_WORDS_TYPE_SPEED =
    Number(siteConfig('GREETING_WORDS_TYPE_SPEED')) || 150
  const GREETING_WORDS_BACK_SPEED =
    Number(siteConfig('GREETING_WORDS_BACK_SPEED')) || 80
  const bannerCover =
    siteConfig('BUTTERFLY_HOME_BANNER_IMAGE', '', CONFIG) || siteInfo?.pageCover

  useEffect(() => {
    let disposed = false
    let typedInstance
    const updateHeaderHeight = () => {
      requestAnimationFrame(() => {
        const wrapperElement = document.getElementById('wrapper')
        wrapperTop = wrapperElement?.offsetTop || window.innerHeight
      })
    }
    updateHeaderHeight()

    if (document.getElementById('typed') && greetingList.length > 0) {
      loadExternalResource('/js/typed.min.js', 'js')
        .then(() => {
          if (!disposed && window.Typed) {
            typedInstance = new window.Typed('#typed', {
              strings: greetingList,
              typeSpeed: GREETING_WORDS_TYPE_SPEED,
              backSpeed: GREETING_WORDS_BACK_SPEED,
              backDelay: 1200,
              loop: true,
              showCursor: true,
              smartBackspace: true
            })
          }
        })
        .catch(() => {})
    }

    window.addEventListener('resize', updateHeaderHeight)
    return () => {
      disposed = true
      typedInstance?.destroy()
      window.removeEventListener('resize', updateHeaderHeight)
    }
  }, [greetingKey, GREETING_WORDS_TYPE_SPEED, GREETING_WORDS_BACK_SPEED])

  return (
    <header
      id='header'
      className='w-full h-screen relative overflow-hidden bg-[#1b2430] select-none'>
      {bannerCover && (
        <LazyImage
          priority
          id='header-cover'
          alt={siteInfo?.title}
          src={bannerCover}
          width={1920}
          height={1080}
          className={`w-full h-screen object-cover object-center ${
            siteConfig('BUTTERFLY_HOME_NAV_BACKGROUND_IMG_FIXED', false, CONFIG)
              ? 'fixed'
              : ''
          }`}
        />
      )}

      {/* Butterfly 头图暗色遮罩 */}
      <div className='absolute inset-0 bg-black/30' />

      {/* 居中站点标题与打字机副标题 (index_site_info_top: 43%) */}
      <div className='absolute inset-0 z-10 flex flex-col items-center justify-center px-4 text-white text-center'>
        <h1 className='font-bold text-3xl md:text-[2.85rem] leading-tight tracking-wide [text-shadow:2px_2px_4px_rgba(0,0,0,0.25)]'>
          {siteInfo?.title || siteConfig('TITLE')}
        </h1>

        <div className='mt-3 min-h-[2rem] text-base md:text-xl font-normal opacity-95 [text-shadow:1px_1px_3px_rgba(0,0,0,0.3)]'>
          <span id='typed' />
        </div>

        {/* 移动端显示社交图标行（复刻 Butterfly index_social_icon） */}
        <div className='mt-4 md:hidden text-white opacity-90'>
          <SocialButton />
        </div>

        {siteConfig('BUTTERFLY_HOME_NAV_BUTTONS', false, CONFIG) && (
          <div className='mt-6'>
            <NavButtonGroup {...props} />
          </div>
        )}
      </div>

      {/* 底部弹跳向下滚动箭头 */}
      <button
        type='button'
        aria-label='向下滚动阅读'
        onClick={scrollToWrapper}
        className='z-10 cursor-pointer w-full py-3 absolute bottom-4 left-0 text-center text-white/80 hover:text-white transition-opacity'>
        <i className='fas fa-angle-down text-2xl animate-bounce' />
      </button>
    </header>
  )
}

export default Hero

import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import throttle from 'lodash.throttle'
import { useRouter } from 'next/router'
import { useCallback, useEffect, useRef, useState } from 'react'
import CONFIG from '../config'
import ButtonRandomPost from './ButtonRandomPost'
import CategoryGroup from './CategoryGroup'
import Logo from './Logo'
import { MenuListTop } from './MenuListTop'
import SearchButton from './SearchButton'
import SearchDrawer from './SearchDrawer'
import SideBar from './SideBar'
import SideBarDrawer from './SideBarDrawer'
import TagGroups from './TagGroups'

const Header = props => {
  const searchDrawer = useRef()
  const lastScrollY = useRef(0)
  const { tags, currentTag, categories, currentCategory, post } = props
  const { locale } = useGlobal()
  const router = useRouter()
  const bannerEnable = siteConfig('BUTTERFLY_HOME_BANNER_ENABLE', true, CONFIG)
  const hasHeroOnRoute = Boolean(post || (router.route === '/' && bannerEnable))
  const [isOpen, setIsOpen] = useState(false)
  const [inHero, setInHero] = useState(hasHeroOnRoute)
  const [navVisible, setNavVisible] = useState(true)

  const showSearchButton = siteConfig('BUTTERFLY_MENU_SEARCH', true, CONFIG)
  const showRandomButton = siteConfig('BUTTERFLY_MENU_RANDOM', true, CONFIG)

  const updateNavState = useCallback(
    throttle(() => {
      if (typeof window === 'undefined') return
      const scrollY = window.scrollY || 0
      const header = document.querySelector('#header')
      const heroBottom = header ? Math.max(60, header.clientHeight - 64) : 0
      const currentlyInHero = Boolean(header && scrollY < heroBottom)
      setInHero(currentlyInHero)

      if (scrollY <= 10 || scrollY < lastScrollY.current) {
        setNavVisible(true)
      } else if (scrollY > lastScrollY.current + 12 && scrollY > 80) {
        setNavVisible(false)
      }
      lastScrollY.current = scrollY
    }, 120),
    []
  )

  useEffect(() => {
    window.addEventListener('scroll', updateNavState, { passive: true })
    router.events.on('routeChangeComplete', updateNavState)
    updateNavState()
    return () => {
      router.events.off('routeChangeComplete', updateNavState)
      window.removeEventListener('scroll', updateNavState)
    }
  }, [router.events, updateNavState])

  const searchDrawerSlot = (
    <>
      {categories && (
        <section className='mt-8'>
          <div className='text-sm flex flex-nowrap justify-between font-light px-2'>
            <div className='text-gray-600 dark:text-gray-200'>
              <i className='mr-2 fas fa-th-list' />
              {locale.COMMON.CATEGORY}
            </div>
            <SmartLink
              href='/category'
              className='mb-3 text-gray-400 hover:text-[#49B1F5] cursor-pointer'>
              {locale.COMMON.MORE} <i className='fas fa-angle-double-right' />
            </SmartLink>
          </div>
          <CategoryGroup
            currentCategory={currentCategory}
            categories={categories}
          />
        </section>
      )}
      {tags && (
        <section className='mt-4'>
          <div className='text-sm py-2 px-2 flex flex-nowrap justify-between font-light dark:text-gray-200'>
            <div className='text-gray-600 dark:text-gray-200'>
              <i className='mr-2 fas fa-tag' />
              {locale.COMMON.TAGS}
            </div>
            <SmartLink
              href='/tag'
              className='text-gray-400 hover:text-[#49B1F5] cursor-pointer'>
              {locale.COMMON.MORE} <i className='fas fa-angle-double-right' />
            </SmartLink>
          </div>
          <div className='p-2'>
            <TagGroups tags={tags} currentTag={currentTag} />
          </div>
        </section>
      )}
    </>
  )

  return (
    <div id='top-nav' className='z-40'>
      <SearchDrawer cRef={searchDrawer} slot={searchDrawerSlot} />

      <nav
        id='sticky-nav'
        className={`fixed left-0 w-full h-[60px] z-30 transition-all duration-300 ${
          navVisible ? 'top-0' : '-top-20'
        } ${
          inHero
            ? 'bg-transparent text-white shadow-none'
            : 'bg-white/85 dark:bg-[#121212]/85 backdrop-blur-md text-[#4C4948] dark:text-gray-100 shadow-[0_5px_6px_-5px_rgba(133,133,133,0.6)]'
        }`}>
        <div className='max-w-[1400px] mx-auto h-full px-4 md:px-9 flex items-center justify-between'>
          <div className='flex items-center font-bold text-lg tracking-wide'>
            <Logo {...props} />
          </div>

          {/* 右侧菜单与搜索 */}
          <div className='flex items-center space-x-2'>
            <div className='hidden lg:flex items-center'>
              <MenuListTop {...props} />
            </div>
            {showSearchButton && <SearchButton />}
            {showRandomButton && <ButtonRandomPost {...props} />}
            <div
              onClick={() => setIsOpen(v => !v)}
              className='w-8 h-8 flex items-center justify-center cursor-pointer lg:hidden'>
              {isOpen ? (
                <i className='fas fa-times text-lg' />
              ) : (
                <i className='fas fa-bars text-lg' />
              )}
            </div>
          </div>
        </div>
      </nav>

      <SideBarDrawer isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <SideBar {...props} />
      </SideBarDrawer>
    </div>
  )
}

export default Header

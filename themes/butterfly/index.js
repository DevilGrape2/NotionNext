import AISummary from '@/components/AISummary'
import Comment from '@/components/Comment'
import replaceSearchResult from '@/components/Mark'
import NotionPage from '@/components/NotionPage'
import ShareBar from '@/components/ShareBar'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { isBrowser } from '@/lib/utils'
import { Transition } from '@headlessui/react'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/router'
import { createContext, useContext, useEffect, useRef, useState } from 'react'
import ArticleAdjacent from './components/ArticleAdjacent'
import ArticleCopyright from './components/ArticleCopyright'
import { ArticleLock } from './components/ArticleLock'
import ArticleRecommend from './components/ArticleRecommend'
import ArticleSwitchPlaceholder from './components/ArticleSwitchPlaceholder'
import BlogPostArchive from './components/BlogPostArchive'
import BlogPostListPage from './components/BlogPostListPage'
import BlogPostListScroll from './components/BlogPostListScroll'
import Card from './components/Card'
import Footer from './components/Footer'
import Header from './components/Header'
import Hero from './components/Hero'
import LocalSearchModal from './components/LocalSearchModal'
import PostHero from './components/PostHero'
import RightFloatArea from './components/RightFloatArea'
import RouteProgressBar from './components/RouteProgressBar'
import SearchNav from './components/SearchNav'
import SideRight from './components/SideRight'
import SlotBar from './components/SlotBar'
import TagItemMini from './components/TagItemMini'
import TocDrawer from './components/TocDrawer'
import CONFIG from './config'
import { Style } from './style'

const AlgoliaSearchModal = dynamic(
  () => import('@/components/AlgoliaSearchModal'),
  { ssr: false }
)

const ThemeGlobalButterfly = createContext()
export const useHexoGlobal = () => useContext(ThemeGlobalButterfly)
export const useButterflyGlobal = () => useContext(ThemeGlobalButterfly)

/**
 * Butterfly 基础双栏卡片式布局（支持一键切换单栏沉浸阅读）
 */
const LayoutBase = props => {
  const { post, children, slotTop, className, siteInfo } = props
  const { onLoading, fullWidth } = useGlobal()
  const router = useRouter()
  const [hideAside, setHideAside] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem('bf-hide-aside') === '1') {
        setHideAside(true)
      }
    } catch {}
  }, [])

  const toggleHideAside = () => {
    setHideAside(prev => {
      const next = !prev
      try {
        localStorage.setItem('bf-hide-aside', next ? '1' : '0')
      } catch {}
      return next
    })
  }

  const showRandomButton = siteConfig('BUTTERFLY_MENU_RANDOM', true, CONFIG)
  const bannerEnable = siteConfig('BUTTERFLY_HOME_BANNER_ENABLE', true, CONFIG)
  const isArticleSlugPage = router.pathname === '/[prefix]/[slug]'
  const showArticleSwitchPlaceholder =
    siteConfig('BUTTERFLY_ARTICLE_ROUTE_LOADING', true, CONFIG) &&
    isArticleSlugPage &&
    onLoading

  const headerSlot = post ? (
    <PostHero {...props} />
  ) : router.route === '/' && bannerEnable ? (
    <Hero {...props} />
  ) : null

  const drawerRight = useRef(null)
  const tocRef = isBrowser ? document.getElementById('article-wrapper') : null
  const searchModal = useRef(null)
  const localSearchModal = useRef(null)
  const isSingleColumn = fullWidth || hideAside

  return (
    <ThemeGlobalButterfly.Provider
      value={{ searchModal, localSearchModal, hideAside, setHideAside }}>
      <div
        id='theme-butterfly'
        className={`${siteConfig('FONT_STYLE')} min-h-screen flex flex-col scroll-smooth`}>
        <Style />
        <RouteProgressBar />

        {/* Butterfly 顶部毛玻璃导航栏 */}
        <Header {...props} />

        {/* 首屏 Hero / 文章头图 */}
        <Transition
          show={!onLoading}
          appear={true}
          enter='transition ease-out duration-500 transform'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='transition ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
          unmount={false}>
          {headerSlot}
        </Transition>

        {/* Butterfly 主内容容器 (#content-inner, max-width: 1200px) */}
        <main
          id='wrapper'
          className={`${headerSlot ? 'pt-8' : 'pt-24'} pb-12 px-4 md:px-6 w-full flex-grow relative`}>
          <div
            id='container-inner'
            className={`${
              JSON.parse(siteConfig('LAYOUT_SIDEBAR_REVERSE') || 'false')
                ? 'lg:flex-row-reverse'
                : 'lg:flex-row'
            } max-w-[1200px] w-full mx-auto flex flex-col lg:items-stretch justify-center gap-5 relative z-10`}>
            <div
              className={`${className || ''} w-full ${
                isSingleColumn ? 'lg:w-full' : 'lg:w-[74%]'
              } min-w-0 transition-all duration-300`}>
              {showArticleSwitchPlaceholder ? (
                <ArticleSwitchPlaceholder />
              ) : (
                <Transition
                  show={isArticleSlugPage ? true : !onLoading}
                  appear={true}
                  enter='transition ease-out duration-500 transform'
                  enterFrom='opacity-0 translate-y-6'
                  enterTo='opacity-100 translate-y-0'
                  leave='transition ease-in duration-200'
                  leaveFrom='opacity-100'
                  leaveTo='opacity-0'
                  unmount={false}>
                  {slotTop}
                  {children}
                </Transition>
              )}
            </div>

            {/* Butterfly 右侧边栏 (#aside-content, 26%) */}
            {!isSingleColumn && <SideRight {...props} />}
          </div>
        </main>

        {/* 移动端目录抽屉 */}
        <div className='block lg:hidden'>
          <TocDrawer post={post} cRef={drawerRight} targetRef={tocRef} />
        </div>

        {/* Butterfly 右下角 #rightside 方形工具组 */}
        <RightFloatArea
          post={post}
          hideAside={hideAside}
          onToggleAside={toggleHideAside}
          onOpenMobileToc={() => drawerRight?.current?.handleSwitchVisible()}
          showRandomButton={showRandomButton}
          {...props}
        />

        {/* 搜索模态框（Algolia + 原生本地即时搜索） */}
        <AlgoliaSearchModal cRef={searchModal} {...props} />
        <LocalSearchModal cRef={localSearchModal} {...props} />

        {/* Butterfly 经典页脚 */}
        <Footer title={siteConfig('TITLE')} siteInfo={siteInfo} />
      </div>
    </ThemeGlobalButterfly.Provider>
  )
}

const LayoutIndex = props => {
  return <LayoutPostList {...props} />
}

const LayoutPostList = props => {
  return (
    <div>
      <SlotBar {...props} />
      {siteConfig('POST_LIST_STYLE') === 'page' ? (
        <BlogPostListPage {...props} />
      ) : (
        <BlogPostListScroll {...props} />
      )}
    </div>
  )
}

const LayoutSearch = props => {
  const { keyword } = props
  const router = useRouter()
  const currentSearch = keyword || router?.query?.s

  useEffect(() => {
    if (currentSearch) {
      replaceSearchResult({
        doms: document.getElementsByClassName('replace'),
        search: keyword,
        target: {
          element: 'span',
          className: 'text-[#F47466] font-semibold border-b border-dashed border-[#F47466]'
        }
      })
    }
  })

  return (
    <div>
      {!currentSearch ? (
        <SearchNav {...props} />
      ) : (
        <div id='posts-wrapper'>
          {siteConfig('POST_LIST_STYLE') === 'page' ? (
            <BlogPostListPage {...props} />
          ) : (
            <BlogPostListScroll {...props} />
          )}
        </div>
      )}
    </div>
  )
}

const LayoutArchive = props => {
  const { archivePosts } = props
  return (
    <Card className='w-full'>
      <div className='md:p-6 p-2 min-h-full'>
        {Object.keys(archivePosts).map(archiveTitle => (
          <BlogPostArchive
            key={archiveTitle}
            posts={archivePosts[archiveTitle]}
            archiveTitle={archiveTitle}
          />
        ))}
      </div>
    </Card>
  )
}

const LayoutSlug = props => {
  const { post, lock, validPassword } = props
  const router = useRouter()
  const waiting404 = siteConfig('POST_WAITING_TIME_FOR_404') * 1000

  useEffect(() => {
    if (!post) {
      setTimeout(() => {
        if (isBrowser) {
          const article = document.querySelector(
            '#article-wrapper #notion-article'
          )
          if (!article) {
            router.push('/404').catch(() => {})
          }
        }
      }, waiting404)
    }
  }, [post])

  return (
    <div className='bf-card w-full px-4 py-6 md:px-10 md:py-10 article'>
      {lock && <ArticleLock validPassword={validPassword} />}

      {!lock && post && (
        <div className='overflow-x-auto flex-grow mx-auto w-full'>
          <article
            id='article-wrapper'
            className='subpixel-antialiased overflow-y-hidden'>
            {/* AI 自动摘要卡片（由原项目全局 AI_SUMMARY_API 控制） */}
            {post?.aiSummary && (
              <div className='mb-6'>
                <AISummary aiSummary={post.aiSummary} />
              </div>
            )}

            {/* Notion 正文 */}
            <section className='justify-center mx-auto max-w-full'>
              <NotionPage post={post} />
            </section>

            {/* 分享与版权、推荐、上下篇 */}
            <ShareBar post={post} />
            {post?.type === 'Post' && (
              <>
                <ArticleCopyright {...props} />
                <ArticleAdjacent {...props} />
                <ArticleRecommend {...props} />
              </>
            )}
          </article>

          <hr className='my-8 border-dashed border-gray-200 dark:border-gray-800' />

          {/* 评论区 */}
          <div id='comment' className='duration-200 overflow-x-auto'>
            <Comment frontMatter={post} />
          </div>
        </div>
      )}
    </div>
  )
}

const Layout404 = () => {
  const router = useRouter()
  const { locale } = useGlobal()
  useEffect(() => {
    const timer = setTimeout(() => {
      if (isBrowser) {
        const article = document.querySelector(
          '#article-wrapper #notion-article'
        )
        if (!article) {
          router.push('/').catch(() => {})
        }
      }
    }, 3500)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className='bf-card w-full py-24 text-center flex flex-col items-center justify-center'>
      <div className='text-7xl font-extrabold text-[#49B1F5] mb-4'>404</div>
      <div className='text-lg opacity-80 mb-6'>{locale.COMMON.NOT_FOUND}</div>
      <SmartLink
        href='/'
        className='px-6 py-2 rounded-md bg-[#49B1F5] hover:bg-[#FF7242] text-white transition-colors duration-300'>
        返回首页
      </SmartLink>
    </div>
  )
}

const LayoutCategoryIndex = props => {
  const { categoryOptions } = props
  const { locale } = useGlobal()
  return (
    <Card className='w-full min-h-[60vh]'>
      <div className='text-2xl font-bold mb-6 flex items-center gap-2 text-[var(--bf-title)]'>
        <i className='fas fa-folder-open text-[#49B1F5]' />
        <span>{locale.COMMON.CATEGORY}</span>
        <span className='text-sm font-normal text-[var(--bf-meta)]'>
          ({categoryOptions?.length || 0})
        </span>
      </div>
      <div id='category-list' className='flex flex-wrap gap-3'>
        {categoryOptions?.map(category => (
          <SmartLink
            key={category.name}
            href={`/category/${category.name}`}
            className='px-4 py-2 rounded-lg bg-gray-100 dark:bg-zinc-800 hover:bg-[#49B1F5] hover:text-white transition-all duration-300 flex items-center gap-2'>
            <i className='far fa-folder' />
            <span>{category.name}</span>
            <span className='text-xs opacity-75 px-1.5 py-0.5 rounded bg-black/5 dark:bg-white/10'>
              {category.count}
            </span>
          </SmartLink>
        ))}
      </div>
    </Card>
  )
}

const LayoutTagIndex = props => {
  const { tagOptions } = props
  const { locale } = useGlobal()
  return (
    <Card className='w-full min-h-[60vh]'>
      <div className='text-2xl font-bold mb-6 flex items-center gap-2 text-[var(--bf-title)]'>
        <i className='fas fa-tags text-[#49B1F5]' />
        <span>{locale.COMMON.TAGS}</span>
        <span className='text-sm font-normal text-[var(--bf-meta)]'>
          ({tagOptions?.length || 0})
        </span>
      </div>
      <div id='tags-list' className='flex flex-wrap gap-2'>
        {tagOptions?.map(tag => (
          <TagItemMini key={tag.name} tag={tag} />
        ))}
      </div>
    </Card>
  )
}

export {
  Layout404,
  LayoutArchive,
  LayoutBase,
  LayoutCategoryIndex,
  LayoutIndex,
  LayoutPostList,
  LayoutSearch,
  LayoutSlug,
  LayoutTagIndex,
  CONFIG as THEME_CONFIG
}

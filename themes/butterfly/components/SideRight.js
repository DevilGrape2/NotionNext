import Live2D from '@/components/Live2D'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import dynamic from 'next/dynamic'
import CONFIG from '../config'
import { AnalyticsCard } from './AnalyticsCard'
import Announcement from './Announcement'
import { ArchiveCard } from './ArchiveCard'
import Card from './Card'
import Catalog from './Catalog'
import CategoryGroup from './CategoryGroup'
import { InfoCard } from './InfoCard'
import LatestPostsGroup from './LatestPostsGroup'
import TagGroups from './TagGroups'

const HexoRecentComments = dynamic(() => import('./HexoRecentComments'))
const FaceBookPage = dynamic(() => import('@/components/FacebookPage'), {
  ssr: false
})

/**
 * Butterfly 右侧边栏 (#aside-content: 顶部名片+公告自然滚动，下方目录+最新文章+分类+标签+网站资讯粘性吸顶)
 */
export default function SideRight(props) {
  const {
    post,
    currentCategory,
    categories,
    latestPosts,
    tags,
    currentTag,
    showCategory,
    showTag,
    rightAreaSlot,
    notice
  } = props

  const { locale } = useGlobal()

  if (post && post?.fullWidth) {
    return null
  }

  return (
    <aside id='sideRight' className='w-full lg:w-[26%] flex-shrink-0 space-y-5'>
      {/* 1. 作者名片卡 */}
      <InfoCard {...props} />

      {/* 2. 公告栏卡片 */}
      <Announcement post={notice} />

      {/* 3. Sticky 粘性跟随区（完全对齐 Butterfly .sticky_layout，lg:top-[76px] 避开顶栏） */}
      <div className='lg:sticky lg:top-[76px] space-y-5'>
        {post && post.toc && post.toc.length > 0 && (
          <Card>
            <Catalog toc={post.toc} />
          </Card>
        )}

        {siteConfig('BUTTERFLY_WIDGET_LATEST_POSTS', true, CONFIG) &&
          (props?.allNavPages?.length > 0 || latestPosts?.length > 0) && (
            <Card>
              <LatestPostsGroup {...props} />
            </Card>
          )}

        {siteConfig('BUTTERFLY_WIDGET_ARCHIVES', true, CONFIG) && (
          <ArchiveCard {...props} />
        )}

        {(showCategory || (!post && categories?.length > 0)) && (
          <Card>
            <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)] mb-2'>
              <i className='fas fa-folder-open mr-2' />
              <span>{locale.COMMON.CATEGORY}</span>
            </div>
            <CategoryGroup
              currentCategory={currentCategory}
              categories={categories}
            />
          </Card>
        )}

        {(showTag || (!post && tags?.length > 0)) && (
          <Card>
            <div className='flex items-center text-[1.1em] font-medium text-[var(--bf-title)] mb-2'>
              <i className='fas fa-tags mr-2' />
              <span>{locale.COMMON.TAGS}</span>
            </div>
            <TagGroups tags={tags} currentTag={currentTag} />
          </Card>
        )}

        {siteConfig('BUTTERFLY_WIDGET_ANALYTICS', true, CONFIG) && (
          <AnalyticsCard {...props} />
        )}

        {siteConfig('COMMENT_WALINE_SERVER_URL') &&
          siteConfig('COMMENT_WALINE_RECENT') && <HexoRecentComments />}

        {rightAreaSlot}
        <FaceBookPage />
        <Live2D />
      </div>
    </aside>
  )
}

import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import CONFIG from '../config'
import { BlogPostCardInfo } from './BlogPostCardInfo'

/**
 * Butterfly 经典文章卡片 (recent-post-item: 44% 封面 + 56% 信息区，奇偶行左右交错)
 */
const BlogPostCard = ({ index = 0, post, showSummary, siteInfo }) => {
  const showPreview = Boolean(siteConfig('POST_LIST_PREVIEW')) && post.blockMap

  const coverUrl =
    post?.pageCoverThumbnail ||
    (siteConfig('BUTTERFLY_POST_LIST_COVER_DEFAULT', true, CONFIG)
      ? siteInfo?.pageCover
      : null)

  const showPageCover =
    siteConfig('BUTTERFLY_POST_LIST_COVER', true, CONFIG) &&
    Boolean(coverUrl) &&
    !showPreview

  const isReversed =
    siteConfig('BUTTERFLY_POST_LIST_IMG_CROSSOVER', true, CONFIG) &&
    index % 2 === 1

  return (
    <div
      key={post.id}
      id='blog-post-card'
      className={`bf-card group w-full md:h-[15.2rem] flex flex-col ${
        isReversed ? 'md:flex-row-reverse' : 'md:flex-row'
      } overflow-hidden mb-5`}>
      {/* 封面图区域 (44%) */}
      {showPageCover && (
        <div className='w-full md:w-[44%] h-52 md:h-full overflow-hidden flex-shrink-0 bg-gray-100 dark:bg-gray-800'>
          <SmartLink href={post?.href} className='block w-full h-full'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt={post?.title || 'cover'}
              src={coverUrl}
              loading={index < 2 ? 'eager' : 'lazy'}
              fetchPriority={index === 0 ? 'high' : 'low'}
              decoding='async'
              referrerPolicy='no-referrer'
              onError={e => {
                if (siteInfo?.pageCover && e.currentTarget.src !== siteInfo.pageCover) {
                  e.currentTarget.src = siteInfo.pageCover
                }
              }}
              className='w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110'
            />
          </SmartLink>
        </div>
      )}

      {/* 右/左侧文字信息区域 (56%) */}
      <BlogPostCardInfo
        index={index}
        post={post}
        showPageCover={showPageCover}
        showPreview={showPreview}
        showSummary={showSummary}
      />
    </div>
  )
}

export default BlogPostCard

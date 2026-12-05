import LazyImage from '@/components/LazyImage'
import NotionIcon from '@/components/NotionIcon'
import SmartLink from '@/components/SmartLink'
import { siteConfig } from '@/lib/config'
import { useGlobal } from '@/lib/global'
import { formatDateFmt } from '@/lib/utils/formatDate'

/**
 * Butterfly 文章详情页 400px 头图横幅（含日期、分类、字数统计、阅读时长与阅读量）
 */
export default function PostHero({ post, siteInfo }) {
  const { locale, fullWidth } = useGlobal()

  if (!post) return null
  if (fullWidth) return <div className='pt-16' />

  const headerImage = post?.pageCover || siteInfo?.pageCover
  const enableBusuanzi = Boolean(siteConfig('ANALYTICS_BUSUANZI_ENABLE'))

  return (
    <div
      id='header'
      className='w-full h-[360px] md:h-[400px] relative overflow-hidden bg-[#2b333e]'>
      {headerImage && (
        <LazyImage
          priority={true}
          src={headerImage}
          alt={post.title}
          className='w-full h-full object-cover object-center absolute inset-0'
        />
      )}

      <div
        id='article-header-cover'
        className='absolute inset-0 bg-black/45 flex flex-col justify-center items-center px-4 pt-10 text-white text-center'>
        <div className='max-w-[1000px] w-full'>
          {/* 文章主标题 */}
          <h1 className='font-bold text-2xl sm:text-3xl md:text-[2.4rem] leading-snug mb-4 [text-shadow:2px_2px_4px_rgba(0,0,0,0.3)]'>
            {siteConfig('POST_TITLE_ICON') && (
              <NotionIcon icon={post.pageIcon} className='mr-2' />
            )}
            {post.title}
          </h1>

          {/* 第一行元数据：发布日期 | 更新日期 | 分类 */}
          <div className='flex flex-wrap items-center justify-center gap-y-1 text-xs md:text-sm text-white/90'>
            {post?.type !== 'Page' && post?.publishDay && (
              <SmartLink
                href={`/archive#${formatDateFmt(post?.publishDate, 'yyyy-MM')}`}
                className='hover:text-[#49B1F5] transition-colors flex items-center'>
                <i className='far fa-calendar-alt mr-1.5' />
                <span>
                  {locale.COMMON.POST_TIME} {post.publishDay}
                </span>
              </SmartLink>
            )}

            {post?.lastEditedDay && (
              <>
                <span className='mx-2 opacity-60'>|</span>
                <span className='flex items-center'>
                  <i className='fas fa-history mr-1.5' />
                  <span>
                    {locale.COMMON.LAST_EDITED_TIME} {post.lastEditedDay}
                  </span>
                </span>
              </>
            )}

            {post?.category && (
              <>
                <span className='mx-2 opacity-60'>|</span>
                <SmartLink
                  href={`/category/${post.category}`}
                  className='hover:text-[#49B1F5] transition-colors flex items-center'>
                  <i className='fas fa-inbox mr-1.5' />
                  <span>{post.category}</span>
                </SmartLink>
              </>
            )}
          </div>

          {/* 第二行元数据：字数 | 阅读量（EdgeOne 自托管不蒜子）| 标签 */}
          <div className='mt-2 flex flex-wrap items-center justify-center gap-y-1 text-xs md:text-sm text-white/85'>
            {post?.wordCount && (
              <span className='flex items-center'>
                <i className='far fa-file-word mr-1.5' />
                <span>字数总计: {post.wordCount}</span>
              </span>
            )}

            {enableBusuanzi && (
              <>
                {post?.wordCount && <span className='mx-2 opacity-60'>|</span>}
                <span className='busuanzi_container_page_pv flex items-center'>
                  <i className='far fa-eye mr-1.5' />
                  <span>阅读量: </span>
                  <span className='ml-1 busuanzi_value_page_pv'>-</span>
                </span>
              </>
            )}

            {post?.tagItems?.length > 0 && (
              <>
                <span className='mx-2 opacity-60'>|</span>
                <div className='inline-flex flex-wrap items-center gap-1.5'>
                  <i className='fas fa-tags text-xs' />
                  {post.tagItems.map(tag => (
                    <SmartLink
                      key={tag.name}
                      href={`/tag/${encodeURIComponent(tag.name)}`}
                      className='hover:text-[#49B1F5] transition-colors'>
                      #{tag.name}
                    </SmartLink>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

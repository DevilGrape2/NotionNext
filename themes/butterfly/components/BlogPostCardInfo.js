import NotionIcon from '@/components/NotionIcon'
import NotionPage from '@/components/NotionPage'
import SmartLink from '@/components/SmartLink'
import TwikooCommentCount from '@/components/TwikooCommentCount'
import { siteConfig } from '@/lib/config'
import { formatDateFmt } from '@/lib/utils/formatDate'

/**
 * Butterfly 文章卡片文字区（含置顶橙色标记、竖线分隔元信息栏与两行摘要）
 */
export const BlogPostCardInfo = ({
  post,
  showPreview,
  showPageCover,
  showSummary
}) => {
  const isPinned = Boolean(post?.isTop || post?.top)

  return (
    <article
      className={`flex flex-col justify-center px-6 py-5 md:px-10 ${
        showPageCover && !showPreview ? 'md:w-[56%] w-full' : 'w-full'
      } overflow-hidden`}>
      {/* 标题 */}
      <h2 className='mb-1.5'>
        <SmartLink
          href={post?.href}
          className='line-clamp-2 replace cursor-pointer text-xl md:text-[1.45em] leading-snug font-semibold text-[var(--bf-title)] hover:text-[var(--bf-primary)] transition-colors duration-200'>
          {siteConfig('POST_TITLE_ICON') && (
            <NotionIcon icon={post.pageIcon} className='mr-1' />
          )}
          <span>{post.title}</span>
        </SmartLink>
      </h2>

      {/* Butterfly 经典 | 分隔元数据行 */}
      <div className='flex flex-wrap items-center text-xs text-[var(--bf-meta)] my-1.5 gap-y-1'>
        {isPinned && (
          <>
            <span className='text-[#FF7242] font-medium flex items-center'>
              <i className='fas fa-thumbtack mr-1 rotate-45' />
              置顶
            </span>
            <span className='mx-1.5 opacity-60'>|</span>
          </>
        )}

        <SmartLink
          href={`/archive#${formatDateFmt(post?.publishDate, 'yyyy-MM')}`}
          className='hover:text-[var(--bf-primary)] transition-colors flex items-center'>
          <i className='far fa-calendar-alt mr-1' />
          <span>
            发表于{' '}
            {post?.publishDate
              ? formatDateFmt(post.publishDate, 'yyyy-MM-dd')
              : post?.publishDay || post?.lastEditedDay}
          </span>
        </SmartLink>

        {post?.category && (
          <>
            <span className='mx-1.5 opacity-60'>|</span>
            <SmartLink
              href={`/category/${post.category}`}
              className='hover:text-[var(--bf-primary)] transition-colors flex items-center'>
              <i className='fas fa-inbox mr-1' />
              <span>{post.category}</span>
            </SmartLink>
          </>
        )}

        {post?.tagItems?.length > 0 && (
          <>
            <span className='mx-1.5 opacity-60'>|</span>
            <span className='inline-flex items-center flex-wrap gap-1'>
              <i className='fas fa-tag mr-0.5' />
              {post.tagItems.slice(0, 3).map((tag, idx) => (
                <SmartLink
                  key={tag.name}
                  href={`/tag/${encodeURIComponent(tag.name)}`}
                  className='hover:text-[var(--bf-primary)] transition-colors'>
                  {idx > 0 ? `• ${tag.name}` : tag.name}
                </SmartLink>
              ))}
            </span>
          </>
        )}

        <TwikooCommentCount
          className='ml-2 text-xs hover:text-[var(--bf-primary)]'
          post={post}
        />
      </div>

      {/* 摘要 */}
      {(!showPreview || showSummary) && !post.results && post.summary && (
        <div className='line-clamp-2 replace mt-1.5 text-sm leading-relaxed text-[var(--bf-text)] opacity-90'>
          {post.summary}
        </div>
      )}

      {/* 搜索命中摘要 */}
      {post.results && (
        <p className='line-clamp-2 mt-2 text-sm text-[var(--bf-text)]'>
          {post.results.map((r, idx) => (
            <span key={idx}>{r}</span>
          ))}
        </p>
      )}

      {showPreview && (
        <div className='overflow-ellipsis truncate mt-2'>
          <NotionPage post={post} />
        </div>
      )}
    </article>
  )
}

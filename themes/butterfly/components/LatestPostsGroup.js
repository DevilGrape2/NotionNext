import SmartLink from '@/components/SmartLink'
import { formatDateFmt } from '@/lib/utils/formatDate'
import { useRouter } from 'next/router'
import { useMemo } from 'react'

/**
 * Butterfly 侧边栏「最新文章」列表（按发表日期倒序取前 5 篇，对齐原版 Butterfly）
 */
const LatestPostsGroup = ({ latestPosts, allNavPages, posts, siteInfo }) => {
  const currentPath = useRouter().asPath

  const displayPosts = useMemo(() => {
    const source =
      (allNavPages?.length ? allNavPages.filter(p => !p?.type || p.type === 'Post') : null) ||
      (posts?.length ? posts : null) ||
      latestPosts ||
      []
    return [...source]
      .sort((a, b) => (Number(b?.publishDate) || 0) - (Number(a?.publishDate) || 0))
      .slice(0, 5)
  }, [allNavPages, posts, latestPosts])

  if (!displayPosts.length) {
    return <></>
  }

  return (
    <>
      <div className='mb-3 flex items-center text-[1.1em] font-medium text-[var(--bf-title)]'>
        <i className='mr-2 fas fa-history text-[#49B1F5]' />
        <span>最新文章</span>
      </div>
      <div className='space-y-3'>
        {displayPosts.map(post => {
          const headerImage = post?.pageCoverThumbnail
            ? post.pageCoverThumbnail
            : siteInfo?.pageCover
          const selected = currentPath === post?.href
          const dateText = post?.publishDate
            ? formatDateFmt(post.publishDate, 'yyyy-MM-dd')
            : post?.publishDay || post?.lastEditedDay

          return (
            <SmartLink
              key={post.id}
              title={post.title}
              href={post?.href}
              passHref
              className='flex items-center gap-3 group'>
              <div className='w-16 h-14 overflow-hidden relative flex-shrink-0 rounded bg-gray-100 dark:bg-gray-800'>
                {headerImage && (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img
                    alt={post?.title || 'thumbnail'}
                    src={headerImage}
                    loading='lazy'
                    fetchPriority='low'
                    decoding='async'
                    referrerPolicy='no-referrer'
                    onError={e => {
                      if (siteInfo?.pageCover && e.currentTarget.src !== siteInfo.pageCover) {
                        e.currentTarget.src = siteInfo.pageCover
                      }
                    }}
                    className='object-cover w-full h-full transition-transform duration-300 group-hover:scale-110'
                  />
                )}
              </div>
              <div
                className={
                  (selected ? 'text-[#49B1F5] ' : 'text-[var(--bf-text)] ') +
                  'text-sm overflow-hidden group-hover:text-[#49B1F5] duration-200 flex-1 cursor-pointer'
                }>
                <div className='line-clamp-2 leading-snug'>{post.title}</div>
                <div className='text-xs text-[var(--bf-meta)] mt-1'>
                  {dateText}
                </div>
              </div>
            </SmartLink>
          )
        })}
      </div>
    </>
  )
}
export default LatestPostsGroup

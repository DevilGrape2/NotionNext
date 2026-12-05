import { useGlobal } from '@/lib/global'
import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'

/**
 * 最新文章列表
 */
const LatestPostsGroup = ({ latestPosts, siteInfo }) => {
  const currentPath = useRouter().asPath
  const { locale } = useGlobal()

  if (!latestPosts) {
    return <></>
  }

  return (
    <>
      <div className='mb-2 px-1 flex flex-nowrap justify-between'>
        <div>
          <i className='mr-2 fas fa-history' />
          {locale.COMMON.LATEST_POSTS}
        </div>
      </div>
      {latestPosts.map(post => {
        const headerImage = post?.pageCoverThumbnail
          ? post.pageCoverThumbnail
          : siteInfo?.pageCover
        const selected = currentPath === post?.href

        return (
          <SmartLink
            key={post.id}
            title={post.title}
            href={post?.href}
            passHref
            className={'my-3 flex items-center gap-2'}>
            <div className='w-20 h-14 overflow-hidden relative flex-shrink-0 rounded bg-gray-100 dark:bg-gray-800'>
              {headerImage && (
                /* eslint-disable-next-line @next/next/no-img-element */
                <img
                  alt={post?.title || 'thumbnail'}
                  src={headerImage}
                  loading='lazy'
                  decoding='async'
                  referrerPolicy='no-referrer'
                  onError={e => {
                    if (siteInfo?.pageCover && e.currentTarget.src !== siteInfo.pageCover) {
                      e.currentTarget.src = siteInfo.pageCover
                    }
                  }}
                  className='object-cover w-full h-full'
                />
              )}
            </div>
            <div
              className={
                (selected ? 'text-[#49B1F5] ' : 'dark:text-gray-300 ') +
                'text-sm overflow-x-hidden hover:text-[#49B1F5] duration-200 w-full cursor-pointer'
              }>
              <div className='line-clamp-2 menu-link leading-snug'>{post.title}</div>
              <div className='text-xs text-[var(--bf-meta)] mt-0.5'>
                {post.publishDay || post.lastEditedDay}
              </div>
            </div>
          </SmartLink>
        )
      })}
    </>
  )
}
export default LatestPostsGroup

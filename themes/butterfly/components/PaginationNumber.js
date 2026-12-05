import SmartLink from '@/components/SmartLink'
import { useRouter } from 'next/router'

/**
 * Butterfly 经典方块分页器（当前页 #00c4b6 青色高亮，悬浮 #FF7242 橙色）
 */
const PaginationNumber = ({ page, totalPage }) => {
  const router = useRouter()
  const currentPage = +page
  const showNext = page < totalPage
  const pagePrefix = router.asPath
    .split('?')[0]
    .replace(/\/page\/[1-9]\d*/, '')
    .replace(/\/$/, '')
    .replace('.html', '')
  const pages = generatePages(pagePrefix, page, currentPage, totalPage)

  return (
    <div className='mt-8 mb-4 flex justify-center items-center gap-2 text-sm select-none'>
      {currentPage > 1 && (
        <SmartLink
          href={{
            pathname:
              currentPage === 2
                ? `${pagePrefix}/`
                : `${pagePrefix}/page/${currentPage - 1}`,
            query: router.query.s ? { s: router.query.s } : {}
          }}
          rel='prev'
          className='bf-card w-9 h-9 flex items-center justify-center text-[var(--bf-meta)] hover:bg-[#FF7242] hover:text-white transition-colors duration-200'>
          <i className='fas fa-chevron-left text-xs' />
        </SmartLink>
      )}

      {pages}

      {Boolean(+showNext) && (
        <SmartLink
          href={{
            pathname: `${pagePrefix}/page/${currentPage + 1}`,
            query: router.query.s ? { s: router.query.s } : {}
          }}
          rel='next'
          className='bf-card w-9 h-9 flex items-center justify-center text-[var(--bf-meta)] hover:bg-[#FF7242] hover:text-white transition-colors duration-200'>
          <i className='fas fa-chevron-right text-xs' />
        </SmartLink>
      )}
    </div>
  )
}

function getPageElement(page, currentPage, pagePrefix) {
  const selected = `${page}` === `${currentPage}`
  return (
    <SmartLink
      href={page === 1 ? `${pagePrefix}/` : `${pagePrefix}/page/${page}`}
      key={page}
      className={`w-9 h-9 rounded-[6px] flex items-center justify-center transition-colors duration-200 ${
        selected
          ? 'bg-[#00c4b6] text-white font-semibold shadow-sm'
          : 'bf-card text-[var(--bf-meta)] hover:bg-[#FF7242] hover:text-white'
      }`}>
      {page}
    </SmartLink>
  )
}

function generatePages(pagePrefix, page, currentPage, totalPage) {
  const pages = []
  const groupCount = 7
  if (totalPage <= groupCount) {
    for (let i = 1; i <= totalPage; i++) {
      pages.push(getPageElement(i, page, pagePrefix))
    }
  } else {
    pages.push(getPageElement(1, page, pagePrefix))
    const dynamicGroupCount = groupCount - 2
    let startPage = currentPage - 2
    if (startPage <= 1) startPage = 2
    if (startPage + dynamicGroupCount > totalPage) {
      startPage = totalPage - dynamicGroupCount
    }
    if (startPage > 2) {
      pages.push(
        <span key='ellipsis-start' className='px-1 text-[var(--bf-meta)]'>
          …
        </span>
      )
    }
    for (let i = 0; i < dynamicGroupCount; i++) {
      if (startPage + i < totalPage) {
        pages.push(getPageElement(startPage + i, page, pagePrefix))
      }
    }
    if (startPage + dynamicGroupCount < totalPage) {
      pages.push(
        <span key='ellipsis-end' className='px-1 text-[var(--bf-meta)]'>
          …
        </span>
      )
    }
    pages.push(getPageElement(totalPage, page, pagePrefix))
  }
  return pages
}

export default PaginationNumber
